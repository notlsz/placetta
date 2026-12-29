/* The places the founder named (2026-12-29): "every u.s. state, the top 20 cities in usa, the top 20% biggest cities for
   franchises, factories ... the same for uk, greece, italy, the world's 20% top gdp nations, top 20 cities/province/states
   in each". Each list says what it was ranked by, so nobody argues with a number they can't open. Data only: what Placetta
   can do in each is measured by scripts/coverage-map.mts, never written here.

   Countries  the 39 largest economies by nominal GDP, 2026, IMF World Economic Outlook, October 2026: a fifth of the 196 it
              ranks. Greece is further down the same list and is here because he named it.
   US cities  the 20 most populous, July 1, 2025: U.S. Census Bureau, Vintage 2025.
   Metros     the 78 metro areas with the most franchised units: FRANdata, 2026 (a fifth of the 387 the Census lists), each by
              its first city. Factories are measured in the same places and in every state: a factory's permits are mostly the
              state's.
   Abroad     each country's 20 largest cities by GeoNames' population (public/data/places-v1.json), a district inside a
              listed city left out (Favoriten is Vienna, North York is Toronto). Where fewer than 20 are over 15,000 people
              (Singapore, the Emirates) it is all of them. */
export const RANKED_BY = {
  countries: { by: "IMF World Economic Outlook, October 2026, nominal GDP for 2026: 39 of 196 economies, and Greece", read: "2026-12-29", url: "https://www.worldometers.info/gdp/gdp-by-country/imf-2026-nominal-worldwide/" },
  cities: { by: "U.S. Census Bureau, Vintage 2025 estimates, July 1, 2025", read: "2026-12-29", url: "https://www.census.gov/newsroom/press-releases/2026/vintage-2025-city-town-pop-estimates.html" },
  metros: { by: "FRANdata, franchised units by metro area, 2026: the first 78 of 387", read: "2026-12-29", url: "https://www.franchising.com/articles/20261128_2026_dominators_steady_metros_sharper_portfolios_and_private_capital_on.html" },
  abroad: { by: "GeoNames population, a district inside a listed city left out", read: "2026-12-10", url: "https://www.geonames.org" },
} as const;

/** By GDP, largest first; Greece last. */
export const TOP_ECONOMIES = "US CN DE JP GB IN FR RU IT BR CA KR MX AU ES TR ID NL SA CH PL TW BE AR IL SE IE SG AE NO AT TH CO MY VN BD PH DK ZA GR".split(" ");
/** Placetta does no work there (sanctions: supabase/functions/research, docs/WORLD.md), so it is counted and never planned. */
export const NOT_SERVED = ["RU"];

/** Each state by its largest city, which carries the state's own steps; DC is its own. */
export const US_STATE_CITY: Record<string, string> = {
  AL: "Huntsville", AK: "Anchorage", AZ: "Phoenix", AR: "Little Rock", CA: "Los Angeles", CO: "Denver", CT: "Bridgeport", DE: "Wilmington", DC: "Washington", FL: "Jacksonville", GA: "Atlanta", HI: "Honolulu",
  ID: "Boise", IL: "Chicago", IN: "Indianapolis", IA: "Des Moines", KS: "Wichita", KY: "Louisville", LA: "New Orleans", ME: "Portland", MD: "Baltimore", MA: "Boston", MI: "Detroit", MN: "Minneapolis", MS: "Jackson",
  MO: "Kansas City", MT: "Billings", NE: "Omaha", NV: "Las Vegas", NH: "Manchester", NJ: "Newark", NM: "Albuquerque", NY: "New York", NC: "Charlotte", ND: "Fargo", OH: "Columbus", OK: "Oklahoma City", OR: "Portland",
  PA: "Philadelphia", RI: "Providence", SC: "Charleston", SD: "Sioux Falls", TN: "Nashville", TX: "Houston", UT: "Salt Lake City", VT: "Burlington", VA: "Virginia Beach", WA: "Seattle", WV: "Charleston", WI: "Milwaukee", WY: "Cheyenne",
};
export const US_TOP20 = ["New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX", "Phoenix, AZ", "Philadelphia, PA", "San Antonio, TX", "San Diego, CA", "Dallas, TX", "Fort Worth, TX", "Jacksonville, FL", "Austin, TX",
  "San Jose, CA", "Charlotte, NC", "Columbus, OH", "Indianapolis, IN", "San Francisco, CA", "Seattle, WA", "Denver, CO", "Nashville, TN"];
export const FRANCHISE_METROS = ["New York, NY", "Los Angeles, CA", "Chicago, IL", "Dallas, TX", "Houston, TX", "Atlanta, GA", "Washington, DC", "Miami, FL", "Philadelphia, PA", "Phoenix, AZ", "Riverside, CA", "Detroit, MI",
  "Minneapolis, MN", "Tampa, FL", "Boston, MA", "Seattle, WA", "San Francisco, CA", "Denver, CO", "Charlotte, NC", "San Diego, CA", "Orlando, FL", "St. Louis, MO", "Nashville, TN", "San Antonio, TX", "Indianapolis, IN", "Baltimore, MD",
  "Cincinnati, OH", "Sacramento, CA", "Austin, TX", "Las Vegas, NV", "Kansas City, MO", "Portland, OR", "Pittsburgh, PA", "Columbus, OH", "Virginia Beach, VA", "Cleveland, OH", "Jacksonville, FL", "Raleigh, NC", "Milwaukee, WI",
  "San Jose, CA", "Oklahoma City, OK", "Richmond, VA", "Louisville, KY", "Salt Lake City, UT", "New Orleans, LA", "Memphis, TN", "Providence, RI", "Birmingham, AL", "Greenville, SC", "Omaha, NE", "Hartford, CT", "Tulsa, OK",
  "Grand Rapids, MI", "Charleston, SC", "Knoxville, TN", "Des Moines, IA", "Columbia, SC", "Sarasota, FL", "Dayton, OH", "Colorado Springs, CO", "Little Rock, AR", "Cape Coral, FL", "Albuquerque, NM", "Tucson, AZ", "Baton Rouge, LA",
  "Buffalo, NY", "Boise, ID", "Oxnard, CA", "Honolulu, HI", "Fresno, CA", "Bridgeport, CT", "Madison, WI", "El Paso, TX", "Allentown, PA", "Greensboro, NC", "Chattanooga, TN", "Rochester, NY", "Wichita, KS"];

export const CITIES_ABROAD: Record<string, string[]> = {
  CN: ["Shanghai", "Beijing", "Tianjin", "Guangzhou", "Shenzhen", "Wuhan", "Dongguan", "Chongqing", "Chengdu", "Nanjing", "Nanchong", "Xi'an", "Shenyang", "Hangzhou", "Harbin", "Tai'an", "Suzhou", "Shantou", "Zhengzhou", "Jinan"],
  DE: ["Berlin", "Hamburg", "Munich", "Cologne", "Frankfurt am Main", "Stuttgart", "Essen", "Dortmund", "Düsseldorf", "Bremen", "Hannover", "Leipzig", "Nürnberg", "Duisburg", "Dresden", "Bochum", "Wuppertal", "Bielefeld", "Mannheim", "Bonn"],
  JP: ["Tokyo", "Yokohama", "Osaka", "Nagoya", "Sapporo", "Kyoto", "Kobe", "Fukuoka", "Kawasaki", "Saitama", "Sendai", "Hiroshima", "Kitakyushu", "Chiba", "Sakai", "Shizuoka", "Kumamoto", "Okayama", "Hamamatsu", "Kagoshima"],
  GB: ["London", "Birmingham", "Liverpool", "Nottingham", "Sheffield", "Bristol", "Glasgow", "Leicester", "Edinburgh", "Leeds", "Cardiff", "Manchester", "Stoke-on-Trent", "Coventry", "Sunderland", "Birkenhead", "Reading", "Preston", "Newport", "Kingston upon Hull"],
  IN: ["Mumbai", "Delhi", "Bengaluru", "Kolkata", "Chennai", "Ahmedabad", "Hyderabad", "Surat", "Pune", "Kanpur", "Jaipur", "Navi Mumbai", "Lucknow", "Nagpur", "Indore", "Patna", "Bhopal", "Ludhiana", "Vadodara", "Agra"],
  FR: ["Paris", "Marseille", "Lyon", "Toulouse", "Nice", "Strasbourg", "Nantes", "Montpellier", "Lille", "Bordeaux", "Rennes", "Reims", "Le Havre", "Saint-Étienne", "Cergy-Pontoise", "Toulon", "Angers", "Grenoble", "Nîmes", "Le Mans"],
  IT: ["Rome", "Milan", "Naples", "Turin", "Palermo", "Genoa", "Bologna", "Florence", "Catania", "Bari", "Verona", "Messina", "Padova", "Trieste", "Brescia", "Taranto", "Prato", "Reggio Calabria", "Modena", "Parma"],
  BR: ["São Paulo", "Rio de Janeiro", "Salvador", "Fortaleza", "Belo Horizonte", "Brasília", "Curitiba", "Manaus", "Recife", "Porto Alegre", "Belém", "Guarulhos", "Goiânia", "Nova Iguaçu", "Campinas", "Maceió", "São Luís", "Duque de Caxias", "Natal", "Teresina"],
  CA: ["Toronto", "Montréal", "Calgary", "Ottawa", "Edmonton", "Mississauga", "Winnipeg", "Vancouver", "Québec", "Hamilton", "Brampton", "Surrey", "Laval", "Halifax", "London", "Oshawa", "Victoria", "Windsor", "Markham", "Vaughan"],
  KR: ["Seoul", "Busan", "Incheon", "Daegu", "Daejeon", "Gwangju", "Suwon", "Goyang", "Seongnam", "Ulsan", "Bucheon", "Jeonju", "Ansan", "Cheongju", "Anyang", "Changwon", "Pohang", "Uijeongbu", "Hwaseong", "Jeju City"],
  MX: ["Mexico City", "Ecatepec de Morelos", "Guadalajara", "Puebla", "Tijuana", "Juárez", "León", "Zapopan", "Monterrey", "Ciudad Nezahualcóyotl", "Chihuahua", "Naucalpan de Juárez", "Mérida", "San Luis Potosí", "Hermosillo", "Aguascalientes", "Saltillo", "Mexicali", "Culiacán", "Querétaro"],
  AU: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Gold Coast", "Canberra", "Newcastle", "Wollongong", "Logan City", "Geelong", "Hobart", "Townsville", "Cairns", "Toowoomba", "Darwin", "Rockingham", "Launceston", "Bendigo", "Ballarat"],
  ES: ["Madrid", "Barcelona", "Valencia", "Sevilla", "Zaragoza", "Málaga", "Murcia", "Palma", "Las Palmas de Gran Canaria", "Bilbao", "Alicante", "Córdoba", "Valladolid", "Vigo", "Gijón", "L'Hospitalet de Llobregat", "A Coruña", "Vitoria-Gasteiz", "Granada", "Elche"],
  TR: ["Istanbul", "Ankara", "Izmir", "Bursa", "Adana", "Gaziantep", "Konya", "Antalya", "Diyarbakır", "Kayseri", "Mersin", "Eskişehir", "Şanlıurfa", "Malatya", "Erzurum", "Samsun", "Kahramanmaraş", "Batman", "Van", "Denizli"],
  ID: ["Jakarta", "Surabaya", "Medan", "Bandung", "Bekasi", "Tangerang", "Palembang", "South Tangerang", "Semarang", "Makassar", "Depok", "Batam", "Padang", "Denpasar", "Bogor", "Bandar Lampung", "Malang", "Pekanbaru", "Balikpapan", "Yogyakarta"],
  NL: ["Amsterdam", "Rotterdam", "The Hague", "Utrecht", "Eindhoven", "Tilburg", "Groningen", "Almere", "Breda", "Nijmegen", "Haarlem", "Enschede", "Zaanstad", "Arnhem", "Apeldoorn", "Amersfoort", "'s-Hertogenbosch", "Hoofddorp", "Zoetermeer", "Maastricht"],
  SA: ["Riyadh", "Jeddah", "Medina", "Mecca", "Dammam", "Taif", "Tabuk", "Al Kharj", "Khamis Mushait", "Buraydah", "Al Mubarraz", "Al Hufuf", "Hafar Al-Batin", "Hail", "Najran", "Al Jubayl", "Abha", "Yanbu", "Khobar", "Arar"],
  CH: ["Zürich", "Genève", "Basel", "Lausanne", "Bern", "Winterthur", "Sankt Gallen", "Lugano", "Luzern", "Biel/Bienne", "Thun", "La Chaux-de-Fonds", "Köniz", "Rapperswil", "Schaffhausen", "Fribourg", "Chur", "Neuchâtel", "Vernier", "Sitten"],
  PL: ["Warsaw", "Łódź", "Kraków", "Wrocław", "Poznań", "Gdańsk", "Szczecin", "Bydgoszcz", "Lublin", "Katowice", "Białystok", "Gdynia", "Częstochowa", "Sosnowiec", "Radom", "Toruń", "Kielce", "Gliwice", "Zabrze", "Bytom"],
  TW: ["Taipei", "New Taipei", "Kaohsiung", "Taichung", "Tainan", "Taoyuan City", "Keelung", "Hsinchu", "Hualien City", "Yuanlin", "Taitung City", "Nantou", "Douliu", "Yilan", "Puli", "Magong", "Donggang", "Jincheng", "Changhua", "Chiayi"],
  BE: ["Brussels", "Antwerpen", "Gent", "Charleroi", "Liège", "Brugge", "Namur", "Leuven", "Mons", "Mechelen", "Aalst", "La Louvière", "Kortrijk", "Sint-Niklaas", "Ostend", "Hasselt", "Tournai", "Genk", "Seraing", "Roeselare"],
  AR: ["Buenos Aires", "Córdoba", "Rosario", "Mendoza", "San Miguel de Tucumán", "La Plata", "Mar del Plata", "Salta", "Santa Fe", "San Juan", "Resistencia", "Santiago del Estero", "Corrientes", "Posadas", "Morón", "San Salvador de Jujuy", "Bahía Blanca", "Paraná", "Neuquén", "Merlo"],
  IL: ["Jerusalem", "Tel Aviv", "Haifa", "Ashdod", "Rishon LeZion", "Petah Tikva", "Beersheba", "Netanya", "Holon", "Bnei Brak", "Rehovot", "Ramat Gan", "Bat Yam", "Ashkelon", "Modiin", "Herzliya", "Kfar Saba", "Raanana", "Hadera", "Lod"],
  SE: ["Stockholm", "Göteborg", "Malmö", "Uppsala", "Sollentuna", "Örebro", "Västerås", "Linköping", "Helsingborg", "Norrköping", "Jönköping", "Huddinge", "Lund", "Umeå", "Haninge", "Gävle", "Borås", "Södertälje", "Solna", "Eskilstuna"],
  IE: ["Dublin", "Cork", "Limerick", "Galway", "Tallaght", "Waterford", "Swords", "Dundalk", "Drogheda", "Bray", "Dún Laoghaire", "Navan", "Ennis", "Tralee", "Balbriggan", "Kilkenny", "Naas", "Athlone", "Sligo", "Carlow"],
  SG: ["Singapore"],
  AE: ["Dubai", "Sharjah", "Abu Dhabi", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain", "Al Ain", "Khor Fakkan"],
  NO: ["Oslo", "Bergen", "Trondheim", "Stavanger", "Drammen", "Fredrikstad", "Kristiansand", "Sandnes", "Asker", "Tromsø", "Sarpsborg", "Skien", "Ålesund", "Sandefjord", "Haugesund", "Tønsberg", "Porsgrunn", "Moss", "Bodø", "Arendal"],
  AT: ["Vienna", "Graz", "Linz", "Salzburg", "Innsbruck", "Klagenfurt am Wörthersee", "Villach", "Dornbirn", "Wiener Neustadt", "Steyr", "Feldkirch", "Bregenz", "Baden", "Lustenau", "Sankt Pölten", "Mödling", "Wels", "Leoben", "Krems", "Traun"],
  TH: ["Bangkok", "Samut Prakan", "Nonthaburi", "Udon Thani", "Chon Buri", "Nakhon Ratchasima", "Chiang Mai", "Hat Yai", "Si Racha", "Pak Kret", "Lampang", "Khon Kaen", "Surat Thani", "Ubon Ratchathani", "Nakhon Si Thammarat", "Nakhon Pathom", "Rayong", "Phitsanulok", "Pattaya", "Phuket"],
  CO: ["Bogotá", "Cali", "Medellín", "Barranquilla", "Cartagena", "Cúcuta", "Bucaramanga", "Pereira", "Santa Marta", "Ibagué", "Bello", "Pasto", "Manizales", "Neiva", "Soledad", "Villavicencio", "Armenia", "Valledupar", "Soacha", "Itagüí"],
  MY: ["Kuala Lumpur", "Kota Bharu", "Klang", "Johor Bahru", "Subang Jaya", "Ipoh", "Kuching", "Petaling Jaya", "Shah Alam", "Kota Kinabalu", "Sandakan", "Seremban", "Kuantan", "Tawau", "George Town", "Kuala Terengganu", "Sungai Petani", "Miri", "Taiping", "Alor Setar"],
  VN: ["Ho Chi Minh City", "Hanoi", "Da Nang", "Haiphong", "Biên Hòa", "Huế", "Nha Trang", "Cần Thơ", "Rạch Giá", "Vũng Tàu", "Quy Nhơn", "Đà Lạt", "Sa Đéc", "Nam Định", "Vinh", "Phan Thiết", "Long Xuyên", "Hạ Long", "Buôn Ma Thuột", "Thái Nguyên"],
  BD: ["Dhaka", "Chittagong", "Khulna", "Rajshahi", "Comilla", "Tongi", "Rangpur", "Narsingdi", "Bagerhat", "Cox's Bazar", "Sylhet", "Jessore", "Mymensingh", "Narayanganj", "Dinajpur", "Bogra", "Barisal", "Pabna", "Tangail", "Jamalpur"],
  PH: ["Quezon City", "Manila", "Caloocan City", "Davao", "Cebu City", "General Santos", "Taguig", "Pasig City", "Las Piñas", "Antipolo", "Makati City", "Zamboanga", "Bacolod City", "Cagayan de Oro", "Dasmariñas", "Pasay", "Iloilo", "San Jose del Monte", "Bacoor", "Lapu-Lapu City"],
  DK: ["Copenhagen", "Aarhus", "Odense", "Aalborg", "Frederiksberg", "Esbjerg", "Horsens", "Randers", "Kolding", "Vejle", "Hvidovre", "Greve", "Herning", "Roskilde", "Silkeborg", "Næstved", "Fredericia", "Viborg", "Helsingør", "Køge"],
  ZA: ["Cape Town", "Durban", "Johannesburg", "Pretoria", "Port Elizabeth", "Pietermaritzburg", "Benoni", "Tembisa", "Vereeniging", "East London", "Bloemfontein", "Boksburg", "Welkom", "Newcastle", "Krugersdorp", "Randburg", "Brakpan", "Witbank", "Vanderbijlpark", "Richards Bay"],
  GR: ["Athens", "Thessaloniki", "Patras", "Piraeus", "Larissa", "Peristeri", "Heraklion", "Kallithea", "Acharnes", "Kalamaria", "Nikaia", "Glyfada", "Volos", "Ilion", "Ilioupoli", "Keratsini", "Chalandri", "Nea Smyrni", "Marousi", "Ioannina"],
};
