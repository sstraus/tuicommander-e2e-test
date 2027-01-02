import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

const tallyPath = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function invokeTally(...args) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [tallyPath, ...args], {
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

function assertCount(operands, expectedStdout) {
  assert.deepEqual(invokeTally("count", ...operands), { status: 0, stdout: expectedStdout, stderr: "" });
}

test("count includes every mixed operand without parsing its value", () => {
  assertCount(["2", "-3", "0", "1.5", "word"], "5\n");
});

test("count with no operands prints zero instead of requiring an operand", () => {
  assertCount([], "0\n");
});

test("product multiplies all operands rather than adding or counting them", () => {
  assert.deepEqual(invokeTally("product", "2", "3", "4"), { status: 0, stdout: "24\n", stderr: "" });
});

test("product with no operands prints the multiplicative identity instead of zero", () => {
  assert.deepEqual(invokeTally("product"), { status: 0, stdout: "1\n", stderr: "" });
});

function assertProductRejects(operand) {
  const { status, stdout, stderr } = invokeTally("product", "2", operand);
  assert.equal(status, 1);
  assert.equal(stdout, "");
  assert.ok(stderr.trim(), "expected a diagnostic on stderr");
}

test("product rejects a nonnumeric operand instead of printing NaN or a partial result", () => {
  assertProductRejects("word");
});

test("product rejects a non-finite operand even when it parses as a number", () => {
  assertProductRejects("Infinity");
});
