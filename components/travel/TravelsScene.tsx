"use client";
/**
 * Production travels globe — Option A Schematic Outlines.
 * Country borders as Three.js LineSegments (orange = visited, hairline = unvisited).
 * Fibonacci dot cloud · city markers · click-to-focus · drag-to-rotate · sliding panel.
 */
import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import Image from "next/image";
import * as THREE from "three";
import {
  TRAVEL_CITIES, VISITED_IDS, TravelCity,
  CITY_COUNT, COUNTRY_COUNT, CONTINENT_COUNT, toSlug,
} from "@/lib/travel-data";
import {
  CountryFeature, loadWorldData, latLonToVec3,
  splitAtAntimeridian, buildCountryMask, sampleMask, buildFibonacciPoints,
} from "./world-data";

type Mood = "daylight" | "midnight" | "blueprint";
const PALETTE: Record<Mood, { land: string; ocean: string; border: string }> = {
  daylight:  { land: "#7A6B50", ocean: "#9A8A70", border: "#2A2018" },
  midnight:  { land: "#6A8BA8", ocean: "#354858", border: "#8AAAC8" },
  blueprint: { land: "#4A90C8", ocean: "#1A3A58", border: "#7ABAEE" },
};

// Land fill RGB per mood (solid fill behind dots)
const LAND_FILL: Record<Mood, [number, number, number]> = {
  daylight:  [122, 107,  80],
  midnight:  [ 80, 115, 148],
  blueprint: [ 60, 130, 195],
};

type DragState = {
  active: boolean;   // pointer is down
  dragging: boolean; // threshold crossed — true drag in progress
  startX: number; startY: number;
  lastX: number;  lastY: number;
  velX: number;   velY: number;
  travel: number;
};

function makeCircleTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 64, 64);
  ctx.beginPath();
  ctx.arc(32, 32, 24, 0, Math.PI * 2);
  ctx.fillStyle = "white";
  ctx.fill();
  return new THREE.CanvasTexture(c);
}

/* ─── Land fill sphere ──────────────────────────────────────────────── */
function buildLandTex(features: CountryFeature[], mood: Mood): THREE.CanvasTexture {
  const W = 1024, H = 512;
  const mask = buildCountryMask(features, W, H, "binary");
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  const [r, g, b] = LAND_FILL[mood];
  for (let i = 0; i < mask.data.length; i += 4) {
    if (mask.data[i] > 127) {
      img.data[i]     = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 65; // ~0.25 alpha — visible between dots, not overwhelming
    }
    // ocean pixels: alpha stays 0 (transparent)
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  // THREE.js SphereGeometry UV has U=0.25 at lon=0° (Prime Meridian),
  // but the equirectangular canvas has lon=0° at U=0.5.
  // Shift by +0.25 so land fill aligns with dots and outlines.
  tex.wrapS = THREE.RepeatWrapping;
  tex.offset.x = 0.25;
  return tex;
}

function LandSphere({ features, mood }: { features: CountryFeature[]; mood: Mood }) {
  const tex = useMemo(() => buildLandTex(features, mood), [features, mood]);
  useEffect(() => () => { tex.dispose(); }, [tex]);
  return (
    <mesh renderOrder={-1}>
      <sphereGeometry args={[0.998, 64, 32]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
}

/* ─── Dot cloud ─────────────────────────────────────────────────────── */
function DotGlobe({ features, mood }: { features: CountryFeature[]; mood: Mood }) {
  const objs = useMemo(() => {
    const mask = buildCountryMask(features, 512, 256, "binary");
    const pts  = buildFibonacciPoints(6000);
    const land: number[] = [], ocean: number[] = [];
    for (const p of pts) {
      (sampleMask(mask, p.lat, p.lon) > 127 ? land : ocean).push(p.x, p.y, p.z);
    }
    const tex  = makeCircleTex();
    const base: Partial<THREE.PointsMaterialParameters> = {
      map: tex, alphaTest: 0.4, transparent: true, sizeAttenuation: true, depthWrite: false,
    };
    const landGeo  = new THREE.BufferGeometry();
    landGeo.setAttribute("position", new THREE.Float32BufferAttribute(land, 3));
    const oceanGeo = new THREE.BufferGeometry();
    oceanGeo.setAttribute("position", new THREE.Float32BufferAttribute(ocean, 3));
    const landMat  = new THREE.PointsMaterial({ ...base, size: 0.022, color: new THREE.Color(PALETTE[mood].land),  opacity: 0.55 });
    const oceanMat = new THREE.PointsMaterial({ ...base, size: 0.014, color: new THREE.Color(PALETTE[mood].ocean), opacity: 0.09 });
    return {
      landPts:  new THREE.Points(landGeo,  landMat),
      oceanPts: new THREE.Points(oceanGeo, oceanMat),
      landMat, oceanMat,
    };
  }, [features]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    objs.landMat.color.set(PALETTE[mood].land);
    objs.oceanMat.color.set(PALETTE[mood].ocean);
  }, [mood, objs]);

  return (
    <>
      <primitive object={objs.landPts}  />
      <primitive object={objs.oceanPts} />
    </>
  );
}

/* ─── Country outlines ──────────────────────────────────────────────── */
function CountryOutlines({ features, mood }: { features: CountryFeature[]; mood: Mood }) {
  const objs = useMemo(() => {
    const visitedPts: number[] = [], unvisitedPts: number[] = [];
    for (const f of features) {
      // Antarctica ("010") full-circumference ring + Greenland ("304") compact oval
      // both look like geometric artifacts at globe scale — skip outlines only,
      // land fill and dots still show them correctly via buildCountryMask.
      if (f.id === "010" || f.id === "304") continue;
      const target = VISITED_IDS.has(f.id) ? visitedPts : unvisitedPts;
      for (const ring of f.rings) {
        for (const seg of splitAtAntimeridian(ring)) {
          for (let i = 0; i < seg.length - 1; i++) {
            const [x1, y1, z1] = latLonToVec3(seg[i][1],     seg[i][0],     1.003);
            const [x2, y2, z2] = latLonToVec3(seg[i + 1][1], seg[i + 1][0], 1.003);
            target.push(x1, y1, z1, x2, y2, z2);
          }
        }
      }
    }
    const vGeo = new THREE.BufferGeometry();
    vGeo.setAttribute("position", new THREE.Float32BufferAttribute(visitedPts, 3));
    const uGeo = new THREE.BufferGeometry();
    uGeo.setAttribute("position", new THREE.Float32BufferAttribute(unvisitedPts, 3));
    const visitedLines   = new THREE.LineSegments(vGeo, new THREE.LineBasicMaterial({ color: "#C8551B", transparent: true, opacity: 0.95 }));
    const unvisitedLines = new THREE.LineSegments(uGeo, new THREE.LineBasicMaterial({ color: PALETTE[mood].border, transparent: true, opacity: 0.45 }));
    return { visitedLines, unvisitedLines };
  }, [features]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const mat = objs.unvisitedLines.material as THREE.LineBasicMaterial;
    mat.color.set(PALETTE[mood].border);
  }, [mood, objs]);

  return (
    <>
      <primitive object={objs.visitedLines}   />
      <primitive object={objs.unvisitedLines} />
    </>
  );
}

/* ─── City marker ───────────────────────────────────────────────────── */
function CityMarker({ city, index, isSelected, isHovered, onHover, onClick }: {
  city: TravelCity; index: number; isSelected: boolean; isHovered: boolean;
  onHover: (i: number | null) => void; onClick: (i: number) => void;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const pos     = useMemo(() => latLonToVec3(city.lat, city.lon, 1.008), [city]);
  const active  = isSelected || isHovered;

  useFrame(() => {
    if (coreRef.current) {
      const ts = isSelected ? 2.0 : isHovered ? 1.5 : 1.0;
      coreRef.current.scale.x += (ts - coreRef.current.scale.x) * 0.14;
      coreRef.current.scale.y = coreRef.current.scale.x;
      coreRef.current.scale.z = coreRef.current.scale.x;
    }
    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity += ((isSelected ? 0.5 : isHovered ? 0.25 : 0) - mat.opacity) * 0.14;
    }
  });

  return (
    <group position={pos}>
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshBasicMaterial color="#C8551B" transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={coreRef}
        onPointerEnter={(e) => { e.stopPropagation(); onHover(index); document.body.style.cursor = "pointer"; }}
        onPointerLeave={()  => { onHover(null); document.body.style.cursor = "default"; }}
        onClick={(e)        => { e.stopPropagation(); onClick(index); }}
      >
        <sphereGeometry args={[0.009, 10, 10]} />
        <meshBasicMaterial color={active ? "#C8551B" : "#E0935A"} />
      </mesh>
    </group>
  );
}

/* ─── Globe group (rotation + focus + drag) ─────────────────────────── */
function GlobeGroup({ selectedIdx, mood, hoveredIdx, onHover, onSelect, features, dragRef, hasInteractedRef }: {
  selectedIdx: number | null; mood: Mood; hoveredIdx: number | null; features: CountryFeature[];
  onHover: (i: number | null) => void; onSelect: (i: number) => void;
  dragRef: React.RefObject<DragState>; hasInteractedRef: React.MutableRefObject<boolean>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const targetY  = useRef(0), targetX = useRef(0), focusing = useRef(false);

  useEffect(() => {
    if (selectedIdx !== null && groupRef.current) {
      const c = TRAVEL_CITIES[selectedIdx];
      // Shortest-path delta: find equivalent angle closest to current rotation
      const desired = -c.lon * (Math.PI / 180);
      const curr    = groupRef.current.rotation.y;
      const diff    = ((desired - curr) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
      targetY.current  = curr + diff;
      // targetX: absolute is safe — 0.28 factor keeps range < ±0.44 rad, well under π
      targetX.current  = c.lat * (Math.PI / 180) * 0.28;
      focusing.current = true;
    }
  }, [selectedIdx]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const rot  = groupRef.current.rotation;
    const drag = dragRef.current;

    if (drag && drag.dragging) {
      // Active drag: apply this frame's velocity delta
      rot.y += drag.velX * 0.005;
      rot.x += drag.velY * 0.003;
      rot.x  = Math.max(-Math.PI / 2 * 0.6, Math.min(Math.PI / 2 * 0.6, rot.x));
      // velX/velY intentionally NOT zeroed — preserved for momentum on release
      focusing.current = false;
    } else if (drag && (Math.abs(drag.velX) > 0.05 || Math.abs(drag.velY) > 0.05)) {
      // Momentum decay after pointer release
      rot.y += drag.velX * 0.005;
      rot.x += drag.velY * 0.003;
      rot.x  = Math.max(-Math.PI / 2 * 0.6, Math.min(Math.PI / 2 * 0.6, rot.x));
      drag.velX *= 0.90;
      drag.velY *= 0.90;
    } else if (focusing.current) {
      rot.y += (targetY.current - rot.y) * 0.055;
      rot.x += (targetX.current - rot.x) * 0.055;
      if (Math.abs(targetY.current - rot.y) < 0.001 && Math.abs(targetX.current - rot.x) < 0.001) {
        focusing.current = false;
      }
    } else if (selectedIdx === null && !hasInteractedRef.current) {
      rot.y += delta * 0.09;
    }
  });

  return (
    <group ref={groupRef}>
      <LandSphere features={features} mood={mood} />
      <DotGlobe features={features} mood={mood} />
      <CountryOutlines features={features} mood={mood} />
      {TRAVEL_CITIES.map((city, i) => (
        <CityMarker key={city.name} city={city} index={i}
          isSelected={selectedIdx === i} isHovered={hoveredIdx === i}
          onHover={onHover} onClick={onSelect}
        />
      ))}
    </group>
  );
}

/* ─── Photo card ────────────────────────────────────────────────────── */
function PhotoCard({ cityName, photo, index }: { cityName: string; photo: string | null; index: number }) {
  const wide = index % 3 !== 1;
  return (
    <div style={{
      flexShrink: 0,
      width: wide ? "148px" : "104px",
      aspectRatio: wide ? "4/3" : "3/4",
      border: "0.5px solid color-mix(in oklab, var(--ink) 14%, transparent)",
      position: "relative",
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}>
      {/* Placeholder always rendered as background */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {[
          { top: 4, left: 4,     borderTop:    "0.5px solid var(--orange)", borderLeft:   "0.5px solid var(--orange)" },
          { top: 4, right: 4,    borderTop:    "0.5px solid var(--orange)", borderRight:  "0.5px solid var(--orange)" },
          { bottom: 4, left: 4,  borderBottom: "0.5px solid var(--orange)", borderLeft:   "0.5px solid var(--orange)" },
          { bottom: 4, right: 4, borderBottom: "0.5px solid var(--orange)", borderRight:  "0.5px solid var(--orange)" },
        ].map((s, j) => (
          <span key={j} style={{ position: "absolute", width: 8, height: 8, ...s } as React.CSSProperties} />
        ))}
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)", opacity: 0.28 }}>
          IMG.{String(index + 1).padStart(2, "0")}
        </span>
      </div>
      {/* Real photo rendered above placeholder */}
      {photo && (
        <Image
          src={`/travels/${toSlug(cityName)}/${photo}`}
          alt={cityName}
          fill
          style={{ objectFit: "cover" }}
        />
      )}
    </div>
  );
}

/* ─── City panel ────────────────────────────────────────────────────── */
function CityPanel({ city, onClose }: { city: TravelCity | null; onClose: () => void }) {
  const open = city !== null;
  return (
    <div
      aria-hidden={!open}
      // Isolate pointer events: dragging inside panel must not rotate globe
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        position: "absolute", top: 0, right: 0, bottom: 0, width: "340px",
        transform: open ? "translateX(0)" : "translateX(100%)",
        transition: "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
        backgroundColor: "color-mix(in srgb, var(--paper) 90%, transparent)",
        backdropFilter: "blur(20px)",
        borderLeft: "0.5px solid color-mix(in oklab, var(--ink) 16%, transparent)",
        display: "flex", flexDirection: "column",
        padding: "var(--space-6) var(--space-5) var(--space-5)", gap: "var(--space-4)",
        zIndex: 10, overflowY: "auto",
      }}
    >
      {city && (
        <>
          {/* Header */}
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)", letterSpacing: "var(--tracking-wider)", color: "var(--orange)", marginBottom: "var(--space-2)" }}>
              {city.countryCode}
            </div>
            <div style={{ fontSize: "clamp(28px, 4vw, var(--fs-h2))", fontWeight: 700, letterSpacing: "var(--tracking-tight)", lineHeight: 1, marginBottom: "var(--space-3)" }}>
              {city.name}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wide)", opacity: 0.45, lineHeight: "var(--leading-loose)" }}>
              {Math.abs(city.lat).toFixed(2)}°{city.lat >= 0 ? "N" : "S"} · {Math.abs(city.lon).toFixed(2)}°{city.lon >= 0 ? "E" : "W"}
              <br />{city.note}
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: "0.5px", background: "color-mix(in oklab, var(--ink) 14%, transparent)" }} />

          {/* Photo strip */}
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", opacity: 0.38, marginBottom: "var(--space-3)" }}>
              {city.photos.length === 0 ? "NO PHOTOS YET" : `${city.photos.length} FRAMES · SCROLL →`}
            </div>
            <div style={{ display: "flex", gap: "12px", overflowX: "auto", paddingBottom: "8px", scrollbarWidth: "none" }}>
              {city.photos.length === 0
                ? <PhotoCard cityName={city.name} photo={null} index={0} />
                : city.photos.map((photo, i) => (
                    <PhotoCard key={photo} cityName={city.name} photo={photo} index={i} />
                  ))
              }
            </div>
          </div>

          {/* Close */}
          <button
            onClick={onClose}
            style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", border: "0.5px solid color-mix(in oklab, var(--ink) 22%, transparent)", background: "none", color: "var(--ink)", opacity: 0.45, padding: "var(--space-3) var(--space-4)", cursor: "pointer", alignSelf: "flex-start", marginTop: "auto" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.9"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.45"; }}
          >
            × CLOSE
          </button>
        </>
      )}
    </div>
  );
}

/* ─── Main ──────────────────────────────────────────────────────────── */
export default function TravelsScene() {
  const [features,    setFeatures]    = useState<CountryFeature[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hoveredIdx,  setHoveredIdx]  = useState<number | null>(null);
  const [mood,        setMood]        = useState<Mood>("daylight");
  const [loading,     setLoading]     = useState(true);
  const [grabbing,    setGrabbing]    = useState(false);

  const hasInteractedRef = useRef(false);
  const dragRef = useRef<DragState>({
    active: false, dragging: false,
    startX: 0, startY: 0, lastX: 0, lastY: 0,
    velX: 0, velY: 0, travel: 0,
  });

  useEffect(() => {
    loadWorldData().then(f => { setFeatures(f); setLoading(false); });
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const upd  = () => setMood((html.dataset.mood as Mood) ?? "daylight");
    upd();
    const obs = new MutationObserver(upd);
    obs.observe(html, { attributes: true, attributeFilter: ["data-mood"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => () => { document.body.style.cursor = "default"; }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    hasInteractedRef.current = true;
    const d = dragRef.current;
    d.active   = true;
    d.dragging = false;
    d.startX   = e.clientX;
    d.startY   = e.clientY;
    d.lastX    = e.clientX;
    d.lastY    = e.clientY;
    d.velX     = 0;
    d.velY     = 0;
    d.travel   = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.lastX;
    const dy = e.clientY - d.lastY;
    d.travel += Math.hypot(dx, dy);
    // Enter drag mode only after 5px travel — preserves city marker clicks
    if (!d.dragging && d.travel > 5) {
      d.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setGrabbing(true);
    }
    if (d.dragging) {
      d.velX = dx;
      d.velY = dy;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d.dragging) {
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    }
    const wasActive = d.active || d.dragging;
    d.active   = false;
    d.dragging = false;
    if (wasActive) setGrabbing(false);
  };

  if (loading) {
    return (
      <div style={{ width: "100%", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", opacity: 0.4 }}>
          LOADING WORLD DATA…
        </span>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100vh", overflow: "hidden", position: "relative" }}>

      {/* ── Header region — in flow, globe starts below this ── */}
      <div style={{ flexShrink: 0, position: "relative", pointerEvents: "none", zIndex: 5 }}>
        <div style={{ maxWidth: "var(--max-w)", margin: "0 auto", position: "relative", padding: "0 var(--margin-desk)" }}>
          {/* Corner annotation */}
          <div aria-hidden style={{ position: "absolute", top: "calc(48px + var(--space-5))", right: "var(--margin-desk)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", color: "rgba(200,85,27,0.55)", letterSpacing: "var(--tracking-wider)", textAlign: "right", lineHeight: "var(--leading-loose)" }}>
            {CITY_COUNT} CITIES<br />
            {COUNTRY_COUNT} COUNTRIES · {CONTINENT_COUNT} CONTINENTS<br />
            2026
          </div>
          {/* Page header in flow */}
          <div style={{ paddingTop: "calc(48px + var(--space-7))", paddingBottom: "var(--space-5)" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", color: "var(--ink-2)", marginBottom: "var(--space-3)" }}>
              TRAVEL LOG
            </div>
            <h1 style={{ fontSize: "var(--fs-h1)", fontWeight: 700, lineHeight: "var(--leading-display)", letterSpacing: "var(--tracking-tight)", margin: 0 }}>
              Travel Log
            </h1>
          </div>
        </div>
      </div>

      {/* ── Canvas region — fills remaining viewport height, drag enabled ── */}
      <div
        style={{ flex: 1, position: "relative", overflow: "hidden", cursor: grabbing ? "grabbing" : "grab" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <Canvas
          camera={{ position: [0, 0, 2.85], fov: 44 }}
          style={{ background: "transparent" }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.7} />
          <pointLight position={[4, 4, 6]} intensity={1.2} />
          <GlobeGroup
            selectedIdx={selectedIdx} mood={mood} hoveredIdx={hoveredIdx}
            onHover={setHoveredIdx}
            onSelect={(i) => { hasInteractedRef.current = true; setSelectedIdx(i); }}
            features={features} dragRef={dragRef} hasInteractedRef={hasInteractedRef}
          />
        </Canvas>

        {/* Hint */}
        {selectedIdx === null && (
          <div aria-hidden style={{ position: "absolute", bottom: "var(--space-6)", left: "var(--margin-desk)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", opacity: 0.3, pointerEvents: "none", zIndex: 5, whiteSpace: "nowrap" }}>
            ● CLICK A CITY · DRAG TO ROTATE
          </div>
        )}

        {/* Silkscreen annotation */}
        <div aria-hidden style={{
          position: "absolute",
          bottom: "var(--space-6)",
          right: selectedIdx !== null ? "360px" : "var(--margin-desk)",
          transition: "right 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-annotation)",
          letterSpacing: "var(--tracking-wider)",
          opacity: 0.25,
          pointerEvents: "none",
          zIndex: 5,
          textAlign: "right",
          lineHeight: "var(--leading-loose)",
        }}>
          ENG-001 · SAIDEV LAKKAKULA<br />
          TRAVEL LOG · REV 2026
        </div>

        <CityPanel city={selectedIdx !== null ? TRAVEL_CITIES[selectedIdx] : null} onClose={() => setSelectedIdx(null)} />
      </div>

      {/* Corner marks — on outer container for full-viewport positioning */}
      {([
        { top: 16, left: 40,     borderTop:    "0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)", borderLeft:   "0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)" },
        { top: 16, right: 40,    borderTop:    "0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)", borderRight:  "0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)" },
        { bottom: 16, left: 40,  borderBottom: "0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)", borderLeft:   "0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)" },
        { bottom: 16, right: 40, borderBottom: "0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)", borderRight:  "0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)" },
      ] as React.CSSProperties[]).map((s, i) => (
        <span key={i} aria-hidden style={{ position: "absolute", width: 18, height: 18, pointerEvents: "none", zIndex: 5, ...s }} />
      ))}
    </div>
  );
}
