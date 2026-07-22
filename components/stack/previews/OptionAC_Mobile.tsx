"use client";
/**
 * Option AC — Mobile adaptation
 *
 * Same card aesthetic as OptionAC (corner marks, orange accents, category name dominant)
 * Layout: single-column vertical scroll with SVG circuit spine on the left
 * Activation: IntersectionObserver — card in viewport = spine node + border go orange
 * No Three.js — pure CSS + SVG
 */
import { useRef, useState, useEffect, useCallback } from "react";

const GROUPS = [
  { index: "01", label: "LANGUAGES",         items: ["TypeScript", "Python", "Kotlin", "Dart", "SQL", "Java"] },
  { index: "02", label: "AI & ML",           isPrimary: true, items: ["RAG pipelines", "LangChain", "OpenAI APIs", "Scikit-learn", "NumPy", "Agentic AI"] },
  { index: "03", label: "CLOUD & DEVOPS",    items: ["AWS", "Azure", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux"] },
  { index: "04", label: "BACKEND",           items: ["Spring Boot", "NestJS", "FastAPI", "Node.js", "gRPC"] },
  { index: "05", label: "FRONTEND & MOBILE", items: ["React", "Flutter", "Zustand", "TanStack Query", "Tailwind"] },
];

const CERTS = [
  "AWS SOLUTIONS ARCHITECT ASSOCIATE",
  "IBM RAG & AGENTIC AI",
  "MICROSOFT AZURE — PAAS & CONTAINERS",
];

// ── Single card ───────────────────────────────────────────────────────────────
function MobileCard({
  group,
  isActive,
  cardRef,
}: {
  group: typeof GROUPS[0];
  isActive: boolean;
  cardRef: (el: HTMLDivElement | null) => void;
}) {
  return (
    <div
      ref={cardRef}
      style={{
        border: `0.5px solid ${isActive ? "var(--orange)" : "color-mix(in oklab, var(--ink) 22%, transparent)"}`,
        backgroundColor: isActive
          ? "color-mix(in srgb, var(--paper) 97%, transparent)"
          : "color-mix(in srgb, var(--paper) 88%, transparent)",
        backdropFilter: "blur(12px)",
        padding: "20px",
        marginBottom: "12px",
        position: "relative",
        transition: "border-color 0.3s, background-color 0.3s",
      }}
    >
      {/* Corner registration marks */}
      {[
        { top: 0, left: 0, borderTop: "0.5px solid", borderLeft: "0.5px solid" },
        { top: 0, right: 0, borderTop: "0.5px solid", borderRight: "0.5px solid" },
        { bottom: 0, left: 0, borderBottom: "0.5px solid", borderLeft: "0.5px solid" },
        { bottom: 0, right: 0, borderBottom: "0.5px solid", borderRight: "0.5px solid" },
      ].map((s, i) => (
        <span key={i} style={{
          position: "absolute",
          width: 8, height: 8,
          borderColor: isActive
            ? "color-mix(in oklab, var(--orange) 60%, transparent)"
            : "color-mix(in oklab, var(--ink) 25%, transparent)",
          transition: "border-color 0.3s",
          ...s,
        }} />
      ))}

      {/* Index + primary */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
        <span style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          letterSpacing: "0.12em",
          color: "var(--orange)",
          opacity: isActive ? 1 : 0.7,
          transition: "opacity 0.3s",
        }}>
          {group.index}
        </span>
        {group.isPrimary && (
          <span style={{
            fontFamily: "var(--font-mono)",
            fontSize: "7px",
            letterSpacing: "0.1em",
            color: "var(--orange)",
            border: "0.5px solid var(--orange)",
            padding: "1px 5px",
          }}>
            PRIMARY
          </span>
        )}
      </div>

      {/* Category name */}
      <div style={{
        fontFamily: "var(--font-mono)",
        fontSize: "15px",
        letterSpacing: "0.06em",
        color: "var(--ink)",
        textTransform: "uppercase",
        fontWeight: 500,
        marginBottom: "14px",
        lineHeight: 1.25,
      }}>
        {group.label}
      </div>

      {/* Hairline */}
      <div style={{
        height: "0.5px",
        backgroundColor: isActive
          ? "color-mix(in oklab, var(--orange) 35%, transparent)"
          : "color-mix(in oklab, var(--ink) 18%, transparent)",
        marginBottom: "12px",
        transition: "background-color 0.3s",
      }} />

      {/* Items */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        {group.items.map((item) => (
          <span key={item} style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wide)",
            color: "var(--ink)",
            padding: "3px 9px",
            border: `0.5px solid ${isActive
              ? "color-mix(in oklab, var(--orange) 40%, transparent)"
              : "color-mix(in oklab, var(--ink) 18%, transparent)"}`,
            transition: "border-color 0.3s",
          }}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function OptionAC_Mobile() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [nodeYs, setNodeYs] = useState<number[]>([]);
  const [spineHeight, setSpineHeight] = useState(800);
  const [reducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  // Measure card positions for SVG spine nodes
  const measure = useCallback(() => {
    const col = scrollRef.current;
    if (!col) return;
    setSpineHeight(col.scrollHeight);
    const colTop = col.getBoundingClientRect().top + (col.scrollTop ?? 0);
    setNodeYs(
      cardRefs.current.map((el) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return r.top + (col.scrollTop ?? 0) - colTop + 28; // top of card + offset
      })
    );
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (scrollRef.current) ro.observe(scrollRef.current);
    return () => ro.disconnect();
  }, [measure]);

  // IntersectionObserver: mark which card is most in view
  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
    if (!cards.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        // Pick the entry with the highest intersection ratio
        let best = -1;
        let bestRatio = -1;
        entries.forEach((entry) => {
          const idx = cards.indexOf(entry.target as HTMLDivElement);
          if (idx !== -1 && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            best = idx;
          }
        });
        if (best !== -1) setActiveIndex(best);
      },
      {
        root: scrollRef.current,
        threshold: [0, 0.25, 0.5, 0.75, 1],
      }
    );

    cards.forEach((c) => obs.observe(c));
    return () => obs.disconnect();
  }, []);

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "center", alignItems: "flex-start", overflow: "hidden" }}>
      {/* Phone frame */}
      <div style={{
        width: 390,
        height: "100%",
        position: "relative",
        borderLeft: "0.5px solid color-mix(in oklab, var(--ink) 15%, transparent)",
        borderRight: "0.5px solid color-mix(in oklab, var(--ink) 15%, transparent)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}>
        {/* Phone top bar */}
        <div style={{
          flexShrink: 0,
          height: 44,
          borderBottom: "0.5px solid color-mix(in oklab, var(--ink) 12%, transparent)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}>
          <span style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            color: "var(--orange)",
            letterSpacing: "0.1em",
          }}>
            FIG. 06 · STACK
          </span>
        </div>

        {/* Scrollable content */}
        <div
          ref={scrollRef}
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            WebkitOverflowScrolling: "touch",
            scrollSnapType: "none",
          } as React.CSSProperties}
          onScroll={measure}
        >
          {/* Spec plate */}
          <div style={{ padding: "20px 20px 12px" }}>
            <div style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-label)",
              letterSpacing: "0.12em",
              color: "var(--orange)",
              marginBottom: "6px",
              textTransform: "uppercase",
            }}>
              PCB MANIFEST · ENG-001
            </div>
            <div style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-label)",
              color: "var(--ink)",
              opacity: 0.45,
              letterSpacing: "0.07em",
            }}>
              5 SUBSYSTEMS · 28 COMPONENTS
            </div>
          </div>

          {/* Spine + cards row */}
          <div style={{ display: "flex", padding: "0 20px 24px" }}>

            {/* Left: SVG circuit spine */}
            <div style={{ width: 24, flexShrink: 0, position: "relative" }}>
              <svg
                width={24}
                height={spineHeight}
                style={{ position: "absolute", top: 0, left: 0 }}
                aria-hidden="true"
              >
                {/* Vertical trace */}
                <line
                  x1={12} y1={0} x2={12} y2={spineHeight}
                  stroke="var(--ink)"
                  strokeWidth={1}
                  opacity={0.15}
                />
                {/* Node for each card */}
                {nodeYs.map((y, i) => (
                  <g key={i}>
                    {/* Outer ring */}
                    <circle
                      cx={12} cy={y} r={6}
                      fill="none"
                      stroke={activeIndex === i ? "var(--orange)" : "var(--ink)"}
                      strokeWidth={0.5}
                      opacity={activeIndex === i ? 0.8 : 0.3}
                      style={{ transition: "stroke 0.3s, opacity 0.3s" }}
                    />
                    {/* Inner fill */}
                    <circle
                      cx={12} cy={y} r={3}
                      fill={activeIndex === i ? "var(--orange)" : "var(--ink)"}
                      opacity={activeIndex === i ? 0.9 : 0.2}
                      style={{ transition: "fill 0.3s, opacity 0.3s" }}
                    />
                  </g>
                ))}
              </svg>

              {/* Traveling orange dot on load */}
              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: 8,
                    top: 4,
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: "var(--orange)",
                    animation: "travel-dot 1.6s ease-out forwards",
                  }}
                />
              )}
            </div>

            {/* Right: card stack */}
            <div style={{ flex: 1, paddingLeft: 16 }}>
              {GROUPS.map((group, i) => (
                <MobileCard
                  key={group.index}
                  group={group}
                  isActive={activeIndex === i}
                  cardRef={(el) => { cardRefs.current[i] = el; }}
                />
              ))}

              {/* Certifications */}
              <div style={{
                border: "0.5px solid color-mix(in oklab, var(--ink) 22%, transparent)",
                outline: "0.5px solid color-mix(in oklab, var(--ink) 10%, transparent)",
                outlineOffset: "3px",
                padding: "18px",
                position: "relative",
              }}>
                {[
                  { top: 0, left: 0, borderTop: "0.5px solid", borderLeft: "0.5px solid" },
                  { top: 0, right: 0, borderTop: "0.5px solid", borderRight: "0.5px solid" },
                  { bottom: 0, left: 0, borderBottom: "0.5px solid", borderLeft: "0.5px solid" },
                  { bottom: 0, right: 0, borderBottom: "0.5px solid", borderRight: "0.5px solid" },
                ].map((s, i) => (
                  <span key={i} style={{
                    position: "absolute", width: 8, height: 8,
                    borderColor: "color-mix(in oklab, var(--ink) 25%, transparent)", ...s,
                  }} />
                ))}
                <div style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--fs-mono-label)",
                  letterSpacing: "0.1em",
                  color: "var(--orange)",
                  textTransform: "uppercase",
                  marginBottom: "12px",
                }}>
                  FIELD CERTIFICATIONS · {CERTS.length}
                </div>
                {CERTS.map((cert) => (
                  <div key={cert} style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--fs-mono-label)",
                    letterSpacing: "var(--tracking-wide)",
                    color: "var(--ink)",
                    opacity: 0.65,
                    textTransform: "uppercase",
                    marginBottom: "8px",
                    display: "flex",
                    gap: "6px",
                  }}>
                    <span style={{ color: "var(--orange)", opacity: 0.6 }}>≡</span>
                    {cert}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
