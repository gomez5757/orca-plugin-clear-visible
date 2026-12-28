import { restoreFiles } from './restore.mjs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  renameSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const MARKER = 'orca-clear-visible:v1'
export const MIN_ORCA_VERSION = '1.4.300'

const SUPPORTED_MAJOR = 1
const ASSETS_SUBPATH = path.join('app.asar.unpacked', 'out', 'renderer', 'assets')

// 1) structured-agent-session-delivery-notices-*.js:
//    Keep all rows (floor=0), disable 150ms fade-out (clearing=!1), and prevent remount (clears=0).
const NOTICES_RE =
  /let\s+([$A-Za-z_]\w*)=([$A-Za-z_]\w*)\.floor,([$A-Za-z_]\w*)=\(0,([$A-Za-z_]\w*)\.useMemo\)\(\(\)=>([$A-Za-z_]\w*)\(([$A-Za-z_]\w*),\1\),\[\1,\6\]\),([$A-Za-z_]\w*)=([$A-Za-z_]\w*)\(([$A-Za-z_]\w*),\2\.clears\);return\{rows:\3,clearing:([$A-Za-z_]\w*)!==null\|\|([$A-Za-z_]\w*),clears:\2\.clears,conversationKey:\7,onClearSent:([$A-Za-z_]\w*)\}/g

const NOTICES_REPLACEMENT =
  `/*${MARKER}*/let $1=0,$3=(0,$4.useMemo)(()=>$5($6,$1),[$1,$6]),$7=$8($9,0);return{rows:$3,clearing:!1,clears:0,conversationKey:$7,onClearSent:$12}`

// 2) client-*.js:
//    Keep hasOlder intact across contextClear items so scrolling up loads older pages.
const CLIENT_RE =
  /(function\s+[$A-Za-z_]\w*\(([$A-Za-z_]\w*),([$A-Za-z_]\w*)=[$A-Za-z_]\w*\(\2\)\)\{return \3>0\?\2\.filter\(([$A-Za-z_]\w*)=>\4\.sequence>=\3\):\2\}function\s+[$A-Za-z_]\w*\(([$A-Za-z_]\w*),([$A-Za-z_]\w*)\)\{return \5&&\5\.epoch===\6\?\5\.sequence:0\})function\s+([$A-Za-z_]\w*)\(([$A-Za-z_]\w*),([$A-Za-z_]\w*)\)\{return \9&&!\8\.some\(([$A-Za-z_]\w*)=>[$A-Za-z_]\w*\(\10\.body\)\)\}/g

const CLIENT_REPLACEMENT = `$1/*${MARKER}*/function $7($8,$9){return $9}`

function sha256(bufOrStr) {
  return createHash('sha256').update(bufOrStr).digest('hex')
}

function writeFileAtomic(filePath, data, encoding) {
  const dir = path.dirname(filePath)
  mkdirSync(dir, { recursive: true })
  const tmpPath = path.join(dir, `.${path.basename(filePath)}.${process.pid}.${Date.now()}.tmp`)
  try {
    if (Buffer.isBuffer(data)) {
      writeFileSync(tmpPath, data)
    } else {
      writeFileSync(tmpPath, data, encoding ?? 'utf8')
    }
    renameSync(tmpPath, filePath)
  } catch (err) {
    try {
      rmSync(tmpPath, { force: true })
    } catch {
      // Ignore cleanup error
    }
    throw err
  }
}

export function resolveBackupsRoot() {
  if (process.platform === 'win32') {
    const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming')
    return path.join(appData, 'orca', 'plugins-data', 'clear-visible', 'backups')
  }
  if (process.platform === 'darwin') {
    return path.join(
      os.homedir(),
      'Library',
      'Application Support',
      'orca',
      'plugins-data',
      'clear-visible',
      'backups'
    )
  }
  const xdgConfig = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config')
  return path.join(xdgConfig, 'orca', 'plugins-data', 'clear-visible', 'backups')
}

function isValidResourcesDir(dir) {
  return Boolean(dir && existsSync(path.join(dir, ASSETS_SUBPATH)))
}

export function resolveOrcaResourcesDir() {
  const candidates = []

  if (typeof process.resourcesPath === 'string' && process.resourcesPath.length > 0) {
    candidates.push(process.resourcesPath)
  }

  if (typeof process.execPath === 'string' && process.execPath.length > 0) {
    const execDir = path.dirname(process.execPath)
    candidates.push(path.join(execDir, 'resources'))
    candidates.push(path.resolve(execDir, '..', 'Resources'))
    candidates.push(path.resolve(execDir, '..', 'resources'))
  }

  if (process.platform === 'win32') {
    if (process.env.LOCALAPPDATA) {
      candidates.push(path.join(process.env.LOCALAPPDATA, 'Programs', 'orca', 'resources'))
    }
    if (process.env.ProgramFiles) {
      candidates.push(path.join(process.env.ProgramFiles, 'Orca', 'resources'))
    }
    if (process.env['ProgramFiles(x86)']) {
      candidates.push(path.join(process.env['ProgramFiles(x86)'], 'Orca', 'resources'))
    }
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Orca.app/Contents/Resources')
    candidates.push(path.join(os.homedir(), 'Applications', 'Orca.app', 'Contents', 'Resources'))
  } else {
    candidates.push('/opt/Orca/resources')
    candidates.push('/opt/orca/resources')
    candidates.push('/usr/lib/orca/resources')
    candidates.push('/usr/share/orca/resources')
    candidates.push(path.join(os.homedir(), '.local', 'share', 'orca', 'resources'))
  }

  const seen = new Set()
  for (const dir of candidates) {
    const normalized = path.normalize(dir)
    if (seen.has(normalized)) continue
    seen.add(normalized)
    if (isValidResourcesDir(normalized)) return normalized
  }
  return null
}

function parseSemver(version) {
  if (typeof version !== 'string') return null
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-[A-Za-z0-9.-]+)?$/.exec(version.trim())
  if (!match) return null
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3])
  }
}

export function isVersionSupported(version) {
  const parsed = parseSemver(version)
  const min = parseSemver(MIN_ORCA_VERSION)
  if (!parsed || !min) return false
  if (parsed.major !== SUPPORTED_MAJOR) return false
  if (parsed.minor !== min.minor) return parsed.minor > min.minor
  return parsed.patch >= min.patch
}

export function readOrcaVersion(resourcesDir) {
  const asarPath = path.join(resourcesDir, 'app.asar')
  // Inside Electron's worker runtime, app.asar is mounted as a virtual directory.
  try {
    const pkgPath = path.join(asarPath, 'package.json')
    if (existsSync(pkgPath)) {
      const parsed = JSON.parse(readFileSync(pkgPath, 'utf8'))
      if (typeof parsed?.version === 'string') return parsed.version
    }
  } catch {
    // Fall through to raw asar header parsing (plain Node.js CLI).
  }

  if (!existsSync(asarPath)) return 'unknown'
  let fd
  try {
    fd = openSync(asarPath, 'r')
    const sb = Buffer.alloc(16)
    const sbRead = readSync(fd, sb, 0, 16, 0)
    if (sbRead < 16) return 'unknown'
    const headerSize = sb.readUInt32LE(12)
    if (headerSize === 0 || headerSize > 64 * 1024 * 1024) return 'unknown'
    const hBuf = Buffer.alloc(headerSize)
    const hRead = readSync(fd, hBuf, 0, headerSize, 16)
    if (hRead < headerSize) return 'unknown'
    const header = JSON.parse(hBuf.toString('utf8'))
    const pkg = header?.files?.['package.json']
    if (!pkg || typeof pkg.size !== 'number' || pkg.size <= 0 || pkg.size > 1024 * 1024) {
      return 'unknown'
    }
    const dataOffset = 8 + sb.readUInt32LE(4)
    const pBuf = Buffer.alloc(pkg.size)
    const pRead = readSync(fd, pBuf, 0, pkg.size, dataOffset + Number(pkg.offset))
    if (pRead < pkg.size) return 'unknown'
    const parsed = JSON.parse(pBuf.toString('utf8'))
    return typeof parsed?.version === 'string' ? parsed.version : 'unknown'
  } catch {
    return 'unknown'
  } finally {
    if (fd !== undefined) {
      try {
        closeSync(fd)
      } catch {
        // Ignore close error
      }
    }
  }
}

function countMatches(text, regex) {
  regex.lastIndex = 0
  let count = 0
  while (regex.exec(text) !== null) count += 1
  regex.lastIndex = 0
  return count
}

function findTargetFiles(assetsDir) {
  const files = readdirSync(assetsDir).filter((f) => f.endsWith('.js'))
  const noticesCandidates = []
  const clientCandidates = []

  // Fast filename prefix filter first, with content-based fallback below.
  for (const name of files) {
    const full = path.join(assetsDir, name)
    if (name.startsWith('structured-agent-session-delivery-notices-')) {
      noticesCandidates.push({ name, full })
    } else if (name.startsWith('client-')) {
      clientCandidates.push({ name, full })
    }
  }

  if (noticesCandidates.length === 0 || clientCandidates.length === 0) {
    for (const name of files) {
      const full = path.join(assetsDir, name)
      const txt = readFileSync(full, 'utf8')
      if (
        noticesCandidates.length === 0 &&
        txt.includes('onClearSent') &&
        txt.includes('conversationKey')
      ) {
        noticesCandidates.push({ name, full })
      }
      if (
        clientCandidates.length === 0 &&
        txt.includes('contextClear') &&
        txt.includes('.sequence>=')
      ) {
        clientCandidates.push({ name, full })
      }
    }
  }

  const pickSingle = (list, re) => {
    const matched = []
    let ambiguousMatches = 0
    for (const item of list) {
      const text = readFileSync(item.full, 'utf8')
      const alreadyPatched = text.includes(`/*${MARKER}*/`)
      const matchCount = alreadyPatched ? 0 : countMatches(text, re)
      if (matchCount > 1) {
        ambiguousMatches += matchCount
      } else if (alreadyPatched || matchCount === 1) {
        matched.push({ ...item, text, alreadyPatched, matchCount })
      }
    }
    return { matched, ambiguousMatches }
  }

  return {
    notices: pickSingle(noticesCandidates, NOTICES_RE),
    client: pickSingle(clientCandidates, CLIENT_RE)
  }
}

function backupDirFor(version, backupsRoot) {
  const safe = String(version || 'unknown').replace(/[^A-Za-z0-9._-]/g, '_')
  return path.join(backupsRoot, safe)
}

function manifestPathFor(version, backupsRoot) {
  return path.join(backupDirFor(version, backupsRoot), 'manifest.json')
}

function validateEsmSyntax(content, label, backupsRoot) {
  const tmpDir = path.join(backupsRoot, '_verify')
  mkdirSync(tmpDir, { recursive: true })
  const tmpFile = path.join(tmpDir, `${label}-${process.pid}-${Date.now()}.mjs`)
  try {
    writeFileSync(tmpFile, content, 'utf8')
    execFileSync(process.execPath, ['--check', tmpFile], {
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
      windowsHide: true,
      timeout: 20000,
      stdio: 'pipe'
    })
  } finally {
    try {
      rmSync(tmpFile, { force: true })
    } catch {
      // Ignore cleanup error
    }
  }
}

function resolvePaths(options = {}) {
  const resourcesDir = options.resourcesDir ?? resolveOrcaResourcesDir()
  const backupsRoot = options.backupsRoot ?? resolveBackupsRoot()
  return { resourcesDir, backupsRoot }
}

function verifyBackupEntry(entry, bDir) {
  if (!entry || typeof entry.name !== 'string' || typeof entry.originalSha256 !== 'string') {
    return { ok: false, reason: 'Invalid backup manifest entry.' }
  }
  const backupFile = path.join(bDir, entry.name)
  if (!existsSync(backupFile)) {
    return { ok: false, reason: `Missing backup file for ${entry.name}.` }
  }
  const buf = readFileSync(backupFile)
  if (sha256(buf) !== entry.originalSha256) {
    return { ok: false, reason: `Backup checksum mismatch for ${entry.name}.` }
  }
  return { ok: true, backupFile, buf }
}

export function getStatus(options = {}) {
  const { resourcesDir, backupsRoot } = resolvePaths(options)
  if (!resourcesDir) {
    return {
      ok: false,
      state: 'not-found',
      reason: 'Could not locate the Orca installation resources directory.'
    }
  }

  const assetsDir = path.join(resourcesDir, ASSETS_SUBPATH)
  if (!existsSync(assetsDir)) {
    return {
      ok: false,
      state: 'not-found',
      reason: 'Could not find app.asar.unpacked/out/renderer/assets inside Orca.'
    }
  }

  const orcaVersion = readOrcaVersion(resourcesDir)
  const hasBackup = existsSync(manifestPathFor(orcaVersion, backupsRoot))

  if (!isVersionSupported(orcaVersion)) {
    return {
      ok: false,
      state: 'incompatible',
      orcaVersion,
      hasBackup,
      reason: `Unsupported Orca version "${orcaVersion}" (requires >=${MIN_ORCA_VERSION} and <${SUPPORTED_MAJOR + 1}.0.0). No files were modified.`
    }
  }

  const { notices, client } = findTargetFiles(assetsDir)
  if (
    notices.ambiguousMatches > 0 ||
    client.ambiguousMatches > 0 ||
    notices.matched.length !== 1 ||
    client.matched.length !== 1
  ) {
    return {
      ok: false,
      state: 'incompatible',
      orcaVersion,
      hasBackup,
      reason: `Unexpected pattern match count (notices=${notices.matched.length}, client=${client.matched.length}, ambiguous=${notices.ambiguousMatches + client.ambiguousMatches}). No files were modified.`
    }
  }

  const n = notices.matched[0]
  const c = client.matched[0]
  const state =
    n.alreadyPatched && c.alreadyPatched
      ? 'applied'
      : !n.alreadyPatched && !c.alreadyPatched
        ? 'unpatched'
        : 'partial'

  return {
    ok: true,
    state,
    orcaVersion,
    hasBackup,
    files: {
      notices: n.name,
      client: c.name
    }
  }
}

export function applyPatch(options = {}) {
  const { resourcesDir, backupsRoot } = resolvePaths(options)
  if (!resourcesDir) {
    return {
      ok: false,
      changed: false,
      state: 'not-found',
      reason: 'Could not locate the Orca installation resources directory.'
    }
  }

  const assetsDir = path.join(resourcesDir, ASSETS_SUBPATH)
  if (!existsSync(assetsDir)) {
    return {
      ok: false,
      changed: false,
      state: 'not-found',
      reason: 'Could not find app.asar.unpacked/out/renderer/assets inside Orca.'
    }
  }

  const orcaVersion = readOrcaVersion(resourcesDir)
  if (!isVersionSupported(orcaVersion)) {
    return {
      ok: false,
      changed: false,
      state: 'incompatible',
      orcaVersion,
      reason: `Unsupported Orca version "${orcaVersion}" (requires >=${MIN_ORCA_VERSION} and <${SUPPORTED_MAJOR + 1}.0.0). No files were modified.`
    }
  }

  const { notices, client } = findTargetFiles(assetsDir)
  if (
    notices.ambiguousMatches > 0 ||
    client.ambiguousMatches > 0 ||
    notices.matched.length !== 1 ||
    client.matched.length !== 1
  ) {
    return {
      ok: false,
      changed: false,
      state: 'incompatible',
      orcaVersion,
      reason: `Orca v${orcaVersion} does not match the expected renderer code (notices=${notices.matched.length}, client=${client.matched.length}, ambiguous=${notices.ambiguousMatches + client.ambiguousMatches}). No files were modified.`
    }
  }

  const n = notices.matched[0]
  const c = client.matched[0]

  if (n.alreadyPatched && c.alreadyPatched) {
    return {
      ok: true,
      changed: false,
      state: 'applied',
      orcaVersion,
      files: { notices: n.name, client: c.name }
    }
  }

  const nextNotices = n.alreadyPatched ? n.text : n.text.replace(NOTICES_RE, NOTICES_REPLACEMENT)
  const nextClient = c.alreadyPatched ? c.text : c.text.replace(CLIENT_RE, CLIENT_REPLACEMENT)

  if (!nextNotices.includes(`/*${MARKER}*/`) || !nextClient.includes(`/*${MARKER}*/`)) {
    return {
      ok: false,
      changed: false,
      state: 'incompatible',
      orcaVersion,
      reason: 'Replacement did not produce the expected patch marker. Aborted with no changes.'
    }
  }

  // Validate full ESM syntax before creating backups or touching Orca files.
  try {
    if (!n.alreadyPatched) validateEsmSyntax(nextNotices, 'notices', backupsRoot)
    if (!c.alreadyPatched) validateEsmSyntax(nextClient, 'client', backupsRoot)
  } catch (err) {
    return {
      ok: false,
      changed: false,
      state: 'syntax-error',
      orcaVersion,
      reason: `Syntax validation failed before writing: ${err?.message ?? err}`
    }
  }

  // Save and SHA-256 verify original backups outside Orca's install directory.
  const bDir = backupDirFor(orcaVersion, backupsRoot)
  mkdirSync(bDir, { recursive: true })
  const mPath = manifestPathFor(orcaVersion, backupsRoot)

  let existingManifest
  try {
    existingManifest = existsSync(mPath)
      ? JSON.parse(readFileSync(mPath, 'utf8'))
      : { orcaVersion, createdAt: new Date().toISOString(), files: {} }
  } catch (err) {
    return {
      ok: false,
      changed: false,
      state: 'backup-error',
      orcaVersion,
      reason: `Could not read existing backup manifest: ${err?.message ?? err}`
    }
  }

  const saveAndVerifyOriginal = (key, target) => {
    if (target.alreadyPatched) {
      if (existingManifest.files?.[key]) {
        return verifyBackupEntry(existingManifest.files[key], bDir)
      }
      return { ok: true }
    }

    const existingEntry = existingManifest.files?.[key]
    if (existingEntry) {
      const check = verifyBackupEntry(existingEntry, bDir)
      if (!check.ok) return check
      const currentSha = sha256(readFileSync(target.full))
      if (currentSha !== existingEntry.originalSha256) {
        return {
          ok: false,
          reason: `Existing backup for ${target.name} does not match current unpatched file. Refusing to overwrite backup.`
        }
      }
      return check
    }

    const origBuf = readFileSync(target.full)
    const originalSha256 = sha256(origBuf)
    const backupFile = path.join(bDir, target.name)
    writeFileAtomic(backupFile, origBuf)

    const verifyBuf = readFileSync(backupFile)
    if (sha256(verifyBuf) !== originalSha256) {
      return {
        ok: false,
        reason: `Backup verification failed after writing ${target.name}. Aborted before patching.`
      }
    }

    existingManifest.files[key] = {
      name: target.name,
      originalSha256
    }
    return { ok: true, backupFile, buf: verifyBuf }
  }

  const noticesBackup = saveAndVerifyOriginal('notices', n)
  if (!noticesBackup.ok) {
    return {
      ok: false,
      changed: false,
      state: 'backup-error',
      orcaVersion,
      reason: noticesBackup.reason
    }
  }

  const clientBackup = saveAndVerifyOriginal('client', c)
  if (!clientBackup.ok) {
    return {
      ok: false,
      changed: false,
      state: 'backup-error',
      orcaVersion,
      reason: clientBackup.reason
    }
  }

  for (const [key, file, content] of [['notices', n, nextNotices], ['client', c, nextClient]]) {
    if (!file.alreadyPatched) existingManifest.files[key].patchedSha256 = sha256(Buffer.from(content))
  }
  writeFileAtomic(mPath, JSON.stringify(existingManifest, null, 2), 'utf8')

  // Apply both files atomically; roll back previously written file if a later write fails.
  const written = []
  try {
    if (!n.alreadyPatched) {
      writeFileAtomic(n.full, nextNotices, 'utf8')
      written.push({ full: n.full, backup: path.join(bDir, n.name) })
    }
    if (!c.alreadyPatched) {
      writeFileAtomic(c.full, nextClient, 'utf8')
      written.push({ full: c.full, backup: path.join(bDir, c.name) })
    }
  } catch (err) {
    for (const w of written) {
      try {
        if (existsSync(w.backup)) writeFileAtomic(w.full, readFileSync(w.backup))
      } catch {
        // Best-effort rollback
      }
    }
    return {
      ok: false,
      changed: false,
      state: 'write-error',
      orcaVersion,
      reason: `Error writing patched files (rolled back automatically): ${err?.message ?? err}`
    }
  }

  return {
    ok: true,
    changed: true,
    state: 'applied',
    orcaVersion,
    files: { notices: n.name, client: c.name }
  }
}

export function revertPatch(options = {}) {
  const { resourcesDir, backupsRoot } = resolvePaths(options)
  if (!resourcesDir) {
    return {
      ok: false,
      changed: false,
      reason: 'Could not locate the Orca installation resources directory.'
    }
  }

  const assetsDir = path.join(resourcesDir, ASSETS_SUBPATH)
  const orcaVersion = readOrcaVersion(resourcesDir)
  const mPath = manifestPathFor(orcaVersion, backupsRoot)

  if (!existsSync(mPath)) {
    return {
      ok: false,
      changed: false,
      orcaVersion,
      reason: `No verified backup found for Orca v${orcaVersion}.`
    }
  }

  let manifest
  try {
    manifest = JSON.parse(readFileSync(mPath, 'utf8'))
  } catch (err) {
    return {
      ok: false,
      changed: false,
      orcaVersion,
      reason: `Could not read backup manifest for Orca v${orcaVersion}: ${err?.message ?? err}`
    }
  }

  const bDir = backupDirFor(orcaVersion, backupsRoot)
  const plan = []

  for (const key of ['notices', 'client']) {
    const entry = manifest?.files?.[key]
    if (!entry?.name || path.basename(entry.name) !== entry.name) {
      return { ok: false, changed: false, orcaVersion, reason: 'Incomplete backup manifest' }
    }

    const check = verifyBackupEntry(entry, bDir)
    if (!check.ok) {
      return {
        ok: false,
        changed: false,
        orcaVersion,
        reason: check.reason
      }
    }

    const destFile = path.join(assetsDir, entry.name)
    if (!existsSync(destFile)) {
      return {
        ok: false,
        changed: false,
        orcaVersion,
        reason: `Missing destination file for ${entry.name}.`
      }
    }

    const origBuf = check.buf
    const before = readFileSync(destFile)
    if (!before.equals(origBuf)) {
      // Older versions only saved the original. Rebuild the expected edit from it.
      const source = origBuf.toString('utf8')
      const expected = key === 'client'
        ? source.replace(CLIENT_RE, CLIENT_REPLACEMENT)
        : source.replace(NOTICES_RE, NOTICES_REPLACEMENT)
      const known = entry.patchedSha256 || sha256(Buffer.from(expected))
      if (sha256(before) !== known) {
        return { ok: false, changed: false, orcaVersion, reason: 'Unexpected changes in ' + entry.name }
      }
    }
    plan.push({ file: destFile, before, after: origBuf })
  }
  const restored = restoreFiles(plan)

  return {
    ok: true,
    changed: restored > 0,
    state: 'unpatched',
    orcaVersion,
    restored
  }
}

// CLI mode: node patcher.mjs status|apply|revert
const isMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))

if (isMain) {
  const cmd = (process.argv[2] || 'status').toLowerCase()
  const res =
    cmd === 'apply' ? applyPatch() : cmd === 'revert' ? revertPatch() : getStatus()
  console.log(JSON.stringify(res, null, 2))
  if (!res.ok) process.exitCode = 1
}
