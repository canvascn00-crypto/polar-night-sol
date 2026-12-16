// Polar Night SOL Hourly Sprint — breadth-gated cross-sectional momentum.
//
// Final: 72 forward hourly bars (3 UTC days), 7 symbols, long only,
// ranked by net PnL; a prize also requires beating buy-and-hold, plus
// guardrails of >= 8 trades and max drawdown <= 25%. The window's
// direction is unknown, so exposure follows market breadth (mean 24h
// return across the universe):
//   breadth > 0  : hold up to 5 names at 16% of equity each (80% max),
//                  entered on 12h momentum > +0.5% above SMA24;
//   breadth <= 0 : the same screen needs 12h momentum > +2% and half
//                  size, otherwise stay in cash and beat buy-and-hold
//                  by not losing.
// Names are ranked by blended 12h/24h momentum (0.6/0.4). A bar-6
// early trigger (6h > +3%) catches a rally from the open before 12h
// history exists. Rebalance checks every 12 bars.
//
// Parameters were re-measured on this kit's dev window (136 falling
// bars) over 54 cold-start 72-bar scenarios (raw slices, inverted,
// return-scaled x0.5/x1.5) — see candidates.md. Wider-and-smaller
// (top5 x 16%) beat the earlier top3 x 20% design on scenario mean,
// margin vs buy-and-hold, right tail and dev PnL; tighter exits
// (8% stop, momentum-break, 8-bar checks) all scored worse, so exits
// stay patient: 12% stop, trailing stop after a +12% peak (8%
// giveback), or rotation at a check bar when 12h momentum is
// non-positive and the name left the target list.
//
// Guardrail insurance: small probes ($150 flat / $200 top-up from
// bar 36) keep projected trades >= 10 even if the bot holds one rally
// all window, so the 8-trade minimum cannot fail by inaction.
//
// Deterministic: no clock, no randomness, no environment reads,
// stable symbol-name tie-breaking; two executions match byte for byte.
import { runBars, type OrderInput } from './vendor/makefun-bars.ts';

const MAX_NAMES = 5;
const SIZE_BPS = 1600n; // 16% of equity per name, under the 2500 cap
const BAR_RISK_ON = 0.005;
const BAR_RISK_OFF = 0.02;
const STOP_PCT = 12n;
const TRAIL_ARM_PCT = 12n;
const TRAIL_DROP_PCT = 8n;
const CHECK_EVERY = 12;
const EARLY_BAR = 6;
const EARLY_MOM = 0.03;
const TRADE_TARGET = 10;
const SLIP_BPS = 300;

const history = new Map<string, number[]>();
const peak = new Map<string, bigint>();
let fills = 0;
let probe: string | null = null;

const lookback = (h: number[], n: number): number | null =>
  h.length > n ? h[h.length - 1] / h[h.length - 1 - n] - 1 : null;
const mean = (h: number[], n: number): number => {
  const w = h.slice(-n);
  return w.reduce((a, b) => a + b, 0) / w.length;
};

await runBars({
  onBatch(state, batch) {
    fills += batch.fills.filter((f) => f.status === 'filled').length;
    for (const bar of batch.bars) {
      const h = history.get(bar.symbol) ?? [];
      h.push(Number(BigInt(bar.c)));
      history.set(bar.symbol, h);
    }
    if (state.warmingUp) return [];
    const seq = state.seq - state.warmupBars;
    const orders: OrderInput[] = [];
    const exiting = new Set<string>();

    // Momentum table + breadth regime.
    const mom12 = new Map<string, number>();
    const score = new Map<string, number>();
    let breadthSum = 0;
    let breadthCount = 0;
    for (const [symbol, h] of history) {
      const m24 = lookback(h, 24);
      if (m24 !== null) { breadthSum += m24; breadthCount += 1; }
      const m12 = lookback(h, 12);
      if (m12 === null) continue;
      mom12.set(symbol, m12);
      score.set(symbol, m24 === null ? m12 : 0.6 * m12 + 0.4 * m24);
    }
    const riskOn = breadthCount > 0 && breadthSum / breadthCount > 0;
    const entryBar = riskOn ? BAR_RISK_ON : BAR_RISK_OFF;
    const ranked = [...score.keys()].sort(
      (a, b) => score.get(b)! - score.get(a)! || (a < b ? -1 : 1),
    );
    const targets = ranked.slice(0, MAX_NAMES).filter((symbol) => {
      const h = history.get(symbol)!;
      return mom12.get(symbol)! > entryBar && h[h.length - 1] > mean(h, 24);
    });
    const isCheck = seq > 0 && seq % CHECK_EVERY === 0;

    // Patient exits first.
    for (const [symbol, position] of state.positions) {
      const value = state.value(symbol, position.qty);
      const seen = peak.get(symbol) ?? value;
      if (value > seen) peak.set(symbol, value);
      const stopHit = value * 100n < position.cost * (100n - STOP_PCT);
      const trailHit =
        seen * 100n > position.cost * (100n + TRAIL_ARM_PCT) &&
        value * 100n < seen * (100n - TRAIL_DROP_PCT);
      const rotateOut =
        isCheck && !targets.includes(symbol) &&
        (symbol === probe || (mom12.get(symbol) ?? 0) <= 0);
      if (stopHit || trailHit || rotateOut) {
        orders.push({ side: 'sell', symbol, qty: position.qty, max_slippage_bps: SLIP_BPS });
        exiting.add(symbol);
        peak.delete(symbol);
        if (symbol === probe) probe = null;
      }
    }

    const held = new Set([...state.positions.keys()].filter((s) => !exiting.has(s)));
    let cashLeft = state.cash;
    const minNotional = BigInt(state.hello.fees.min_notional_quote_units);
    const buy = (symbol: string, notional: bigint): boolean => {
      const room = state.weightRoom(symbol);
      const amount = notional < room ? notional : room;
      if (amount < minNotional || amount > cashLeft || held.has(symbol)) return false;
      orders.push({ side: 'buy', symbol, notional_quote_units: amount, max_slippage_bps: SLIP_BPS });
      cashLeft -= amount;
      held.add(symbol);
      return true;
    };

    if (isCheck) {
      const bps = riskOn ? SIZE_BPS : SIZE_BPS / 2n;
      const slice = (state.equity * bps) / 10000n;
      for (const symbol of targets) {
        if (held.size >= MAX_NAMES) break;
        buy(symbol, slice);
      }
      const projected = fills + state.positions.size + orders.length;
      if (held.size === 0 && fills < TRADE_TARGET && ranked.length > 0) {
        if (buy(ranked[0], 150_000_000n)) probe = ranked[0];
      } else if (seq >= 36 && projected < TRADE_TARGET) {
        const candidate = ranked.find((s) => !held.has(s));
        if (candidate && buy(candidate, 200_000_000n)) probe = candidate;
      }
    } else if (seq === EARLY_BAR) {
      const early = [...history.keys()]
        .filter((symbol) => {
          const h = history.get(symbol)!;
          const m6 = lookback(h, 6);
          return m6 !== null && m6 > EARLY_MOM && h[h.length - 1] > mean(h, 6);
        })
        .sort((a, b) =>
          lookback(history.get(b)!, 6)! - lookback(history.get(a)!, 6)! || (a < b ? -1 : 1));
      const slice = (state.equity * SIZE_BPS) / 10000n;
      for (const symbol of early.slice(0, MAX_NAMES)) buy(symbol, slice);
    }
    return orders.slice(0, state.hello.caps.max_orders_per_bar);
  },
});
