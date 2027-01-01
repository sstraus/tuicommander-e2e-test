export function run(args) {
  if (args[0] === "help" || args.length === 0) return "tally: numeric command line tools";
  if (args[0] === "sum") {
    let operands = args.slice(1);
    let precision;
    if (operands[0] === "--fixed") {
      const digits = operands[1] ?? "";
      precision = Number(digits);
      if (!/^\d+$/.test(digits) || precision > 100) {
        throw new Error("--fixed requires an integer from 0 to 100");
      }
      operands = operands.slice(2);
    }

    let total = 0;
    for (const arg of operands) {
      const number = Number(arg);
      if (arg.trim() === "" || !Number.isFinite(number)) {
        throw new Error(`Invalid number: ${JSON.stringify(arg)}`);
      }
      total += number;
    }
    return precision === undefined ? String(total) : total.toFixed(precision);
  }
  throw new Error("Unknown command: " + args[0]);
}
if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file:").href) {
  try { process.stdout.write(run(process.argv.slice(2)) + "\n"); }
  catch (error) { process.stderr.write(error.message + "\n"); process.exitCode = 1; }
}
