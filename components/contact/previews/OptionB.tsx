"use client";
/**
 * Contact Option B — Signal Room
 *
 * Hard 50/50 vertical split.
 * Left: ink-dark panel with animated SVG signal waveform + contact links.
 * Right: photo taking the full right half with status annotation at bottom.
 * Interaction: hovering any link accelerates and spikes the waveform orange.
 */
import { useState, useEffect, useRef } from "react";

const CHANNELS = [
  { id: "01", label: "EMAIL",    value: "saidev@email.com" },
  { id: "02", label: "GITHUB",   value: "@lakkakula-saidev" },
  { id: "03", label: "LINKEDIN", value: "/in/saidev-lakkakula" },
];

// SVG waveform — sine-like polyline, spikes when active
function Waveform({ active }: { active: boolean }) {
  const W = 500;
  const H = 56;
  const amplitude = active ? 20 : 8;

  const points = Array.from({ length: 100 }, (_, i) => {
    const t = i / 99;
    const x = t * W;
    // Envelope: tapers at both ends
    const env = Math.sin(t * Math.PI);
    const y = H / 2 - Math.sin(t * Math.PI * 8) * amplitude * env;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <svg
      width="100%" height={H}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Baseline */}
      <line
        x1={0} y1={H / 2} x2={W} y2={H / 2}
        stroke="var(--paper)" strokeWidth={0.5} opacity={0.08}
      />
      {/* Signal */}
      <polyline
        points={points}
        fill="none"
        stroke={active ? "#C8551B" : "var(--paper)"}
        strokeWidth={1.5}
        opacity={active ? 0.85 : 0.2}
        style={{ transition: "stroke 0.3s, opacity 0.3s" }}
      />
    </svg>
  );
}

// Corner marks component — avoids borderColor/borderSide mixing
function CornerMarks({ color, inset = 12, size = 14 }: { color: string; inset?: number; size?: number }) {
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

export default function ContactOptionB() {
  const [hovered, setHovered] = useState<string | null>(null);
  const active = hovered !== null;

  return (
    <div style={{ width: "100%", height: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", overflow: "hidden" }}>

      {/* ── Left: dark signal panel ── */}
      <div style={{
        backgroundColor: "var(--ink)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "48px 44px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* FIG label */}
        <div style={{
          position: "absolute", top: 20, left: 44,
          fontFamily: "var(--font-mono)", fontSize: "9px",
          letterSpacing: "0.14em", color: "var(--paper)", opacity: 0.25,
        }}>
          FIG.07 · SIGNAL ROOM
        </div>

        {/* Frequency label */}
        <div style={{
          fontFamily: "var(--font-mono)", fontSize: "8px",
          letterSpacing: "0.18em", color: "var(--paper)", opacity: 0.3,
          marginBottom: 10,
        }}>
          CH.OPEN · FREQ.CONTACT
        </div>

        {/* Waveform */}
        <div style={{ marginBottom: 32 }}>
          <Waveform active={active} />
        </div>

        {/* Headline */}
        <div style={{
          fontFamily: "var(--font-mono)", fontSize: "10px",
          letterSpacing: "0.16em", color: active ? "#C8551B" : "var(--paper)",
          opacity: active ? 0.8 : 0.35,
          marginBottom: 10,
          transition: "color 0.3s, opacity 0.3s",
        }}>
          OPEN CHANNEL
        </div>
        <div style={{
          fontSize: "28px", fontWeight: 700,
          color: "var(--paper)", marginBottom: 36,
          lineHeight: 1.1, letterSpacing: "-0.01em",
        }}>
          Let&apos;s build<br />something.
        </div>

        {/* Channel links */}
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {CHANNELS.map((ch) => {
            const isHov = hovered === ch.id;
            return (
              <div
                key={ch.id}
                onMouseEnter={() => setHovered(ch.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 14px",
                  border: `0.5px solid ${isHov ? "#C8551B" : "color-mix(in srgb, var(--paper) 10%, transparent)"}`,
                  backgroundColor: isHov
                    ? "color-mix(in srgb, #C8551B 12%, transparent)"
                    : "transparent",
                  cursor: "pointer",
                  transition: "border-color 0.2s, background-color 0.2s",
                }}
              >
                <span style={{
                  fontFamily: "var(--font-mono)", fontSize: "9px",
                  color: "#C8551B", opacity: isHov ? 1 : 0.5,
                  letterSpacing: "0.1em", minWidth: 20,
                  transition: "opacity 0.2s",
                }}>
                  {ch.id}
                </span>
                <span style={{
                  fontFamily: "var(--font-mono)", fontSize: "10px",
                  color: "var(--paper)", opacity: 0.4,
                  letterSpacing: "0.1em", minWidth: 72,
                }}>
                  {ch.label}
                </span>
                <span style={{
                  fontFamily: "var(--font-mono)", fontSize: "12px",
                  color: "var(--paper)",
                  opacity: isHov ? 1 : 0.6,
                  flex: 1,
                  transition: "opacity 0.2s",
                }}>
                  {ch.value}
                </span>
                <span style={{
                  fontFamily: "var(--font-mono)", fontSize: "14px",
                  color: "#C8551B",
                  opacity: isHov ? 1 : 0,
                  transition: "opacity 0.18s",
                }}>
                  →
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom spec note */}
        <div style={{
          position: "absolute", bottom: 20, left: 44,
          fontFamily: "var(--font-mono)", fontSize: "8px",
          letterSpacing: "0.1em", color: "var(--paper)", opacity: 0.18,
        }}>
          RESPONSE &lt; 24H · REV 2026.05
        </div>
      </div>

      {/* ── Right: photo panel ── */}
      <div style={{
        position: "relative",
        backgroundColor: "color-mix(in srgb, var(--ink) 5%, transparent)",
        overflow: "hidden",
      }}>
        <CornerMarks
          color="color-mix(in oklab, var(--ink) 18%, transparent)"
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

        {/* Scanline texture */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, color-mix(in srgb, var(--ink) 2%, transparent) 4px)",
          pointerEvents: "none",
        }} />

        {/* Divider hairline on left edge */}
        <div style={{
          position: "absolute", left: 0, top: 0, bottom: 0,
          width: "0.5px",
          backgroundColor: "var(--ink)", opacity: 0.15,
        }} />

        {/* Status + location bottom-left */}
        <div style={{
          position: "absolute", bottom: 28, left: 28,
          fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 4 }}>
            <div style={{
              width: 6, height: 6, borderRadius: "50%",
              backgroundColor: "var(--orange)",
              animation: "pulse-dot 2s ease-in-out infinite",
            }} />
            <span style={{ letterSpacing: "0.1em", color: "var(--orange)" }}>AVAILABLE</span>
          </div>
          <div style={{ letterSpacing: "0.08em", color: "var(--ink)", opacity: 0.38 }}>
            DE · GERMANY
          </div>
        </div>

        {/* Coordinate annotation top-right */}
        <div style={{
          position: "absolute", top: 28, right: 28,
          fontFamily: "var(--font-mono)", fontSize: "8px",
          letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.22,
          textAlign: "right",
        }}>
          48.8°N · 9.2°E<br />ENG-001
        </div>
      </div>
    </div>
  );
}
