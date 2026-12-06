/**
 * Free-check defects found before the Dec 8 webinar (dev audit c3c32218,
 * 2026-12-06): an "F" and "Outranked" with no competitors, "Location: N/A",
 * and a report email that read "Hi, Greetings to <business> -- <email>".
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { locationLabel, rankingCompared, NOT_COMPARED_TEXT } from "./reportText.ts";
import { reportEmailIntro, reportEmailSubject } from "./reportEmailText.ts";

test("1: no competitors means the ranking was not compared", () => {
  // The dev audit: rank_score 50, empty cohort.
  assert.equal(rankingCompared({ rank_score: 50 }, 0), false);
  // New backend shape for an empty cohort.
  assert.equal(rankingCompared({ rank_score: null, compared: false }, 0), false);
  assert.equal(rankingCompared({ rank_score: 50, compared: false }, 3), false);
  assert.equal(rankingCompared(undefined, 3), false);
  assert.equal(rankingCompared({ rank_score: "" }, 3), false);
  // A real comparison still counts.
  assert.equal(rankingCompared({ rank_score: 50 }, 3), true);
  assert.equal(rankingCompared({ rank_score: "72" }, 1), true);
  assert.match(NOT_COMPARED_TEXT, /couldn't find nearby businesses/);
});

test("3: the Location row has a value only when the listing has a place", () => {
  assert.equal(locationLabel({ city: null, state: null, address: null }), null);
  assert.equal(locationLabel({ city: " ", state: "", address: "" }), null);
  assert.equal(locationLabel({}), null);
  assert.equal(locationLabel({ city: "Bend", state: "OR" }), "Bend, OR");
  assert.equal(locationLabel({ address: "1 Main St, Bend, OR" }), "1 Main St, Bend, OR");
  assert.equal(locationLabel({ city: "Bend" }), "Bend");
});

test("5: the report email greets cleanly for any business", () => {
  assert.equal(
    reportEmailIntro("Victor + Valor"),
    "Your free Alloro check for <strong>Victor + Valor</strong> is ready.",
  );
  assert.equal(reportEmailIntro(), "Your free Alloro check is ready.");
  assert.equal(reportEmailSubject("Victor + Valor"), "📊 Your Alloro report for Victor + Valor is ready");
  assert.equal(reportEmailSubject(), "📊 Your Alloro report is ready");
  for (const s of [reportEmailIntro("Victor + Valor"), reportEmailSubject("Victor + Valor")]) {
    assert.doesNotMatch(s, /Greetings| -- |practice|@/i);
  }
  assert.equal(
    reportEmailIntro("<b>&"),
    "Your free Alloro check for <strong>&lt;b&gt;&amp;</strong> is ready.",
  );
});

test("5: the email template no longer prints the greeting with the address", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../utils/emailService.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /Greetings to/);
  assert.doesNotMatch(src, /Hi, \$\{greeting\}/);
  assert.match(src, /reportEmailIntro\(businessName\)/);
  assert.match(src, /subject: reportEmailSubject\(businessName\)/);
});
