import React from "react";
import { ArrowRight } from "lucide-react";
import { GradeBadge } from "../ui";
import { businessKind } from "../../lib/businessWords";
import { BusinessProfile, GBPAnalysis, WebsiteAnalysis } from "../../types";
import { isPillarUnchecked, parseScoreValue } from "../../lib/helpers/scoreUtils";
import { biggestGap } from "../../lib/reportText";

type GradedArea = { label: string; grade: string; score?: number };

function ownerWords(recommendation: string): string {
  if (/review|customer interaction/i.test(recommendation)) {
    return "Ask a few happy customers to share an honest Google review.";
  }
  if (/photo|image/i.test(recommendation)) {
    return "Add a few recent photos to your Google profile.";
  }
  if (/address|location|service hub/i.test(recommendation)) {
    return "Add your business address to your Google profile if customers visit you there.";
  }
  return recommendation
    .replace(/\bGBP\b/gi, "Google profile")
    .replace(/\bNAP\b/gi, "business name, address and phone")
    .replace(/\bCTR\b/gi, "click rate")
    .split(/(?<=[.;])\s/)[0]
    .trim();
}

function gradeLetter(grade?: string | null): string | null {
  if (typeof grade !== "string" || !grade.trim()) return null;
  return grade.trim().slice(0, 2).toUpperCase();
}

function bestArea(areas: GradedArea[]): GradedArea | null {
  return areas.reduce<GradedArea | null>((best, area) => {
    if (!best) return area;
    const score = area.score ?? -1;
    return score > (best.score ?? -1) ? area : best;
  }, null);
}

function nextSteps(
  websiteData: WebsiteAnalysis | null,
  gbpData: GBPAnalysis | null,
  websiteAvailable: boolean,
): string[] {
  const candidates = [
    ...(websiteAvailable ? websiteData?.pillars ?? [] : []),
    ...(gbpData?.pillars ?? []),
  ]
    .filter((pillar) => !isPillarUnchecked(pillar))
    .map((pillar) => ({
      score: parseScoreValue(pillar.score ?? undefined),
      text: ownerWords(pillar.executive_recommendation || pillar.action_items?.[0] || ""),
    }))
    .filter((candidate) => candidate.text.trim().length > 0)
    .sort((a, b) => a.score - b.score);
  return [...new Set(candidates.map((candidate) => candidate.text.trim()))].slice(0, 3);
}

export function ReportOpening({
  business,
  websiteData,
  gbpData,
  hasWebsiteData,
  competitorCount,
}: {
  business: BusinessProfile;
  websiteData: WebsiteAnalysis | null;
  gbpData: GBPAnalysis | null;
  hasWebsiteData: boolean;
  competitorCount: number;
}) {
  const kind = businessKind(business.categoryName);
  const displayLabel = (category: string) =>
    category === "Patient Journey" && kind !== "health"
      ? "Customer Journey"
      : category;
  const websiteGrade = hasWebsiteData ? gradeLetter(websiteData?.overall_grade) : null;
  const gbpGrade = gradeLetter(gbpData?.gbp_grade);
  const rankAnalysis = gbpData?.competitor_analysis;
  const rankScore = rankAnalysis?.rank_score;
  const localRankingAvailable =
    competitorCount > 0 &&
    rankAnalysis?.compared !== false &&
    rankScore !== null &&
    rankScore !== undefined &&
    rankScore !== "";
  const rankGrade = localRankingAvailable ? gradeLetter(rankAnalysis?.rank_grade) : null;
  const headlineAreas: GradedArea[] = [
    ...(websiteGrade
      ? [{ label: "Website", grade: websiteGrade, score: websiteData?.overall_score }]
      : []),
    ...(gbpGrade
      ? [{ label: "Google Business Profile", grade: gbpGrade, score: parseScoreValue(gbpData?.gbp_readiness_score) }]
      : []),
    ...(rankGrade
      ? [{ label: "Local ranking", grade: rankGrade, score: parseScoreValue(rankScore) }]
      : []),
  ];
  const checkedPillarAreas = [
    ...(hasWebsiteData ? websiteData?.pillars ?? [] : []),
    ...(gbpData?.pillars ?? []),
  ]
    .filter((pillar) => !isPillarUnchecked(pillar))
    .map((pillar) => ({
      label: displayLabel(pillar.category),
      grade: "",
      score: parseScoreValue(pillar.score ?? undefined),
    }));
  const best = bestArea(headlineAreas.length ? headlineAreas : checkedPillarAreas);
  const hasGrades = headlineAreas.length > 0 || checkedPillarAreas.length > 0;
  const measuredPillars = [
    ...(hasWebsiteData ? websiteData?.pillars ?? [] : []),
    ...(gbpData?.pillars ?? []),
  ]
    .filter((pillar) => !isPillarUnchecked(pillar))
    .map((pillar) => ({ label: displayLabel(pillar.category), score: parseScoreValue(pillar.score ?? undefined) }));
  const gap = biggestGap([
    ...(websiteData && hasWebsiteData ? [{ label: "Website", score: websiteData.overall_score }] : []),
    ...(gbpData ? [{ label: "Google Business Profile", score: parseScoreValue(gbpData.gbp_readiness_score) }] : []),
    ...(localRankingAvailable ? [{ label: "Local ranking", score: parseScoreValue(rankScore) }] : []),
    ...measuredPillars,
  ]);
  const steps = nextSteps(
    websiteData,
    gbpData,
    hasWebsiteData,
  );
  const gradesHaveRoomToImprove = headlineAreas.some((area) => /^[CDF]/.test(area.grade));
  const status = !hasGrades
    ? "Not enough information to grade"
    : gradesHaveRoomToImprove
      ? "A useful start, with room to improve"
      : "A solid start";
  const summary = !hasGrades
    ? "We couldn't check enough information to grade your business this time."
    : best
      ? `${best.label} is your strongest area. ${gap && gap.label !== best.label ? `${gap.label} is the best place to start.` : "There are a few clear ways to improve."}`
      : "We checked your online presence and found a few useful next steps.";

  return (
    <section
      aria-labelledby="report-opening-title"
      className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-lg md:p-8"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(16rem,.8fr)] lg:items-center">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-brand-600">
            {business.title} · your business check
          </p>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <h2 id="report-opening-title" className="text-2xl font-bold text-gray-900 md:text-3xl">
              {status}
            </h2>
          </div>
          <p className="max-w-2xl text-base leading-relaxed text-gray-700">{summary}</p>
          {steps.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-bold text-gray-800">Start with these</p>
              <ol className="space-y-2">
                {steps.map((step, index) => (
                  <li key={`${index}-${step}`} className="flex items-start gap-2 text-sm leading-relaxed text-gray-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">{index + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
        <div className="rounded-xl bg-gray-50 p-4 md:p-5">
          <p className="mb-3 text-sm font-bold text-gray-800">Your results</p>
          <ul className="space-y-3">
            {[
              ...(websiteGrade ? [{ label: "Website", grade: websiteGrade }] : []),
              ...(gbpGrade ? [{ label: "Google Business Profile", grade: gbpGrade }] : []),
              ...(rankGrade ? [{ label: "Local ranking", grade: rankGrade }] : []),
            ].map((area) => (
              <li key={area.label} className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2 text-sm text-gray-700">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
                  <span>{area.label}</span>
                </span>
                <GradeBadge grade={area.grade} size="sm" />
              </li>
            ))}
            {!rankGrade && gbpData?.competitor_analysis && (
              <li className="flex items-start gap-2 border-t border-gray-200 pt-3 text-sm text-gray-700">
                <span className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-gray-400" aria-hidden="true" />
                <span>Local ranking: not compared yet. No nearby businesses were available for a fair comparison.</span>
              </li>
            )}
          </ul>
          {!hasGrades && (
            <p className="text-sm text-gray-700">This report has no completed grades to show yet.</p>
          )}
          <a href="#scroll-overall" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
            See all grades <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
