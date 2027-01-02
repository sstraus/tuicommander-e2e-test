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
        throw new Error("Invalid numeric input: " + JSON.stringify(operand));
      }
      total += value;
    }
    if (!Number.isFinite(total)) throw new Error("Sum is not finite");
    return String(total);
  }
  throw new Error("Unknown command: " + args[0]);
}
function isMain() {
  if (typeof import.meta.main === "boolean") return import.meta.main;

  // On older Node versions, eval operands can occupy the script's argv slot.
  if (process.execArgv.some((arg) => /^(?:-e|-p|-pe|--eval|--print)(?:=|$)/.test(arg))) return false;
  const entry = process.argv[1];
  if (!entry || entry === "-") return false;
  if (import.meta.url === pathToFileURL(entry).href) return true;
  try {
    return import.meta.url === pathToFileURL(realpathSync(entry)).href;
  } catch {
    return false;
  }
}

if (isMain()) {
  try { process.stdout.write(run(process.argv.slice(2)) + "\n"); }
  catch (error) { process.stderr.write(error.message + "\n"); process.exitCode = 1; }
}
