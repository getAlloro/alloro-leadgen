import test from "node:test";
import assert from "node:assert/strict";
import { actionItemText, insightText, ownerWords } from "./reportOpeningText.js";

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

// From QA's free-check sweep, with names and paths anonymized. The first six cover
// both "Display Dr." cases, "Move Dr.", "Repair broken Dr.", the quote and the two doctors.
const doctorRecommendations = [
  "Display Dr. Lee's board certification (ABO/AAO) prominently on the homepage and /dr-lee page with verification links.",
  "Display Dr. Patel's board certifications, DDS/DMD credentials, and years of experience prominently on the 'Our Team' page and homepage",
  "Move Dr. Moreno's board certification badge and 'Board-Certified Orthodontist' title to the header or above-the-fold hero section for immediate credibility",
  "Repair broken Dr. Sam J. Carter profile link immediately to restore full doctor credibility",
  "Move board certification badge and 'Dr. Moreno is Board-Certified' credential to the header or hero section for immediate visibility",
  "Add clickable board certification verification links next to Dr. Chen (DDS, MSD) and Dr. Ortiz (BDS, MSD) — link to AAO or state licensing board.",
  "Add a prominent 'Board-Certified Orthodontist' badge or seal to the hero section or 'Meet Dr. Nguyen' card — use Alloro's trust-widget component to auto-display certifications",
  "Add visible board certification badges (e.g., 'Diplomate, American Board of Orthodontics') and credentials near Dr. Brooks's bio to establish clinical authority.",
  "Add visible board certification badge (American Board of Orthodontists) and HIPAA compliance seal in the header or 'Meet Dr. Silva' section.",
  "Add schema.org LocalBusiness + Doctor microdata to homepage header with Dr. Reyes's board certifications, NPI, and practice license number",
];

for (const recommendation of doctorRecommendations) {
  test('keeps the action after "Dr.": ' + recommendation.slice(0, 48), () => {
    const sentence = recommendation.endsWith(".") ? recommendation : recommendation + ".";
    assert.equal(ownerWords(recommendation), recommendation);
    assert.equal(ownerWords(sentence + " Then publish the changes."), sentence);
  });
}

test("keeps titles, initials, street abbreviations and examples in the first sentence", () => {
  const sentences = [
    "Ask Mr. Fox, Mrs. Lee and Ms. Ortiz to check with Dr. A. Chen.",
    "List the office at 42 St. Charles Ave. Suite 4.",
    "Show which services are available in St. Louis vs. Chicago.",
    "List the accepted credentials, e.g. U.S. board certification.",
    "Mark hours, holidays, etc. clearly on the homepage.",
    "Place a sign at the entrance on Oak Ave.",
  ];
  for (const sentence of sentences) {
    assert.equal(ownerWords(sentence + " Then publish the changes."), sentence);
  }
});

test("keeps qualifiers after a semicolon and stops at the actual sentence end", () => {
  assert.equal(
    ownerWords("List both offices; specify which accepts walk-ins. Then confirm the hours."),
    "List both offices; specify which accepts walk-ins.",
  );
  assert.equal(ownerWords("Is the office open today? Check the schedule."), "Is the office open today?");
});

test('"GBP profile" names the profile once in the affected recommendation', () => {
  assert.equal(
    ownerWords("Add holiday hours and emergency contact information to GBP profile to address Friday–Sunday closure gap and retain urgent-care search traffic."),
    "Add holiday hours and emergency contact information to Google profile to address Friday–Sunday closure gap and retain urgent-care search traffic.",
  );
  assert.equal(
    ownerWords("Add complete physical address to GBP profile (street, city, state, ZIP). If no single location, list primary office or service hub."),
    "Add complete physical address to Google profile (street, city, state, ZIP).",
  );
  assert.equal(ownerWords("Update the hours on your GBP."), "Update the hours on your Google profile.");
  assert.equal(ownerWords("Update both GBP Profiles."), "Update both Google profiles.");
  assert.equal(ownerWords("Check your Google profile profile."), "Check your Google profile.");
});

test("detailed insight shows an unclosed tel link as its phone number, not raw HTML", () => {
  const stored = "Convert all phone number instances to clickable 'tel:' links: update promo bar, hero section, and any other static phone displays to use <a href='tel:+14079101297'> format for mobile tap-to-call functionality.";
  const shown = insightText(stored);
  assert.equal(
    shown,
    "Convert all phone number instances to clickable 'tel:' links: update promo bar, hero section, and any other static phone displays to use (407) 910-1297 format for mobile tap-to-call functionality.",
  );
  assert.ok(!/[<>]/.test(shown));
});

test("detailed insight keeps a closed tel link's visible text once", () => {
  assert.equal(
    insightText('Call <a href="tel:+13174179757">(317) 417-9757</a> to book.'),
    "Call (317) 417-9757 to book.",
  );
});

test("detailed insight drops other markup and script-like tags", () => {
  assert.equal(
    insightText('Show hours <img src=x onerror="alert(1)"> and <script>x()</script> on the homepage.'),
    "Show hours and x() on the homepage.",
  );
});

test("card action item shows the phone number, with no anchor markup", () => {
  const stored = "Convert all phone number instances to clickable 'tel:' links: update promo bar, hero section, and any other static phone displays to use <a href='tel:+14079101297'> format for mobile tap-to-call functionality.";
  const shown = actionItemText(stored);
  assert.ok(shown.includes("use (407) 910-1297 format"));
  assert.ok(!/[<>]|href=/.test(shown));
});

test("hostile tel href from the fixture leaves no markup or attribute text", () => {
  const shown = actionItemText('H5 Quote-break unclosed <a href="tel:+15550100\' onclick=\'alert(105)"> format');
  assert.ok(!/[<>]|href=|onclick/i.test(shown));
  assert.ok(shown.includes("format"));
});

test("action item keeps stripping the Executive Recommendation prefix", () => {
  assert.equal(actionItemText("Executive Recommendation: Update the hours."), "Update the hours.");
});

test("website advice never turns into Google profile advice", () => {
  const form =
    "Redesign the contact form to prioritize the 5 core fields: Full Name, Phone/Email, Project Type, City, and Brief Description. Move budget, timing, area, and photos to a secondary 'Tell us more' section.";
  assert.equal(
    ownerWords(form, "website"),
    "Redesign the contact form to prioritize the 5 core fields: Full Name, Phone/Email, Project Type, City, and Brief Description.",
  );
  for (const advice of [
    "Show three customer reviews on the homepage.",
    "Replace concept images with real project photos on the homepage.",
    "Put your business address in the footer.",
    "Name your service location on the homepage.",
  ]) {
    assert.equal(ownerWords(advice, "website"), advice);
  }
});

test("website advice about clickable phone links keeps the plain words", () => {
  assert.equal(
    ownerWords("Convert all phone numbers to clickable 'tel:' links so mobile users can call with one tap", "website"),
    "Make your phone number clickable on your website.",
  );
});

test("Google profile advice keeps its plain words", () => {
  assert.equal(ownerWords("Upload 10 new photos.", "google"), "Add a few recent photos to your Google profile.");
});

test("Google review advice asks recent customers, not only the happy ones", () => {
  const tip = "Ask your recent customers to share an honest Google review.";
  for (const advice of [
    "Launch a review campaign to pass 100 Google reviews.",
    "Ask happy customers for a five-star review after each visit.",
    "Increase customer interaction on your profile.",
  ]) {
    assert.equal(ownerWords(advice, "google"), tip);
  }
});
