"use client";

import { useEffect, useRef } from "react";

export default function ScrollDot() {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    if (!dot) return;

    // Hide entirely under reduced-motion preference
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dot.style.display = "none";
      return;
    }

    let rafId: number | null = null;

    function update() {
      const rows = document.querySelectorAll<HTMLElement>("[data-rail-row]");
      if (!rows.length || !dot) return;

      const viewportMid = window.innerHeight / 2;
      let closest: HTMLElement | null = null;
      let closestDist = Infinity;

      rows.forEach((row) => {
        const rect = row.getBoundingClientRect();
        const rowMid = rect.top + rect.height / 2;
        const dist = Math.abs(rowMid - viewportMid);
        if (dist < closestDist) {
          closestDist = dist;
          closest = row;
        }
      });

      if (closest) {
        const rect = (closest as HTMLElement).getBoundingClientRect();
        // position:fixed — top is viewport-relative, so just use rect.top directly
        dot.style.top = `${rect.top + rect.height / 2 - 4}px`;
        dot.style.opacity = "1";
      }
    }

    function onScroll() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    update(); // initial position

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        left: "calc(var(--margin-desk) - 20px)",
        top: 0,
        width: "8px",
        height: "8px",
        borderRadius: "50%",
        background: "var(--orange)",
        opacity: 0,
        transition: "top 80ms linear, opacity 200ms ease-out",
        zIndex: "var(--z-sticky)",
        pointerEvents: "none",
      }}
    />
  );
}
