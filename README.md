# Tally automation test

This public repository is a disposable test project.
Run `node tally.mjs help` and `node --test`. No installation is needed.

`node tally.mjs count [operands...]` prints the number of operands. Every operand
counts once, regardless of its value or numeric form. With no operands, it prints `0`.

`node tally.mjs sum [--fixed <digits>] [operands...]` adds finite numbers and
prints the total. With no operands, the total is zero. Use `--fixed` with 0–100
fractional digits to round and pad the output; for example,
`node tally.mjs sum --fixed 2 1.235` prints `1.24`.
