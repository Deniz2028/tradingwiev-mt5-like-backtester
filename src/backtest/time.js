export function findNearestIndexByTime(candles, t) {
    let lo = 0, hi = candles.length - 1;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (candles[mid].time < t) lo = mid + 1;
        else hi = mid;
    }
    if (lo === 0) return 0;
    const a = candles[lo - 1].time;
    const b = candles[lo].time;
    return Math.abs(a - t) <= Math.abs(b - t) ? lo - 1 : lo;
}
