import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const tally = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function invoke(...args) {
  const result = spawnSync(process.execPath, [tally, ...args], { encoding: "utf8" });
  if (result.error) throw result.error;
  return result;
}

function assertOutput(args, expected) {
  const { status, stdout, stderr } = invoke(...args);
  assert.deepEqual({ status, stdout, stderr }, { status: 0, stdout: expected, stderr: "" });
}

test("sum adds signed numbers instead of concatenating or dropping the negative operand", () => {
  assertOutput(["sum", "2", "-3", "4"], "3\n");
});

test("sum without operands prints zero instead of requiring a first operand", () => {
  assertOutput(["sum"], "0\n");
});

test("sum rejects a numeric prefix with trailing junk instead of printing a partial sum", () => {
  const { status, stdout, stderr } = invoke("sum", "2", "3oops");
  assert.ok(Number.isInteger(status) && status !== 0);
  assert.equal(stdout, "");
  assert.match(stderr, /invalid number.*3oops/i);
});

test("explicit help still prints the help text", () => {
  assertOutput(["help"], "tally: numeric command line tools\n");
});

test("no arguments still prints help instead of reporting an unknown command", () => {
  assertOutput([], "tally: numeric command line tools\n");
});
