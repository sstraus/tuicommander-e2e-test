import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

const cli = fileURLToPath(new URL("./tally.mjs", import.meta.url));

test("count includes negative operands without summing the values", () => {
  assert.equal(execFileSync(process.execPath, [cli, "count", "2", "-3", "4"], { encoding: "utf8" }), "3\n");
});

test("count with no operands prints zero instead of counting the command name", () => {
  assert.equal(execFileSync(process.execPath, [cli, "count"], { encoding: "utf8" }), "0\n");
});
