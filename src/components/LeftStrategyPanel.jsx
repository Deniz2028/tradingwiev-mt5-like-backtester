import Panel from "../ui/Panel";
import { Button } from "../ui/Button";
import { strategies } from "../strategies/index";

export default function LeftStrategyPanel({
    strategiesList = strategies,
    selectedId,
    onSelect,
    params,
    setParams,
    onRun,
    metrics,
    tradesCount
}) {
    const activeStrategy = strategiesList.find(s => s.id === selectedId) || strategiesList[0];

    return (
        <Panel title="Strategy Tester" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
            <div style={{ flex: 1, padding: 12, overflowY: "auto", display: "flex", flexDirection: "column", gap: 16 }}>

                {/* 1. Select Strategy */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>Strategy</label>
                    <select
                        value={selectedId}
                        onChange={(e) => onSelect(e.target.value)}
                        style={{
                            padding: "6px 8px",
                            borderRadius: 6,
                            border: "1px solid #d1d5db",
                            fontSize: 13,
                            background: "white"
                        }}
                    >
                        {strategiesList.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>
                </div>

                {/* 2. Parameters */}
                {activeStrategy && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginTop: 8 }}>Parameters</div>
                        {Object.entries(params).map(([key, rawValue]) => {
                            const isTyping = typeof rawValue !== "boolean";
                            return (
                                <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                    <label style={{ fontSize: 12, color: "#4b5563" }}>{key}</label>
                                    {typeof rawValue === "boolean" ? (
                                        <input
                                            type="checkbox"
                                            checked={rawValue}
                                            onChange={(e) => setParams({ ...params, [key]: e.target.checked })}
                                        />
                                    ) : (
                                        <input
                                            type="number"
                                            value={rawValue}
                                            onChange={(e) => setParams({ ...params, [key]: parseFloat(e.target.value) })}
                                            style={{ width: 80, padding: 4, borderRadius: 4, border: "1px solid #e5e7eb", fontSize: 12 }}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                <div style={{ height: 1, background: "#f3f4f6" }}></div>

                {/* 3. Run Button */}
                <Button onClick={onRun} variant="primary" style={{ width: "100%", justifyContent: "center" }}>
                    ▶ Run Backtest
                </Button>

                {/* 4. Results */}
                {metrics && (
                    <div style={{ background: "#f9fafb", borderRadius: 8, padding: 12, border: "1px solid #e5e7eb", display: "flex", flexDirection: "column", gap: 8 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#111827" }}>Results</div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                            <Metric label="Net Profit" value={metrics.totalPnL?.toFixed(2) ?? "0.00"} />
                            <Metric label="Trades" value={metrics.trades} />
                            <Metric label="Win Rate" value={(metrics.winrate * 100).toFixed(1) + "%"} />
                            <Metric label="Profit Factor" value={metrics.profitFactor?.toFixed(2) ?? "-"} />
                        </div>
                    </div>
                )}
            </div>
        </Panel>
    );
}

function Metric({ label, value }) {
    return (
        <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 10, color: "#6b7280" }}>{label}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{value}</span>
        </div>
    );
}

