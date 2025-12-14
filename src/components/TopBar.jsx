import { Button } from "../ui/Button";
import PlaybackControls from "./PlaybackControls";

function fmtTime(unixSec) {
    if (!unixSec) return "-";
    const d = new Date(unixSec * 1000);
    return d.toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
    });
}

export default function TopBar({
    symbolLabel,
    tf,
    setTf,
    toggleLeft,
    toggleRight,
    candles,
    // playback object now contains everything needed
    playback,
    follow,
    setFollow,
    toggleSettings,
    loading,
    err
}) {
    // Current candle for display info
    // playback.index is now guaranteed to be within bounds or handled by helper
    // If we have data, we show safe index
    const c = candles && candles.length && playback.index < candles.length
        ? candles[playback.index]
        : null;

    const currentClose = c ? c.close.toFixed(5) : "—";

    return (
        <div style={{
            height: 56,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "0 12px",
            borderRadius: 16,
            border: "1px solid rgba(15,23,42,0.10)",
            background: "rgba(255,255,255,0.78)",
            boxShadow: "0 10px 30px rgba(15,23,42,0.06)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            userSelect: "none",
            zIndex: 100,
            position: "relative"
        }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 240 }}>
                <Button onClick={toggleLeft}>☰</Button>

                {symbolLabel && (
                    <div style={{ fontWeight: 800, fontSize: 13, marginRight: 8, width: 80, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {symbolLabel} · {tf}
                    </div>
                )}

                {["M5", "M15", "H1", "D1"].map(t => (
                    <Button
                        key={t}
                        onClick={() => setTf(t)}
                        variant={tf === t ? "primary" : "default"}
                        style={{ width: 40, padding: 0 }}
                    >
                        {t}
                    </Button>
                ))}
            </div>

            <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
                <PlaybackControls
                    isPlaying={playback.isPlaying}
                    play={playback.play}
                    pause={playback.pause}
                    index={playback.index}
                    total={candles ? candles.length - 1 : 0}
                    setIndex={playback.setIndex}
                    speed={playback.speed}
                    setSpeed={playback.setSpeed}
                    stepForward={playback.stepForward}
                    stepBack={playback.stepBack}
                />
                <div style={{ width: 1, height: 24, background: "rgba(0,0,0,0.1)", margin: "0 12px" }}></div>

                {!follow && (
                    <Button
                        onClick={() => setFollow(true)}
                        variant="default"
                        style={{ fontSize: 11, padding: "0 12px", height: 28, marginRight: 8, color: "#2563eb", borderColor: "#2563eb" }}
                        title="Jump to latest bar"
                    >
                        ↪ Back to Present
                    </Button>
                )}

                <Button
                    onClick={() => setFollow(!follow)}
                    variant={follow ? "primary" : "default"}
                    style={{ fontSize: 11, padding: "0 12px", height: 28 }}
                    title="Auto-scroll chart to latest bar"
                >
                    {follow ? "Follow On" : "Follow Off"}
                </Button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 320, justifyContent: "flex-end" }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginRight: 12 }}>
                    {loading ? (
                        <span style={{ color: "#94a3b8" }}>Loading...</span>
                    ) : err ? (
                        <span style={{ color: "#ef4444" }}>Error</span>
                    ) : (
                        <span>
                            Last: <span style={{ fontFamily: "monospace" }}>{currentClose}</span>
                        </span>
                    )}
                </div>

                <Button onClick={toggleSettings} variant="default" style={{ width: 32, padding: 0 }} title="Chart Settings">
                    ⚙️
                </Button>

                <Button onClick={toggleRight}>☰</Button>
            </div>
        </div>
    );
}
