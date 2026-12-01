import type { PreloadApi } from "../../../../../preload/api-types";
import {
  DEFAULT_LOCAL_ORCA_PROFILE_ID,
  createDefaultLocalOrcaProfile,
} from "../../../../../shared/orca-profiles/orca-profiles";
import type { OrcaProfileAuthStatus } from "../../../../../shared/orca-profiles/orca-profiles";
import type { OrcaAccountServerStatus } from "../../../../../shared/orca-account-server-sign-in";
import { callRuntimeRpc } from "../../../runtime/rpc/calls/runtime-rpc-call";
import { noopUnsubscribe } from "../web-storage";

export function createWebOrcaProfilesApi(): Partial<PreloadApi> {
  const unconfiguredStatus = (): OrcaProfileAuthStatus => ({
    activeProfileId: DEFAULT_LOCAL_ORCA_PROFILE_ID,
    configured: false,
    state: "unconfigured" as const,
    persistence: "none" as const,
    setupMessage:
      "Orca Cloud sign-in is not available in the browser fallback.",
  });
  // Prellow: a browser has no account of its own; the server it talks to has one, so the browser shows that one.
  const webOrcaProfileAuthStatus = async (): Promise<OrcaProfileAuthStatus> => {
    try {
      const server = await callRuntimeRpc<OrcaAccountServerStatus>(
        { kind: "local" },
        "orcaAccount.status",
      );
      const signedIn = server.state === "signed-in";
      return {
        activeProfileId: DEFAULT_LOCAL_ORCA_PROFILE_ID,
        configured: server.state !== "unconfigured",
        state:
          server.state === "signed-in"
            ? "connected"
            : server.state === "signed-out"
              ? "local"
              : server.state === "reconnect-required"
                ? "reconnect-required"
                : "unconfigured",
        persistence:
          server.storage.kind === "refused"
            ? ("none" as const)
            : ("encrypted" as const),
        ...(signedIn && server.email
          ? {
              cloud: {
                cloudProfileId: DEFAULT_LOCAL_ORCA_PROFILE_ID,
                userId: server.email,
                email: server.email,
                displayName: server.displayName,
                activeOrgId: server.orgId,
                activeOrgName: server.orgName,
                linkedAt: server.lastConfirmedAt ?? 0,
              },
            }
          : {}),
        ...(server.organizations
          ? { organizations: server.organizations }
          : {}),
        ...(server.reason ? { credentialError: server.reason } : {}),
      };
    } catch {
      return unconfiguredStatus();
    }
  };
  return {
    orcaProfiles: {
      list: () =>
        Promise.resolve({
          activeProfileId: DEFAULT_LOCAL_ORCA_PROFILE_ID,
          profiles: [createDefaultLocalOrcaProfile(0)],
          multiProfileUi: false,
        }),
      authStatus: webOrcaProfileAuthStatus,
      onAuthStatusChanged: () => noopUnsubscribe,
      onSignInProgressChanged: () => noopUnsubscribe,
      createLocal: () =>
        Promise.resolve({
          activeProfileId: DEFAULT_LOCAL_ORCA_PROFILE_ID,
          profiles: [createDefaultLocalOrcaProfile(0)],
          profile: createDefaultLocalOrcaProfile(0),
        }),
      createCloudLinked: async () => ({
        status: "unconfigured",
        auth: await webOrcaProfileAuthStatus(),
      }),
      switchProfile: () => Promise.resolve({ status: "already-active" }),
      transferProject: (args) =>
        Promise.resolve({
          status: "duplicate-target",
          sourceProfileId: args.sourceProfileId,
          targetProfileId: args.targetProfileId,
          sourceRepoId: args.repoId,
          duplicateRepoId: args.repoId,
        }),
      findProjectProfiles: async () => ({ projects: [] }),
      connectCurrent: async () => ({
        status: "unconfigured",
        auth: await webOrcaProfileAuthStatus(),
      }),
      signInProgress: async () => null,
      cancelSignIn: async () => {},
      refreshAuth: async () => ({
        status: "unconfigured",
        auth: await webOrcaProfileAuthStatus(),
      }),
      signOutCurrent: async () => {
        // Prellow: signing out of the browser means signing the server out of its Orca account.
        await callRuntimeRpc({ kind: "local" }, "orcaAccount.signOut");
        return {
          status: "signed-out" as const,
          auth: await webOrcaProfileAuthStatus(),
          activeProfileId: DEFAULT_LOCAL_ORCA_PROFILE_ID,
          profiles: [createDefaultLocalOrcaProfile(0)],
        };
      },
      selectOrg: async () => ({
        status: "unconfigured",
        auth: await webOrcaProfileAuthStatus(),
      }),
      orgMembersList: async () => ({ status: "unconfigured" }),
      orgMemberInvite: async () => ({ status: "unconfigured" }),
      orgInviteRevoke: async () => ({ status: "unconfigured" }),
      orgMemberChangeRole: async () => ({ status: "unconfigured" }),
      orgMemberRemove: async () => ({ status: "unconfigured" }),
      openCloudConsole: async () => ({ status: "unconfigured" }),
    },
  };
}
