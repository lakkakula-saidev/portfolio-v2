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

export interface CertBodyProps {
  cert: string;
  year: string;
  certIndex: number;   // 0, 1, 2
  reducedMotion: boolean;
}

const ORBIT_RADIUS = 1.2;
const ORBIT_SPEED = 1 / 18; // ~18s full rotation

export default function CertBody({ cert, year, certIndex, reducedMotion }: CertBodyProps) {
  const mood = useMood();
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const hoveredRef = useRef(false);
  const bloomLabelRef = useRef(0); // 0→1 for label fade
  const zOffsetRef = useRef(0);
  const phaseRef = useRef(certIndex * ((2 * Math.PI) / 3));

  const inkColor = mood === "midnight" ? "#F1E9D6" : mood === "blueprint" ? "#E8F0FF" : "#1B1814";
  const paperBg = mood === "midnight" ? "rgba(22,24,28,0.92)"
    : mood === "blueprint" ? "rgba(15,37,64,0.92)"
    : "rgba(241,233,214,0.92)";

  useFrame((_, delta) => {
    const group = groupRef.current;
    const mesh = meshRef.current;
    if (!group || !mesh) return;

    // ── Orbit ──────────────────────────────────────────────────────────────
    if (!reducedMotion) {
      phaseRef.current += delta * ORBIT_SPEED;
    }
    const phase = phaseRef.current;
    group.position.x = Math.cos(phase) * ORBIT_RADIUS;
    group.position.z = Math.sin(phase) * ORBIT_RADIUS + zOffsetRef.current;

    // ── Tumble ─────────────────────────────────────────────────────────────
    if (!reducedMotion) {
      mesh.rotation.x += delta * 0.4;
      mesh.rotation.y += delta * 0.6;
    }

    // ── Hover ──────────────────────────────────────────────────────────────
    const isHovered = hoveredRef.current;
    zOffsetRef.current = THREE.MathUtils.lerp(zOffsetRef.current, isHovered ? 1.5 : 0, delta * 6);
    bloomLabelRef.current = THREE.MathUtils.lerp(bloomLabelRef.current, isHovered ? 1 : 0, delta * 6);
  });

  return (
    <group ref={groupRef}>
      {/* Torus mesh */}
      <mesh ref={meshRef}>
        <torusGeometry args={[0.15, 0.05, 8, 16]} />
        <meshStandardMaterial
          color="#D89A2E"
          emissive="#D89A2E"
          emissiveIntensity={0.2}
          roughness={0.3}
          metalness={0.5}
        />
      </mesh>

      {/* Hover label */}
      <Html
        center
        distanceFactor={6}
        zIndexRange={[20, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div
          style={{ pointerEvents: "auto" }}
          onMouseEnter={() => { hoveredRef.current = true; }}
          onMouseLeave={() => { hoveredRef.current = false; }}
        >
          {/* Invisible hit zone */}
          <div
            style={{
              width: "32px",
              height: "32px",
              position: "absolute",
              transform: "translate(-50%, -50%)",
            }}
          />
          {/* Label */}
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "9px",
              letterSpacing: "0.1em",
              color: inkColor,
              textTransform: "uppercase",
              whiteSpace: "nowrap",
              backgroundColor: paperBg,
              border: `0.5px solid #D89A2E`,
              padding: "4px 10px",
              borderRadius: "1px",
              opacity: bloomLabelRef.current,
              transition: "opacity 0.1s",
              pointerEvents: "none",
              marginTop: "28px",
            }}
          >
            ≡ {cert}
            <br />
            <span style={{ color: "#D89A2E", fontSize: "8px" }}>VERIFIED · {year}</span>
          </div>
        </div>
      </Html>
    </group>
  );
}
