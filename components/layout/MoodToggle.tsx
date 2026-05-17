"use client";

import { useEffect, useState } from "react";

type Mood = "daylight" | "midnight" | "blueprint";

const MOODS: { key: Mood; label: string }[] = [
  { key: "daylight", label: "DAY" },
  { key: "midnight", label: "MID" },
  { key: "blueprint", label: "BPT" },
];

const STORAGE_KEY = "portfolio-mood";

export default function MoodToggle() {
  const [mood, setMood] = useState<Mood>("daylight");

  // Restore from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Mood | null;
    if (saved && MOODS.some((m) => m.key === saved)) {
      applyMood(saved);
      setMood(saved);
    }
  }, []);

  function applyMood(next: Mood) {
    const root = document.documentElement;
    if (next === "daylight") {
      root.removeAttribute("data-mood");
    } else {
      root.setAttribute("data-mood", next);
    }
    localStorage.setItem(STORAGE_KEY, next);
  }

  function handleSelect(next: Mood) {
    applyMood(next);
    setMood(next);
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-2)",
      }}
    >
      {MOODS.map(({ key, label }, i) => {
        const isActive = mood === key;
        return (
          <span key={key} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <button
              onClick={() => handleSelect(key)}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--fs-mono-label)",
                letterSpacing: "var(--tracking-wider)",
                color: isActive ? "var(--orange)" : "var(--ink)",
                opacity: isActive ? 1 : 0.4,
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                transition:
                  "color var(--dur-fast) var(--ease-out), opacity var(--dur-fast) var(--ease-out)",
              }}
              onMouseEnter={(e) => {
                if (!isActive) (e.currentTarget as HTMLButtonElement).style.opacity = "0.75";
              }}
              onMouseLeave={(e) => {
                if (!isActive) (e.currentTarget as HTMLButtonElement).style.opacity = "0.4";
              }}
              aria-label={`Switch to ${key} mode`}
              aria-pressed={isActive}
            >
              {label}
            </button>
            {i < MOODS.length - 1 && (
              <span
                aria-hidden="true"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--fs-mono-label)",
                  color: "var(--ink)",
                  opacity: 0.2,
                  userSelect: "none",
                }}
              >
                ·
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
