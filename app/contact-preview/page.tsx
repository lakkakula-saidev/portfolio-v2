"use client";
import { useState } from "react";
import dynamic from "next/dynamic";

const OptionA       = dynamic(() => import("@/components/contact/previews/OptionA"),       { ssr: false });
const OptionB       = dynamic(() => import("@/components/contact/previews/OptionB"),       { ssr: false });
const OptionC       = dynamic(() => import("@/components/contact/previews/OptionC"),       { ssr: false });
const OptionAC      = dynamic(() => import("@/components/contact/previews/OptionAC"),      { ssr: false });
const MobileOptionA = dynamic(() => import("@/components/contact/previews/MobileOptionA"), { ssr: false });
const MobileOptionB = dynamic(() => import("@/components/contact/previews/MobileOptionB"), { ssr: false });
const MobileOptionC = dynamic(() => import("@/components/contact/previews/MobileOptionC"), { ssr: false });

type Option = "A" | "B" | "C" | "AC" | "MOB-A" | "MOB-B" | "MOB-C";

const OPTIONS: { id: Option; label: string; sub: string }[] = [
  { id: "A",     label: "OPERATOR PORTRAIT", sub: "Photo + CAD annotations · Circuit-trace hover · Schematic dossier" },
  { id: "B",     label: "SIGNAL ROOM",       sub: "Dark split · Animated waveform · Link accelerates signal" },
  { id: "C",     label: "TRANSMISSION LOG",  sub: "Terminal reveal · Typewriter header · Scanline photo" },
  { id: "AC",    label: "A + C COMBINED ★",  sub: "Portrait layout · Typewriter reveal · Munich coords · Trace pulse" },
  { id: "MOB-A", label: "MOB · VERTICAL",    sub: "Photo top · Stack layout · Annotation strip · Channel rows" },
  { id: "MOB-B", label: "MOB · FULL BLEED",  sub: "Photo as background · Ink gradient · Channels float over" },
  { id: "MOB-C", label: "MOB · DOSSIER",     sub: "Centred portrait card · Name below · Channels listed beneath" },
];

export default function ContactPreviewPage() {
  const [active, setActive] = useState<Option>("AC");
  const current = OPTIONS.find((o) => o.id === active)!;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
      {/* Tab bar */}
      <div style={{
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
      }}>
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
            OPTION {active} · CONTACT PAGE PREVIEW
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

        {active === "A"     && <OptionA />}
        {active === "B"     && <OptionB />}
        {active === "C"     && <OptionC />}
        {active === "AC"    && <OptionAC />}
        {(active === "MOB-A" || active === "MOB-B" || active === "MOB-C") && (
          <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "center", alignItems: "flex-start", overflow: "hidden" }}>
            {active === "MOB-A" && <MobileOptionA />}
            {active === "MOB-B" && <MobileOptionB />}
            {active === "MOB-C" && <MobileOptionC />}
          </div>
        )}
      </div>
    </div>
  );
}
