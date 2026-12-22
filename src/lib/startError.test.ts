import { test } from "node:test";
import assert from "node:assert/strict";
import { startErrorMessage } from "./startError.ts";

test("a check that cannot start always says why, and the hourly limit says to wait", () => {
  assert.match(startErrorMessage(429), /hour/);
  assert.match(startErrorMessage(500), /try again/i);
  assert.match(startErrorMessage(), /try again/i);
});
