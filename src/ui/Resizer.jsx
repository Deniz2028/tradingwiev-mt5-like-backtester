import { useState, useEffect } from "react";

export default function Resizer({ onResize, direction = "horizontal", style }) {
    const [dragging, setDragging] = useState(false);

    useEffect(() => {
        if (!dragging) return;

        const handleMove = (e) => {
            if (direction === "horizontal") {
                onResize(e.movementX);
            } else {
                onResize(e.movementY);
            }
        };

        const handleUp = () => {
            setDragging(false);
            document.body.style.cursor = "";
            document.body.style.userSelect = "";
        };

        document.addEventListener("mousemove", handleMove);
        document.addEventListener("mouseup", handleUp);

        return () => {
            document.removeEventListener("mousemove", handleMove);
            document.removeEventListener("mouseup", handleUp);
        };
    }, [dragging, direction, onResize]);

    const handleDown = (e) => {
        e.preventDefault();
        setDragging(true);
        document.body.style.cursor = direction === "horizontal" ? "col-resize" : "row-resize";
        document.body.style.userSelect = "none";
    };

    return (
        <div
            onMouseDown={handleDown}
            style={{
                position: "absolute",
                zIndex: 100,
                opacity: 0, // Invisible but interactable area
                cursor: direction === "horizontal" ? "col-resize" : "row-resize",
                ...(direction === "horizontal" ? {
                    width: 12,
                    top: 0,
                    bottom: 0,
                    right: -6, // Default to right edge
                } : {
                    height: 12,
                    left: 0,
                    right: 0,
                    top: -6, // Default to top edge
                }),
                ...style, // Allow override (e.g. left: -6)
            }}
            // Hover effect for visual cue
            onMouseEnter={e => e.currentTarget.style.opacity = 1}
            onMouseLeave={e => !dragging && (e.currentTarget.style.opacity = 0)}
        >
            <div style={{
                width: direction === "horizontal" ? 4 : "100%",
                height: direction === "horizontal" ? "100%" : 4,
                background: dragging ? "#3b82f6" : "rgba(0,0,0,0.1)",
                borderRadius: 2,
                margin: "auto",
                transition: "background 0.2s"
            }} />
        </div>
    );
}
