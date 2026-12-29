import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const tally = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function runCli(...args) {
  const result = spawnSync(process.execPath, [tally, ...args], { encoding: "utf8" });
  assert.ifError(result.error);
  return result;
}

function assertSuccess(result, stdout) {
  assert.deepEqual(
    { status: result.status, stdout: result.stdout, stderr: result.stderr },
    { status: 0, stdout, stderr: "" },
  );
}

test("sum adds all operands, including negative numbers", () => {
  assertSuccess(runCli("sum", "2", "-3", "4"), "3\n");
});

test("sum without operands prints zero instead of failing", () => {
  assertSuccess(runCli("sum"), "0\n");
});

test("sum rejects an operand with trailing nonnumeric characters", () => {
  const operand = "3oops";
  const result = runCli("sum", "2", operand);
  assert.equal(typeof result.status, "number");
  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /invalid numeric operand/i);
  assert.ok(result.stderr.includes(operand));
});

test("sum rejects running total overflow instead of printing Infinity", () => {
  const result = runCli("sum", "1e308", "1e308", "-1e308");
  assert.equal(typeof result.status, "number");
  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /sum overflow/i);
});

test("explicit help still prints the original banner", () => {
  assertSuccess(runCli("help"), "tally: numeric command line tools\n");
});

test("no command still defaults to the original help banner", () => {
  assertSuccess(runCli(), "tally: numeric command line tools\n");
});
