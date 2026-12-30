import assert from "node:assert/strict";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

function cli(args) {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL("./tally.mjs", import.meta.url)), ...args], {
    encoding: "utf8",
  });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

for (const [args, expected] of [
  [["2", "-3", "4"], "-24"],
  [["0.5", "2"], "1"],
  [["0", "9"], "0"],
  [[], "1"],
]) {
  test(`product ${JSON.stringify(args)} succeeds`, () => {
    assert.deepEqual(cli(["product", ...args]), {
      status: 0, stdout: expected + "\n", stderr: "",
    });
  });
}

for (const value of ["abc", "Infinity", "", "   ", "NaN", "-Infinity"]) {
  test(`product rejects ${JSON.stringify(value)}`, () => {
    assert.deepEqual(cli(["product", value]), {
      status: 1, stdout: "", stderr: "product: expected finite numbers\n",
    });
  });
}

test("product validates every argument, including after zero", () => {
  assert.deepEqual(cli(["product", "0", "abc"]), {
    status: 1, stdout: "", stderr: "product: expected finite numbers\n",
  });
});

test("existing CLI behavior is unchanged", () => {
  for (const args of [[], ["help"]]) {
    assert.deepEqual(cli(args), {
      status: 0, stdout: "tally: numeric command line tools\n", stderr: "",
    });
  }
  assert.deepEqual(cli(["unknown"]), {
    status: 1, stdout: "", stderr: "Unknown command: unknown\n",
  });
});
