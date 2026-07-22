/**
 * Shared geographic data utilities for travel globe previews.
 * Uses Natural Earth 1:110m TopoJSON from /public/world-110m.json
 */

/* ─── City data ─────────────────────────────────────────────────────── */
export interface City {
  name: string;
  countryCode: string;  // ISO 3166-1 alpha-2
  countryId: string;    // ISO 3166-1 numeric string (as in world-atlas)
  lat: number;
  lon: number;
  note: string;
  frames: number;
}

export const CITIES: City[] = [
  { name: "Hamburg",   countryCode: "DE", countryId: "276", lat:  53.55, lon:  10.00, note: "Current base · 2024→",    frames: 6 },
  { name: "Munich",    countryCode: "DE", countryId: "276", lat:  48.14, lon:  11.58, note: "Oktoberfest season",       frames: 4 },
  { name: "Berlin",    countryCode: "DE", countryId: "276", lat:  52.52, lon:  13.40, note: "Tech week + architecture", frames: 3 },
  { name: "Hyderabad", countryCode: "IN", countryId: "356", lat:  17.39, lon:  78.49, note: "Hometown · ground zero",   frames: 9 },
  { name: "London",    countryCode: "GB", countryId: "826", lat:  51.51, lon:  -0.12, note: "Transit + work sprint",    frames: 4 },
  { name: "Dubai",     countryCode: "AE", countryId: "784", lat:  25.20, lon:  55.27, note: "Connection hub × 4",       frames: 3 },
  { name: "Singapore", countryCode: "SG", countryId: "702", lat:   1.35, lon: 103.82, note: "Stopover · city-state",    frames: 2 },
  { name: "Amsterdam", countryCode: "NL", countryId: "528", lat:  52.37, lon:   4.90, note: "Canals + conference",      frames: 3 },
];

export const VISITED_IDS = new Set(CITIES.map(c => c.countryId));

/* ─── Geographic types ───────────────────────────────────────────────── */
export interface CountryFeature {
  id: string;
  rings: [number, number][][]; // each ring: array of [lon, lat] pairs
}

/* ─── Coordinate helpers ─────────────────────────────────────────────── */
/**
 * lat/lon → Three.js unit-sphere XYZ.
 * lon=0 (prime meridian) faces +Z (toward camera at rotation.y=0).
 */
export function latLonToVec3(lat: number, lon: number, r = 1): [number, number, number] {
  const phi   = (90 - lat) * (Math.PI / 180);
  const theta = lon        * (Math.PI / 180);
  return [
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.cos(theta),
  ];
}

/** Three.js sphere XYZ → [lat, lon] (inverse of latLonToVec3) */
export function vec3ToLatLon(x: number, y: number, z: number): [number, number] {
  const lat = Math.asin(Math.max(-1, Math.min(1, y))) * (180 / Math.PI);
  const lon = Math.atan2(x, z) * (180 / Math.PI);
  return [lat, lon];
}

/* ─── TopoJSON decoder ───────────────────────────────────────────────── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function decodeTopojson(topo: any): CountryFeature[] {
  const { scale, translate } = topo.transform as {
    scale: [number, number];
    translate: [number, number];
  };

  function decodeArc(arcIndex: number): [number, number][] {
    const reversed = arcIndex < 0;
    const rawArc   = topo.arcs[reversed ? ~arcIndex : arcIndex] as number[][];
    let x = 0, y = 0;
    const pts: [number, number][] = rawArc.map(([dx, dy]) => {
      x += dx; y += dy;
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
    });
    return reversed ? pts.reverse() : pts;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (topo.objects.countries.geometries as any[]).map((geo) => {
    const polygons: number[][][] =
      geo.type === "Polygon"      ? [geo.arcs as number[][]] :
      geo.type === "MultiPolygon" ?  geo.arcs as number[][][] : [];

    const rings: [number, number][][] = polygons.flatMap((polygon) =>
      polygon.map((ring) => ring.flatMap((arcIdx) => decodeArc(arcIdx)))
    );

    return { id: String(geo.id), rings };
  });
}

export async function loadWorldData(): Promise<CountryFeature[]> {
  const res  = await fetch("/world-110m.json");
  const topo = await res.json();
  return decodeTopojson(topo);
}

/* ─── Anti-meridian helper ───────────────────────────────────────────── */
/**
 * Split a polygon ring at anti-meridian crossings.
 * Prevents lines from drawing across the entire globe surface.
 */
export function splitAtAntimeridian(ring: [number, number][]): [number, number][][] {
  if (ring.length < 2) return [];
  const segments: [number, number][][] = [];
  let current: [number, number][] = [ring[0]];
  for (let i = 1; i < ring.length; i++) {
    if (Math.abs(ring[i][0] - ring[i - 1][0]) > 100) {
      if (current.length > 1) segments.push(current);
      current = [ring[i]];
    } else {
      current.push(ring[i]);
    }
  }
  if (current.length > 1) segments.push(current);
  return segments;
}

/* ─── Canvas land mask ───────────────────────────────────────────────── */
/**
 * Draw country polygons onto an equirectangular canvas.
 * Returns an ImageData for per-point Fibonacci classification.
 *
 * mode "binary"  — land=255, ocean=0
 * mode "visited" — visited=255, unvisited_land=128, ocean=0
 */
export function buildCountryMask(
  features: CountryFeature[],
  W: number,
  H: number,
  mode: "binary" | "visited",
): ImageData {
  const canvas   = document.createElement("canvas");
  canvas.width   = W;
  canvas.height  = H;
  const ctx      = canvas.getContext("2d")!;

  ctx.fillStyle  = "#000";
  ctx.fillRect(0, 0, W, H);

  function drawRing(ring: [number, number][], fill: string) {
    ctx.beginPath();
    for (let i = 0; i < ring.length; i++) {
      const [lon, lat] = ring[i];
      const px = ((lon + 180) / 360) * W;
      const py = ((90  - lat) / 180) * H;
      // Lift pen at antimeridian jumps instead of drawing a cross-canvas line
      if (i === 0 || Math.abs(lon - ring[i - 1][0]) > 180) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  if (mode === "binary") {
    for (const f of features)
      for (const ring of f.rings) drawRing(ring, "#fff");
  } else {
    // Unvisited land first (gray), then visited on top (white)
    for (const f of features)
      if (!VISITED_IDS.has(f.id))
        for (const ring of f.rings) drawRing(ring, "#808080");
    for (const f of features)
      if (VISITED_IDS.has(f.id))
        for (const ring of f.rings) drawRing(ring, "#fff");
  }

  return ctx.getImageData(0, 0, W, H);
}

export function sampleMask(mask: ImageData, lat: number, lon: number): number {
  const W      = mask.width;
  const H      = mask.height;
  const normLon = ((lon % 360) + 540) % 360 - 180;
  const px     = Math.min(W - 1, Math.max(0, Math.floor(((normLon + 180) / 360) * W)));
  const py     = Math.min(H - 1, Math.max(0, Math.floor(((90 - lat) / 180) * H)));
  return mask.data[(py * W + px) * 4]; // R channel
}

/* ─── Fibonacci sphere point generation ─────────────────────────────── */
export function buildFibonacciPoints(N: number): { x: number; y: number; z: number; lat: number; lon: number }[] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: N }, (_, i) => {
    const y   = 1 - (i / (N - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const t   = goldenAngle * i;
    const x   = rad * Math.cos(t);
    const z   = rad * Math.sin(t);
    const [lat, lon] = vec3ToLatLon(x, y, z);
    return { x, y, z, lat, lon };
  });
}

