import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const tally = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function cli(...args) {
  const { error, signal, status, stdout, stderr } = spawnSync(process.execPath, [tally, ...args], { encoding: "utf8" });
  assert.ifError(error);
  assert.equal(signal, null);
  return { status, stdout, stderr };
}

test("CLI: sum treats a negative operand as a number, not an option", () => {
  assert.deepEqual(cli("sum", "2", "-3", "4"), { status: 0, stdout: "3\n", stderr: "" });
});

test("CLI: sum without operands prints zero instead of requiring a number", () => {
  assert.deepEqual(cli("sum"), { status: 0, stdout: "0\n", stderr: "" });
});

test("CLI: sum rejects a partially numeric operand instead of adding its prefix", () => {
  const { status, stdout, stderr } = cli("sum", "2", "3oops");
  assert.notEqual(status, 0);
  assert.equal(stdout, "");
  assert.match(stderr, /invalid number.*3oops/i);
});

test("CLI: explicit help still prints the original description", () => {
  assert.deepEqual(cli("help"), { status: 0, stdout: "tally: numeric command line tools\n", stderr: "" });
});

test("CLI: no command still defaults to help", () => {
  assert.deepEqual(cli(), { status: 0, stdout: "tally: numeric command line tools\n", stderr: "" });
});
