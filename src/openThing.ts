/* One thing inside a page, opened by its name (docs/AUTONOMY.md item 27): "show me the Flushing store's sign permit",
   "open my seller's permit", "打开圣何塞店的卫生许可" open that license's drawer, or that store, at once, with no model
   call, the way "open billing" opens a Settings section (src/appPlaces.ts navAsk). The names are the workspace's own
   (its stores, its applications), matched the way findPlace matches pages: a request that only asks to see something.
   Anything that asks her to do a job ("renew the health permit", "delete the irvine store") stays hers, and so does a
   name two things share: she asks which. Pure: no React, no DOM. */

import type { Workspace } from "./model";
import { plainZh } from "./appPlaces";
import { fold } from "./odeliaMemory/fold";

/** Read as compared: every Traditional character as Simplified (a store's own name is any character, not only the
 *  ones the places use), then the Cantonese wording as Mandarin. */
const zhPlain = (s: string) => plainZh(fold(s));

export type Thing = { kind: "app"; id: string; store?: string } | { kind: "store"; id: string };

/** Asks only to be shown: a verb of seeing at the start, or 打开/查看/在哪 in Chinese. */
const SHOW = /^\s*(?:hey odelia[,\s]+)?(?:please\s+)?(?:can you\s+|could you\s+)?(?:open( up)?|show( me)?|take me to|bring me to|go to|bring up|pull up|let me see|i want to see|i'd like to see|where(?:'s| is| are| can i (?:see|find)| do i (?:see|find)))\b/i;
const SHOW_ZH = /打开|查看|看|睇|显示|在哪|哪里|去/;
/** A job named anywhere in it: hers, even with "show" in front ("show me how to renew the health permit"). */
const JOB = /\b(renew\w*|file|filing it|submit\w*|apply|applying|update|change|edit|cancel|delete|remove|withdraw|fix|send|pay|sign (it|this|that|the)|approve|undo|stop|how (do|can|to)|why|when|what|status|fill|close|shut|transfer|move|replace|upload|attach|add|deactivate|reactivate|reinstate|terminate|suspend|start|request|book|schedule|reschedule|share|forward|email|mail|text|archive|duplicate|copy|rename|correct)\b|申请|办理|提交|续期|续|填|报|交|删除|取消|修改|更改|改成|改为|改一下|变更|更新|批准|撤销|撤回|注销|吊销|作废|停用|关闭|关掉|恢复|转让|过户|搬|迁|上传|上载|附上|添加|加上|新增|补办|换证|预约|安排|发给|发送|转发|分享|为什么|怎么|如何|什么时候|几时|进度|帮我|替我|你帮/i;
/** A new one, not one already here: "open a new seller's permit", "open another store in Flushing", 开一家新的 ... */
const NEW = /\b(?:a|an|one more)\s+(?:new|second|third|additional|other)\b|\banother\b|新开|开一家|开个新|开新|再开|新的|一家新|多开/i;
/** More than a look after it: "show me the health permit and replace it", "打开销售许可证然后…". A name that has "and" in it
 *  ("Beer and wine license") is taken out first (thingAsk), so only a second clause counts. */
const MORE = /\b(?:and|then|so (?:i|we) can|after that)\b|[,;，；]|并且?|然后|顺便|之后|接着|跟住|再去/i;
/** Words every license or store name has, which pick out nothing. */
const GENERIC = new Set(["the", "a", "an", "my", "our", "of", "for", "and", "to", "in", "at", "on", "me", "show", "open", "up", "see", "where", "is", "are", "s",
  "permit", "permits", "license", "licenses", "licence", "licences", "application", "applications", "certificate", "certificates", "registration", "card", "cards",
  "store", "stores", "shop", "location", "branch", "st", "street", "ave", "avenue", "rd", "road", "blvd", "sample", "new", "staff", "please", "odelia", "hey",
  "take", "bring", "go", "pull", "let", "want", "like", "i", "d", "can", "you", "could", "page", "drawer", "one", "its", "it", "this", "that"]);
const ZH_GENERIC = /许可证?|执照|牌照|证书|申请|登记|门店|店铺|分店|这家|那家|我的|我们的|打开|查看|看看|看一下|给我看|看|睇|吓|显示|在哪|哪里|一下|的|嘅|店|去|请/g;

const words = (s: string) => (s.toLowerCase().replace(/[’']s\b/g, "").match(/[a-z0-9]+/g) ?? []).map(w => w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
const sig = (s: string) => words(s).filter(w => !GENERIC.has(w) && w.length > 1);
const han = (s: string) => zhPlain(s).replace(ZH_GENERIC, " ").match(/[㐀-鿿]{2,}/g) ?? [];
/** The longest run of characters the two share, two at least. */
function shared(a: string, b: string): number {
  let best = 0;
  for (let i = 0; i < a.length; i++) for (let j = i + 2; j <= a.length; j++) { if (b.includes(a.slice(i, j))) best = Math.max(best, j - i); else break; }
  return best >= 2 ? best : 0;
}

/** The one store, license or filing a request to see names, or null: when it asks for more than a look, names nothing
 *  of this workspace, or fits two equally (hers, to ask which). */
export function thingAsk(text: string, ws: Pick<Workspace, "apps" | "stores">): Thing | null {
  const raw = String(text ?? "").trim();
  if (!raw || raw.length > 120) return null;
  const t = zhPlain(raw);
  const zh = /[㐀-鿿]/.test(t);
  if (!(SHOW.test(t) || (zh && SHOW_ZH.test(t))) || JOB.test(t) || NEW.test(t)) return null;
  // a second clause asks for more than a look: hers. The workspace's own names are taken out first, so a name with "and"
  // or a comma in it ("Beer and wine license", "Flushing, Main St") is still only a name.
  let bare = t.toLowerCase();
  for (const n of [...(ws.apps ?? []).flatMap(a => [a.name.en, a.plain?.en ?? "", a.name.zh, a.plain?.zh ?? ""]), ...(ws.stores ?? []).flatMap(s => [s.name.en, s.name.zh, s.address])])
    if (n && n.trim()) bare = bare.split(zhPlain(n).toLowerCase()).join(" ");
  if (MORE.test(bare)) return null;
  const said = new Set(sig(t)), saidHan = han(t).join(" ");
  const stores = ws.stores ?? [], apps = ws.apps ?? [];

  // the store it names: a word of its name or its city that no other store shares, or its Chinese name
  const tokensOf = (s: (typeof stores)[number]) => new Set([...sig(s.name.en), ...sig(s.address.replace(/\(sample\)/i, "")).filter(w => !/^\d+$/.test(w) && !/^[a-z]{2}$/.test(w))]);
  const tok = new Map(stores.map(s => [s.id, tokensOf(s)]));
  const count = new Map<string, number>();
  for (const set of tok.values()) for (const w of set) count.set(w, (count.get(w) ?? 0) + 1);
  const storeHits = stores.map(s => {
    const mine = [...tok.get(s.id)!].filter(w => count.get(w) === 1 && said.has(w));
    const zhHit = Math.max(0, ...han(s.name.zh).map(h => (saidHan.includes(h) ? h.length : 0)));
    return { s, mine, n: mine.length + (zhHit ? 1 : 0), zhName: zhHit ? han(s.name.zh).filter(h => saidHan.includes(h)) : [] };
  }).filter(h => h.n > 0).sort((a, b) => b.n - a.n);
  if (storeHits.length > 1 && storeHits[0].n === storeHits[1].n) return null;
  const store = storeHits[0];

  // what's left of the request once the store's own words are taken out names the license
  const rest = new Set([...said].filter(w => !store?.mine.includes(w)));
  let restHan = saidHan;
  for (const h of store?.zhName ?? []) restHan = restHan.split(h).join(" ");
  // a store's licenses are the ones it lists; a business with one store, or a store listing none, has the ones no
  // other store lists
  const claimed = new Set(stores.flatMap(s => s.apps ?? []));
  const pool = store ? apps.filter(a => (store.s.apps?.length ? store.s.apps.includes(a.id) : !claimed.has(a.id))) : apps;
  const scored = pool.map(a => {
    // the Latin letters in its Chinese name count too: 雇主识别号码（EIN） is the EIN
    const mine = new Set([...sig(a.name.en), ...sig(a.plain?.en ?? ""), ...sig(a.name.zh)]);
    const en = [...rest].filter(w => mine.has(w)).length;
    const zhN = zh ? Math.max(0, ...restHan.split(/\s+/).filter(Boolean).map(h => Math.max(shared(h, zhPlain(a.name.zh)), shared(h, zhPlain(a.plain?.zh ?? ""))))) : 0;
    return { a, n: en * 2 + zhN };
  }).filter(x => x.n > 0).sort((x, y) => y.n - x.n);
  // a license is named only by a word of its own; the kind ("permit", "许可") alone names none
  const top = scored[0];
  if (top && !(scored.length > 1 && scored[1].n === top.n)) return { kind: "app", id: top.a.id, ...(store ? { store: store.s.id } : {}) };
  if (top) return store ? { kind: "store", id: store.s.id } : null;   // two fit: the store when it's named, else hers
  // only a store: the request must be about the store, nothing more named in it
  if (store && [...rest].length === 0 && !restHan.trim()) return { kind: "store", id: store.s.id };
  return null;
}

/* The Stores page keeps which store is open in its own state; a store opened from elsewhere (Odelia, the command bar)
   is handed over here: waiting, for a page not yet showing, and as an event, for the page already up. */
let waiting: string | null = null;
export function openStore(id: string): void {
  waiting = id;
  if (typeof dispatchEvent === "function") dispatchEvent(new CustomEvent("placetta:open-store", { detail: id }));
}
/** The store waiting to be opened, once: the Stores page takes it as it mounts. */
export function takeStore(): string | null { const w = waiting; waiting = null; return w; }
