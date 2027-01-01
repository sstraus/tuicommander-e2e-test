import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

const tally = fileURLToPath(new URL("./tally.mjs", import.meta.url));

test("count includes negative arguments but not the command name", () => {
  const output = execFileSync(process.execPath, [tally, "count", "2", "-3", "4"], { encoding: "utf8" });
  assert.equal(output, "3\n");
});

test("count skips nonnumeric, blank, and nonfinite operands", () => {
  const output = execFileSync(
    process.execPath,
    [tally, "count", "2", "nope", "-3", "", " \t", "Infinity", "1e309", "4oops"],
    { encoding: "utf8" },
  );
  assert.equal(output, "2\n");
});

test("count with no operands prints zero instead of falling back to help", () => {
  const output = execFileSync(process.execPath, [tally, "count"], { encoding: "utf8" });
  assert.equal(output, "0\n");
});
