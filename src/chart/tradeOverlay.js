/**
 * Builds markers for the chart based on trades and current playback time.
 * @param {Array} trades 
 * @param {number} playbackTime Unix timestamp of the current active candle
 */
export function buildTradeMarkers(trades, playbackTime) {
    if (!playbackTime) return [];

    const markers = [];

    for (const t of trades) {
        // Entry marker (entryTime geldiğinde görünür)
        if (t.entryTime <= playbackTime) {
            markers.push({
                time: t.entryTime,
                position: t.side === "LONG" ? "belowBar" : "aboveBar",
                shape: t.side === "LONG" ? "arrowUp" : "arrowDown",
                color: t.side === "LONG" ? "#22c55e" : "#ef4444",
                text: `Entry ${t.side}`,
            });
        }

        // Exit marker (exitTime varsa ve playbackTime geçtiyse)
        if (t.exitTime && t.exitTime <= playbackTime) {
            markers.push({
                time: t.exitTime,
                position: t.side === "LONG" ? "aboveBar" : "belowBar",
                shape: "circle",
                color: "#eab308", // Yellowish for exit
                text: "Exit",
            });
        }
    }

    return markers;
}

/**
 * Finds the currently active (open) trade based on playback time.
 * @param {Array} trades 
 * @param {number} playbackTime 
 */
export function getActiveTrade(trades, playbackTime) {
    if (!playbackTime) return null;

    // exitTime null veya playbackTime exitTime’dan küçükse aktif
    return trades.find((t) => {
        const isEntered = t.entryTime <= playbackTime;
        const isNotExited = !t.exitTime || playbackTime < t.exitTime;
        return isEntered && isNotExited;
    }) || null;
}

export function buildTradeLines(trades) {
    return trades
        .filter(t => t.exitTime && t.exitPrice)
        .map(t => ({
            id: t.id,
            color: (t.exitPrice - t.entryPrice) * (t.side === "LONG" ? 1 : -1) >= 0
                ? "rgba(74, 222, 128, 0.9)"
                : "rgba(239,68,68,0.9)",
            data: [
                { time: t.entryTime, value: t.entryPrice },
                { time: t.exitTime, value: t.exitPrice }
            ]
        }));
}
