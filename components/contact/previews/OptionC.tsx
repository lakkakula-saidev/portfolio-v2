"use client";
/**
 * Contact Option C — Transmission Log
 *
 * Left 60%: monospace terminal log — header lines reveal one-by-one on load,
 *           then channel rows slide in. Blinking cursor after reveal.
 * Right 40%: photo with scanline + halftone-esque overlay, corner marks,
 *            coordinate annotation, status dot.
 * Interaction: channel row hover highlights border + slides in orange arrow.
 */
import { useState, useEffect, useRef } from "react";

const HEADER_LINES: { text: string; style: "orange" | "rule" | "normal" }[] = [
  { text: "FIG.07 · CLASSIFIED · COMMS HANDSHAKE",   style: "orange" },
  { text: "──────────────────────────────────────",   style: "rule"   },
  { text: "OPERATOR  · SAIDEV LAKKAKULA",             style: "normal" },
  { text: "LOCATION  · DE.GERMANY.48.8°N · 9.2°E",   style: "normal" },
  { text: "STATUS    · ONLINE · RESPONSE &lt; 24H",   style: "normal" },
  { text: "OPEN TO   · FULL-TIME · CONTRACT",          style: "normal" },
  { text: "──────────────────────────────────────",   style: "rule"   },
];

const CHANNELS = [
  { ch: "CH.01", proto: "EMAIL",    value: "saidev@email.com" },
  { ch: "CH.02", proto: "GITHUB",   value: "@lakkakula-saidev" },
  { ch: "CH.03", proto: "LINKEDIN", value: "/in/saidev-lakkakula" },
];

// Corner marks — no borderColor/borderSide mixing
function CornerMarks({ color, inset = 16, size = 14 }: { color: string; inset?: number; size?: number }) {
  const bv = `0.5px solid ${color}`;
  return (
    <>
      {[
        { top: inset, left: inset, borderTop: bv, borderLeft: bv },
        { top: inset, right: inset, borderTop: bv, borderRight: bv },
        { bottom: inset, left: inset, borderBottom: bv, borderLeft: bv },
        { bottom: inset, right: inset, borderBottom: bv, borderRight: bv },
      ].map((s, i) => (
        <span key={i} style={{ position: "absolute", width: size, height: size, ...s } as React.CSSProperties} />
      ))}
    </>
  );
}

export default function ContactOptionC() {
  const [revealedLines, setRevealedLines] = useState(0);
  const [revealedChannels, setRevealedChannels] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setRevealedLines(HEADER_LINES.length);
      setRevealedChannels(CHANNELS.length);
      return;
    }

    let lineIdx = 0;
    function revealLine() {
      lineIdx++;
      setRevealedLines(lineIdx);
      if (lineIdx < HEADER_LINES.length) {
        timerRef.current = setTimeout(revealLine, 55);
      } else {
        let chIdx = 0;
        function revealCh() {
          chIdx++;
          setRevealedChannels(chIdx);
          if (chIdx < CHANNELS.length) {
            timerRef.current = setTimeout(revealCh, 90);
          }
        }
        timerRef.current = setTimeout(revealCh, 80);
      }
    }

    timerRef.current = setTimeout(revealLine, 300);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const fullyRevealed = revealedChannels >= CHANNELS.length;

  return (
    <div style={{
      width: "100%", height: "100%",
      display: "grid", gridTemplateColumns: "3fr 2fr",
      overflow: "hidden",
    }}>

      {/* ── Left: Terminal log ── */}
      <div style={{
        display: "flex", flexDirection: "column", justifyContent: "center",
        padding: "48px 44px",
        position: "relative",
      }}>
        {/* Header lines */}
        <div style={{ marginBottom: 20 }}>
          {HEADER_LINES.map((line, i) => {
            const visible = i < revealedLines;
            const isOrange = line.style === "orange";
            const isRule = line.style === "rule";
            return (
              <div
                key={i}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: isOrange ? "10px" : "11px",
                  letterSpacing: isOrange ? "0.12em" : "0.06em",
                  color: isOrange ? "var(--orange)" : "var(--ink)",
                  opacity: visible ? (isRule ? 0.18 : isOrange ? 0.85 : 0.5) : 0,
                  marginBottom: isRule ? 6 : 3,
                  transition: "opacity 0.2s",
                  userSelect: "none",
                }}
                dangerouslySetInnerHTML={{ __html: line.text }}
              />
            );
          })}
        </div>

        {/* Channel rows */}
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {CHANNELS.map((ch, i) => {
            const isHov = hovered === i;
            const visible = i < revealedChannels;
            return (
              <div
                key={ch.ch}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  display: "flex", alignItems: "center", gap: 16,
                  padding: "11px 16px",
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
                <span style={{
                  fontFamily: "var(--font-mono)", fontSize: "10px",
                  color: "var(--orange)", opacity: isHov ? 1 : 0.6,
                  letterSpacing: "0.1em", minWidth: 48,
                  transition: "opacity 0.2s",
                }}>
                  {ch.ch}
                </span>
                <span style={{
                  fontFamily: "var(--font-mono)", fontSize: "10px",
                  color: "var(--ink)", opacity: 0.38,
                  letterSpacing: "0.12em", minWidth: 72,
                }}>
                  {ch.proto}
                </span>
                <span style={{
                  fontFamily: "var(--font-mono)", fontSize: "13px",
                  color: "var(--ink)",
                  opacity: isHov ? 1 : 0.65,
                  flex: 1,
                  transition: "opacity 0.2s",
                }}>
                  {ch.value}
                </span>
                <span style={{
                  fontFamily: "var(--font-mono)", fontSize: "13px",
                  color: "var(--orange)",
                  opacity: isHov ? 1 : 0,
                  transition: "opacity 0.15s",
                  letterSpacing: "0",
                }}>
                  ──→
                </span>
              </div>
            );
          })}
        </div>

        {/* Blinking cursor */}
        <div style={{
          marginTop: 14,
          fontFamily: "var(--font-mono)", fontSize: "14px",
          color: "var(--orange)",
          opacity: fullyRevealed ? 0.6 : 0,
          animation: fullyRevealed ? "blink-cursor 1.1s step-end infinite" : "none",
          transition: "opacity 0.3s",
        }}>
          _
        </div>
      </div>

      {/* ── Right: photo panel ── */}
      <div style={{
        position: "relative",
        borderLeft: "0.5px solid color-mix(in oklab, var(--ink) 12%, transparent)",
        backgroundColor: "color-mix(in srgb, var(--ink) 5%, transparent)",
        overflow: "hidden",
      }}>
        <CornerMarks
          color="color-mix(in oklab, var(--orange) 35%, transparent)"
          inset={16}
          size={16}
        />

        {/* Photo placeholder */}
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          gap: 6,
        }}>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: "9px",
            letterSpacing: "0.14em", color: "var(--ink)", opacity: 0.2,
            textTransform: "uppercase",
          }}>
            PHOTO PLACEHOLDER
          </div>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: "8px",
            letterSpacing: "0.1em", color: "var(--orange)", opacity: 0.35,
          }}>
            /PUBLIC/PHOTO.JPG
          </div>
        </div>

        {/* Scanline overlay */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, color-mix(in srgb, var(--ink) 2.5%, transparent) 3px)",
          pointerEvents: "none",
        }} />

        {/* Vertical scan line (moving) */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "linear-gradient(90deg, transparent 40%, color-mix(in srgb, var(--orange) 3%, transparent) 50%, transparent 60%)",
          pointerEvents: "none",
        }} />

        {/* Coordinate annotation */}
        <div style={{
          position: "absolute", top: 28, right: 24,
          fontFamily: "var(--font-mono)", fontSize: "8px",
          letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.22,
          textAlign: "right", lineHeight: 1.7,
        }}>
          48.8°N · 9.2°E<br />ENG-001 · REV 2026
        </div>

        {/* Status bottom */}
        <div style={{
          position: "absolute", bottom: 28, left: 24,
          fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 4 }}>
            <div style={{
              width: 5, height: 5, borderRadius: "50%",
              backgroundColor: "var(--orange)",
              animation: "pulse-dot 2s ease-in-out infinite",
            }} />
            <span style={{ letterSpacing: "0.1em", color: "var(--orange)" }}>ONLINE</span>
          </div>
          <div style={{ letterSpacing: "0.06em", color: "var(--ink)", opacity: 0.35 }}>
            SAIDEV LAKKAKULA
          </div>
        </div>
      </div>
    </div>
  );
}
