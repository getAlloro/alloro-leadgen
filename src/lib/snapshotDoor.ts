/**
 * The free check's idea door: "I have an idea and no website yet" opens the free Alloro Business
 * Snapshot in the main app (getAlloro/alloro plans/12072026-one-front-door, acceptance 19).
 *
 * ⛔ THE DOOR SHOWS ONLY WHEN THE SNAPSHOT IS LIVE. This app deploys to production on merge; the
 * Snapshot page ships separately in the main app. So the door first asks the main app's public Snapshot
 * API about a token that cannot exist: a deployed Snapshot answers 404 with `OWNER_SNAPSHOT_NOT_FOUND`,
 * and anything else (401 before deploy, a network error, a timeout) keeps the door hidden. No link to a
 * page that is not there.
 *
 * Pure (no config import), so `node --test` can run it.
 */

/** A well-formed token no Snapshot will ever have; asking about it reads nothing. */
const PROBE_TOKEN = "00000000-0000-4000-8000-000000000000";
const PROBE_TIMEOUT_MS = 4000;
const LIVE_CODE = "OWNER_SNAPSHOT_NOT_FOUND";

/** The main app's origin, from the API base (`https://app.getalloro.com/api` → `https://app.getalloro.com`). */
export function appOriginFrom(apiBaseUrl: string): string {
  return apiBaseUrl.replace(/\/+$/, "").replace(/\/api$/, "");
}

/** The Snapshot page in the main app. */
export function snapshotDoorUrl(apiBaseUrl: string): string {
  return `${appOriginFrom(apiBaseUrl)}/snapshot`;
}

export const SNAPSHOT_DOOR_COPY = {
  title: "I have an idea and no website yet",
  body: "Answer seven questions and get a free Alloro® Business Snapshot.",
} as const;

/** True when a probe response says the Snapshot is deployed. */
export function isSnapshotLiveResponse(status: number, body: unknown): boolean {
  if (status !== 404 || typeof body !== "object" || body === null) return false;
  const error = (body as { error?: { code?: unknown } }).error;
  return typeof error === "object" && error !== null && error.code === LIVE_CODE;
}

/** Ask once whether the Snapshot is live. Never throws: any doubt answers false. */
export async function probeSnapshotDoor(apiBaseUrl: string, fetchImpl: typeof fetch = fetch, signal?: AbortSignal): Promise<boolean> {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), PROBE_TIMEOUT_MS);
  signal?.addEventListener("abort", () => timeout.abort());
  try {
    const response = await fetchImpl(`${apiBaseUrl.replace(/\/+$/, "")}/owner-snapshot-public/answers/${PROBE_TOKEN}`, {
      method: "GET",
      signal: timeout.signal,
    });
    const body: unknown = await response.json().catch(() => null);
    return isSnapshotLiveResponse(response.status, body);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
