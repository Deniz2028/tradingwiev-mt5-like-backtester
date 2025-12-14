export function evaluateExitOnBar(trade, bar, params) {
    const slFirst = params.slFirst ?? true;

    if (trade.side === "LONG") {
        const sl = bar.low <= trade.sl;
        const tp = bar.high >= trade.tp;
        if (sl && tp) return slFirst ? { price: trade.sl } : { price: trade.tp };
        if (sl) return { price: trade.sl };
        if (tp) return { price: trade.tp };
    } else {
        const sl = bar.high >= trade.sl;
        const tp = bar.low <= trade.tp;
        if (sl && tp) return slFirst ? { price: trade.sl } : { price: trade.tp };
        if (sl) return { price: trade.sl };
        if (tp) return { price: trade.tp };
    }
    return null;
}
