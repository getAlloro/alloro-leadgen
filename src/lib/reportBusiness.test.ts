/**
 * The free check must never show a sample or real-looking business when the
 * audit has no business data. It shows "we couldn't load your business".
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { reportBusiness } from "./reportBusiness.ts";
import {
  BusinessMissingState,
  BUSINESS_MISSING_TITLE,
} from "../components/stages/BusinessMissingState.ts";

// Obviously fake test data: no real place, id, URL, photo or person.
const SAMPLE = { title: "Sample Dental", placeId: "", location: { lat: 0, lng: 0 } };

test("no business data and not website-only gives null, never a sample", () => {
  assert.equal(reportBusiness(null), null);
  assert.equal(reportBusiness(undefined), null);
  assert.equal(reportBusiness({ status: "processing", self_gbp: null } as never), null);
  assert.equal(
    reportBusiness({ status: "failed", self_gbp: null, gbp_analysis: { x: 1 } } as never),
    null,
  );
});

test("the lead's own listing is used as is", () => {
  const audit = { status: "completed", self_gbp: SAMPLE } as never;
  assert.equal(reportBusiness(audit), SAMPLE);
});

test("a website-only audit is named from the lead's own search", () => {
  const audit = {
    status: "completed",
    self_gbp: null,
    gbp_analysis: null,
    practice_search_string: "Sample Dental, 1 Test St",
  } as never;
  assert.equal(reportBusiness(audit)?.title, "Sample Dental");
});

test("the missing-data state renders the error and no business name", () => {
  const html = renderToStaticMarkup(createElement(BusinessMissingState, {}));
  assert.match(html, /role="alert"/);
  assert.ok(html.includes(BUSINESS_MISSING_TITLE.replace("'", "&#x27;")), html);
  assert.ok(!html.includes("Sample Dental"));
  assert.ok(!/orthodontic|Dr\.\s/i.test(html), html);
  // No profile parts: no photo, no map link, no phone link.
  assert.ok(!html.includes("<img"));
  assert.ok(!html.includes("google.com/maps"));
  assert.ok(!html.includes("tel:"));
});
