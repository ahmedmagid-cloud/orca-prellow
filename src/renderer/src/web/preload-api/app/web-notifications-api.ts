import type { PreloadApi } from '../../../../../preload/api-types'
import { getBrowserPlatform } from '../web-storage'

// Why: the browser client has no desktop notification bridge, but the page itself can show
// notifications through the Web Notification API (works over https or localhost, once allowed).
function browserNotifications(): typeof Notification | null {
  return typeof Notification === 'undefined' ? null : Notification
}

function permissionState(): 'granted' | 'denied' | 'default' | 'unsupported' {
  const n = browserNotifications()
  return n ? n.permission : 'unsupported'
}

function messageFor(args: Record<string, unknown>): { title: string; body: string } {
  const text = (key: string): string => (typeof args[key] === 'string' ? (args[key] as string) : '')
  const project = text('repoLabel')
  const workspace = text('worktreeLabel')
  const title = [project, workspace].filter(Boolean).join(' · ') || 'Orca'
  const body =
    text('agentLastAssistantMessage') || text('terminalTitle') || text('agentPrompt') || 'Needs your attention'
  return { title, body: body.slice(0, 240) }
}

export function createNotificationsApi(): NonNullable<Partial<PreloadApi>['notifications']> {
  return {
    getDesktopAwayState: async () => undefined,
    dispatch: async (args) => {
      const n = browserNotifications()
      if (!n) {
        return { delivered: false, reason: 'not-supported' }
      }
      if (n.permission === 'default') {
        await n.requestPermission().catch(() => undefined)
      }
      if (n.permission !== 'granted') {
        return { delivered: false, reason: 'blocked-by-system' }
      }
      // Why: a visible, focused tab already shows the activity; skip it like the desktop app does.
      if (document.visibilityState === 'visible' && document.hasFocus()) {
        return { delivered: false, reason: 'suppressed-focus' }
      }
      try {
        const { title, body } = messageFor(args as Record<string, unknown>)
        const id = typeof args.notificationId === 'string' ? args.notificationId : undefined
        const note = new n(title, { body, tag: id })
        note.onclick = () => {
          window.focus()
          note.close()
        }
        return { delivered: true }
      } catch {
        return { delivered: false, reason: 'not-displayed' }
      }
    },
    acknowledgeAttention: () => Promise.resolve({ dismissed: 0 }),
    dismiss: () => Promise.resolve({ dismissed: 0 }),
    // The browser client relays nothing to phones, so there is nothing to settle.
    settleStructuredPrompts: () => Promise.resolve(),
    openSystemSettings: () => Promise.resolve(),
    getPermissionStatus: () => {
      const state = permissionState()
      return Promise.resolve({
        supported: state !== 'unsupported',
        platform: getBrowserPlatform(),
        requested: state !== 'default'
      })
    },
    probeDelivery: () => {
      const state = permissionState()
      return Promise.resolve(
        state === 'granted'
          ? { state: 'delivered' as const, authoritative: false }
          : { state: 'unsupported' as const, authoritative: false }
      )
    },
    playSound: () => Promise.resolve({ played: false, reason: 'missing-path' })
  }
}
