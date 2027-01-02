# Tally automation test

This public repository is a disposable test project.
Run `node tally.mjs help` and `node --test`. No installation is needed.

`node tally.mjs count [operands...]` prints the number of operands. Every operand
counts once, regardless of its value or numeric form. With no operands, it prints `0`.

`node tally.mjs sum [operands...]` adds space-separated numbers, including signed
values (for example, `node tally.mjs sum -2.5 +4` prints `1.5`). With no operands,
it prints `0`. Invalid or non-finite operands and non-finite totals produce an
error on stderr and no result.
