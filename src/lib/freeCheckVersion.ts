/**
 * Which free check a visitor saw (alloro plans/12072026-c9-free-check-version,
 * Corey C9 part 1).
 *
 * The version is the short git SHA of this build. vite.config.ts computes it at
 * build time (GITHUB_SHA in the deploy run, else `git rev-parse`) and defines
 * `import.meta.env.VITE_FREE_CHECK_VERSION`; nothing a visitor types reaches it.
 * The variant is the A/B chip version kept in the browser (chipVariant.ts).
 * Both ride on POST /leadgen/session, so a session has them even when the
 * client `landed` event is lost.
 */

/** Characters kept from the commit SHA, the length GitHub shows. */
export const FREE_CHECK_VERSION_LENGTH = 7;

/** Same shape the server accepts and its database CHECK holds. */
const VERSION_PATTERN = /^[0-9a-f]{7,40}$/;

/**
 * The short SHA for this build: from the deploy run's full SHA, else from the
 * local `git rev-parse` output, else "" (no version is sent).
 */
export function shortBuildSha(githubSha: string | undefined, gitHead: string | undefined): string {
  for (const candidate of [githubSha, gitHead]) {
    const sha = (candidate ?? "").trim().toLowerCase();
    if (/^[0-9a-f]{7,40}$/.test(sha)) return sha.slice(0, FREE_CHECK_VERSION_LENGTH);
  }
  return "";
}

export interface FreeCheckSessionFields {
  free_check_version?: string;
  free_check_variant?: "A" | "B";
}

/** The two fields for the session request; a value that isn't valid is left out. */
export function freeCheckSessionFields(
  version: string | undefined,
  variant: string | undefined,
): FreeCheckSessionFields {
  const fields: FreeCheckSessionFields = {};
  if (version && VERSION_PATTERN.test(version)) fields.free_check_version = version;
  if (variant === "A" || variant === "B") fields.free_check_variant = variant;
  return fields;
}
