function sumAfterOverflow(operands) {
  const view = new DataView(new ArrayBuffer(8));
  let units = 0n;
  for (const arg of operands) {
    // Every finite double is an integer multiple of 2^-1074.
    view.setFloat64(0, Number(arg));
    const bits = view.getBigUint64(0);
    const exponent = (bits >> 52n) & 0x7ffn;
    const fraction = bits & ((1n << 52n) - 1n);
    const magnitude = exponent === 0n
      ? fraction
      : ((1n << 52n) | fraction) << (exponent - 1n);
    units += bits >> 63n ? -magnitude : magnitude;
  }
  // Convert the exact value (2^-1074 = 5^1074 × 10^-1074) with one rounding.
  return Number(`${units * 5n ** 1074n}e-1074`);
}

export function run(args) {
  if (args[0] === "help" || args.length === 0) return "tally: numeric command line tools";
  if (args[0] === "sum") {
    const operands = args.slice(1);
    let total = 0;
    for (const arg of operands) {
      const number = Number(arg);
      if (arg.trim() === "" || !Number.isFinite(number)) {
        throw new Error(`Invalid number: ${JSON.stringify(arg)}`);
      }
      total += number;
    }
    return String(Number.isFinite(total) ? total : sumAfterOverflow(operands));
  }
  throw new Error("Unknown command: " + args[0]);
}
if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file:").href) {
  try { process.stdout.write(run(process.argv.slice(2)) + "\n"); }
  catch (error) { process.stderr.write(error.message + "\n"); process.exitCode = 1; }
}
