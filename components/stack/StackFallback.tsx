"use client";
/**
 * Stack page — mobile / SSR fallback
 *
 * Single-column vertical scroll, SVG circuit spine on the left
 * IntersectionObserver: card in viewport → spine node + card border go orange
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
      {(() => {
        const bv = `0.5px solid ${isActive
          ? "color-mix(in oklab, var(--orange) 60%, transparent)"
          : "color-mix(in oklab, var(--ink) 25%, transparent)"}`;
        return [
          { top: 0, left: 0, borderTop: bv, borderLeft: bv },
          { top: 0, right: 0, borderTop: bv, borderRight: bv },
          { bottom: 0, left: 0, borderBottom: bv, borderLeft: bv },
          { bottom: 0, right: 0, borderBottom: bv, borderRight: bv },
        ].map((s, i) => (
          <span key={i} style={{
            position: "absolute",
            width: 8, height: 8,
            transition: "border-color 0.3s",
            ...s,
          }} />
        ));
      })()}

      {/* Index + primary badge */}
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

// ── Root export ───────────────────────────────────────────────────────────────
export default function StackFallback() {
  const spineWrapRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [nodeYs, setNodeYs] = useState<number[]>([]);
  const [spineHeight, setSpineHeight] = useState(800);
  const [reducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  // Measure spine node positions relative to spine wrapper
  const measure = useCallback(() => {
    const spineWrap = spineWrapRef.current;
    if (!spineWrap) return;
    setSpineHeight(spineWrap.scrollHeight);
    const spineTop = spineWrap.getBoundingClientRect().top + window.scrollY;
    setNodeYs(
      cardRefs.current.map((el) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return r.top + window.scrollY - spineTop + 28;
      })
    );
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (spineWrapRef.current) ro.observe(spineWrapRef.current);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", measure);
    };
  }, [measure]);

  // IntersectionObserver: mark which card is most in viewport
  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
    if (!cards.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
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
        root: null, // observe against viewport
        threshold: [0, 0.25, 0.5, 0.75, 1],
      }
    );

    cards.forEach((c) => obs.observe(c));
    return () => obs.disconnect();
  }, []);

  return (
    <div style={{ paddingBottom: "var(--space-10)" }}>
    <div style={{ maxWidth: "var(--max-w)", margin: "0 auto" }}>
      {/* Page header — matches work page spec */}
      <div style={{ padding: "calc(48px + var(--space-7)) var(--margin-desk) var(--space-5)" }}>
        <div style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          letterSpacing: "var(--tracking-wider)",
          color: "var(--ink-2)",
          marginBottom: "var(--space-3)",
        }}>
          PARTS MANIFEST
        </div>
        <h1 style={{
          fontSize: "var(--fs-h1)",
          fontWeight: 700,
          lineHeight: "var(--leading-display)",
          letterSpacing: "var(--tracking-tight)",
          margin: 0,
        }}>
          Stack
        </h1>
      </div>

      {/* Spine + cards row */}
      <div style={{ display: "flex", padding: "0 var(--margin-desk) 24px" }}>

        {/* Left: SVG circuit spine */}
        <div ref={spineWrapRef} style={{ width: 24, flexShrink: 0, position: "relative" }}>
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
                <circle
                  cx={12} cy={y} r={6}
                  fill="none"
                  stroke={activeIndex === i ? "var(--orange)" : "var(--ink)"}
                  strokeWidth={0.5}
                  opacity={activeIndex === i ? 0.8 : 0.3}
                  style={{ transition: "stroke 0.3s, opacity 0.3s" }}
                />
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
            {(() => {
              const bv = "0.5px solid color-mix(in oklab, var(--ink) 25%, transparent)";
              return [
                { top: 0, left: 0, borderTop: bv, borderLeft: bv },
                { top: 0, right: 0, borderTop: bv, borderRight: bv },
                { bottom: 0, left: 0, borderBottom: bv, borderLeft: bv },
                { bottom: 0, right: 0, borderBottom: bv, borderRight: bv },
              ].map((s, i) => (
                <span key={i} style={{ position: "absolute", width: 8, height: 8, ...s }} />
              ));
            })()}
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
  );
}
