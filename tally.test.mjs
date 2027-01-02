import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

const cli = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function assertCount(args, expected) {
  const result = spawnSync(process.execPath, [cli, "count", ...args], { encoding: "utf8" });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, expected);
}

test("count includes negative numbers as arguments", () => {
  assertCount(["2", "-3", "4"], "3\n");
});

test("count with no operands prints zero instead of counting the subcommand", () => {
  assertCount([], "0\n");
});
