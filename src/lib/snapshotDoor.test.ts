import { test } from "node:test";
import assert from "node:assert/strict";
import { appOriginFrom, isSnapshotLiveResponse, probeSnapshotDoor, snapshotDoorUrl, SNAPSHOT_DOOR_COPY } from "./snapshotDoor.ts";

const API = "https://app.getalloro.com/api";

test("the door points at the main app's /snapshot", () => {
  assert.equal(appOriginFrom(API), "https://app.getalloro.com");
  assert.equal(snapshotDoorUrl("https://dev.getalloro.com/api/"), "https://dev.getalloro.com/snapshot");
  assert.equal(SNAPSHOT_DOOR_COPY.title, "I have an idea and no website yet");
});

test("it is live only on the deployed Snapshot's own 404", () => {
  assert.equal(isSnapshotLiveResponse(404, { success: false, error: { code: "OWNER_SNAPSHOT_NOT_FOUND" } }), true);
  assert.equal(isSnapshotLiveResponse(401, { error: "Unauthorized" }), false);
  assert.equal(isSnapshotLiveResponse(404, { error: { code: "SOMETHING_ELSE" } }), false);
  assert.equal(isSnapshotLiveResponse(200, { success: true }), false);
  assert.equal(isSnapshotLiveResponse(404, null), false);
});

test("it stays hidden when the probe fails", async () => {
  const failing = (async () => {
    throw new Error("offline");
  }) as unknown as typeof fetch;
  assert.equal(await probeSnapshotDoor(API, failing), false);
});

test("it shows when the main app answers as deployed, asking about a token no Snapshot has", async () => {
  const urls: string[] = [];
  const live = (async (url: string) => {
    urls.push(url);
    return new Response(JSON.stringify({ success: false, data: null, error: { code: "OWNER_SNAPSHOT_NOT_FOUND" } }), { status: 404 });
  }) as unknown as typeof fetch;
  assert.equal(await probeSnapshotDoor(API, live), true);
  assert.equal(urls[0], "https://app.getalloro.com/api/owner-snapshot-public/answers/00000000-0000-4000-8000-000000000000");
});

test("it stays hidden before the Snapshot is deployed (the guard answers 401)", async () => {
  const before = (async () => new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 })) as unknown as typeof fetch;
  assert.equal(await probeSnapshotDoor(API, before), false);
});
