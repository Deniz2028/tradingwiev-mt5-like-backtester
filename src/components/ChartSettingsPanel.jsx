import React from "react";
import Panel from "../ui/Panel";
import { BW_THEME, DEFAULT_THEME } from "../chart/chartTheme";

export default function ChartSettingsPanel({ settings, setSettings, onClose }) {
    if (!settings) return null;

    return (
        <Panel title="Chart Settings" style={{ width: 300, height: "auto", maxHeight: 500 }}>
            <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>

                {/* Crosshair Toggle */}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input
                        type="checkbox"
                        id="chkCrosshair"
                        checked={settings.crosshair}
                        onChange={(e) =>
                            setSettings((s) => ({ ...s, crosshair: e.target.checked }))
                        }
                    />
                    <label htmlFor="chkCrosshair" style={{ fontSize: 13, fontWeight: 500 }}>
                        Show Crosshair
                    </label>
                </div>

                <div style={{ height: 1, background: "rgba(0,0,0,0.1)" }}></div>

                {/* Theme Presets */}
                <div>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, color: "#64748b" }}>
                        THEME PRESETS
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                        <button
                            onClick={() => setSettings(s => ({ ...s, candleColors: DEFAULT_THEME, theme: "default" }))}
                            style={{
                                flex: 1,
                                padding: "6px 8px",
                                borderRadius: 6,
                                border: settings.theme === "default" ? "1px solid #2563eb" : "1px solid #e2e8f0",
                                background: settings.theme === "default" ? "#eff6ff" : "white",
                                fontSize: 12,
                                cursor: "pointer"
                            }}
                        >
                            Default
                        </button>
                        <button
                            onClick={() => setSettings(s => ({ ...s, candleColors: BW_THEME, theme: "bw" }))}
                            style={{
                                flex: 1,
                                padding: "6px 8px",
                                borderRadius: 6,
                                border: settings.theme === "bw" ? "1px solid #2563eb" : "1px solid #e2e8f0",
                                background: settings.theme === "bw" ? "#eff6ff" : "white",
                                fontSize: 12,
                                cursor: "pointer"
                            }}
                        >
                            B&W
                        </button>
                    </div>
                </div>

                {/* Custom Colors */}
                <div>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, color: "#64748b" }}>
                        CUSTOM COLORS
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>

                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            <span style={{ fontSize: 11 }}>Up Candle</span>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <input
                                    type="color"
                                    value={settings.candleColors.up}
                                    onChange={(e) => setSettings(s => ({ ...s, candleColors: { ...s.candleColors, up: e.target.value, borderUp: e.target.value, wickUp: e.target.value }, theme: "custom" }))}
                                    style={{ width: 32, height: 32, padding: 0, border: "none", cursor: "pointer" }}
                                />
                                <span style={{ fontSize: 11, fontFamily: "monospace" }}>{settings.candleColors.up}</span>
                            </div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            <span style={{ fontSize: 11 }}>Down Candle</span>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <input
                                    type="color"
                                    value={settings.candleColors.down}
                                    onChange={(e) => setSettings(s => ({ ...s, candleColors: { ...s.candleColors, down: e.target.value, borderDown: e.target.value, wickDown: e.target.value }, theme: "custom" }))}
                                    style={{ width: 32, height: 32, padding: 0, border: "none", cursor: "pointer" }}
                                />
                                <span style={{ fontSize: 11, fontFamily: "monospace" }}>{settings.candleColors.down}</span>
                            </div>
                        </div>

                    </div>
                </div>

                {onClose && (
                    <button
                        onClick={onClose}
                        style={{
                            marginTop: 8,
                            width: "100%",
                            padding: "8px",
                            borderRadius: 6,
                            border: "1px solid #e2e8f0",
                            background: "white",
                            fontSize: 12,
                            cursor: "pointer",
                            fontWeight: 600
                        }}
                    >
                        Close
                    </button>
                )}

            </div>
        </Panel>
    );
}
