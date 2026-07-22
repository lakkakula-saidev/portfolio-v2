"use client";
/**
 * Mobile Map Preview — 2D equirectangular world map with tap-to-reveal city panel.
 * Shown inside a 390×844 iPhone-style frame for comparison with the current vertical list.
 */
import { useState, useEffect, useMemo, useRef } from "react";
import { TRAVEL_CITIES, TravelCity, toSlug, VISITED_IDS as VISITED_CITY_IDS } from "@/lib/travel-data";
import { CountryFeature, loadWorldData, splitAtAntimeridian } from "../world-data";

const MAP_W = 1200;
const MAP_H = 340;
const SKIP  = new Set(["010", "304"]); // Antarctica, Greenland

function lonToX(lon: number) { return ((lon + 180) / 360) * MAP_W; }
function latToY(lat: number) { return ((90 - lat) / 180) * MAP_H;  }

/** Build a single SVG path `d` string for all country outlines. */
function buildSvgD(features: CountryFeature[]): string {
  const parts: string[] = [];
  for (const f of features) {
    if (SKIP.has(f.id)) continue;
    for (const ring of f.rings) {
      for (const seg of splitAtAntimeridian(ring)) {
        if (seg.length < 2) continue;
        let d = `M${Math.round(lonToX(seg[0][0]))},${Math.round(latToY(seg[0][1]))}`;
        for (let i = 1; i < seg.length; i++) {
          d += `L${Math.round(lonToX(seg[i][0]))},${Math.round(latToY(seg[i][1]))}`;
        }
        parts.push(d);
      }
    }
  }
  return parts.join("");
}

/* ─── City marker ─────────────────────────────────────────────────── */
function CityDot({ city, selected, onTap }: { city: TravelCity; selected: boolean; onTap: () => void }) {
  const cx = lonToX(city.lon);
  const cy = latToY(city.lat);
  return (
    <g onClick={onTap} style={{ cursor: "pointer" }}>
      {selected && (
        <circle cx={cx} cy={cy} r={13} fill="#C8551B" opacity={0.18} />
      )}
      <circle cx={cx} cy={cy} r={selected ? 6 : 4.5} fill="#C8551B" opacity={selected ? 1 : 0.75} />
      <circle cx={cx} cy={cy} r={selected ? 2.5 : 2} fill="var(--paper)" />
      {selected && (
        <text x={cx} y={cy - 12} textAnchor="middle"
          style={{ fontFamily: "var(--font-mono)", fontSize: 9, fill: "#C8551B", letterSpacing: "0.06em" }}>
          {city.name.toUpperCase()}
        </text>
      )}
    </g>
  );
}

/* ─── City detail panel ───────────────────────────────────────────── */
function CityPanel({ city, onClose }: { city: TravelCity; onClose: () => void }) {
  return (
    <div style={{
      padding: "16px 20px 20px",
      borderTop: "0.5px solid color-mix(in oklab, var(--ink) 12%, transparent)",
      flex: 1,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Header row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.14em", color: "#C8551B", marginBottom: 4 }}>
            {city.countryCode} · {Math.abs(city.lat).toFixed(2)}°{city.lat >= 0 ? "N" : "S"} · {Math.abs(city.lon).toFixed(2)}°{city.lon >= 0 ? "E" : "W"}
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.025em", marginBottom: 4 }}>
            {city.name}
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", opacity: 0.45 }}>
            {city.note}
          </div>
        </div>
        <button
          onClick={onClose}
          style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.1em", background: "none", border: "0.5px solid color-mix(in oklab, var(--ink) 22%, transparent)", color: "var(--ink)", opacity: 0.4, padding: "4px 8px", cursor: "pointer" }}
        >
          × CLOSE
        </button>
      </div>

      {/* Photo placeholder carousel */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
        {[0, 1, 2].map((i) => {
          const wide = i % 2 === 0;
          return (
            <div key={i} style={{
              flexShrink: 0,
              width: wide ? 130 : 94,
              aspectRatio: wide ? "4/3" : "3/4",
              border: "0.5px solid color-mix(in oklab, var(--ink) 14%, transparent)",
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "color-mix(in srgb, var(--ink) 3%, transparent)",
            }}>
              {/* Corner marks */}
              {[
                { top: 3, left: 3,    borderTop: "0.5px solid #C8551B", borderLeft:  "0.5px solid #C8551B" },
                { top: 3, right: 3,   borderTop: "0.5px solid #C8551B", borderRight: "0.5px solid #C8551B" },
                { bottom: 3, left: 3, borderBottom: "0.5px solid #C8551B", borderLeft:  "0.5px solid #C8551B" },
                { bottom: 3, right: 3,borderBottom: "0.5px solid #C8551B", borderRight: "0.5px solid #C8551B" },
              ].map((s, j) => (
                <span key={j} style={{ position: "absolute", width: 6, height: 6, ...s } as React.CSSProperties} />
              ))}
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, opacity: 0.25 }}>
                IMG.{String(i + 1).padStart(2, "0")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Root ────────────────────────────────────────────────────────── */
export default function MobileMap_Preview() {
  const [features,  setFeatures]  = useState<CountryFeature[]>([]);
  const [selected,  setSelected]  = useState<TravelCity | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { loadWorldData().then(setFeatures); }, []);

  // Auto-scroll to Europe/Asia corridor on first load
  useEffect(() => {
    if (scrollRef.current) {
      // Center around lon=40° (Middle East) to show Europe→India corridor
      const targetScroll = lonToX(0) - 80;
      scrollRef.current.scrollLeft = Math.max(0, targetScroll);
    }
  }, []);

  const svgD = useMemo(() => features.length ? buildSvgD(features) : "", [features]);

  return (
    /* iPhone-ish frame */
    <div style={{
      width: 390, height: 844,
      border: "1px solid color-mix(in oklab, var(--ink) 22%, transparent)",
      borderRadius: 12,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      backgroundColor: "var(--paper)",
      position: "relative",
    }}>

      {/* ── Page header ── */}
      <div style={{ flexShrink: 0, padding: "56px 20px 14px" }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.14em", color: "var(--ink-2)", marginBottom: 5 }}>
          TRAVEL LOG
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 700, lineHeight: 0.92, letterSpacing: "-0.03em", margin: 0 }}>
          Travel Log
        </h1>
      </div>

      {/* ── Scrollable map ── */}
      <div
        ref={scrollRef}
        style={{
          flexShrink: 0,
          overflowX: "auto",
          overflowY: "hidden",
          borderTop: "0.5px solid color-mix(in oklab, var(--ink) 12%, transparent)",
          borderBottom: "0.5px solid color-mix(in oklab, var(--ink) 12%, transparent)",
          cursor: "grab",
        }}
      >
        <svg
          width={MAP_W} height={MAP_H}
          style={{ display: "block" }}
        >
          {/* Country outlines */}
          {svgD ? (
            <path
              d={svgD}
              fill="none"
              strokeWidth="0.5"
              style={{ stroke: "color-mix(in oklab, var(--ink) 35%, transparent)" }}
            />
          ) : (
            <text x={MAP_W / 2} y={MAP_H / 2} textAnchor="middle"
              style={{ fontFamily: "var(--font-mono)", fontSize: 10, fill: "var(--ink)", opacity: 0.3 }}>
              LOADING WORLD DATA…
            </text>
          )}

          {/* Graticule hint lines (equator + tropics) */}
          {[0, 23.5, -23.5, 66.5, -66.5].map((lat) => (
            <line
              key={lat}
              x1={0} y1={latToY(lat)} x2={MAP_W} y2={latToY(lat)}
              strokeWidth="0.5"
              style={{
                stroke: lat === 0
                  ? "color-mix(in oklab, var(--ink) 18%, transparent)"
                  : "color-mix(in oklab, var(--ink) 8%, transparent)",
                strokeDasharray: lat === 0 ? "none" : "3 4",
              }}
            />
          ))}

          {/* City dots — rendered last so they sit on top */}
          {TRAVEL_CITIES.map((city) => (
            <CityDot
              key={city.name}
              city={city}
              selected={selected?.name === city.name}
              onTap={() => setSelected(selected?.name === city.name ? null : city)}
            />
          ))}
        </svg>
      </div>

      {/* ── City panel or hint ── */}
      {selected ? (
        <CityPanel city={selected} onClose={() => setSelected(null)} />
      ) : (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, opacity: 0.3 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.14em" }}>
            ● TAP A CITY TO EXPLORE
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.1em", opacity: 0.6 }}>
            SCROLL MAP TO NAVIGATE
          </div>
        </div>
      )}

      {/* Bottom silkscreen */}
      <div style={{
        position: "absolute",
        bottom: 12, right: 20,
        fontFamily: "var(--font-mono)", fontSize: 8,
        letterSpacing: "0.12em", opacity: 0.2,
        textAlign: "right", lineHeight: 1.6,
        pointerEvents: "none",
      }}>
        ENG-001 · SAIDEV LAKKAKULA<br />
        TRAVEL LOG · REV 2026
      </div>
    </div>
  );
}
