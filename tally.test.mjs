import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

function tally(...args) {
  const script = fileURLToPath(new URL("./tally.mjs", import.meta.url));
  const { status, signal, stdout, stderr, error } = spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
  assert.ifError(error);
  assert.equal(signal, null);
  return { status, stdout, stderr };
}

test("sum preserves negative signs when adding arguments", () => {
  assert.deepEqual(tally("sum", "2", "-3", "4"), { status: 0, stdout: "3\n", stderr: "" });
});

test("sum with no numbers returns zero instead of requiring an argument", () => {
  assert.deepEqual(tally("sum"), { status: 0, stdout: "0\n", stderr: "" });
});

test("sum rejects a numeric prefix with trailing junk instead of printing a partial total", () => {
  const { status, stdout, stderr } = tally("sum", "2", "3oops", "4");
  assert.notEqual(status, 0);
  assert.equal(stdout, "");
  assert.match(stderr, /not a number:.*3oops/i);
});

test("help and the no-command fallback print the same help line", () => {
  const expected = { status: 0, stdout: "tally: numeric command line tools\n", stderr: "" };
  assert.deepEqual({ explicit: tally("help"), fallback: tally() }, { explicit: expected, fallback: expected });
});
