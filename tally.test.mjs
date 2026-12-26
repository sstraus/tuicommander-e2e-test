import assert from "node:assert/strict";
import { test } from "node:test";
import { run } from "./tally.mjs";
test("help describes tally", () => assert.equal(run(["help"]), "tally: numeric command line tools"));
