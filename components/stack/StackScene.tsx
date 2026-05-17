"use client";
import { useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Grid } from "@react-three/drei";
import * as THREE from "three";
import StackPlane from "./StackPlane";
import StackCertPanel from "./StackCertPanel";

// ── Mood system ─────────────────────────────────────────────────────────────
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

// ── Data ────────────────────────────────────────────────────────────────────
const GROUPS = [
  {
    index: 0,
    displayIndex: "01",
    label: "LANGUAGES",
    items: ["TypeScript", "Python", "Kotlin", "Dart", "SQL", "Java"],
    isPrimary: false,
    position: [-3.5, 0, 0.5] as [number, number, number],
  },
  {
    index: 1,
    displayIndex: "02",
    label: "AI & ML",
    items: ["RAG pipelines", "LangChain", "OpenAI APIs", "Scikit-learn", "NumPy", "Agentic AI"],
    isPrimary: true,
    position: [0, 0, 1.5] as [number, number, number],
  },
  {
    index: 2,
    displayIndex: "03",
    label: "CLOUD & DEVOPS",
    items: ["AWS", "Azure", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux"],
    isPrimary: false,
    position: [-3.2, 0, -1.5] as [number, number, number],
  },
  {
    index: 3,
    displayIndex: "04",
    label: "BACKEND",
    items: ["Spring Boot", "NestJS", "FastAPI", "Node.js", "gRPC"],
    isPrimary: false,
    position: [3.2, 0, -1.5] as [number, number, number],
  },
  {
    index: 4,
    displayIndex: "05",
    label: "FRONTEND & MOBILE",
    items: ["React", "Flutter", "Zustand", "TanStack Query", "Tailwind"],
    isPrimary: false,
    position: [3.5, 0, 0.5] as [number, number, number],
  },
];

const CERTS = [
  "AWS SOLUTIONS ARCHITECT ASSOCIATE",
  "IBM RAG & AGENTIC AI",
  "MICROSOFT AZURE — PAAS & CONTAINERS",
];

const CERT_POSITION: [number, number, number] = [0, -3.5, 0];

// ── Camera controller ────────────────────────────────────────────────────────
// Reads window.scrollY every frame, lerps camera Y downward.
// camera.lookAt() maintains consistent 18° downward pitch throughout scroll.
function CameraController({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const scrollY = window.scrollY;
    const targetY = 4 - scrollY * 0.012;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, Math.min(delta * 4, 1));
    // Always look 4 units below current camera Y → maintains ~18° pitch regardless of Y position
    camera.lookAt(0, camera.position.y - 4, 0);
  });

  return null;
}

// ── Scene group with idle Y-axis drift ──────────────────────────────────────
function SceneGroup({
  reducedMotion,
  inkColor,
  children,
}: {
  reducedMotion: boolean;
  inkColor: string;
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return;
    // delta-based: ~80s full rotation (2π / 0.08 ≈ 78.5s)
    groupRef.current.rotation.y += delta * 0.08;
  });

  return (
    <>
      <Grid
        args={[40, 40]}
        position={[0, -2.5, 0]}
        cellColor={inkColor}
        sectionColor={inkColor}
        cellSize={1}
        sectionSize={4}
        fadeDistance={22}
        fadeStrength={1.5}
        infiniteGrid
      />
      <group ref={groupRef}>{children}</group>
    </>
  );
}

// ── Root scene ───────────────────────────────────────────────────────────────
export default function StackScene() {
  const mood = useMood();
  const reducedMotion = useReducedMotion();

  const ambientIntensity = mood === "daylight" ? 0.6 : mood === "blueprint" ? 0.5 : 0.4;
  const paperColor =
    mood === "midnight" ? "#16181C" : mood === "blueprint" ? "#0F2540" : "#F1E9D6";
  const inkColor =
    mood === "midnight" ? "#F1E9D6" : mood === "blueprint" ? "#E8F0FF" : "#1B1814";

  return (
    <Canvas
      camera={{ fov: 45, position: [0, 4, 8] }}
      gl={{ alpha: true, antialias: true }}
      style={{ width: "100%", height: "100%", background: paperColor }}
    >
      <CameraController reducedMotion={reducedMotion} />

      {/* Lighting */}
      <ambientLight intensity={ambientIntensity} color={paperColor} />
      <pointLight position={[4, 6, 4]} color="#E07030" intensity={0.8} />
      <pointLight position={[-4, 3, 2]} color={paperColor} intensity={0.3} />

      <SceneGroup reducedMotion={reducedMotion} inkColor={inkColor}>
        {GROUPS.map((g) => (
          <StackPlane
            key={g.label}
            index={g.index}
            displayIndex={g.displayIndex}
            label={g.label}
            items={g.items}
            isPrimary={g.isPrimary}
            position={g.position}
          />
        ))}
        <StackCertPanel certs={CERTS} position={CERT_POSITION} />
      </SceneGroup>
    </Canvas>
  );
}
