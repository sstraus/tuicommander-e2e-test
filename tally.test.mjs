import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

const tallyPath = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function tallyCli(...args) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [tallyPath, ...args], {
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

function assertCount(operands, expectedStdout) {
  assert.deepEqual(tallyCli("count", ...operands), { status: 0, stdout: expectedStdout, stderr: "" });
}

test("count includes every mixed operand without parsing its value", () => {
  assertCount(["2", "-3", "0", "1.5", "word"], "5\n");
});

test("count with no operands prints zero instead of requiring an operand", () => {
  assertCount([], "0\n");
});

for (const [description, args, expected] of [
  ["rounds at the requested precision", ["--fixed", "2", "1.235"], "1.24\n"],
  ["pads the total, not each operand", ["--fixed", "2", "0.125", "0.125"], "0.25\n"],
  ["pads trailing zeros", ["--fixed", "3", "-2.5"], "-2.500\n"],
  ["accepts zero precision", ["--fixed", "0", "1.75"], "2\n"],
  ["uses fixed notation even for a large total", ["--fixed", "2", "1e21"], "1000000000000000000000.00\n"],
  ["preserves ordinary precision without the flag", ["1.235"], "1.235\n"],
  ["adds signed operands instead of counting them", ["-2.5", "+4", "-0.25"], "1.25\n"],
  ["prints zero for empty input", [], "0\n"],
]) {
  test(`sum ${description}`, () => {
    assert.deepEqual(tallyCli("sum", ...args), { status: 0, stdout: expected, stderr: "" });
  });
}

for (const [description, args, diagnostic] of [
  ["trailing text on an operand", ["1", "2oops"], /operand.*2oops/i],
  ["a blank operand", [" "], /operand/i],
  ["an infinite operand", ["Infinity"], /operand.*Infinity/i],
  ["overflow from finite operands", ["1e308", "1e308"], /total.*finite/i],
  ["missing precision", ["--fixed"], /precision/i],
  ["blank precision", ["--fixed", "", "1"], /precision/i],
  ["negative precision", ["--fixed", "-1", "1"], /precision/i],
  ["fractional precision", ["--fixed", "2.5", "1"], /precision/i],
  ["nonnumeric precision", ["--fixed", "two", "1"], /precision/i],
  ["out-of-range precision", ["--fixed", "101", "1"], /precision/i],
]) {
  test(`sum rejects ${description}`, () => {
    const { status, stdout, stderr } = tallyCli("sum", ...args);
    assert.ok(status > 0);
    assert.equal(stdout, "");
    assert.match(stderr, diagnostic);
  });
}
