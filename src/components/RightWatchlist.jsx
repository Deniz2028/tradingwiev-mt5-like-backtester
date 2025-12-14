import Panel from "../ui/Panel";

export default function RightWatchlist({ items = [], active, setActive }) {
    return (
        <Panel title="Watchlist & Symbols" style={{ height: "100%" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {items.map(it => {
                    const isActive = it.label === active.label;
                    return (
                        <button
                            key={it.label}
                            onClick={() => setActive(it)}
                            style={{
                                textAlign: "left",
                                padding: 12,
                                borderRadius: 14,
                                border: isActive
                                    ? "1px solid rgba(37,99,235,0.45)"
                                    : "1px solid rgba(15,23,42,0.10)",
                                background: isActive ? "rgba(37,99,235,0.08)" : "rgba(255,255,255,0.70)",
                                cursor: "pointer",
                                boxShadow: isActive
                                    ? "0 12px 24px rgba(37,99,235,0.12)"
                                    : "0 10px 20px rgba(15,23,42,0.06)",
                                transition: "transform .10s ease, box-shadow .15s ease, border .15s ease"
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive) e.currentTarget.style.transform = "translateY(-1px)";
                            }}
                            onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0px)")}
                        >
                            <div style={{ fontWeight: 800 }}>{it.label}</div>
                            <div style={{ fontSize: 12, opacity: 0.6 }}>{it.api}</div>
                        </button>
                    );
                })}
            </div>
        </Panel>
    );
}
