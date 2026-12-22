function plainText(recommendation) {
  return recommendation
    .replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#(?:39|x27);/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function phoneText(number) {
  const digits = String(number).replace(/\D/g, "");
  if (digits.length === 11 && digits[0] === "1") {
    return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  return digits ? `+${digits}` : "";
}

// Detailed insights show the stored AI text as words. A tel: link becomes its number,
// and any other markup is dropped, so no raw HTML reaches the page.
export function insightText(text) {
  const withoutTelLinks = String(text ?? "")
    .replace(/<a\b[^>]*href=['"]tel:[+\d().\s-]*['"][^>]*>((?:(?!<a\b)[\s\S])*?)<\/a>/gi, "$1")
    .replace(/<a\b[^>]*href=['"]tel:([+\d().\s-]*)['"][^>]*>/gi, (_, number) => phoneText(number));
  return plainText(withoutTelLinks);
}

// Every action item shown on the report goes through this, so the card and the modal match.
export function actionItemText(item) {
  return insightText(
    typeof item === "string" ? item.replace(/^Executive Recommendation:\s*/i, "") : String(item || ""),
  );
}

// A period in a name, an address or an example belongs to the recommendation.
const ABBREVIATIONS = new Set([
  "dr", "drs", "mr", "mrs", "ms", "mx", "prof", "rev", "hon", "fr", "jr", "sr",
  "st", "ste", "ave", "blvd", "rd", "ln", "hwy", "pkwy", "ct", "pl", "sq", "mt", "ft",
  "apt", "bldg", "fl", "no", "nos", "vs", "approx", "appt", "dept", "est", "inc", "ltd",
  "co", "corp", "llc", "etc", "misc", "cf", "fig", "al", "min", "max", "hr", "hrs", "mo", "mos", "yr",
  "yrs", "wk", "wks", "jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "sept",
  "oct", "nov", "dec", "mon", "tue", "tues", "wed", "thu", "thur", "thurs", "fri",
]);

function firstSentence(text) {
  for (const boundary of text.matchAll(/[.!?…]["'”’)\]]*\s+/gu)) {
    const end = boundary.index + boundary[0].length;
    if (text[boundary.index] === ".") {
      const word = text.slice(0, boundary.index).match(/\p{L}[\p{L}.]*$/u)?.[0] ?? "";
      const abbreviation = ABBREVIATIONS.has(word.toLowerCase()) ||
        /^\p{L}$/u.test(word) || /^(?:\p{L}{1,3}\.)+\p{L}{1,3}$/u.test(word);
      // "St. Louis" continues the action, while "on Main St. Then …" starts another.
      if (abbreviation && !/^(?:Then|Next|Finally|Afterwards?)\b/u.test(text.slice(end))) continue;
    }
    return text.slice(0, end).trimEnd();
  }
  return text;
}

// Website advice is about the website. "Redesign the contact form (… area, and photos)"
// once came out as "Add a few recent photos to your Google profile." on a report with no
// Google listing, so the Google rewrites run only on advice from the Google profile check.
export function ownerWords(recommendation, source = "google") {
  const text = plainText(recommendation);
  const aboutGoogle = source === "google";

  if (aboutGoogle && /review|customer interaction/i.test(text)) {
    return "Ask a few happy customers to share an honest Google review.";
  }
  if (aboutGoogle && /photo|image/i.test(text)) {
    return "Add a few recent photos to your Google profile.";
  }

  // A form's "Phone/Email" fields are not a request for clickable links.
  const wantsLinks = aboutGoogle || /\btel:|\bmailto:|\bclickable\b|\b(?:tap|click)[- ]to[- ]call\b/i.test(text);
  const hasPhone = wantsLinks && /\b(?:phone|telephone)\b|\btel:/i.test(text);
  const hasEmail = wantsLinks && /\bemail\b|\bmail\b|\bmailto:/i.test(text);
  if (hasPhone && hasEmail) {
    return "Make phone numbers and email addresses clickable on your website.";
  }
  if (hasPhone) {
    return "Make your phone number clickable on your website.";
  }
  if (hasEmail) {
    return "Make your email address clickable on your website.";
  }

  if (aboutGoogle && /\b(?:your|business|store|shop|office|street)\s+address\b/i.test(text)) {
    return "Add your business address to your Google profile if customers visit you there.";
  }
  if (aboutGoogle && /\b(?:business|store|shop|office|service)\s+location\b|\byour\s+location\b/i.test(text)) {
    return "Check that your Google profile shows where customers can find you.";
  }

  const step = firstSentence(text);
  return step
    .replace(/\bGBP\b/gi, "Google profile")
    .replace(/\b(Google profile)(?:\s+profile)+(s?)\b/gi, "$1$2")
    .replace(/\bNAP\b/gi, "business name, address and phone")
    .replace(/\bCTR\b/gi, "click rate");
}
