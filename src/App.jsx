import { useEffect, useState, useMemo } from "react";
import TopBar from "./components/TopBar";
import LeftStrategyPanel from "./components/LeftStrategyPanel";
import RightWatchlist from "./components/RightWatchlist";
import ChartStage from "./components/ChartStage";
import TerminalDock from "./components/TerminalDock";
import PeekHandle from "./components/PeekHandle";
import { fetchFxCandlesTwelve, toTwelveInterval } from "./services/marketData";
import { tokens } from "./ui/tokens";
import { usePlaybackEngine } from "./playback/usePlaybackEngine";
import { findNearestCandleIndex } from "./utils/timeIndex";
// Phase 3 Imports
import { strategies, getStrategyById } from "./strategies/index";
import { runBacktest } from "./backtest/runner";
import { computeMetrics } from "./backtest/metrics";
import { saveRun } from "./storage/runs";
import { useChartSettings } from "./hooks/useChartSettings";
import ChartSettingsPanel from "./components/ChartSettingsPanel";
import Resizer from "./ui/Resizer";

const TF_TO_RES = { M5: "5", M15: "15", H1: "60", D1: "D" };

const WATCHLIST = [
    { label: "EURUSD", api: "OANDA:EUR_USD" },
    { label: "GBPUSD", api: "OANDA:GBP_USD" },
    { label: "USDJPY", api: "OANDA:USD_JPY" },
    { label: "XAUUSD", api: "OANDA:XAU_USD" }
];

const now = () => Math.floor(Date.now() / 1000);

export default function App() {
    const [leftOpen, setLeftOpen] = useState(true);
    const [rightOpen, setRightOpen] = useState(true);

    // Active Symbol State
    const [activeSymbol, setActiveSymbol] = useState({
        label: "EURUSD",
        api: "OANDA:EUR_USD"
    });

    const [tf, setTf] = useState("M15");

    const [candles, setCandles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");

    // Chart Customization
    const { settings, setSettings } = useChartSettings();
    const [settingsOpen, setSettingsOpen] = useState(false);

    // Chart Follow Mode
    const [follow, setFollow] = useState(true);

    const [selectedTradeId, setSelectedTradeId] = useState(null);

    // Phase 3: Strategy Engine
    const [activeStrategyId, setActiveStrategyId] = useState(strategies[0].id);
    const [strategyParams, setStrategyParams] = useState(strategies[0].defaults);
    const [trades, setTrades] = useState([]);
    const [metrics, setMetrics] = useState(null);

    // Update params when strategy changes
    useEffect(() => {
        const s = getStrategyById(activeStrategyId);
        if (s) {
            setStrategyParams(s.defaults);
        }
    }, [activeStrategyId]);

    const playback = usePlaybackEngine(candles);

    // Run Backtest Handler
    const handleRunBacktest = () => {
        if (!candles.length) return;

        const strategy = getStrategyById(activeStrategyId);
        const resultTrades = runBacktest({
            candles,
            symbol: activeSymbol.label,
            strategy,
            params: strategyParams
        });

        const stats = computeMetrics(resultTrades);

        setTrades(resultTrades);
        setMetrics(stats);

        // Save run (local storage)
        saveRun({
            symbol: activeSymbol.label,
            timeframe: tf,
            strategyId: activeStrategyId,
            params: strategyParams,
            trades: resultTrades,
            metrics: stats
        });

        // Reset playback to start
        playback.setIndex(0);
        setFollow(true);
    };

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                setLoading(true);
                setErr("");

                const symbolMap = {
                    "OANDA:EUR_USD": "EUR/USD",
                    "OANDA:GBP_USD": "GBP/USD",
                    "OANDA:USD_JPY": "USD/JPY",
                    "OANDA:XAU_USD": "XAU/USD"
                };

                const data = await fetchFxCandlesTwelve({
                    symbol: symbolMap[activeSymbol.api] || "EUR/USD",
                    interval: toTwelveInterval(tf),
                    outputsize: 1000
                });

                if (cancelled) return;

                setCandles(data);
                // Auto-jump to end on load
                playback.reset();
                if (data.length > 0) {
                    playback.setIndex(data.length - 1);
                }

                setLoading(false);
            } catch (e) {
                if (cancelled) return;
                setErr(e.message);
                setCandles([]);
                setLoading(false);
            }
        }

        load();
        return () => {
            cancelled = true;
        };
    }, [activeSymbol, tf]);


    // Panel Sizing
    const [leftWidth, setLeftWidth] = useState(320);
    const [rightWidth, setRightWidth] = useState(280);
    const [terminalHeight, setTerminalHeight] = useState(250);

    return (
        <div style={{ height: "100vh", background: tokens.appBg, padding: 12, position: "relative" }}>

            <div style={{ height: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
                <TopBar
                    symbolLabel={activeSymbol.label}
                    tf={tf}
                    setTf={setTf}
                    loading={loading}
                    err={err}
                    playback={playback}
                    toggleLeft={() => setLeftOpen(v => !v)}
                    toggleRight={() => setRightOpen(v => !v)}
                    candles={candles}
                    follow={follow}
                    setFollow={setFollow}
                    toggleSettings={() => setSettingsOpen(v => !v)}
                />

                <div
                    style={{
                        flex: 1,
                        minHeight: 0,
                        minWidth: 0,
                        display: "grid",
                        gridTemplateColumns: [
                            leftOpen ? `${leftWidth}px` : "0px",
                            "1fr",
                            rightOpen ? `${rightWidth}px` : "0px"
                        ].join(" "),
                        gap: 12,
                        transition: "grid-template-columns 300ms ease",
                    }}
                >
                    {/* Left Panel */}
                    <div style={{ minHeight: 0, overflow: "visible", position: "relative" }}>
                        <div style={{ width: leftWidth, height: "100%", overflow: "hidden" }}>
                            <LeftStrategyPanel
                                strategiesList={strategies}
                                selectedId={activeStrategyId}
                                onSelect={setActiveStrategyId}
                                params={strategyParams}
                                setParams={setStrategyParams}
                                onRun={handleRunBacktest}
                                metrics={metrics}
                            />
                        </div>
                        {leftOpen && (
                            <Resizer
                                direction="horizontal"
                                onResize={(dx) => setLeftWidth(w => Math.max(200, Math.min(600, w + dx)))}
                                style={{ right: -6 }}
                            />
                        )}
                    </div>

                    {/* Center: Chart + Terminal */}
                    <div style={{ display: "flex", flexDirection: "column", minHeight: 0, minWidth: 0, gap: 12 }}>
                        <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
                            <ChartStage
                                symbolLabel={activeSymbol.label}
                                tf={tf}
                                candles={candles}
                                playback={{ ...playback, trades }}
                                selectedTradeId={selectedTradeId}
                                follow={follow}
                                onUserPan={() => setFollow(false)}
                                onReFollow={() => setFollow(true)}
                                settings={settings}
                                setSettings={setSettings}
                            />
                            {settingsOpen && (
                                <div style={{ position: "absolute", top: 12, right: 60, zIndex: 50 }}>
                                    <ChartSettingsPanel settings={settings} setSettings={setSettings} onClose={() => setSettingsOpen(false)} />
                                </div>
                            )}
                        </div>

                        {/* Terminal */}
                        <div style={{ height: terminalHeight, position: "relative" }}>
                            <Resizer
                                direction="vertical"
                                onResize={(dy) => setTerminalHeight(h => Math.max(100, Math.min(600, h - dy)))}
                                style={{ top: -6 }}
                            />
                            <TerminalDock
                                trades={trades}
                                selectedTradeId={selectedTradeId}
                                onRowClick={(t) => {
                                    setSelectedTradeId(t.id);
                                    const idx = findNearestCandleIndex(candles, t.entryTime);
                                    playback.setIndex(idx);
                                    playback.pause();
                                }}
                            />
                        </div>
                    </div>

                    {/* Right Panel */}
                    <div style={{ minHeight: 0, overflow: "visible", position: "relative" }}>
                        <div style={{ width: rightWidth, height: "100%", overflow: "hidden" }}>
                            <RightWatchlist
                                items={WATCHLIST}
                                active={activeSymbol}
                                setActive={setActiveSymbol}
                            />
                        </div>
                        {rightOpen && (
                            <Resizer
                                direction="horizontal"
                                onResize={(dx) => setRightWidth(w => Math.max(200, Math.min(600, w - dx)))}
                                style={{ left: -6 }}
                            />
                        )}
                    </div>
                </div>
            </div>

            {!leftOpen && (
                <PeekHandle side="left" label="Open Strategy Panel" onClick={() => setLeftOpen(true)} />
            )}
            {!rightOpen && (
                <PeekHandle side="right" label="Open Watchlist" onClick={() => setRightOpen(true)} />
            )}
        </div>
    );
}
