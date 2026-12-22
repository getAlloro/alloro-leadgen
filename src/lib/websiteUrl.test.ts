import { test } from "node:test";
import assert from "node:assert/strict";
import { isLikelyValidUrl, looksLikeWebAddress, normalizeUrl, websiteOnlyLead } from "./websiteUrl.ts";

test("bare domains get https, real addresses pass, junk does not", () => {
  assert.equal(normalizeUrl("shop.example"), "https://shop.example");
  assert.equal(isLikelyValidUrl("shop.example"), true);
  assert.equal(isLikelyValidUrl("http://shop.example/about"), true);
  assert.equal(isLikelyValidUrl("shop"), false);
  assert.equal(isLikelyValidUrl("   "), false);
});

test("a business not on Google starts with its name and website, and no place id", () => {
  const lead = websiteOnlyLead("  Pine Ridge Candles ", "pineridgecandles.example/");
  assert.ok(lead);
  assert.equal(lead.placeId, "");
  assert.equal(lead.practiceSearchString, "Pine Ridge Candles");
  assert.equal(lead.websiteUri, "https://pineridgecandles.example/");
  assert.equal(lead.domain, "pineridgecandles.example");
});

test("no name or no real website: nothing to check", () => {
  assert.equal(websiteOnlyLead("", "pineridge.example"), null);
  assert.equal(websiteOnlyLead("Pine Ridge", "pineridge"), null);
});

test("a web address typed into the name box is recognized; a business name is not", () => {
  for (const yes of ["shop.example", "www.shop.example", "https://shop.example/about"]) {
    assert.equal(looksLikeWebAddress(yes), true, yes);
  }
  for (const no of ["", "Pine Ridge Candles", "St. John's Bakery", "Pine", "A.1", "3.5"]) {
    assert.equal(looksLikeWebAddress(no), false, no);
  }
});
