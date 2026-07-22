"use client";
/**
 * Contact Mobile Option C — Portrait Dossier Card
 *
 * Centered portrait card (photo + corner marks + coord annotation).
 * Name + Munich location below card.
 * ESTABLISH CONNECTION header + channels below.
 * Feels like a mission file sitting on a desk.
 */
import { useState, useEffect, useRef } from "react";

const CHANNELS = [
  { ch: "CH.01", proto: "EMAIL",    value: "saidev@email.com" },
  { ch: "CH.02", proto: "GITHUB",   value: "@lakkakula-saidev" },
  { ch: "CH.03", proto: "LINKEDIN", value: "/in/saidev-lakkakula" },
];

function CornerMarks({ color, size = 12 }: { color: string; size?: number }) {
  const bv = `0.5px solid ${color}`;
  return (
    <>
      {[
        { top: 0, left: 0, borderTop: bv, borderLeft: bv },
        { top: 0, right: 0, borderTop: bv, borderRight: bv },
        { bottom: 0, left: 0, borderBottom: bv, borderLeft: bv },
        { bottom: 0, right: 0, borderBottom: bv, borderRight: bv },
      ].map((s, i) => (
        <span key={i} style={{ position: "absolute", width: size, height: size, ...s } as React.CSSProperties} />
      ))}
    </>
  );
}

export default function MobileOptionC() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [pulseKey, setPulseKey] = useState(0);
  const [pulsingIdx, setPulsingIdx] = useState<number | null>(null);
  const [revealedChannels, setRevealedChannels] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm) { setRevealedChannels(CHANNELS.length); return; }
    let ci = 0;
    function next() { ci++; setRevealedChannels(ci); if (ci < CHANNELS.length) timerRef.current = setTimeout(next, 110); }
    timerRef.current = setTimeout(next, 500);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  function handleEnter(idx: number) {
    setHovered(idx);
    setPulsingIdx(idx);
    setPulseKey((k) => k + 1);
  }

  return (
    <div style={{
      width: 390, height: "100%",
      position: "relative",
      borderLeft: "0.5px solid color-mix(in oklab, var(--ink) 15%, transparent)",
      borderRight: "0.5px solid color-mix(in oklab, var(--ink) 15%, transparent)",
      overflow: "hidden",
      display: "flex", flexDirection: "column",
    }}>
      {/* Phone top bar */}
      <div style={{
        flexShrink: 0, height: 44,
        borderBottom: "0.5px solid color-mix(in oklab, var(--ink) 12%, transparent)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", color: "var(--orange)", letterSpacing: "0.1em" }}>
          FIG.07 · CONTACT
        </span>
      </div>

      {/* Scrollable */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "24px 20px 32px" }}>

        {/* Dossier card — centered, portrait */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
          <div style={{
            width: 200,
            aspectRatio: "3/4",
            border: "0.5px solid color-mix(in oklab, var(--ink) 22%, transparent)",
            backgroundColor: "color-mix(in srgb, var(--ink) 6%, transparent)",
            position: "relative",
            overflow: "hidden",
          }}>
            <CornerMarks color="var(--orange)" size={13} />

            {/* Dimension hairlines */}
            <div style={{ position: "absolute", top: 9, left: 14, right: 14, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.12 }} />
            <div style={{ position: "absolute", bottom: 9, left: 14, right: 14, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.12 }} />

            {/* Center crosshair */}
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
              <div style={{ position: "relative", width: 16, height: 16 }}>
                <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.22 }} />
                <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: "0.5px", backgroundColor: "var(--orange)", opacity: 0.22 }} />
              </div>
            </div>

            {/* Placeholder */}
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5 }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.2 }}>PHOTO</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "7px", color: "var(--orange)", opacity: 0.3 }}>PLACEHOLDER</div>
            </div>

            {/* Scanline */}
            <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, color-mix(in srgb, var(--ink) 3%, transparent) 4px)", pointerEvents: "none" }} />

            {/* Coordinates inside frame */}
            <div style={{ position: "absolute", top: 12, right: 10, fontFamily: "var(--font-mono)", fontSize: "6px", letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.28, textAlign: "right", lineHeight: 1.7 }}>
              48.1°N<br />11.6°E
            </div>

            {/* Card ID bottom-left */}
            <div style={{ position: "absolute", bottom: 12, left: 10, fontFamily: "var(--font-mono)", fontSize: "6px", letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.22 }}>
              ENG-001
            </div>
          </div>
        </div>

        {/* Name + location + status — below card, centred */}
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.78, marginBottom: 3 }}>
            SAIDEV LAKKAKULA
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.07em", color: "var(--ink)", opacity: 0.35, marginBottom: 8 }}>
            MUNICH · GERMANY · 48.1°N · 11.6°E
          </div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "var(--orange)", animation: "pulse-dot 2s ease-in-out infinite" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.1em", color: "var(--orange)" }}>ONLINE</span>
          </div>
        </div>

        {/* Hairline */}
        <div style={{ height: "0.5px", backgroundColor: "color-mix(in oklab, var(--ink) 12%, transparent)", marginBottom: 16 }} />

        {/* Header */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "0.14em", color: "var(--orange)", marginBottom: 4 }}>
            ESTABLISH CONNECTION
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.07em", color: "var(--ink)", opacity: 0.38, marginBottom: 3 }}>
            OPEN TO · FULL-TIME · CONTRACT · CONSULTING
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.07em", color: "var(--ink)", opacity: 0.25 }}>
            RESPONSE TIME · &lt;24H · REV 2026.05
          </div>
        </div>

        {/* Hairline before channels */}
        <div style={{ height: "0.5px", backgroundColor: "color-mix(in oklab, var(--ink) 10%, transparent)", marginBottom: 10 }} />

        {/* Channels */}
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {CHANNELS.map((ch, i) => {
            const isHov = hovered === i;
            const visible = i < revealedChannels;
            const isPulsing = pulsingIdx === i;
            return (
              <div key={ch.ch} style={{ position: "relative" }}>
                <div
                  onMouseEnter={() => handleEnter(i)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "11px 14px",
                    border: `0.5px solid ${isHov ? "var(--orange)" : "color-mix(in oklab, var(--ink) 16%, transparent)"}`,
                    backgroundColor: isHov ? "color-mix(in srgb, var(--orange) 5%, transparent)" : "transparent",
                    cursor: "pointer",
                    opacity: visible ? 1 : 0,
                    transform: visible ? "translateY(0)" : "translateY(8px)",
                    transition: "border-color 0.2s, background-color 0.2s, opacity 0.3s, transform 0.3s",
                  }}
                >
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--orange)", opacity: isHov ? 1 : 0.55, letterSpacing: "0.1em", minWidth: 40, transition: "opacity 0.2s" }}>{ch.ch}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink)", opacity: 0.35, letterSpacing: "0.1em", minWidth: 62 }}>{ch.proto}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--ink)", opacity: isHov ? 1 : 0.65, flex: 1, transition: "opacity 0.2s" }}>{ch.value}</span>
                  <span style={{ color: "var(--orange)", opacity: isHov ? 1 : 0, transition: "opacity 0.15s", fontSize: "12px" }}>→</span>
                </div>
                {isPulsing && (
                  <div key={pulseKey} style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "0.5px", backgroundColor: "var(--orange)", animation: "contact-trace 0.55s ease-out forwards", pointerEvents: "none" }} />
                )}
              </div>
            );
          })}

          {/* Cursor */}
          <div style={{ marginTop: 8, fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--orange)", opacity: revealedChannels >= CHANNELS.length ? 0.5 : 0, animation: revealedChannels >= CHANNELS.length ? "blink-cursor 1.1s step-end infinite" : "none", transition: "opacity 0.3s" }}>_</div>
        </div>
      </div>
    </div>
  );
}
