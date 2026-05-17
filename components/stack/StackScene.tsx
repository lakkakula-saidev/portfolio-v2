"use client";
import { useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import SolarStarField from "./SolarStarField";
import Chip from "@/components/primitives/Chip";

// ── Mood system ──────────────────────────────────────────────────────────────
type Mood = "daylight" | "midnight" | "blueprint";

function readMoodAttr(): Mood {
  const attr = document.documentElement.getAttribute("data-mood");
  return attr === "midnight" || attr === "blueprint" ? attr : "daylight";
}

function useMood(): Mood {
  const [mood, setMood] = useState<Mood>(readMoodAttr);
  useEffect(() => {
    const mo = new MutationObserver(() => setMood(readMoodAttr()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mood"] });
    return () => mo.disconnect();
  }, []);
  return mood;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = () => setReduced(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

// ── Panel + cert data ────────────────────────────────────────────────────────
const PANELS = [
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
    index: "01",
    label: "LANGUAGES",
    items: ["TypeScript", "Python", "Kotlin", "Dart", "SQL", "Java"],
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

const CERTS = [
  { cert: "AWS SOLUTIONS ARCHITECT ASSOCIATE", year: "2024" },
  { cert: "IBM RAG & AGENTIC AI", year: "2024" },
  { cert: "MICROSOFT AZURE — PAAS & CONTAINERS", year: "2023" },
];

const DELAYS = [0, 80, 160, 240, 320, 400];

// ── Corner ticks ─────────────────────────────────────────────────────────────
function CornerTicks() {
  const base: React.CSSProperties = {
    position: "absolute",
    width: "6px",
    height: "6px",
    borderStyle: "solid",
    borderColor: "rgba(241,233,214,0.3)",
    borderWidth: "0",
  };
  return (
    <>
      <span style={{ ...base, top: 0, left: 0, borderTopWidth: "1px", borderLeftWidth: "1px" }} />
      <span style={{ ...base, top: 0, right: 0, borderTopWidth: "1px", borderRightWidth: "1px" }} />
      <span style={{ ...base, bottom: 0, left: 0, borderBottomWidth: "1px", borderLeftWidth: "1px" }} />
      <span style={{ ...base, bottom: 0, right: 0, borderBottomWidth: "1px", borderRightWidth: "1px" }} />
    </>
  );
}

// ── Skill panel ──────────────────────────────────────────────────────────────
interface PanelProps {
  index: string;
  label: string;
  isPrimary?: boolean;
  items: string[];
  visible: boolean;
  dur: string;
  delay: number;
  gridColumn?: string;
}

function SkillPanel({ index, label, isPrimary, items, visible, dur, delay, gridColumn }: PanelProps) {
  return (
    <div
      style={{
        position: "relative",
        gridColumn,
        background: "rgba(22,24,28,0.88)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        border: "1px solid rgba(241,233,214,0.12)",
        padding: "16px 18px",
        borderRadius: "2px",
        pointerEvents: "auto",
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateX(-24px)",
        transition: `opacity ${dur} ease-out ${delay}ms, transform ${dur} ease-out ${delay}ms`,
      }}
    >
      <CornerTicks />
      {/* Header */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          letterSpacing: "0.12em",
          color: "rgba(241,233,214,0.55)",
          textTransform: "uppercase",
          marginBottom: "12px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        {index} · {label}
        {isPrimary && (
          <span style={{ color: "#C8551B", fontSize: "11px" }}>◈</span>
        )}
      </div>
      {/* Chips */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        {items.map((item) => (
          <Chip key={item} label={item} />
        ))}
      </div>
    </div>
  );
}

// ── Cert panel ───────────────────────────────────────────────────────────────
interface CertPanelProps {
  visible: boolean;
  dur: string;
  delay: number;
}

function CertPanel({ visible, dur, delay }: CertPanelProps) {
  return (
    <div
      style={{
        position: "relative",
        background: "rgba(22,24,28,0.88)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        border: "1px solid rgba(200,144,74,0.25)",
        padding: "16px 18px",
        borderRadius: "2px",
        pointerEvents: "auto",
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateX(-24px)",
        transition: `opacity ${dur} ease-out ${delay}ms, transform ${dur} ease-out ${delay}ms`,
      }}
    >
      <CornerTicks />
      {/* Header */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          letterSpacing: "0.12em",
          color: "#C8904A",
          textTransform: "uppercase",
          marginBottom: "12px",
        }}
      >
        06 · CERTIFICATIONS
      </div>
      {/* Cert list */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {CERTS.map(({ cert, year }) => (
          <div key={cert}>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "9px",
                letterSpacing: "0.08em",
                color: "rgba(241,233,214,0.85)",
                textTransform: "uppercase",
              }}
            >
              ≡ {cert}
            </div>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "8px",
                letterSpacing: "0.06em",
                color: "#C8904A",
                marginTop: "2px",
              }}
            >
              VERIFIED · {year}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Ringed planet (Three.js, no Html) ────────────────────────────────────────
function RingedPlanet({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.y += delta * ((Math.PI * 2) / 200);
  });

  return (
    <group ref={groupRef} position={[3.5, -0.5, 0]}>
      {/* Planet sphere */}
      <mesh>
        <sphereGeometry args={[3, 48, 48]} />
        <meshStandardMaterial
          color="#4A5A8A"
          emissive="#2A3A6A"
          emissiveIntensity={0.08}
          roughness={0.7}
          metalness={0.15}
        />
      </mesh>
      {/* Flat disc ring — RingGeometry for correct planetary appearance */}
      <mesh rotation-x={Math.PI * 0.42}>
        <ringGeometry args={[3.8, 4.6, 64]} />
        <meshStandardMaterial
          color="#C8904A"
          emissive="#C8904A"
          emissiveIntensity={0.12}
          roughness={0.4}
          metalness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// ── Root scene ────────────────────────────────────────────────────────────────
export default function StackScene() {
  const mood = useMood();
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  const dur = reducedMotion ? "0ms" : "500ms";

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", background: "#16181C" }}>
      {/* 3D atmosphere — pure geometry, zero Html */}
      <Canvas
        camera={{ fov: 50, position: [0, 0, 12] }}
        gl={{ antialias: true }}
        style={{ position: "absolute", inset: 0 }}
      >
        <ambientLight intensity={0.25} />
        <pointLight position={[-6, 4, 6]} color="#E07030" intensity={1.4} distance={30} decay={2} />
        <SolarStarField mood={mood} />
        <RingedPlanet reducedMotion={reducedMotion} />
      </Canvas>

      {/* DOM overlay — data-mood="midnight" forces Chip CSS vars to dark palette */}
      <div
        data-mood="midnight"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          padding: "48px 40px",
        }}
      >
        {/* Row 1: AI & ML (2 cols) · Cloud & DevOps · Languages */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "12px",
            maxWidth: "680px",
            marginBottom: "12px",
          }}
        >
          <SkillPanel
            {...PANELS[0]}
            visible={visible}
            dur={dur}
            delay={DELAYS[0]}
            gridColumn="1 / 3"
          />
          <SkillPanel {...PANELS[1]} visible={visible} dur={dur} delay={DELAYS[1]} />
          <SkillPanel {...PANELS[2]} visible={visible} dur={dur} delay={DELAYS[2]} />
        </div>

        {/* Row 2: Backend · Frontend & Mobile · Certifications */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "12px",
            maxWidth: "680px",
          }}
        >
          <SkillPanel {...PANELS[3]} visible={visible} dur={dur} delay={DELAYS[3]} />
          <SkillPanel {...PANELS[4]} visible={visible} dur={dur} delay={DELAYS[4]} />
          <CertPanel visible={visible} dur={dur} delay={DELAYS[5]} />
        </div>
      </div>
    </div>
  );
}
