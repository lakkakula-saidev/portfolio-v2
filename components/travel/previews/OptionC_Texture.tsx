"use client";
/**
 * Option C — Canvas Texture / Classic Atlas
 *
 * • Countries filled as solid color polygons on a 2048×1024 canvas texture
 * • Visited countries: orange tint fill + bright border
 * • Unvisited: paper-tone fill + hairline border
 * • Ocean: dark background
 * • Texture mapped onto a THREE.SphereGeometry
 * • City markers rendered as sphere meshes on top
 */
import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CITIES, VISITED_IDS, CountryFeature, City,
  loadWorldData, latLonToVec3,
  splitAtAntimeridian,
} from "../world-data";

type Mood = "daylight" | "midnight" | "blueprint";

interface MoodColors {
  ocean: string; land: string; landVisited: string; landVisitedFill: string;
  border: string; borderVisited: string;
}

const PALETTE: Record<Mood, MoodColors> = {
  daylight: {
    ocean:           "#2A3A4A",
    land:            "#C8B898",
    landVisited:     "#E8C08A",
    landVisitedFill: "rgba(200,85,27,0.28)",
    border:          "rgba(100,80,55,0.55)",
    borderVisited:   "#C8551B",
  },
  midnight: {
    ocean:           "#0D1520",
    land:            "#1E2C3C",
    landVisited:     "#243444",
    landVisitedFill: "rgba(200,100,40,0.35)",
    border:          "rgba(80,110,150,0.45)",
    borderVisited:   "#E07030",
  },
  blueprint: {
    ocean:           "#04111E",
    land:            "#0A2035",
    landVisited:     "#0E2845",
    landVisitedFill: "rgba(220,120,40,0.40)",
    border:          "rgba(60,140,200,0.40)",
    borderVisited:   "#E09030",
  },
};

/* ─── Canvas texture builder ─────────────────────────────────────────── */
function buildWorldTexture(features: CountryFeature[], mood: Mood): THREE.CanvasTexture {
  const W = 2048, H = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const pal = PALETTE[mood];

  // Ocean
  ctx.fillStyle = pal.ocean;
  ctx.fillRect(0, 0, W, H);

  function drawPoly(ring: [number, number][], fill: string, stroke: string, lineW: number) {
    ctx.beginPath();
    for (let i = 0; i < ring.length; i++) {
      const [lon, lat] = ring[i];
      // Three.js SphereGeometry UV offset: the seam is at lon=-90 (u=0), prime meridian at u=0.25
      // Shift canvas by +90° so lon=0 maps to u=0.25
      const u  = ((lon + 90 + 360) % 360) / 360;
      const px = u * W;
      const py = ((90 - lat) / 180) * H;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = lineW; ctx.stroke();
  }

  // Unvisited countries first
  for (const f of features) {
    if (!VISITED_IDS.has(f.id)) {
      for (const ring of f.rings) {
        drawPoly(ring, pal.land, pal.border, 0.8);
      }
    }
  }

  // Visited countries on top
  for (const f of features) {
    if (VISITED_IDS.has(f.id)) {
      for (const ring of f.rings) {
        drawPoly(ring, pal.landVisited, pal.borderVisited, 1.8);
        drawPoly(ring, pal.landVisitedFill, "transparent", 0);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

/* ─── Textured globe sphere ──────────────────────────────────────────── */
function WorldSphere({ features, mood }: { features: CountryFeature[]; mood: Mood }) {
  const meshRef = useRef<THREE.Mesh>(null);

  const texture = useMemo(
    () => buildWorldTexture(features, mood),
    [features, mood], // rebuild when mood changes (colors shift)
  );

  useEffect(() => () => { texture.dispose(); }, [texture]);

  return (
    <mesh ref={meshRef}>
      {/* phiStart=-π/2 aligns the UV seam with lon=-90 to match our canvas drawing */}
      <sphereGeometry args={[1, 80, 40, -Math.PI / 2]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
}

/* ─── City marker ────────────────────────────────────────────────────── */
function CityMarker({ city, index, isSelected, isHovered, onHover, onClick }: {
  city: City; index: number; isSelected: boolean; isHovered: boolean;
  onHover: (i: number | null) => void; onClick: (i: number) => void;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const pos     = useMemo(() => latLonToVec3(city.lat, city.lon, 1.05), [city]);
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
      mat.opacity += ((isSelected ? 0.55 : isHovered ? 0.28 : 0) - mat.opacity) * 0.14;
    }
  });

  return (
    <group position={pos}>
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshBasicMaterial color="#C8551B" transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={coreRef}
        onPointerEnter={(e) => { e.stopPropagation(); onHover(index); document.body.style.cursor = "pointer"; }}
        onPointerLeave={()  => { onHover(null); document.body.style.cursor = "default"; }}
        onClick={(e)        => { e.stopPropagation(); onClick(index); }}
      >
        <sphereGeometry args={[0.019, 10, 10]} />
        <meshBasicMaterial color={active ? "#FF6020" : "#E8A060"} />
      </mesh>
    </group>
  );
}

/* ─── Globe group ────────────────────────────────────────────────────── */
function GlobeGroup({ selectedIdx, mood, hoveredIdx, onHover, onSelect, features }: {
  selectedIdx: number | null; mood: Mood; hoveredIdx: number | null; features: CountryFeature[];
  onHover: (i: number | null) => void; onSelect: (i: number) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const targetY  = useRef(0), targetX = useRef(0), focusing = useRef(false);

  useEffect(() => {
    if (selectedIdx !== null) {
      const c = CITIES[selectedIdx];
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
      if (Math.abs(targetY.current - rot.y) < 0.001 && Math.abs(targetX.current - rot.x) < 0.001) focusing.current = false;
    } else if (selectedIdx === null) {
      rot.y += delta * 0.09;
    }
  });

  return (
    <group ref={groupRef}>
      <WorldSphere features={features} mood={mood} />
      {CITIES.map((city, i) => (
        <CityMarker key={city.name} city={city} index={i}
          isSelected={selectedIdx === i} isHovered={hoveredIdx === i}
          onHover={onHover} onClick={onSelect}
        />
      ))}
    </group>
  );
}

/* ─── City panel ─────────────────────────────────────────────────────── */
function CityPanel({ city, onClose }: { city: City | null; onClose: () => void }) {
  const open = city !== null;
  return (
    <div aria-hidden={!open} style={{
      position: "absolute", top: 0, right: 0, bottom: 0, width: "340px",
      transform: open ? "translateX(0)" : "translateX(100%)",
      transition: "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
      backgroundColor: "color-mix(in srgb, var(--paper) 90%, transparent)",
      backdropFilter: "blur(20px)",
      borderLeft: "0.5px solid color-mix(in oklab, var(--ink) 16%, transparent)",
      display: "flex", flexDirection: "column",
      padding: "80px var(--space-5) var(--space-5)", gap: "var(--space-4)", zIndex: 10, overflowY: "auto",
    }}>
      {city && <>
        <div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)", letterSpacing: "var(--tracking-wider)", color: "var(--orange)", marginBottom: "var(--space-2)" }}>FIG.07 · FIELD NOTES · {city.countryCode}</div>
          <div style={{ fontSize: "clamp(28px, 4vw, var(--fs-h2))", fontWeight: 700, letterSpacing: "var(--tracking-tight)", lineHeight: 1, marginBottom: "var(--space-3)" }}>{city.name}</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wide)", opacity: 0.45, lineHeight: "var(--leading-loose)" }}>
            {Math.abs(city.lat).toFixed(2)}°{city.lat >= 0 ? "N" : "S"} · {Math.abs(city.lon).toFixed(2)}°{city.lon >= 0 ? "E" : "W"}<br />{city.note}
          </div>
        </div>
        <div style={{ height: "0.5px", background: "color-mix(in oklab, var(--ink) 14%, transparent)" }} />
        <div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", opacity: 0.38, marginBottom: "var(--space-3)" }}>{city.frames} FRAMES · SCROLL →</div>
          <div style={{ display: "flex", gap: "12px", overflowX: "auto", paddingBottom: "8px", scrollbarWidth: "none" }}>
            {Array.from({ length: city.frames }).map((_, i) => (
              <div key={i} style={{ flexShrink: 0, width: i % 3 !== 1 ? "148px" : "104px", aspectRatio: i % 3 !== 1 ? "4/3" : "3/4", border: "0.5px solid color-mix(in oklab, var(--ink) 14%, transparent)", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {[{top:4,left:4,borderTop:"0.5px solid var(--orange)",borderLeft:"0.5px solid var(--orange)"},{top:4,right:4,borderTop:"0.5px solid var(--orange)",borderRight:"0.5px solid var(--orange)"},{bottom:4,left:4,borderBottom:"0.5px solid var(--orange)",borderLeft:"0.5px solid var(--orange)"},{bottom:4,right:4,borderBottom:"0.5px solid var(--orange)",borderRight:"0.5px solid var(--orange)"}].map((s,j)=>(<span key={j} style={{position:"absolute",width:8,height:8,...s} as React.CSSProperties} />))}
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)", opacity: 0.28 }}>IMG.{String(i+1).padStart(2,"0")}</span>
              </div>
            ))}
          </div>
        </div>
        <button onClick={onClose} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", border: "0.5px solid color-mix(in oklab, var(--ink) 22%, transparent)", background: "none", color: "var(--ink)", opacity: 0.45, padding: "var(--space-3) var(--space-4)", cursor: "pointer", alignSelf: "flex-start", marginTop: "auto" }}
          onMouseEnter={e=>{(e.currentTarget as HTMLButtonElement).style.opacity="0.9";}}
          onMouseLeave={e=>{(e.currentTarget as HTMLButtonElement).style.opacity="0.45";}}
        >× CLOSE</button>
      </>}
    </div>
  );
}

/* ─── Main ───────────────────────────────────────────────────────────── */
export default function OptionC_Texture() {
  const [features,    setFeatures]    = useState<CountryFeature[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hoveredIdx,  setHoveredIdx]  = useState<number | null>(null);
  const [mood,        setMood]        = useState<Mood>("daylight");
  const [loading,     setLoading]     = useState(true);

  useEffect(() => { loadWorldData().then(f => { setFeatures(f); setLoading(false); }); }, []);
  useEffect(() => {
    const html = document.documentElement;
    const upd  = () => setMood((html.dataset.mood as Mood) ?? "daylight");
    upd();
    const obs = new MutationObserver(upd);
    obs.observe(html, { attributes: true, attributeFilter: ["data-mood"] });
    return () => obs.disconnect();
  }, []);
  useEffect(() => () => { document.body.style.cursor = "default"; }, []);

  if (loading) return (
    <div style={{ width: "100%", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", opacity: 0.4 }}>LOADING WORLD DATA…</span>
    </div>
  );

  return (
    <div style={{ position: "relative", width: "100%", height: "100vh", overflow: "hidden" }}>
      <Canvas camera={{ position: [0, 0, 2.85], fov: 44 }} style={{ background: "transparent" }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={1.0} />
        <GlobeGroup selectedIdx={selectedIdx} mood={mood} hoveredIdx={hoveredIdx}
          onHover={setHoveredIdx} onSelect={setSelectedIdx} features={features} />
      </Canvas>

      <div aria-hidden style={{ position: "absolute", top: "calc(64px + var(--space-6))", left: "var(--margin-desk)", pointerEvents: "none", zIndex: 5 }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", color: "var(--orange)", opacity: 0.75, marginBottom: "var(--space-2)" }}>OPTION C · ATLAS TEXTURE</div>
        <div style={{ fontSize: "var(--fs-h1)", fontWeight: 700, letterSpacing: "var(--tracking-tight)", lineHeight: 1 }}>Travels</div>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", opacity: 0.38, marginTop: "var(--space-3)" }}>{CITIES.length} CITIES · {VISITED_IDS.size} COUNTRIES</div>
      </div>

      {([
        {top:16,left:40,borderTop:"0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)",borderLeft:"0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)"},
        {top:16,right:40,borderTop:"0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)",borderRight:"0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)"},
        {bottom:16,left:40,borderBottom:"0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)",borderLeft:"0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)"},
        {bottom:16,right:40,borderBottom:"0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)",borderRight:"0.5px solid color-mix(in oklab, var(--ink) 20%, transparent)"},
      ] as React.CSSProperties[]).map((s,i)=>(
        <span key={i} aria-hidden style={{position:"absolute",width:18,height:18,pointerEvents:"none",zIndex:5,...s}} />
      ))}

      {selectedIdx === null && (
        <div aria-hidden style={{ position: "absolute", bottom: "var(--space-6)", left: "50%", transform: "translateX(-50%)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", opacity: 0.3, pointerEvents: "none", zIndex: 5, whiteSpace: "nowrap" }}>
          ● CLICK A CITY TO OPEN FIELD NOTES
        </div>
      )}

      <CityPanel city={selectedIdx !== null ? CITIES[selectedIdx] : null} onClose={() => setSelectedIdx(null)} />
    </div>
  );
}
