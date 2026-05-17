import type { Metadata } from "next";
import Button from "@/components/primitives/Button";

export const metadata: Metadata = {
  title: "Contact — Saidev Lakkakula",
  description: "Get in touch with Saidev Lakkakula.",
};

export default function ContactPage() {
  return (
    <div
      style={{
        maxWidth: "var(--max-w)",
        margin: "0 auto",
        padding: "calc(48px + var(--space-8)) var(--margin-desk) var(--space-8)",
        minHeight: "calc(100vh - 48px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "var(--space-8)",
          alignItems: "center",
          borderTop: `var(--border-heavy-width) solid var(--ink)`,
          borderBottom: `var(--border-heavy-width) solid var(--ink)`,
          padding: "var(--space-8) 0",
        }}
      >
        {/* Left: CTA */}
        <div>
          <h1
            style={{
              fontSize: "var(--fs-h2)",
              fontWeight: 700,
              lineHeight: "var(--leading-title)",
              letterSpacing: "var(--tracking-tight)",
              margin: "0 0 var(--space-6)",
            }}
          >
            Let&apos;s build something.
          </h1>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", alignItems: "flex-start" }}>
            <Button href="mailto:your@email.com" variant="orange">
              your@email.com
            </Button>
            <Button href="https://github.com/lakkakula-saidev" variant="ghost">
              GITHUB
            </Button>
            <Button href="https://linkedin.com/in/saidev-lakkakula" variant="ghost">
              LINKEDIN
            </Button>
          </div>
        </div>

        {/* Right: location card */}
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wider)",
            color: "var(--ink-2)",
            lineHeight: "var(--leading-loose)",
          }}
        >
          <div>SAIDEV LAKKAKULA</div>
          <div>GERMANY</div>
          <div style={{ marginTop: "var(--space-4)" }}>OPEN TO</div>
          <div>FULL-TIME · CONTRACT · CONSULTING</div>
        </div>
      </div>
    </div>
  );
}
