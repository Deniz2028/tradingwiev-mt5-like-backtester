import Panel from "../ui/Panel";
import CandlesChart from "./CandlesChart";

export default function ChartStage({ symbolLabel, tf, candles, playback, selectedTradeId, follow, onUserPan, onReFollow, settings, setSettings }) {
    return (
        <Panel title={`${symbolLabel} · ${tf}`} style={{ height: "100%" }}>
            <div style={{ height: "100%", minHeight: 0 }}>
                {candles?.length ? (
                    <CandlesChart
                        candles={candles}
                        activeIndex={playback.index}
                        trades={playback.trades}
                        selectedTradeId={selectedTradeId}
                        follow={follow}
                        onUserPan={onUserPan}
                        onReFollow={onReFollow}
                        settings={settings}
                        setSettings={setSettings}
                    />
                ) : (
                    <div
                        style={{
                            height: "100%",
                            borderRadius: 12,
                            border: "1px solid rgba(15,23,42,0.12)",
                            background:
                                "linear-gradient(to bottom, rgba(255,255,255,0.9), rgba(255,255,255,0.65))",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "rgba(15,23,42,0.45)",
                            fontWeight: 700
                        }}
                    >
                        No data yet — click a symbol or Run (Phase 2)
                    </div>
                )}
            </div>
        </Panel>
    );
}
