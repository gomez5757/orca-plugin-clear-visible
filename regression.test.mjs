import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync as write, readFileSync as read, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { applyPatch, revertPatch } from './patcher.mjs'

const root = mkdtempSync(join(tmpdir(), 'restore-test-'))
const hash = data => createHash('sha256').update(data).digest('hex')
const assetsDir = join(root, 'app.asar.unpacked/out/renderer/assets')
const backupsRoot = join(root, 'backups')
const backupDir = join(backupsRoot, 'unknown')
const side = false
const originals = side ? join(backupDir, 'originals') : backupDir
const opt = { assetsDir, backupDir, resourcesDir: root, backupsRoot }
const keys = side ? ['client', 'sidebar'] : ['notices', 'client']
const files = {}
try {
  for (const dir of [originals, assetsDir]) mkdirSync(dir, { recursive: true })
  for (const key of keys) {
    const name = key + '.js'
    files[key] = { name, originalSha256: hash('base'), patchedSha256: hash('edited') }
    write(join(originals, name), 'base')
    write(join(assetsDir, name), 'edited')
  }
  write(join(backupDir, 'manifest.json'), JSON.stringify({ files }))
  const first = join(assetsDir, files[keys[0]].name)
  const second = join(originals, files[keys[1]].name)
  const reject = () => {
    if (side) assert.throws(() => revertPatch(opt))
    else assert.equal(revertPatch(opt).ok, false)
  }
  write(second, 'broken')
  reject()
  assert.equal(read(first, 'utf8'), 'edited')
  write(second, 'base')
  const later = '/*orca-visor-lateral:v1*/later'
  write(first, later)
  reject()
  assert.equal(read(first, 'utf8'), later)
  write(first, 'edited')
  assert.equal(revertPatch(opt).changed, true)
  assert.equal(read(first, 'utf8'), 'base')
  assert.equal(revertPatch(opt).changed, false)
} finally {
  rmSync(root, { recursive: true, force: true })
}

// A clean compatible fixture, then apply twice and restore without touching the application.
const resourcesDir = mkdtempSync(join(tmpdir(), 'compat-test-'))
try {
  const assets = join(resourcesDir, 'app.asar.unpacked/out/renderer/assets')
  mkdirSync(assets, { recursive: true })
  mkdirSync(join(resourcesDir, 'app.asar'))
  write(join(resourcesDir, 'app.asar/package.json'), JSON.stringify({ version: '1.4.310' }))
  const notices = 'function f(){let a=b.floor,c=(0,d.useMemo)(()=>e(f,a),[a,f]),g=h(i,b.clears);return{rows:c,clearing:j!==null||k,clears:b.clears,conversationKey:g,onClearSent:l}}'
  const client = 'function a(b,c=d(b)){return c>0?b.filter(e=>e.sequence>=c):b}function f(g,h){return g&&g.epoch===h?g.sequence:0}function i(j,k){return k&&!j.some(l=>m(l.body))}'
  const n = join(assets, 'structured-agent-session-delivery-notices-test.js')
  const c = join(assets, 'client-test.js')
  write(n, notices)
  write(c, client)
  const opts = { resourcesDir, backupsRoot: join(resourcesDir, 'backup') }
  const first = applyPatch(opts)
  assert.equal(first.changed, true, first.reason)
  assert.equal(applyPatch(opts).changed, false)
  assert.equal(revertPatch(opts).restored, 2)
  assert.equal(read(n, 'utf8'), notices)
  assert.equal(read(c, 'utf8'), client)
} finally {
  rmSync(resourcesDir, { recursive: true, force: true })
}
