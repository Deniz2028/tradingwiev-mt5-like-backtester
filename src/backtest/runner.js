import { buildRisk } from "./risk";
import { evaluateExitOnBar } from "./execution";
import { findNearestIndexByTime } from "./time";

export function runBacktest({ candles, symbol, strategy, params }) {
    const signals = strategy.generateSignals(candles, params);
    const signalIdx = new Map(
        signals.map(s => [findNearestIndexByTime(candles, s.time), s])
    );

    const trades = [];
    let open = null;

    for (let i = 0; i < candles.length; i++) {
        const bar = candles[i];

        // 1) SL / TP
        if (open) {
            const exit = evaluateExitOnBar(open, bar, params);
            if (exit) {
                open.exitTime = bar.time;
                open.exitPrice = exit.price;
                // PnL Calculation (Standard Lot = 100,000 units)
                const qty = 100000;
                const diff = open.side === "LONG"
                    ? open.exitPrice - open.entryPrice
                    : open.entryPrice - open.exitPrice;

                open.pnl = diff * qty;
                open.qty = qty;

                trades.push(open);
                open = null;
            }
        }

        // 2) Opposite exit
        const sig = signalIdx.get(i);
        if (open && sig && sig.side !== open.side && params.exitOnOpposite) {
            open.exitTime = bar.time;
            open.exitPrice = bar.close;

            const qty = 100000;
            const diff = open.side === "LONG"
                ? open.exitPrice - open.entryPrice
                : open.entryPrice - open.exitPrice;

            open.pnl = diff * qty;
            open.qty = qty;

            trades.push(open);
            open = null;
        }

        // 3) Entry
        if (!open && sig) {
            const entry = bar.close;
            const { sl, tp } = buildRisk(sig.side, entry, params);
            open = {
                id: `t${trades.length + 1}`,
                symbol,
                side: sig.side,
                entryTime: bar.time,
                entryPrice: entry,
                sl,
                tp
            };
        }
    }
    return trades;
}
