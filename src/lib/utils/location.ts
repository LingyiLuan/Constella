// ===========================================
// Location Utilities
// ===========================================

// -------------------------------------------
// Major City Coordinates
// -------------------------------------------

interface CityCoordinates {
  lat: number;
  lng: number;
}

// Pre-defined city centers for common tech hubs
const CITY_COORDINATES: Record<string, CityCoordinates> = {
  // North America
  'san francisco': { lat: 37.7749, lng: -122.4194 },
  'new york': { lat: 40.7128, lng: -74.006 },
  'seattle': { lat: 47.6062, lng: -122.3321 },
  'austin': { lat: 30.2672, lng: -97.7431 },
  'boston': { lat: 42.3601, lng: -71.0589 },
  'los angeles': { lat: 34.0522, lng: -118.2437 },
  'denver': { lat: 39.7392, lng: -104.9903 },
  'chicago': { lat: 41.8781, lng: -87.6298 },
  'toronto': { lat: 43.6532, lng: -79.3832 },
  'vancouver': { lat: 49.2827, lng: -123.1207 },
  'montreal': { lat: 45.5017, lng: -73.5673 },

  // Europe
  'london': { lat: 51.5074, lng: -0.1278 },
  'berlin': { lat: 52.52, lng: 13.405 },
  'amsterdam': { lat: 52.3676, lng: 4.9041 },
  'paris': { lat: 48.8566, lng: 2.3522 },
  'dublin': { lat: 53.3498, lng: -6.2603 },
  'stockholm': { lat: 59.3293, lng: 18.0686 },
  'zurich': { lat: 47.3769, lng: 8.5417 },
  'munich': { lat: 48.1351, lng: 11.582 },
  'barcelona': { lat: 41.3851, lng: 2.1734 },
  'lisbon': { lat: 38.7223, lng: -9.1393 },

  // Asia
  'singapore': { lat: 1.3521, lng: 103.8198 },
  'tokyo': { lat: 35.6762, lng: 139.6503 },
  'seoul': { lat: 37.5665, lng: 126.978 },
  'beijing': { lat: 39.9042, lng: 116.4074 },
  'shanghai': { lat: 31.2304, lng: 121.4737 },
  'hong kong': { lat: 22.3193, lng: 114.1694 },
  'bangalore': { lat: 12.9716, lng: 77.5946 },
  'mumbai': { lat: 19.076, lng: 72.8777 },
  'taipei': { lat: 25.033, lng: 121.5654 },
  'jakarta': { lat: -6.2088, lng: 106.8456 },

  // Australia & NZ
  'sydney': { lat: -33.8688, lng: 151.2093 },
  'melbourne': { lat: -37.8136, lng: 144.9631 },
  'auckland': { lat: -36.8509, lng: 174.7645 },

  // South America
  'sao paulo': { lat: -23.5505, lng: -46.6333 },
  'buenos aires': { lat: -34.6037, lng: -58.3816 },
  'mexico city': { lat: 19.4326, lng: -99.1332 },
  'bogota': { lat: 4.711, lng: -74.0721 },

  // Middle East & Africa
  'tel aviv': { lat: 32.0853, lng: 34.7818 },
  'dubai': { lat: 25.2048, lng: 55.2708 },
  'cape town': { lat: -33.9249, lng: 18.4241 },
  'nairobi': { lat: -1.2921, lng: 36.8219 },
  'lagos': { lat: 6.5244, lng: 3.3792 },
};

// -------------------------------------------
// Fuzzy Location Generator
// -------------------------------------------

/**
 * Generate fuzzy coordinates for a city.
 * Adds random offset within ~5km radius for privacy.
 */
export function fuzzyLocation(
  city: string,
  country: string
): CityCoordinates {
  const cityKey = city.toLowerCase();

  // Get base coordinates
  let baseCoords = CITY_COORDINATES[cityKey];

  if (!baseCoords) {
    // If city not found, use country center approximation
    // or generate from a hash of the city name
    baseCoords = generateCoordsFromName(city, country);
  }

  // Add random offset (~5km radius)
  // 1 degree of latitude ≈ 111km
  // 1 degree of longitude varies by latitude, roughly 111km * cos(lat)
  const latOffset = (Math.random() - 0.5) * 0.09; // ~5km
  const lngOffset = (Math.random() - 0.5) * 0.09 / Math.cos(baseCoords.lat * Math.PI / 180);

  return {
    lat: baseCoords.lat + latOffset,
    lng: baseCoords.lng + lngOffset,
  };
}

/**
 * Generate approximate coordinates from city/country name.
 * Uses a simple hash to create deterministic but approximate coords.
 */
function generateCoordsFromName(city: string, country: string): CityCoordinates {
  const combined = `${city}${country}`.toLowerCase();

  // Simple hash function
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }

  // Map hash to lat/lng ranges
  // Latitude: -60 to 70 (most populated areas)
  // Longitude: -180 to 180
  const lat = ((hash & 0xFFFF) / 0xFFFF) * 130 - 60;
  const lng = (((hash >> 16) & 0xFFFF) / 0xFFFF) * 360 - 180;

  return { lat, lng };
}

// -------------------------------------------
// Distance Calculation
// -------------------------------------------

/**
 * Calculate distance between two points in kilometers.
 * Uses Haversine formula.
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

// -------------------------------------------
// Timezone Helpers
// -------------------------------------------

export function getTimezoneFromCoords(lat: number, lng: number): string {
  // Rough timezone estimation from longitude
  // Each 15 degrees of longitude = 1 hour
  const offset = Math.round(lng / 15);
  const sign = offset >= 0 ? '+' : '';
  return `UTC${sign}${offset}`;
}

// -------------------------------------------
// Location Display
// -------------------------------------------

export function formatLocation(city: string, country: string): string {
  return `${city}, ${country}`;
}

export function getRegionFromCountry(country: string): string {
  const regions: Record<string, string[]> = {
    'North America': ['United States', 'Canada', 'Mexico'],
    'Europe': [
      'United Kingdom', 'Germany', 'France', 'Netherlands', 'Ireland',
      'Sweden', 'Switzerland', 'Spain', 'Portugal', 'Italy', 'Poland',
      'Denmark', 'Norway', 'Finland', 'Belgium', 'Austria',
    ],
    'Asia': [
      'China', 'Japan', 'South Korea', 'Singapore', 'India', 'Taiwan',
      'Hong Kong', 'Indonesia', 'Vietnam', 'Thailand', 'Malaysia',
      'Philippines',
    ],
    'Oceania': ['Australia', 'New Zealand'],
    'South America': ['Brazil', 'Argentina', 'Chile', 'Colombia', 'Peru'],
    'Middle East': ['Israel', 'UAE', 'Saudi Arabia', 'Turkey'],
    'Africa': ['South Africa', 'Nigeria', 'Kenya', 'Egypt', 'Morocco'],
  };

  for (const [region, countries] of Object.entries(regions)) {
    if (countries.includes(country)) {
      return region;
    }
  }
  return 'Other';
}
