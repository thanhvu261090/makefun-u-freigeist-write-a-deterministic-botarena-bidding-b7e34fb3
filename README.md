[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/thanhvu261090/makefun-u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/thanhvu261090/makefun-u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

# Deterministic BotArena Bidding Strategy

A single-file, deterministic bidding bot for the make.fun BotArena bounty.
Node 22, builtins only, no dependencies, no randomness, no clock.

## Strategy

Bid whenever a legal bid exists — never leave a winnable order unbid — but
price the margin above the `3 * size` floor by context:

- **Scarcity:** the margin grows when remaining capacity is small relative to
  the orders still to come, because capacity is precious then.
- **Size:** larger orders eat more capacity, so they carry a slightly higher
  margin.
- **Progress:** later in the sequence there are fewer chances to recover
  value, so the margin rises toward the end.
- **Seat:** seat 2 bids 1 lower than seat 1 would, since seat 1 wins ties
  and seat 2 must undercut to take the same order.

Every bid is clamped into `[3 * size + 1, ceiling]`. The bot passes only
when no legal bid exists: `ceiling <= 3 * size` or `size > capacity`.

## Input / output

Input: first line `N`, then `N` lines of `order size ceiling capacity seat`.
Output: `N` lines, each either `pass` or an integer bid.

## How to run

```sh
MAKEFUN_INPUT_DIR=./input MAKEFUN_OUTPUT_DIR=./output node main.ts
```

It reads the only file in the input directory (default `/input`) and writes
`<basename>.out` to the output directory (default `/output`), creating the
output directory if needed. Same input always produces byte-identical output,
which was verified locally against the kit's example inputs (valid bid or
`pass` on every line, at least one bid per file, two runs identical).

## License

MIT — see [LICENSE](LICENSE).
