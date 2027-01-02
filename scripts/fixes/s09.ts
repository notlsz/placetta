/* Fixed bugs from 2026-12-04 to 2026-12-05 of the git history, each as a property: the rule the fix made, checked on generated inputs. Catalog: docs/FIXES-TESTS.md. */
import { spawnSync } from "node:child_process";
import { forAll, mulberry, int, pick, words, junk, SEED, N, type R } from "./prop";
import { segmentOf } from "../../src/forms/registry";
import { __plansForRecording } from "../../src/agent";
import { SAMPLE } from "../../src/model";

const cased = (r: R, s: string) => pick(r, [s, s.toLowerCase(), s.toUpperCase(), s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()]);
/** Every Latin letter that takes an accent, with accented forms that come apart into the letter and a combining mark. */
const ACCENTS: Record<string, string[]> = { a: ["á", "à", "â", "ä", "ã", "å"], e: ["é", "è", "ê", "ë"], i: ["í", "ì", "î", "ï"], o: ["ó", "ò", "ô", "ö", "õ"],
  u: ["ú", "ù", "û", "ü"], n: ["ñ"], c: ["ç"], y: ["ý", "ÿ"] };
/** The text with accents put on some of its letters, as people type them: precomposed (é) or as a letter and a mark (e + ́). */
const accented = (r: R, s: string, share = 0.4) => [...s].map(ch => {
  const lo = ch.toLowerCase(), opts = ACCENTS[lo];
  if (!opts || r() >= share) return ch;
  const a = pick(r, opts), up = ch !== lo ? a.toUpperCase() : a;
  return r() < 0.2 ? up.normalize("NFD") : up;
}).join("");

// every kind of business the kind reader sorts, in plain letters: food places in several languages, shops, furniture,
// sellers, warehouses and factories
const KIND_WORDS = ["cafe", "coffee shop", "tea house", "milk tea", "restaurant", "bakery", "patisserie", "creperie", "taqueria", "pizzeria", "panaderia", "pasteleria",
  "boulangerie", "brasserie", "trattoria", "osteria", "bistro", "food truck", "noodle bar", "hot pot", "dessert bar", "catering", "boutique", "flower shop", "hair salon",
  "nail salon", "electronics store", "jewelry", "bookshop", "pharmacy", "furniture showroom", "sofa store", "coffee table importer", "online seller", "amazon seller",
  "import company", "warehouse", "logistics", "freight forwarder", "factory", "manufacturer", "奶茶店", "餐厅", "家具店"];
const NAME_WORDS = ["Le Petit", "La Casa de", "Chez", "Café de la", "Don", "Señora", "Müller", "Côte", "Société", "José", "Lucía", "Zoë", "Noël", "Mañana", "Crème", "São", "Ångström"];

// 2026-12-05 1a552cdd4: "Café", "Pâtisserie", "Taquería" and "Crêperie" were read as retail shops with no food steps: the
// kind reader matched words with their accents on, so a café typed with its accent wasn't a café
await forAll("kind: a business reads as the same kind with its accents as without them", r => {
  const parts = Array.from({ length: int(r, 1, 3) }, () => pick(r, [() => pick(r, KIND_WORDS), () => pick(r, NAME_WORDS), () => words(r, int(r, 1, 3)), () => junk(r)])());
  const plain = parts.map(p => cased(r, p)).join(" ").normalize("NFD").replace(/[̀-ͯ]/g, "");
  return { plain, typed: accented(r, plain, pick(r, [0.15, 0.4, 1])) };
}, ({ plain, typed }) => segmentOf(typed) === segmentOf(plain) || `"${typed}" reads as ${segmentOf(typed)}, "${plain}" as ${segmentOf(plain)}`, N * 4);

// 2026-12-05 1a552cdd4: the kind reader knew a café only as "cafe" and had no word for a pâtisserie, crêperie, taquería,
// boulangerie, brasserie, pizzería, panadería, pastelería, trattoria or osteria, so each was a retail shop with no food
// licence, in Seattle as abroad
const FOOD_PLACES = ["café", "pâtisserie", "crêperie", "crêpes", "taquería", "tacos", "boulangerie", "brasserie", "bistro", "bistrot", "pizzería", "pizzeria", "panadería",
  "pastelería", "trattoria", "osteria", "gelato", "izakaya", "ramen", "sushi", "deli", "diner", "eatery", "dumpling house", "kebab", "shawarma", "bagel", "donut"];
const NAMED = [(w: string) => w, (w: string, n: string) => `${n} ${w}`, (w: string, n: string) => `${w} ${n}`, (w: string, n: string) => `${w} ${n} & Fils`,
  (w: string, n: string) => `La ${w} de ${n}`, (w: string, n: string) => `${n}'s ${w}`, (w: string, n: string) => `a ${w} called ${n}`];
const OWNERS = ["Lucía", "Sofía", "Amélie", "Noël", "Marché", "Montréal", "Zoë", "Hélène", "Raúl", "Ángel", "Paul", "Rosa", "Mei", "Kenji"];
await forAll("kind: a food place named in its own language (a pâtisserie, a taquería, a crêperie, a trattoria), with its accents or without, is a food business", r => {
  const w = pick(r, FOOD_PLACES), form = pick(r, [w, w.normalize("NFD").replace(/[̀-ͯ]/g, ""), w.normalize("NFD"), accented(r, w.normalize("NFD").replace(/[̀-ͯ]/g, ""))]);
  return pick(r, NAMED)(cased(r, form), pick(r, OWNERS));
}, what => segmentOf(what) === "restaurant" || `"${what}" reads as a ${segmentOf(what)} business, not a food place`, N * 2);

// 2026-12-05 41ab49ade: a French page that set a space inside its quotation marks one month and none the next ("« certificat
// d'occupation »" and "«certificat d'occupation»") had its sentence read as gone, and the row stopped claiming. The re-read's
// sentence match (scripts/eval/proof-read.py norm) is asked itself, as test:lessons asks that reader.
{
  const r = mulberry(SEED ^ 0x41ab49ad), n = N;
  const INSIDE = ["", " ", "  ", " ", " ", "  ", "\t"];
  const PHRASES = ["certificat d'occupation", "certificat d'autorisation d'usage", "permis d'occupation", "déclaration préalable", "licence de restaurant", "avis de cotisation", "attestation d'assurance"];
  const LEADS = ["Faites ensuite une demande de permis, aussi appelé", "Le formulaire porte le nom", "Demandez le document intitulé", "La mairie délivre le", "On l'appelle aussi"];
  const cases = Array.from({ length: n }, () => {
    const lead = pick(r, LEADS), k = int(r, 1, 3), quoted = Array.from({ length: k }, () => pick(r, PHRASES));
    // the same sentence twice, each with its own spaces inside the marks (outside them the page and the quote agree)
    const write = () => `${lead} ${quoted.map(p => `«${pick(r, INSIDE)}${p}${pick(r, INSIDE)}»`).join(" ou ")}.`;
    const quote = write(), page = `${words(r, int(r, 0, 12))} ${write()} ${words(r, int(r, 0, 12))}`;
    return { quote, page };
  });
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr',sys.argv[1]);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nprint(json.dumps([m.norm(c['quote']) in m.norm(c['page']) for c in json.load(sys.stdin)]))",
    "scripts/eval/proof-read.py"], { input: JSON.stringify(cases), encoding: "utf8" });
  const found: boolean[] = py.status === 0 ? JSON.parse(py.stdout) : [];
  await forAll("re-read: a French sentence is found on its page whatever spaces either sets inside its quotation marks", (_r, i) => cases[i],
    c => found.length === cases.length ? found[cases.indexOf(c)] || `the quote ${JSON.stringify(c.quote)} wasn't found on a page that holds it` : `the reader didn't run: ${py.stderr?.slice(-300)}`, n);
}

// 2026-12-05 83bd8b4ac: the sample's Find licenses said it was "Checking federal requirements on irs.gov", "Checking state
// requirements", "Checking county rules for <place>" and "Checking city rules for <place>", reads it never made: it read
// nothing but a scripted list. A step says only what ran: the search is of Placetta's forms library, and a site a step
// names is one a row it lists cites.
const WHATS = ["Milk tea shop", "Restaurant", "Bar", "Hair salon", "Café", "Bakery", "Retail shop", "Online seller", "Warehouse", "Money transfer business", "Food truck",
  "Furniture showroom", "奶茶店", "餐厅", "火锅店", "Taquería", ""];
const WHERES = ["San Jose, CA", "San Jose", "Fremont, CA", "Fremont, NE", "Houston, TX", "Flushing, NY", "New York, NY", "Seattle, WA", "Chicago, IL", "Miami, FL", "Des Moines, IA",
  "Pittsburgh, PA", "Dover, DE", "Paris, France", "London, UK", "London, Ontario", "Toronto, ON", "Hong Kong", "Macau", "Tokyo, Japan", "Bangkok, Thailand", "San José, Costa Rica",
  "Valencia, Venezuela", "Mexico City, Mexico", "Lagos, Nigeria", "Doha, Qatar", "上海", "香港", "澳門", "圣何塞", "Old Town, Narnia", "Springfield", ""];
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
await forAll("sample: Find licenses says it read only what it read: its search is of the forms library, and a site a step names is one a listed row cites", r => {
  const what = pick(r, [() => pick(r, WHATS), () => words(r, int(r, 1, 4)), () => junk(r)])(), where = pick(r, [() => pick(r, WHERES), () => pick(r, WHERES), () => junk(r)])();
  return { what, where, lang: pick(r, ["en", "zh"] as const) };
}, ({ what, where, lang }) => {
  const p = __plansForRecording.plan({ match: { what, where } }, { lang, current: SAMPLE } as never);
  const cited = new Set((p.reply?.matches?.hits ?? []).map(h => host(h.source.url)).filter(Boolean));
  for (const s of p.steps ?? []) {
    if (s.tool && ![...cited].some(h => h === s.tool || h.endsWith("." + s.tool))) return `"${s.label.en}" names ${s.tool}, which no listed row cites (${[...cited].slice(0, 4).join(", ") || "none"})`;
    if (s.state === "searching" && !s.tool && !(/forms library/.test(s.label.en) && /表格库/.test(s.label.zh))) return `"${s.label.en}" / "${s.label.zh}" says it searched something other than the forms library, and names no site a row cites`;
  }
  return true;
}, N * 2);
