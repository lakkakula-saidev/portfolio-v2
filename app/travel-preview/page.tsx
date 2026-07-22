"use client";
import { useState } from "react";
import dynamic from "next/dynamic";

const OptionA   = dynamic(() => import("@/components/travel/previews/OptionA_Outlines"),  { ssr: false, loading: () => null });
const OptionB   = dynamic(() => import("@/components/travel/previews/OptionB_Density"),   { ssr: false, loading: () => null });
const OptionC   = dynamic(() => import("@/components/travel/previews/OptionC_Texture"),   { ssr: false, loading: () => null });
const MobileMap = dynamic(() => import("@/components/travel/previews/MobileMap_Preview"), { ssr: false, loading: () => null });

type Tab = "A" | "B" | "C" | "MOB";

const TABS: { id: Tab; label: string; sub: string }[] = [
  { id: "A",   label: "SCHEMATIC OUTLINES", sub: "Country borders as Three.js lines · Visited = orange · Conquer.earth approach" },
  { id: "B",   label: "DOT DENSITY",        sub: "No borders · Visited countries emerge as dense orange dots · Organic / satellite look" },
  { id: "C",   label: "ATLAS TEXTURE",      sub: "Filled country polygons on sphere texture · Classic political globe" },
  { id: "MOB", label: "MOBILE MAP ★",       sub: "2D equirectangular map · Horizontally scrollable · Tap city → panel with photos" },
];

export default function TravelPreviewPage() {
  const [active, setActive] = useState<Tab>("A");
  const current = TABS.find(t => t.id === active)!;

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
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          return (
            <button key={tab.id} onClick={() => setActive(tab.id)} style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-label)",
              letterSpacing: "var(--tracking-wider)",
              padding: "6px 18px",
              cursor: "pointer",
              border: "none",
              backgroundColor: isActive ? "var(--ink)" : "transparent",
              color: isActive ? "var(--paper)" : "var(--ink)",
              opacity: isActive ? 1 : 0.5,
              transition: "background-color 0.15s, color 0.15s, opacity 0.15s",
              whiteSpace: "nowrap",
            }}>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Bottom label */}
      <div style={{
        position: "fixed",
        bottom: "var(--space-5)",
        left: "var(--margin-desk)",
        zIndex: 20,
        pointerEvents: "none",
      }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", color: "var(--orange)", opacity: 0.7, marginBottom: "4px" }}>
          OPTION {active} · TRAVEL PAGE PREVIEW
        </div>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", color: "var(--ink)", opacity: 0.4, letterSpacing: "var(--tracking-wide)", maxWidth: "480px" }}>
          {current.sub}
        </div>
      </div>

      {/* Preview */}
      <div style={{ flex: 1, position: "relative" }}>
        {active === "A"   && <OptionA />}
        {active === "B"   && <OptionB />}
        {active === "C"   && <OptionC />}
        {active === "MOB" && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", padding: "20px 0" }}>
            <MobileMap />
          </div>
        )}
      </div>
    </div>
  );
}
