const MIN_NORMAL = 2 ** -1022;

function recoverProduct(values) {
  const binary64 = new DataView(new ArrayBuffer(8));
  let significand = 1n;
  let exponent = 0;
  let negative = false;

  // Multiply the exact integer significands of the parsed numbers, not rounded
  // floating-point significands, so the final conversion rounds only once.
  for (const value of values) {
    negative = negative !== (value < 0);
    binary64.setFloat64(0, Math.abs(value));
    const bits = binary64.getBigUint64(0);
    const biasedExponent = Number(bits >> 52n);
    const fraction = bits & ((1n << 52n) - 1n);
    significand *= biasedExponent === 0 ? fraction : (1n << 52n) | fraction;
    exponent += Math.max(1, biasedExponent) - 1075;
  }

  // Round to 53 bits for normal results, or to units of MIN_VALUE for
  // subnormal results. Both use round-to-nearest, ties-to-even.
  const bitLength = significand.toString(2).length;
  const shift = Math.max(0, bitLength - 53, -1074 - exponent);
  if (shift > bitLength) return 0;
  if (shift > 0) {
    const divisor = 1n << BigInt(shift);
    const remainder = significand % divisor;
    significand /= divisor;
    if (remainder * 2n > divisor || (remainder * 2n === divisor && significand % 2n !== 0n)) {
      significand++;
    }
  }

  const magnitude = Number(significand) * 2 ** (exponent + shift);
  return negative ? -magnitude : magnitude;
}

export function run(args) {
  if (args[0] === "help" || args.length === 0) return "tally: numeric command line tools";
  if (args[0] === "count") return String(args.length - 1);
  if (args[0] === "product") {
    let product = 1;
    let needsRecovery = false;
    let hasZero = false;
    const values = [];
    for (const operand of args.slice(1)) {
      const value = Number(operand);
      if (operand.trim() === "" || !Number.isFinite(value)) {
        throw new Error("Invalid product operand: " + JSON.stringify(operand));
      }
      if (value === 0) {
        hasZero = true;
        continue;
      }

      values.push(value);
      if (!Number.isFinite(product) || Math.abs(product) < MIN_NORMAL) needsRecovery = true;
      product *= value;
    }
    if (hasZero) return "0";
    if (needsRecovery || !Number.isFinite(product) || Math.abs(product) < MIN_NORMAL) {
      return String(recoverProduct(values));
    }
    return String(product);
  }
  throw new Error("Unknown command: " + args[0]);
}
if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file:").href) {
  try { process.stdout.write(run(process.argv.slice(2)) + "\n"); }
  catch (error) { process.stderr.write(error.message + "\n"); process.exitCode = 1; }
}
