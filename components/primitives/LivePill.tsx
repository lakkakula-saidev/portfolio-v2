export default function LivePill() {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: "3px 8px",
        borderRadius: "var(--radius-1)",
        background: "var(--orange)",
        color: "#F1E9D6",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--fs-mono-label)",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        lineHeight: 1,
      }}
    >
      <span
        style={{
          width: "5px",
          height: "5px",
          borderRadius: "50%",
          background: "#F1E9D6",
          flexShrink: 0,
        }}
      />
      On-Air
    </span>
  );
}
