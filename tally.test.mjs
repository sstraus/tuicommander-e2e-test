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

test("product prints zero even after intermediate overflow", () => {
  assert.deepEqual(invokeTally("product", "1e308", "1e308", "0"), { status: 0, stdout: "0\n", stderr: "" });
});

test("product recovers when a later factor reverses intermediate overflow", () => {
  assert.deepEqual(invokeTally("product", "1e308", "2", "0.5"), {
    status: 0, stdout: "1e+308\n", stderr: "",
  });
});

test("product recovers when a later factor reverses intermediate underflow to zero", () => {
  assert.deepEqual(invokeTally("product", "5e-324", "0.5", "2"), {
    status: 0, stdout: "5e-324\n", stderr: "",
  });
});

test("product avoids double rounding when ordinary multiplication gives a subnormal result", () => {
  assert.deepEqual(invokeTally("product", "3.334138124227617e-162", "2.2227587494850767e-162"), {
    status: 0, stdout: "5e-324\n", stderr: "",
  });
});

test("product avoids a false rounding tie when only the final multiply is subnormal", () => {
  // The first three factors round to MIN_NORMAL, but their exact product is smaller.
  assert.deepEqual(invokeTally("product", "1.0000000000000002", "0.9999999999999998",
    "2.2250738585072014e-308", "3.3306690738754696e-16"), {
    status: 0, stdout: "5e-324\n", stderr: "",
  });
});

test("product recovers from rounding in a nonzero subnormal intermediate", () => {
  // The final product is exactly three units of Number.MIN_VALUE.
  assert.deepEqual(invokeTally("product", "5e-324", "1.5", "2"), {
    status: 0, stdout: "1.5e-323\n", stderr: "",
  });
});

test("product avoids double rounding to a subnormal after intermediate overflow", () => {
  // The exact product of the first four factors is one.
  assert.deepEqual(invokeTally("product", "8.98846567431158e307", "2", "0.5",
    "1.1125369292536007e-308", "3.334138124227617e-162", "2.2227587494850767e-162"), {
    status: 0, stdout: "5e-324\n", stderr: "",
  });
});

function assertProductRejects(operand, precedingOperand = "2") {
  const { status, stdout, stderr } = invokeTally("product", precedingOperand, operand);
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

test("product rejects invalid input after zero instead of returning early", () => {
  assertProductRejects("word", "0");
});
