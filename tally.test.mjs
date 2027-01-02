import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

const tallyPath = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function makeTallySymlink(t) {
  const dir = mkdtempSync(join(dirname(tallyPath), ".tally-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const link = join(dir, "tally");
  symlinkSync(tallyPath, link);
  return link;
}

test("CLI entry point prints help when invoked through a symlink", (t) => {
  const link = makeTallySymlink(t);
  const { status, stdout, stderr } = spawnSync(process.execPath, [link, "help"], { encoding: "utf8" });
  assert.deepEqual({ status, stdout, stderr }, {
    status: 0, stdout: "tally: numeric command line tools\n", stderr: "",
  });
});

test("CLI entry point stays silent when eval imports it with its path as an operand", async (t) => {
  const source = `import ${JSON.stringify(pathToFileURL(tallyPath).href)};`;
  for (const [name, operand] of [
    ["another program's path", fileURLToPath(import.meta.url)],
    ["the module's path", tallyPath],
    ["a symlink to the module", makeTallySymlink(t)],
  ]) {
    await t.test(name, () => {
      const { status, stdout, stderr } = spawnSync(process.execPath, [
        "--input-type=module", "--eval", source, operand, "help",
      ], { encoding: "utf8" });
      assert.deepEqual({ status, stdout, stderr }, { status: 0, stdout: "", stderr: "" });
    });
  }
});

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

function runSum(...operands) {
  return spawnSync(process.execPath, [tallyPath, "sum", ...operands], { encoding: "utf8" });
}

for (const [name, operands, expectedStdout] of [
  ["adds signed operands without dropping the negative value", ["2", "-3", "4"], "3\n"],
  ["prints zero instead of requiring an operand", [], "0\n"],
  ["prints decimals without rounding or padding", ["1.235"], "1.235\n"],
]) {
  test(`sum ${name}`, () => {
    const { status, stdout, stderr } = runSum(...operands);
    assert.deepEqual({ status, stdout, stderr }, { status: 0, stdout: expectedStdout, stderr: "" });
  });
}

test("sum rejects overflow from finite operands instead of printing Infinity", () => {
  const { status, stdout, stderr } = runSum("1e308", "1e308");
  assert.deepEqual({ status, stdout, stderr }, {
    status: 1, stdout: "", stderr: "Sum is not finite\n",
  });
});

for (const operand of ["2oops", "Infinity", " "]) {
  test(`sum rejects ${JSON.stringify(operand)} instead of accepting it as a number`, () => {
    const { status, stdout, stderr } = runSum("2", operand);
    assert.ok(Number.isInteger(status) && status !== 0);
    assert.equal(stdout, "");
    assert.match(stderr, /invalid numeric input/i);
    assert.ok(stderr.includes(JSON.stringify(operand)));
  });
}
