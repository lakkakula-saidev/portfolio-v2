"use client";
/**
 * Contact Option A — Operator Portrait
 *
 * Left: photo framed like a CAD technical drawing — corner marks, dimension
 *       annotations, status dot, coordinate label.
 * Right: three contact channels with circuit-trace pulse on hover.
 * Interaction: hovering a channel fires a trace-pulse underline and lights
 *              the photo border orange.
 */
import { useState } from "react";

const CHANNELS = [
  { id: "01", label: "EMAIL",    value: "saidev@email.com" },
  { id: "02", label: "GITHUB",   value: "@lakkakula-saidev" },
  { id: "03", label: "LINKEDIN", value: "/in/saidev-lakkakula" },
];

// Corner registration marks — no borderColor/borderTop mixing
function CornerMarks({ color, size = 14 }: { color: string; size?: number }) {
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

export default function ContactOptionA() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [pulseKey, setPulseKey] = useState(0);
  const [pulsingId, setPulsingId] = useState<string | null>(null);

  function handleEnter(id: string) {
    setHovered(id);
    setPulsingId(id);
    setPulseKey((k) => k + 1);
  }

  const photoActive = hovered !== null;

  return (
    <div style={{
      width: "100%", height: "100%",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "40px 48px",
      position: "relative",
    }}>
      {/* Spec eyebrow */}
      <div style={{
        position: "absolute", top: 20, left: 48,
        fontFamily: "var(--font-mono)", fontSize: "9px",
        letterSpacing: "0.14em", color: "var(--orange)", opacity: 0.65,
      }}>
        FIG.07 · COMMS BRIEF · ENG-001
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "2fr 3fr",
        gap: 56,
        maxWidth: 860,
        width: "100%",
        alignItems: "center",
      }}>

        {/* ── Left: Portrait ── */}
        <div style={{ position: "relative" }}>
          {/* Main photo frame */}
          <div style={{
            width: "100%",
            aspectRatio: "3/4",
            border: `0.5px solid ${photoActive ? "var(--orange)" : "color-mix(in oklab, var(--ink) 22%, transparent)"}`,
            backgroundColor: "color-mix(in srgb, var(--ink) 6%, transparent)",
            position: "relative",
            transition: "border-color 0.35s",
            overflow: "hidden",
          }}>
            <CornerMarks color="var(--orange)" size={16} />

            {/* Center crosshair */}
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ position: "relative", width: 24, height: 24 }}>
                <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.3 }} />
                <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: "0.5px", backgroundColor: "var(--orange)", opacity: 0.3 }} />
              </div>
            </div>

            {/* Placeholder text */}
            <div style={{
              position: "absolute", inset: 0,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              gap: 6,
            }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "9px", letterSpacing: "0.14em", color: "var(--ink)", opacity: 0.25, textTransform: "uppercase" }}>
                PHOTO PLACEHOLDER
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "8px", letterSpacing: "0.1em", color: "var(--orange)", opacity: 0.4 }}>
                /PUBLIC/PHOTO.JPG
              </div>
            </div>

            {/* Scanline texture */}
            <div style={{
              position: "absolute", inset: 0,
              backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, color-mix(in srgb, var(--ink) 3%, transparent) 4px)",
              pointerEvents: "none",
            }} />

            {/* Dimension rule — top horizontal */}
            <div style={{ position: "absolute", top: 8, left: 20, right: 20, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.15 }} />
            <div style={{ position: "absolute", bottom: 8, left: 20, right: 20, height: "0.5px", backgroundColor: "var(--orange)", opacity: 0.15 }} />
          </div>

          {/* Annotation strip below photo */}
          <div style={{
            marginTop: 10,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            paddingTop: 8,
            borderTop: "0.5px solid color-mix(in oklab, var(--ink) 15%, transparent)",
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
                fontFamily: "var(--font-mono)", fontSize: "9px",
                letterSpacing: "0.08em", color: "var(--ink)", opacity: 0.35,
              }}>
                OPERATOR · ENG-001 · DE.GERMANY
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

        {/* ── Right: Contact channels ── */}
        <div>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)",
            letterSpacing: "0.14em", color: "var(--orange)", marginBottom: 4,
            textTransform: "uppercase",
          }}>
            ESTABLISH CONNECTION
          </div>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: "9px",
            letterSpacing: "0.08em", color: "var(--ink)", opacity: 0.38,
            marginBottom: 36,
          }}>
            OPEN TO · FULL-TIME · CONTRACT · CONSULTING
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            {CHANNELS.map((ch, i) => {
              const isHov = hovered === ch.id;
              const isPulsing = pulsingId === ch.id;
              return (
                <div key={ch.id}>
                  <div
                    onMouseEnter={() => handleEnter(ch.id)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      display: "flex", alignItems: "center", gap: 14,
                      padding: "18px 0",
                      cursor: "pointer",
                      position: "relative",
                    }}
                  >
                    {/* Channel number */}
                    <span style={{
                      fontFamily: "var(--font-mono)", fontSize: "9px",
                      letterSpacing: "0.12em",
                      color: "var(--orange)",
                      opacity: isHov ? 1 : 0.45,
                      transition: "opacity 0.2s",
                      minWidth: 20,
                    }}>
                      {ch.id}
                    </span>

                    {/* Protocol + value */}
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontFamily: "var(--font-mono)", fontSize: "8px",
                        letterSpacing: "0.14em", color: "var(--orange)", opacity: 0.55,
                        marginBottom: 4,
                      }}>
                        {ch.label}
                      </div>
                      <div style={{
                        fontFamily: "var(--font-mono)", fontSize: "14px",
                        letterSpacing: "0.03em", color: "var(--ink)",
                        opacity: isHov ? 1 : 0.65,
                        transition: "opacity 0.2s",
                      }}>
                        {ch.value}
                      </div>
                    </div>

                    {/* Arrow */}
                    <span style={{
                      fontFamily: "var(--font-mono)", fontSize: "18px",
                      color: "var(--orange)",
                      opacity: isHov ? 1 : 0.15,
                      transition: "opacity 0.2s, transform 0.2s",
                      transform: isHov ? "translateX(5px)" : "translateX(0)",
                    }}>
                      →
                    </span>

                    {/* Circuit-trace pulse on hover */}
                    {isPulsing && (
                      <div
                        key={pulseKey}
                        style={{
                          position: "absolute", bottom: 0, left: 0, right: 0,
                          height: "0.5px",
                          backgroundColor: "var(--orange)",
                          animation: "contact-trace 0.55s ease-out forwards",
                        }}
                      />
                    )}
                  </div>

                  {/* Divider */}
                  {i < CHANNELS.length - 1 && (
                    <div style={{ height: "0.5px", backgroundColor: "color-mix(in oklab, var(--ink) 10%, transparent)" }} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom spec note */}
          <div style={{
            marginTop: 28,
            paddingTop: 12,
            borderTop: "0.5px solid color-mix(in oklab, var(--ink) 10%, transparent)",
            fontFamily: "var(--font-mono)", fontSize: "8px",
            letterSpacing: "0.1em", color: "var(--ink)", opacity: 0.28,
          }}>
            RESPONSE TIME · &lt; 24H · REV 2026.05
          </div>
        </div>
      </div>
    </div>
  );
}
