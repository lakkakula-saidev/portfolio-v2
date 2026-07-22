import type { Metadata } from "next";
import HeroCopy from "@/components/Hero/HeroCopy";
import OrbitClient from "@/components/Hero/OrbitClient";

export const metadata: Metadata = {
  title: "Saidev Lakkakula — Software Engineer",
  description:
    "Software engineer building AI-powered systems — RAG pipelines, cloud-deployed backends, and intelligent products. Based in Germany.",
};

export default function HomePage() {
  return (
    <div
      className="hero-root"
      style={{
        position: "relative",
        minHeight: "100vh",
        backgroundColor: "var(--paper)",
        color: "var(--ink)",
        overflow: "hidden",
      }}
    >
      <style>{`
        /* ── Entrance animation ─────────────────────────────── */
        @keyframes heroFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .hero-animate {
          opacity: 0;
          animation: heroFadeUp 0.6s var(--ease-out) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-animate { opacity: 1; animation: none; }
        }

        /* ── Desktop defaults (≥640px) ─────────────────────── */
        .hero-canvas-wrapper {
          position: absolute;
          inset: 0;
          /* Push canvas below the fixed navbar (48px tall + 16px top offset = 64px).
             This prevents the R3F canvas from registering pointer events in the
             navbar zone on touch devices, where pointer capture can steal taps
             away from fixed elements even when z-index is correct. */
          top: 64px;
          padding-top: 0;
        }
        .hero-copy-wrapper {
          position: relative;
          z-index: 1;
          min-height: 100vh;
          padding-top: 48px;
          display: flex;
          align-items: center;
          /* Pass ALL pointer events through to the canvas below.
             Buttons restore their own via pointer-events: auto. */
          pointer-events: none;
        }
        .hero-copy-inner {
          max-width: 480px;
          padding: var(--space-7) var(--margin-desk);
          background: linear-gradient(
            90deg,
            color-mix(in srgb, var(--paper) 78%, transparent) 0%,
            color-mix(in srgb, var(--paper) 45%, transparent) 75%,
            transparent 100%
          );
        }

        /* ── Mobile overrides (<640px) ─────────────────────── */
        @media (max-width: 639px) {
          .hero-root {
            display: flex;
            flex-direction: column;
            overflow: visible;
          }
          /* Copy sits on top with a solid opaque background —
             no canvas bleeds through, no label interference. */
          .hero-copy-wrapper {
            order: 1;
            position: static;
            z-index: auto;
            min-height: unset;
            padding-top: calc(48px + var(--space-5));
            padding-bottom: var(--space-6);
            pointer-events: auto;
            background: var(--paper);
          }
          .hero-copy-inner {
            max-width: 100%;
            padding: var(--space-5) var(--margin-mob);
            background: none;
          }
          /* Canvas sits below copy as a normal 380px block —
             no absolute positioning, no viewport bleed. */
          .hero-canvas-wrapper {
            order: 2;
            position: relative;
            inset: unset;
            padding-top: 0;
            height: 380px;
            flex-shrink: 0;
          }
        }
      `}</style>

      {/* Full-viewport canvas — receives all pointer events */}
      <div className="hero-canvas-wrapper">
        <OrbitClient />
      </div>

      {/* Copy overlay — pointer-events: none lets clicks pass to canvas */}
      <div className="hero-copy-wrapper">
        <HeroCopy />
      </div>
    </div>
  );
}
