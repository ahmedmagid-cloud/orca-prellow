// Prellow fork: the one list of desktop-only features the browser client turns back on.
//
// Upstream Orca hides these panes in the browser build because the desktop app serves them through Electron. The Prellow fork runs Orca's
// server on a VPS and shows the browser client in HQ, so each feature below is switched on only after it was checked against the server.
// A feature that is not in PRELLOW_WEB_FEATURES behaves exactly as upstream. Keep this file small and the patch list (PRELLOW-PATCHES.md) in
// step with it: scripts/prellow/check-patch-list.mjs fails when a changed Orca file is not listed.

export type PrellowWebFeature =
  | 'notifications'
  | 'voice'
  | 'workspace-cleanup'
  | 'orca-account'
  | 'mobile'
  | 'ssh'
  | 'plugins'
  | 'advanced'
  | 'bots'

export const PRELLOW_WEB_FEATURES: ReadonlySet<PrellowWebFeature> = new Set<PrellowWebFeature>([
  'notifications',
  'voice',
  'workspace-cleanup',
  'orca-account',
  'mobile',
  'ssh',
  // 'plugins' stays off: the headless server has no plugin host (it only runs inside the desktop app), so the page can only fail to load.
  'advanced',
  'bots'
])

export function prellowWebFeature(id: string): boolean {
  return (PRELLOW_WEB_FEATURES as ReadonlySet<string>).has(id)
}

/** Upstream rule (desktop shows everything, the browser hides desktop-only panes) plus the fork's per-feature exceptions. */
export function showDesktopOnlyFeature(isWebClient: boolean, id: PrellowWebFeature): boolean {
  return !isWebClient || prellowWebFeature(id)
}
