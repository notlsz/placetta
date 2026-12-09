import { useMemo, useState } from "react";
import { B } from "./bi";
import { useApp } from "./ctx";
import { SetSheet } from "./SetUI";
import { I, Select } from "./ui";
import { daysFromNow, nDays } from "./time";
import { renewable, sheetCountries, sheetPassports, startRenewals, startTrademark, startVisa, visaChoices, visaForm, type VisaWhere } from "./start";
import { countryOf, visaCountryName, type Purpose } from "./visas";
import "./start.css";

/* Starting a visa, a trademark or a renewal from Home (src/start.ts): a pick, not a conversation. The sheet asks only
   what decides which document it is; the moment the person picks, the application exists on the agency's own form,
   filled from the business's records, and opens on the lines still to give. Odelia is not called and no chat opens. */

export type StartKind = "visa" | "tm" | "renew";

export function StartSheet({ kind, onClose }: { kind: StartKind; onClose: () => void }) {
  const { ws, lang, b, editWs, openApp, say, go } = useApp();
  const zh = lang === "zh";
  const today = daysFromNow(0);
  const done = (next: typeof ws, app: string, filled: number, open: number, documents: number) => {
    editWs(() => next);
    onClose();
    openApp(app, "form", true);
    say(zh ? `已填好 ${filled} 项，还有 ${open} 项${documents ? `和 ${documents} 份文件` : ""}需要您提供。` : `${filled} lines filled. ${open} left for you${documents ? `, and ${documents} document${documents === 1 ? "" : "s"}` : ""}.`);
  };

  /* ---------------- a visa: where, where the person is now, which route ---------------- */
  const home = useMemo(() => { const f = ws.facts.find(x => /storefront|address|location/i.test(x.label.en))?.value.en ?? (ws.stores ?? [])[0]?.address ?? ""; return countryOf(f) ?? "US"; }, [ws]);
  const [country, setCountry] = useState(home);
  const [where, setWhere] = useState<VisaWhere>("abroad");
  const [who, setWho] = useState("");
  // to work there, or a short trip (meetings, a trade show, tourism): the same sheet, the routes for that purpose
  const [purpose, setPurpose] = useState<Purpose>("work");
  // the passport decides which routes fit: a visa-free stay for Chinese citizens isn't offered to everyone else
  const [from, setFrom] = useState("");
  const routes = useMemo(() => (kind === "visa" ? visaChoices(country, today, from || undefined, purpose) : []), [kind, country, today, purpose, from]);
  const countries = useMemo(() => sheetCountries(home, purpose).map(c => ({ c, name: visaCountryName(c) })), [home, purpose]);
  const passports = useMemo(() => sheetPassports().map(c => ({ c, name: c ? visaCountryName(c) : B("Any passport", "任意护照") })), []);

  /* ---------------- a trademark: the mark and what it's on ---------------- */
  const [mark, setMark] = useState(ws.business.en);
  const [tmKind, setTmKind] = useState<"words" | "logo">("words");
  const [goods, setGoods] = useState(ws.facts.find(f => /what you sell|products|activity/i.test(f.label.en))?.value[lang] ?? "");

  /* ---------------- renewals: what's due, all picked ---------------- */
  const due = useMemo(() => (kind === "renew" ? renewable(ws, today) : []), [kind, ws, today]);
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const sel = picked ?? new Set(due.map(x => x.id));

  if (kind === "visa") {
    return (
      <SetSheet title={zh ? "办签证" : "Get a visa"} onClose={onClose} className="st-body"
        sub={zh ? "选择类型，申请表立即建好，已知信息自动填入。" : "Pick the type. The application is there at once, filled with what's on record."}>
        <div className="st-seg" role="group" aria-label={zh ? "签证用途" : "What the visa is for"}>
          {(["work", "visit"] as Purpose[]).map(p => (
            <button key={p} type="button" aria-pressed={purpose === p} onClick={() => { setPurpose(p); if (!sheetCountries(home, p).includes(country)) setCountry(home); }}>{p === "work" ? (zh ? "工作" : "Work") : zh ? "出行" : "Travel"}</button>
          ))}
        </div>
        <div className="st-row">
          <label className="st-field">{purpose === "visit" ? (zh ? "前往的国家" : "Country of travel") : zh ? "工作所在国家" : "Country of work"}
            <Select value={country} onChange={e => setCountry(e.target.value)}>{countries.map(x => <option key={x.c} value={x.c}>{b(x.name).replace(/^the /, "")}</option>)}</Select>
          </label>
          <label className="st-field">{zh ? "此人的护照" : "Their passport"}
            <Select value={from} onChange={e => setFrom(e.target.value)}>{passports.map(x => <option key={x.c || "any"} value={x.c}>{b(x.name).replace(/^the /, "")}</option>)}</Select>
          </label>
        </div>
        <div className="st-row">
          <label className="st-field">{zh ? "此人姓名（可稍后填）" : "Their name (optional)"}
            <input type="text" value={who} onChange={e => setWho(e.target.value.slice(0, 80))} placeholder={zh ? "与护照一致" : "As in the passport"} autoComplete="off" />
          </label>
        </div>
        {country === "US" && purpose === "work" && (
          <div className="st-seg" role="group" aria-label={zh ? "此人目前所在地" : "Where the person is now"}>
            <button type="button" aria-pressed={where === "abroad"} onClick={() => setWhere("abroad")}>{zh ? "目前在美国境外" : "Outside the US"}</button>
            <button type="button" aria-pressed={where === "inside"} onClick={() => setWhere("inside")}>{zh ? "目前在美国境内" : "In the US now"}</button>
          </div>
        )}
        {routes.length === 0 ? (
          <p className="st-none">{purpose === "visit"
            ? (zh ? `资料库中暂无${b(visaCountryName(country))}当前已核实的出行签证途径。` : `No travel route for ${b(visaCountryName(country))} is verified in the library today.`)
            : zh ? `资料库中暂无${b(visaCountryName(country))}当前已核实的工作签证途径。` : `No work route for ${b(visaCountryName(country))} is verified in the library today.`}
            {" "}<button type="button" className="st-link" onClick={() => { onClose(); go("odelia"); }}>{zh ? "让 Odelia 现在去官方页面查" : "Have Odelia read the government's page now"}</button></p>
        ) : (
          <ul className="st-list">
            {routes.map(x => {
              const form = visaForm(x.route.id);
              return (
                <li key={x.route.id}>
                  <button type="button" onClick={() => { const r = startVisa(ws, { country, route: x.route.id, where, today, who, purpose, from: from || undefined }); if (r) done(r.ws, r.app, r.filled, r.open, r.documents); }}>
                    <span className="st-main"><b>{x.route.short}</b><span>{b(x.route.who)}</span></span>
                    <span className="st-meta">{form ? form.form.replace(/\s*\(.*$/, "") : b(B("Official application", "官方申请"))}<I.chev /></span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </SetSheet>
    );
  }

  if (kind === "tm") {
    const ok = mark.trim().length > 0;
    return (
      <SetSheet title={zh ? "注册商标" : "Register a trademark"} onClose={onClose} className="st-body"
        sub={zh ? "填写商标和使用范围，申请表立即建好，所有人信息自动填入。" : "Say the mark and what it's on. The application is there at once, with the owner's lines filled."}>
        <form className="st-form" onSubmit={e => { e.preventDefault(); const r = startTrademark(ws, { mark, kind: tmKind, goods }); if (r) done(r.ws, r.app, r.filled, r.open, r.documents); }}>
          <label className="st-field">{zh ? "商标" : "The mark"}
            <input type="text" value={mark} onChange={e => setMark(e.target.value.slice(0, 120))} autoFocus autoComplete="off" />
          </label>
          <div className="st-seg" role="group" aria-label={zh ? "商标类型" : "Mark type"}>
            <button type="button" aria-pressed={tmKind === "words"} onClick={() => setTmKind("words")}>{zh ? "仅文字" : "The words alone"}</button>
            <button type="button" aria-pressed={tmKind === "logo"} onClick={() => setTmKind("logo")}>{zh ? "图形标志" : "A logo"}</button>
          </div>
          <label className="st-field">{zh ? "用于哪些商品或服务" : "Goods or services it's used on"}
            <input type="text" value={goods} onChange={e => setGoods(e.target.value.slice(0, 300))} autoComplete="off" />
          </label>
          <button type="submit" className="pill ink st-go" disabled={!ok}>{zh ? "建立申请" : "Start the application"}</button>
        </form>
      </SetSheet>
    );
  }

  // renew
  const go1 = () => {
    const r = startRenewals(ws, [...sel], today);
    if (!r.apps.length) return;
    editWs(() => r.ws); onClose();
    if (r.apps.length === 1) openApp(r.apps[0], "form", true); else go("permits");
    say(zh ? `已准备 ${r.apps.length} 项续期，沿用上次的答案。请核对后批准。` : `${r.apps.length} renewal${r.apps.length === 1 ? "" : "s"} prepared with last time's answers. Check and approve.`);
  };
  return (
    <SetSheet title={zh ? "续期" : "Renew"} onClose={onClose} className="st-body"
      sub={zh ? "未来 90 天内到期的执照。续期申请沿用上次的答案，您只需核对变化。" : "Licenses due in the next 90 days. Each renewal starts with last time's answers, so you only check what changed."}>
      {due.length === 0 ? <p className="st-none">{zh ? "未来 90 天内没有需要续期的执照。" : "No license renews in the next 90 days."}</p> : (
        <>
          <ul className="st-list st-checks">
            {due.map(x => (
              <li key={x.id}>
                <label>
                  <input type="checkbox" checked={sel.has(x.id)} onChange={e => { const n = new Set(sel); if (e.target.checked) n.add(x.id); else n.delete(x.id); setPicked(n); }} />
                  <span className="st-main"><b>{b(x.name)}</b><span>{[x.holder && b(x.holder), x.agency && b(x.agency)].filter(Boolean).join(zh ? "，" : ", ")}</span></span>
                  <span className="st-meta">{x.days < 0 ? (zh ? `已过期 ${-x.days} 天` : `${nDays(-x.days)} late`) : x.days === 0 ? (zh ? "今天" : "today") : x.days === 1 ? (zh ? "明天" : "tomorrow") : (zh ? `${x.days} 天后` : `in ${x.days} days`)}</span>
                </label>
              </li>
            ))}
          </ul>
          <button type="button" className="pill ink st-go" disabled={sel.size === 0} onClick={go1}>{zh ? `准备 ${sel.size} 项续期` : `Prepare ${sel.size} renewal${sel.size === 1 ? "" : "s"}`}</button>
        </>
      )}
    </SetSheet>
  );
}
