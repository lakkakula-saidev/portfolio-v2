"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import StackFallback from "./StackFallback";

const StackScene = dynamic(() => import("./StackScene"), {
  ssr: false,
  loading: () => null,
});

export default function StackClient() {
  // Start with fallback visible — only upgrade to 3D scene on confirmed desktop
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (isDesktop) {
    return (
      <div style={{ height: "100vh", overflow: "hidden" }}>
        <StackScene />
      </div>
    );
  }

  return <StackFallback />;
}
