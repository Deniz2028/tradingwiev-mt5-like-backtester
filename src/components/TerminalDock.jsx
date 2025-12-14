import Panel from "../ui/Panel";
import { tokens } from "../ui/tokens";

function fmtTime(ts) {
    if (!ts) return "-";
    return new Date(ts * 1000).toLocaleString(undefined, {
        month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit"
    });
}

export default function TerminalDock({ trades = [], onRowClick, selectedTradeId }) {
    const fmtPrice = (p) => p ? parseFloat(p).toFixed(5) : "-";

    return (
        <Panel title="Terminal" noPadding style={{ height: "100%", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "0 12px", borderBottom: `1px solid ${tokens.border}`, height: 32, display: "flex", alignItems: "center", fontSize: 11, fontWeight: 600, color: tokens.textSecondary }}>
                <div style={{ width: 60 }}>ID</div>
                <div style={{ width: 120 }}>Time</div>
                <div style={{ width: 140 }}>Symbol</div>
                <div style={{ width: 60 }}>Side</div>
                <div style={{ width: 70 }}>Price</div>
                <div style={{ width: 70 }}>SL</div>
                <div style={{ width: 70 }}>TP</div>
                <div style={{ width: 80 }}>PnL</div>
            </div>
            <div style={{ flex: 1, overflowY: "auto" }}>
                {trades.map(t => (
                    <div
                        key={t.id}
                        onClick={() => onRowClick && onRowClick(t)}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            height: 32,
                            padding: "0 12px",
                            borderBottom: `1px solid ${tokens.border}`,
                            fontSize: 12,
                            cursor: "pointer",
                            background: selectedTradeId === t.id ? "rgba(59,130,246,0.08)" : "white",
                        }}
                        onMouseEnter={e => {
                            if (selectedTradeId !== t.id) e.currentTarget.style.background = "#f8fafc";
                        }}
                        onMouseLeave={e => {
                            if (selectedTradeId !== t.id) e.currentTarget.style.background = "white";
                        }}
                    >
                        <div style={{ width: 60, opacity: 0.7 }}>#{t.id}</div>
                        <div style={{ width: 120 }}>{fmtTime(t.entryTime)}</div>
                        <div style={{ width: 140, fontWeight: 600 }}>{t.symbol}</div>
                        <div style={{ width: 60, color: t.side === "LONG" ? "#22c55e" : "#ef4444", fontWeight: 700 }}>{t.side}</div>
                        <div style={{ width: 70 }}>{fmtPrice(t.entryPrice)}</div>
                        <div style={{ width: 70 }}>{fmtPrice(t.sl)}</div>
                        <div style={{ width: 70 }}>{fmtPrice(t.tp)}</div>
                        <div style={{ width: 80, fontWeight: 700, color: (t.pnl || 0) >= 0 ? "#22c55e" : "#ef4444" }}>
                            {t.pnl ? t.pnl.toFixed(2) : "-"}
                        </div>
                    </div>
                ))}
                {trades.length === 0 && (
                    <div style={{ padding: 20, textAlign: "center", opacity: 0.5, fontSize: 13 }}>
                        No trades yet
                    </div>
                )}
            </div>
        </Panel>
    );
}
