/* Companies people name in the first line they type, usually their own: "Anthropic office in Tokyo", "Waymo in Miami". A name on
   this list is a company that exists, so its plan registers it in the state instead of forming it, and says nothing about
   forming an LLC. where: the country it was formed in, "US" for most. does: what it is, for a line that says only the name and a
   place. Nothing here is said about the company: the name is only read, never shown as a customer or a partner. */
export type Known = { name: string; home: string; does: string };
const L = (does: string, home: string, names: string): Known[] => names.split(";").map(name => ({ name, home, does }));
export const KNOWN: Known[] = [
  ...L("office", "US", "OpenAI;Anthropic;Google;Alphabet;Meta;Facebook;Microsoft;Nvidia;xAI;Palantir;Databricks;Snowflake;Stripe;Figma;Notion;Ramp;Brex;Rippling;Deel;Gusto;Mercury;Plaid;Salesforce;Oracle;IBM;Intel;AMD;Qualcomm;Cisco;Adobe;Netflix;LinkedIn;Dropbox;Slack;Zoom;Reddit;Pinterest;Snap;Discord;Roblox;Perplexity;Cursor;Anysphere;Cognition;Harvey;Scale AI;Replit;Vercel;Supabase;Linear;Glean;Sierra;Decagon;ElevenLabs;Runway;Midjourney;Hugging Face;Cohere Health;Mercor;Suno;Character AI;Together AI;Groq;Cerebras;Lambda;CoreWeave;Crusoe;Safe Superintelligence;SSI;Thinking Machines;World Labs;Physical Intelligence;Figure AI;Skild AI;Goldman Sachs;JPMorgan;Morgan Stanley;BlackRock;Citadel;Jane Street;Two Sigma;Bridgewater;McKinsey;Bain;BCG;Deloitte;PwC;KPMG;Accenture;Gensler;WeWork"),
  ...L("venture", "US", "Sequoia;Sequoia Capital;a16z;Andreessen Horowitz;Y Combinator;YC;Benchmark;Founders Fund;Greylock;Accel;Kleiner Perkins;Khosla Ventures;Lightspeed;General Catalyst;Index Ventures;Thrive Capital;Bessemer;NEA;Tiger Global;Coatue;SV Angel;Felicis;First Round;Upfront Ventures;Union Square Ventures;8VC;Lux Capital;Conviction;Initialized;Craft Ventures;Ribbit;Menlo Ventures;Battery Ventures;Redpoint;Spark Capital;Techstars"),
  ...L("store", "US", "Apple;Nike;Lululemon;Warby Parker;Allbirds;Glossier;Target;Walmart;Costco;Home Depot;Best Buy;Gap;Levi's;Patagonia;Everlane;Away;Casper;Tiffany;Sephora;Ulta;Nordstrom;Macy's;Bloomingdale's;Saks;REI;Lego Store;Peloton"),
  ...L("coffee shop", "US", "Starbucks;Blue Bottle;Blue Bottle Coffee;Philz;Philz Coffee;Peet's;Dunkin;Dunkin';Dutch Bros;La Colombe;Verve;Sightglass;Ritual Coffee"),
  ...L("restaurant", "US", "McDonald's;McDonalds;Chipotle;In-N-Out;Shake Shack;Sweetgreen;Chick-fil-A;Five Guys;Taco Bell;Domino's;Panera;Cava;Nobu;Popeyes;KFC;Wendy's;Burger King;Subway;Raising Cane's;Cheesecake Factory"),
  ...L("grocery store", "US", "Whole Foods;Trader Joe's;Safeway;Kroger;Erewhon;H Mart"), ...L("gym", "US", "Equinox;Barry's;SoulCycle;Orangetheory;Planet Fitness;CrossFit"),
  ...L("robotaxi", "US", "Waymo;Zoox;Cruise;Aurora;Nuro;May Mobility;Avride;Kodiak;Gatik"), ...L("rideshare", "US", "Uber;Lyft"), ...L("rocket", "US", "SpaceX;Rocket Lab;Blue Origin;Relativity;Relativity Space;Firefly Aerospace;Stoke Space;ULA;Varda;Astra"),
  ...L("drone delivery", "US", "Zipline;Wing;Flytrex;DroneUp;Matternet"), ...L("air taxi", "US", "Joby;Joby Aviation;Archer;Archer Aviation;Wisk;Beta Technologies"), ...L("defense", "US", "Anduril;Shield AI;Saronic;Lockheed Martin;Raytheon;Northrop Grumman;Epirus;Hadrian"),
  ...L("crypto", "US", "Coinbase;Kraken;Gemini;Circle;Ripple;Robinhood Crypto;Paxos;Phantom"), ...L("payments", "US", "PayPal;Block;Square;Venmo;Cash App;Marqeta"),
  ...L("biotech lab", "US", "Genentech;Moderna;Pfizer;Amgen;Gilead;Illumina;Neuralink;Altos Labs;Arc Institute;Retro Biosciences;Colossal;Ginkgo;Regeneron;Vertex"), ...L("car store", "US", "Tesla;Rivian;Lucid"), ...L("hotel", "US", "Marriott;Hilton;Hyatt;Four Seasons;Sonder"),
  ...L("office", "GB", "DeepMind;Arm;Revolut;Wise;Monzo;Wayve;Synthesia;Stability AI"), ...L("office", "FR", "Mistral;Mistral AI;Dassault"), ...L("office", "SE", "Spotify;Klarna;Lovable;Legora"), ...L("office", "CA", "Shopify;Cohere"), ...L("office", "CN", "ByteDance;TikTok;Alibaba;Tencent;Huawei;Baidu;Moonshot AI;DeepSeek"), ...L("office", "JP", "SoftBank;Sony;Nintendo;Rakuten;Toyota;Honda;Sakana AI"), ...L("office", "KR", "Samsung;LG;Hyundai;Naver;Kakao"), ...L("office", "DE", "SAP;Siemens;Bosch;DeepL;Helsing;N26"), ...L("office", "NL", "ASML;Adyen;Philips"), ...L("office", "DK", "Novo Nordisk;Lego"),
  ...L("clothing store", "JP", "Uniqlo;Muji"), ...L("clothing store", "ES", "Zara"), ...L("clothing store", "SE", "H&M"), ...L("furniture store", "SE", "IKEA"), ...L("retail store", "FR", "Louis Vuitton;Hermès;Chanel;Dior"), ...L("retail store", "AU", "Aesop"), ...L("milk tea shop", "CN", "Heytea;Chagee;Mixue;Molly Tea;Naisnow"), ...L("coffee shop", "CN", "Luckin;Luckin Coffee;Cotti"), ...L("retail store", "CN", "Pop Mart;Miniso"),
];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]");
const BY = new Map(KNOWN.map(k => [k.name.toLowerCase().replace(/’/g, "'"), k]));
// names that are plain words are read only when written as a name is ("Block", never "block party")
const PLAIN = new Set("block;square;circle;wing;wise;linear;notion;cursor;target;gap;away;scale ai;ramp;snap;zoom;slack;runway;aurora;cruise;archer;sierra;harvey;mercury;meta;apple;arm;glean;lambda;verve;beta technologies;benchmark;accel;conviction;battery ventures;craft ventures;gemini;kraken;phantom;ripple;astra;wing;cava;equinox;ssi;ula;index ventures;alphabet;oracle;intel;discord;deel;gusto;plaid;away;casper;lyft;bain;subway;figma;stripe;sequoia;lightspeed;felicis;crusoe;suno;lucid;chanel".split(";"));
const RE = new RegExp(`(^|[^\\p{L}\\p{N}])(${KNOWN.map(k => esc(k.name)).sort((a, b) => b.length - a.length).join("|")})(?=$|[^\\p{L}\\p{N}])`, "giu");
/** The company a line names, and the words that name it. */
export function companyIn(line: string): (Known & { said: string }) | null {
  RE.lastIndex = 0;
  for (let m: RegExpExecArray | null; (m = RE.exec(line)); ) {
    const said = m[2], key = said.toLowerCase().replace(/’/g, "'"), k = BY.get(key); if (!k) continue;
    if (PLAIN.has(key) && !/^\p{Lu}/u.test(said)) { RE.lastIndex = m.index + 1; continue; }
    if (key === "sequoia" && /national park|\btrees?\b/i.test(line) || key === "apple" && /\b(?:orchard|farm|cider|pie|picking)\b/i.test(line) || key === "square" && /square (?:feet|foot|meters?)|(?:times|union|washington|herald|madison) square/i.test(line) || key === "target" && /\btarget (?:market|date|audience)/i.test(line) || key === "subway" && /\bsubway (?:station|ads?|busk)/i.test(line) || key === "zoom" && /\bzoom call/i.test(line)) continue;
    return { ...k, said };
  }
  return null;
}
