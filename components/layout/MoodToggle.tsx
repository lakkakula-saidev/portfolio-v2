"use client";

import { useEffect, useState, type ReactElement } from "react";

type Mood = "daylight" | "midnight" | "blueprint";

const MOODS: { key: Mood; label: string }[] = [
  { key: "daylight",  label: "DAY" },
  { key: "midnight",  label: "MID" },
  { key: "blueprint", label: "BPT" },
];

const MOOD_VARS: Record<Mood, Record<string, string>> = {
  daylight:  { "--paper": "#F1E9D6", "--paper-2": "#EADFC4", "--ink": "#1B1814", "--ink-2": "#3A332A", "--orange": "#C8551B" },
  midnight:  { "--paper": "#16181C", "--paper-2": "#1E2127", "--ink": "#F1E9D6", "--ink-2": "#C9C0AC", "--orange": "#C8551B" },
  blueprint: { "--paper": "#0F2540", "--paper-2": "#143258", "--ink": "#E8F0FF", "--ink-2": "#B8C8E8", "--orange": "#FFB45A" },
};

const STORAGE_KEY = "portfolio-mood";

function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="6" cy="6" r="2.5" fill="currentColor" />
      <line x1="6" y1="0.5" x2="6" y2="2.2" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="6" y1="9.8" x2="6" y2="11.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="0.5" y1="6" x2="2.2" y2="6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="9.8" y1="6" x2="11.5" y2="6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="2.05" y1="2.05" x2="3.25" y2="3.25" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="8.75" y1="8.75" x2="9.95" y2="9.95" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="9.95" y1="2.05" x2="8.75" y2="3.25" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="3.25" y1="8.75" x2="2.05" y2="9.95" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M9.5 7.5A4.5 4.5 0 0 1 4.5 2.5a4.5 4.5 0 0 0 0 7 4.5 4.5 0 0 0 5-2z" fill="currentColor" />
    </svg>
  );
}

function BlueprintIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="6" cy="6" r="3" stroke="currentColor" strokeWidth="1" />
      <line x1="6" y1="0" x2="6" y2="3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="6" y1="9" x2="6" y2="12" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="0" y1="6" x2="3" y2="6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <line x1="9" y1="6" x2="12" y2="6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <circle cx="6" cy="6" r="1" fill="currentColor" />
    </svg>
  );
}

const MOOD_ICONS: Record<Mood, () => ReactElement> = {
  daylight:  SunIcon,
  midnight:  MoonIcon,
  blueprint: BlueprintIcon,
};

function applyMood(next: Mood) {
  const root = document.documentElement;
  if (next === "daylight") {
    root.removeAttribute("data-mood");
  } else {
    root.setAttribute("data-mood", next);
  }
  Object.entries(MOOD_VARS[next]).forEach(([k, v]) => root.style.setProperty(k, v));
  try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
}

export default function MoodToggle() {
  const [moodIdx, setMoodIdx] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Mood | null;
      if (saved) {
        const idx = MOODS.findIndex((m) => m.key === saved);
        if (idx !== -1) {
          applyMood(saved);
          setMoodIdx(idx);
        }
      }
    } catch (_) {}
  }, []);

  const mood = MOODS[moodIdx];
  const Icon = MOOD_ICONS[mood.key];

  function cycle() {
    setMoodIdx((prev) => {
      const next = (prev + 1) % MOODS.length;
      applyMood(MOODS[next].key);
      return next;
    });
  }

  return (
    <button
      type="button"
      aria-label={`Theme: ${mood.label}`}
      className="mood-btn"
      onClick={cycle}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "4px",
        background: "none",
        border: "none",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--fs-mono-label)",
        letterSpacing: "var(--tracking-wider)",
        color: "var(--ink)",
        padding: "14px 12px",
        cursor: "pointer",
        flexShrink: 0,
        WebkitTapHighlightColor: "transparent",
        userSelect: "none",
        WebkitUserSelect: "none",
        touchAction: "manipulation",
      }}
    >
      <Icon />
      <span style={{ fontSize: "10px", opacity: 0.7 }}>{mood.label}</span>
    </button>
  );
}
