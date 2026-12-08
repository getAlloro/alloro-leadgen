import type { AuditStatusResponse, BusinessProfile } from "../types";
import { isWebsiteOnlyAudit, websiteOnlyBusiness } from "./websiteOnlyBusiness.ts";

/**
 * The business the report is about, or null when the audit has not given us
 * one. Never falls back to a sample or real-looking profile: the caller shows
 * a loading or "we couldn't load your business" state instead.
 */
export function reportBusiness(
  audit: AuditStatusResponse | null | undefined,
  selected?: { name?: string | null; websiteUri?: string | null } | null,
): BusinessProfile | null {
  if (audit?.self_gbp) return audit.self_gbp;
  if (isWebsiteOnlyAudit(audit)) {
    return websiteOnlyBusiness({
      searchString: audit?.practice_search_string,
      fallbackName: selected?.name,
      website: selected?.websiteUri,
    });
  }
  return null;
}
