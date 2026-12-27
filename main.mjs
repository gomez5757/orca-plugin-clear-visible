import { applyPatch, getStatus, revertPatch } from './patcher.mjs'

const STORAGE_KEY_NOTIFIED = 'notified_version_v1'

async function showNotification(orca, title, body) {
  try {
    if (orca.host.has('notifications.show')) {
      await orca.host.call('notifications.show', { title, body }).catch(() => {})
    }
  } catch (err) {
    orca.log(`notify error: ${err?.message ?? err}`)
  }
}

async function notifyOncePerVersion(orca, key, title, body) {
  try {
    const prev = await orca.storage.get(STORAGE_KEY_NOTIFIED)
    if (prev === key) return
    await orca.storage.set(STORAGE_KEY_NOTIFIED, key)
    await showNotification(orca, title, body)
  } catch (err) {
    orca.log(`notify error: ${err?.message ?? err}`)
  }
}

async function getConfig(orca) {
  try {
    const cfg = await orca.settings.get()
    return {
      enabled: cfg?.enabled === true,
      autoReapply: cfg?.autoReapply === true
    }
  } catch {
    // Safe fail-closed defaults: never patch if settings cannot be read.
    return {
      enabled: false,
      autoReapply: false
    }
  }
}

async function handleApply(orca, { oncePerVersion = false } = {}) {
  const res = applyPatch()
  orca.log(`[apply] ${JSON.stringify(res)}`)

  if (res.ok && res.changed) {
    const title = 'Keep History After /clear applied'
    const body = `Patched Orca v${res.orcaVersion}. Reload Orca (Ctrl+R / Cmd+R) to activate it.`
    if (oncePerVersion) {
      await notifyOncePerVersion(orca, `applied:${res.orcaVersion}`, title, body)
    } else {
      await showNotification(orca, title, body)
    }
  } else if (!res.ok && res.state === 'incompatible') {
    await notifyOncePerVersion(
      orca,
      `incompatible:${res.orcaVersion}`,
      'Keep History After /clear paused',
      `Orca v${res.orcaVersion} did not match the expected code or version. No files were modified.`
    )
  } else if (!res.ok && !oncePerVersion) {
    await showNotification(
      orca,
      'Keep History After /clear failed',
      res.reason || 'Could not apply patch. Check plugin logs for details.'
    )
  }

  return res
}

async function handleRevert(orca, { force = false } = {}) {
  const current = getStatus()
  if (!force && current.state !== 'applied' && current.state !== 'partial') {
    return current
  }

  const res = revertPatch()
  orca.log(`[revert] ${JSON.stringify(res)}`)

  if (res.ok && res.changed) {
    await showNotification(
      orca,
      'Keep History After /clear reverted',
      `Restored original Orca v${res.orcaVersion} files. Reload Orca (Ctrl+R / Cmd+R) to apply.`
    )
  } else if (!res.ok && force) {
    await showNotification(
      orca,
      'Keep History After /clear revert failed',
      res.reason || 'Could not restore original files. Check plugin logs for details.'
    )
  }

  return res
}

export default async function activate(orca) {
  let prevConfig = await getConfig(orca)

  orca.commands.register('apply', async () => {
    const res = await handleApply(orca, { oncePerVersion: false })
    if (res.ok && res.changed) {
      return `Applied patch to Orca v${res.orcaVersion}. Reload Orca (Ctrl+R / Cmd+R) to activate.`
    }
    if (res.ok) {
      return `Patch is already applied to Orca v${res.orcaVersion}.`
    }
    return `Could not apply patch: ${res.reason}`
  })

  orca.commands.register('revert', async () => {
    const res = await handleRevert(orca, { force: true })
    if (res.ok && res.changed) {
      return `Restored original Orca v${res.orcaVersion} files. Reload Orca (Ctrl+R / Cmd+R) to apply.`
    }
    if (res.ok) {
      return `Orca v${res.orcaVersion} is already using its original files.`
    }
    return `Could not revert patch: ${res.reason}`
  })

  orca.commands.register('status', async () => {
    const s = getStatus()
    if (!s.ok) return `Status: ${s.state} — ${s.reason}`
    const label =
      s.state === 'applied'
        ? 'Applied (history stays visible after /clear)'
        : s.state === 'unpatched'
          ? 'Original Orca files (unpatched)'
          : 'Partially patched'
    return `Orca v${s.orcaVersion}: ${label}. Verified backup: ${s.hasBackup ? 'yes' : 'no'}.`
  })

  orca.settings.onDidChange(async () => {
    const nextConfig = await getConfig(orca)
    const turnedOn = !prevConfig.enabled && nextConfig.enabled
    const turnedOff = prevConfig.enabled && !nextConfig.enabled
    const autoTurnedOn = !prevConfig.autoReapply && nextConfig.autoReapply
    prevConfig = nextConfig

    if (turnedOn || (nextConfig.enabled && autoTurnedOn)) {
      await handleApply(orca, { oncePerVersion: false })
    } else if (turnedOff) {
      await handleRevert(orca, { force: false })
    }
  })

  // Safe opt-in default: do NOTHING on activation when disabled.
  if (!prevConfig.enabled) {
    orca.log('[startup] disabled (opt-in); no Orca files touched.')
    return
  }

  if (prevConfig.autoReapply) {
    await handleApply(orca, { oncePerVersion: true })
  } else {
    const s = getStatus()
    orca.log(`[startup] autoReapply is off; status=${s.state} version=${s.orcaVersion ?? 'unknown'}`)
  }
}

export function deactivate() {}
