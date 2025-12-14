import { useEffect, useRef, useState } from "react";

export function usePlaybackEngine(data) {
    const [index, setIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(1);

    const timerRef = useRef(null);

    useEffect(() => {
        if (!isPlaying) return;

        const intervalMs = Math.max(50, Math.floor(500 / speed));

        timerRef.current = setInterval(() => {
            setIndex((prev) => {
                if (!data || prev >= data.length - 1) {
                    setIsPlaying(false);
                    return prev;
                }
                return prev + 1;
            });
        }, intervalMs);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isPlaying, speed, data]);

    const reset = () => {
        setIndex(0);
        setIsPlaying(false);
    };

    const stepForward = () => {
        setIndex(prev => (data && prev < data.length - 1 ? prev + 1 : prev));
    };

    const stepBack = () => {
        setIndex(prev => Math.max(0, prev - 1));
    };

    return {
        index,
        isPlaying,
        speed,
        setSpeed,
        setIndex,
        play: () => setIsPlaying(true),
        pause: () => setIsPlaying(false),
        stepForward,
        stepBack,
        reset,
    };
}
