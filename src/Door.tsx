import { useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CollabCtx } from "./Comments";
import { useApp } from "./ctx";
import { KINDS, type KindId, type PaperId } from "./door/data";
import { dial, pretty } from "./door/link";
import { doorOf, mountMaker, readShop, readyNow, type Shop } from "./door/maker";
import { drawSign, H, signFonts, W } from "./door/sign";
import { line, mountDoor, paperName, type DoorEvent, type Lang as DoorLang } from "./door/view";
import { inUs } from "./door/where";
import { inspectionsFor } from "./inspections/forStore";
import { hantOn } from "./hant";
import { B, type Bi, type Store, type Visit, type Workspace } from "./model";
import { openStore } from "./openThing";
import { daysFromNow, fmtDay } from "./time";
import { I } from "./ui";
import "./door/door.css";
import "./door/maker.css";
import "./door.css";

/* At the door, in the app, where the menu calls it Inspections (src/door has the words, the screen and the sign;
   placetta.com/d is where the sign leads).

   The page: the shop's own sign on the desk with the phone it opens, working, and in one line what staff could put on the
   counter if someone walked in right now. Under it, where each paper is. DoorNow is the other half: someone is here. It
   comes up over everything, from the button, or from "the inspector is here" typed anywhere (src/door/ask.ts), and what
   happened is kept with the store. The photos of what they left go to Odelia, who reads them and lists what to fix. */

type Place = { id: string; name: Bi; address: string; shop: Shop; printed?: string; visits: Visit[]; open: boolean };
const alcohol = (s?: Store) => !!s?.liquor;
/** Every place a sign can stand: the stores, or the one place a business without a store here has. */
export function placesOf(ws: Workspace, who: { name: string; phone: string }): Place[] {
  const start = (name: string, address: string, s?: Store): Shop => readShop({ store: name, address, boss: who.name || who.phone ? [who] : [], sells: ["food", ...(alcohol(s) ? ["alcohol"] : [])], spots: {}, missing: [], paint: "blue" });
  const biz = ws.business.en || ws.business.zh, brand = biz.replace(/ in [A-Z].*$/, "");
  const at = (x: Store | undefined, name: Bi, address: string, id: string, door?: Store["door"], visits?: Visit[]): Place => ({ id, name, address, shop: door ? readShop(door) : start(brand || name.en, address, x), printed: door?.printed, visits: visits ?? [], open: !x || x.stage === "open" });
  const list = (ws.stores ?? []).filter(s => inUs(s.address)).map(s => at(s, s.name, s.address, s.id, s.door, s.visits));
  if (list.length || ws.stores?.length) return list.sort((a, b) => +b.open - +a.open);
  return [at(undefined, ws.locations[0]?.name ?? ws.business, "", "main", ws.door, ws.visits)];
}
/** Who the sign calls to begin with: whoever is signed in, with the number the business's facts have. */
export function callerOf(ws: Workspace, me: { name?: string } | null | undefined): { name: string; phone: string } {
  const f = ws.facts.find(x => /^(mobile|cell|phone|contact phone|business phone)/i.test(x.label.en) && dial(x.value.en)), s = (ws.stores ?? []).find(x => x.phone && dial(x.phone));
  return { name: (me?.name ?? "").trim().split(/\s+/)[0].slice(0, 24), phone: f ? pretty(f.value.en) : s?.phone ? pretty(s.phone) : "" };
}

function useDoor() {
  const { ws, lang, updateStore, editWs } = useApp(), me = useContext(CollabCtx)?.me;
  // 简 to 繁 changes <html lang> and nothing React knows of (src/hant.tsx), and these words are in both scripts already
  const [hant, setHant] = useState(hantOn), dl: DoorLang = lang === "zh" ? (hant ? "hant" : "zh") : "en";
  useEffect(() => { const o = new MutationObserver(() => setHant(hantOn())); o.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); return () => o.disconnect(); }, []);
  const who = useMemo(() => callerOf(ws, me), [ws, me]), places = useMemo(() => placesOf(ws, who), [ws, who]);
  const keep = useCallback((id: string, f: (x: { door?: Store["door"]; visits?: Visit[] }) => { door?: Store["door"]; visits?: Visit[] }, log?: { action: Bi; object: Bi; detail?: Bi }) => {
    if (id === "main") editWs(w => ({ ...w, ...f({ door: w.door, visits: w.visits }) })); else updateStore(id, s => ({ ...s, ...f({ door: s.door, visits: s.visits }) }), log);
  }, [updateStore, editWs]);
  return { dl, places, keep, me: who.name };
}
/* ------------------------------ someone is here ------------------------------ */

export function DoorNow({ kind, store, onClose }: { kind?: KindId; store?: string; onClose: () => void }) {
  const { lang, cloud, ask, upload } = useApp(), zh = lang === "zh", { dl, places, keep, me } = useDoor();
  // two stores have two addresses, and one of them is read to 911: it is never guessed
  const [at, setAt] = useState<string | null>(() => (store && places.some(p => p.id === store) ? store : places.length === 1 ? places[0].id : null)), place = places.find(p => p.id === at);
  const host = useRef<HTMLDivElement>(null), visit = useRef<Visit | null>(null), box = useRef<HTMLDivElement>(null);
  const save = useCallback(() => { const v = visit.current; if (v && at && !cloud?.viewer) keep(at, x => ({ ...x, visits: [v, ...(x.visits ?? []).filter(y => y.id !== v.id)].slice(0, 60) })); }, [at, keep, cloud?.viewer]);
  const close = useCallback(() => { save(); onClose(); }, [save, onClose]);
  useEffect(() => {
    if (!place || !host.current) return;
    const on = (e: DoorEvent) => {
      if (e.type === "start") { save(); visit.current = { id: "v" + Date.now().toString(36), kind: e.kind, at: new Date().toISOString(), papers: [], photos: 0 }; }
      else if (visit.current && e.type === "paper") visit.current = { ...visit.current, papers: [...new Set([...visit.current.papers, e.paper])] };
      else if (visit.current && e.type === "photos") visit.current = { ...visit.current, photos: visit.current.photos + e.files.length };
      else if (e.type === "done") save();
    };
    const m = mountDoor(host.current, doorOf(place.shop), {
      lang: dl, demo: !cloud, remember: !!cloud, start: kind, own: !!me && place.shop.boss[0]?.name.trim().toLowerCase() === me.toLowerCase(), onExit: close, onEvent: on,
      hand: { label: { en: "Give the photos to Odelia", es: "Dar las fotos a Odelia", zh: "把照片交给 Odelia" }, on: (k, photos) => {
        const n = photos.length, who = KINDS.find(x => x.id === k)!.name; upload("", "", photos); close();
        ask(zh ? `今天${place.name.zh}来了${who.zh}。对方留下的文件我拍了 ${n} 张照片，刚刚上传。请读一遍，告诉我需要改什么、什么时候之前改好，并逐项加到我的清单里。` : `${who.en}, today at ${place.name.en}. I've just added ${n} photo${n === 1 ? "" : "s"} of what they left. Read ${n === 1 ? "it" : "them"}, tell me what has to be fixed and by when, and put each one on my list.`);
      } },
    });
    return () => m.destroy();
  }, [at]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const k = (e: KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); close(); return; }
    if (e.key !== "Tab" || !box.current) return;   // the keys stay in it, as the eyes do
    const all = [...box.current.querySelectorAll<HTMLElement>("button, a[href], input:not([hidden])")].filter(x => x.getClientRects().length), first = all[0], last = all[all.length - 1], now = document.activeElement;
    if (!all.length || !box.current.contains(now)) { e.preventDefault(); first?.focus(); } else if (e.shiftKey && (now === first || now === box.current)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && now === last) { e.preventDefault(); first.focus(); }
  }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [close]);
  useEffect(() => { const was = document.activeElement as HTMLElement | null; box.current?.focus(); return () => was?.focus?.(); }, []);
  return (
    <div className="dn" role="dialog" aria-modal="true" aria-label={zh ? "有人来了" : "Someone's here"} data-no-hant={dl === "hant" ? undefined : ""}>
      <div className="dn-in" ref={box} tabIndex={-1}>
        {place ? <div className="dn-host" ref={host} key={place.id} /> : (
          <div className="dr" lang={zh ? "zh-Hans" : "en"}>
            <header className="dr-top"><button type="button" className="dr-back" onClick={close} aria-label={zh ? "关闭" : "Close"}><I.x /></button></header>
            <main className="dr-main">
              <h1 className="dr-h dr-who">{zh ? "您在哪家店？" : "Which store are you at?"}</h1>
              <p className="dr-how">{zh ? "手机会按这家店的地址和文件来提示。" : "It uses that store's address and papers."}</p>
              <div className="dr-ask-l">{places.map(p => <button key={p.id} type="button" className="dr-b dr-pick dn-store" onClick={() => setAt(p.id)}><span><b>{p.name[lang]}</b><small>{p.shop.address || p.address}</small></span></button>)}</div>
            </main>
            <footer className="dr-foot">{cloud ? <a className="dr-b dr-red dr-wide" href="tel:911"><span>{zh ? "拨打 911" : "Call 911"}</span></a> : null}</footer>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ the page ------------------------------ */

const list = (names: string[], zh: boolean) => (zh ? names.join("、") : names.length < 2 ? names[0] ?? "" : names.slice(0, -1).join(", ") + " and " + names[names.length - 1]);

export function DoorPage() {
  const { places } = useDoor(), { lang } = useApp();
  if (!places.length) return <div className="page home desk-home door-page"><h1>{lang === "zh" ? "迎检" : "Inspections"}</h1><p className="dk-why">{lang === "zh" ? "标牌上的步骤来自美国的机构，目前只适用于美国的门店。" : "The steps on the sign are American agencies' own, so it's for stores in the United States."}</p></div>;
  return <DoorDesk />;
}
function DoorDesk() {
  const { lang, ask, busy, openDoor, say, cloud, sub, go } = useApp(), viewer = !!cloud?.viewer, zh = lang === "zh", { dl, places, keep } = useDoor();
  const place = places.find(p => p.id === sub) ?? places[0], setAt = (id: string) => go("door", id), shop = place.shop, r = readyNow(shop);
  const form = useRef<HTMLDivElement>(null), side = useRef<HTMLDivElement>(null), phone = useRef<HTMLDivElement>(null), mk = useRef<ReturnType<typeof mountMaker> | null>(null), door = useRef<ReturnType<typeof mountDoor> | null>(null), wait = useRef(0);
  const doing = useRef<(what: string) => void>(() => undefined);
  useEffect(() => {
    if (!form.current || !side.current || !phone.current) return;
    const m = mk.current = mountMaker(form.current, { lang: dl, shop, side: side.current, quiet: true, onDo: w => doing.current(w), onChange: s => { door.current?.setDoor(doorOf(s)); clearTimeout(wait.current); wait.current = window.setTimeout(() => keep(place.id, x => ({ ...x, door: { ...s, ...(x.door?.printed ? { printed: x.door.printed } : {}) } })), 350); } });
    const d = door.current = mountDoor(phone.current, doorOf(shop), { lang: dl, demo: true });
    return () => { clearTimeout(wait.current); m.destroy(); d.destroy(); mk.current = null; door.current = null; };
  }, [place.id, dl]);   // eslint-disable-line react-hooks/exhaustive-deps
  doing.current = w => { if (w !== "print" && w !== "save" && w !== "send") return; keep(place.id, x => ({ ...x, door: { ...(x.door ?? shop), printed: daysFromNow(0) } }), { action: B("Printed the sign", "打印标牌"), object: place.name }); say(zh ? "贴在收银台旁，请每个人都扫一次。" : "Tape it up by the register, and have everyone scan it once."); };
  const many = places.length > 1, calls = shop.boss.find(b => dial(b.phone)), nm = (ps: PaperId[]) => list(ps.map(p => { const n = line(paperName(p, doorOf(shop)), dl); return zh ? n : n.charAt(0).toLowerCase() + n.slice(1); }), zh);
  const toForm = () => { const f = form.current; if (!f) return; const e = [...f.querySelectorAll<HTMLInputElement>('[name="address"], [name="tel-0"]')].find(x => !x.value.trim()) ?? f.querySelector<HTMLElement>("[data-p]"); f.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); setTimeout(() => e?.focus({ preventScroll: true }), 420); };
  /* the one line: what would happen if someone walked in right now */
  const h = !calls ? (zh ? "把它贴在收银台旁。" : "Put this by the register.") : !r.of ? (zh ? "再告诉它，文件都放在哪里。" : "Tell it where the papers are.")
    : r.gone.length ? (zh ? `现在来人，还缺 ${r.gone.length} 份文件。` : `If someone walked in now, ${r.gone.length === 1 ? "one paper is" : `${r.gone.length} papers are`} missing.`)
    : r.asked.length ? (zh ? `${r.found.length} 份文件，员工马上能拿出来。` : `${r.found.length} ${r.found.length === 1 ? "paper" : "papers"} ready for the counter.`) : zh ? "谁来都不怕。" : "Ready for whoever walks in.";
  const why = !calls ? (zh ? "检查员、警察或移民局来了，或有人受伤，谁当班谁扫一扫：手机告诉他怎么做，替他说英文，再打给您。" : "When an inspector, the police or ICE walks in, or someone is hurt, whoever's on shift scans it. It tells them what to do, says it in English for them, and calls you.")
    : !r.of ? (zh ? `它会打给${calls.name || "您"}。再标出每份文件的位置，员工就不用打电话问了。` : `It calls ${calls.name || "you"}. Say where each paper is, and your staff won't have to call to ask.`)
    : r.gone.length ? (zh ? `缺：${nm(r.gone)}。其余 ${r.found.length} 份，员工马上能拿出来。` : `Missing: ${nm(r.gone)}. Your staff could put the other ${r.found.length} on the counter.`)
    : r.asked.length ? (zh ? `还有 ${r.asked.length} 份，他们得先打电话问您：${nm(r.asked.slice(0, 3))}。` : `They'd have to call about ${r.asked.length} more: ${nm(r.asked.slice(0, 3))}.`) : zh ? `${r.found.length} 份文件都有位置，它会打给${calls.name || "您"}。` : `All ${r.found.length} papers have a place, and it calls ${calls.name || "you"}.`;
  // the inspector's own list, on the store's page (src/Stores.tsx): what to have right before anyone comes
  const checks = place.id !== "main" && !!inspectionsFor(place.address), toChecks = () => { openStore(place.id); go("stores"); let n = 0; const find = () => { const e = document.querySelector<HTMLElement>(".insp")?.closest("section"); if (e) e.scrollIntoView({ block: "start" }); else if (n++ < 40) setTimeout(find, 50); }; setTimeout(find, 60); };
  const get = r.issued.length > 0, print = () => void mk.current?.print(), here = () => openDoor(undefined, many ? place.id : undefined);
  const getAsk = () => ask(zh ? `${place.name.zh}还缺这些，请帮我办：${nm(r.issued)}。` : `${place.name.en} is missing ${nm(r.issued)}. Get ${r.issued.length === 1 ? "it" : "them"} for me.`);
  return (
    <div className="page home desk-home door-page">
      <section className="dk" aria-labelledby="dk-q">
        <h1 className="vh">{zh ? "迎检" : "Inspections"}</h1>
        <div className="dk-top">
          <div className="dk-l">
            {many && <div className="dp-at" role="group" aria-label={zh ? "门店" : "Store"}>{places.slice(0, 6).map(p => <button key={p.id} type="button" aria-pressed={p.id === place.id} onClick={() => setAt(p.id)}>{p.name[lang]}</button>)}</div>}
            <div className="dk-ready">
              <h2 id="dk-q">{h}</h2>
              <p className="dk-why">{why}</p>
              <div className="dk-act">
                {!calls || !r.of ? <button type="button" className="pill ink dtn-go" onClick={toForm} disabled={viewer}><span>{!calls ? (zh ? "做成我的" : "Make it ours") : zh ? "标出位置" : "Show it where"}</span></button>
                  : get ? <button type="button" className="pill ink dtn-go" onClick={getAsk} disabled={busy || viewer}><span>{zh ? "请 Odelia 去办" : r.issued.length === 1 ? "Have Odelia get it" : "Have Odelia get them"}</span></button>
                  : <button type="button" className="pill ink dtn-go" onClick={print}><span>{zh ? "打印标牌" : "Print the sign"}</span></button>}
                <button type="button" className="pill dtn-go dp-here" onClick={here}><I.door /><span>{zh ? "有人来了" : "Someone's here now"}</span></button>
              </div>
              {(calls && (get || !r.of || many) || checks) && <div className="dk-act dp-more">
                {calls && (get || !r.of) && <button type="button" className="lnk quiet" onClick={print}>{zh ? "打印标牌" : "Print the sign"}</button>}
                {calls && many && <button type="button" className="lnk quiet" onClick={() => void mk.current?.print(places.map(p => p.shop))}>{zh ? `打印全部 ${places.length} 张` : `Print all ${places.length} signs`}</button>}
                {checks && <button type="button" className="lnk quiet" onClick={toChecks}>{zh ? "他们会查什么" : "What they check"}</button>}
              </div>}
            </div>
          </div>
          <div className="dk-r">
            <p className="dk-cap"><b>{zh ? "收银台旁的标牌" : "The sign by the register"}</b><span>{place.printed ? (zh ? `${fmtDay(place.printed, lang)}打印` : `Printed ${fmtDay(place.printed, lang)}`) : zh ? "扫码后看到的" : "What it opens"}</span></p>
            <div className="dp-desk" data-no-hant={dl === "hant" ? undefined : ""}>
              <div className="dp-sign" ref={side} />
              <div className="dp-phone" role="group" aria-label={zh ? "员工扫码后看到的手机画面，可以操作" : "What staff see when they scan it: a working phone"}><div className="dp-screen" ref={phone} /></div>
            </div>
          </div>
        </div>
      </section>
      <section className="dp-form" hidden={viewer}><div ref={form} data-no-hant={dl === "hant" ? undefined : ""} /></section>
      {place.visits.length > 0 && (
        <section className="dp-visits"><h2>{zh ? "来过的人" : "Who came"}</h2><ul>{place.visits.slice(0, 12).map(v => { const k = KINDS.find(x => x.id === v.kind); return k ? (
          <li key={v.id}><span className="dr-em" aria-hidden="true" style={{ "--n": KINDS.indexOf(k) } as CSSProperties} /><p><b>{k.name[lang]}</b><small>{[fmtDay(v.at.slice(0, 10), lang, true), v.papers.length ? (zh ? `看了 ${v.papers.length} 份文件` : `asked for ${v.papers.length} ${v.papers.length === 1 ? "paper" : "papers"}`) : "", v.photos ? (zh ? `${v.photos} 张照片` : `${v.photos} ${v.photos === 1 ? "photo" : "photos"}`) : ""].filter(Boolean).join(zh ? "，" : ", ")}</small></p></li>) : null; })}</ul></section>
      )}
    </div>
  );
}

/* ------------------------------ on Home and on a store's page ------------------------------ */

/** The shop's own sign, as a thing on the desk (src/pages.tsx: what Home offers when nothing else waits). */
export function SignThing() {
  const { places, dl } = useDoor(), ref = useRef<HTMLCanvasElement>(null), place = places[0];
  useEffect(() => { const c = ref.current; if (!c || !place) return; void signFonts().then(() => drawSign(c, { ...doorOf(place.shop) }, { paint: place.shop.paint, hant: dl === "hant", scale: Math.max(.5, (c.clientWidth || 360) * Math.min(3, devicePixelRatio || 1) / W) })); }, [place, dl]);
  return <div className="dp-thing" data-no-hant={dl === "hant" ? undefined : ""}><canvas ref={ref} width={W} height={H} role="img" aria-label={dl === "en" ? "The sign: a shopfront with the code in its door" : "标牌：一间小店的门面，二维码就在门上"} /></div>;
}
/** A store's sign in one row on its page: whether it's up, and what staff could show. */
export function DoorRow({ id }: { id: string }) {
  const { lang, go, openDoor } = useApp(), { places } = useDoor(), zh = lang === "zh", place = places.find(p => p.id === id); if (!place) return null;
  const r = readyNow(place.shop), line = [place.printed ? (zh ? `标牌于${fmtDay(place.printed, lang)}打印` : `Sign printed ${fmtDay(place.printed, lang)}`) : zh ? "标牌还没打印" : "No sign printed yet", r.of ? (zh ? `${r.found.length}/${r.of} 份文件标出了位置` : `${r.found.length} of ${r.of} papers have a place`) : ""].filter(Boolean).join(zh ? "，" : ". ");
  return (
    <section className="sec dp-row">
      <div className="sec-h"><h2>{zh ? "收银台旁的标牌" : "The sign by the register"}</h2><span className="ts-acts">
        <button type="button" className="pill quiet sm" onClick={() => go("door", id)}>{place.printed ? (zh ? "打开标牌" : "Open the sign") : zh ? "制作标牌" : "Make the sign"}</button>
        <button type="button" className="pill quiet sm" onClick={() => openDoor(undefined, id)}>{zh ? "有人来了" : "Someone's here now"}</button>
      </span></div>
      <p className="sec-sub">{line}{zh ? "。" : "."}</p>
    </section>
  );
}
