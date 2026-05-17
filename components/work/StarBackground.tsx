"use client";

import { useEffect, useRef } from "react";

// Seeded pseudo-random — same algorithm as NeuralOrbit StarField (seed 42)
function seededRandom(seed: number) {
  let s = seed;
  return function () {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Mood = "daylight" | "midnight" | "blueprint";

interface TierConfig {
  count: number;
  radius: number;
  baseOpacity: number;
  twinkleAmp: number;
  speedMin: number;
  speedMax: number;
  parallax: number; // scrollY multiplier — near > distant
}

const TIERS_DARK: TierConfig[] = [
  { count: 15, radius: 1.2, baseOpacity: 0.65, twinkleAmp: 0.20, speedMin: 0.30, speedMax: 0.45, parallax: 0.08 },
  { count: 35, radius: 0.7, baseOpacity: 0.45, twinkleAmp: 0.13, speedMin: 0.50, speedMax: 0.65, parallax: 0.04 },
  { count: 40, radius: 0.35, baseOpacity: 0.28, twinkleAmp: 0.08, speedMin: 0.80, speedMax: 1.00, parallax: 0.02 },
];

const TIERS_DAYLIGHT: TierConfig[] = [
  { count: 15, radius: 1.2, baseOpacity: 0.50, twinkleAmp: 0.12, speedMin: 0.30, speedMax: 0.45, parallax: 0.08 },
  { count: 35, radius: 0.7, baseOpacity: 0.32, twinkleAmp: 0.08, speedMin: 0.50, speedMax: 0.65, parallax: 0.04 },
  { count: 40, radius: 0.35, baseOpacity: 0.18, twinkleAmp: 0.05, speedMin: 0.80, speedMax: 1.00, parallax: 0.02 },
];

interface Star {
  x: number;
  y: number;
  radius: number;
  baseOpacity: number;
  twinkleAmp: number;
  speed: number;
  phase: number;
  parallax: number;
  shimmerSpeed: number; // very slow — rare bright pulse
  shimmerPhase: number; // unique offset so stars don't peak together
}

function buildStars(tiers: TierConfig[]): Star[] {
  const rand = seededRandom(42);
  const stars: Star[] = [];
  for (const tier of tiers) {
    for (let i = 0; i < tier.count; i++) {
      stars.push({
        x: rand(),
        y: rand(),
        radius: tier.radius,
        baseOpacity: tier.baseOpacity,
        twinkleAmp: tier.twinkleAmp,
        speed: tier.speedMin + rand() * (tier.speedMax - tier.speedMin),
        phase: rand() * Math.PI * 2,
        parallax: tier.parallax,
        shimmerSpeed: 0.20 + rand() * 0.20, // 0.20–0.40 → peak every 15–30s
        shimmerPhase: rand() * Math.PI * 2,  // unique offset per star
      });
    }
  }
  return stars;
}

function getMood(): Mood {
  const attr = document.documentElement.getAttribute("data-mood");
  if (attr === "midnight" || attr === "blueprint") return attr;
  return "daylight";
}

function readInkColor(): string {
  return getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
}

export default function StarBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Mutable state — updated when mood changes
    let inkColor = readInkColor();
    let mood = getMood();
    let stars = buildStars(mood === "daylight" ? TIERS_DAYLIGHT : TIERS_DARK);

    function resize() {
      canvas!.width = window.innerWidth;
      canvas!.height = window.innerHeight;
    }
    resize();

    function drawStars(t: number) {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = inkColor;
      const scrollY = window.scrollY;
      for (const star of stars) {
        // shimmer: sin^6 stays near-zero most of the time, then a clear bright peak every ~15–30s
        const shimmerAmp = mood === "daylight" ? 0.35 : 0.40;
        const shimmer = reducedMotion
          ? 0
          : Math.pow(Math.max(0, Math.sin(t * star.shimmerSpeed + star.shimmerPhase)), 6) * shimmerAmp;
        const opacity = reducedMotion
          ? star.baseOpacity
          : star.baseOpacity + Math.sin(t * star.speed + star.phase) * star.twinkleAmp + shimmer;
        ctx.globalAlpha = Math.max(0, Math.min(1, opacity));
        const drawY = star.y * canvas.height + scrollY * star.parallax;
        ctx.beginPath();
        ctx.arc(star.x * canvas.width, drawY, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Watch data-mood attribute — re-read color + rebuild stars on mood change
    const mo = new MutationObserver(() => {
      inkColor = readInkColor();
      mood = getMood();
      stars = buildStars(mood === "daylight" ? TIERS_DAYLIGHT : TIERS_DARK);
      if (reducedMotion) drawStars(0);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mood"] });

    let rafId: number;
    let startTime: number | null = null;

    if (reducedMotion) {
      drawStars(0);
    } else {
      function loop(timestamp: number) {
        if (startTime === null) startTime = timestamp;
        drawStars((timestamp - startTime) / 1000);
        rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) drawStars(0);
    });
    ro.observe(document.documentElement);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
