# Tally automation test

This public repository is a disposable test project.
Run `node tally.mjs help` and `node --test`. No installation is needed.

`node tally.mjs count [operands...]` prints the number of operands. Every operand
counts once, regardless of its value or numeric form. With no operands, it prints `0`.
- `node tally.mjs product [operands...]` multiplies finite numeric operands and prints `1` when none are given.
