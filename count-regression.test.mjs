import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const tallyPath = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function assertCount(operands, expectedStdout) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [tallyPath, "count", ...operands], {
    encoding: "utf8",
  });
  assert.deepEqual({ status, stdout, stderr }, { status: 0, stdout: expectedStdout, stderr: "" });
}

test("count with no operands prints zero", () => {
  assertCount([], "0\n");
});

test("count includes empty and multi-word operands", () => {
  assertCount(["7", "", "two words"], "3\n");
});
