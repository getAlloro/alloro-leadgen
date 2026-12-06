import { ArrowRight, Lightbulb } from "lucide-react";
import { API_BASE_URL } from "../../utils/config";
import { snapshotDoorHref } from "../lib/snapshotDoor";

export const SnapshotDoor = () => {
  const href = snapshotDoorHref(import.meta.env.VITE_SHOW_BUSINESS_SNAPSHOT, API_BASE_URL);
  if (!href) return null;

  return (
    <a
      href={href}
      data-testid="snapshot-door"
      className="group w-full max-w-[600px] flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50"
    >
      <span className="p-2 rounded-lg bg-brand-50 shrink-0">
        <Lightbulb className="w-5 h-5 text-brand-500" />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-base font-semibold text-gray-900">I have an idea and no website yet</span>
        <span className="block text-sm text-gray-600 mt-0.5">Answer seven questions and get a free Alloro® Business Snapshot.</span>
      </span>
      <ArrowRight className="w-5 h-5 text-gray-400 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
    </a>
  );
};
