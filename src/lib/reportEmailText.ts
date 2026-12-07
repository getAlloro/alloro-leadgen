/**
 * Words for the free-check report email. Business-neutral: the check serves
 * every kind of business, not only practices. Mirrors the backend sender
 * (alloro `service.n8n-email-sender.ts`); change both together.
 */

export function reportEmailSubject(businessName?: string): string {
  const name = businessName?.trim();
  return name
    ? `📊 Your Alloro report for ${name} is ready`
    : "📊 Your Alloro report is ready";
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * The opening line. Names the business once and never prints the address
 * back (it used to read "Hi, Greetings to <business> -- <email>").
 */
export function reportEmailIntro(businessName?: string): string {
  const name = businessName?.trim();
  return name
    ? `Your free Alloro check for <strong>${escapeHtml(name)}</strong> is ready.`
    : "Your free Alloro check is ready.";
}
