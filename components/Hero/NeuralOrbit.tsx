"use client";
import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Line, Trail } from "@react-three/drei";
import * as THREE from "three";

// ── Mood system ────────────────────────────────────────────────────────────
type Mood = "daylight" | "midnight" | "blueprint";

function readMoodAttr(): Mood {
  const attr = document.documentElement.getAttribute("data-mood");
  return attr === "midnight" || attr === "blueprint" ? attr : "daylight";
}

export function useMood(): Mood {
  // Lazy initializer reads current mood immediately — no one-frame flash
  const [mood, setMood] = useState<Mood>(readMoodAttr);
  useEffect(() => {
    const mo = new MutationObserver(() => setMood(readMoodAttr()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mood"] });
    return () => mo.disconnect();
  }, []);
  return mood;
}

// Planet-inspired colors — one per domain
const NODES = [
  {
    label: "AI & LLMs",
    detail: "RAG · Agents · LangChain · Claude API",
    radius: 1.2,
    speed: 1 / 25,
    color: "#4A90D9", // Earth blue
  },
  {
    label: "Cloud & DevOps",
    detail: "AWS · Azure · Docker · Kubernetes · Terraform · CI/CD",
    radius: 2.1,
    speed: -(1 / 40),
    color: "#7DE8E8", // Uranus teal
  },
  {
    label: "Backend",
    detail: "Spring Boot · NestJS · FastAPI · ExpressJS",
    radius: 3.0,
    speed: 1 / 58,
    color: "#C88B3A", // Jupiter amber
  },
  {
    label: "Frontend & Mobile",
    detail: "React · Flutter · React Native",
    radius: 3.9,
    speed: -(1 / 80),
    color: "#9B59FF", // deep violet
  },
  {
    label: "Data & ML",
    detail: "Scikit-learn · NumPy · Pandas · Geospatial · Graph",
    radius: 4.8,
    speed: 1 / 110,
    color: "#E8C97A", // Saturn gold
  },
];

// Seeded pseudo-random for stable star positions across renders
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function useReducedMotion() {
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

function makeRingPoints(radius: number, segments = 128): THREE.Vector3[] {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const a = (i / segments) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
  });
}

// ── StarField ──────────────────────────────────────────────────────────────
// Three layered point groups for depth perception:
//   Near  (20): large, bright — pop forward
//   Mid   (35): medium, moderate — fill the field
//   Distant (35): tiny, dim — recede into background
// Each layer twinkles at its own phase/speed for organic feel.

interface StarLayerData {
  positions: Float32Array;
  size: number;
  baseOpacity: number;
  twinkleAmp: number;
  twinkleSpeed: number;
  phaseOffset: number;
}

function StarLayerPoints({ data, mood }: { data: StarLayerData; mood: Mood }) {
  const starColor = mood === "daylight" ? "#1B1814" : "#E8F0FF";
  const ref = useRef<THREE.Points>(null!);

  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime();
      (ref.current.material as THREE.PointsMaterial).opacity =
        data.baseOpacity +
        Math.sin(t * data.twinkleSpeed + data.phaseOffset) * data.twinkleAmp;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[data.positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={starColor}
        size={data.size}
        sizeAttenuation
        transparent
        opacity={data.baseOpacity}
        depthWrite={false}
      />
    </points>
  );
}

function StarField({ mood }: { mood: Mood }) {
  const layers = useMemo<StarLayerData[]>(() => {
    const rand = seededRandom(42);

    function makeLayer(
      count: number,
      rMin: number,
      rMax: number,
      size: number,
      baseOpacity: number,
      twinkleAmp: number,
      twinkleSpeed: number,
      phaseOffset: number,
    ): StarLayerData {
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const r = rMin + rand() * (rMax - rMin);
        pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        pos[i * 3 + 2] = r * Math.cos(phi);
      }
      return { positions: pos, size, baseOpacity, twinkleAmp, twinkleSpeed, phaseOffset };
    }

    return [
      // Near  — 20 stars, large, bright, slow twinkle
      makeLayer(20, 12, 16, 0.10,  0.70, 0.18, 0.35, 0.0),
      // Mid   — 35 stars, medium, moderate, medium twinkle
      makeLayer(35, 14, 18, 0.055, 0.50, 0.12, 0.55, 1.2),
      // Distant — 35 stars, tiny, dim, fast twinkle
      makeLayer(35, 16, 22, 0.028, 0.30, 0.08, 0.90, 2.7),
    ];
  }, []);

  return (
    <>
      {layers.map((data, i) => (
        <StarLayerPoints key={i} data={data} mood={mood} />
      ))}
    </>
  );
}

// ── CometSystem ────────────────────────────────────────────────────────────
// 3 shooting stars that sweep beneath the orbital plane (always negative Y).
// Each uses drei <Trail> for a fading gradient tail — the classic shooting-star look.

const COMET_COUNT = 2;
const COMET_SPEED = 4.5; // world units / second
const BOUNDARY = 18;

function randomCometStart(rand: () => number) {
  const angle = rand() * Math.PI * 2;
  const r = BOUNDARY * 0.8;
  // Lock Y to always negative — comets pass beneath the orbital plane
  const y = -(0.8 + rand() * 2.5);
  return new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
}

function randomCometDir(start: THREE.Vector3, rand: () => number) {
  // Aim toward a sub-center point — stays in negative-Y territory
  const targetY = -(0.5 + rand() * 1.5);
  const target = new THREE.Vector3(
    (rand() - 0.5) * 3,
    targetY,
    (rand() - 0.5) * 3,
  );
  return target.clone().sub(start).normalize();
}

function CometBody({
  index,
  reduced,
  mood,
}: {
  index: number;
  reduced: boolean;
  mood: Mood;
}) {
  const headRef = useRef<THREE.Mesh>(null!);
  const rand = useRef(seededRandom(index * 999 + 7));

  const state = useRef({
    pos: new THREE.Vector3(),
    dir: new THREE.Vector3(),
    delay: index * 12,  // stagger: 0s and 12s so they rarely overlap
    initialized: false,
  });

  useEffect(() => {
    const r = rand.current;
    const start = randomCometStart(r);
    state.current.pos.copy(start);
    state.current.dir.copy(randomCometDir(start, r));
    state.current.initialized = true;
    if (headRef.current) headRef.current.position.copy(start);
  }, []);

  useFrame(({ clock }, delta) => {
    if (reduced || !state.current.initialized) return;
    const t = clock.getElapsedTime();
    const c = state.current;

    if (t < c.delay) return;

    c.pos.addScaledVector(c.dir, COMET_SPEED * delta);

    // Reset when comet exits the scene boundary
    if (c.pos.length() > BOUNDARY) {
      const start = randomCometStart(rand.current);
      c.pos.copy(start);
      c.dir.copy(randomCometDir(start, rand.current));
      c.delay = t + 10 + rand.current() * 10; // 10–20s pause before next pass
      if (headRef.current) headRef.current.position.copy(start);
    }

    if (headRef.current) {
      headRef.current.position.copy(c.pos);
    }
  });

  const trailColor =
    mood === "daylight" ? "#8B4000" : mood === "blueprint" ? "#88BBFF" : "#C8D8FF";
  const headColor =
    mood === "daylight" ? "#C8551B" : mood === "blueprint" ? "#B8D8FF" : "#E8F0FF";
  const headEmissive =
    mood === "daylight" ? "#E07030" : mood === "blueprint" ? "#88BBFF" : "#C8D8FF";

  return (
    <Trail
      width={0.12}
      length={20}
      color={new THREE.Color(trailColor)}
      attenuation={(t) => t * t}
    >
      <mesh ref={headRef}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial
          color={headColor}
          emissive={headEmissive}
          emissiveIntensity={1.8}
          transparent
          opacity={0.95}
        />
      </mesh>
    </Trail>
  );
}

function CometSystem({ reduced, mood }: { reduced: boolean; mood: Mood }) {
  return (
    <>
      {Array.from({ length: COMET_COUNT }, (_, i) => (
        <CometBody key={i} index={i} reduced={reduced} mood={mood} />
      ))}
    </>
  );
}

// ── PlanetRing ─────────────────────────────────────────────────────────────
function PlanetRing({
  radius,
  speed,
  color,
  label,
  detail,
  reduced,
  mood,
}: {
  radius: number;
  speed: number;
  color: string;
  label: string;
  detail: string;
  reduced: boolean;
  mood: Mood;
}) {
  const groupRef = useRef<THREE.Group>(null!);
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((_, delta) => {
    if (!reduced && groupRef.current) {
      groupRef.current.rotation.y += delta * Math.PI * 2 * speed;
    }
    if (meshRef.current) {
      const target = hovered ? 1.6 : 1.0;
      meshRef.current.scale.setScalar(
        THREE.MathUtils.lerp(meshRef.current.scale.x, target, 0.12)
      );
    }
  });

  return (
    <group ref={groupRef}>
      <Line
        points={makeRingPoints(radius)}
        color={color}
        lineWidth={0.9}
        opacity={0.55}
        transparent
      />
      <mesh
        ref={meshRef}
        position={[radius, 0, 0]}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <sphereGeometry args={[0.1, 20, 20]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 0.6 : 0.15}
          roughness={0.4}
          metalness={0.2}
        />
        <Html
          center
          distanceFactor={10}
          zIndexRange={hovered ? [200, 100] : [10, 0]}
          style={{
            pointerEvents: "none",
            whiteSpace: "nowrap",
            transform: "translateY(-24px)",
          }}
        >
          <div
            style={{
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: "9px",
              letterSpacing: "0.12em",
              // Daylight: cream text on dark panel — all planet colors readable
              // Midnight/blueprint: planet color on dark panel (original intent)
              color: mood === "daylight" ? "#F1E9D6" : color,
              textTransform: "uppercase",
              background:
                mood === "blueprint"
                  ? "rgba(15,37,64,0.92)"
                  : mood === "daylight"
                  ? "rgba(27,24,20,0.75)"
                  : "rgba(18,20,24,0.88)",
              padding: "3px 8px",
              borderRadius: "2px",
              border: `0.5px solid ${color}66`,
              opacity: hovered ? 1 : 0.85,
              transition: "opacity 200ms",
            }}
          >
            {label}
            {hovered && (
              <div
                style={{
                  color: mood === "daylight" ? "rgba(241,233,214,0.70)" : `${color}99`,
                  fontSize: "8px",
                  marginTop: "2px",
                }}
              >
                {detail}
              </div>
            )}
          </div>
        </Html>
      </mesh>
    </group>
  );
}

// ── SunDisc ────────────────────────────────────────────────────────────────
// 3D star: lit sphere core + translucent glow halo, breathing in sync
function SunDisc({ reduced }: { reduced: boolean }) {
  const coreRef    = useRef<THREE.Mesh>(null!);
  const coreMatRef = useRef<THREE.MeshStandardMaterial>(null!);
  const glowRef    = useRef<THREE.Mesh>(null!);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null!);

  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.getElapsedTime();
    const breath = Math.sin(t * 0.9) * 0.5 + 0.5; // 0 → 1, ~7s cycle

    // Core: scale + emissive pulse
    if (coreRef.current) {
      coreRef.current.scale.setScalar(1 + breath * 0.18); // 1.0 → 1.18
    }
    if (coreMatRef.current) {
      coreMatRef.current.emissiveIntensity = 0.3 + breath * 0.5; // 0.3 → 0.8
    }

    // Halo: scale + opacity pulse in sync
    if (glowRef.current) {
      glowRef.current.scale.setScalar(1 + breath * 0.28); // 1.0 → 1.28
    }
    if (glowMatRef.current) {
      glowMatRef.current.opacity = 0.07 + breath * 0.13; // 0.07 → 0.20
    }
  });

  return (
    <>
      {/* 3D lit core — catches point lights for shading */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.2, 32, 32]} />
        <meshStandardMaterial
          ref={coreMatRef}
          color="#C8551B"
          emissive="#C8551B"
          emissiveIntensity={0.4}
          roughness={0.35}
          metalness={0.1}
        />
      </mesh>

      {/* Soft glow halo — larger translucent sphere */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.38, 16, 16]} />
        <meshBasicMaterial
          ref={glowMatRef}
          color="#E8651B"
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

// ── OrbitScene ─────────────────────────────────────────────────────────────
export function OrbitScene({ offsetX, mood }: { offsetX: number; mood: Mood }) {
  const reduced = useReducedMotion();

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 5, 2]} intensity={0.8} color="#ffffff" />
      <pointLight position={[0, -3, 0]} intensity={0.3} color="#C8551B" />

      {/* Stars and comets — world space, unaffected by orbit offset */}
      <StarField mood={mood} />
      <CometSystem reduced={reduced} mood={mood} />

      {/* Entire orbit system shifted right */}
      <group position={[offsetX, 0, 0]}>
        <SunDisc reduced={reduced} />

        <Line
          points={[new THREE.Vector3(-0.4, 0, 0), new THREE.Vector3(0.4, 0, 0)]}
          color="#C8551B"
          lineWidth={0.8}
          opacity={0.45}
          transparent
        />
        <Line
          points={[new THREE.Vector3(0, 0, -0.4), new THREE.Vector3(0, 0, 0.4)]}
          color="#C8551B"
          lineWidth={0.8}
          opacity={0.45}
          transparent
        />

        {NODES.map((node) => (
          <PlanetRing
            key={node.label}
            radius={node.radius}
            speed={node.speed}
            color={node.color}
            label={node.label}
            detail={node.detail}
            reduced={reduced}
            mood={mood}
          />
        ))}
      </group>
    </>
  );
}

// ── NeuralOrbit ────────────────────────────────────────────────────────────
export default function NeuralOrbit() {
  const [offsetX, setOffsetX] = useState(2.5);
  const [frameloop, setFrameloop] = useState<"always" | "demand">("always");
  const mood = useMood();

  useEffect(() => {
    function update() {
      const w = window.innerWidth;
      if (w < 640) {
        setOffsetX(0);
      } else if (w < 1024) {
        setOffsetX(1.5);
      } else {
        setOffsetX(2.5);
      }
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Stop the render loop when the tab goes to background.
  // This prevents iOS Safari from evicting the page due to continuous GPU use,
  // which is the root cause of the "random reload" on mobile.
  useEffect(() => {
    function handleVisibility() {
      setFrameloop(document.visibilityState === "visible" ? "always" : "demand");
    }
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 4.5, 7], fov: 52 }}
      style={{ background: "transparent" }}
      frameloop={frameloop}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e: Event) => {
          e.preventDefault();
        }, false);
      }}
    >
      <OrbitScene offsetX={offsetX} mood={mood} />
    </Canvas>
  );
}
