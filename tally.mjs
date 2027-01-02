function sum(args) {
  let precision;
  if (args[0] === "--fixed") {
    const value = args[1];
    precision = Number(value);
    if (!/^\d+$/.test(value ?? "") || precision > 100) {
      throw new Error("--fixed requires an integer precision from 0 to 100");
    }
    args = args.slice(2);
  }

  let total = 0;
  for (const operand of args) {
    const value = Number(operand);
    if (operand.trim() === "" || !Number.isFinite(value)) {
      throw new Error("Expected a finite numeric operand, got " + JSON.stringify(operand));
    }
    total += value;
  }

  if (!Number.isFinite(total)) {
    throw new Error("Sum overflow: total is not finite");
  }

  if (precision === undefined) return String(total);
  return new Intl.NumberFormat("en-US", {
    useGrouping: false,
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  }).format(total);
}

export function run(args) {
  if (args[0] === "help" || args.length === 0) return "tally: numeric command line tools";
  if (args[0] === "count") return String(args.length - 1);
  if (args[0] === "sum") return sum(args.slice(1));
  throw new Error("Unknown command: " + args[0]);
}
if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file:").href) {
  try { process.stdout.write(run(process.argv.slice(2)) + "\n"); }
  catch (error) { process.stderr.write(error.message + "\n"); process.exitCode = 1; }
}
