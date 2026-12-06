import { test } from "node:test";
import assert from "node:assert/strict";
import { snapshotDoorHref } from "./snapshotDoor.ts";

const api = "https://app.getalloro.com/api";
test("the free check hides the link until explicitly enabled", () => {
  for (const flag of [undefined, "", "false", "1"]) {
    assert.equal(snapshotDoorHref(flag, api), null);
  }
});
test("the enabled link opens the public Snapshot in the configured app", () => {
  assert.equal(snapshotDoorHref("true", api), "https://app.getalloro.com/snapshot");
  assert.equal(snapshotDoorHref("true", "https://dev.getalloro.com/api/"), "https://dev.getalloro.com/snapshot");
});
test("an unusable app address leaves the entry screen available", () => {
  assert.equal(snapshotDoorHref("true", "https://"), null);
  assert.equal(snapshotDoorHref("true", "/api"), null);
});
