# Tally usage

Run these commands from the repository root with Node.js. No installation is needed.

## Help

```sh
node tally.mjs help
```

Output:

```text
tally: numeric command line tools
```

Running `node tally.mjs` without a command prints the same message.

## Count operands

`count` prints the number of arguments after the command. Each argument counts once, regardless of its value; Tally does not parse or add numbers.

```sh
node tally.mjs count 2 -3 0 1.5 word
```

Output:

```text
5
```

With no operands:

```sh
node tally.mjs count
```

Output:

```text
0
```
