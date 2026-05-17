"use client";
import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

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

export interface SolarPlanetProps {
  label: string;
  displayIndex: string;
  items: string[];
  isPrimary?: boolean;
  color: string;
  radius: number;
  orbitRadius: number;
  speed: number;         // radians/sec, negative = counter-clockwise
  initialPhase: number;
  planetIndex: number;
  activePlanetRef: React.MutableRefObject<number | null>;
  reducedMotion: boolean;
}

const CHIP_ORBIT_EXTRA = 1.2; // distance beyond planet surface

export default function SolarPlanet({
  label,
  displayIndex,
  items,
  isPrimary = false,
  color,
  radius,
  orbitRadius,
  speed,
  initialPhase,
  planetIndex,
  activePlanetRef,
  reducedMotion,
}: SolarPlanetProps) {
  const mood = useMood();

  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const phaseRef = useRef(initialPhase);
  const bloomRef = useRef(0);          // 0 = collapsed, 1 = fully bloomed
  const zOffsetRef = useRef(0);        // camera-forward push on hover

  // Chip child groups — one per item
  const chipRefs = useRef<(THREE.Group | null)[]>([]);

  const inkColor = mood === "midnight" ? "#F1E9D6" : mood === "blueprint" ? "#E8F0FF" : "#1B1814";
  const paperBg = mood === "midnight" ? "rgba(22,24,28,0.92)"
    : mood === "blueprint" ? "rgba(15,37,64,0.92)"
    : "rgba(241,233,214,0.92)";

  const chipRadius = radius + CHIP_ORBIT_EXTRA;
  const n = items.length;

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    // ── Orbit ──────────────────────────────────────────────────────────────
    if (!reducedMotion) {
      phaseRef.current += delta * speed;
    }
    const phase = phaseRef.current;
    group.position.x = Math.cos(phase) * orbitRadius;
    group.position.z = Math.sin(phase) * orbitRadius;

    // ── Bloom ──────────────────────────────────────────────────────────────
    const isActive = activePlanetRef.current === planetIndex;
    const bloomTarget = isActive ? 1 : 0;
    bloomRef.current = THREE.MathUtils.lerp(bloomRef.current, bloomTarget, delta * 5);
    const bloom = bloomRef.current;

    // Z push toward camera (world Z)
    zOffsetRef.current = THREE.MathUtils.lerp(zOffsetRef.current, isActive ? 2 : 0, delta * 5);
    group.position.z = Math.sin(phase) * orbitRadius + zOffsetRef.current;

    // Emissive glow
    if (matRef.current) {
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        matRef.current.emissiveIntensity,
        isActive ? 0.45 : 0.05,
        delta * 5
      );
    }

    // ── Chip positions ────────────────────────────────────────────────────
    chipRefs.current.forEach((chipGroup, i) => {
      if (!chipGroup) return;
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2; // start from top
      chipGroup.position.x = Math.cos(angle) * chipRadius * bloom;
      chipGroup.position.y = Math.sin(angle) * chipRadius * bloom;
      chipGroup.position.z = 0.1;
    });
  });

  return (
    <group ref={groupRef}>
      {/* Planet sphere */}
      <mesh
        onPointerEnter={() => { activePlanetRef.current = planetIndex; }}
        onPointerLeave={() => { activePlanetRef.current = null; }}
      >
        <sphereGeometry args={[radius, 24, 24]} />
        <meshStandardMaterial
          ref={matRef}
          color={color}
          emissive={color}
          emissiveIntensity={0.05}
          roughness={0.6}
          metalness={0.2}
        />
      </mesh>

      {/* Group label — appears above planet on bloom */}
      <Html
        position={[0, radius + 0.45, 0]}
        center
        distanceFactor={6}
        zIndexRange={[20, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "11px",
            letterSpacing: "0.12em",
            color: inkColor,
            textTransform: "uppercase",
            whiteSpace: "nowrap",
            opacity: bloomRef.current,
            transition: "opacity 0.15s",
            backgroundColor: paperBg,
            padding: "3px 8px",
            borderRadius: "1px",
          }}
        >
          {displayIndex} · {label}
          {isPrimary && (
            <span style={{ color: "var(--orange)", marginLeft: "6px" }}>◈</span>
          )}
        </div>
      </Html>

      {/* Chip groups — positioned by useFrame */}
      {items.map((item, i) => (
        <group
          key={item}
          ref={(el) => { chipRefs.current[i] = el; }}
        >
          <Html
            center
            distanceFactor={6}
            zIndexRange={[15, 0]}
            style={{ pointerEvents: "none" }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                fontFamily: "var(--font-mono)",
                fontSize: "9.5px",
                letterSpacing: "0.08em",
                color: inkColor,
                textTransform: "none",
                whiteSpace: "nowrap",
                backgroundColor: paperBg,
                padding: "3px 8px",
                border: "0.5px solid color-mix(in oklab, var(--ink) 25%, transparent)",
                borderRadius: "1px",
              }}
            >
              <span
                style={{
                  width: "5px",
                  height: "5px",
                  borderRadius: "50%",
                  backgroundColor: "var(--orange)",
                  flexShrink: 0,
                }}
              />
              {item}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}
