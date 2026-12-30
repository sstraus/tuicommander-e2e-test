import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

const tally = fileURLToPath(new URL("./tally.mjs", import.meta.url));
const cli = (...args) => spawnSync(process.execPath, [tally, ...args], { encoding: "utf8" });

function assertSuccess(args, expected) {
  const { status, signal, stdout, stderr, error } = cli(...args);
  assert.ifError(error);
  assert.deepEqual({ status, signal, stdout, stderr }, {
    status: 0, signal: null, stdout: expected, stderr: "",
  });
}

test("sum treats a negative argument as a number, not an option", () => {
  assertSuccess(["sum", "2", "-3", "4"], "3\n");
});

test("sum with no operands prints zero instead of failing", () => {
  assertSuccess(["sum"], "0\n");
});

test("sum rejects a numeric prefix with trailing junk instead of printing a partial total", () => {
  const { status, signal, stdout, stderr, error } = cli("sum", "2", "3oops", "4");
  assert.ifError(error);
  assert.equal(signal, null);
  assert.ok(Number.isInteger(status) && status !== 0);
  assert.equal(stdout, "");
  assert.match(stderr, /invalid number.*3oops/i);
});

test("explicit help still prints the original help line", () => {
  assertSuccess(["help"], "tally: numeric command line tools\n");
});

test("no command still prints help rather than defaulting to sum", () => {
  assertSuccess([], "tally: numeric command line tools\n");
});
