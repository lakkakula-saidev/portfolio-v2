"use client";
/**
 * Contact Option AC — Operator Portrait × Transmission Log
 *
 * Layout from A: photo portrait (left) + contact channels (right)
 * Effects from C: typewriter header reveal, terminal channel rows,
 *                 scanline photo treatment, blinking cursor
 * Plus: Munich coordinates, location line, circuit-trace pulse on hover
 */
import { useState, useEffect, useRef } from "react";


const CHANNELS = [
  { ch: "CH.01", proto: "EMAIL",    value: "saidev@email.com" },
  { ch: "CH.02", proto: "GITHUB",   value: "@lakkakula-saidev" },
  { ch: "CH.03", proto: "LINKEDIN", value: "/in/saidev-lakkakula" },
];

// Corner marks — full border value per side, no shorthand mixing
function CornerMarks({ color, inset = 0, size = 16 }: { color: string; inset?: number; size?: number }) {
  const bv = `0.5px solid ${color}`;
  return (
    <>
      {[
        { top: inset, left: inset, borderTop: bv, borderLeft: bv },
        { top: inset, right: inset, borderTop: bv, borderRight: bv },
        { bottom: inset, left: inset, borderBottom: bv, borderLeft: bv },
        { bottom: inset, right: inset, borderBottom: bv, borderRight: bv },
      ].map((s, i) => (
        <span
          key={i}
          style={{ position: "absolute", width: size, height: size, ...s } as React.CSSProperties}
        />
      ))}
    </>
  );
}

export default function ContactOptionAC() {
  const [revealedChannels, setRevealedChannels] = useState(0);
  const [hovered, setHovered]                   = useState<number | null>(null);
  const [pulseKey, setPulseKey]                 = useState(0);
  const [pulsingIdx, setPulsingIdx]             = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Typewriter reveal
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setRevealedChannels(CHANNELS.length);
      return;
    }

    let ci = 0;
    function revealCh() {
      ci++;
      setRevealedChannels(ci);
      if (ci < CHANNELS.length) timerRef.current = setTimeout(revealCh, 110);
    }
    timerRef.current = setTimeout(revealCh, 400);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const fullyRevealed = revealedChannels >= CHANNELS.length;

  function handleEnter(idx: number) {
    setHovered(idx);
    setPulsingIdx(idx);
    setPulseKey((k) => k + 1);
  }

  return (
    <div style={{
      width: "100%", height: "100%",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "40px 48px",
      position: "relative",
      overflow: "hidden",
    }}>

      {/* ── Main two-column grid ── */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "2fr 3fr",
        gap: 56,
        maxWidth: 900,
        width: "100%",
        alignItems: "center",
      }}>

        {/* ── LEFT: Portrait ── */}
        <div style={{ position: "relative" }}>
          {/* Photo frame */}
          <div style={{
            width: "100%",
            aspectRatio: "3/4",
            border: "0.5px solid color-mix(in oklab, var(--ink) 22%, transparent)",
            backgroundColor: "color-mix(in srgb, var(--ink) 6%, transparent)",
            position: "relative",
            overflow: "hidden",
          }}>
            <CornerMarks color="var(--orange)" inset={0} size={16} />

            {/* Dimension hairlines */}
            <div style={{ position: "absolute", top: 10, left: 18, right: 18, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.12 }} />
            <div style={{ position: "absolute", bottom: 10, left: 18, right: 18, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.12 }} />

            {/* Center crosshair */}
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
              <div style={{ position: "relative", width: 20, height: 20 }}>
                <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.25 }} />
                <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: "0.5px", backgroundColor: "var(--orange)", opacity: 0.25 }} />
              </div>
            </div>

            {/* Placeholder label */}
            <div style={{
              position: "absolute", inset: 0,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              gap: 6, pointerEvents: "none",
            }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.14em", color: "var(--ink)", opacity: 0.22, textTransform: "uppercase" }}>
                PHOTO PLACEHOLDER
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.1em", color: "var(--orange)", opacity: 0.38 }}>
                /PUBLIC/PHOTO.JPG
              </div>
            </div>

            {/* Scanline texture */}
            <div style={{
              position: "absolute", inset: 0,
              backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, color-mix(in srgb, var(--ink) 3%, transparent) 4px)",
              pointerEvents: "none",
            }} />

            {/* Coordinate annotation — top-right inside frame */}
            <div style={{
              position: "absolute", top: 14, right: 14,
              fontFamily: "var(--font-mono)", fontSize: "7px",
              letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.28,
              textAlign: "right", lineHeight: 1.7,
              pointerEvents: "none",
            }}>
              48.1°N<br />11.6°E
            </div>
          </div>

          {/* Annotation strip below photo */}
          <div style={{
            marginTop: 10,
            paddingTop: 9,
            borderTop: "0.5px solid color-mix(in oklab, var(--ink) 15%, transparent)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}>
            <div>
              <div style={{
                fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)",
                letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.75,
                marginBottom: 3,
              }}>
                SAIDEV LAKKAKULA
              </div>
              <div style={{
                fontFamily: "var(--font-mono)", fontSize: "8px",
                letterSpacing: "0.08em", color: "var(--ink)", opacity: 0.38,
              }}>
                MUNICH · GERMANY · 48.1°N · 11.6°E
              </div>
            </div>
            {/* Status dot */}
            <div style={{ display: "flex", alignItems: "center", gap: 6, paddingTop: 2 }}>
              <div style={{
                width: 6, height: 6, borderRadius: "50%",
                backgroundColor: "var(--orange)",
                animation: "pulse-dot 2s ease-in-out infinite",
              }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.1em", color: "var(--orange)" }}>
                ONLINE
              </span>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Header + channels ── */}
        <div>
          {/* Static header */}
          <div style={{ marginBottom: 32 }}>
            <div style={{
              fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)",
              letterSpacing: "0.14em", color: "var(--orange)",
              marginBottom: 6, textTransform: "uppercase",
            }}>
              ESTABLISH CONNECTION
            </div>
            <div style={{
              fontFamily: "var(--font-mono)", fontSize: "9px",
              letterSpacing: "0.08em", color: "var(--ink)", opacity: 0.4,
              marginBottom: 4,
            }}>
              OPEN TO · FULL-TIME · CONTRACT · CONSULTING
            </div>
            <div style={{
              fontFamily: "var(--font-mono)", fontSize: "9px",
              letterSpacing: "0.08em", color: "var(--ink)", opacity: 0.28,
            }}>
              RESPONSE TIME · &lt;24H · REV 2026.05
            </div>
          </div>

          {/* Hairline before channels */}
          <div style={{ height: "0.5px", backgroundColor: "color-mix(in oklab, var(--ink) 12%, transparent)", marginBottom: 12 }} />

          {/* Channel rows */}
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {CHANNELS.map((ch, i) => {
              const isHov    = hovered === i;
              const visible  = i < revealedChannels;
              const isPulsing = pulsingIdx === i;
              return (
                <div key={ch.ch} style={{ position: "relative" }}>
                  <div
                    onMouseEnter={() => handleEnter(i)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      display: "flex", alignItems: "center", gap: 14,
                      padding: "12px 16px",
                      border: `0.5px solid ${isHov ? "var(--orange)" : "color-mix(in oklab, var(--ink) 16%, transparent)"}`,
                      backgroundColor: isHov
                        ? "color-mix(in srgb, var(--orange) 5%, transparent)"
                        : "transparent",
                      cursor: "pointer",
                      opacity: visible ? 1 : 0,
                      transform: visible ? "translateY(0)" : "translateY(8px)",
                      transition: "border-color 0.2s, background-color 0.2s, opacity 0.3s, transform 0.3s",
                    }}
                  >
                    {/* Channel ID */}
                    <span style={{
                      fontFamily: "var(--font-mono)", fontSize: "10px",
                      color: "var(--orange)",
                      opacity: isHov ? 1 : 0.55,
                      letterSpacing: "0.1em", minWidth: 46,
                      transition: "opacity 0.2s",
                    }}>
                      {ch.ch}
                    </span>

                    {/* Protocol */}
                    <span style={{
                      fontFamily: "var(--font-mono)", fontSize: "10px",
                      color: "var(--ink)", opacity: 0.38,
                      letterSpacing: "0.12em", minWidth: 70,
                    }}>
                      {ch.proto}
                    </span>

                    {/* Value */}
                    <span style={{
                      fontFamily: "var(--font-mono)", fontSize: "13px",
                      color: "var(--ink)",
                      opacity: isHov ? 1 : 0.65,
                      flex: 1,
                      transition: "opacity 0.2s",
                    }}>
                      {ch.value}
                    </span>

                    {/* Arrow */}
                    <span style={{
                      fontFamily: "var(--font-mono)", fontSize: "14px",
                      color: "var(--orange)",
                      opacity: isHov ? 1 : 0,
                      transition: "opacity 0.15s, transform 0.2s",
                      transform: isHov ? "translateX(3px)" : "translateX(0)",
                    }}>
                      →
                    </span>
                  </div>

                  {/* Circuit-trace pulse (Option A) */}
                  {isPulsing && (
                    <div
                      key={pulseKey}
                      style={{
                        position: "absolute", bottom: 0, left: 0, right: 0,
                        height: "0.5px",
                        backgroundColor: "var(--orange)",
                        animation: "contact-trace 0.55s ease-out forwards",
                        pointerEvents: "none",
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Blinking cursor */}
          <div style={{
            marginTop: 12,
            fontFamily: "var(--font-mono)", fontSize: "14px",
            color: "var(--orange)",
            opacity: fullyRevealed ? 0.55 : 0,
            animation: fullyRevealed ? "blink-cursor 1.1s step-end infinite" : "none",
            transition: "opacity 0.3s",
          }}>
            _
          </div>

        </div>
      </div>
    </div>
  );
}
