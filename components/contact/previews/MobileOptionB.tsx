"use client";
/**
 * Contact Mobile Option B — Photo as Background
 *
 * Full-bleed photo behind all content.
 * Heavy ink gradient from bottom-60% to top — content floats over it.
 * Coordinate annotation top-right. Corner marks at screen edges.
 * ESTABLISH CONNECTION + channels anchored to the bottom half.
 */
import { useState } from "react";

const CHANNELS = [
  { ch: "CH.01", proto: "EMAIL",    value: "lakkakula.saidev@gmail.com", href: "mailto:lakkakula.saidev@gmail.com" },
  { ch: "CH.02", proto: "GITHUB",   value: "@lakkakula-saidev",          href: "https://github.com/lakkakula-saidev" },
  { ch: "CH.03", proto: "LINKEDIN", value: "/in/saidev-lakkakula",       href: "https://linkedin.com/in/saidev-lakkakula" },
];

function CornerMarks({ color, inset = 14, size = 14 }: { color: string; inset?: number; size?: number }) {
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

export default function MobileOptionB() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div style={{
      width: 390, height: "100%",
      position: "relative",
      borderLeft: "0.5px solid color-mix(in oklab, var(--ink) 15%, transparent)",
      borderRight: "0.5px solid color-mix(in oklab, var(--ink) 15%, transparent)",
      overflow: "hidden",
    }}>
      {/* Photo layer — full bleed */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundColor: "color-mix(in srgb, var(--ink) 10%, transparent)",
      }}>
        {/* Placeholder text */}
        <div style={{ position: "absolute", top: "28%", left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.12em", color: "var(--ink)", opacity: 0.2 }}>PHOTO PLACEHOLDER</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", color: "var(--orange)", opacity: 0.3 }}>/PUBLIC/PHOTO.JPG</div>
        </div>

        {/* Scanline */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, color-mix(in srgb, var(--ink) 3%, transparent) 4px)", pointerEvents: "none" }} />
      </div>

      {/* Ink gradient overlay — bottom 65% */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to top, var(--ink) 45%, color-mix(in srgb, var(--ink) 60%, transparent) 65%, transparent 80%)",
        pointerEvents: "none",
      }} />

      {/* Corner marks over photo */}
      <CornerMarks color="color-mix(in oklab, var(--orange) 35%, transparent)" inset={14} size={16} />

      {/* Coordinate annotation — top right */}
      <div style={{
        position: "absolute", top: 24, right: 20,
        fontFamily: "var(--font-mono)", fontSize: "8px",
        letterSpacing: "0.1em", color: "var(--paper)", opacity: 0.35,
        textAlign: "right", lineHeight: 1.8,
      }}>
        FIG.07 · CONTACT<br />48.1°N · 11.6°E
      </div>

      {/* Status dot — top left */}
      <div style={{ position: "absolute", top: 26, left: 20, display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "var(--orange)", animation: "pulse-dot 2s ease-in-out infinite" }} />
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.1em", color: "var(--orange)", opacity: 0.8 }}>ONLINE</span>
      </div>

      {/* Content — floats over gradient bottom */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        padding: "0 20px 36px",
      }}>
        {/* Name + location */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "0.1em", color: "var(--paper)", opacity: 0.9, marginBottom: 3 }}>
            SAIDEV LAKKAKULA
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.08em", color: "var(--paper)", opacity: 0.4 }}>
            MUNICH · GERMANY · 48.1°N · 11.6°E
          </div>
        </div>

        {/* Header */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "0.14em", color: "var(--orange)", marginBottom: 4 }}>
            ESTABLISH CONNECTION
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.07em", color: "var(--paper)", opacity: 0.35, marginBottom: 3 }}>
            OPEN TO · FULL-TIME · CONTRACT · CONSULTING
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.07em", color: "var(--paper)", opacity: 0.22 }}>
            RESPONSE TIME · &lt;24H · REV 2026.05
          </div>
        </div>

        {/* Hairline */}
        <div style={{ height: "0.5px", backgroundColor: "color-mix(in srgb, var(--paper) 12%, transparent)", marginBottom: 10 }} />

        {/* Channels */}
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {CHANNELS.map((ch, i) => {
            const isHov = hovered === i;
            return (
              <a
                key={ch.ch}
                href={ch.href}
                target={ch.proto !== "EMAIL" ? "_blank" : undefined}
                rel={ch.proto !== "EMAIL" ? "noopener noreferrer" : undefined}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 14px",
                  border: `0.5px solid ${isHov ? "var(--orange)" : "color-mix(in srgb, var(--paper) 12%, transparent)"}`,
                  backgroundColor: isHov ? "color-mix(in srgb, var(--orange) 10%, transparent)" : "color-mix(in srgb, var(--ink) 40%, transparent)",
                  backdropFilter: "blur(8px)",
                  cursor: "pointer",
                  transition: "border-color 0.2s, background-color 0.2s",
                  textDecoration: "none",
                }}
              >
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--orange)", opacity: isHov ? 1 : 0.55, letterSpacing: "0.1em", minWidth: 40, transition: "opacity 0.2s" }}>{ch.ch}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--paper)", opacity: 0.4, letterSpacing: "0.1em", minWidth: 62 }}>{ch.proto}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--paper)", opacity: isHov ? 1 : 0.7, flex: 1, transition: "opacity 0.2s" }}>{ch.value}</span>
                <span style={{ color: "var(--orange)", opacity: isHov ? 1 : 0, transition: "opacity 0.15s", fontSize: "12px" }}>→</span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
