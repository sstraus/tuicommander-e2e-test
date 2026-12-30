import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const tally = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function runCli(...args) {
  const result = spawnSync(process.execPath, [tally, ...args], { encoding: "utf8" });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

test("sum treats negative operands as numbers, not options", () => {
  const { status, stdout } = runCli("sum", "2", "-3", "4");
  assert.equal(status, 0);
  assert.equal(stdout, "3\n");
});

test("sum allows cancellation after an intermediate overflow", () => {
  const { status, stdout, stderr } = runCli("sum", "1e308", "1e308", "-1e308");
  assert.equal(status, 0);
  assert.equal(stdout, "1e+308\n");
  assert.equal(stderr, "");
});

test("sum preserves a finite result lost to intermediate rounding", () => {
  const { status, stdout } = runCli("sum", "9007199254740991", "2", "-9007199254740991");
  assert.equal(status, 0);
  assert.equal(stdout, "2\n");
});

test("sum with no operands prints zero instead of rejecting the command", () => {
  const { status, stdout } = runCli("sum");
  assert.equal(status, 0);
  assert.equal(stdout, "0\n");
});

test("sum rejects a partially numeric operand and explains the error on stderr", () => {
  const { status, stdout, stderr } = runCli("sum", "2", "3oops");
  assert.notEqual(status, 0);
  assert.equal(stdout, "");
  assert.match(stderr, /invalid number.*3oops/i);
});

for (const [description, args] of [["explicit help", ["help"]], ["no command", []]]) {
  test(`${description} still prints the original help line`, () => {
    const { status, stdout, stderr } = runCli(...args);
    assert.equal(status, 0);
    assert.equal(stdout, "tally: numeric command line tools\n");
    assert.equal(stderr, "");
  });
}
