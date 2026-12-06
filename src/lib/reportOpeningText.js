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

export function ownerWords(recommendation) {
  const text = plainText(recommendation);

  if (/review|customer interaction/i.test(text)) {
    return "Ask a few happy customers to share an honest Google review.";
  }
  if (/photo|image/i.test(text)) {
    return "Add a few recent photos to your Google profile.";
  }

  const hasPhone = /\b(?:phone|telephone)\b|\btel:/i.test(text);
  const hasEmail = /\bemail\b|\bmail\b|\bmailto:/i.test(text);
  if (hasPhone && hasEmail) {
    return "Make phone numbers and email addresses clickable on your website.";
  }
  if (hasPhone) {
    return "Make your phone number clickable on your website.";
  }
  if (hasEmail) {
    return "Make your email address clickable on your website.";
  }

  if (/\b(?:your|business|store|shop|office|street)\s+address\b/i.test(text)) {
    return "Add your business address to your Google profile if customers visit you there.";
  }
  if (/\b(?:business|store|shop|office|service)\s+location\b|\byour\s+location\b/i.test(text)) {
    return "Check that your Google profile shows where customers can find you.";
  }

  return text
    .replace(/\bGBP\b/gi, "Google profile")
    .replace(/\bNAP\b/gi, "business name, address and phone")
    .replace(/\bCTR\b/gi, "click rate")
    .split(/(?<=[.;])\s/)[0]
    .trim();
}
