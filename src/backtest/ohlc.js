export function SMA(candles, period) {
    const out = Array(candles.length).fill(null);
    let sum = 0;

    for (let i = 0; i < candles.length; i++) {
        sum += candles[i].close;
        if (i >= period) sum -= candles[i - period].close;
        if (i >= period - 1) out[i] = sum / period;
    }
    return out;
}

export function ATR(candles, period = 14) {
    const tr = Array(candles.length).fill(null);
    const atr = Array(candles.length).fill(null);

    for (let i = 0; i < candles.length; i++) {
        if (i === 0) {
            tr[i] = candles[i].high - candles[i].low;
        } else {
            const prevClose = candles[i - 1].close;
            tr[i] = Math.max(
                candles[i].high - candles[i].low,
                Math.abs(candles[i].high - prevClose),
                Math.abs(candles[i].low - prevClose)
            );
        }
    }

    let sum = 0;
    for (let i = 0; i < candles.length; i++) {
        if (tr[i] == null) continue;
        sum += tr[i];
        if (i >= period) sum -= tr[i - period];
        if (i >= period - 1) atr[i] = sum / period;
    }
    return atr;
}
