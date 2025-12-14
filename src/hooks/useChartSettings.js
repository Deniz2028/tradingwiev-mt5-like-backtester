import { useState } from "react";

export function useChartSettings() {
    const [settings, setSettings] = useState({
        crosshair: true,
        candleColors: {
            up: "#22c55e",
            down: "#ef4444",
            wickUp: "rgba(34,197,94,0.8)",
            wickDown: "rgba(239,68,68,0.8)",
            borderUp: "#22c55e",
            borderDown: "#ef4444",
        },
        theme: "default", // default | bw | custom
    });

    return { settings, setSettings };
}
