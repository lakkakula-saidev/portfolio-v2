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

interface StackCertPanelProps {
  certs: string[];
  position: [number, number, number];
}

const PANEL_W = 6.2;
const PANEL_H = 2.2;
const BORDER_THICK = 0.05;
const BORDER_INNER = 0.03;
const INNER_OFFSET = 0.12; // gap between outer and inner border
const Z_TILT = 0.087; // ~5 degrees

export default function StackCertPanel({ certs, position }: StackCertPanelProps) {
  const mood = useMood();
  const reducedMotion = useReducedMotion();

  const groupRef = useRef<THREE.Group>(null);
  const hoveredRef = useRef(false);
  const surfaceMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Enter animation — last in sequence (index 5)
  const INDEX = 5;
  const STAGGER_DELAY = INDEX * 0.08;
  const ENTER_DURATION = 0.6;
  const ENTER_FROM_Y = -8;
  const enterStartRef = useRef<number | null>(null);
  const enterDoneRef = useRef(reducedMotion);

  const paperColor =
    mood === "midnight" ? "#1E2127" : mood === "blueprint" ? "#143258" : "#F1E9D6";
  const inkColor =
    mood === "midnight" ? "#F1E9D6" : mood === "blueprint" ? "#E8F0FF" : "#1B1814";

  useFrame(({ clock }, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!enterDoneRef.current) {
      if (enterStartRef.current === null) enterStartRef.current = clock.getElapsedTime();
      const elapsed = clock.getElapsedTime() - enterStartRef.current - STAGGER_DELAY;
      if (elapsed < 0) { group.position.y = ENTER_FROM_Y; return; }
      const t = Math.min(elapsed / ENTER_DURATION, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      group.position.y = ENTER_FROM_Y + (position[1] - ENTER_FROM_Y) * eased;
      if (t >= 1) { group.position.y = position[1]; enterDoneRef.current = true; }
      return;
    }

    // Hover: nudge toward camera
    const targetZ = hoveredRef.current ? position[2] + 0.3 : position[2];
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, delta * 8);
  });

  useEffect(() => {
    if (surfaceMatRef.current) surfaceMatRef.current.color.set(paperColor);
  }, [paperColor]);

  return (
    <group
      ref={groupRef}
      position={reducedMotion ? position : [position[0], ENTER_FROM_Y, position[2]]}
      rotation={[0, 0, Z_TILT]}
    >
      {/* Surface */}
      <mesh>
        <planeGeometry args={[PANEL_W, PANEL_H]} />
        <meshStandardMaterial
          ref={surfaceMatRef}
          color={paperColor}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Outer border (heavy) */}
      <mesh position={[0, PANEL_H / 2, 0.001]}>
        <boxGeometry args={[PANEL_W + BORDER_THICK, BORDER_THICK, 0.001]} />
        <meshStandardMaterial color={inkColor} />
      </mesh>
      <mesh position={[0, -PANEL_H / 2, 0.001]}>
        <boxGeometry args={[PANEL_W + BORDER_THICK, BORDER_THICK, 0.001]} />
        <meshStandardMaterial color={inkColor} />
      </mesh>
      <mesh position={[-PANEL_W / 2, 0, 0.001]}>
        <boxGeometry args={[BORDER_THICK, PANEL_H, 0.001]} />
        <meshStandardMaterial color={inkColor} />
      </mesh>
      <mesh position={[PANEL_W / 2, 0, 0.001]}>
        <boxGeometry args={[BORDER_THICK, PANEL_H, 0.001]} />
        <meshStandardMaterial color={inkColor} />
      </mesh>

      {/* Inner border (hairline) */}
      <mesh position={[0, PANEL_H / 2 - INNER_OFFSET, 0.002]}>
        <boxGeometry args={[PANEL_W - INNER_OFFSET * 2 + BORDER_INNER, BORDER_INNER, 0.001]} />
        <meshStandardMaterial color={inkColor} opacity={0.5} transparent />
      </mesh>
      <mesh position={[0, -(PANEL_H / 2 - INNER_OFFSET), 0.002]}>
        <boxGeometry args={[PANEL_W - INNER_OFFSET * 2 + BORDER_INNER, BORDER_INNER, 0.001]} />
        <meshStandardMaterial color={inkColor} opacity={0.5} transparent />
      </mesh>
      <mesh position={[-(PANEL_W / 2 - INNER_OFFSET), 0, 0.002]}>
        <boxGeometry args={[BORDER_INNER, PANEL_H - INNER_OFFSET * 2, 0.001]} />
        <meshStandardMaterial color={inkColor} opacity={0.5} transparent />
      </mesh>
      <mesh position={[PANEL_W / 2 - INNER_OFFSET, 0, 0.002]}>
        <boxGeometry args={[BORDER_INNER, PANEL_H - INNER_OFFSET * 2, 0.001]} />
        <meshStandardMaterial color={inkColor} opacity={0.5} transparent />
      </mesh>

      {/* HTML content */}
      <Html
        center
        distanceFactor={8}
        style={{ pointerEvents: "none", userSelect: "none" }}
        zIndexRange={[10, 0]}
      >
        <div
          style={{
            width: "340px",
            padding: "14px 20px",
            pointerEvents: "auto",
            cursor: "default",
          }}
          onMouseEnter={() => { hoveredRef.current = true; }}
          onMouseLeave={() => { hoveredRef.current = false; }}
        >
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              letterSpacing: "0.12em",
              color: "var(--orange)",
              textTransform: "uppercase",
              marginBottom: "12px",
            }}
          >
            FIELD CERTIFICATIONS · {certs.length}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {certs.map((cert) => (
              <div
                key={cert}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "9.5px",
                  letterSpacing: "0.08em",
                  color: "var(--ink)",
                  textTransform: "uppercase",
                }}
              >
                ≡ {cert}
              </div>
            ))}
          </div>
        </div>
      </Html>
    </group>
  );
}
