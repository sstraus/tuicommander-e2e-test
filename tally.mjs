export function run(args) {
  if (args[0] === "help" || args.length === 0) return "tally: numeric command line tools";
  if (args[0] === "sum") {
    let total = 0;
    for (const operand of args.slice(1)) {
      const value = Number(operand);
      if (operand.trim() === "" || !Number.isFinite(value)) {
        throw new Error("Invalid numeric operand: " + JSON.stringify(operand));
      }
      total += value;
      if (!Number.isFinite(total)) {
        throw new Error("Sum overflow: running total is not finite");
      }
    }
    return String(total);
  }
  throw new Error("Unknown command: " + args[0]);
}
if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file:").href) {
  try { process.stdout.write(run(process.argv.slice(2)) + "\n"); }
  catch (error) { process.stderr.write(error.message + "\n"); process.exitCode = 1; }
}
