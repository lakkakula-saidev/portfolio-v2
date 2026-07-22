/**
 * Data integrity assertions for travel-data.ts.
 * Plain TypeScript — no test framework required.
 * Run: npx ts-node lib/__tests__/travel-data.test.ts
 */
import {
  TRAVEL_CITIES,
  VISITED_IDS,
  CITY_COUNT,
  COUNTRY_COUNT,
  CONTINENT_COUNT,
  toSlug,
} from "../travel-data";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`FAIL: ${message}`);
}

assert(CITY_COUNT === 8, `CITY_COUNT should be 8, got ${CITY_COUNT}`);

for (const city of TRAVEL_CITIES) {
  assert(city.lat >= -90 && city.lat <= 90, `${city.name} lat out of range: ${city.lat}`);
  assert(city.lon >= -180 && city.lon <= 180, `${city.name} lon out of range: ${city.lon}`);
}

assert(COUNTRY_COUNT <= CITY_COUNT, `COUNTRY_COUNT (${COUNTRY_COUNT}) > CITY_COUNT (${CITY_COUNT})`);
assert(CONTINENT_COUNT >= 1, `CONTINENT_COUNT should be >= 1, got ${CONTINENT_COUNT}`);

const uniqueIds = new Set(TRAVEL_CITIES.map(c => c.countryId));
assert(VISITED_IDS.size === uniqueIds.size, `VISITED_IDS.size mismatch`);

assert(toSlug("New York") === "new-york", `toSlug("New York") should be "new-york"`);
assert(toSlug("Hamburg") === "hamburg", `toSlug("Hamburg") should be "hamburg"`);

console.log("travel-data: all assertions passed");
