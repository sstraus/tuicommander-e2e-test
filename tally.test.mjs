import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const tally = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function cli(...args) {
  const result = spawnSync(process.execPath, [tally, ...args], { encoding: "utf8" });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

test("sum fixed precision rounds and pads only when requested", () => {
  const cases = [
    ["does not truncate", ["--fixed", "2", "1.235"], "1.24\n"],
    ["does not drop trailing zeroes", ["--fixed", "2", "1"], "1.00\n"],
    ["does not round by default", ["1.235"], "1.235\n"],
    ["does not round individual operands", ["--fixed", "2", "0.006", "0.006"], "0.01\n"],
  ];
  const failures = [];
  for (const [description, args, expected] of cases) {
    const { status, stdout, stderr } = cli("sum", ...args);
    if (status !== 0 || stdout !== expected) {
      failures.push(`${description}: expected exit 0 and ${JSON.stringify(expected)}, got exit ${status}, stdout ${JSON.stringify(stdout)}, stderr ${JSON.stringify(stderr)}`);
    }
  }
  assert.deepEqual(failures, []);
});

test("tally CLI", async (t) => {
  await t.test("sum includes negative arguments rather than treating them as options", () => {
    const { status, stdout } = cli("sum", "2", "-3", "4");
    assert.equal(status, 0);
    assert.equal(stdout, "3\n");
  });

  await t.test("sum without operands prints zero rather than help or an error", () => {
    const { status, stdout } = cli("sum");
    assert.equal(status, 0);
    assert.equal(stdout, "0\n");
  });

  await t.test("sum rejects a nonnumeric operand instead of printing a partial total", () => {
    const { status, stdout, stderr } = cli("sum", "2", "nope");
    assert.notEqual(status, 0);
    assert.equal(stdout, "");
    assert.match(stderr, /invalid number:.*nope/i);
  });

  await t.test("the explicit help command still prints the original line", () => {
    assert.equal(cli("help").stdout, "tally: numeric command line tools\n");
  });

  await t.test("no command still defaults to the original help line", () => {
    assert.equal(cli().stdout, "tally: numeric command line tools\n");
  });
});
