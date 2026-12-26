/* ==========================================================================
   geo.js, destinations, airports, neighbourhoods
   ========================================================================== */

import { seeded } from '../core/util.js';

/* price = typical nightly rate in USD, used as the base for the catalogue   */
export const DESTINATIONS = [
  // ---- United States -------------------------------------------------------
  { id: 'diamond-bar',   city: 'Diamond Bar',    region: 'California',   country: 'United States', cc: 'US', lat: 34.029, lng: -117.810, price: 118, kind: 'city',     tags: ['family'] },
  { id: 'san-diego',     city: 'San Diego',      region: 'California',   country: 'United States', cc: 'US', lat: 32.716, lng: -117.161, price: 235, kind: 'beach',    tags: ['beach', 'family'] },
  { id: 'los-angeles',   city: 'Los Angeles',    region: 'California',   country: 'United States', cc: 'US', lat: 34.052, lng: -118.244, price: 214, kind: 'city',     tags: ['culture', 'family'] },
  { id: 'anaheim',       city: 'Anaheim',        region: 'California',   country: 'United States', cc: 'US', lat: 33.836, lng: -117.914, price: 168, kind: 'resort',   tags: ['family'] },
  { id: 'fremont',       city: 'Fremont',        region: 'California',   country: 'United States', cc: 'US', lat: 37.548, lng: -121.989, price: 149, kind: 'city',     tags: ['family'] },
  { id: 'san-francisco', city: 'San Francisco',  region: 'California',   country: 'United States', cc: 'US', lat: 37.775, lng: -122.419, price: 246, kind: 'city',     tags: ['culture'] },
  { id: 'santa-barbara', city: 'Santa Barbara',  region: 'California',   country: 'United States', cc: 'US', lat: 34.421, lng: -119.698, price: 298, kind: 'beach',    tags: ['beach', 'wellness'] },
  { id: 'palm-springs',  city: 'Palm Springs',   region: 'California',   country: 'United States', cc: 'US', lat: 33.830, lng: -116.545, price: 219, kind: 'pool',     tags: ['wellness', 'family'] },
  { id: 'napa',          city: 'Napa',           region: 'California',   country: 'United States', cc: 'US', lat: 38.297, lng: -122.287, price: 331, kind: 'resort',   tags: ['wellness', 'culture'] },
  { id: 'lake-tahoe',    city: 'Lake Tahoe',     region: 'California',   country: 'United States', cc: 'US', lat: 39.096, lng: -120.032, price: 264, kind: 'mountain', tags: ['ski', 'family'] },
  { id: 'las-vegas',     city: 'Las Vegas',      region: 'Nevada',       country: 'United States', cc: 'US', lat: 36.170, lng: -115.140, price: 156, kind: 'city',     tags: ['culture', 'family'] },
  { id: 'phoenix',       city: 'Phoenix',        region: 'Arizona',      country: 'United States', cc: 'US', lat: 33.448, lng: -112.074, price: 162, kind: 'pool',     tags: ['wellness', 'family'] },
  { id: 'sedona',        city: 'Sedona',         region: 'Arizona',      country: 'United States', cc: 'US', lat: 34.870, lng: -111.761, price: 289, kind: 'mountain', tags: ['wellness'] },
  { id: 'denver',        city: 'Denver',         region: 'Colorado',     country: 'United States', cc: 'US', lat: 39.739, lng: -104.990, price: 178, kind: 'city',     tags: ['ski', 'family'] },
  { id: 'aspen',         city: 'Aspen',          region: 'Colorado',     country: 'United States', cc: 'US', lat: 39.191, lng: -106.818, price: 486, kind: 'ski',      tags: ['ski', 'wellness'] },
  { id: 'park-city',     city: 'Park City',      region: 'Utah',         country: 'United States', cc: 'US', lat: 40.646, lng: -111.498, price: 342, kind: 'ski',      tags: ['ski', 'family'] },
  { id: 'jackson',       city: 'Jackson',        region: 'Wyoming',      country: 'United States', cc: 'US', lat: 43.479, lng: -110.762, price: 358, kind: 'mountain', tags: ['ski'] },
  { id: 'seattle',       city: 'Seattle',        region: 'Washington',   country: 'United States', cc: 'US', lat: 47.606, lng: -122.332, price: 202, kind: 'city',     tags: ['culture'] },
  { id: 'portland',      city: 'Portland',       region: 'Oregon',       country: 'United States', cc: 'US', lat: 45.515, lng: -122.678, price: 165, kind: 'city',     tags: ['culture'] },
  { id: 'chicago',       city: 'Chicago',        region: 'Illinois',     country: 'United States', cc: 'US', lat: 41.878, lng: -87.630,  price: 189, kind: 'city',     tags: ['culture', 'family'] },
  { id: 'new-york',      city: 'New York',       region: 'New York',     country: 'United States', cc: 'US', lat: 40.713, lng: -74.006,  price: 312, kind: 'city',     tags: ['culture'] },
  { id: 'boston',        city: 'Boston',         region: 'Massachusetts', country: 'United States', cc: 'US', lat: 42.360, lng: -71.058, price: 268, kind: 'city',     tags: ['culture'] },
  { id: 'washington-dc', city: 'Washington',     region: 'D.C.',         country: 'United States', cc: 'US', lat: 38.907, lng: -77.037,  price: 224, kind: 'city',     tags: ['culture', 'family'] },
  { id: 'miami',         city: 'Miami',          region: 'Florida',      country: 'United States', cc: 'US', lat: 25.762, lng: -80.192,  price: 258, kind: 'beach',    tags: ['beach', 'culture'] },
  { id: 'orlando',       city: 'Orlando',        region: 'Florida',      country: 'United States', cc: 'US', lat: 28.538, lng: -81.379,  price: 142, kind: 'resort',   tags: ['family'] },
  { id: 'key-west',      city: 'Key West',       region: 'Florida',      country: 'United States', cc: 'US', lat: 24.556, lng: -81.780,  price: 379, kind: 'beach',    tags: ['beach', 'wellness'] },
  { id: 'new-orleans',   city: 'New Orleans',    region: 'Louisiana',    country: 'United States', cc: 'US', lat: 29.951, lng: -90.072,  price: 186, kind: 'city',     tags: ['culture'] },
  { id: 'nashville',     city: 'Nashville',      region: 'Tennessee',    country: 'United States', cc: 'US', lat: 36.163, lng: -86.781,  price: 208, kind: 'city',     tags: ['culture'] },
  { id: 'pigeon-forge',  city: 'Pigeon Forge',   region: 'Tennessee',    country: 'United States', cc: 'US', lat: 35.789, lng: -83.554,  price: 132, kind: 'cabin',    tags: ['family'] },
  { id: 'austin',        city: 'Austin',         region: 'Texas',        country: 'United States', cc: 'US', lat: 30.267, lng: -97.743,  price: 197, kind: 'city',     tags: ['culture'] },
  { id: 'dallas',        city: 'Dallas',         region: 'Texas',        country: 'United States', cc: 'US', lat: 32.777, lng: -96.797,  price: 154, kind: 'city',     tags: ['family'] },
  { id: 'houston',       city: 'Houston',        region: 'Texas',        country: 'United States', cc: 'US', lat: 29.760, lng: -95.370,  price: 138, kind: 'city',     tags: ['family'] },
  { id: 'san-antonio',   city: 'San Antonio',    region: 'Texas',        country: 'United States', cc: 'US', lat: 29.424, lng: -98.494,  price: 129, kind: 'city',     tags: ['family', 'culture'] },
  { id: 'charleston',    city: 'Charleston',     region: 'South Carolina', country: 'United States', cc: 'US', lat: 32.777, lng: -79.931, price: 246, kind: 'city',    tags: ['culture', 'wellness'] },
  { id: 'myrtle-beach',  city: 'Myrtle Beach',   region: 'South Carolina', country: 'United States', cc: 'US', lat: 33.689, lng: -78.886, price: 148, kind: 'beach',   tags: ['beach', 'family'] },
  { id: 'savannah',      city: 'Savannah',       region: 'Georgia',      country: 'United States', cc: 'US', lat: 32.081, lng: -81.091,  price: 189, kind: 'city',     tags: ['culture'] },
  { id: 'asheville',     city: 'Asheville',      region: 'North Carolina', country: 'United States', cc: 'US', lat: 35.595, lng: -82.552, price: 214, kind: 'mountain', tags: ['wellness', 'culture'] },
  { id: 'honolulu',      city: 'Honolulu',       region: 'Hawaii',       country: 'United States', cc: 'US', lat: 21.307, lng: -157.858, price: 276, kind: 'beach',    tags: ['beach', 'wellness'] },
  { id: 'maui',          city: 'Maui',           region: 'Hawaii',       country: 'United States', cc: 'US', lat: 20.798, lng: -156.332, price: 398, kind: 'beach',    tags: ['beach', 'wellness'] },
  { id: 'anchorage',     city: 'Anchorage',      region: 'Alaska',       country: 'United States', cc: 'US', lat: 61.218, lng: -149.900, price: 176, kind: 'mountain', tags: ['ski'] },

  // ---- International -------------------------------------------------------
  { id: 'cancun',        city: 'Cancún',         region: 'Quintana Roo', country: 'Mexico',        cc: 'MX', lat: 21.161, lng: -86.851,  price: 168, kind: 'beach',    tags: ['beach', 'family'] },
  { id: 'cabo',          city: 'Cabo San Lucas', region: 'Baja California Sur', country: 'Mexico', cc: 'MX', lat: 22.891, lng: -109.912, price: 246, kind: 'beach',   tags: ['beach', 'wellness'] },
  { id: 'mexico-city',   city: 'Mexico City',    region: 'CDMX',         country: 'Mexico',        cc: 'MX', lat: 19.433, lng: -99.133,  price: 112, kind: 'city',     tags: ['culture'] },
  { id: 'toronto',       city: 'Toronto',        region: 'Ontario',      country: 'Canada',        cc: 'CA', lat: 43.653, lng: -79.383,  price: 186, kind: 'city',     tags: ['culture', 'family'] },
  { id: 'vancouver',     city: 'Vancouver',      region: 'British Columbia', country: 'Canada',    cc: 'CA', lat: 49.283, lng: -123.121, price: 214, kind: 'mountain', tags: ['ski', 'culture'] },
  { id: 'whistler',      city: 'Whistler',       region: 'British Columbia', country: 'Canada',    cc: 'CA', lat: 50.116, lng: -122.957, price: 312, kind: 'ski',      tags: ['ski', 'family'] },
  { id: 'london',        city: 'London',         region: 'England',      country: 'United Kingdom', cc: 'GB', lat: 51.507, lng: -0.128,  price: 242, kind: 'city',     tags: ['culture'] },
  { id: 'edinburgh',     city: 'Edinburgh',      region: 'Scotland',     country: 'United Kingdom', cc: 'GB', lat: 55.953, lng: -3.189,  price: 196, kind: 'city',     tags: ['culture'] },
  { id: 'paris',         city: 'Paris',          region: 'Île-de-France', country: 'France',       cc: 'FR', lat: 48.857, lng: 2.352,    price: 228, kind: 'city',     tags: ['culture', 'wellness'] },
  { id: 'nice',          city: 'Nice',           region: 'Côte d’Azur', country: 'France',    cc: 'FR', lat: 43.710, lng: 7.262,    price: 204, kind: 'beach',    tags: ['beach', 'culture'] },
  { id: 'rome',          city: 'Rome',           region: 'Lazio',        country: 'Italy',         cc: 'IT', lat: 41.903, lng: 12.496,   price: 189, kind: 'city',     tags: ['culture'] },
  { id: 'venice',        city: 'Venice',         region: 'Veneto',       country: 'Italy',         cc: 'IT', lat: 45.440, lng: 12.316,   price: 232, kind: 'city',     tags: ['culture'] },
  { id: 'amalfi',        city: 'Amalfi Coast',   region: 'Campania',     country: 'Italy',         cc: 'IT', lat: 40.634, lng: 14.602,   price: 356, kind: 'beach',    tags: ['beach', 'wellness'] },
  { id: 'barcelona',     city: 'Barcelona',      region: 'Catalonia',    country: 'Spain',         cc: 'ES', lat: 41.385, lng: 2.173,    price: 176, kind: 'city',     tags: ['culture', 'beach'] },
  { id: 'madrid',        city: 'Madrid',         region: 'Community of Madrid', country: 'Spain',  cc: 'ES', lat: 40.417, lng: -3.704,   price: 158, kind: 'city',     tags: ['culture'] },
  { id: 'lisbon',        city: 'Lisbon',         region: 'Lisbon District', country: 'Portugal',   cc: 'PT', lat: 38.722, lng: -9.139,   price: 146, kind: 'city',     tags: ['culture', 'beach'] },
  { id: 'amsterdam',     city: 'Amsterdam',      region: 'North Holland', country: 'Netherlands',  cc: 'NL', lat: 52.370, lng: 4.895,    price: 218, kind: 'city',     tags: ['culture'] },
  { id: 'zurich',        city: 'Zurich',         region: 'Zurich',       country: 'Switzerland',   cc: 'CH', lat: 47.377, lng: 8.542,    price: 298, kind: 'mountain', tags: ['ski', 'wellness'] },
  { id: 'zermatt',       city: 'Zermatt',        region: 'Valais',       country: 'Switzerland',   cc: 'CH', lat: 46.021, lng: 7.749,    price: 386, kind: 'ski',      tags: ['ski'] },
  { id: 'reykjavik',     city: 'Reykjavík',      region: 'Capital Region', country: 'Iceland',     cc: 'IS', lat: 64.147, lng: -21.942,  price: 254, kind: 'mountain', tags: ['wellness'] },
  { id: 'santorini',     city: 'Santorini',      region: 'South Aegean', country: 'Greece',        cc: 'GR', lat: 36.393, lng: 25.461,   price: 288, kind: 'beach',    tags: ['beach', 'wellness'] },
  { id: 'istanbul',      city: 'Istanbul',       region: 'Marmara',      country: 'Türkiye',       cc: 'TR', lat: 41.008, lng: 28.978,   price: 124, kind: 'city',     tags: ['culture'] },
  { id: 'dubai',         city: 'Dubai',          region: 'Dubai',        country: 'United Arab Emirates', cc: 'AE', lat: 25.205, lng: 55.271, price: 232, kind: 'city', tags: ['wellness', 'family'] },
  { id: 'marrakesh',     city: 'Marrakesh',      region: 'Marrakesh-Safi', country: 'Morocco',     cc: 'MA', lat: 31.630, lng: -7.981,   price: 118, kind: 'resort',   tags: ['culture', 'wellness'] },
  { id: 'cape-town',     city: 'Cape Town',      region: 'Western Cape', country: 'South Africa',  cc: 'ZA', lat: -33.925, lng: 18.424,  price: 138, kind: 'mountain', tags: ['beach', 'culture'] },
  { id: 'tokyo',         city: 'Tokyo',          region: 'Kantō',        country: 'Japan',         cc: 'JP', lat: 35.690, lng: 139.692,  price: 186, kind: 'city',     tags: ['culture', 'family'] },
  { id: 'kyoto',         city: 'Kyoto',          region: 'Kansai',       country: 'Japan',         cc: 'JP', lat: 35.012, lng: 135.768,  price: 172, kind: 'city',     tags: ['culture', 'wellness'] },
  { id: 'seoul',         city: 'Seoul',          region: 'Seoul',        country: 'South Korea',   cc: 'KR', lat: 37.567, lng: 126.978,  price: 142, kind: 'city',     tags: ['culture'] },
  { id: 'bangkok',       city: 'Bangkok',        region: 'Bangkok',      country: 'Thailand',      cc: 'TH', lat: 13.756, lng: 100.502,  price: 86,  kind: 'city',     tags: ['culture', 'wellness'] },
  { id: 'phuket',        city: 'Phuket',         region: 'Phuket',       country: 'Thailand',      cc: 'TH', lat: 7.880,  lng: 98.392,   price: 104, kind: 'beach',    tags: ['beach', 'wellness'] },
  { id: 'bali',          city: 'Bali',           region: 'Bali',         country: 'Indonesia',     cc: 'ID', lat: -8.409, lng: 115.189,  price: 96,  kind: 'beach',    tags: ['beach', 'wellness'] },
  { id: 'singapore',     city: 'Singapore',      region: 'Singapore',    country: 'Singapore',     cc: 'SG', lat: 1.352,  lng: 103.820,  price: 212, kind: 'city',     tags: ['family', 'culture'] },
  { id: 'da-nang',       city: 'Da Nang',        region: 'Da Nang Municipality', country: 'Vietnam', cc: 'VN', lat: 16.054, lng: 108.202, price: 53, kind: 'beach',   tags: ['beach', 'family'] },
  { id: 'hanoi',         city: 'Hanoi',          region: 'Hanoi',        country: 'Vietnam',       cc: 'VN', lat: 21.028, lng: 105.834,  price: 48,  kind: 'city',     tags: ['culture'] },
  { id: 'sydney',        city: 'Sydney',         region: 'New South Wales', country: 'Australia',  cc: 'AU', lat: -33.869, lng: 151.209, price: 208, kind: 'beach',    tags: ['beach', 'culture'] },
  { id: 'queenstown',    city: 'Queenstown',     region: 'Otago',        country: 'New Zealand',   cc: 'NZ', lat: -45.031, lng: 168.663, price: 246, kind: 'mountain', tags: ['ski', 'wellness'] },
  { id: 'rio',           city: 'Rio de Janeiro', region: 'Rio de Janeiro', country: 'Brazil',      cc: 'BR', lat: -22.907, lng: -43.173, price: 128, kind: 'beach',    tags: ['beach', 'culture'] },
  { id: 'buenos-aires',  city: 'Buenos Aires',   region: 'Buenos Aires', country: 'Argentina',     cc: 'AR', lat: -34.604, lng: -58.382, price: 98,  kind: 'city',     tags: ['culture'] },
];

export const label = (d) => `${d.city}, ${d.region}, ${d.country}`;
export const shortLabel = (d) => `${d.city}, ${d.region}`;

const BY_ID = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d]));
export const getDest = (id) => BY_ID[id] || null;

export function findDest(text) {
  if (!text) return null;
  const t = String(text).toLowerCase();
  return DESTINATIONS.find((d) => label(d).toLowerCase() === t)
      || DESTINATIONS.find((d) => d.city.toLowerCase() === t)
      || DESTINATIONS.find((d) => label(d).toLowerCase().includes(t))
      || null;
}

export function searchDests(q, limit = 6) {
  const t = String(q || '').trim().toLowerCase();
  if (!t) return DESTINATIONS.slice(0, limit);
  const starts = [], contains = [];
  for (const d of DESTINATIONS) {
    const l = label(d).toLowerCase();
    if (d.city.toLowerCase().startsWith(t)) starts.push(d);
    else if (l.includes(t)) contains.push(d);
  }
  return [...starts, ...contains].slice(0, limit);
}

/* ------------------------------------------------------- neighbourhoods */
const HOOD_POOL = [
  'Downtown', 'Old Town', 'Harbour District', 'Arts District', 'Riverside',
  'Airport Area', 'Historic Quarter', 'Beachfront', 'Uptown', 'Midtown',
  'University District', 'Marina', 'City Centre', 'North End', 'West Side',
];

export function neighborhoods(destId) {
  const d = getDest(destId);
  const r = seeded(`hoods|${destId}`);
  const base = r.picks(HOOD_POOL, 5);
  return [`${d ? d.city : 'City'} Centre`, ...base.filter((h) => h !== 'City Centre')].slice(0, 6);
}

/* ------------------------------------------------------------- airports */
export const AIRPORTS = [
  { code: 'LAX', city: 'Los Angeles', name: 'Los Angeles Intl.', country: 'United States', destId: 'los-angeles' },
  { code: 'JFK', city: 'New York', name: 'John F. Kennedy Intl.', country: 'United States', destId: 'new-york' },
  { code: 'EWR', city: 'Newark', name: 'Newark Liberty Intl.', country: 'United States', destId: 'new-york' },
  { code: 'SFO', city: 'San Francisco', name: 'San Francisco Intl.', country: 'United States', destId: 'san-francisco' },
  { code: 'SAN', city: 'San Diego', name: 'San Diego Intl.', country: 'United States', destId: 'san-diego' },
  { code: 'ONT', city: 'Ontario', name: 'Ontario Intl.', country: 'United States', destId: 'diamond-bar' },
  { code: 'SNA', city: 'Santa Ana', name: 'John Wayne Airport', country: 'United States', destId: 'anaheim' },
  { code: 'OAK', city: 'Oakland', name: 'Oakland Intl.', country: 'United States', destId: 'fremont' },
  { code: 'LAS', city: 'Las Vegas', name: 'Harry Reid Intl.', country: 'United States', destId: 'las-vegas' },
  { code: 'PHX', city: 'Phoenix', name: 'Sky Harbor Intl.', country: 'United States', destId: 'phoenix' },
  { code: 'DEN', city: 'Denver', name: 'Denver Intl.', country: 'United States', destId: 'denver' },
  { code: 'SLC', city: 'Salt Lake City', name: 'Salt Lake City Intl.', country: 'United States', destId: 'park-city' },
  { code: 'SEA', city: 'Seattle', name: 'Seattle-Tacoma Intl.', country: 'United States', destId: 'seattle' },
  { code: 'PDX', city: 'Portland', name: 'Portland Intl.', country: 'United States', destId: 'portland' },
  { code: 'ORD', city: 'Chicago', name: "O'Hare Intl.", country: 'United States', destId: 'chicago' },
  { code: 'BOS', city: 'Boston', name: 'Logan Intl.', country: 'United States', destId: 'boston' },
  { code: 'DCA', city: 'Washington', name: 'Reagan National', country: 'United States', destId: 'washington-dc' },
  { code: 'MIA', city: 'Miami', name: 'Miami Intl.', country: 'United States', destId: 'miami' },
  { code: 'MCO', city: 'Orlando', name: 'Orlando Intl.', country: 'United States', destId: 'orlando' },
  { code: 'EYW', city: 'Key West', name: 'Key West Intl.', country: 'United States', destId: 'key-west' },
  { code: 'MSY', city: 'New Orleans', name: 'Louis Armstrong Intl.', country: 'United States', destId: 'new-orleans' },
  { code: 'BNA', city: 'Nashville', name: 'Nashville Intl.', country: 'United States', destId: 'nashville' },
  { code: 'AUS', city: 'Austin', name: 'Austin-Bergstrom Intl.', country: 'United States', destId: 'austin' },
  { code: 'DFW', city: 'Dallas', name: 'Dallas/Fort Worth Intl.', country: 'United States', destId: 'dallas' },
  { code: 'IAH', city: 'Houston', name: 'George Bush Intercontinental', country: 'United States', destId: 'houston' },
  { code: 'SAT', city: 'San Antonio', name: 'San Antonio Intl.', country: 'United States', destId: 'san-antonio' },
  { code: 'CHS', city: 'Charleston', name: 'Charleston Intl.', country: 'United States', destId: 'charleston' },
  { code: 'HNL', city: 'Honolulu', name: 'Daniel K. Inouye Intl.', country: 'United States', destId: 'honolulu' },
  { code: 'OGG', city: 'Maui', name: 'Kahului Airport', country: 'United States', destId: 'maui' },
  { code: 'ANC', city: 'Anchorage', name: 'Ted Stevens Intl.', country: 'United States', destId: 'anchorage' },
  { code: 'CUN', city: 'Cancún', name: 'Cancún Intl.', country: 'Mexico', destId: 'cancun' },
  { code: 'SJD', city: 'Los Cabos', name: 'Los Cabos Intl.', country: 'Mexico', destId: 'cabo' },
  { code: 'MEX', city: 'Mexico City', name: 'Benito Juárez Intl.', country: 'Mexico', destId: 'mexico-city' },
  { code: 'YYZ', city: 'Toronto', name: 'Pearson Intl.', country: 'Canada', destId: 'toronto' },
  { code: 'YVR', city: 'Vancouver', name: 'Vancouver Intl.', country: 'Canada', destId: 'vancouver' },
  { code: 'LHR', city: 'London', name: 'Heathrow', country: 'United Kingdom', destId: 'london' },
  { code: 'EDI', city: 'Edinburgh', name: 'Edinburgh Airport', country: 'United Kingdom', destId: 'edinburgh' },
  { code: 'CDG', city: 'Paris', name: 'Charles de Gaulle', country: 'France', destId: 'paris' },
  { code: 'NCE', city: 'Nice', name: "Côte d'Azur", country: 'France', destId: 'nice' },
  { code: 'FCO', city: 'Rome', name: 'Fiumicino', country: 'Italy', destId: 'rome' },
  { code: 'VCE', city: 'Venice', name: 'Marco Polo', country: 'Italy', destId: 'venice' },
  { code: 'BCN', city: 'Barcelona', name: 'El Prat', country: 'Spain', destId: 'barcelona' },
  { code: 'MAD', city: 'Madrid', name: 'Barajas', country: 'Spain', destId: 'madrid' },
  { code: 'LIS', city: 'Lisbon', name: 'Humberto Delgado', country: 'Portugal', destId: 'lisbon' },
  { code: 'AMS', city: 'Amsterdam', name: 'Schiphol', country: 'Netherlands', destId: 'amsterdam' },
  { code: 'ZRH', city: 'Zurich', name: 'Zurich Airport', country: 'Switzerland', destId: 'zurich' },
  { code: 'KEF', city: 'Reykjavík', name: 'Keflavík Intl.', country: 'Iceland', destId: 'reykjavik' },
  { code: 'JTR', city: 'Santorini', name: 'Santorini Airport', country: 'Greece', destId: 'santorini' },
  { code: 'IST', city: 'Istanbul', name: 'Istanbul Airport', country: 'Türkiye', destId: 'istanbul' },
  { code: 'DXB', city: 'Dubai', name: 'Dubai Intl.', country: 'United Arab Emirates', destId: 'dubai' },
  { code: 'RAK', city: 'Marrakesh', name: 'Menara Airport', country: 'Morocco', destId: 'marrakesh' },
  { code: 'CPT', city: 'Cape Town', name: 'Cape Town Intl.', country: 'South Africa', destId: 'cape-town' },
  { code: 'HND', city: 'Tokyo', name: 'Haneda', country: 'Japan', destId: 'tokyo' },
  { code: 'KIX', city: 'Osaka', name: 'Kansai Intl.', country: 'Japan', destId: 'kyoto' },
  { code: 'ICN', city: 'Seoul', name: 'Incheon Intl.', country: 'South Korea', destId: 'seoul' },
  { code: 'BKK', city: 'Bangkok', name: 'Suvarnabhumi', country: 'Thailand', destId: 'bangkok' },
  { code: 'HKT', city: 'Phuket', name: 'Phuket Intl.', country: 'Thailand', destId: 'phuket' },
  { code: 'DPS', city: 'Bali', name: 'Ngurah Rai Intl.', country: 'Indonesia', destId: 'bali' },
  { code: 'SIN', city: 'Singapore', name: 'Changi', country: 'Singapore', destId: 'singapore' },
  { code: 'DAD', city: 'Da Nang', name: 'Da Nang Intl.', country: 'Vietnam', destId: 'da-nang' },
  { code: 'HAN', city: 'Hanoi', name: 'Noi Bai Intl.', country: 'Vietnam', destId: 'hanoi' },
  { code: 'SYD', city: 'Sydney', name: 'Kingsford Smith', country: 'Australia', destId: 'sydney' },
  { code: 'ZQN', city: 'Queenstown', name: 'Queenstown Airport', country: 'New Zealand', destId: 'queenstown' },
  { code: 'GIG', city: 'Rio de Janeiro', name: 'Galeão Intl.', country: 'Brazil', destId: 'rio' },
  { code: 'EZE', city: 'Buenos Aires', name: 'Ezeiza Intl.', country: 'Argentina', destId: 'buenos-aires' },
];

const AP_BY_CODE = Object.fromEntries(AIRPORTS.map((a) => [a.code, a]));
export const getAirport = (code) => AP_BY_CODE[code] || null;
export const airportLabel = (a) => `${a.city} (${a.code})`;

export function searchAirports(q, limit = 7) {
  const t = String(q || '').trim().toLowerCase();
  if (!t) return AIRPORTS.slice(0, limit);
  const out = AIRPORTS.filter((a) =>
    a.code.toLowerCase().startsWith(t) || a.city.toLowerCase().startsWith(t) ||
    a.name.toLowerCase().includes(t) || a.country.toLowerCase().startsWith(t));
  return out.slice(0, limit);
}

/** Great-circle distance in miles — used for flight duration & pricing. */
export function distanceMiles(a, b) {
  const A = getAirport(a) && getDest(getAirport(a).destId);
  const B = getAirport(b) && getDest(getAirport(b).destId);
  if (!A || !B) return 1200;
  const R = 3958.8, toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(B.lat - A.lat), dLng = toRad(B.lng - A.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(A.lat)) * Math.cos(toRad(B.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)));
}

/* -------------------------------------------------- home page groupings */
export const STYLE_TABS = [
  { key: 'beach',    label: 'Beach' },
  { key: 'culture',  label: 'Culture' },
  { key: 'ski',      label: 'Ski' },
  { key: 'family',   label: 'Family' },
  { key: 'wellness', label: 'Wellness and Relaxation' },
];

export const STYLE_TAGLINES = {
  beach: ['Sunny vibes', 'Coastal destination', 'Tropical paradise'],
  culture: ['Living history', 'Museums & galleries', 'Local flavour'],
  ski: ['Powder days', 'Alpine village', 'Slope-side stays'],
  family: ['Kid approved', 'Theme park central', 'Room to roam'],
  wellness: ['Spa retreat', 'Slow mornings', 'Hot springs'],
};

export function destsByStyle(style, n = 3) {
  const list = DESTINATIONS.filter((d) => d.tags.includes(style));
  return seeded(`style|${style}`).shuffle(list).slice(0, n);
}

export const LOCAL_STAY_TYPES = [
  { key: 'vacation-homes', label: 'Private vacation homes', kind: 'cabin' },
  { key: 'apartments',     label: 'Apartments & Condos',    kind: 'city' },
  { key: 'cabins',         label: 'Cabins',                 kind: 'mountain' },
  { key: 'cottages',       label: 'Cottages',               kind: 'resort' },
  { key: 'villas',         label: 'Villas',                 kind: 'pool' },
];
