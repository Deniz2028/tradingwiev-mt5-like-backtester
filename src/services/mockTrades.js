// Timestamps will likely need adjustment to match live data
// For now using recent timestamps relative to "now" to increase chance of overlap if displaying recent data

const NOW = Math.floor(Date.now() / 1000);
const ONE_HOUR = 3600;

export const mockTrades = [
    {
        id: "t1",
        symbol: "EURUSD",
        side: "LONG",
        qty: 0.1,
        // 2 days ago
        entryTime: NOW - (48 * ONE_HOUR),
        entryPrice: 1.0500, // Adjusted to current typical EURUSD range
        sl: 1.0450,
        tp: 1.0600,
        // 1 day ago
        exitTime: NOW - (24 * ONE_HOUR),
        exitPrice: 1.0580,
        pnl: 80
    },
    {
        id: "t2",
        symbol: "EURUSD",
        side: "SHORT",
        qty: 0.2,
        // 12 hours ago
        entryTime: NOW - (12 * ONE_HOUR),
        entryPrice: 1.0550,
        sl: 1.0600,
        tp: 1.0450,
        exitTime: null, // Still open
        exitPrice: null,
    }
];
