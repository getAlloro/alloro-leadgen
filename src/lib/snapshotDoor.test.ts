import { test } from "node:test";
import assert from "node:assert/strict";
import { snapshotDoorHref } from "./snapshotDoor.ts";

const api = "https://app.getalloro.com/api";
test("the free check shows the link by default", () => {
  for (const flag of [undefined, "", "true", "1"]) {
    assert.equal(snapshotDoorHref(flag, api), "https://app.getalloro.com/snapshot");
  }
});
test("setting the flag to false hides the link", () => {
  for (const flag of ["false", "FALSE", " false "]) {
    assert.equal(snapshotDoorHref(flag, api), null);
  }
});
test("the link opens the public Snapshot in the configured app", () => {
  assert.equal(snapshotDoorHref(undefined, "https://dev.getalloro.com/api/"), "https://dev.getalloro.com/snapshot");
});
test("an unusable app address leaves the entry screen available", () => {
  assert.equal(snapshotDoorHref(undefined, "https://"), null);
  assert.equal(snapshotDoorHref(undefined, "/api"), null);
});
