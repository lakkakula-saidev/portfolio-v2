import type { Metadata } from "next";
import StarBackground from "@/components/work/StarBackground";
import RegistrationMark from "@/components/work/RegistrationMark";
import WorkSchematic from "@/components/work/WorkSchematic";

export const metadata: Metadata = {
  title: "Work — Saidev Lakkakula",
  description:
    "Work history and enterprise projects: AI systems, cloud infrastructure, geospatial tools, and full-stack applications.",
};

export default function WorkPage() {
  return (
    <>
      {/* Layer 1 — star background (fixed, behind everything) */}
      <StarBackground />

      {/* Registration marks — fixed at viewport corners */}
      <RegistrationMark corner="tl" />
      <RegistrationMark corner="tr" />
      <RegistrationMark corner="bl" />
      <RegistrationMark corner="br" />

      {/* Page content */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: "var(--max-w)",
          margin: "0 auto",
          padding:
            "calc(48px + var(--space-7)) var(--margin-desk) var(--space-10)",
        }}
      >
        {/* Corner schematic label */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "calc(48px + var(--space-5))",
            right: "var(--margin-desk)",
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            color: "rgba(200,85,27,0.55)",
            letterSpacing: "var(--tracking-wider)",
            textAlign: "right",
            lineHeight: "var(--leading-loose)",
            pointerEvents: "none",
          }}
        >
          FIG. 03 · TIMELINE
          <br />
          TRACK RECORD · 3 ROLES
          <br />
          2026
        </div>

        {/* Page header */}
        <div style={{ marginBottom: "var(--space-8)" }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-label)",
              letterSpacing: "var(--tracking-wider)",
              color: "var(--ink-2)",
              marginBottom: "var(--space-3)",
            }}
          >
            TRACK RECORD
          </div>
          <h1
            style={{
              fontSize: "var(--fs-h1)",
              fontWeight: 700,
              lineHeight: "var(--leading-display)",
              letterSpacing: "var(--tracking-tight)",
              margin: 0,
            }}
          >
            Work
          </h1>
        </div>

        {/* Blueprint schematic — client boundary */}
        <WorkSchematic />
      </div>
    </>
  );
}
