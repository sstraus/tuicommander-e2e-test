# Count regressions

With no operands:

```sh
node tally.mjs count
```

Expected stdout:

```text
0
```

With three operands, including an empty string and a quoted phrase:

```sh
node tally.mjs count 7 '' 'two words'
```

Expected stdout:

```text
3
```

Both commands exit with status `0`, print a trailing newline, and write nothing to stderr.
