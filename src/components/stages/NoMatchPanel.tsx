import React, { useState } from "react";
import type { SelectedGBP } from "../../types";
import {
  isLikelyValidUrl,
  looksLikeWebAddress,
  websiteOnlyLead,
} from "../../lib/websiteUrl";

const FIELD_CLASS =
  "w-full px-3 py-2.5 rounded-lg border-2 border-gray-200 focus:border-brand-500 outline-none text-base bg-white text-gray-900";

/**
 * Shown when Google has no match for what the visitor typed. Before this the
 * box went silent: no result, no message, no button. What they typed is kept,
 * so they fill in only the missing half. The backend then uses a Google
 * listing only if its website is this website, and otherwise checks the
 * website on its own.
 */
export const NoMatchPanel: React.FC<{
  query: string;
  onStart: (lead: SelectedGBP) => void;
}> = ({ query, onStart }) => {
  const typedWebsite = looksLikeWebAddress(query);
  const [name, setName] = useState(typedWebsite ? "" : query.trim());
  const [website, setWebsite] = useState(typedWebsite ? query.trim() : "");
  const lead = websiteOnlyLead(name, website);

  const start = () => {
    if (lead) onStart(lead);
  };
  // These fields sit inside the page's form, so Enter must start this check.
  const startOnEnter = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    start();
  };

  return (
    <div
      data-testid="no-match-panel"
      className="w-full max-w-[600px] bg-white border border-gray-200 rounded-xl p-4 text-left space-y-3"
    >
      <div role="status">
        <p className="text-base font-semibold text-gray-900">
          We couldn&apos;t match that on Google yet.
        </p>
        <p className="text-sm text-gray-600 mt-1">
          {typedWebsite
            ? "Add your business name and we'll check your website. Or try your business name in the box above."
            : "Add your website and we'll check that. Or try your name in the box above the way Google shows it."}
        </p>
      </div>
      <label className="block">
        <span className="block text-sm font-semibold text-gray-700 mb-1">
          Business name
        </span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={startOnEnter}
          autoComplete="organization"
          className={FIELD_CLASS}
        />
      </label>
      <label className="block">
        <span className="block text-sm font-semibold text-gray-700 mb-1">
          Website
        </span>
        <input
          type="text"
          inputMode="url"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          onKeyDown={startOnEnter}
          placeholder="yourbusiness.com"
          autoComplete="url"
          className={FIELD_CLASS}
        />
      </label>
      {website.trim() && !isLikelyValidUrl(website) && (
        <p className="text-sm text-red-600">
          That website doesn&apos;t look right. Please check it.
        </p>
      )}
      <button
        type="button"
        disabled={!lead}
        onClick={start}
        className="w-full bg-brand-500 hover:bg-brand-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl px-6 py-3 font-bold text-base"
      >
        Check my website
      </button>
    </div>
  );
};
