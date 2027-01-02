import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { SetSheet } from "./SetUI";
import { useApp } from "./ctx";
import { B, type Approval, type Bi, type Store } from "./model";
import { addApproval } from "./core";
import { Pill, Select } from "./ui";
import { fmtDay, daysFromNow } from "./time";
import { EstimateDate, HingeLine } from "./OpeningEstimate";
import { contactAsked, COVERAGE_SAY, coveredCities, daysSay, feesSay, missingFacts, openDoes, parseTargets, priceSay, replicate, seatsAsked, seatsTyped, setLocationFacts, sourceFacts, type LocationFacts, type ReplicaKind, type TargetPlan } from "./replicate";
import { storeSeats } from "./plan/seatsStep";
import { contactClean } from "./storeContact";
import { DrawCopy } from "./Drawings";
import "./replicate.css";

/* Replicate this store: pick a store that works, name the new places, see each one's plan side by side, give each
   location's address, size and opening date in one form, and open them all with one approval (src/replicate.ts). */

const GROUPS: { kind: ReplicaKind; title: Bi }[] = [
  { kind: "new", title: B("New for this location", "该地新增") },
  { kind: "same", title: B("Same: carries over", "相同：直接沿用") },
  { kind: "covered", title: B("Already covered by the company", "公司已覆盖") },
  { kind: "not_needed", title: B("Not needed there", "当地不需要") },
];

/** Only digits stay in a seats box, so what's typed is always a count that can be saved (Chinese and Japanese digits too). */
const digits = (v: string) => v.normalize("NFKC").replace(/\D/g, "").slice(0, 5);

const money = (n: number, cur: string) => (cur === "USD" ? "$" + n.toLocaleString("en-US") : `${n.toLocaleString("en-US")} ${cur}`);

function TargetDetail({ t, flat }: { t: TargetPlan; flat?: boolean }) {
  const { b, lang } = useApp();
  const zh = lang === "zh";
  return (
    <details className="rep-t" open={flat || undefined}>
      <summary>
        <b>{b(t.label)}</b>
        <span>{b(COVERAGE_SAY[t.coverage])}</span>
      </summary>
      {t.opening && (
        <div className="rep-open">
          <span>{zh ? "预计取得全部许可：" : "Licenses in hand around "}</span><EstimateDate date={t.opening.date} range={t.opening.range} lang={lang} />
          <HingeLine hinge={t.opening.hinge} lang={lang} />
        </div>
      )}
      {GROUPS.map(g => {
        const rows = t.rows.filter(r => r.kind === g.kind);
        if (!rows.length) return null;
        return (
          <div key={g.kind} className={"rep-g g-" + g.kind}>
            <h4>{b(g.title)}<small>{rows.length}</small></h4>
            <ul>
              {rows.map((r, k) => (
                <li key={k}>
                  <span className="rep-n">{b(r.name)}</span>
                  <span className="rep-a">{b(r.agency)}</span>
                  <span className="rep-w">{b(r.why)}{r.kind === "new" && <> {r.fee == null ? (zh ? "费用未公布。" : "Fee not published.") : r.fee === 0 ? (zh ? "免费。" : "No fee.") : (zh ? `规费 ${money(r.fee, r.currency)}。` : `Fee ${money(r.fee, r.currency)}.`)}</>}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <p className="rep-touch">{b(t.touchWhy)}</p>
    </details>
  );
}

export function ReplicateSheet({ onClose, onBack, source: first, places }: { onClose: () => void; onBack?: () => void; source?: string; places?: string }) {
  const { b, lang, ws, editWs, approve, cloud } = useApp();
  const zh = lang === "zh";
  const stores = ws.stores ?? [];
  const [source, setSource] = useState(first ?? stores.find(s => s.stage === "open")?.id ?? stores[0]?.id ?? "");
  const [text, setText] = useState(places ?? "");
  const [facts, setFacts] = useState<Record<string, LocationFacts>>({});
  const [pending, setPending] = useState<string | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const today = daysFromNow(0);
  // typing stays instant: the plans (about 100ms for 12 places) follow a beat behind the keys, never in front of them
  const typed = useDeferredValue(text);
  const parsed = useMemo(() => parseTargets(typed), [typed]);
  // a pasted street address fills that location's address: the paste is the form (the founder, Dec 19: "as easy as copy
  // and paste"). What the owner types into an address box wins, even an emptied one.
  const all = useMemo(() => {
    const out: Record<string, LocationFacts> = { ...facts };
    for (const [place, address] of Object.entries(parsed.addresses)) if (out[place]?.address === undefined) out[place] = { ...out[place], address };
    return out;
  }, [facts, parsed.addresses]);
  const r = useMemo(() => (source && parsed.places.length ? replicate(ws, source, parsed.places, { today, facts: all }) : null), [ws, source, parsed.places, today, all]);
  const from = useMemo(() => (source ? sourceFacts(ws, source) : null), [ws, source]);
  // where to next, before a word is typed: the cities in the source store's state whose every step Placetta holds, less
  // the ones there's a store in already. One tap adds a line.
  const next = useMemo(() => {
    if (!from?.state || from.country !== "US") return [];
    const have = (ws.stores ?? []).map(s => `${s.address} ${s.name.en}`.toLowerCase());
    return coveredCities(from.state).filter(c => !have.some(h => h.includes(c.split(",")[0].toLowerCase())) && !parsed.places.includes(c)).slice(0, 4);
  }, [from, ws.stores, parsed.places]);
  const sqftSaid = ws.facts.find(f => /square f(ee|oo)t|sq\.? ?ft|floor area/i.test(f.label.en))?.value.en.trim();
  const from0 = stores.find(s => s.id === source), seatsSaid = from0 ? storeSeats(ws, from0)?.n : undefined;
  // the approval card goes up and is approved by this same press: one approval, the owner's own
  useEffect(() => {
    // after the app has the card (its own effects run after this one's), so the approval finds it
    if (pending && ws.approvals.some(a => a.id === pending)) { const id = pending; setPending(null); setTimeout(() => { void approve(id); onClose(); }, 0); }
  }, [pending, ws.approvals, approve, onClose]);
  const set = (place: string, k: keyof LocationFacts, v: string) => setFacts(f => ({ ...f, [place]: { ...f[place], [k]: v } }));
  const addLine = (place: string) => { setText(t => (t.trim() ? `${t.replace(/\s+$/, "")}\n` : "") + place); box.current?.focus(); };
  const owner = !cloud || cloud.owner;
  const open = () => {
    if (!r || pending || !owner) return;
    const n = r.targets.length, id = `ap-rep-${Date.now().toString(36)}`;
    const ap: Approval = {
      id, kind: "change", title: B(`Open all ${n} location${n === 1 ? "" : "s"} like ${r.source.store.name.en}`, `按${r.source.store.name.zh}开设全部 ${n} 家新门店`),
      action: B(`Open all ${n}`, `开设全部 ${n} 家`), does: openDoes(r),
      change: { op: "replicate", source, targets: r.targets.map(t => ({ place: t.place, ...cleanFacts(all[t.place]) })) },
    };
    editWs(addApproval(ap));
    setPending(id);
  };
  if (!stores.length) return null;
  const n = r?.targets.length ?? 0;
  // what the new places take from the one they copy, in the owner's own facts: the company, the business, the owner
  const carries = from ? (zh
    ? [from.legal ? `公司（${from.legal}）` : "", from.what ? "经营内容" : "", from.owner ? `负责人（${from.owner}）` : ""].filter(Boolean).join("、")
    : [from.legal ? `the company (${from.legal})` : "", from.what ? "what it sells" : "", from.owner ? `its owner (${from.owner})` : ""].filter(Boolean).join(", ")) : "";
  return (
    <SetSheet title={zh ? "开一家新店" : "Open a new location"} onClose={onClose} back={onBack} className="rep-body"
      foot={r ? <>
        {!owner && <small>{zh ? "只有所有者可以开设新门店。" : "Only an owner can open new locations."}</small>}
        <Pill kind="ink" disabled={!!pending || !owner} onClick={open}>{zh ? `开设 ${n} 家门店` : `Open ${n} location${n === 1 ? "" : "s"}`}</Pill>
      </> : undefined}>
      <div className="rep2">
        {/* 1. the store being copied, and what comes with it */}
        <div className="rep2-from">
          <span className="rep2-k">{zh ? "复制" : "Copying"}</span>
          <Select value={source} onChange={e => setSource(e.target.value)} aria-label={zh ? "复制哪家门店" : "Store to copy"}>
            {stores.map(s => <option key={s.id} value={s.id}>{b(s.name)}</option>)}
          </Select>
          {carries && <p className="rep2-carry">{zh ? `带过去：${carries}，以及它所有已确认的答案。` : `Carries over: ${carries}, and every answer it has approved.`}</p>}
        </div>
        {/* 2. the paste: one location a line, anywhere */}
        <label className="rep2-paste">
          <span className="rep2-k">{zh ? "新地点" : "Where"}</span>
          <textarea ref={box} autoFocus rows={Math.min(8, Math.max(3, text.split("\n").length + 1))} value={text} onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); } }}
            placeholder={zh ? "粘贴地址，每行一个，世界任何地方\n例如：东京涩谷 1-2-3\n或只写城市：伦敦" : "Paste addresses, one a line, anywhere in the world\n88 Queen St W, Toronto\nor just a city: London"} />
        </label>
        {next.length > 0 && !parsed.places.length && (
          <div className="rep2-next">
            <span className="rep2-k">{zh ? "可完整规划的城市" : "Planned in full"}</span>
            <div>{next.map(c => <button key={c} type="button" className="rep2-chip" onClick={() => addLine(c)}>{c}</button>)}</div>
          </div>
        )}
        {!parsed.places.length && !parsed.unknown.length && (
          <div className="rep2-empty"><DrawCopy size={84} /><p>{zh ? "每家新店的计划会在您粘贴时出现在这里。也可以在门店页的地图上，把门店拖到任何城市。" : "Each new location's plan shows here as you paste. You can also drag a store onto any city on the Stores map."}</p></div>
        )}
        {parsed.unknown.length > 0 && <p className="rep-warn">{zh ? `无法确定这些地点在哪里，请加上州或国家：${parsed.unknown.join("、")}` : `Couldn't tell where ${parsed.unknown.join(", ")} ${parsed.unknown.length === 1 ? "is" : "are"}: add the state or country, as in "Fremont, CA".`}</p>}
        {/* 3. each new location, already planned */}
        {r && (
          <ul className="rep2-locs">
            {r.targets.map(t => (
              <li key={t.place} className="rep2-loc">
                <div className="rep2-top">
                  <b className="rep2-name">{b(t.label)}</b>
                  <span className="rep2-cov">{b(COVERAGE_SAY[t.coverage])}</span>
                </div>
                {all[t.place]?.address && <p className="rep2-addr">{all[t.place]!.address}</p>}
                <div className="rep2-stats">
                  <span><b>{t.counts.new}</b><small>{zh ? "项新申请" : t.counts.new === 1 ? "new filing" : "new filings"}</small></span>
                  <span><b>{t.counts.same + t.counts.covered}</b><small>{zh ? "项沿用" : "carry over"}</small></span>
                  <span><b className="rep2-fee">{t.fees.unknown && !t.fees.published ? (zh ? `${t.fees.unknown} 项待确认` : `${t.fees.unknown} to confirm`) : b(feesSay(t.fees))}</b><small>{zh ? "机构规费" : "agency fees"}</small></span>
                  <span><b>{t.opening ? fmtDay(t.opening.date, lang) : (zh ? "待定" : "Not yet")}</b><small>{zh ? "许可齐全" : "licenses by"}</small>{t.opening && <em className="rep2-note">{b(daysSay(t))}</em>}</span>
                </div>
                <details className="rep2-more">
                  <summary>{moreSay(t, zh)}</summary>
                  <div className={"rep2-fields" + (t.asksSeats ? " seats" : "")}>
                    <input aria-label={zh ? "地址" : "Address"} placeholder={zh ? "街道地址" : "Street address"} value={all[t.place]?.address ?? ""} onChange={e => set(t.place, "address", e.target.value)} />
                    <input aria-label={zh ? "面积" : "Size"} placeholder={sqftSaid ? (zh ? `面积，原店 ${sqftSaid}` : `Size, the original is ${sqftSaid}`) : (zh ? "面积（平方英尺）" : "Square feet")} inputMode="numeric" value={facts[t.place]?.sqft ?? ""} onChange={e => set(t.place, "sqft", e.target.value)} />
                    {t.asksSeats && <input aria-label={zh ? "室内座位数" : "Guests seated"} placeholder={seatsSaid ? (zh ? `座位数，原店 ${seatsSaid}` : `Guests, the original holds ${seatsSaid}`) : (zh ? "室内座位数" : "Guests seated")} inputMode="numeric" value={facts[t.place]?.seats ?? ""} onChange={e => set(t.place, "seats", digits(e.target.value))} />}
                    <input aria-label={zh ? "开业日期" : "Opening date"} type="date" value={facts[t.place]?.opening ?? ""} onChange={e => set(t.place, "opening", e.target.value)} />
                  </div>
                  {/* the store's phone and hours, where its own forms ask (item 125): typed here, no form is left after */}
                  {t.asksContact.length > 0 && (
                    <div className="rep2-fields rep2-contact">
                      {t.asksContact.includes("phone") && <input aria-label={zh ? "门店电话" : "Store phone"} placeholder={zh ? "门店电话" : "Store phone"} inputMode="tel" autoComplete="off" value={facts[t.place]?.phone ?? ""} onChange={e => set(t.place, "phone", e.target.value)} />}
                      {t.asksContact.includes("hours") && <input aria-label={zh ? "营业时间" : "Opening hours"} placeholder={zh ? "营业时间，如 周一至周五 8 至 18 点" : "Hours, like Mon to Fri 8 to 6"} autoComplete="off" value={facts[t.place]?.hours ?? ""} onChange={e => set(t.place, "hours", e.target.value)} />}
                    </div>
                  )}
                  <TargetDetail t={t} flat />
                </details>
              </li>
            ))}
          </ul>
        )}
        {r && <p className="rep2-fine">{b(priceSay(r))} {zh ? "批准后，新门店及其申请按原店资料预填；每项申请提交前仍需您批准。" : "On approval each new store and its applications are prefilled from the original. Nothing is filed until you approve each filing."}</p>}
      </div>
    </SetSheet>
  );
}

/** What the copy sheet's details hold for one place, in its own words: only the boxes it shows. */
function moreSay(t: TargetPlan, zh: boolean): string {
  const phone = t.asksContact.includes("phone"), hours = t.asksContact.includes("hours");
  const parts = zh
    ? ["地址", "面积", ...(t.asksSeats ? ["座位数"] : []), ...(phone ? ["电话"] : []), ...(hours ? ["营业时间"] : []), "开业日期"]
    : ["Address", "size", ...(t.asksSeats ? ["guests"] : []), ...(phone ? ["phone"] : []), ...(hours ? ["hours"] : []), "opening day"];
  return zh ? `${parts.join("、")}和全部许可` : `${parts.join(", ")} and every license`;
}

const cleanFacts = (f?: LocationFacts): LocationFacts => {
  const out: LocationFacts = {};
  if (f?.address?.trim()) out.address = f.address.trim().slice(0, 160);
  if (f?.sqft?.trim()) out.sqft = f.sqft.trim().slice(0, 20);
  if (seatsTyped(f?.seats)) out.seats = String(seatsTyped(f?.seats));
  if (f?.opening && /^\d{4}-\d{2}-\d{2}$/.test(f.opening)) out.opening = f.opening;
  // a phone or hours that can't be one (contactClean) is left out, as an empty box is: the store's page still takes it
  for (const k of ["phone", "hours"] as const) { const v = f?.[k] ? contactClean(k, f[k]!) : null; if (v) out[k] = v; }
  return out;
};

/** The one batched form for locations already opened from a copy: only what's still missing, every store at once. */
export function ReplicaFacts() {
  const { b, lang, ws, editWs, say } = useApp();
  const zh = lang === "zh";
  const need = (ws.stores ?? []).filter((s: Store) => missingFacts(s).length);
  const [facts, setFacts] = useState<Record<string, LocationFacts>>({});
  if (!need.length) return null;
  const asks = new Set(need.filter(s => seatsAsked(ws, s)).map(s => s.id));
  const contact = new Map(need.map(s => [s.id, contactAsked(ws, s)] as const)), more = [...contact.values()].some(x => x.length);
  const set = (id: string, k: keyof LocationFacts, v: string) => setFacts(f => ({ ...f, [id]: { ...f[id], [k]: v } }));
  const save = () => {
    const clean = Object.fromEntries(Object.entries(facts).map(([id, f]) => [id, cleanFacts(f)]).filter(([, f]) => Object.keys(f).length));
    if (!Object.keys(clean).length) return;
    const had = new Set(ws.apps.map(a => a.id)), next = setLocationFacts(ws, clean, daysFromNow(0)), added = next.apps.filter(a => !had.has(a.id));
    const at = added.length === 1 ? next.stores?.find(s => s.apps?.includes(added[0].id)) : undefined;
    editWs(w => setLocationFacts(w, clean, daysFromNow(0)));
    setFacts({});
    const saved = zh ? "已保存，相关申请已重新填写。" : "Saved. Their applications are filled again from it.";
    say(!added.length ? saved : at ? (zh ? `已保存。按座位数，${b(at.name)}的计划已加入：${b(added[0].name)}。` : `Saved. By the guests it holds, ${b(at.name)}'s plan now has: ${b(added[0].name)}.`)
      : zh ? `${saved}按座位数，${added.length} 家门店的计划已加入公共集会场所许可。` : `${saved} By the guests they hold, ${added.length} of them now have the city's place of assembly permit in their plans.`);
  };
  return (
    <section className="bulk rep">
      <header className="bulk-h"><h2>{zh ? `${need.length} 家新门店的信息` : `Details for ${need.length} new location${need.length === 1 ? "" : "s"}`}</h2></header>
      <p className="bulk-sub">{zh ? (asks.size || more ? `只需填写下面的空格，其余已按原门店的资料预填。${more ? "不确定的可留空。" : "不确定座位数可留空。"}` : "每家店只需填写地址、面积和开业日期，其余已按原门店的资料预填。") : (asks.size || more ? `Only the empty boxes. Everything else is prefilled from the store it copies. ${more ? "Leave any you don't know yet blank." : "Leave the guests blank if you don't know yet."}` : "Only each location's address, square footage and opening date. Everything else is prefilled from the store it copies.")}</p>
      <fieldset className="rep-form">
        <legend className="sr">{zh ? "门店信息" : "Location details"}</legend>
        {need.map(s => {
          const miss = missingFacts(s);
          return (
            <div key={s.id} className={"rep-row" + (asks.size ? " seats" : "") + (asks.size && !asks.has(s.id) && !s.seats ? " none" : "")}>
              <b>{b(s.name)}</b>
              {miss.includes("address") ? <input aria-label={zh ? "地址" : "Address"} placeholder={zh ? "街道地址" : "Street address"} value={facts[s.id]?.address ?? ""} onChange={e => set(s.id, "address", e.target.value)} /> : <span className="rep-have">{s.address}</span>}
              {miss.includes("sqft") ? <input aria-label={zh ? "面积（平方英尺）" : "Square feet"} placeholder={zh ? "面积（平方英尺）" : "Square feet"} inputMode="numeric" value={facts[s.id]?.sqft ?? ""} onChange={e => set(s.id, "sqft", e.target.value)} /> : <span className="rep-have">{s.replica?.sqft}</span>}
              {asks.has(s.id) ? <input aria-label={zh ? "室内座位数" : "Guests seated"} placeholder={zh ? "室内座位数" : "Guests seated"} inputMode="numeric" value={facts[s.id]?.seats ?? ""} onChange={e => set(s.id, "seats", digits(e.target.value))} />
                : asks.size > 0 && <span className={"rep-have" + (s.seats ? "" : " rep-gap")}>{s.seats ? (zh ? `${s.seats} 座` : `${s.seats} seats`) : ""}</span>}
              {miss.includes("opening") ? <input className="rep-open" aria-label={zh ? "开业日期" : "Opening date"} type="date" value={facts[s.id]?.opening ?? ""} onChange={e => set(s.id, "opening", e.target.value)} /> : <span className="rep-have rep-open">{s.plannedOpen}</span>}
              {!!contact.get(s.id)?.length && (
                <div className="rep-contact">
                  {contact.get(s.id)!.includes("phone") && <input aria-label={zh ? "门店电话" : "Store phone"} placeholder={zh ? "门店电话" : "Store phone"} inputMode="tel" autoComplete="off" value={facts[s.id]?.phone ?? ""} onChange={e => set(s.id, "phone", e.target.value)} />}
                  {contact.get(s.id)!.includes("hours") && <input aria-label={zh ? "营业时间" : "Opening hours"} placeholder={zh ? "营业时间，如 周一至周五 8 至 18 点" : "Hours, like Mon to Fri 8 to 6"} autoComplete="off" value={facts[s.id]?.hours ?? ""} onChange={e => set(s.id, "hours", e.target.value)} />}
                </div>
              )}
            </div>
          );
        })}
      </fieldset>
      <div className="m-btns"><Pill kind="ink" onClick={save}>{zh ? "保存" : "Save"}</Pill></div>
    </section>
  );
}
