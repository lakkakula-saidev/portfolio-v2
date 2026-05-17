export default function Footer() {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local";
  const updated = new Date().toISOString().slice(0, 10);

  return (
    <footer
      style={{
        borderTop: `var(--border-hairline-width) solid var(--ink)`,
        padding: "var(--space-6) var(--margin-desk)",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--fs-mono-label)",
        color: "var(--ink-2)",
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--space-5)",
        justifyContent: "space-between",
        letterSpacing: "var(--tracking-wide)",
      }}
    >
      <span>© 2026 SAIDEV LAKKAKULA</span>
      <span>LAST UPDATED · {updated}</span>
      <span>BUILT WITH · NEXT · THREE · TYPE</span>
      <span>COMMIT · {sha}</span>
    </footer>
  );
}
