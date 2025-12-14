import { SMA } from "../backtest/ohlc";

export const maCrossover = {
    id: "ma_crossover",
    name: "MA Crossover",
    defaults: {
        fast: 20,
        slow: 50,
        riskPct: 0.001,
        tpR: 2,
        exitOnOpposite: true
    },

    generateSignals(candles, params) {
        const fast = SMA(candles, params.fast);
        const slow = SMA(candles, params.slow);
        const signals = [];

        for (let i = 1; i < candles.length; i++) {
            if (!fast[i] || !slow[i]) continue;

            if (fast[i - 1] <= slow[i - 1] && fast[i] > slow[i]) {
                signals.push({ time: candles[i].time, side: "LONG", reason: "MA_UP" });
            }

            if (fast[i - 1] >= slow[i - 1] && fast[i] < slow[i]) {
                signals.push({ time: candles[i].time, side: "SHORT", reason: "MA_DN" });
            }
        }
        return signals;
    }
};
