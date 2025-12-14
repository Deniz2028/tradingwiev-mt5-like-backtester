import { BW_THEME, DEFAULT_THEME } from "./chartTheme";

export function attachChartContextMenu(container, setSettings) {
    if (!container) return;

    const handler = (e) => {
        e.preventDefault();

        // Simple Prompt-based menu for now as per spec
        // Phase 2.7 md says: "window.prompt"
        // But a real context menu is better? 
        // The spec explicitly uses window.prompt example, but I can make it cleaner if I want?
        // Let's stick to the spec logic to be quick, or use a confirm/alert?
        // Prompt is a bit ugly. But "Right Click -> detailed native-like menu" is complex without a UI library.
        // I will use the prompt approach for MVP 2.7 compliance.

        // Actually, prompt is annoying. I will try to be slightly smarter.
        // Spec: "src/chart/chartContextMenu.js ... const action = window.prompt..."
        // Okay I will follow the spec for the context menu logic.

        const action = window.prompt(
            "Chart Options:\n1: Toggle Crosshair\n2: Black & White Theme\n3: Default Theme"
        );

        if (action === "1") {
            setSettings((s) => ({ ...s, crosshair: !s.crosshair }));
        } else if (action === "2") {
            setSettings((s) => ({
                ...s,
                candleColors: BW_THEME,
                theme: "bw",
            }));
        } else if (action === "3") {
            setSettings((s) => ({
                ...s,
                candleColors: DEFAULT_THEME,
                theme: "default",
            }));
        }
    };

    container.addEventListener("contextmenu", handler);

    return () => {
        container.removeEventListener("contextmenu", handler);
    };
}
