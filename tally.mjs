function formatFixed(total, precision) {
  if (Math.abs(total) < 1e21) return total.toFixed(precision);

  // toFixed uses exponential notation at this magnitude, so expand the integer first.
  const [coefficient, exponent] = Math.abs(total).toString().split("e");
  const integer = coefficient.replace(".", "").padEnd(Number(exponent) + 1, "0");
  return (total < 0 ? "-" : "") + integer + (precision ? "." + "0".repeat(precision) : "");
}

function sum(operands) {
  let precision;
  if (operands[0] === "--fixed") {
    const value = operands[1];
    if (value === undefined || !/^\d+$/.test(value) || Number(value) > 100) {
      throw new Error("--fixed precision must be an integer from 0 to 100");
    }
    precision = Number(value);
    operands = operands.slice(2);
  }

  let total = 0;
  for (const operand of operands) {
    const value = Number(operand);
    if (!operand.trim() || !Number.isFinite(value)) {
      throw new Error(`Invalid operand ${JSON.stringify(operand)}: expected a finite number`);
    }
    total += value;
  }
  if (!Number.isFinite(total)) throw new Error("Sum total is not finite");
  return precision === undefined ? String(total) : formatFixed(total, precision);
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
