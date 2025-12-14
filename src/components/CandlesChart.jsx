import { useEffect, useMemo, useRef } from "react";
import { createChart } from "lightweight-charts";
import { buildTradeMarkers, getActiveTrade, buildTradeLines } from "../chart/tradeOverlay";
import { applyChartTheme } from "../chart/chartTheme";
import { attachChartContextMenu } from "../chart/chartContextMenu";

export default function CandlesChart({ candles, activeIndex, trades, selectedTradeId, follow, onUserPan, onReFollow, settings, setSettings }) {
    const hostRef = useRef(null);
    const chartRef = useRef(null);
    const seriesRef = useRef(null);
    const slLineRef = useRef(null);
    const tpLineRef = useRef(null);

    // activeIndex might be 0, or length-1. 
    const playbackTime = useMemo(() => {
        if (!candles || !candles.length) return null;
        const i = Math.max(0, Math.min(candles.length - 1, activeIndex || 0));
        return candles[i]?.time;
    }, [candles, activeIndex]);

    // Trade markers
    const tradeMarkers = useMemo(() => {
        if (!trades || !playbackTime) return [];
        return buildTradeMarkers(trades, playbackTime);
    }, [trades, playbackTime]);

    // Active trade for SL/TP
    const activeTrade = useMemo(() => {
        if (!trades || !playbackTime) return null;
        return getActiveTrade(trades, playbackTime);
    }, [trades, playbackTime]);

    const tradeLineSeriesRef = useRef({});

    // 1. Initial Chart Setup
    useEffect(() => {
        if (!hostRef.current) return;

        const chart = createChart(hostRef.current, {
            width: hostRef.current.clientWidth,
            height: hostRef.current.clientHeight,
            layout: {
                background: { color: "#ffffff" },
                textColor: "#111827",
                fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial",
                fontSize: 12
            },
            rightPriceScale: {
                borderVisible: false,
                scaleMargins: { top: 0.12, bottom: 0.12 }
            },
            timeScale: {
                borderVisible: false,
                timeVisible: true,
                secondsVisible: false,
                rightOffset: 6,
                barSpacing: 2,
                minBarSpacing: 1
            },
            grid: {
                vertLines: { color: "rgba(17,24,39,0.06)" },
                horzLines: { color: "rgba(17,24,39,0.06)" }
            },
            crosshair: {
                // Initial creation default. Theme will override immediately.
                mode: 1
            }
        });

        const series = chart.addCandlestickSeries({
            upColor: "#22c55e",
            downColor: "#ef4444",
            borderUpColor: "#22c55e",
            borderDownColor: "#ef4444",
            wickUpColor: "rgba(34,197,94,0.8)",
            wickDownColor: "rgba(239,68,68,0.8)"
        });

        chartRef.current = chart;
        seriesRef.current = series;

        // Apply theme immediately if available
        if (settings) {
            applyChartTheme(chart, series, settings);
        }

        const ro = new ResizeObserver(() => {
            if (!hostRef.current || !chartRef.current) return;
            chartRef.current.applyOptions({
                width: hostRef.current.clientWidth,
                height: hostRef.current.clientHeight
            });
        });
        ro.observe(hostRef.current);

        return () => {
            ro.disconnect();
            chart.remove();
            chartRef.current = null;
            seriesRef.current = null;
            tradeLineSeriesRef.current = {};
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // 2. Dynamic Theme Updates
    useEffect(() => {
        if (!chartRef.current || !seriesRef.current || !settings) return;
        applyChartTheme(chartRef.current, seriesRef.current, settings);
    }, [settings]);

    // 3. Context Menu
    useEffect(() => {
        if (!hostRef.current || !setSettings) return;
        const cleanup = attachChartContextMenu(hostRef.current, setSettings);
        return cleanup;
    }, [setSettings]);

    // ... (rest of logic: candles, markers, trade lines, follow mode)

    // set data based on playback index
    useEffect(() => {
        if (!seriesRef.current) return;

        if (!candles || candles.length === 0) {
            seriesRef.current.setData([]);
            return;
        }

        const endIndex = Math.min(candles.length, (activeIndex || 0) + 1);
        const slicedData = candles.slice(0, endIndex);
        seriesRef.current.setData(slicedData);
    }, [candles, activeIndex]);

    // update markers
    useEffect(() => {
        if (!seriesRef.current) return;

        const cursorMarker = playbackTime ? [{
            time: playbackTime,
            position: "aboveBar",
            color: "rgba(37,99,235,0.9)",
            shape: "circle",
            text: ""
        }] : [];

        const allMarkers = [...tradeMarkers, ...cursorMarker].sort((a, b) => a.time - b.time);
        seriesRef.current.setMarkers(allMarkers);
    }, [seriesRef, tradeMarkers, playbackTime]);

    // update SL/TP lines
    useEffect(() => {
        if (!seriesRef.current) return;

        if (slLineRef.current) {
            seriesRef.current.removePriceLine(slLineRef.current);
            slLineRef.current = null;
        }
        if (tpLineRef.current) {
            seriesRef.current.removePriceLine(tpLineRef.current);
            tpLineRef.current = null;
        }

        if (activeTrade) {
            if (activeTrade.sl) {
                slLineRef.current = seriesRef.current.createPriceLine({
                    price: activeTrade.sl,
                    color: "#ef4444",
                    lineWidth: 1,
                    lineStyle: 1,
                    axisLabelVisible: true,
                    title: "SL",
                });
            }
            if (activeTrade.tp) {
                tpLineRef.current = seriesRef.current.createPriceLine({
                    price: activeTrade.tp,
                    color: "#22c55e",
                    lineWidth: 1,
                    lineStyle: 1,
                    axisLabelVisible: true,
                    title: "TP",
                });
            }
        }
    }, [activeTrade]);

    // Manage LineSeries for trades
    useEffect(() => {
        const chart = chartRef.current;
        if (!chart) return;

        // Cleanup old lines
        Object.values(tradeLineSeriesRef.current).forEach(s => {
            chart.removeSeries(s);
        });
        tradeLineSeriesRef.current = {};

        if (!playbackTime) return;

        const allClosedLines = buildTradeLines(trades || []);
        const visibleLines = allClosedLines.filter(line => {
            const t = trades.find(tr => tr.id === line.id);
            return t && t.exitTime <= playbackTime;
        });

        visibleLines.forEach(line => {
            const series = chart.addLineSeries({
                color: line.color,
                lineWidth: 2,
                lineStyle: 1, // Dotted
                crosshairMarkerVisible: false,
                lastValueVisible: false,
                priceLineVisible: false
            });
            series.setData(line.data);
            tradeLineSeriesRef.current[line.id] = series;
        });
    }, [trades, playbackTime]);

    // Highlight selected trade
    useEffect(() => {
        Object.entries(tradeLineSeriesRef.current).forEach(([id, series]) => {
            // id is string key, selectedTradeId might be number or string. 
            // Mock trades use string "t1".
            const isSelected = String(id) === String(selectedTradeId);
            series.applyOptions({
                lineWidth: isSelected ? 4 : 2,
            });
        });
    }, [selectedTradeId]);

    // View range logic with Follow Mode
    useEffect(() => {
        if (!seriesRef.current || !candles?.length) return;

        // Only auto-scroll if follow mode is active
        if (!follow) return;

        const i = Math.max(0, Math.min(candles.length - 1, activeIndex || 0));
        if (candles[i]) {
            chartRef.current?.timeScale().setVisibleRange({
                from: candles[Math.max(0, i - 150)].time,
                to: candles[Math.min(candles.length - 1, i + 50)].time
            });
        }
    }, [candles, activeIndex, follow]);

    // Handle user pan/zoom interaction
    useEffect(() => {
        const el = hostRef.current;
        if (!el || !onUserPan) return;

        const handleInteraction = () => {
            if (activeTrade || !follow) return; // Optimization
            onUserPan();
        };

        // Capture pointer down (start of drag) and wheel (zoom/scroll)
        // using capture: true to ensure we catch it before chart consumes it? 
        // light-weight charts consumes it, but event bubbles usually.
        // Actually pointerdown bubbles. 
        el.addEventListener("pointerdown", handleInteraction, { passive: true });
        el.addEventListener("wheel", handleInteraction, { passive: true });

        return () => {
            el.removeEventListener("pointerdown", handleInteraction);
            el.removeEventListener("wheel", handleInteraction);
        };
    }, [follow, onUserPan, activeTrade]);

    return (
        <div style={{ position: "relative", height: "100%", width: "100%" }}>
            <div
                ref={hostRef}
                style={{
                    height: "100%",
                    width: "100%",
                    borderRadius: 12
                }}
            />
        </div>
    );
}
