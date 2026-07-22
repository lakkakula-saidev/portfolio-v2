"use client";
import { TRAVEL_CITIES, CITY_COUNT, COUNTRY_COUNT, CONTINENT_COUNT } from "@/lib/travel-data";

function cornerMarks(active = false) {
  const bv = `0.5px solid ${active
    ? "color-mix(in oklab, var(--orange) 55%, transparent)"
    : "color-mix(in oklab, var(--ink) 22%, transparent)"}`;
  return [
    { top: 0, left: 0,    borderTop: bv, borderLeft: bv },
    { top: 0, right: 0,   borderTop: bv, borderRight: bv },
    { bottom: 0, left: 0, borderBottom: bv, borderLeft: bv },
    { bottom: 0, right: 0, borderBottom: bv, borderRight: bv },
  ].map((s, i) => (
    <span key={i} style={{ position: "absolute", width: 8, height: 8, ...s } as React.CSSProperties} />
  ));
}

export default function TravelsFallback() {
  return (
    <div style={{ paddingBottom: "var(--space-10)" }}>
    <div style={{ maxWidth: "var(--max-w)", margin: "0 auto" }}>

      {/* Page header — matches work page spec */}
      <div style={{ padding: "calc(48px + var(--space-7)) var(--margin-desk) var(--space-5)" }}>
        <div style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          letterSpacing: "var(--tracking-wider)",
          color: "var(--ink-2)",
          marginBottom: "var(--space-3)",
        }}>
          TRAVEL LOG
        </div>
        <h1 style={{
          fontSize: "var(--fs-h1)",
          fontWeight: 700,
          lineHeight: "var(--leading-display)",
          letterSpacing: "var(--tracking-tight)",
          margin: 0,
        }}>
          Travel Log
        </h1>
      </div>

      {/* City list */}
      <div style={{ padding: "0 var(--margin-desk) var(--space-6)" }}>
        {TRAVEL_CITIES.map((city, i) => {
          const isLast = i === TRAVEL_CITIES.length - 1;
          return (
            <div key={city.name}>
              {/* Row */}
              <div style={{
                position: "relative",
                display: "flex",
                gap: "var(--space-5)",
                paddingLeft: "var(--space-5)",
                paddingTop: "var(--space-4)",
                paddingBottom: "var(--space-4)",
                borderLeft: "0.5px solid var(--orange)",
              }}>
                {/* Tick mark on spine */}
                <span style={{
                  position: "absolute",
                  left: -3,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  backgroundColor: "var(--orange)",
                  opacity: 0.7,
                }} />

                {/* City info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: "var(--fs-h3)",
                    fontWeight: 700,
                    letterSpacing: "var(--tracking-tight)",
                    lineHeight: 1.2,
                    marginBottom: "var(--space-1)",
                  }}>
                    {city.name}
                  </div>
                  <div style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--fs-mono-label)",
                    letterSpacing: "var(--tracking-wide)",
                    opacity: 0.45,
                    lineHeight: "var(--leading-loose)",
                  }}>
                    {city.countryCode} · {city.note}
                  </div>
                  <div style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--fs-annotation)",
                    letterSpacing: "var(--tracking-wider)",
                    opacity: 0.28,
                    marginTop: "var(--space-1)",
                  }}>
                    {Math.abs(city.lat).toFixed(2)}°{city.lat >= 0 ? "N" : "S"}{" · "}
                    {Math.abs(city.lon).toFixed(2)}°{city.lon >= 0 ? "E" : "W"}
                  </div>
                </div>
              </div>

              {/* Hairline separator */}
              {!isLast && (
                <div style={{
                  height: "0.5px",
                  marginLeft: "var(--space-5)",
                  background: "color-mix(in oklab, var(--ink) 12%, transparent)",
                }} />
              )}
            </div>
          );
        })}

        {/* Footer registration block */}
        <div style={{
          position: "relative",
          marginTop: "var(--space-6)",
          border: "0.5px solid color-mix(in oklab, var(--ink) 16%, transparent)",
          padding: "var(--space-4) var(--space-5)",
        }}>
          {cornerMarks()}
          <div style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-annotation)",
            letterSpacing: "var(--tracking-wider)",
            opacity: 0.28,
            lineHeight: "var(--leading-loose)",
          }}>
            ENG-001 · SAIDEV LAKKAKULA<br />
            TRAVEL LOG · REV 2026
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
