"use client";
import { useRef, useEffect, useState } from "react";

const GROUPS = [
  {
    index: "01",
    label: "LANGUAGES",
    items: ["TypeScript", "Python", "Kotlin", "Dart", "SQL", "Java"],
  },
  {
    index: "02",
    label: "AI & ML",
    isPrimary: true,
    items: ["RAG pipelines", "LangChain", "OpenAI APIs", "Scikit-learn", "NumPy", "Agentic AI"],
  },
  {
    index: "03",
    label: "CLOUD & DEVOPS",
    items: ["AWS", "Azure", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux"],
  },
  {
    index: "04",
    label: "BACKEND",
    items: ["Spring Boot", "NestJS", "FastAPI", "Node.js", "gRPC"],
  },
  {
    index: "05",
    label: "FRONTEND & MOBILE",
    items: ["React", "Flutter", "Zustand", "TanStack Query", "Tailwind"],
  },
];

export default function OptionA() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [reducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    const grid = gridRef.current;
    if (!container || !grid) return;

    function onMouseMove(e: MouseEvent) {
      const rect = container!.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);  // -1 to 1
      const dy = (e.clientY - cy) / (rect.height / 2); // -1 to 1
      const rotX = 22 - dy * 5;  // base 22° tilted, ±5
      const rotY = dx * 6;       // ±6°
      grid!.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    }

    function onMouseLeave() {
      grid!.style.transform = "rotateX(22deg) rotateY(0deg)";
    }

    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseleave", onMouseLeave);
    return () => {
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: "1400px",
        perspectiveOrigin: "50% 40%",
        overflow: "hidden",
      }}
    >
      <div
        ref={gridRef}
        style={{
          transformStyle: "preserve-3d",
          transform: "rotateX(22deg) rotateY(0deg)",
          transition: reducedMotion ? "none" : "transform 0.12s ease-out",
          display: "grid",
          gridTemplateColumns: "repeat(3, 260px)",
          gridTemplateRows: "repeat(2, auto)",
          gap: "16px",
        }}
      >
        {GROUPS.map((group, i) => (
          <div
            key={group.index}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            style={{
              gridColumn: i === 3 ? "1 / 2" : i === 4 ? "2 / 3" : undefined,
              gridRow: i >= 3 ? "2" : "1",
              transformStyle: "preserve-3d",
              transform: hovered === i && !reducedMotion
                ? "translateZ(48px) rotateX(-4deg)"
                : "translateZ(0px)",
              transition: "transform 0.2s ease-out, box-shadow 0.2s ease-out",
              border: `0.5px solid ${hovered === i ? "var(--orange)" : "color-mix(in oklab, var(--ink) 25%, transparent)"}`,
              backgroundColor: hovered === i
                ? "color-mix(in srgb, var(--paper) 96%, transparent)"
                : "color-mix(in srgb, var(--paper) 88%, transparent)",
              backdropFilter: "blur(12px)",
              padding: "24px",
              cursor: "default",
              boxShadow: hovered === i
                ? "0 20px 60px color-mix(in srgb, var(--ink) 18%, transparent)"
                : "0 8px 32px color-mix(in srgb, var(--ink) 8%, transparent)",
            }}
          >
            {/* Index + primary badge */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "10px",
            }}>
              <span style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--fs-mono-label)",
                letterSpacing: "var(--tracking-wider)",
                color: "var(--orange)",
                opacity: 0.8,
              }}>
                {group.index}
              </span>
              {group.isPrimary && (
                <span style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "8px",
                  letterSpacing: "0.12em",
                  color: "var(--orange)",
                  border: "0.5px solid var(--orange)",
                  padding: "1px 5px",
                  opacity: 0.8,
                }}>
                  PRIMARY
                </span>
              )}
            </div>

            {/* Category name — the headline */}
            <div style={{
              fontFamily: "var(--font-mono)",
              fontSize: "15px",
              letterSpacing: "0.06em",
              color: "var(--ink)",
              textTransform: "uppercase",
              fontWeight: 500,
              marginBottom: "16px",
              lineHeight: 1.2,
            }}>
              {group.label}
            </div>

            {/* Hairline rule */}
            <div style={{
              height: "0.5px",
              backgroundColor: "color-mix(in oklab, var(--ink) 20%, transparent)",
              marginBottom: "14px",
            }} />

            {/* Items */}
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              {group.items.map((item) => (
                <div key={item} style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--fs-mono-label)",
                  letterSpacing: "var(--tracking-wide)",
                  color: "var(--ink)",
                  opacity: 0.65,
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}>
                  <span style={{
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    backgroundColor: hovered === i ? "var(--orange)" : "var(--ink)",
                    opacity: hovered === i ? 1 : 0.3,
                    flexShrink: 0,
                    transition: "background-color 0.2s",
                  }} />
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
