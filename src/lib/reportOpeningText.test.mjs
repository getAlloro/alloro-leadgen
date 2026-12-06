import test from "node:test";
import assert from "node:assert/strict";
import { ownerWords } from "./reportOpeningText.js";

test("email addresses do not become a business-address recommendation", () => {
  assert.equal(
    ownerWords("Convert all phone numbers to clickable tel: links and all email addresses to mailto: links site-wide."),
    "Make phone numbers and email addresses clickable on your website.",
  );
});

test("phone and email markup becomes plain owner language", () => {
  assert.equal(
    ownerWords('Convert phone numbers to clickable tel: links (e.g., <a href="tel:+13174179757">(317) 417-9757</a>) and emails to mailto: links.'),
    "Make phone numbers and email addresses clickable on your website.",
  );
});

test("recommendations with a business address keep the address guidance", () => {
  assert.equal(
    ownerWords("Add your business address to your Google profile."),
    "Add your business address to your Google profile if customers visit you there.",
  );
});

test("fallback strips raw tags and attributes", () => {
  assert.equal(
    ownerWords('Use <a href="https://example.test">this contact page</a> for details.'),
    "Use this contact page for details.",
  );
});
