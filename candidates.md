# Candidates — Polar Night SOL Hourly Sprint

Win rate at scan: top 5 of ~2,817 submissions (~0.18%), $2 pool,
prize only above buy-and-hold (BH) on a forward 72h window (final =
3 whole UTC days from 2026-12-18 00:00 UTC). Blind final: no past
winners' entries are public to copy (entries close before the window
exists) — checked, none available; house baselines in the kit
(momentum/EMA/RSI/ADX/MACD/buy-and-hold) were read. Objective task,
deep work: every parameter was re-measured on THIS kit's dev window
(136 hourly bars, 7 symbols, falling throughout; dev BH grade-local
net -869.34) in a local approximate simulator (1-bar latency,
15 bps/side fees+slippage, next-open fills, flatten at last close)
over 54 cold-start 72-bar scenarios built from the dev data (9 raw
slices offset by 8h, the same 9 geometrically inverted = rising, and
both return-scaled x0.5/x1.5), then the chosen variant was graded
with the kit's grade-local. Simulator PnL is relative only;
grade-local is the platform number. The prior batch's
regime-switching design (top3 x 20%) was one candidate, not a
conclusion — wider-and-smaller won on this data.

| Variant | dev136 sim | scen mean | median | worst | p90 | mean margin vs BH | beat BH | min trades | max DD |
|---|---|---|---|---|---|---|---|---|---|
| A top3 16% | -72 | -6 | -17 | -482 | 131 | +11 | 28/54 | 10 | 7.0% |
| B prior top3 20% | -89 | -6 | -20 | -603 | 162 | +11 | 27/54 | 10 | 8.7% |
| C top3 24% | -107 | -6 | -23 | -725 | 193 | +11 | 27/54 | 10 | 10.3% |
| D top2 16%, risk-on bar +1.5% | -36 | -10 | -5 | -299 | 42 | +7 | 30/54 | 8 | 4.5% |
| E top4 20% | -64 | -16 | -20 | -829 | 112 | +1 | 24/54 | 10 | 11.8% |
| F top3 20%, 8-bar checks | -422 | -51 | -26 | -518 | 109 | -34 | 28/54 | 10 | 6.0% |
| G top3 20%, early +2%, risk bar 0 | -93 | -18 | -13 | -603 | 150 | -1 | 27/54 | 10 | 8.7% |
| H top3 20%, stop 8% + mom-break -2.5% | -95 | -48 | -21 | -670 | 101 | -31 | 26/54 | 10 | 8.6% |
| **I SELECTED top5 16%** | **-51** | **0** | **-11** | **-680** | **203** | **+17** | **26/54** | **10** | **9.5%** |
| I3 top5 18% | -58 | -3 | -10 | -766 | 168 | +15 | 26/54 | 10 | 10.6% |
| I4 top5 14% | -45 | +1 | -10 | -595 | 177 | +18 | 26/54 | 10 | 8.3% |
| M top6 14% | -45 | +5 | -7 | -595 | 165 | +23 | 26/54 | 10 | 8.3% |
| N top7 12% | -40 | +5 | -7 | -510 | 131 | +23 | 26/54 | 10 | 7.2% |

(USDC on 10,000 paper capital. All variants share: breadth regime
switch, blended 12h/24h ranking, SMA24 filter, bar-6 early trigger,
12-bar checks, patient exits, probe insurance — except where noted.)

Pairwise: I vs B (prior design) — spreading the same ~80% max
exposure over 5 names at 16% instead of 3 at 20% improves scenario
mean (-6 -> 0), margin vs BH (+11 -> +17), right tail p90
(162 -> 203, what a top-5-of-2,817 ranking actually pays for) and
dev (-89 -> -51), at a worse worst case (-680 vs -603, still far
inside the 25% drawdown guardrail). I vs M/N — top6/top7 score
slightly better on mean/margin but degenerate into timed
buy-and-hold (nearly the whole universe held), giving up the right
tail (p90 165/131 vs 203) and any differentiation from the BH-like
crowd; rejected for a 0.18% win-rate field where only the tail
matters. I vs I4 — 14% is marginally safer but thinner tail.
F/H confirm the prior batch's lesson on this kit too: frequent
checks and tight/momentum-break exits destroy value. D's pretty dev
number is overfit bait: worst mean, no tail, min trades exactly at
the guardrail.

## Grade-local (this kit, process driver, dev 136 bars)

Net PnL **-58.32 USDC** (return -0.58%), 13 trades, 5 symbols, max
drawdown 1.04%, 0 rejected, guardrails met (trades_ok,
drawdown_ok, compliant), two executions reproduced byte for byte
(action_log_sha256 6deb617c...). Dev buy-and-hold graded the same
way: **-869.34 USDC**, 7 trades, DD 10.92% — the entry beats BH on
dev by ~811 USDC despite the negative absolute number; the dev
window fell throughout and is not the final. Simulator dev (-51)
vs grade-local (-58.32) differ by pool price impact, which the
simulator omits.

## Calibration / expected rank

Per review-calibration.md, simulated quality is discounted hard at
this field size: scenario mean ~0 and beat-BH 26/54 say this is a
sound, guardrail-safe entry, not a likely winner. Expected rank
roughly top 10-40% (~300th-1,100th of ~2,817); paid top-5 needs a
falling/mixed final window where cash discipline plus the top5 tail
both land — low-single-digit-percent chance. No parameter was tuned
to a single dev slice; selection used mean + margin + tail across
all 54 scenarios to limit dev-window overfitting.

## Simulated scores (DeepSeek review, calibration-discounted)
Selected top5x16% 7.0/10, prior top3x20% 6.5/10, top6/top7 6.5/6.0/10 (mean better, tail thinner), tight-exit 5.0/10. Pairwise selected beats prior (mean, margin, p90) and top6/7 on tail. Expected rank ~300-1100 of ~2817 (paid top5, win rate 0.18%); prize also requires beating buy-and-hold on final window.
