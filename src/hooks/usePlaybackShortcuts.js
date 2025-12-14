import { useEffect } from "react";

export function usePlaybackShortcuts({ setPlayback }) {
    useEffect(() => {
        const onKeyDown = (e) => {
            // input içine yazarken kısayol çalışmasın
            const tag = (e.target?.tagName || "").toLowerCase();
            if (tag === "input" || tag === "textarea" || e.target?.isContentEditable) return;

            if (e.code === "Space") {
                e.preventDefault();
                setPlayback((p) => ({ ...p, isPlaying: !p.isPlaying }));
                return;
            }

            const step = e.shiftKey ? 10 : 1;

            if (e.key === "ArrowRight") {
                e.preventDefault();
                setPlayback((p) => ({
                    ...p,
                    index: Math.min(p.total, p.index + step),
                    isPlaying: false
                }));
            }

            if (e.key === "ArrowLeft") {
                e.preventDefault();
                setPlayback((p) => ({
                    ...p,
                    index: Math.max(0, p.index - step),
                    isPlaying: false
                }));
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [setPlayback]);
}
