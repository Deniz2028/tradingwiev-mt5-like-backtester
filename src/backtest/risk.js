export function buildRisk(side, entry, params) {
    const dist = entry * (params.riskPct ?? 0.001);
    const tpR = params.tpR ?? 2;

    if (side === "LONG") {
        return { sl: entry - dist, tp: entry + dist * tpR };
    }
    return { sl: entry + dist, tp: entry - dist * tpR };
}
