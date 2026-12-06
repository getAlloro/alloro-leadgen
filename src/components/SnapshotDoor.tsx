import React from "react";
import { ArrowRight, Lightbulb } from "lucide-react";
import { API_BASE_URL } from "../../utils/config";
import { probeSnapshotDoor, snapshotDoorUrl, SNAPSHOT_DOOR_COPY } from "../lib/snapshotDoor";

const SNAPSHOT_DOOR_URL = snapshotDoorUrl(API_BASE_URL);

/**
 * "I have an idea and no website yet" under the business search: the door for someone with no Google
 * listing and no website (plans/12072026-one-front-door in getAlloro/alloro, acceptance 19). Renders
 * nothing until the Snapshot answers as live (see `lib/snapshotDoor.ts`).
 */
export const SnapshotDoor = () => {
  const [isLive, setIsLive] = React.useState(false);

  React.useEffect(() => {
    const controller = new AbortController();
    probeSnapshotDoor(API_BASE_URL, fetch, controller.signal).then((live) => {
      if (!controller.signal.aborted) setIsLive(live);
    });
    return () => controller.abort();
  }, []);

  if (!isLive) return null;

  return (
    <a
      href={SNAPSHOT_DOOR_URL}
      data-testid="snapshot-door"
      className="group w-full max-w-[600px] flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50"
    >
      <span className="p-2 rounded-lg bg-brand-50 shrink-0">
        <Lightbulb className="w-5 h-5 text-brand-500" />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-base font-semibold text-gray-900">{SNAPSHOT_DOOR_COPY.title}</span>
        <span className="block text-sm text-gray-600 mt-0.5">{SNAPSHOT_DOOR_COPY.body}</span>
      </span>
      <ArrowRight className="w-5 h-5 text-gray-400 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
    </a>
  );
};
