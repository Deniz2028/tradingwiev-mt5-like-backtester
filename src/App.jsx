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
                            leftOpen ? "320px" : "0px",
                            "1fr",
                            rightOpen ? "280px" : "0px"
                        ].join(" "),
                        gap: 12,
                        // Fix: Only animate columns to prevent layout thrashing on resize
                        transition: "grid-template-columns 300ms ease",
                    }}
                >
                    <div style={{ minHeight: 0, overflow: "hidden" }}>
                        <div style={{ width: 320, height: "100%" }}>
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
                    </div>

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
                        <div style={{ height: 200 }}>
                            <TerminalDock
                                trades={trades}
                                selectedTradeId={selectedTradeId}
                                onRowClick={(t) => {
                                    setSelectedTradeId(t.id);
                                    // Robust jump using nearest candle
                                    const idx = findNearestCandleIndex(candles, t.entryTime);
                                    playback.setIndex(idx);
                                    playback.pause();
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ minHeight: 0, overflow: "hidden" }}>
                        <div style={{ width: 280, height: "100%" }}>
                            <RightWatchlist
                                items={WATCHLIST}
                                active={activeSymbol}
                                setActive={setActiveSymbol}
                            />
                        </div>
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
