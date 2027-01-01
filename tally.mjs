import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function run(args) {
  if (args[0] === "help" || args.length === 0) return "tally: numeric command line tools";
  if (args[0] === "sum") {
    let total = 0;
    for (const arg of args.slice(1)) {
      const number = Number(arg);
      if (arg.trim() === "" || !Number.isFinite(number)) {
        throw new Error(`Invalid number: ${JSON.stringify(arg)}`);
      }
      total += number;
    }
    return String(total);
  }
  throw new Error("Unknown command: " + args[0]);
}
function isEntryPoint(entry) {
  if (!entry) return false;
  if (import.meta.url === pathToFileURL(entry).href) return true;
  try {
    return import.meta.url === pathToFileURL(realpathSync(entry)).href;
  } catch {
    // An importing process need not have a resolvable script path in argv.
    return false;
  }
}

if (isEntryPoint(process.argv[1])) {
  try { process.stdout.write(run(process.argv.slice(2)) + "\n"); }
  catch (error) { process.stderr.write(error.message + "\n"); process.exitCode = 1; }
}
