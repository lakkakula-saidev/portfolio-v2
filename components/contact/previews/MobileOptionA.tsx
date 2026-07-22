"use client";
/**
 * Contact Mobile Option A — Vertical Stack
 *
 * Photo full-width at top (4:3, corner marks, scanline, coords inside)
 * Annotation strip below: name + Munich location + ONLINE dot
 * Then ESTABLISH CONNECTION header + subtext + channels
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

export default function MobileOptionA() {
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
    /* Phone frame */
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

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>

        {/* Photo — full width, 4:3 */}
        <div style={{ width: "100%", aspectRatio: "4/3", position: "relative", backgroundColor: "color-mix(in srgb, var(--ink) 8%, transparent)", overflow: "hidden" }}>
          <CornerMarks color="var(--orange)" size={14} />

          {/* Dimension hairlines */}
          <div style={{ position: "absolute", top: 10, left: 16, right: 16, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.12 }} />
          <div style={{ position: "absolute", bottom: 10, left: 16, right: 16, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.12 }} />

          {/* Placeholder */}
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.12em", color: "var(--ink)", opacity: 0.22 }}>PHOTO PLACEHOLDER</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", color: "var(--orange)", opacity: 0.38 }}>/PUBLIC/PHOTO.JPG</div>
          </div>

          {/* Scanline */}
          <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, color-mix(in srgb, var(--ink) 3%, transparent) 4px)", pointerEvents: "none" }} />

          {/* Coordinate annotation */}
          <div style={{ position: "absolute", top: 14, right: 14, fontFamily: "var(--font-mono)", fontSize: "7px", letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.28, textAlign: "right", lineHeight: 1.7 }}>
            48.1°N<br />11.6°E
          </div>
        </div>

        {/* Annotation strip */}
        <div style={{ padding: "10px 20px 14px", borderBottom: "0.5px solid color-mix(in oklab, var(--ink) 12%, transparent)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.75, marginBottom: 3 }}>
              SAIDEV LAKKAKULA
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.07em", color: "var(--ink)", opacity: 0.35 }}>
              MUNICH · GERMANY · 48.1°N · 11.6°E
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "var(--orange)", animation: "pulse-dot 2s ease-in-out infinite" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.1em", color: "var(--orange)" }}>ONLINE</span>
          </div>
        </div>

        {/* Header */}
        <div style={{ padding: "18px 20px 12px" }}>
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

        {/* Hairline */}
        <div style={{ height: "0.5px", backgroundColor: "color-mix(in oklab, var(--ink) 10%, transparent)", margin: "0 20px" }} />

        {/* Channels */}
        <div style={{ padding: "8px 20px 24px", display: "flex", flexDirection: "column", gap: 3 }}>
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
