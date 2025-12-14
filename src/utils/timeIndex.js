export function findNearestCandleIndex(candles, targetTime) {
    if (!candles?.length) return 0;

    let bestIndex = 0;
    let bestDist = Infinity;

    for (let i = 0; i < candles.length; i++) {
        const d = Math.abs(candles[i].time - targetTime);
        if (d < bestDist) {
            bestDist = d;
            bestIndex = i;
        }
    }

    return bestIndex;
}
