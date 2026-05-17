"use client";
import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import Chip from "@/components/primitives/Chip";

// ── Mood system (local copy — avoids coupling to NeuralOrbit) ──────────────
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

// ── Props ──────────────────────────────────────────────────────────────────
interface StackPlaneProps {
  label: string;
  index: number;       // 0-based, used for stagger
  displayIndex: string; // "01", "02", etc.
  items: string[];
  isPrimary?: boolean;
  position: [number, number, number];
  rotation?: [number, number, number];
}

const PLANE_W = 5.5;
const PLANE_H = 3.2;
const BORDER_THICKNESS = 0.04;

export default function StackPlane({
  label,
  index,
  displayIndex,
  items,
  isPrimary = false,
  position,
  rotation = [0, 0, 0],
}: StackPlaneProps) {
  const mood = useMood();
  const reducedMotion = useReducedMotion();

  // Mesh refs
  const groupRef = useRef<THREE.Group>(null);
  const surfaceMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const borderMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Hover state — DOM-driven from <Html> to avoid raycaster conflict with pointer-events:none meshes
  const hoveredRef = useRef(false);

  // Enter animation
  const enterStartRef = useRef<number | null>(null);
  const enterDoneRef = useRef(reducedMotion);
  const STAGGER_DELAY = index * 0.08; // seconds
  const ENTER_DURATION = 0.6;         // seconds
  const ENTER_FROM_Y = -8;

  // Mood-derived colors
  const paperColor =
    mood === "midnight" ? "#1E2127" : mood === "blueprint" ? "#143258" : "#F1E9D6";
  const inkColor =
    mood === "midnight" ? "#F1E9D6" : mood === "blueprint" ? "#E8F0FF" : "#1B1814";

  useFrame(({ clock }, delta) => {
    const group = groupRef.current;
    if (!group) return;

    // ── Enter animation ──────────────────────────────────────────────────
    if (!enterDoneRef.current) {
      if (enterStartRef.current === null) {
        enterStartRef.current = clock.getElapsedTime();
      }
      const elapsed = clock.getElapsedTime() - enterStartRef.current - STAGGER_DELAY;
      if (elapsed < 0) {
        group.position.y = ENTER_FROM_Y;
        return;
      }
      const t = Math.min(elapsed / ENTER_DURATION, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      group.position.y = ENTER_FROM_Y + (position[1] - ENTER_FROM_Y) * eased;
      if (t >= 1) {
        group.position.y = position[1];
        enterDoneRef.current = true;
      }
      return;
    }

    // ── Hover: Z translate ───────────────────────────────────────────────
    const targetZ = hoveredRef.current ? position[2] + 0.4 : position[2];
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, delta * 8);

    // ── Hover: border emissive ────────────────────────────────────────────
    if (borderMatRef.current) {
      const targetEmissive = hoveredRef.current ? 0.15 : 0;
      borderMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        borderMatRef.current.emissiveIntensity,
        targetEmissive,
        delta * 8
      );
    }
  });

  // Sync surface color when mood changes
  useEffect(() => {
    if (surfaceMatRef.current) surfaceMatRef.current.color.set(paperColor);
    if (borderMatRef.current) borderMatRef.current.color.set(inkColor);
  }, [paperColor, inkColor]);

  return (
    <group
      ref={groupRef}
      position={reducedMotion ? position : [position[0], ENTER_FROM_Y, position[2]]}
      rotation={rotation as unknown as THREE.Euler}
    >
      {/* Surface plane */}
      <mesh>
        <planeGeometry args={[PLANE_W, PLANE_H]} />
        <meshStandardMaterial
          ref={surfaceMatRef}
          color={paperColor}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Border edges — top */}
      <mesh position={[0, PLANE_H / 2, 0.001]}>
        <boxGeometry args={[PLANE_W + BORDER_THICKNESS, BORDER_THICKNESS, 0.001]} />
        <meshStandardMaterial
          ref={borderMatRef}
          color={inkColor}
          emissive="#C8551B"
          emissiveIntensity={0}
        />
      </mesh>
      {/* Border — bottom */}
      <mesh position={[0, -PLANE_H / 2, 0.001]}>
        <boxGeometry args={[PLANE_W + BORDER_THICKNESS, BORDER_THICKNESS, 0.001]} />
        <meshStandardMaterial color={inkColor} emissive="#C8551B" emissiveIntensity={0} />
      </mesh>
      {/* Border — left */}
      <mesh position={[-PLANE_W / 2, 0, 0.001]}>
        <boxGeometry args={[BORDER_THICKNESS, PLANE_H, 0.001]} />
        <meshStandardMaterial color={inkColor} emissive="#C8551B" emissiveIntensity={0} />
      </mesh>
      {/* Border — right */}
      <mesh position={[PLANE_W / 2, 0, 0.001]}>
        <boxGeometry args={[BORDER_THICKNESS, PLANE_H, 0.001]} />
        <meshStandardMaterial color={inkColor} emissive="#C8551B" emissiveIntensity={0} />
      </mesh>

      {/* HTML content — pointer events live here */}
      <Html
        center
        distanceFactor={8}
        style={{ pointerEvents: "none", userSelect: "none" }}
        zIndexRange={[10, 0]}
      >
        <div
          style={{
            width: "320px",
            padding: "14px 18px",
            pointerEvents: "auto",
            cursor: "default",
          }}
          onMouseEnter={() => { hoveredRef.current = true; }}
          onMouseLeave={() => { hoveredRef.current = false; }}
        >
          {/* Group header */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "10px",
              marginBottom: "10px",
              paddingBottom: "8px",
              borderBottom: "0.5px solid color-mix(in oklab, var(--ink) 30%, transparent)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "10px",
                letterSpacing: "0.12em",
                color: "var(--ink-2)",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              {displayIndex} · {label}
            </span>
            {isPrimary && (
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "9px",
                  letterSpacing: "0.1em",
                  color: "var(--orange)",
                  textTransform: "uppercase",
                }}
              >
                ◈ PRIMARY
              </span>
            )}
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "9px",
                color: "var(--ink-2)",
                marginLeft: "auto",
                opacity: 0.5,
              }}
            >
              {items.length}
            </span>
          </div>

          {/* Chips */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {items.map((item) => (
              <Chip key={item} label={item} />
            ))}
          </div>
        </div>
      </Html>
    </group>
  );
}
