/**
 * The free check links to the public Snapshot by default (Dave, q187).
 * Setting VITE_SHOW_BUSINESS_SNAPSHOT=false in the build environment hides it again.
 */
export function snapshotDoorHref(flag: string | undefined, apiBaseUrl: string): string | null {
  if (flag?.trim().toLowerCase() === "false") return null;
  if (!/^https?:\/\//i.test(apiBaseUrl)) return null;
  try {
    return new URL("/snapshot", apiBaseUrl).href;
  } catch {
    return null;
  }
}
