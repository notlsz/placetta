/* cruise-regions.js, where cruises sail from and call at (data/cruises.js makes its sample sailings from these) */

export const CRUISE_REGIONS = {
  Caribbean:        { ports: ['Miami, Florida', 'Fort Lauderdale, Florida', 'San Juan, Puerto Rico'], stops: ['Nassau', 'Cozumel', 'Grand Cayman', 'Ocho Rios', 'St. Thomas', 'Roatán', 'Aruba', 'Curaçao'], base: 96 },
  Bahamas:          { ports: ['Miami, Florida', 'Port Canaveral, Florida'], stops: ['Nassau', 'Freeport', 'Great Stirrup Cay', 'Bimini'], base: 78 },
  Alaska:           { ports: ['Seattle, Washington', 'Vancouver, Canada'], stops: ['Juneau', 'Ketchikan', 'Skagway', 'Glacier Bay', 'Sitka', 'Icy Strait Point'], base: 152 },
  Mediterranean:    { ports: ['Barcelona, Spain', 'Rome (Civitavecchia), Italy'], stops: ['Naples', 'Palma de Mallorca', 'Marseille', 'Santorini', 'Mykonos', 'Dubrovnik', 'Valletta'], base: 138 },
  'Mexican Riviera':{ ports: ['Los Angeles, California', 'San Diego, California'], stops: ['Cabo San Lucas', 'Mazatlán', 'Puerto Vallarta', 'Ensenada'], base: 88 },
  'Northern Europe':{ ports: ['Southampton, United Kingdom', 'Copenhagen, Denmark'], stops: ['Bergen', 'Geiranger', 'Stockholm', 'Tallinn', 'Reykjavík', 'Amsterdam'], base: 164 },
  Hawaii:           { ports: ['Honolulu, Hawaii', 'Los Angeles, California'], stops: ['Maui', 'Kauai', 'Hilo', 'Kona'], base: 178 },
  'Panama Canal':   { ports: ['Fort Lauderdale, Florida', 'San Diego, California'], stops: ['Cartagena', 'Colón', 'Puntarenas', 'Cabo San Lucas'], base: 142 },
  Transatlantic:    { ports: ['New York, New York', 'Southampton, United Kingdom'], stops: ['Ponta Delgada', 'Halifax', 'Vigo'], base: 118 },
};
