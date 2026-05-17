"use client";
import { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";

type Mood = "daylight" | "midnight" | "blueprint";

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface SolarStarFieldProps {
  mood: Mood;
}

const STAR_COUNT = 200;

export default function SolarStarField({ mood }: SolarStarFieldProps) {
  const matRef = useRef<THREE.PointsMaterial>(null);

  const positions = useMemo(() => {
    const rand = seededRandom(99);
    const arr = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      arr[i * 3 + 0] = (rand() - 0.5) * 60; // x ± 30
      arr[i * 3 + 1] = (rand() - 0.5) * 30; // y ± 15
      arr[i * 3 + 2] = (rand() - 0.5) * 60; // z ± 30
    }
    return arr;
  }, []);

  // Update material color reactively when mood changes
  useEffect(() => {
    if (!matRef.current) return;
    const isDark = mood === "midnight" || mood === "blueprint";
    matRef.current.color.set(isDark ? "#E8F0FF" : "#1B1814");
    matRef.current.opacity = isDark ? 0.7 : 0.25;
    matRef.current.needsUpdate = true;
  }, [mood]);

  const isDark = mood === "midnight" || mood === "blueprint";

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={matRef}
        size={0.05}
        color={isDark ? "#E8F0FF" : "#1B1814"}
        transparent
        opacity={isDark ? 0.7 : 0.25}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
