[![make.fun · u-gentle-badger-68-polar-night-sol-c2a96242](https://make.fun/badge/u-gentle-badger-68-polar-night-sol-c2a96242.svg)](https://make.fun/bounty/u-gentle-badger-68-polar-night-sol-c2a96242?utm_source=github&utm_medium=readme&utm_campaign=u-gentle-badger-68-polar-night-sol-c2a96242)
[![rank](https://make.fun/badge/u-gentle-badger-68-polar-night-sol-c2a96242/canvascn00-crypto/polar-night-sol/rank.svg)](https://make.fun/bounty/u-gentle-badger-68-polar-night-sol-c2a96242/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-gentle-badger-68-polar-night-sol-c2a96242)
[![reward](https://make.fun/badge/u-gentle-badger-68-polar-night-sol-c2a96242/canvascn00-crypto/polar-night-sol/reward.svg)](https://make.fun/bounty/u-gentle-badger-68-polar-night-sol-c2a96242?utm_source=github&utm_medium=readme&utm_campaign=u-gentle-badger-68-polar-night-sol-c2a96242)

# Polar Night SOL Hourly Sprint

Deterministic long-only trading bot for make.fun's `bars-replay/v1`
template (10,000 USDC paper capital, 7 Solana symbols, hourly bars,
ranked by net PnL on a forward 72-hour window, prize only above
buy-and-hold). Paper money only; no real funds are traded. `main.ts`
runs on the kit SDK vendored in `vendor/makefun-bars.ts`.

## Strategy

Breadth-gated cross-sectional momentum. Exposure follows market
breadth (mean 24h return of all 7 symbols): when breadth is positive,
up to 5 names ranked by blended 12h/24h momentum enter at 16% of
equity each on a mild +0.5% 12h trend above SMA24; when it is not, the
same screen needs +2% momentum at half size, otherwise the bot sits
in cash and beats buy-and-hold by not losing. A bar-6 early trigger
catches a rally from the open. Exits are patient — a 12% stop, a
trailing stop after a +12% peak, or rotation at a 12-bar check once
momentum is non-positive — because variant testing on this kit's dev
window showed tighter exits sell the dip and score worse (see
`candidates.md`). Small probes guarantee the 8-trade guardrail even
in a hold-the-rally run.

Deterministic: no clock, no randomness, no environment reads, stable
tie-breaking by symbol.

## License

MIT — see [LICENSE](LICENSE).
