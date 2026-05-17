interface MissionRow {
  label: string;
  value: string | React.ReactNode;
}

export default function MissionCard({ rows }: { rows: MissionRow[] }) {
  return (
    <div
      style={{
        border: `var(--border-hairline-width) solid var(--ink)`,
        padding: "var(--space-5) var(--space-5)",
        display: "flex",
        flexDirection: "column",
        gap: "0",
      }}
    >
      {rows.map(({ label, value }, i) => (
        <div
          key={label}
          style={{
            display: "grid",
            gridTemplateColumns: "100px 1fr",
            gap: "0 var(--space-4)",
            padding: "var(--space-3) 0",
            borderBottom:
              i < rows.length - 1
                ? `var(--border-hairline-width) solid var(--ink-2)`
                : "none",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-label)",
              letterSpacing: "var(--tracking-wider)",
              color: "var(--ink-2)",
              paddingTop: "2px",
            }}
          >
            {label}
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-label)",
              letterSpacing: "var(--tracking-wide)",
              color: "var(--ink)",
              lineHeight: "var(--leading-body)",
            }}
          >
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}
