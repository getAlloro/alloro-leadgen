import type { SelectedGBP } from "../types";

/** Adds https:// when the visitor typed a bare domain. */
export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/** A web address with a dot in its host name, like "example.com". */
export function isLikelyValidUrl(input: string): boolean {
  if (!input.trim()) return false;
  try {
    const u = new URL(normalizeUrl(input));
    return /\./.test(u.hostname);
  } catch {
    return false;
  }
}

/**
 * The start request for a business that is not on Google Maps: its name and
 * its website, no place id. The backend then accepts a Google listing only if
 * that listing's website is this website, and otherwise runs a website-only
 * check (src/controllers/audit/audit-utils/resolveLeadListing.ts on the
 * backend). Null when the name is empty or the website does not look real:
 * with no website there is nothing to check.
 */
export function websiteOnlyLead(name: string, website: string): SelectedGBP | null {
  const title = name.trim();
  if (!title || !isLikelyValidUrl(website)) return null;
  const websiteUri = normalizeUrl(website);
  return {
    placeId: "",
    name: title,
    formattedAddress: "",
    city: "",
    state: "",
    displayString: title,
    practiceSearchString: title,
    domain: websiteUri.replace(/^https?:\/\//i, "").replace(/\/$/, ""),
    websiteUri,
    phone: null,
    rating: null,
    reviewCount: 0,
    category: "",
  };
}

/** True when the visitor typed a web address into the name box. */
export function looksLikeWebAddress(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  if (!isLikelyValidUrl(trimmed)) return false;
  return /\.[a-z]{2,}$/i.test(new URL(normalizeUrl(trimmed)).hostname);
}
