/**
 * Single source of truth for travel city data and derived stats.
 *
 * Common ISO numeric codes for future cities:
 * DE=276  IN=356  GB=826  AE=784  SG=702  NL=528
 * US=840  FR=250  IT=380  ES=724  JP=392  AU=036
 * CA=124  TH=764  GR=300  PT=620  MX=484  BR=076
 */

export interface TravelCity {
  name: string;          // display name; slug = toSlug(name)
  countryCode: string;   // ISO 3166-1 alpha-2 (e.g. "DE") — shown in panel header
  countryId: string;     // ISO 3166-1 numeric string (e.g. "276") — used to color borders
  lat: number;
  lon: number;
  note: string;          // one-line context shown under coordinates
  photos: string[];      // filenames in public/travels/[slug]/  e.g. ["01.jpg","02.jpg"]
}

/** URL-safe slug: lowercase, spaces → hyphens */
export function toSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-");
}

// continent lookup by ISO alpha-2 code
const COUNTRY_CONTINENT: Record<string, string> = {
  DE: "Europe",
  AT: "Europe",
  CH: "Europe",
  GB: "Europe",
  FR: "Europe",
  NL: "Europe",
  BE: "Europe",
  ES: "Europe",
  IT: "Europe",
  PT: "Europe",
  GR: "Europe",
  PL: "Europe",
  SE: "Europe",
  NO: "Europe",
  DK: "Europe",
  FI: "Europe",
  CZ: "Europe",
  HU: "Europe",
  RO: "Europe",
  IN: "Asia",
  SG: "Asia",
  JP: "Asia",
  CN: "Asia",
  KR: "Asia",
  TH: "Asia",
  VN: "Asia",
  ID: "Asia",
  MY: "Asia",
  PH: "Asia",
  AE: "Asia",
  SA: "Asia",
  QA: "Asia",
  KW: "Asia",
  TR: "Asia",
  IL: "Asia",
  US: "North America",
  CA: "North America",
  MX: "North America",
  BR: "South America",
  AR: "South America",
  CO: "South America",
  CL: "South America",
  AU: "Oceania",
  NZ: "Oceania",
  ZA: "Africa",
  EG: "Africa",
  MA: "Africa",
  NG: "Africa",
  KE: "Africa",
};

export const TRAVEL_CITIES: TravelCity[] = [
  { name: "Hamburg",   countryCode: "DE", countryId: "276", lat:  53.55, lon:  10.00, note: "Current base · 2024→",    photos: [] },
  { name: "Munich",    countryCode: "DE", countryId: "276", lat:  48.14, lon:  11.58, note: "Oktoberfest season",       photos: [] },
  { name: "Berlin",    countryCode: "DE", countryId: "276", lat:  52.52, lon:  13.40, note: "Tech week + architecture", photos: [] },
  { name: "Hyderabad", countryCode: "IN", countryId: "356", lat:  17.39, lon:  78.49, note: "Hometown · ground zero",   photos: [] },
  { name: "London",    countryCode: "GB", countryId: "826", lat:  51.51, lon:  -0.12, note: "Transit + work sprint",    photos: [] },
  { name: "Dubai",     countryCode: "AE", countryId: "784", lat:  25.20, lon:  55.27, note: "Connection hub × 4",       photos: [] },
  { name: "Singapore", countryCode: "SG", countryId: "702", lat:   1.35, lon: 103.82, note: "Stopover · city-state",    photos: [] },
  { name: "Amsterdam", countryCode: "NL", countryId: "528", lat:  52.37, lon:   4.90, note: "Canals + conference",      photos: [] },
];

export const VISITED_IDS     = new Set(TRAVEL_CITIES.map(c => c.countryId));
export const CITY_COUNT      = TRAVEL_CITIES.length;
export const COUNTRY_COUNT   = VISITED_IDS.size;
export const CONTINENT_COUNT = new Set(
  TRAVEL_CITIES.map(c => COUNTRY_CONTINENT[c.countryCode] ?? "Unknown")
).size;
