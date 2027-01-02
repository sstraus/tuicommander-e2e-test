# Tally usage

Run these commands from the repository root.

## `help`

Prints a short description of Tally.

```sh
node tally.mjs help
```

Output:

```text
tally: numeric command line tools
```

## `count`

Counts arguments without interpreting their values.

```sh
node tally.mjs count apple 12 pear
```

Output:

```text
3
```

## `sum`

Adds numeric arguments.

```sh
node tally.mjs sum 2 -3 8
```

Output:

```text
7
```
