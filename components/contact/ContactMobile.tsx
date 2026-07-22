"use client";
import { useState } from "react";
import Image from "next/image";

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

export default function ContactMobile() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [activatingIdx, setActivatingIdx] = useState<number | null>(null);

  function handleActivate(e: React.MouseEvent, idx: number, href: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    setActivatingIdx(idx);
    window.setTimeout(() => { window.location.href = href; }, 620);
    window.setTimeout(() => setActivatingIdx(null), 1400);
  }

  return (
    <div style={{ position: "relative", height: "100vh", overflow: "hidden" }}>

      {/* Photo layer — full bleed */}
      <div style={{ position: "absolute", inset: 0, backgroundColor: "color-mix(in srgb, var(--ink) 10%, transparent)" }}>
        <Image
          src="/photo.jpg"
          alt="Saidev Lakkakula"
          fill
          priority
          quality={92}
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
        {/* Placeholder — visible until photo.jpg exists */}
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, zIndex: -1 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.12em", color: "var(--ink)", opacity: 0.2 }}>PHOTO PLACEHOLDER</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", color: "var(--orange)", opacity: 0.3 }}>/PUBLIC/PHOTO.JPG</div>
        </div>
        {/* Scanline */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, color-mix(in srgb, var(--ink) 3%, transparent) 4px)", pointerEvents: "none" }} />
      </div>

      {/* Paper gradient overlay — solid only behind the bottom content block
          (which starts ~60% down); clears fully above it so the photo and face
          stay crisp. A light cream veil washes a photo out badly, so the fade
          must complete before the face (~42% from top). */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to top, var(--paper) 40%, color-mix(in srgb, var(--paper) 45%, transparent) 46%, transparent 50%)",
        pointerEvents: "none",
      }} />

      {/* Corner marks */}
      <CornerMarks color="color-mix(in oklab, var(--orange) 35%, transparent)" inset={14} size={16} />

      {/* ONLINE dot — top left */}
      <div style={{ position: "absolute", top: 26, left: 20, display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "var(--orange)", animation: "pulse-dot 2s ease-in-out infinite" }} />
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "0.1em", color: "var(--orange)", opacity: 0.8 }}>ONLINE</span>
      </div>

      {/* Content anchored to bottom */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "0 20px 40px" }}>

        {/* Name + location */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.9, marginBottom: 3 }}>
            SAIDEV LAKKAKULA
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)", letterSpacing: "var(--tracking-mono)", color: "var(--ink)", opacity: "var(--opacity-high)" }}>
            MUNICH · GERMANY · 48.1°N · 11.6°E
          </div>
        </div>

        {/* Header */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-cap)", letterSpacing: "var(--tracking-wider)", color: "var(--orange)", marginBottom: 4 }}>
            ESTABLISH CONNECTION
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-mono)", color: "var(--ink)", opacity: "var(--opacity-high)", marginBottom: 3 }}>
            OPEN TO · FULL-TIME · CONTRACT · CONSULTING
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-mono)", color: "var(--ink)", opacity: "var(--opacity-mid)" }}>
            RESPONSE TIME · &lt;24H · REV 2026.05
          </div>
        </div>

        {/* Hairline */}
        <div style={{ height: "0.5px", backgroundColor: "color-mix(in srgb, var(--ink) 12%, transparent)", marginBottom: 10 }} />

        {/* Channel links */}
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {CHANNELS.map((ch, i) => {
            const isHov = hovered === i;
            const isActive = activatingIdx === i;
            const lit = isHov || isActive;
            return (
              <a
                key={ch.ch}
                href={ch.href}
                target={ch.proto !== "EMAIL" ? "_blank" : undefined}
                rel={ch.proto !== "EMAIL" ? "noopener noreferrer" : undefined}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onClick={(e) => handleActivate(e, i, ch.href)}
                style={{
                  position: "relative", overflow: "hidden",
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 14px",
                  border: `0.5px solid ${lit ? "var(--orange)" : "color-mix(in srgb, var(--ink) 18%, transparent)"}`,
                  backgroundColor: isActive ? "color-mix(in srgb, var(--orange) 18%, transparent)" : isHov ? "color-mix(in srgb, var(--orange) 12%, transparent)" : "color-mix(in srgb, var(--paper) 55%, transparent)",
                  backdropFilter: "blur(8px)",
                  textDecoration: "none",
                  cursor: "pointer",
                  transition: "border-color 0.2s, background-color 0.2s",
                }}
              >
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--orange)", opacity: lit ? 1 : 0.55, letterSpacing: "0.1em", minWidth: 40, transition: "opacity 0.2s" }}>{ch.ch}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "9px", color: "var(--ink)", opacity: 0.4, letterSpacing: "0.1em", minWidth: 62 }}>{ch.proto}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: isActive ? "var(--orange)" : "var(--ink)", opacity: lit ? 1 : 0.7, flex: 1, transition: "opacity 0.2s, color 0.2s" }}>{isActive ? "CONNECTING…" : ch.value}</span>
                <span style={{ color: "var(--orange)", opacity: lit ? 1 : 0, transition: "opacity 0.15s", fontSize: "12px", animation: isActive ? "channel-blink 0.5s step-end infinite" : "none" }}>→</span>
                {isActive && (
                  <span style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "1.5px", backgroundColor: "var(--orange)", transformOrigin: "left", animation: "channel-connect 0.6s ease-out forwards", pointerEvents: "none" }} />
                )}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
