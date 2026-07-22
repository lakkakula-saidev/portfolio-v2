"use client";
import { useState } from "react";
import dynamic from "next/dynamic";

const OptionA        = dynamic(() => import("@/components/stack/previews/OptionA"),        { ssr: false });
const OptionB        = dynamic(() => import("@/components/stack/previews/OptionB"),        { ssr: false });
const OptionC        = dynamic(() => import("@/components/stack/previews/OptionC"),        { ssr: false });
const OptionAC       = dynamic(() => import("@/components/stack/previews/OptionAC"),       { ssr: false });
const OptionAC_Mobile= dynamic(() => import("@/components/stack/previews/OptionAC_Mobile"),{ ssr: false });

type Option = "A" | "B" | "C" | "AC" | "AC-MOB";

const OPTIONS: { id: Option; label: string; sub: string }[] = [
  { id: "A",      label: "CSS 3D GRID",       sub: "Perspective grid · Mouse parallax · No WebGL" },
  { id: "B",      label: "AMBIENT + DOM",     sub: "Circuit traces bg · DOM cards over canvas" },
  { id: "C",      label: "BILLBOARD CARDS",   sub: "R3F Html · Arc layout · Camera follow" },
  { id: "AC",     label: "A + C COMBINED ★",  sub: "CSS 3D arc · R3F lines · Dual parallax" },
  { id: "AC-MOB", label: "MOBILE VIEW",       sub: "Vertical spine · Scroll-activated cards · 390px frame" },
];

export default function StackPreviewPage() {
  const [active, setActive] = useState<Option>("AC-MOB");

  const current = OPTIONS.find((o) => o.id === active)!;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
      {/* Tab bar */}
      <div
        style={{
          position: "fixed",
          top: "calc(16px + 48px + 12px)",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 20,
          display: "flex",
          gap: "2px",
          border: "0.5px solid color-mix(in oklab, var(--ink) 25%, transparent)",
          backgroundColor: "color-mix(in srgb, var(--paper) 90%, transparent)",
          backdropFilter: "blur(12px)",
          padding: "3px",
        }}
      >
        {OPTIONS.map((opt) => {
          const isActive = active === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => setActive(opt.id)}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--fs-mono-label)",
                letterSpacing: "var(--tracking-wider)",
                padding: "6px 16px",
                cursor: "pointer",
                border: "none",
                backgroundColor: isActive ? "var(--ink)" : "transparent",
                color: isActive ? "var(--paper)" : "var(--ink)",
                opacity: isActive ? 1 : 0.5,
                transition: "background-color 0.15s, color 0.15s, opacity 0.15s",
                whiteSpace: "nowrap",
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Preview */}
      <div style={{ flex: 1, position: "relative" }}>
        {/* Bottom-left label */}
        <div style={{
          position: "absolute",
          bottom: "var(--space-5)",
          left: "var(--margin-desk)",
          zIndex: 10,
          pointerEvents: "none",
        }}>
          <div style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wider)",
            color: "var(--orange)",
            opacity: 0.7,
            marginBottom: "4px",
          }}>
            OPTION {active} · STACK PAGE PREVIEW
          </div>
          <div style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            color: "var(--ink)",
            opacity: 0.4,
            letterSpacing: "var(--tracking-wide)",
          }}>
            {current.sub}
          </div>
        </div>

        {active === "A"      && <OptionA />}
        {active === "B"      && <OptionB />}
        {active === "C"      && <OptionC />}
        {active === "AC"     && <OptionAC />}
        {active === "AC-MOB" && <OptionAC_Mobile />}
      </div>
    </div>
  );
}
