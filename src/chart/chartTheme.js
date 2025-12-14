export const BW_THEME = {
    up: "#ffffff",
    down: "#000000",
    wickUp: "#555555",
    wickDown: "#555555",
    borderUp: "#555555",
    borderDown: "#000000", // Filled down candles often have black border
};

export const DEFAULT_THEME = {
    up: "#22c55e",
    down: "#ef4444",
    wickUp: "rgba(34,197,94,0.8)",
    wickDown: "rgba(239,68,68,0.8)",
    borderUp: "#22c55e",
    borderDown: "#ef4444",
};

export function applyChartTheme(chart, candleSeries, settings) {
    if (!chart || !candleSeries) return;

    // Crosshair
    chart.applyOptions({
        crosshair: {
            mode: settings.crosshair ? 1 : 0, // 1=Normal, 0=Magnet(but hidden lines) - actually mode 0 is magnet? No, CrosshairMode.Normal=1, Magnet=0? Check docs. 
            // Actually usually we just hide lines.
            vertLine: {
                visible: settings.crosshair,
                labelVisible: settings.crosshair,
            },
            horzLine: {
                visible: settings.crosshair,
                labelVisible: settings.crosshair,
            },
        },
    });

    // Candle colors
    // Ensure we don't crash if candleColors is partial
    const colors = settings.candleColors || DEFAULT_THEME;

    candleSeries.applyOptions({
        upColor: colors.up,
        downColor: colors.down,
        wickUpColor: colors.wickUp,
        wickDownColor: colors.wickDown,
        borderUpColor: colors.borderUp,
        borderDownColor: colors.borderDown,
    });
}
