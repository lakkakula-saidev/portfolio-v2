"use client";
import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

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

export default function SolarSun() {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const reducedMotion = useReducedMotion();

  useFrame(({ clock }) => {
    if (reducedMotion || !matRef.current) return;
    // 6-second sine pulse: 0.3 → 0.8
    const t = Math.sin(clock.getElapsedTime() * (Math.PI / 3));
    matRef.current.emissiveIntensity = 0.3 + (t * 0.5 + 0.5) * 0.5;
  });

  return (
    <group>
      {/* Glow ring — BackSide sphere slightly larger, very transparent */}
      <mesh>
        <sphereGeometry args={[0.75, 16, 16]} />
        <meshStandardMaterial
          color="#E07030"
          transparent
          opacity={0.07}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Core sun sphere */}
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial
          ref={matRef}
          color="#C8551B"
          emissive="#E07030"
          emissiveIntensity={0.5}
          roughness={0.4}
          metalness={0.1}
        />
      </mesh>

      {/* Orange point light radiating from center */}
      <pointLight color="#E07030" intensity={1.2} distance={20} decay={2} />
    </group>
  );
}
