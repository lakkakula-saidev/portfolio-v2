"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import StackFallback from "./StackFallback";

const StackScene = dynamic(() => import("./StackScene"), {
  ssr: false,
  loading: () => <StackFallback />,
});

export default function StackClient() {
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Before mount: render fallback (SSR + hydration safe)
  if (!mounted || isMobile) {
    return <StackFallback />;
  }

  return (
    // Outer: 250vh scroll height drives the camera descent
    <div style={{ position: "relative", height: "250vh" }}>
      {/* Sticky canvas: stays in viewport while outer div scrolls */}
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <StackScene />
      </div>
    </div>
  );
}
