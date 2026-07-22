"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";

const CHANNELS = [
  { ch: "CH.01", proto: "EMAIL",    value: "lakkakula.saidev@gmail.com", href: "mailto:lakkakula.saidev@gmail.com" },
  { ch: "CH.02", proto: "GITHUB",   value: "@lakkakula-saidev",          href: "https://github.com/lakkakula-saidev" },
  { ch: "CH.03", proto: "LINKEDIN", value: "/in/saidev-lakkakula",       href: "https://linkedin.com/in/saidev-lakkakula" },
];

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
        <span key={i} style={{ position: "absolute", width: size, height: size, ...s } as React.CSSProperties} />
      ))}
    </>
  );
}

export default function ContactScene() {
  const [revealedChannels, setRevealedChannels] = useState(0);
  const [hovered, setHovered]                   = useState<number | null>(null);
  const [pulseKey, setPulseKey]                 = useState(0);
  const [pulsingIdx, setPulsingIdx]             = useState<number | null>(null);
  const [activatingIdx, setActivatingIdx]       = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) { setRevealedChannels(CHANNELS.length); return; }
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

  // Play a short "establishing connection" animation, then navigate.
  // Modified clicks (cmd/ctrl/middle) and reduced-motion keep native behavior.
  function handleActivate(e: React.MouseEvent, idx: number, href: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    setActivatingIdx(idx);
    window.setTimeout(() => { window.location.href = href; }, 620);
    // Reset so the row (e.g. mailto, which keeps the page) doesn't stay stuck.
    window.setTimeout(() => setActivatingIdx(null), 1400);
  }

  return (
    <div style={{
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    }}>

      {/* ── Header region — same max-width / margin pattern as work page ── */}
      <div style={{ flexShrink: 0, position: "relative" }}>
        <div style={{ maxWidth: "var(--max-w)", margin: "0 auto", position: "relative", padding: "0 var(--margin-desk)" }}>

          {/* Corner annotation */}
          <div aria-hidden style={{
            position: "absolute",
            top: "calc(48px + var(--space-5))",
            right: "var(--margin-desk)",
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            color: "rgba(200,85,27,0.55)",
            letterSpacing: "var(--tracking-wider)",
            textAlign: "right",
            lineHeight: "var(--leading-loose)",
            pointerEvents: "none",
          }}>
            DIRECT LINES<br />
            {CHANNELS.length} CHANNELS<br />
            2026
          </div>

          {/* Page header */}
          <div style={{ paddingTop: "calc(48px + var(--space-7))", paddingBottom: "var(--space-5)" }}>
            <div style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-label)",
              letterSpacing: "var(--tracking-wider)",
              color: "var(--ink-2)",
              marginBottom: "var(--space-3)",
            }}>
              OPEN CHANNELS
            </div>
            <h1 style={{
              fontSize: "var(--fs-h1)",
              fontWeight: 700,
              lineHeight: "var(--leading-display)",
              letterSpacing: "var(--tracking-tight)",
              margin: 0,
            }}>
              Contact
            </h1>
          </div>
        </div>
      </div>

      {/* ── Content region — fills remaining height, content centered ── */}
      <div style={{
        flex: 1,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <div style={{
          maxWidth: "var(--max-w)",
          width: "100%",
          padding: "0 var(--margin-desk)",
          display: "grid",
          gridTemplateColumns: "auto 1fr",
          gap: 48,
          alignItems: "center",
        }}>

          {/* ── LEFT: Portrait ── */}
          {/* Outer wrapper sets width — photo frame and annotation strip both fill it */}
          <div style={{ position: "relative", width: "min(calc((100vh - 300px) * 0.75), 240px)" }}>
            {/* Photo frame — fills wrapper width, height from 3:4 aspect ratio */}
            <div style={{
              position: "relative",
              width: "100%",
              aspectRatio: "3/4",
              border: "0.5px solid color-mix(in oklab, var(--ink) 22%, transparent)",
              backgroundColor: "color-mix(in srgb, var(--ink) 6%, transparent)",
              overflow: "hidden",
            }}>
              <Image
                src="/photo.jpg"
                alt="Saidev Lakkakula"
                fill
                priority
                quality={92}
                sizes="260px"
                style={{ objectFit: "cover" }}
              />

              <CornerMarks color="var(--orange)" inset={0} size={12} />

              <div style={{ position: "absolute", top: 8, left: 14, right: 14, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.12 }} />
              <div style={{ position: "absolute", bottom: 8, left: 14, right: 14, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.12 }} />

              {/* Center crosshair */}
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                <div style={{ position: "relative", width: 16, height: 16 }}>
                  <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.25 }} />
                  <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: "0.5px", backgroundColor: "var(--orange)", opacity: 0.25 }} />
                </div>
              </div>

              {/* Placeholder */}
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, pointerEvents: "none", zIndex: -1 }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.14em", color: "var(--ink)", opacity: 0.22, textTransform: "uppercase" }}>PHOTO PLACEHOLDER</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "7px", letterSpacing: "0.1em", color: "var(--orange)", opacity: 0.38 }}>/PUBLIC/PHOTO.JPG</div>
              </div>

              {/* Scanline */}
              <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, color-mix(in srgb, var(--ink) 3%, transparent) 4px)", pointerEvents: "none" }} />
            </div>

            {/* Annotation strip */}
            <div style={{ marginTop: 8, paddingTop: 7, borderTop: "0.5px solid color-mix(in oklab, var(--ink) 15%, transparent)", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wide)", color: "var(--ink)", opacity: "var(--opacity-high)", marginBottom: 2 }}>
                  SAIDEV LAKKAKULA
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)", letterSpacing: "var(--tracking-mono)", color: "var(--ink)", opacity: "var(--opacity-high)" }}>
                  MUNICH · GERMANY · 48.1°N · 11.6°E
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, paddingTop: 2 }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "var(--orange)", animation: "pulse-dot 2s ease-in-out infinite" }} />
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "0.1em", color: "var(--orange)" }}>ONLINE</span>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Channels ── */}
          <div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-cap)", letterSpacing: "var(--tracking-wider)", color: "var(--orange)", marginBottom: 5, textTransform: "uppercase" }}>
                ESTABLISH CONNECTION
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-mono)", color: "var(--ink)", opacity: "var(--opacity-high)", marginBottom: 3 }}>
                OPEN TO · FULL-TIME · CONTRACT · CONSULTING
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-mono)", color: "var(--ink)", opacity: "var(--opacity-mid)" }}>
                RESPONSE TIME · &lt;24H · REV 2026.05
              </div>
            </div>

            <div style={{ height: "0.5px", backgroundColor: "color-mix(in oklab, var(--ink) 12%, transparent)", marginBottom: 10 }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {CHANNELS.map((ch, i) => {
                const isHov    = hovered === i;
                const visible  = i < revealedChannels;
                const isPulsing = pulsingIdx === i;
                const isActive  = activatingIdx === i;
                const lit       = isHov || isActive;
                return (
                  <div key={ch.ch} style={{ position: "relative" }}>
                    <a
                      href={ch.href}
                      target={ch.proto !== "EMAIL" ? "_blank" : undefined}
                      rel={ch.proto !== "EMAIL" ? "noopener noreferrer" : undefined}
                      onMouseEnter={() => handleEnter(i)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={(e) => handleActivate(e, i, ch.href)}
                      style={{
                        display: "flex", alignItems: "center", gap: 14,
                        padding: "12px 16px",
                        border: `0.5px solid ${lit ? "var(--orange)" : "color-mix(in oklab, var(--ink) 16%, transparent)"}`,
                        backgroundColor: isActive ? "color-mix(in srgb, var(--orange) 11%, transparent)" : isHov ? "color-mix(in srgb, var(--orange) 5%, transparent)" : "transparent",
                        textDecoration: "none",
                        cursor: "pointer",
                        opacity: visible ? 1 : 0,
                        transform: visible ? "translateY(0)" : "translateY(8px)",
                        transition: "border-color 0.2s, background-color 0.2s, opacity 0.3s, transform 0.3s",
                      }}
                    >
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--orange)", opacity: lit ? 1 : 0.55, letterSpacing: "0.1em", minWidth: 46, transition: "opacity 0.2s" }}>
                        {ch.ch}
                      </span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--ink)", opacity: 0.38, letterSpacing: "0.12em", minWidth: 70 }}>
                        {ch.proto}
                      </span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: isActive ? "var(--orange)" : "var(--ink)", opacity: lit ? 1 : 0.65, flex: 1, transition: "opacity 0.2s, color 0.2s" }}>
                        {isActive ? "ESTABLISHING CONNECTION…" : ch.value}
                      </span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--orange)", opacity: lit ? 1 : 0, transition: "opacity 0.15s, transform 0.2s", transform: lit ? "translateX(3px)" : "translateX(0)", animation: isActive ? "channel-blink 0.5s step-end infinite" : "none" }}>
                        →
                      </span>
                    </a>

                    {isPulsing && !isActive && (
                      <div key={pulseKey} style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "0.5px", backgroundColor: "var(--orange)", animation: "contact-trace 0.55s ease-out forwards", pointerEvents: "none" }} />
                    )}
                    {isActive && (
                      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "1.5px", backgroundColor: "var(--orange)", transformOrigin: "left", animation: "channel-connect 0.6s ease-out forwards", pointerEvents: "none" }} />
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 10, fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--orange)", opacity: fullyRevealed ? 0.55 : 0, animation: fullyRevealed ? "blink-cursor 1.1s step-end infinite" : "none", transition: "opacity 0.3s" }}>
              _
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
