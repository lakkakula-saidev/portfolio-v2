"use client";
/**
 * Stack page — desktop scene
 *
 * CSS 3D arc of cards (crisp DOM text, no WebGL label issues)
 * Three.js canvas behind renders thin connection lines between neighbors
 * Mouse drives CSS rotateX/Y tilt on card group AND Three.js camera simultaneously
 * Hover: card surges forward in Z, adjacent lines glow orange, others dim
 */
import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// ── Data ──────────────────────────────────────────────────────────────────────
const GROUPS = [
  { index: "01", label: "LANGUAGES",         items: ["TypeScript", "Python", "Kotlin", "Dart", "SQL", "Java"] },
  { index: "02", label: "AI & ML",           isPrimary: true, items: ["RAG pipelines", "LangChain", "OpenAI APIs", "Scikit-learn", "NumPy", "Agentic AI"] },
  { index: "03", label: "CLOUD & DEVOPS",    items: ["AWS", "Azure", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux"] },
  { index: "04", label: "BACKEND",           items: ["Spring Boot", "NestJS", "FastAPI", "Node.js", "gRPC"] },
  { index: "05", label: "FRONTEND & MOBILE", items: ["React", "Flutter", "Zustand", "TanStack Query", "Tailwind"] },
];

// CSS 3D arc: each card's translateX, base translateZ, rotateY
const ARC_CSS = [
  { tx: -490, tz: -140, ry:  20 },
  { tx: -245, tz:   30, ry:   8 },
  { tx:    0, tz:  130, ry:   0 }, // center — closest
  { tx:  245, tz:   30, ry:  -8 },
  { tx:  490, tz: -140, ry: -20 },
];

// Matching arc in Three.js world units (decorative — lines only)
const ARC_3D: [number, number, number][] = [
  [-4.6, 0, -0.9],
  [-2.3, 0,  0.2],
  [ 0.0, 0,  0.8],
  [ 2.3, 0,  0.2],
  [ 4.6, 0, -0.9],
];

// ── Mood helper ───────────────────────────────────────────────────────────────
function useMood() {
  const [mood, setMood] = useState("daylight");
  useEffect(() => {
    const get = () => {
      const a = document.documentElement.getAttribute("data-mood");
      return a === "midnight" || a === "blueprint" ? a : "daylight";
    };
    setMood(get());
    const mo = new MutationObserver(() => setMood(get()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mood"] });
    return () => mo.disconnect();
  }, []);
  return mood;
}

// ── Three.js: camera follows mouse ────────────────────────────────────────────
function CameraRig({ mouseRef }: { mouseRef: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree();
  useFrame(() => {
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouseRef.current.x * 1.6, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, mouseRef.current.y * 0.5 + 0.3, 0.05);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

// ── Three.js: connection lines between adjacent cards ─────────────────────────
function ConnectionLines({ hoveredIndex, mood }: { hoveredIndex: number | null; mood: string }) {
  const baseColor = mood === "blueprint" ? "#FFB45A" : mood === "midnight" ? "#5070A0" : "#2A2010";

  const lines = useMemo(() =>
    ARC_3D.slice(0, -1).map((pos, i) => {
      const next = ARC_3D[i + 1];
      const pts = [new THREE.Vector3(...pos), new THREE.Vector3(...next)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: baseColor, transparent: true, opacity: 0.22 });
      return new THREE.Line(geo, mat);
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [baseColor]);

  // Reactively update line colors based on hover
  lines.forEach((line, i) => {
    const active = hoveredIndex === i || hoveredIndex === i + 1;
    const mat = line.material as THREE.LineBasicMaterial;
    mat.color.set(active ? "#C8551B" : baseColor);
    mat.opacity = active ? 0.85 : 0.22;
  });

  return <>{lines.map((l, i) => <primitive key={i} object={l} />)}</>;
}

// ── CSS card ──────────────────────────────────────────────────────────────────
function Card({
  group,
  arc,
  index,
  isHovered,
  isDimmed,
  onEnter,
  onLeave,
}: {
  group: typeof GROUPS[0];
  arc: typeof ARC_CSS[0];
  index: number;
  isHovered: boolean;
  isDimmed: boolean;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const scale = index === 2 ? 1.05 : 1;
  const zBoost = isHovered ? 70 : 0;

  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        position: "absolute",
        width: 210,
        top: -160,
        left: -105,
        transformStyle: "preserve-3d",
        transform: `translateX(${arc.tx}px) translateZ(${arc.tz + zBoost}px) rotateY(${arc.ry}deg) scale(${scale})`,
        transition: "transform 0.28s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.2s",
        opacity: isDimmed ? 0.35 : 1,
        pointerEvents: "auto",
        cursor: "default",
        border: `0.5px solid ${isHovered ? "var(--orange)" : "color-mix(in oklab, var(--ink) 22%, transparent)"}`,
        backgroundColor: isHovered
          ? "color-mix(in srgb, var(--paper) 97%, transparent)"
          : "color-mix(in srgb, var(--paper) 84%, transparent)",
        backdropFilter: "blur(18px)",
        boxShadow: isHovered
          ? "0 24px 64px color-mix(in srgb, var(--ink) 22%, transparent)"
          : "0 8px 28px color-mix(in srgb, var(--ink) 8%, transparent)",
        padding: "22px",
      }}
    >
      {/* Corner registration marks */}
      {(() => {
        const bv = `0.5px solid ${isHovered ? "var(--orange)" : "color-mix(in oklab, var(--ink) 30%, transparent)"}`;
        return [
          { top: 0, left: 0, borderTop: bv, borderLeft: bv },
          { top: 0, right: 0, borderTop: bv, borderRight: bv },
          { bottom: 0, left: 0, borderBottom: bv, borderLeft: bv },
          { bottom: 0, right: 0, borderBottom: bv, borderRight: bv },
        ].map((s, ci) => (
          <span key={ci} style={{
            position: "absolute",
            width: 8, height: 8,
            opacity: isHovered ? 1 : 0.65,
            transition: "border-color 0.2s, opacity 0.2s",
            ...s,
          }} />
        ));
      })()}

      {/* Index + primary badge */}
      <div style={{ display: "flex", alignItems: "center", gap: "7px", marginBottom: "9px" }}>
        <span style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          letterSpacing: "0.12em",
          color: "var(--orange)",
          opacity: 0.85,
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
            opacity: 0.8,
          }}>
            PRIMARY
          </span>
        )}
      </div>

      {/* Category name — dominant element */}
      <div style={{
        fontFamily: "var(--font-mono)",
        fontSize: "14px",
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
        backgroundColor: isHovered
          ? "color-mix(in oklab, var(--orange) 40%, transparent)"
          : "color-mix(in oklab, var(--ink) 18%, transparent)",
        marginBottom: "12px",
        transition: "background-color 0.2s",
      }} />

      {/* Items */}
      <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
        {group.items.map((item) => (
          <div key={item} style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wide)",
            color: "var(--ink)",
            opacity: isHovered ? 1 : 0.75,
            display: "flex",
            alignItems: "center",
            gap: "7px",
            transition: "opacity 0.2s",
          }}>
            <span style={{
              width: 4, height: 4,
              borderRadius: "50%",
              backgroundColor: isHovered ? "var(--orange)" : "var(--ink)",
              opacity: isHovered ? 1 : 0.55,
              flexShrink: 0,
              transition: "background-color 0.2s, opacity 0.2s",
            }} />
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Root export ───────────────────────────────────────────────────────────────
export default function StackScene() {
  const cssGroupRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<number | null>(null);
  const mood = useMood();

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height * 2 - 1);
    mouseRef.current = { x: nx, y: ny };

    if (cssGroupRef.current) {
      const rotX = ny * 3.5;
      const rotY = nx * 4.5;
      cssGroupRef.current.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    }
  }

  function handleMouseLeave() {
    mouseRef.current = { x: 0, y: 0 };
    if (cssGroupRef.current) {
      cssGroupRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    }
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ width: "100%", height: "100%", position: "relative" }}
    >
      {/* Three.js layer: connection lines + camera parallax */}
      <Canvas
        camera={{ fov: 52, position: [0, 0.3, 10] }}
        gl={{ antialias: true }}
        style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }}
      >
        <ambientLight intensity={0.4} />
        <CameraRig mouseRef={mouseRef} />
        <ConnectionLines hoveredIndex={hovered} mood={mood} />
      </Canvas>

      {/* Header overlay — max-width container matching work page margins */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, pointerEvents: "none", zIndex: 2 }}>
        <div style={{ maxWidth: "var(--max-w)", margin: "0 auto", position: "relative" }}>
          {/* Corner annotation */}
          <div aria-hidden style={{ position: "absolute", top: "calc(48px + var(--space-5))", right: "var(--margin-desk)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", color: "rgba(200,85,27,0.55)", letterSpacing: "var(--tracking-wider)", textAlign: "right", lineHeight: "var(--leading-loose)" }}>
            PCB MANIFEST<br />
            5 SUBSYSTEMS · 28 COMPONENTS<br />
            2026
          </div>
          {/* Page header */}
          <div style={{ paddingTop: "calc(48px + var(--space-7))", paddingLeft: "var(--margin-desk)" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", color: "var(--ink-2)", marginBottom: "var(--space-3)" }}>
              PARTS MANIFEST
            </div>
            <h1 style={{ fontSize: "var(--fs-h1)", fontWeight: 700, lineHeight: "var(--leading-display)", letterSpacing: "var(--tracking-tight)", margin: 0 }}>
              Stack
            </h1>
          </div>
        </div>
      </div>

      {/* CSS 3D layer: arc cards */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: "1400px",
          perspectiveOrigin: "50% 48%",
          pointerEvents: "none",
        }}
      >
        <div
          ref={cssGroupRef}
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateX(0deg) rotateY(0deg)",
            transition: "transform 0.1s ease-out",
            position: "relative",
            width: 0,
            height: 0,
          }}
        >
          {GROUPS.map((group, i) => (
            <Card
              key={group.index}
              group={group}
              arc={ARC_CSS[i]}
              index={i}
              isHovered={hovered === i}
              isDimmed={hovered !== null && hovered !== i}
              onEnter={() => setHovered(i)}
              onLeave={() => setHovered(null)}
            />
          ))}
        </div>
      </div>

      {/* Hover label: category name centred at bottom */}
      <div style={{
        position: "absolute",
        bottom: "var(--space-6)",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 2,
        pointerEvents: "none",
        opacity: hovered !== null ? 1 : 0,
        transition: "opacity 0.18s",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--fs-mono-label)",
        letterSpacing: "var(--tracking-wider)",
        color: "var(--orange)",
        textTransform: "uppercase",
      }}>
        {hovered !== null ? `${GROUPS[hovered].index} · ${GROUPS[hovered].label}` : ""}
      </div>
    </div>
  );
}
