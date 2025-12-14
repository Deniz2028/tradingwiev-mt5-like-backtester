import { tokens } from "./tokens";

export default function Panel({ title, right, children, style, noPadding }) {
  return (
    <div
      style={{
        background: tokens.panelBg,
        border: "1px solid " + tokens.panelBorder,
        borderRadius: tokens.radius,
        boxShadow: tokens.panelShadow,
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        overflow: "hidden",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        ...style
      }}
    >
      {(title || right) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 12px",
            borderBottom: "1px solid " + tokens.panelBorder,
            background: "linear-gradient(to bottom, rgba(255,255,255,0.9), rgba(255,255,255,0.75))",
            flexShrink: 0
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 13, letterSpacing: 0.2 }}>
            {title}
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {right}
          </div>
        </div>
      )}

      <div style={{
        padding: noPadding ? 0 : 12,
        minHeight: 0,
        height: "100%", // This forces it to fill available space
        display: "flex",
        flexDirection: "column",
        flex: 1,
        overflow: "hidden"
      }}>
        {children}
      </div>
    </div>
  );
}
