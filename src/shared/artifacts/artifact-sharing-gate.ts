// Public artifact URLs require a user-granted capability; main/CLI/Settings share this gate.
import type { GlobalSettings } from '../settings/global-settings-types'

export const ARTIFACT_SHARING_DISABLED_CODE = 'artifact_sharing_disabled'

// The gate has no caller identity and also denies human CLI sharing; wording must describe device-wide permission.
export const ARTIFACT_SHARING_DISABLED_MESSAGE =
  'Publishing artifacts is off for this device. Nothing running here — agents or the orca CLI — can mint public artifact links until you allow it.'

export const ARTIFACT_SHARING_DISABLED_NEXT_STEPS: readonly string[] = [
  'Open Settings → Artifacts in the Orca desktop app on this device.',
  'Turn on "Allow publishing public artifact links".',
  'Run the share command again.'
]

export class ArtifactSharingDisabledError extends Error {
  readonly code = ARTIFACT_SHARING_DISABLED_CODE
  readonly data = { nextSteps: [...ARTIFACT_SHARING_DISABLED_NEXT_STEPS] }

  constructor() {
    super(ARTIFACT_SHARING_DISABLED_MESSAGE)
    this.name = 'ArtifactSharingDisabledError'
  }
}

/** Only explicit `true` grants: new profiles store it from defaults; absent or `false` denies. */
export function isArtifactSharingEnabled(
  settings: Pick<GlobalSettings, 'artifactSharingEnabled'> | null | undefined
): boolean {
  return prellowServerGrantsSharing() || settings?.artifactSharingEnabled === true
}

// Prellow: a server without a desktop app has nowhere to switch publishing on (the browser cannot change it), so its
// launcher grants it with PRELLOW_ENABLE_SHARING=1. The browser bundle has no `process`, so it only reads the host's answer.
function prellowServerGrantsSharing(): boolean {
  return typeof process !== 'undefined' && process.env?.PRELLOW_ENABLE_SHARING === '1'
}

export function assertArtifactSharingAllowed(isEnabled: () => boolean): void {
  if (!isEnabled()) {
    throw new ArtifactSharingDisabledError()
  }
}
