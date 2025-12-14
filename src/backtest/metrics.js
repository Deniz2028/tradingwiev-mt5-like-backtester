export function computeMetrics(trades) {
    const closed = trades.filter(t => t.exitPrice);
    const pnl = closed.map(t => {
        if (t.pnl !== undefined) return t.pnl;
        // Fallback
        return (t.side === "LONG"
            ? t.exitPrice - t.entryPrice
            : t.entryPrice - t.exitPrice) * (t.qty ?? 100000);
    });

    const wins = pnl.filter(x => x > 0);
    const losses = pnl.filter(x => x <= 0);

    return {
        trades: pnl.length,
        winrate: pnl.length ? wins.length / pnl.length : 0,
        expectancy: pnl.length ? pnl.reduce((a, b) => a + b, 0) / pnl.length : 0,
        profitFactor: losses.length
            ? wins.reduce((a, b) => a + b, 0) / Math.abs(losses.reduce((a, b) => a + b, 0))
            : Infinity
    };
}
