"use client";
/**
 * Option A — Schematic Outlines (Conquer.earth style)
 *
 * • Country borders as Three.js LineSegments (orange = visited, hairline = unvisited)
 * • Fibonacci dot cloud (land/ocean classification from real TopoJSON mask)
 * • City markers + click-to-focus globe rotation + sliding panel
 */
import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CITIES, VISITED_IDS, CountryFeature, City,
  loadWorldData, latLonToVec3, vec3ToLatLon,
  splitAtAntimeridian, buildCountryMask, sampleMask, buildFibonacciPoints,
} from "../world-data";

type Mood = "daylight" | "midnight" | "blueprint";
const PALETTE: Record<Mood, { land: string; ocean: string; border: string }> = {
  daylight:  { land: "#7A6B50", ocean: "#9A8A70", border: "#2A2018" },
  midnight:  { land: "#6A8BA8", ocean: "#354858", border: "#8AAAC8" },
  blueprint: { land: "#4A90C8", ocean: "#1A3A58", border: "#7ABAEE" },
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

/* ─── Dot cloud (background) ────────────────────────────────────────── */
function DotGlobe({ features, mood }: { features: CountryFeature[]; mood: Mood }) {
  const objs = useMemo(() => {
    const mask = buildCountryMask(features, 512, 256, "binary");
    const pts  = buildFibonacciPoints(6000);
    const land: number[] = [], ocean: number[] = [];
    for (const p of pts) {
      (sampleMask(mask, p.lat, p.lon) > 127 ? land : ocean).push(p.x, p.y, p.z);
    }
    const tex = makeCircleTex();
    const base: Partial<THREE.PointsMaterialParameters> = {
      map: tex, alphaTest: 0.4, transparent: true, sizeAttenuation: true, depthWrite: false,
    };
    const landGeo  = new THREE.BufferGeometry(); landGeo.setAttribute("position", new THREE.Float32BufferAttribute(land, 3));
    const oceanGeo = new THREE.BufferGeometry(); oceanGeo.setAttribute("position", new THREE.Float32BufferAttribute(ocean, 3));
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

/* ─── Country outlines (the key visual) ─────────────────────────────── */
function CountryOutlines({ features, mood }: { features: CountryFeature[]; mood: Mood }) {
  const objs = useMemo(() => {
    const visitedPts: number[] = [], unvisitedPts: number[] = [];
    for (const f of features) {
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
    const vGeo = new THREE.BufferGeometry(); vGeo.setAttribute("position", new THREE.Float32BufferAttribute(visitedPts,   3));
    const uGeo = new THREE.BufferGeometry(); uGeo.setAttribute("position", new THREE.Float32BufferAttribute(unvisitedPts, 3));
    return {
      visited:   new THREE.LineSegments(vGeo, new THREE.LineBasicMaterial({ color: "#C8551B", transparent: true, opacity: 0.95 })),
      unvisited: new THREE.LineSegments(uGeo, new THREE.LineBasicMaterial({ color: PALETTE[mood].border, transparent: true, opacity: 0.18 })),
      unvisitedMat: (new THREE.LineSegments(uGeo)).material as THREE.LineBasicMaterial,
    };
  }, [features]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-derive unvisited material from the actual object
  useEffect(() => {
    const mat = objs.unvisited.material as THREE.LineBasicMaterial;
    mat.color.set(PALETTE[mood].border);
  }, [mood, objs]);

  return (
    <>
      <primitive object={objs.visited}   />
      <primitive object={objs.unvisited} />
    </>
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
      mat.opacity += ((isSelected ? 0.5 : isHovered ? 0.25 : 0) - mat.opacity) * 0.14;
    }
  });

  return (
    <group position={pos}>
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.042, 10, 10]} />
        <meshBasicMaterial color="#C8551B" transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={coreRef}
        onPointerEnter={(e) => { e.stopPropagation(); onHover(index); document.body.style.cursor = "pointer"; }}
        onPointerLeave={()  => { onHover(null); document.body.style.cursor = "default"; }}
        onClick={(e)        => { e.stopPropagation(); onClick(index); }}
      >
        <sphereGeometry args={[0.018, 10, 10]} />
        <meshBasicMaterial color={active ? "#C8551B" : "#E0935A"} />
      </mesh>
    </group>
  );
}

/* ─── Globe group (rotation + focus) ────────────────────────────────── */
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
      <DotGlobe features={features} mood={mood} />
      <CountryOutlines features={features} mood={mood} />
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
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-annotation)", letterSpacing: "var(--tracking-wider)", color: "var(--orange)", marginBottom: "var(--space-2)" }}>
            FIG.07 · FIELD NOTES · {city.countryCode}
          </div>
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
                {[{top:4,left:4,borderTop:"0.5px solid var(--orange)",borderLeft:"0.5px solid var(--orange)"},{top:4,right:4,borderTop:"0.5px solid var(--orange)",borderRight:"0.5px solid var(--orange)"},{bottom:4,left:4,borderBottom:"0.5px solid var(--orange)",borderLeft:"0.5px solid var(--orange)"},{bottom:4,right:4,borderBottom:"0.5px solid var(--orange)",borderRight:"0.5px solid var(--orange)"}].map((s,j)=>(
                  <span key={j} style={{position:"absolute",width:8,height:8,...s} as React.CSSProperties} />
                ))}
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
export default function OptionA_Outlines() {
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
        <ambientLight intensity={0.7} />
        <pointLight position={[4, 4, 6]} intensity={1.2} />
        <GlobeGroup selectedIdx={selectedIdx} mood={mood} hoveredIdx={hoveredIdx}
          onHover={setHoveredIdx} onSelect={setSelectedIdx} features={features} />
      </Canvas>

      {/* Header */}
      <div aria-hidden style={{ position: "absolute", top: "calc(64px + var(--space-6))", left: "var(--margin-desk)", pointerEvents: "none", zIndex: 5 }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", letterSpacing: "var(--tracking-wider)", color: "var(--orange)", opacity: 0.75, marginBottom: "var(--space-2)" }}>OPTION A · SCHEMATIC OUTLINES</div>
        <div style={{ fontSize: "var(--fs-h1)", fontWeight: 700, letterSpacing: "var(--tracking-tight)", lineHeight: 1 }}>Travels</div>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-mono-label)", opacity: 0.38, marginTop: "var(--space-3)" }}>{CITIES.length} CITIES · {VISITED_IDS.size} COUNTRIES</div>
      </div>

      {/* Corner marks */}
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
