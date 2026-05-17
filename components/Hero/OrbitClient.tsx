"use client";
import dynamic from "next/dynamic";
import OrbitFallback from "./OrbitFallback";

const NeuralOrbit = dynamic(() => import("./NeuralOrbit"), {
  ssr: false,
  loading: () => <OrbitFallback />,
});

export default function OrbitClient() {
  return <NeuralOrbit />;
}
