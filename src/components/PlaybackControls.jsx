import React from "react";
import { Button } from "../ui/Button"; // Check if Button exists, otherwise standard button
import { tokens } from "../ui/tokens";

export default function PlaybackControls({
    isPlaying,
    play,
    pause,
    index,
    total,
    setIndex,
    speed,
    setSpeed,
    stepForward,
    stepBack
}) {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
                onClick={stepBack}
                style={{
                    border: `1px solid ${tokens.border}`,
                    background: "white",
                    borderRadius: 6,
                    width: 32,
                    height: 32,
                    cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center"
                }}
            >
                ⏮
            </button>

            <button
                onClick={isPlaying ? pause : play}
                style={{
                    border: "none",
                    background: tokens.primary,
                    color: "white",
                    borderRadius: "50%",
                    width: 40,
                    height: 40,
                    cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16
                }}
            >
                {isPlaying ? "⏸" : "▶"}
            </button>

            <button
                onClick={stepForward}
                style={{
                    border: `1px solid ${tokens.border}`,
                    background: "white",
                    borderRadius: 6,
                    width: 32,
                    height: 32,
                    cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center"
                }}
            >
                ⏭
            </button>

            <div style={{ width: 1, height: 20, background: tokens.border, margin: "0 4px" }} />

            <span style={{ fontSize: 12, color: tokens.textSecondary, fontWeight: 600 }}>SPEED</span>
            <div style={{ display: "flex", gap: 2, background: "rgba(0,0,0,0.05)", padding: 2, borderRadius: 6 }}>
                {[0.5, 1, 2, 4, 8].map(s => (
                    <button
                        key={s}
                        onClick={() => setSpeed(s)}
                        style={{
                            border: "none",
                            background: speed === s ? tokens.primary : "transparent",
                            color: speed === s ? "white" : tokens.textSecondary,
                            borderRadius: 4,
                            padding: "2px 6px",
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: "pointer",
                            transition: "all 0.1s"
                        }}
                    >
                        {s}x
                    </button>
                ))}
            </div>

            <div style={{ width: 12 }} />

            <input
                type="range"
                min={0}
                max={total || 0}
                value={index}
                onChange={(e) => setIndex(Number(e.target.value))}
                style={{ width: 120, accentColor: tokens.primary, cursor: "pointer" }}
            />
        </div>
    );
}
