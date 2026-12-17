import { test } from "node:test";
import assert from "node:assert/strict";
import { freeCheckSessionFields, shortBuildSha } from "./freeCheckVersion.ts";

const FULL = "249bbd3c0f7a5e1d2b3c4d5e6f708192a3b4c5d6";

test("the deploy run's SHA wins and is cut to 7 characters", () => {
  assert.equal(shortBuildSha(FULL, "abcdef0"), "249bbd3");
});

test("a local build falls back to git rev-parse", () => {
  assert.equal(shortBuildSha(undefined, "abcdef0\n"), "abcdef0");
  assert.equal(shortBuildSha("", "ABCDEF0"), "abcdef0");
});

test("no usable SHA means no version", () => {
  assert.equal(shortBuildSha(undefined, undefined), "");
  assert.equal(shortBuildSha("not-a-sha", "fatal: not a git repository"), "");
});

test("the session request carries the version and the variant", () => {
  assert.deepEqual(freeCheckSessionFields("249bbd3", "B"), {
    free_check_version: "249bbd3",
    free_check_variant: "B",
  });
});

test("an empty or odd value is left out, never sent", () => {
  assert.deepEqual(freeCheckSessionFields("", "A"), { free_check_variant: "A" });
  assert.deepEqual(freeCheckSessionFields("<b>x</b>", "C"), {});
  assert.deepEqual(freeCheckSessionFields(undefined, undefined), {});
});
