import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

const cliPath = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function assertCount(operands, expectedOutput) {
  const result = spawnSync(process.execPath, [cliPath, "count", ...operands], { encoding: "utf8" });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, expectedOutput);
}

test("count includes negative operands without summing values", () => {
  assertCount(["2", "-3", "4"], "3\n");
});

test("count with no operands prints zero, not help", () => {
  assertCount([], "0\n");
});

test("sum CLI adds signed operands instead of counting them", () => {
  const result = runSum(["2", "-3", "4", "-1"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "2\n");
});

test("sum CLI with no operands prints zero, not help", () => {
  const result = runSum([]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "0\n");
});

test("sum CLI preserves decimal output without rounding", () => {
  const result = runSum(["1.235"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "1.235\n");
});

test("sum CLI rejects a partially numeric operand with a stderr diagnostic", () => {
  const result = runSum(["2", "3oops"]);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /invalid numeric operand.*3oops/i);
});

function runSum(operands) {
  const result = spawnSync(process.execPath, [cliPath, "sum", ...operands], { encoding: "utf8" });
  assert.ifError(result.error);
  return result;
}
