import { tokens } from "./tokens";

export function Button({ children, onClick, variant = "default", style, disabled }) {
  const base = {
    height: 34,
    padding: "0 12px",
    borderRadius: 999,
    border: "1px solid " + tokens.panelBorder,
    background: "rgba(255,255,255,0.85)",
    color: tokens.text,
    fontWeight: 700,
    fontSize: 12,
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "transform 0.08s ease, box-shadow 0.15s ease, background 0.15s ease",
    boxShadow: "0 6px 14px rgba(15,23,42,0.06)",
    userSelect: "none",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center"
  };

  const variants = {
    default: {},
    primary: {
      background: tokens.primary,
      border: "1px solid rgba(37,99,235,0.55)",
      color: "white",
      boxShadow: "0 10px 18px rgba(37,99,235,0.18)"
    },
    ghost: {
      background: "transparent",
      boxShadow: "none",
      border: "1px solid transparent"
    }
  };

  return (
    <button
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
      style={{ ...base, ...(variants[variant] || {}), ...style }}
      onMouseDown={(e) => {
        if (disabled) return;
        e.currentTarget.style.transform = "translateY(1px)";
      }}
      onMouseUp={(e) => {
        if (disabled) return;
        e.currentTarget.style.transform = "translateY(0)";
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {children}
    </button>
  );
}
