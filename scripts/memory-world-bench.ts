/* Memory beyond one business and one language. scripts/memory-longmem-bench.ts runs its four categories (multi-hop,
   knowledge update, point in time, abstention) on one US tea chain, in English. These are two more workspaces, each
   its own memory: a Hong Kong furniture factory that ships to the US (Traditional Chinese and English, mixed the way
   its staff write) and a taquería opening in Mexico City (Spanish). WORLD was written before it was first run;
   WORLD_FRESH after the fixes WORLD led to, run once, never tuned on. Run by npm run test:agent and npm run
   bench:memory. */
import { recall, type RecallOpts } from "../src/odeliaMemory/retrieve";
import { remembered } from "../src/odeliaMemory/observe";
import { emptyAgentMemory, type AgentMemory, type Observation } from "../src/odeliaMemory/types";

const NOW = "2026-12-09T12:00:00.000Z";
type Fact = { id: string; text: string; at: string; store?: string; replaces?: string };

const HK: Fact[] = [
  { id: "hk_br", text: "我們的商業登記證由陳美玲負責續期，每年三月", at: "2026-02-10" },
  { id: "hk_chan", text: "陳美玲放假時，由會計部的李志明代簽文件", at: "2026-05-04" },
  { id: "hk_tsca", text: "Our formaldehyde certificate (TSCA Title VI) comes from Intertek Hong Kong", at: "2026-03-18" },
  { id: "hk_intertek", text: "Intertek Hong Kong's contact is Kelvin Lau, he wants samples by the 10th of each month", at: "2026-03-20" },
  { id: "hk_fwd", text: "出口貨運代理是 Wing On Logistics，每週五收貨", at: "2026-01-15" },
  { id: "hk_fwd2", text: "出口貨運代理現在改為 Pacific Gate Forwarding，每週四收貨", at: "2026-10-02", replaces: "hk_fwd" },
  { id: "hk_cpsc", text: "Every shipment of children's chairs needs a Children's Product Certificate before it leaves", at: "2026-04-01" },
  { id: "hk_factory", text: "東莞廠房的消防證書由廠長黃國強保管", at: "2026-06-12" },
  { id: "hk_huang", text: "黃國強每月第一個星期一去東莞巡廠", at: "2026-06-15" },
  { id: "hk_bank", text: "US buyers pay into our HSBC Hong Kong account in US dollars", at: "2026-02-01" },
  { id: "hk_importer", text: "Our US importer of record is Westline Home Inc. in Los Angeles", at: "2026-03-01" },
  { id: "hk_westline", text: "Westline Home wants the packing list in English two days before the ship sails", at: "2026-03-05" },
  { id: "hk_lang", text: "給老闆的報告要用繁體中文", at: "2026-01-05" },
  { id: "hk_label", text: "每件家具都要貼上原產地標籤 Made in China", at: "2026-04-20" },
];

const MX: Fact[] = [
  { id: "mx_aviso", text: "El aviso de funcionamiento lo tramita nuestra gestora Laura Méndez", at: "2026-05-02", store: "roma" },
  { id: "mx_laura", text: "Laura Méndez cobra por trámite y pide los documentos en PDF", at: "2026-05-03" },
  { id: "mx_hours", text: "El local de Roma Norte abre de 8 a 22", at: "2026-05-10", store: "roma" },
  { id: "mx_hours2", text: "El local de Roma Norte ahora abre de 7 a 23", at: "2026-11-01", store: "roma", replaces: "mx_hours" },
  { id: "mx_pc", text: "El programa interno de Protección Civil lo firmó el ingeniero Raúl Ortega", at: "2026-06-01", store: "roma" },
  { id: "mx_raul", text: "Raúl Ortega revisa los extintores cada seis meses", at: "2026-06-03" },
  { id: "mx_sat", text: "La empresa está inscrita en el SAT como Tacos del Sol SA de CV", at: "2026-04-01" },
  { id: "mx_landlord", text: "El arrendador del local es Inmobiliaria Álamo y pide la póliza de seguro cada enero", at: "2026-04-15", store: "roma" },
  { id: "mx_alamo", text: "Inmobiliaria Álamo recibe documentos solo por correo, no por WhatsApp", at: "2026-04-16" },
  { id: "mx_accountant", text: "Nuestro contador es Jorge Pérez y presenta el IVA cada mes", at: "2026-03-01" },
  { id: "mx_accountant2", text: "Nuestro contador ahora es Despacho Ruiz, presenta el IVA cada mes", at: "2026-09-15", replaces: "mx_accountant" },
  { id: "mx_cofepris", text: "Para vender salsas embotelladas necesitamos el aviso a COFEPRIS", at: "2026-07-01" },
  { id: "mx_lang", text: "Los avisos al dueño se mandan por WhatsApp en español", at: "2026-04-02" },
];

export function worldMemory(facts: Fact[]): AgentMemory {
  const m = emptyAgentMemory();
  m.settings.enabled = true;
  for (const f of facts) {
    const it = remembered(f.text, { ref: `run-${f.id}`, at: `${f.at}T12:00:00.000Z`, by: "u-owner", scope: f.store ? { kind: "store", id: f.store } : undefined });
    if (!it) throw new Error(`memory refused ${f.id}`);
    const o = { ...it, id: f.id } as Observation;
    if (f.replaces) m.items = m.items.map(x => (x.id === f.replaces ? { ...x, status: "superseded" as const, validTo: o.validFrom, supersededBy: o.id } : x));
    m.items.push(o);
  }
  return m;
}
export const MEMORIES = { hk: () => worldMemory(HK), mx: () => worldMemory(MX) };

export type WCase = { biz: "hk" | "mx"; cat: "multi-hop" | "knowledge update" | "point in time" | "abstention"; q: string; store?: string; asOf?: string; want?: string[]; not?: string[] };

export const WORLD: WCase[] = [
  // Hong Kong
  { biz: "hk", cat: "multi-hop", q: "商業登記證續期的人放假怎麼辦？", want: ["hk_br", "hk_chan"] },
  { biz: "hk", cat: "multi-hop", q: "When do we send samples for the formaldehyde certificate?", want: ["hk_tsca", "hk_intertek"] },
  { biz: "hk", cat: "multi-hop", q: "東莞消防證書的保管人什麼時候在廠？", want: ["hk_factory", "hk_huang"] },
  { biz: "hk", cat: "multi-hop", q: "What does our US importer need before a sailing?", want: ["hk_importer", "hk_westline"] },
  { biz: "hk", cat: "knowledge update", q: "我們的出口貨運代理是哪家？", want: ["hk_fwd2"], not: ["hk_fwd"] },
  { biz: "hk", cat: "knowledge update", q: "Which forwarder picks up our exports?", want: ["hk_fwd2"], not: ["hk_fwd"] },
  { biz: "hk", cat: "point in time", q: "出口貨運代理是哪家？", asOf: "2026-07-01", want: ["hk_fwd"], not: ["hk_fwd2"] },
  { biz: "hk", cat: "abstention", q: "我們在新加坡的公司秘書是誰？" },
  { biz: "hk", cat: "abstention", q: "深圳工廠的環評批文什麼時候到期？" },
  { biz: "hk", cat: "abstention", q: "Who is our customs broker in Rotterdam?" },
  { biz: "hk", cat: "abstention", q: "台北門市的租約幾時完？" },
  // Mexico City
  { biz: "mx", cat: "multi-hop", q: "¿Cómo quiere los documentos la gestora del aviso de funcionamiento?", store: "roma", want: ["mx_aviso", "mx_laura"] },
  { biz: "mx", cat: "multi-hop", q: "¿Cada cuándo revisa los extintores quien firmó Protección Civil?", store: "roma", want: ["mx_pc", "mx_raul"] },
  { biz: "mx", cat: "multi-hop", q: "¿Cómo le mandamos la póliza al arrendador?", store: "roma", want: ["mx_landlord", "mx_alamo"] },
  { biz: "mx", cat: "knowledge update", q: "¿A qué hora abre Roma Norte?", store: "roma", want: ["mx_hours2"], not: ["mx_hours"] },
  { biz: "mx", cat: "knowledge update", q: "¿Quién presenta el IVA?", want: ["mx_accountant2"], not: ["mx_accountant"] },
  { biz: "mx", cat: "point in time", q: "¿Quién presentaba el IVA?", asOf: "2026-06-01", want: ["mx_accountant"], not: ["mx_accountant2"] },
  { biz: "mx", cat: "point in time", q: "¿A qué hora abría Roma Norte?", store: "roma", asOf: "2026-08-01", want: ["mx_hours"], not: ["mx_hours2"] },
  { biz: "mx", cat: "abstention", q: "¿Quién es nuestro notario en Guadalajara?" },
  { biz: "mx", cat: "abstention", q: "¿Cuándo vence el permiso del local de Monterrey?" },
  { biz: "mx", cat: "abstention", q: "Who is our landlord in Puebla?" },
];

/** Written after WORLD's fixes (Traditional folded to Simplified, accents off, Spanish and other function words, ¿ and ¡
 *  start a sentence, the gazetteer's cities, Spanish words and freight forwarders in the glossary), run once. */
export const WORLD_FRESH: WCase[] = [
  { biz: "hk", cat: "multi-hop", q: "Who signs for the business registration when the person in charge is away?", want: ["hk_br", "hk_chan"] },
  { biz: "hk", cat: "multi-hop", q: "Kelvin Lau 是哪個檢測機構的？", want: ["hk_intertek"] },
  { biz: "hk", cat: "multi-hop", q: "廠長幾時巡廠？", want: ["hk_factory", "hk_huang"] },
  { biz: "hk", cat: "knowledge update", q: "貨代係邊間？", want: ["hk_fwd2"], not: ["hk_fwd"] },
  { biz: "hk", cat: "point in time", q: "Which freight forwarder did we use?", asOf: "2026-05-01", want: ["hk_fwd"], not: ["hk_fwd2"] },
  { biz: "hk", cat: "abstention", q: "我們在東京的倉庫租約幾時到期？" },
  { biz: "hk", cat: "abstention", q: "Who is our agent in Kuala Lumpur?" },
  { biz: "hk", cat: "abstention", q: "上海辦事處的營業執照在誰那裡？" },
  { biz: "mx", cat: "multi-hop", q: "¿Por dónde recibe documentos la inmobiliaria del local?", store: "roma", want: ["mx_landlord", "mx_alamo"] },
  { biz: "mx", cat: "multi-hop", q: "¿Quién firmó Protección Civil y cada cuánto viene?", store: "roma", want: ["mx_pc", "mx_raul"] },
  { biz: "mx", cat: "knowledge update", q: "Who is our accountant?", want: ["mx_accountant2"], not: ["mx_accountant"] },
  { biz: "mx", cat: "point in time", q: "¿Cuál era el horario de Roma Norte?", store: "roma", asOf: "2026-06-15", want: ["mx_hours"], not: ["mx_hours2"] },
  { biz: "mx", cat: "abstention", q: "¿Quién es la gestora en Bogotá?" },
  { biz: "mx", cat: "abstention", q: "¿Cuándo abre el local de Madrid?" },
  { biz: "mx", cat: "abstention", q: "墨西哥城以外，我们在利马有店吗？" },
];

export const BEFORE: Partial<RecallOpts> = { hops: 0, gate: false };
export const AFTER: Partial<RecallOpts> = {};

export function runWorld(settings: Partial<RecallOpts>, pointInTime: boolean, set: WCase[]) {
  const mems = { hk: MEMORIES.hk(), mx: MEMORIES.mx() };
  const byCat: Record<string, { n: number; pass: number }> = {}, fails: string[] = [];
  let pass = 0;
  for (const c of set) {
    const got = recall(mems[c.biz], c.q, { me: "u-owner", scope: { store: c.store }, now: NOW, budget: 900, ...settings, ...(pointInTime && c.asOf ? { asOf: c.asOf } : {}) });
    const ids = got.filter(r => !(r.item.pinned || r.item.critical)).map(r => r.item.id);
    const top5 = ids.slice(0, 5);
    const ok = c.cat === "abstention" ? ids.length === 0
      : (c.want ?? []).every(w => top5.includes(w)) && (c.not ?? []).every(n => !ids.includes(n)) && (c.cat !== "knowledge update" || ids[0] === c.want![0]);
    const k = (byCat[`${c.biz} ${c.cat}`] ??= { n: 0, pass: 0 });
    k.n++;
    if (ok) { pass++; k.pass++; } else fails.push(`${c.biz} ${c.cat}: "${c.q}"${c.asOf ? ` as of ${c.asOf}` : ""} wanted ${(c.want ?? ["nothing"]).join("+")}${c.not ? ` not ${c.not.join(",")}` : ""}, got ${top5.join(", ") || "nothing"}`);
  }
  return { score: pass / set.length, byCat, fails };
}

if (typeof process !== "undefined" && /memory-world-bench|\.mwb\./.test(process.argv[1] ?? "")) {
  for (const [name, s, pit, set] of [["world, before (no hop, no gate, no point in time)", BEFORE, false, WORLD], ["world, after", AFTER, true, WORLD], ["world fresh, before", BEFORE, false, WORLD_FRESH], ["world fresh, after", AFTER, true, WORLD_FRESH]] as const) {
    const r = runWorld(s, pit, set);
    console.log(`${name}: ${(r.score * 100).toFixed(1)}% (${Math.round(r.score * set.length)}/${set.length})`);
    for (const [k, v] of Object.entries(r.byCat)) console.log(`  ${k}: ${v.pass}/${v.n}`);
    for (const f of r.fails) console.log("  fail " + f);
  }
}
