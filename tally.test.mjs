import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const tally = fileURLToPath(new URL("./tally.mjs", import.meta.url));

function cli(...args) {
  return launch(tally, ...args);
}

function launch(entry, ...args) {
  const result = spawnSync(process.execPath, [entry, ...args], { encoding: "utf8" });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

test("tally CLI", async (t) => {
  await t.test("sum includes negative arguments rather than treating them as options", () => {
    const { status, stdout } = cli("sum", "2", "-3", "4");
    assert.equal(status, 0);
    assert.equal(stdout, "3\n");
  });

  await t.test("sum without operands prints zero rather than help or an error", () => {
    const { status, stdout } = cli("sum");
    assert.equal(status, 0);
    assert.equal(stdout, "0\n");
  });

  await t.test("sum rejects a nonnumeric operand instead of printing a partial total", () => {
    const { status, stdout, stderr } = cli("sum", "2", "nope");
    assert.notEqual(status, 0);
    assert.equal(stdout, "");
    assert.match(stderr, /invalid number:.*nope/i);
  });

  await t.test("the explicit help command still prints the original line", () => {
    assert.equal(cli("help").stdout, "tally: numeric command line tools\n");
  });

  await t.test("help runs through a symlink instead of silently exiting", (t) => {
    const dir = mkdtempSync(fileURLToPath(new URL("./.tally-test-", import.meta.url)));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const link = join(dir, "tally");
    symlinkSync(tally, link);

    const { status, stdout } = launch(link, "help");
    assert.equal(status, 0);
    assert.equal(stdout, "tally: numeric command line tools\n");
  });

  await t.test("no command still defaults to the original help line", () => {
    assert.equal(cli().stdout, "tally: numeric command line tools\n");
  });
});
