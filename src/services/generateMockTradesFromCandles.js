function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
}

function getPipSize(symbolKey) {
    // Forex (EURUSD/GBPUSD): 0.0001, JPY: 0.01, XAUUSD: 0.1 (yaklaşık)
    const s = (symbolKey || "").toUpperCase();
    if (s.includes("JPY")) return 0.01;
    if (s.includes("XAU")) return 0.1;
    return 0.0001;
}

export function generateMockTradesFromCandles({
    candles,
    symbolKey,
    n = 2,
}) {
    if (!candles || candles.length < 50) return [];

    const pip = getPipSize(symbolKey);

    // entry/exit indexleri candles içinde garanti olacak şekilde seç
    const entryIdx1 = clamp(Math.floor(candles.length * 0.35), 10, candles.length - 20);
    const exitIdx1 = clamp(entryIdx1 + 18, entryIdx1 + 5, candles.length - 2);

    const entryIdx2 = clamp(Math.floor(candles.length * 0.70), 10, candles.length - 5);

    const e1 = candles[entryIdx1];
    const x1 = candles[exitIdx1];
    const e2 = candles[entryIdx2];

    const t1Entry = e1.close;
    const t1Exit = x1.close;

    // SL/TP: entry’ye göre pip bazlı
    const t1 = {
        id: "t1",
        symbol: symbolKey,
        side: "LONG",
        qty: 0.1,
        entryTime: e1.time,
        entryPrice: t1Entry,
        sl: t1Entry - 15 * pip,
        tp: t1Entry + 30 * pip,
        exitTime: x1.time,
        exitPrice: t1Exit,
        pnl: (t1Exit - t1Entry) * 10000 * 0.1, // dummy pnl (qty includedish)
    };

    const t2Entry = e2.close;

    const t2 = {
        id: "t2",
        symbol: symbolKey,
        side: "SHORT",
        qty: 0.1,
        entryTime: e2.time,
        entryPrice: t2Entry,
        sl: t2Entry + 15 * pip,
        tp: t2Entry - 30 * pip,
        exitTime: null,
        exitPrice: null,
        pnl: null,
    };

    const out = [t1, t2];
    return out.slice(0, n);
}
