/** The free check opts into the public Snapshot after its production page has been checked. */
export function snapshotDoorHref(enabled: string | undefined, apiBaseUrl: string): string | null {
  if (enabled !== "true") return null;
  if (!/^https?:\/\//i.test(apiBaseUrl)) return null;
  try {
    return new URL("/snapshot", apiBaseUrl).href;
  } catch {
    return null;
  }
}
