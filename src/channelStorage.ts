import { getLatestVersion } from "./versions";

// A frozen release names its storage prefix outright — `v8:` — because the
// whole snapshot only ever runs as one version. The live components can't:
// they're a single build served as three channels, so the prefix has to be
// read from the path each time it's used. Without it, publishing a policy in
// EAP changes the policy GA displays, and the state survives a reload.

export type Channel = "ga" | "eap" | "vision";

export function getChannel(pathname = window.location.pathname): Channel {
  if (pathname.startsWith("/vision")) return "vision";
  if (pathname.startsWith("/eap")) return "eap";

  return "ga";
}

/**
 * The prefix a channel's browser storage keys carry. GA answers to both /v9
 * and the bare /admin, so it's named from the latest release rather than the
 * path — the two aliases have to reach the same state, and freezing a release
 * should carry the prefix forward with it.
 */
export function storagePrefix(pathname?: string): string {
  const channel = getChannel(pathname);
  const latest = getLatestVersion().id;

  if (channel === "vision") return "vision:";

  return channel === "eap" ? `${latest}-eap:` : `${latest}:`;
}

export function channelKey(key: string, pathname?: string): string {
  return `${storagePrefix(pathname)}${key}`;
}

/**
 * Module state outlives a channel switch, since moving between /v9, /eap, and
 * /vision never reloads the page. A store built here starts again the first
 * time it's read from a different channel, so a playbook published in EAP
 * isn't already published when GA opens the same page.
 */
export function channelScoped<T>(create: () => T) {
  let channel = getChannel();
  let value = create();

  return {
    read(): T {
      const current = getChannel();

      if (current !== channel) {
        channel = current;
        value = create();
      }

      return value;
    },
    write(next: T) {
      channel = getChannel();
      value = next;
    },
  };
}
