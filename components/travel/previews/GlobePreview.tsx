"use client";
/**
 * Travel page preview — Dotted Globe + Field Notes panel
 *
 * Land/water distinction via offscreen canvas land-mask:
 *   - Continent polygons drawn onto a 512×256 canvas in equirectangular projection
 *   - Each Fibonacci point classified as land or ocean by pixel-sampling that mask
 *   - Land dots: bright, full opacity · Ocean dots: dim, small, 12% opacity
 *
 * City markers: orange glow dots above sphere surface
 * Auto-rotation → click city → globe lerps to face it (camera-to-city)
 * Right panel slides in: name, coords, photo placeholder carousel
 * Mood-aware via MutationObserver
 */
import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ─── City data ─────────────────────────────────────────────────────── */
interface City {
  name: string;
  country: string;
  lat: number;
  lon: number;
  note: string;
  frames: number;
}

const CITIES: City[] = [
  { name: "Hamburg",   country: "DE", lat:  53.55, lon:  10.00, note: "Current base · 2024→",    frames: 6 },
  { name: "Munich",    country: "DE", lat:  48.14, lon:  11.58, note: "Oktoberfest season",       frames: 4 },
  { name: "Berlin",    country: "DE", lat:  52.52, lon:  13.40, note: "Tech week + architecture", frames: 3 },
  { name: "Hyderabad", country: "IN", lat:  17.39, lon:  78.49, note: "Hometown · ground zero",   frames: 9 },
  { name: "London",    country: "GB", lat:  51.51, lon:  -0.12, note: "Transit + work sprint",    frames: 4 },
  { name: "Dubai",     country: "AE", lat:  25.20, lon:  55.27, note: "Connection hub × 4",       frames: 3 },
  { name: "Singapore", country: "SG", lat:   1.35, lon: 103.82, note: "Stopover · city-state",    frames: 2 },
  { name: "Amsterdam", country: "NL", lat:  52.37, lon:   4.90, note: "Canals + conference",      frames: 3 },
];

/* ─── Coord helpers ─────────────────────────────────────────────────── */
/**
 * Geographic lat/lon → Three.js unit sphere XYZ.
 * Convention: lon=0 at +Z (faces camera), lat=90 at +Y (north pole).
 */
function latLonToVec3(lat: number, lon: number, r = 1): [number, number, number] {
  const phi   = (90 - lat) * (Math.PI / 180);   // polar angle from north pole
  const theta = lon        * (Math.PI / 180);   // azimuthal
  return [
     r * Math.sin(phi) * Math.sin(theta),   // x  (+east)
     r * Math.cos(phi),                      // y  (+north)
     r * Math.sin(phi) * Math.cos(theta),   // z  (+prime-meridian toward cam)
  ];
}

/**
 * Unit-sphere XYZ → geographic lat/lon (inverse of latLonToVec3).
 */
function vec3ToLatLon(x: number, y: number, z: number): [number, number] {
  const lat = Math.asin(Math.max(-1, Math.min(1, y))) * (180 / Math.PI);
  const lon = Math.atan2(x, z)                         * (180 / Math.PI);
  return [lat, lon];
}

/* ─── Land-mask canvas ──────────────────────────────────────────────── */
/**
 * Draw simplified continent polygons in equirectangular projection.
 * Returns pixel data: R=255 → land, R=0 → ocean.
 *
 * Each polygon is an array of [lon, lat] pairs.
 * Equirectangular pixel mapping:
 *   px = ((lon + 180) / 360) * W
 *   py = ((90  - lat) / 180) * H
 */
type LatLon = [number, number]; // [lon, lat]

const CONTINENTS: LatLon[][] = [
  // ── North America ─────────────────────────────────────────────────
  [
    [-168,71],[-140,60],[-130,55],[-125,50],[-122,38],[-120,30],
    [-110,23],[-92,16],[-85,10],[-78,9],[-75,10],[-60,12],
    [-55,47],[-53,55],[-55,63],[-64,73],[-100,76],[-140,73],[-168,71],
  ],
  // ── Greenland ─────────────────────────────────────────────────────
  [[-55,76],[-20,84],[-17,75],[-24,64],[-46,60],[-55,76]],
  // ── South America ─────────────────────────────────────────────────
  [
    [-80,10],[-75,8],[-60,12],[-50,5],[-35,-5],[-35,-10],
    [-40,-22],[-48,-28],[-53,-34],[-68,-56],[-75,-50],
    [-80,-38],[-80,10],
  ],
  // ── Europe ────────────────────────────────────────────────────────
  [
    [-12,36],[36,36],[42,43],[38,68],[28,72],[18,70],
    [10,58],[0,52],[-5,48],[-10,44],[-12,36],
  ],
  // ── Africa ────────────────────────────────────────────────────────
  [
    [-18,38],[-5,38],[37,38],[42,12],[52,12],[52,0],
    [42,-12],[32,-30],[18,-35],[14,-35],[-18,12],[-18,38],
  ],
  // ── Asia (main) ───────────────────────────────────────────────────
  [
    [26,36],[26,68],[50,78],[70,78],[100,78],[130,78],
    [180,72],[180,10],[130,-5],[105,-5],[95,5],[50,8],
    [36,12],[36,36],[26,36],
  ],
  // ── Japan (simplified) ────────────────────────────────────────────
  [[130,31],[136,34],[141,42],[145,44],[141,44],[130,31]],
  // ── Indonesia / Borneo (blob) ──────────────────────────────────────
  [[108,-8],[118,-8],[120,2],[115,5],[108,2],[108,-8]],
  // ── Australia ─────────────────────────────────────────────────────
  [
    [114,-15],[148,-10],[150,-22],[148,-38],
    [137,-35],[125,-33],[114,-25],[114,-15],
  ],
  // ── New Zealand ───────────────────────────────────────────────────
  [[166,-46],[175,-38],[174,-36],[166,-46]],
  // ── Antarctica ───────────────────────────────────────────────────
  [[-180,-70],[180,-70],[180,-90],[-180,-90],[-180,-70]],
];

function buildLandMask(W: number, H: number): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width  = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fff";

  for (const poly of CONTINENTS) {
    ctx.beginPath();
    for (let i = 0; i < poly.length; i++) {
      const [lon, lat] = poly[i];
      const px = ((lon + 180) / 360) * W;
      const py = ((90  - lat) / 180) * H;
      if (i === 0) ctx.moveTo(px, py);
      else         ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  return ctx.getImageData(0, 0, W, H);
}

function sampleLandMask(mask: ImageData, lat: number, lon: number): boolean {
  const W = mask.width;
  const H = mask.height;
  // Normalise lon to [-180, 180]
  const normLon = ((lon % 360) + 540) % 360 - 180;
  const px = Math.min(W - 1, Math.max(0, Math.floor(((normLon + 180) / 360) * W)));
  const py = Math.min(H - 1, Math.max(0, Math.floor(((90 - lat)  / 180) * H)));
  return mask.data[(py * W + px) * 4] > 127;
}

/* ─── Globe dot geometry ────────────────────────────────────────────── */
interface GlobeDots {
  land:  Float32Array;
  ocean: Float32Array;
}

function buildGlobeDots(N: number, mask: ImageData): GlobeDots {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const landPts: number[]  = [];
  const oceanPts: number[] = [];

  for (let i = 0; i < N; i++) {
    const y   = 1 - (i / (N - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const thetaFib = goldenAngle * i;
    const x = rad * Math.cos(thetaFib);
    const z = rad * Math.sin(thetaFib);

    // Convert to geographic coords (uses same convention as latLonToVec3)
    const [lat, lon] = vec3ToLatLon(x, y, z);

    if (sampleLandMask(mask, lat, lon)) {
      landPts.push(x, y, z);
    } else {
      oceanPts.push(x, y, z);
    }
  }

  return {
    land:  new Float32Array(landPts),
    ocean: new Float32Array(oceanPts),
  };
}

/* Circular dot texture */
function makeCircleTex(size = 64): THREE.CanvasTexture {
  const c   = document.createElement("canvas");
  c.width   = size;
  c.height  = size;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.4, 0, Math.PI * 2);
  ctx.fillStyle = "white";
  ctx.fill();
  return new THREE.CanvasTexture(c);
}

/* ─── Mood palette ──────────────────────────────────────────────────── */
type Mood = "daylight" | "midnight" | "blueprint";

const PALETTE: Record<Mood, { land: string; ocean: string }> = {
  daylight:  { land: "#6E5F45", ocean: "#A89880" },
  midnight:  { land: "#7A9BBF", ocean: "#3A5068" },
  blueprint: { land: "#5BA0D8", ocean: "#1A4060" },
};

/* ─── DotGlobe component ────────────────────────────────────────────── */
function DotGlobe({ mood }: { mood: Mood }) {
  const LAND_MASK_W = 512;
  const LAND_MASK_H = 256;
  const DOT_COUNT   = 7000;

  const { landGeo, oceanGeo, landMat, oceanMat } = useMemo(() => {
    const mask  = buildLandMask(LAND_MASK_W, LAND_MASK_H);
    const dots  = buildGlobeDots(DOT_COUNT, mask);
    const tex   = makeCircleTex(64);

    const lGeo  = new THREE.BufferGeometry();
    lGeo.setAttribute("position", new THREE.Float32BufferAttribute(dots.land,  3));

    const oGeo  = new THREE.BufferGeometry();
    oGeo.setAttribute("position", new THREE.Float32BufferAttribute(dots.ocean, 3));

    const base: Partial<THREE.PointsMaterialParameters> = {
      map: tex, alphaTest: 0.4, transparent: true,
      sizeAttenuation: true, depthWrite: false,
    };

    const lMat = new THREE.PointsMaterial({ ...base, size: 0.026, color: new THREE.Color(PALETTE[mood].land),  opacity: 0.82 });
    const oMat = new THREE.PointsMaterial({ ...base, size: 0.018, color: new THREE.Color(PALETTE[mood].ocean), opacity: 0.14 });

    return { landGeo: lGeo, oceanGeo: oGeo, landMat: lMat, oceanMat: oMat };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Mood color update — no geometry rebuild
  useEffect(() => {
    landMat.color.set(PALETTE[mood].land);
    landMat.needsUpdate = true;
    oceanMat.color.set(PALETTE[mood].ocean);
    oceanMat.needsUpdate = true;
  }, [mood, landMat, oceanMat]);

  return (
    <>
      <points geometry={landGeo}  material={landMat}  />
      <points geometry={oceanGeo} material={oceanMat} />
    </>
  );
}

/* ─── City marker ───────────────────────────────────────────────────── */
function CityMarker({
  city, index, isSelected, isHovered, onHover, onClick,
}: {
  city: City; index: number;
  isSelected: boolean; isHovered: boolean;
  onHover: (i: number | null) => void; onClick: (i: number) => void;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const active  = isSelected || isHovered;
  const pos     = useMemo(() => latLonToVec3(city.lat, city.lon, 1.04), [city]);

  useFrame(() => {
    if (coreRef.current) {
      const ts = isSelected ? 2.0 : isHovered ? 1.5 : 1.0;
      coreRef.current.scale.x += (ts - coreRef.current.scale.x) * 0.14;
      coreRef.current.scale.y  = coreRef.current.scale.x;
      coreRef.current.scale.z  = coreRef.current.scale.x;
    }
    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshBasicMaterial;
      const to  = isSelected ? 0.50 : isHovered ? 0.24 : 0;
      mat.opacity += (to - mat.opacity) * 0.14;
    }
  });

  return (
    <group position={pos}>
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshBasicMaterial color="#C8551B" transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh
        ref={coreRef}
        onPointerEnter={(e) => { e.stopPropagation(); onHover(index); document.body.style.cursor = "pointer"; }}
        onPointerLeave={()  => { onHover(null);       document.body.style.cursor = "default"; }}
        onClick={(e)        => { e.stopPropagation(); onClick(index); }}
      >
        <sphereGeometry args={[0.018, 10, 10]} />
        <meshBasicMaterial color={active ? "#C8551B" : "#E0935A"} />
      </mesh>
    </group>
  );
}

/* ─── Globe group (rotation + focus animation) ──────────────────────── */
function GlobeGroup({
  selectedIdx, mood, hoveredIdx, onHover, onSelect,
}: {
  selectedIdx: number | null; mood: Mood;
  hoveredIdx: number | null;
  onHover: (i: number | null) => void; onSelect: (i: number) => void;
}) {
  const groupRef  = useRef<THREE.Group>(null);
  const targetY   = useRef(0);
  const targetX   = useRef(0);
  const focusing  = useRef(false);

  useEffect(() => {
    if (selectedIdx !== null) {
      const c      = CITIES[selectedIdx];
      targetY.current  = -c.lon * (Math.PI / 180);
      targetX.current  =  c.lat * (Math.PI / 180) * 0.28;
      focusing.current = true;
    }
  }, [selectedIdx]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const rot = groupRef.current.rotation;

    if (focusing.current) {
      rot.y += (targetY.current - rot.y) * 0.055;
      rot.x += (targetX.current - rot.x) * 0.055;
      if (Math.abs(targetY.current - rot.y) < 0.001 &&
          Math.abs(targetX.current - rot.x) < 0.001) {
        focusing.current = false;
      }
    } else if (selectedIdx === null) {
      rot.y += delta * 0.09;
    }
  });

  return (
    <group ref={groupRef}>
      <DotGlobe mood={mood} />
      {CITIES.map((city, i) => (
        <CityMarker
          key={city.name} city={city} index={i}
          isSelected={selectedIdx === i}
          isHovered={hoveredIdx === i}
          onHover={onHover}
          onClick={onSelect}
        />
      ))}
    </group>
  );
}

/* ─── Photo placeholder card ────────────────────────────────────────── */
function PhotoCard({ index }: { index: number }) {
  const wide = index % 3 !== 1; // alternating aspect ratios
  return (
    <div style={{
      flexShrink:      0,
      width:           wide ? "160px" : "110px",
      aspectRatio:     wide ? "4/3"   : "3/4",
      backgroundColor: "color-mix(in srgb, var(--ink) 7%, transparent)",
      border:          "0.5px solid color-mix(in oklab, var(--ink) 14%, transparent)",
      position:        "relative",
      display:         "flex",
      alignItems:      "center",
      justifyContent:  "center",
    }}>
      {[
        { top: 5, left: 5,    borderTop:    "0.5px solid var(--orange)", borderLeft:   "0.5px solid var(--orange)" },
        { top: 5, right: 5,   borderTop:    "0.5px solid var(--orange)", borderRight:  "0.5px solid var(--orange)" },
        { bottom: 5, left: 5,  borderBottom: "0.5px solid var(--orange)", borderLeft:   "0.5px solid var(--orange)" },
        { bottom: 5, right: 5, borderBottom: "0.5px solid var(--orange)", borderRight:  "0.5px solid var(--orange)" },
      ].map((s, j) => (
        <span key={j} style={{ position: "absolute", width: 9, height: 9, ...s } as React.CSSProperties} />
      ))}
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)", letterSpacing: "var(--tracking-wider)", opacity: 0.28 }}>
        IMG.{String(index + 1).padStart(2, "0")}
      </span>
    </div>
  );
}

/* ─── City panel (slides in from right) ─────────────────────────────── */
function CityPanel({ city, onClose }: { city: City | null; onClose: () => void }) {
  const open = city !== null;
  return (
    <div
      aria-hidden={!open}
      style={{
        position:        "absolute",
        top: 0, right: 0, bottom: 0,
        width:           "360px",
        transform:       open ? "translateX(0)" : "translateX(100%)",
        transition:      "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
        backgroundColor: "color-mix(in srgb, var(--paper) 88%, transparent)",
        backdropFilter:  "blur(20px)",
        borderLeft:      "0.5px solid color-mix(in oklab, var(--ink) 16%, transparent)",
        display:         "flex",
        flexDirection:   "column",
        padding:         "80px var(--space-6) var(--space-6)",
        gap:             "var(--space-5)",
        zIndex:          10,
        overflowY:       "auto",
      }}
    >
      {city && (
        <>
          {/* ── Header ── */}
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)", letterSpacing: "var(--tracking-wider)", color: "var(--orange)", marginBottom: "var(--space-2)" }}>
              FIG.07 · FIELD NOTES · {city.country}
            </div>
            <div style={{ fontSize: "clamp(32px, 5vw, var(--fs-h2))", fontWeight: 700, letterSpacing: "var(--tracking-tight)", lineHeight: 1, marginBottom: "var(--space-3)" }}>
              {city.name}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wide)", opacity: 0.45, lineHeight: "var(--leading-loose)" }}>
              {Math.abs(city.lat).toFixed(2)}°{city.lat >= 0 ? "N" : "S"} ·{" "}
              {Math.abs(city.lon).toFixed(2)}°{city.lon >= 0 ? "E" : "W"}
              <br />{city.note}
            </div>
          </div>

          {/* ── Divider ── */}
          <div style={{ height: "0.5px", background: "color-mix(in oklab, var(--ink) 14%, transparent)" }} />

          {/* ── Photo strip ── */}
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", opacity: 0.38, marginBottom: "var(--space-3)" }}>
              {city.frames} FRAMES · SCROLL →
            </div>
            <div style={{ display: "flex", gap: "var(--space-3)", overflowX: "auto", paddingBottom: "var(--space-2)", scrollbarWidth: "none" }}>
              {Array.from({ length: city.frames }).map((_, i) => <PhotoCard key={i} index={i} />)}
            </div>
          </div>

          {/* ── Stats ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)", marginTop: "auto" }}>
            {[
              { label: "VISITS", value: Math.ceil(city.frames / 2) },
              { label: "FRAMES", value: city.frames },
            ].map(({ label, value }) => (
              <div key={label} style={{ border: "0.5px solid color-mix(in oklab, var(--ink) 14%, transparent)", padding: "var(--space-3) var(--space-4)" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)", letterSpacing: "var(--tracking-wider)", opacity: 0.4, marginBottom: "var(--space-1)" }}>{label}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-h3)", fontWeight: 700, color: "var(--orange)" }}>{value}</div>
              </div>
            ))}
          </div>

          {/* ── Close ── */}
          <button
            onClick={onClose}
            style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", border: "0.5px solid color-mix(in oklab, var(--ink) 22%, transparent)", background: "none", color: "var(--ink)", opacity: 0.45, padding: "var(--space-3) var(--space-4)", cursor: "pointer", alignSelf: "flex-start", transition: "opacity 0.15s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.9"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.45"; }}
          >
            × CLOSE FIELD NOTES
          </button>
        </>
      )}
    </div>
  );
}

/* ─── Corner marks ──────────────────────────────────────────────────── */
function CornerMarks() {
  const bv = "0.5px solid color-mix(in oklab, var(--ink) 22%, transparent)";
  return (
    <>
      {([
        { top: 16, left: 40, borderTop: bv, borderLeft: bv },
        { top: 16, right: 40, borderTop: bv, borderRight: bv },
        { bottom: 16, left: 40, borderBottom: bv, borderLeft: bv },
        { bottom: 16, right: 40, borderBottom: bv, borderRight: bv },
      ] as React.CSSProperties[]).map((s, i) => (
        <span key={i} aria-hidden style={{ position: "absolute", width: 18, height: 18, pointerEvents: "none", zIndex: 5, ...s }} />
      ))}
    </>
  );
}

/* ─── Main export ───────────────────────────────────────────────────── */
export default function GlobePreview() {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hoveredIdx,  setHoveredIdx]  = useState<number | null>(null);
  const [mood,        setMood]        = useState<Mood>("daylight");

  useEffect(() => {
    const html   = document.documentElement;
    const update = () => setMood((html.dataset.mood as Mood) ?? "daylight");
    update();
    const obs = new MutationObserver(update);
    obs.observe(html, { attributes: true, attributeFilter: ["data-mood"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => () => { document.body.style.cursor = "default"; }, []);

  return (
    <div style={{ position: "relative", width: "100%", height: "100vh", overflow: "hidden" }}>

      {/* ── Globe canvas ── */}
      <Canvas
        camera={{ position: [0, 0, 2.85], fov: 44 }}
        style={{ background: "transparent" }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.7} />
        <pointLight position={[4, 4, 6]} intensity={1.4} />
        <GlobeGroup
          selectedIdx={selectedIdx}
          mood={mood}
          hoveredIdx={hoveredIdx}
          onHover={setHoveredIdx}
          onSelect={setSelectedIdx}
        />
      </Canvas>

      {/* ── Page header ── */}
      <div aria-hidden style={{ position: "absolute", top: "calc(64px + var(--space-6))", left: "var(--margin-desk)", pointerEvents: "none", zIndex: 5 }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", color: "var(--orange)", opacity: 0.75, marginBottom: "var(--space-2)" }}>
          FIG.07 · FIELD JOURNAL
        </div>
        <div style={{ fontSize: "var(--fs-h1)", fontWeight: 700, letterSpacing: "var(--tracking-tight)", lineHeight: 1 }}>
          Travels
        </div>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wide)", opacity: 0.38, marginTop: "var(--space-3)" }}>
          {CITIES.length} CITIES LOGGED
        </div>
      </div>

      {/* ── Silkscreen annotation ── */}
      <div aria-hidden style={{
        position: "absolute", bottom: "var(--space-6)",
        right: selectedIdx !== null ? "380px" : "var(--margin-desk)",
        transition: "right 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
        fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)",
        letterSpacing: "var(--tracking-wider)", opacity: 0.25,
        pointerEvents: "none", zIndex: 5, textAlign: "right", lineHeight: "var(--leading-loose)",
      }}>
        ENG-001 · SAIDEV LAKKAKULA<br />
        TRAVEL LOG · REV 2026
      </div>

      {/* ── Hint ── */}
      {selectedIdx === null && (
        <div aria-hidden style={{
          position: "absolute", bottom: "var(--space-6)", left: "50%", transform: "translateX(-50%)",
          fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)",
          letterSpacing: "var(--tracking-wider)", opacity: 0.3,
          pointerEvents: "none", zIndex: 5, whiteSpace: "nowrap",
        }}>
          ● CLICK A CITY TO OPEN FIELD NOTES
        </div>
      )}

      <CornerMarks />

      {/* ── City panel ── */}
      <CityPanel city={selectedIdx !== null ? CITIES[selectedIdx] : null} onClose={() => setSelectedIdx(null)} />
    </div>
  );
}
