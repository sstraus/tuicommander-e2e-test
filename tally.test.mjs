import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));

const tallyPath = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function invoke(command, operands, entryPath = tallyPath) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [entryPath, command, ...operands], {
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

test("help through a symlink dispatches instead of exiting silently", (t) => {
  const directory = mkdtempSync(join(tmpdir(), "tally-test-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const linkPath = join(directory, "tally");
  try {
    symlinkSync(tallyPath, linkPath);
  } catch (error) {
    if (process.platform !== "win32" || (error.code !== "EPERM" && error.code !== "EACCES")) {
      throw error;
    }
    t.skip(`Windows denied file symlink creation (${error.code})`);
    return;
  }

  assert.deepEqual(invoke("help", [], linkPath), {
    status: 0, stdout: "tally: numeric command line tools\n", stderr: "",
  });
});

test("an eval import stays silent when a positional argument names tally.mjs", () => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [
    "--input-type=module", "-e", 'await import("./tally.mjs")', "tally.mjs",
  ], { cwd: fileURLToPath(new URL(".", import.meta.url)), encoding: "utf8" });

  assert.deepEqual({ status, stdout, stderr }, { status: 0, stdout: "", stderr: "" });
});

function assertCount(operands, expectedStdout) {
  const { status, stdout, stderr } = invoke("count", operands);
  assert.deepEqual({ status, stdout, stderr }, { status: 0, stdout: expectedStdout, stderr: "" });
}

test("count includes every mixed operand without parsing its value", () => {
  assertCount(["2", "-3", "0", "1.5", "word"], "5\n");
});

test("count with no operands prints zero instead of requiring an operand", () => {
  assertCount([], "0\n");
});

test("sum CLI", async (t) => {
  await t.test("adds signed fractions and exponents without treating signs as flags", () => {
    assert.deepEqual(invoke("sum", ["-2.5", "+4", "2.5e-1"]), {
      status: 0, stdout: "1.75\n", stderr: "",
    });
  });

  await t.test("prints zero when no operands are supplied", () => {
    assert.deepEqual(invoke("sum", []), { status: 0, stdout: "0\n", stderr: "" });
  });

  await t.test("rejects numeric prefixes, blanks and non-finite operands without a partial result", () => {
    const failures = [];
    for (const operand of ["word", "3oops", "", "  ", "NaN", "Infinity", "-Infinity", "1e309"]) {
      const result = invoke("sum", ["2", operand]);
      if (!(result.status > 0 && result.stdout === "" && /operand/i.test(result.stderr)
        && result.stderr.includes(JSON.stringify(operand)))) {
        failures.push({ operand, ...result });
      }
    }
    assert.deepEqual(failures, []);
  });

  await t.test("rejects overflow even when every operand is finite", () => {
    const { status, stdout, stderr } = invoke("sum", ["1e308", "1e308"]);
    assert.ok(status > 0);
    assert.equal(stdout, "");
    assert.match(stderr, /total.*finite/i);
  });
});
