export default function Chip({ label }: { label: string }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--fs-mono-label)",
        letterSpacing: "var(--tracking-wide)",
        padding: "4px 10px",
        border: `var(--border-hairline-width) solid var(--ink-2)`,
        borderRadius: "var(--radius-1)",
        backgroundColor: "var(--paper-2)",
        color: "var(--ink)",
        whiteSpace: "nowrap" as const,
      }}
    >
      <span
        style={{
          width: "5px",
          height: "5px",
          borderRadius: "50%",
          backgroundColor: "var(--orange)",
          flexShrink: 0,
        }}
      />
      {label}
    </span>
  );
}
