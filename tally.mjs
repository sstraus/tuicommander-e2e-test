import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function run(args) {
  if (args[0] === "help" || args.length === 0) return "tally: numeric command line tools";
  if (args[0] === "count") return String(args.length - 1);
  if (args[0] === "sum") {
    let total = 0;
    for (const operand of args.slice(1)) {
      const value = Number(operand);
      if (operand.trim() === "" || !Number.isFinite(value)) {
        throw new Error("sum: expected a finite numeric operand, got " + JSON.stringify(operand));
      }
      total += value;
    }
    if (!Number.isFinite(total)) throw new Error("sum: total is not finite");
    return String(total);
  }
  throw new Error("Unknown command: " + args[0]);
}
function isCliEntry(entryPath) {
  // Older Node versions lack import.meta.main. In eval/print mode argv[1]
  // can name this file without it being the entry point.
  if (!entryPath || entryPath === "-" || process.execArgv.some(
    (arg) => /^(?:-[ep]|-pe|--eval|--print)(?:=|$)/.test(arg),
  )) return false;
  if (import.meta.url === pathToFileURL(entryPath).href) return true;
  try {
    return import.meta.url === pathToFileURL(realpathSync(entryPath)).href;
  } catch {
    return false;
  }
}

if (import.meta.main ?? isCliEntry(process.argv[1])) {
  try { process.stdout.write(run(process.argv.slice(2)) + "\n"); }
  catch (error) { process.stderr.write(error.message + "\n"); process.exitCode = 1; }
}
