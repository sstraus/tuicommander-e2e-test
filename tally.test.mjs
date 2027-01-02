import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

function tally(...args) {
  const result = spawnSync(process.execPath, ["tally.mjs", ...args], {
    cwd: new URL(".", import.meta.url),
    encoding: "utf8",
  });
  if (result.error) throw result.error;
  return result;
}

test("sum adds signed operands instead of ignoring the negative operand", () => {
  const { status, stdout } = tally("sum", "2", "-3", "4");
  assert.equal(status, 0);
  assert.equal(stdout, "3\n");
});

test("sum with no operands prints zero instead of requiring an operand", () => {
  const { status, stdout } = tally("sum");
  assert.equal(status, 0);
  assert.equal(stdout, "0\n");
});

test("sum rejects a nonnumeric operand instead of accepting its numeric prefix", () => {
  const { status, stdout, stderr } = tally("sum", "2", "3oops");
  assert.ok(Number.isInteger(status) && status !== 0);
  assert.equal(stdout, "");
  assert.match(stderr, /nonnumeric operand:.*3oops/i);
});

test("explicit help still prints the original description", () => {
  const { status, stdout } = tally("help");
  assert.equal(status, 0);
  assert.equal(stdout, "tally: numeric command line tools\n");
});

test("no command still defaults to help", () => {
  const { status, stdout } = tally();
  assert.equal(status, 0);
  assert.equal(stdout, "tally: numeric command line tools\n");
});
