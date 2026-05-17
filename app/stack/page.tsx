import type { Metadata } from "next";
import StackClient from "@/components/stack/StackClient";

export const metadata: Metadata = {
  title: "Stack — Saidev Lakkakula",
  description:
    "Parts manifest. Languages, AI/ML, cloud, backend, and frontend tools — grouped by what they do.",
};

export default function StackPage() {
  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>

      {/* Spec plate — HTML overlay, renders before 3D loads */}
      <div
        style={{
          position: "absolute",
          top: "calc(48px + var(--space-6))",
          left: "var(--margin-desk)",
          zIndex: 1,
          pointerEvents: "none",
        }}
      >
        {/* Eyebrow */}
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wider)",
            color: "var(--orange)",
            textTransform: "uppercase",
            marginBottom: "var(--space-3)",
            opacity: 0.9,
          }}
        >
          FIG. 05 · PARTS MANIFEST
        </div>

        {/* Spec plate box */}
        <div
          style={{
            border: "var(--border-hairline-width) solid color-mix(in oklab, var(--ink) 40%, transparent)",
            padding: "var(--space-3) var(--space-4)",
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wide)",
            color: "color-mix(in oklab, var(--ink) 60%, transparent)",
            lineHeight: "var(--leading-loose)",
            backgroundColor: "color-mix(in srgb, var(--paper) 70%, transparent)",
            backdropFilter: "blur(4px)",
          }}
        >
          SYSTEM · SAIDEV LAKKAKULA · ENG-001
          <br />
          REVISION · 2026.05 · STATUS · OPERATIONAL
          <br />
          SUBSYSTEMS · 5 · TOTAL COMPONENTS · 28
        </div>
      </div>

      {/* FIG corner label — top right */}
      <div
        style={{
          position: "absolute",
          top: "calc(48px + var(--space-6))",
          right: "var(--margin-desk)",
          zIndex: 1,
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          color: "rgba(200, 85, 27, 0.5)",
          letterSpacing: "var(--tracking-wider)",
          textAlign: "right",
          lineHeight: "var(--leading-loose)",
          pointerEvents: "none",
        }}
      >
        PARTS MANIFEST
        <br />
        5 SUBSYSTEMS · 28 COMPONENTS
        <br />
        2026
      </div>

      {/* 3D scene (or fallback) */}
      <StackClient />
    </div>
  );
}
