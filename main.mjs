import { resolveLocale, t } from './i18n.mjs'
import { applyPatch, getStatus, MIN_ORCA_VERSION, revertPatch } from './patcher.mjs'

const STORAGE_KEY_NOTIFIED = 'notified_version_v1'
const MAX_MAJOR_VERSION = `${Number(MIN_ORCA_VERSION.split('.')[0]) + 1}.0.0`

const STATE_KEYS = {
  'not-found': 'state.notFound',
  incompatible: 'state.incompatible',
  'syntax-error': 'state.syntaxError',
  'backup-error': 'state.backupError',
  'write-error': 'state.writeError'
}

function formatState(locale, state) {
  const key = STATE_KEYS[state]
  return key ? t(locale, key) : String(state ?? '')
}

function formatReason(locale, res, fallback = '') {
  const reason = typeof res?.reason === 'string' ? res.reason : ''
  if (res?.state === 'incompatible') {
    const version = res.orcaVersion ?? 'unknown'
    if (reason.startsWith('Unsupported Orca version')) {
      return t(locale, 'error.unsupportedVersion', {
        version,
        min: MIN_ORCA_VERSION,
        max: MAX_MAJOR_VERSION
      })
    }
    if (reason.startsWith('Replacement did not produce')) {
      return t(locale, 'error.markerMissing')
    }
    const base = t(locale, 'error.codeMismatch', { version })
    const counts = /\(notices=(\d+), client=(\d+), ambiguous=(\d+)\)/.exec(reason)
    if (!counts) return base
    const suffix = t(locale, 'error.matchCounts', {
      notices: counts[1],
      client: counts[2],
      ambiguous: counts[3]
    })
    return suffix.startsWith('（') ? `${base}${suffix}` : `${base} ${suffix}`
  }
  if (res?.state === 'not-found') {
    if (reason.includes('app.asar.unpacked')) {
      return t(locale, 'error.assetsNotFound')
    }
    return t(locale, 'error.resourcesNotFound')
  }
  return reason || fallback
}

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
      autoReapply: cfg?.autoReapply === true,
      language: typeof cfg?.language === 'string' ? cfg.language : 'auto'
    }
  } catch {
    // Safe fail-closed defaults: never patch if settings cannot be read.
    return {
      enabled: false,
      autoReapply: false,
      language: 'auto'
    }
  }
}

async function handleApply(orca, { oncePerVersion = false, locale = 'en' } = {}) {
  const res = applyPatch()
  orca.log(`[apply] ${JSON.stringify(res)}`)

  if (res.ok && res.changed) {
    const title = t(locale, 'notify.applied.title')
    const body = t(locale, 'notify.applied.body', { version: res.orcaVersion })
    if (oncePerVersion) {
      await notifyOncePerVersion(orca, `applied:${res.orcaVersion}`, title, body)
    } else {
      await showNotification(orca, title, body)
    }
  } else if (!res.ok && res.state === 'incompatible') {
    await notifyOncePerVersion(
      orca,
      `incompatible:${res.orcaVersion}`,
      t(locale, 'notify.incompatible.title'),
      t(locale, 'notify.incompatible.body', { version: res.orcaVersion ?? 'unknown' })
    )
  } else if (!res.ok && !oncePerVersion) {
    await showNotification(
      orca,
      t(locale, 'notify.applyFailed.title'),
      formatReason(locale, res, t(locale, 'notify.applyFailed.fallback'))
    )
  }

  return res
}

async function handleRevert(orca, { force = false, locale = 'en' } = {}) {
  const current = getStatus()
  if (!force && current.state !== 'applied' && current.state !== 'partial') {
    return current
  }

  const res = revertPatch()
  orca.log(`[revert] ${JSON.stringify(res)}`)

  if (res.ok && res.changed) {
    await showNotification(
      orca,
      t(locale, 'notify.reverted.title'),
      t(locale, 'notify.reverted.body', { version: res.orcaVersion })
    )
  } else if (!res.ok && force) {
    await showNotification(
      orca,
      t(locale, 'notify.revertFailed.title'),
      formatReason(locale, res, t(locale, 'notify.revertFailed.fallback'))
    )
  }

  return res
}

export default async function activate(orca) {
  let prevConfig = await getConfig(orca)

  const currentLocale = async () => {
    const cfg = await getConfig(orca)
    return resolveLocale(cfg.language)
  }

  orca.commands.register('apply', async () => {
    const locale = await currentLocale()
    const res = await handleApply(orca, { oncePerVersion: false, locale })
    if (res.ok && res.changed) {
      return t(locale, 'command.apply.done', { version: res.orcaVersion })
    }
    if (res.ok) {
      return t(locale, 'command.apply.already', { version: res.orcaVersion })
    }
    return t(locale, 'command.apply.failed', {
      reason: formatReason(locale, res, t(locale, 'notify.applyFailed.fallback'))
    })
  })

  orca.commands.register('revert', async () => {
    const locale = await currentLocale()
    const res = await handleRevert(orca, { force: true, locale })
    if (res.ok && res.changed) {
      return t(locale, 'command.revert.done', { version: res.orcaVersion })
    }
    if (res.ok) {
      return t(locale, 'command.revert.already', { version: res.orcaVersion })
    }
    return t(locale, 'command.revert.failed', {
      reason: formatReason(locale, res, t(locale, 'notify.revertFailed.fallback'))
    })
  })

  orca.commands.register('status', async () => {
    const locale = await currentLocale()
    const s = getStatus()
    if (!s.ok) {
      return t(locale, 'command.status.error', {
        state: formatState(locale, s.state),
        reason: formatReason(locale, s)
      })
    }
    const label =
      s.state === 'applied'
        ? t(locale, 'command.status.applied')
        : s.state === 'unpatched'
          ? t(locale, 'command.status.unpatched')
          : t(locale, 'command.status.partial')
    return t(locale, 'command.status.summary', {
      version: s.orcaVersion,
      label,
      backup: t(locale, s.hasBackup ? 'common.yes' : 'common.no')
    })
  })

  orca.settings.onDidChange(async () => {
    const nextConfig = await getConfig(orca)
    const turnedOn = !prevConfig.enabled && nextConfig.enabled
    const turnedOff = prevConfig.enabled && !nextConfig.enabled
    const autoTurnedOn = !prevConfig.autoReapply && nextConfig.autoReapply
    prevConfig = nextConfig
    const locale = resolveLocale(nextConfig.language)

    if (turnedOn || (nextConfig.enabled && autoTurnedOn)) {
      await handleApply(orca, { oncePerVersion: false, locale })
    } else if (turnedOff) {
      await handleRevert(orca, { force: false, locale })
    }
  })

  // Safe opt-in default: do NOTHING on activation when disabled.
  if (!prevConfig.enabled) {
    orca.log('[startup] disabled (opt-in); no Orca files touched.')
    return
  }

  if (prevConfig.autoReapply) {
    await handleApply(orca, { oncePerVersion: true, locale: resolveLocale(prevConfig.language) })
  } else {
    const s = getStatus()
    orca.log(`[startup] autoReapply is off; status=${s.state} version=${s.orcaVersion ?? 'unknown'}`)
  }
}

export function deactivate() {}
