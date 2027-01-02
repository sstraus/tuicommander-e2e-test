import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

const tallyPath = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function assertCount(operands, expectedStdout) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [tallyPath, "count", ...operands], {
    encoding: "utf8",
  });
  assert.deepEqual({ status, stdout, stderr }, { status: 0, stdout: expectedStdout, stderr: "" });
}

test("count includes every mixed operand without parsing its value", () => {
  assertCount(["2", "-3", "0", "1.5", "word"], "5\n");
});

test("count with no operands prints zero instead of requiring an operand", () => {
  assertCount([], "0\n");
});

test("sum CLI formats only on request and rejects invalid input", async (t) => {
  const cases = [
    ["rounds instead of truncating", ["--fixed", "2", "1.235"], "1.24\n"],
    ["pads trailing zeros", ["--fixed", "2", "1"], "1.00\n"],
    ["rounds the total, not each operand", ["--fixed", "0", "0.6", "0.6"], "1\n"],
    ["keeps large fixed totals out of exponent notation", ["--fixed", "2", "1e21"], "1000000000000000000000.00\n"],
    ["does not round by default", ["1.235"], "1.235\n"],
    ["does not mistake signed operands for options", ["-2.5", "+4", "-1"], "0.5\n"],
    ["starts an empty sum at zero", [], "0\n"],
    ["rejects a partial numeric token", ["2", "3oops"], /operand.*3oops/i],
    ["does not coerce a blank operand to zero", [" "], /operand/i],
    ["rejects infinity", ["Infinity"], /operand.*Infinity/i],
    ["rejects a fixed sum that overflows with finite operands", ["--fixed", "2", "1e308", "1e308"], /sum.*overflow/i],
    ["rejects an ordinary sum that overflows with finite operands", ["1e308", "1e308"], /sum.*overflow/i],
    ["rejects negative overflow as well as positive overflow", ["-1e308", "-1e308"], /sum.*overflow/i],
    ["rejects an operand that overflows to infinity", ["1e309"], /operand.*1e309/i],
    ["requires a value after --fixed", ["--fixed"], /precision/i],
    ["rejects nonnumeric precision", ["--fixed", "two", "1"], /precision/i],
    ["rejects fractional precision", ["--fixed", "1.5", "1"], /precision/i],
    ["rejects negative precision", ["--fixed", "-1", "1"], /precision/i],
    ["rejects precision above the supported range", ["--fixed", "101", "1"], /precision/i],
  ];

  for (const [name, args, expected] of cases) {
    await t.test(name, () => {
      const { status, stdout, stderr } = spawnSync(process.execPath, [tallyPath, "sum", ...args], {
        encoding: "utf8",
      });
      if (typeof expected === "string") {
        assert.deepEqual({ status, stdout, stderr }, { status: 0, stdout: expected, stderr: "" });
      } else {
        assert.notEqual(status, null);
        assert.notEqual(status, 0);
        assert.equal(stdout, "");
        assert.match(stderr, expected);
      }
    });
  }
});
