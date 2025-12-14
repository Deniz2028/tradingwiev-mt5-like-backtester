import { tokens } from "../ui/tokens";

export default function PeekHandle({ side = "left", onClick, label }) {
    const isLeft = side === "left";

    return (
        <button
            onClick={onClick}
            style={{
                position: "absolute",
                top: 92,
                [isLeft ? "left" : "right"]: 0,
                width: 34,
                height: 120,
                borderRadius: 999,
                border: "1px solid " + tokens.panelBorder,
                background: "rgba(255,255,255,0.78)",
                boxShadow: tokens.panelShadow,
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: tokens.muted,
                zIndex: 50
            }}
            title={label}
        >
            {isLeft ? "❯" : "❮"}
        </button>
    );
}
