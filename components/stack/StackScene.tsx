"use client";
import { useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import SolarSun from "./SolarSun";
import SolarStarField from "./SolarStarField";
import SolarPlanet, { type SolarPlanetProps } from "./SolarPlanet";
import CertBody from "./CertBody";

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

// ── Planet data ─────────────────────────────────────────────────────────────
type PlanetConfig = Omit<SolarPlanetProps,
  "activePlanetRef" | "reducedMotion" | "planetIndex"
>;

const PLANETS: PlanetConfig[] = [
  {
    label: "AI & ML",
    displayIndex: "02",
    isPrimary: true,
    color: "#4A90D9",
    radius: 0.75,
    orbitRadius: 2.2,
    speed: 1 / 25,
    initialPhase: 0,
    items: ["RAG pipelines", "LangChain", "OpenAI APIs", "Scikit-learn", "NumPy", "Agentic AI"],
  },
  {
    label: "CLOUD & DEVOPS",
    displayIndex: "03",
    color: "#7DE8E8",
    radius: 0.65,
    orbitRadius: 3.4,
    speed: -(1 / 38),
    initialPhase: Math.PI * 0.4,
    items: ["AWS", "Azure", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux"],
  },
  {
    label: "LANGUAGES",
    displayIndex: "01",
    color: "#E8C97A",
    radius: 0.60,
    orbitRadius: 4.4,
    speed: 1 / 55,
    initialPhase: Math.PI * 0.9,
    items: ["TypeScript", "Python", "Kotlin", "Dart", "SQL", "Java"],
  },
  {
    label: "BACKEND",
    displayIndex: "04",
    color: "#C88B3A",
    radius: 0.55,
    orbitRadius: 5.2,
    speed: -(1 / 70),
    initialPhase: Math.PI * 1.4,
    items: ["Spring Boot", "NestJS", "FastAPI", "Node.js", "gRPC"],
  },
  {
    label: "FRONTEND & MOBILE",
    displayIndex: "05",
    color: "#9B59FF",
    radius: 0.50,
    orbitRadius: 6.2,
    speed: 1 / 90,
    initialPhase: Math.PI * 1.8,
    items: ["React", "Flutter", "Zustand", "TanStack Query", "Tailwind"],
  },
];

const CERTS = [
  { cert: "AWS SOLUTIONS ARCHITECT ASSOCIATE", year: "2024" },
  { cert: "IBM RAG & AGENTIC AI",              year: "2024" },
  { cert: "MICROSOFT AZURE — PAAS & CONTAINERS", year: "2023" },
];

// ── Scroll-driven Y rotation ─────────────────────────────────────────────────
function ScrollRotator({
  groupRef,
  activePlanetRef,
  reducedMotion,
}: {
  groupRef: React.RefObject<THREE.Group | null>;
  activePlanetRef: React.MutableRefObject<number | null>;
  reducedMotion: boolean;
}) {
  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group || reducedMotion) return;
    // Pause rotation while any planet is focused
    if (activePlanetRef.current !== null) return;
    const targetY = window.scrollY * 0.01;
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetY, Math.min(delta * 3, 1));
  });
  return null;
}

// ── Root scene ───────────────────────────────────────────────────────────────
export default function StackScene() {
  const mood = useMood();
  const reducedMotion = useReducedMotion();

  // Shared active planet ref — passed to all planets
  const activePlanetRef = useRef<number | null>(null);
  const sceneGroupRef = useRef<THREE.Group>(null);

  const paperColor =
    mood === "midnight" ? "#16181C" : mood === "blueprint" ? "#0F2540" : "#F1E9D6";
  const ambientIntensity = mood === "daylight" ? 0.5 : mood === "blueprint" ? 0.35 : 0.3;

  return (
    <Canvas
      camera={{ fov: 55, position: [0, 0.5, 14] }}
      gl={{ antialias: true }}
      style={{ width: "100%", height: "100%", background: paperColor }}
    >
      {/* Lighting */}
      <ambientLight intensity={ambientIntensity} />

      {/* Star field — outside scene group so it doesn't rotate with scroll */}
      <SolarStarField mood={mood} />

      {/* Sun — fixed at origin */}
      <SolarSun />

      {/* Scroll rotator drives the scene group */}
      <ScrollRotator
        groupRef={sceneGroupRef}
        activePlanetRef={activePlanetRef}
        reducedMotion={reducedMotion}
      />

      {/* Rotating scene group — planets + certs orbit inside */}
      <group ref={sceneGroupRef}>
        {PLANETS.map((planet, i) => (
          <SolarPlanet
            key={planet.label}
            {...planet}
            planetIndex={i}
            activePlanetRef={activePlanetRef}
            reducedMotion={reducedMotion}
          />
        ))}

        {CERTS.map((c, i) => (
          <CertBody
            key={c.cert}
            cert={c.cert}
            year={c.year}
            certIndex={i}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>
    </Canvas>
  );
}
