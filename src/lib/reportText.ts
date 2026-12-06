/**
 * Small text rules for the free-check report.
 */

/**
 * Google review text can carry HTML line breaks (`<br>`), which React prints
 * as literal text. Turn breaks into spaces, drop any other tag, and decode the
 * few entities that come with them. React still escapes the result, so this
 * never renders HTML.
 */
export function cleanReviewText(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export interface GapCandidate {
  /** Name the visitor reads, e.g. "Trust & Engagement". */
  label: string;
  /** 0–100. Null or NaN means we could not check it, so it is skipped. */
  score: number | null;
}

/**
 * The single biggest gap: the lowest score we actually measured. Ties keep the
 * first one given, so callers list the most important area first. Returns
 * null when nothing was measured.
 */
export function biggestGap(candidates: GapCandidate[]): GapCandidate | null {
  let worst: GapCandidate | null = null;
  for (const c of candidates) {
    if (c.score === null || !Number.isFinite(c.score)) continue;
    if (worst === null || c.score < (worst.score as number)) worst = c;
  }
  return worst;
}

/**
 * The listing's place for the "Location:" row, or null when the listing has
 * none. A null row is left out instead of reading "N/A".
 */
export function locationLabel(business: {
  city?: string | null;
  state?: string | null;
  address?: string | null;
}): string | null {
  const t = (v: string | null | undefined) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const city = t(business.city);
  const state = t(business.state);
  if (city && state) return `${city}, ${state}`;
  return t(business.address) ?? city ?? state;
}

/**
 * True only when the business was really compared with nearby businesses.
 * With no competitors there is no ranking: no letter, no "Outranked". Older
 * reports stored a model score (often 50 → "F") even with an empty cohort, so
 * the competitor count decides as well as the score.
 */
export function rankingCompared(
  competitorAnalysis:
    | { rank_score?: string | number | null; compared?: boolean }
    | null
    | undefined,
  competitorCount: number,
): boolean {
  if (!competitorAnalysis || competitorAnalysis.compared === false) return false;
  const score = competitorAnalysis.rank_score;
  if (score === null || score === undefined || score === "") return false;
  return competitorCount > 0;
}

/** What the report says when there was no one to compare with. */
export const NOT_COMPARED_TEXT =
  "We couldn't find nearby businesses like yours to compare with yet, so there is no local ranking grade.";
