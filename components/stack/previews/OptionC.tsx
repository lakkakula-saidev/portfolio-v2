"use client";
import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

const GROUPS = [
  { index: "01", label: "LANGUAGES", items: ["TypeScript", "Python", "Kotlin", "Dart", "SQL", "Java"] },
  { index: "02", label: "AI & ML", isPrimary: true, items: ["RAG pipelines", "LangChain", "OpenAI APIs", "Scikit-learn", "NumPy", "Agentic AI"] },
  { index: "03", label: "CLOUD & DEVOPS", items: ["AWS", "Azure", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux"] },
  { index: "04", label: "BACKEND", items: ["Spring Boot", "NestJS", "FastAPI", "Node.js", "gRPC"] },
  { index: "05", label: "FRONTEND & MOBILE", items: ["React", "Flutter", "Zustand", "TanStack Query", "Tailwind"] },
];

// Cards arranged in a shallow arc: center card closest, sides further back
const CARD_POSITIONS: [number, number, number][] = [
  [-5.2, 0.4, -1.2],
  [-2.6, 0.1,  0.4],
  [ 0.0, 0.2,  1.6], // center — closest to camera
  [ 2.6, 0.1,  0.4],
  [ 5.2, 0.4, -1.2],
];

// ── Connecting lines between adjacent cards ───────────────────────────────────
function ConnectionLines({ hoveredIndex, mood }: { hoveredIndex: number | null; mood: string }) {
  const traceColor = mood === "blueprint" ? "#FFB45A" : mood === "midnight" ? "#6080A0" : "#2A2010";

  const lines = useMemo(() =>
    CARD_POSITIONS.slice(0, -1).map((pos, i) => {
      const next = CARD_POSITIONS[i + 1];
      const pts = [new THREE.Vector3(...pos), new THREE.Vector3(...next)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: traceColor, transparent: true, opacity: 0.2 });
      return new THREE.Line(geo, mat);
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [traceColor]);

  // Update material colors reactively
  lines.forEach((line, i) => {
    const active = hoveredIndex === i || hoveredIndex === i + 1;
    const mat = line.material as THREE.LineBasicMaterial;
    mat.color.set(active ? "#C8551B" : traceColor);
    mat.opacity = active ? 0.75 : 0.2;
  });

  return (
    <>
      {lines.map((line, i) => <primitive key={i} object={line} />)}
    </>
  );
}

// ── Camera follows mouse ──────────────────────────────────────────────────────
function CameraRig({ mouseRef }: { mouseRef: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree();
  useFrame(() => {
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouseRef.current.x * 0.8, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, mouseRef.current.y * 0.4 + 0.5, 0.04);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

// ── Billboard card (Html, no transform — always faces camera) ─────────────────
function BillboardCard({
  group,
  position,
  index,
  isHovered,
  onEnter,
  onLeave,
}: {
  group: typeof GROUPS[0];
  position: [number, number, number];
  index: number;
  isHovered: boolean;
  onEnter: () => void;
  onLeave: () => void;
}) {
  return (
    <Html
      position={position}
      center
      zIndexRange={[10, 20]}
    >
      <div
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        style={{
          width: 220,
          border: `0.5px solid ${isHovered ? "#C8551B" : "color-mix(in oklab, var(--ink) 28%, transparent)"}`,
          backgroundColor: isHovered
            ? "color-mix(in srgb, var(--paper) 96%, transparent)"
            : "color-mix(in srgb, var(--paper) 80%, transparent)",
          backdropFilter: "blur(16px)",
          padding: "20px",
          cursor: "default",
          transition: "border-color 0.2s, background-color 0.2s",
          transform: `scale(${CARD_POSITIONS[index][2] > 0 ? 1 + CARD_POSITIONS[index][2] * 0.06 : 1})`,
          boxShadow: isHovered
            ? "0 12px 40px color-mix(in srgb, var(--ink) 20%, transparent)"
            : "0 4px 20px color-mix(in srgb, var(--ink) 8%, transparent)",
        }}
      >
        {/* Index + primary */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
          <span style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            letterSpacing: "0.1em",
            color: "var(--orange)",
          }}>{group.index}</span>
          {group.isPrimary && (
            <span style={{
              fontFamily: "var(--font-mono)",
              fontSize: "7px",
              color: "var(--orange)",
              border: "0.5px solid var(--orange)",
              padding: "1px 4px",
              letterSpacing: "0.08em",
            }}>PRIMARY</span>
          )}
        </div>

        {/* Category name */}
        <div style={{
          fontFamily: "var(--font-mono)",
          fontSize: "13px",
          letterSpacing: "0.07em",
          color: "var(--ink)",
          textTransform: "uppercase",
          fontWeight: 500,
          marginBottom: "12px",
          lineHeight: 1.2,
        }}>
          {group.label}
        </div>

        {/* Hairline */}
        <div style={{
          height: "0.5px",
          backgroundColor: "color-mix(in oklab, var(--ink) 18%, transparent)",
          marginBottom: "10px",
        }} />

        {/* Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {group.items.map((item) => (
            <div key={item} style={{
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              letterSpacing: "0.06em",
              color: "var(--ink)",
              opacity: 0.65,
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}>
              <span style={{
                width: 3,
                height: 3,
                borderRadius: "50%",
                backgroundColor: isHovered ? "var(--orange)" : "var(--ink)",
                opacity: isHovered ? 1 : 0.3,
                flexShrink: 0,
                transition: "background-color 0.2s",
              }} />
              {item}
            </div>
          ))}
        </div>
      </div>
    </Html>
  );
}

// ── Scene (inside Canvas) ─────────────────────────────────────────────────────
function Scene({
  mouseRef,
  hoveredIndex,
  setHoveredIndex,
  mood,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  hoveredIndex: number | null;
  setHoveredIndex: (i: number | null) => void;
  mood: string;
}) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[3, 4, 5]} intensity={1.2} />
      <CameraRig mouseRef={mouseRef} />
      <ConnectionLines hoveredIndex={hoveredIndex} mood={mood} />
      {GROUPS.map((group, i) => (
        <BillboardCard
          key={group.index}
          group={group}
          position={CARD_POSITIONS[i]}
          index={i}
          isHovered={hoveredIndex === i}
          onEnter={() => setHoveredIndex(i)}
          onLeave={() => setHoveredIndex(null)}
        />
      ))}
    </>
  );
}

// ── Root export ───────────────────────────────────────────────────────────────
export default function OptionC() {
  const mouseRef = useRef({ x: 0, y: 0 });
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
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

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseRef.current.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
  }

  return (
    <div
      style={{ width: "100%", height: "100%", position: "relative" }}
      onMouseMove={handleMouseMove}
    >
      <Canvas
        camera={{ fov: 55, position: [0, 0.5, 9] }}
        gl={{ antialias: true }}
        style={{ position: "absolute", inset: 0 }}
      >
        <Scene
          mouseRef={mouseRef}
          hoveredIndex={hoveredIndex}
          setHoveredIndex={setHoveredIndex}
          mood={mood}
        />
      </Canvas>
    </div>
  );
}
