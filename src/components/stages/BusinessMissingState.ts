import { createElement as h } from "react";
import { AlertCircle } from "lucide-react";

export const BUSINESS_MISSING_TITLE = "We couldn't load your business";
export const BUSINESS_MISSING_BODY =
  "Your report didn't come through this time. Please start a new free check.";

/**
 * Shown on the report screen when the audit has no business data. Written
 * without JSX so the node test runner can render it directly.
 */
export function BusinessMissingState({
  restartHref = "/",
}: {
  restartHref?: string;
}) {
  return h(
    "div",
    {
      role: "alert",
      "data-testid": "business-missing",
      className: "h-full flex items-center justify-center bg-beige p-6",
    },
    h(
      "div",
      {
        className:
          "max-w-md w-full flex flex-col items-center gap-4 text-center bg-white px-8 py-8 rounded-2xl shadow-xl border border-gray-200",
      },
      h(AlertCircle, { className: "w-10 h-10 text-brand-500", "aria-hidden": true }),
      h(
        "h2",
        { className: "font-heading text-xl font-bold text-gray-900" },
        BUSINESS_MISSING_TITLE,
      ),
      h("p", { className: "text-gray-600" }, BUSINESS_MISSING_BODY),
      h(
        "a",
        {
          href: restartHref,
          className:
            "bg-brand-500 hover:bg-brand-600 text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-sm",
        },
        "Start a new free check",
      ),
    ),
  );
}
