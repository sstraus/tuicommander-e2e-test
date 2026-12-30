export function run(args) {
  if (args[0] === "help" || args.length === 0) return "tally: numeric command line tools";
  if (args[0] === "product") {
    const numbers = args.slice(1).map((value) => {
      const number = Number(value);
      if (value.trim() === "" || !Number.isFinite(number)) {
        throw new Error("product: expected finite numbers");
      }
      return number;
    });
    return String(numbers.reduce((product, number) => product * number, 1));
  }
  throw new Error("Unknown command: " + args[0]);
}
if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file:").href) {
  try { process.stdout.write(run(process.argv.slice(2)) + "\n"); }
  catch (error) { process.stderr.write(error.message + "\n"); process.exitCode = 1; }
}
