import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

function tally(...args) {
  const entry = fileURLToPath(new URL("./tally.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [entry, ...args], { encoding: "utf8" });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

test("CLI: sum treats a negative argument as an operand, not an option", () => {
  const result = tally("sum", "2", "-3", "4");
  assert.equal(result.status, 0);
  assert.equal(result.stdout, "3\n");
});

test("CLI: sum with no operands prints zero rather than help", () => {
  const result = tally("sum");
  assert.equal(result.status, 0);
  assert.equal(result.stdout, "0\n");
});

test("CLI: sum rejects an invalid operand rather than skipping it", () => {
  const result = tally("sum", "2", "nope", "4");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /\bnope\b/);
});

test("CLI: sum rejects overflow from finite operands rather than printing Infinity", () => {
  const result = tally("sum", "1e308", "1e308");
  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /sum is not finite/i);
});

test("CLI: explicit help still prints the original text", () => {
  assert.equal(tally("help").stdout, "tally: numeric command line tools\n");
});

test("CLI: no arguments still print help", () => {
  assert.equal(tally().stdout, "tally: numeric command line tools\n");
});
