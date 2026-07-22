"use client";
import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Background: drifting circuit trace lines ──────────────────────────────────
const LINE_COUNT = 18;
const seeded = (s: number) => {
  let v = s;
  return () => { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; };
};

function CircuitLines({ mood }: { mood: string }) {
  const rand = seeded(42);

  const traceColor = mood === "midnight" ? "#A0B0C8"
    : mood === "blueprint" ? "#FFB45A"
    : "#3A3020";

  const { segments, lines } = useMemo(() => {
    const r = seeded(42);
    const segs = Array.from({ length: LINE_COUNT }, () => ({
      y: (r() - 0.5) * 10,
      x0: (r() - 0.5) * 20,
      len: 1 + r() * 5,
      speed: 0.003 + r() * 0.004,
    }));
    const ls = segs.map((seg) => {
      const pts = [new THREE.Vector3(seg.x0, seg.y, 0), new THREE.Vector3(seg.x0 + seg.len, seg.y, 0)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: traceColor, transparent: true, opacity: 0.18 });
      return new THREE.Line(geo, mat);
    });
    return { segments: segs, lines: ls };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [traceColor]);

  useFrame(() => {
    lines.forEach((line, i) => {
      line.position.x -= segments[i].speed;
      if (line.position.x < -14) line.position.x += 26;
    });
  });

  return (
    <group>
      {lines.map((line, i) => <primitive key={i} object={line} />)}
    </group>
  );
}

// ── DOM card ──────────────────────────────────────────────────────────────────
const GROUPS = [
  { index: "01", label: "LANGUAGES", items: ["TypeScript", "Python", "Kotlin", "Dart", "SQL", "Java"] },
  { index: "02", label: "AI & ML", isPrimary: true, items: ["RAG pipelines", "LangChain", "OpenAI APIs", "Scikit-learn", "NumPy", "Agentic AI"] },
  { index: "03", label: "CLOUD & DEVOPS", items: ["AWS", "Azure", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux"] },
  { index: "04", label: "BACKEND", items: ["Spring Boot", "NestJS", "FastAPI", "Node.js", "gRPC"] },
  { index: "05", label: "FRONTEND & MOBILE", items: ["React", "Flutter", "Zustand", "TanStack Query", "Tailwind"] },
];

function readMood() {
  const a = typeof document !== "undefined" ? document.documentElement.getAttribute("data-mood") : null;
  return a === "midnight" || a === "blueprint" ? a : "daylight";
}

export default function OptionB() {
  const [hovered, setHovered] = useState<number | null>(null);
  const mood = readMood();

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      {/* Three.js ambient background */}
      <Canvas
        camera={{ fov: 50, position: [0, 0, 8] }}
        gl={{ antialias: true }}
        style={{ position: "absolute", inset: 0 }}
      >
        <ambientLight intensity={0.4} />
        <CircuitLines mood={mood} />
      </Canvas>

      {/* DOM card grid over the canvas */}
      <div style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 240px)",
          gap: "12px",
          maxWidth: 760,
        }}>
          {GROUPS.map((group, i) => {
            const active = hovered === i;
            return (
              <div
                key={group.index}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  gridColumn: i === 3 ? "1 / 2" : i === 4 ? "2 / 3" : undefined,
                  gridRow: i >= 3 ? "2" : "1",
                  border: `0.5px solid ${active ? "var(--orange)" : "color-mix(in oklab, var(--ink) 22%, transparent)"}`,
                  backgroundColor: "color-mix(in srgb, var(--paper) 82%, transparent)",
                  backdropFilter: "blur(16px)",
                  padding: "20px",
                  cursor: "default",
                  transition: "border-color 0.15s, transform 0.15s",
                  transform: active ? "translateY(-4px)" : "none",
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "8px" }}>
                  <span style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--fs-mono-label)",
                    color: "var(--orange)",
                    letterSpacing: "0.1em",
                  }}>{group.index}</span>
                  {group.isPrimary && (
                    <span style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "8px",
                      color: "var(--orange)",
                      border: "0.5px solid var(--orange)",
                      padding: "1px 4px",
                    }}>PRIMARY</span>
                  )}
                </div>

                <div style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "13px",
                  letterSpacing: "0.07em",
                  color: "var(--ink)",
                  textTransform: "uppercase",
                  marginBottom: "12px",
                  fontWeight: 500,
                }}>
                  {group.label}
                </div>

                <div style={{
                  height: "0.5px",
                  backgroundColor: "color-mix(in oklab, var(--ink) 18%, transparent)",
                  marginBottom: "10px",
                }}/>

                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  {group.items.map((item) => (
                    <div key={item} style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "var(--fs-mono-label)",
                      color: "var(--ink)",
                      opacity: 0.6,
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}>
                      <span style={{
                        width: 3, height: 3,
                        borderRadius: "50%",
                        backgroundColor: active ? "var(--orange)" : "var(--ink)",
                        opacity: active ? 0.9 : 0.35,
                        flexShrink: 0,
                        transition: "background-color 0.15s",
                      }}/>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
