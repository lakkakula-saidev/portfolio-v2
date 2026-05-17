interface WorkCalloutProps {
  label: string;
  quote: string;
  attribution: string;
}

export default function WorkCallout({ label, quote, attribution }: WorkCalloutProps) {
  const tickSize = 6;

  const cornerTick = (top: boolean, left: boolean): React.CSSProperties => ({
    position: "absolute",
    width: tickSize,
    height: tickSize,
    ...(top ? { top: 0 } : { bottom: 0 }),
    ...(left ? { left: 0 } : { right: 0 }),
    borderTop: top ? `0.5px solid var(--ink)` : "none",
    borderBottom: top ? "none" : `0.5px solid var(--ink)`,
    borderLeft: left ? `0.5px solid var(--ink)` : "none",
    borderRight: left ? "none" : `0.5px solid var(--ink)`,
  });

  return (
    <div
      style={{
        position: "relative",
        maxWidth: "340px",
        marginLeft: "auto",
        marginBottom: "var(--space-5)",
        padding: "var(--space-4) var(--space-5)",
        borderLeft: `0.5px solid var(--ink)`,
        borderRight: `0.5px solid var(--ink)`,
      }}
    >
      {/* Corner ticks */}
      <span style={cornerTick(true, true)} />
      <span style={cornerTick(true, false)} />
      <span style={cornerTick(false, true)} />
      <span style={cornerTick(false, false)} />

      {/* Label */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          letterSpacing: "var(--tracking-wider)",
          color: "var(--orange)",
          marginBottom: "var(--space-3)",
        }}
      >
        {label}
      </div>

      {/* Quote */}
      <div
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "18px",
          lineHeight: 1.3,
          maxWidth: "34ch",
          color: "var(--ink)",
          marginBottom: "var(--space-3)",
        }}
      >
        &ldquo;{quote}&rdquo;
      </div>

      {/* Attribution */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          letterSpacing: "var(--tracking-wide)",
          color: "var(--ink-2)",
        }}
      >
        — {attribution}
      </div>
    </div>
  );
}
