export function run(args) {
  if (args[0] === "help" || args.length === 0) return "tally: numeric command line tools";
  const isMean = args[0] === "mean";
  if (args[0] === "sum" || isMean) {
    const operands = args.slice(1);
    if (isMean && operands.length === 0) {
      throw new Error("mean requires at least one number");
    }
    let total = 0;
    for (const arg of operands) {
      const number = Number(arg);
      if (arg.trim() === "" || !Number.isFinite(number)) {
        throw new Error(`Invalid number: ${JSON.stringify(arg)}`);
      }
      total += number;
    }
    return String(isMean ? total / operands.length : total);
  }
  throw new Error("Unknown command: " + args[0]);
}
if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file:").href) {
  try { process.stdout.write(run(process.argv.slice(2)) + "\n"); }
  catch (error) { process.stderr.write(error.message + "\n"); process.exitCode = 1; }
}
