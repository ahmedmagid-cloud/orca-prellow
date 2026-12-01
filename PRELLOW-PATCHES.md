# Prellow patches to Orca

This fork is Orca plus the changes below. Everything HQ owns (door, pairing, guard, updater) stays in prellow-hq; this list is only Orca files.
`node scripts/prellow/check-patch-list.mjs` fails when a changed Orca file is missing here, when a listed file is unchanged, or when more than
25 existing Orca files are changed. Files under `src/prellow/`, `src/renderer/src/web/prellow-*`, `scripts/prellow/`, `docs/prellow/` and `PRELLOW-*` are the fork's own and need no row.

Base: the upstream release commit in `PRELLOW-BASE` (v1.4.281). When an upstream release is merged, the merge PR updates `PRELLOW-BASE`.

## How a feature is switched on

`src/renderer/src/web/prellow-capabilities.ts` lists the desktop-only features the browser client shows. A feature stays hidden (as upstream)
until its id is in `PRELLOW_WEB_FEATURES`, which happens in the PR that makes it work against the server.

## Changed Orca files

| File | Why |
| --- | --- |
| `src/renderer/src/components/settings/navigation/settings-navigation-capability-sections.ts` | Settings menu: voice, Orca account, workspace cleanup and mobile entries ask the capability file instead of "is this the browser" |
| `src/renderer/src/components/settings/navigation/settings-navigation-interface-sections.ts` | Settings menu: notifications entry |
| `src/renderer/src/components/settings/navigation/settings-navigation-remote-sections.ts` | Settings menu: SSH hosts, advanced and plugins entries |
| `src/renderer/src/components/settings/navigation/use-settings-navigation-model.ts` | Install-status chip for voice follows the voice switch, not the desktop-only one |
| `src/renderer/src/components/settings/page/settings-advanced-section-renderers.tsx` | Advanced and plugins pages |
| `src/renderer/src/components/settings/page/settings-capability-section-renderers.tsx` | Voice page split from computer use |
| `src/renderer/src/components/settings/page/settings-interface-secondary-section-renderers.tsx` | Notifications page |
| `src/renderer/src/components/settings/page/settings-remote-security-section-renderers.tsx` | SSH hosts page |
| `src/renderer/src/components/settings/page/settings-setup-workflow-section-renderers.tsx` | Orca account, mobile and workspace cleanup pages |
| `src/renderer/src/components/settings/page/use-settings-page-effects.ts` | Voice model list loads when voice is shown |
| `src/renderer/src/components/settings/page/use-settings-store-model.ts` | Adds showDesktopFeature(id) and showVoice to the settings model |
| `src/renderer/src/web/preload-api/app/web-notifications-api.ts` | Notifications use the browser's Notification API (asks permission, skips when the tab is focused) instead of always answering "not supported" |
| `src/renderer/src/components/settings/navigation/settings-navigation-bots-sections.ts` | Bots page and per-bot pages follow the `bots` switch instead of "is this the browser" |
| `src/renderer/src/components/settings/navigation/settings-navigation-workflow-sections.ts` | Shared links entry follows the `bots` switch |
| `src/renderer/src/components/settings/accounts/orca/ServerOrcaAccountPane.tsx` | Can show the account of this app's own server (host id), not only a paired one |
| `src/renderer/src/components/settings/artifacts/ArtifactsSettingsPane.tsx` | In the browser, "Sign in to Orca" opens Settings > Orca Account (the server signs in, the browser cannot) |
| `src/renderer/src/components/bots/BotConnectorsHostNotice.tsx` | Server sign-in button can stay on its page (the browser's own server has no bot tab to show it in) |
| `src/shared/artifacts/artifact-sharing-gate.ts` | A server without a desktop app grants artifact publishing with `PRELLOW_ENABLE_SHARING=1` (the browser cannot switch it on) |
| `src/shared/skills/sharing/agent-skill-sharing-gate.ts` | Same grant for skill sharing |
| `src/renderer/src/web/preload-api/app/web-orca-profiles-api.ts` | The browser shows the server's Orca account (read through the server's own account RPC) instead of always "not configured" |
| `src/renderer/src/components/orca-profiles/OrcaSignInProgress.tsx` | In the browser every "Sign in to Orca" button opens Settings > Orca Account, where the server signs in |
| `src/renderer/src/store/slices/orca-profiles/orca-profiles-auth-actions.ts` | In the browser, connecting an account opens Settings > Orca Account (the server signs in) |
