// Shared by hands.test.ts and gym.test.ts: the approved values, the pages' controls, a one-filing store, and the
// stand-in model, which uses only what the page state shows it. Not a test itself.
import type { Model, StepInput, ToolCall } from "../src/model.ts";
import type { Store } from "../src/store.ts";
import type { Filing, LogEntry, Skill } from "../src/types.ts";

export const b = (s: string) => ({ en: s, zh: s });
export const V: Record<string, string> = {
  "Legal name": "Acme Noodles LLC", "Owner name": "Li Wei", "Country of origin": "Vietnam", "State of formation": "California",
  "Formation date": "03/15/2024", "Sells alcohol": "Yes", "Business phone": "(415) 555-0132", "Business activity": "Noodle restaurant",
};
export const COUNTRIES = "AF AL DZ AD AO AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CR HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN YE ZM ZW".split(" ")
  .map((c) => new Intl.DisplayNames(["en"], { type: "region" }).of(c)!);
export const STATES = ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Nevada", "Texas"];

export const form = (inner: string, send = `<button type="submit">Continue</button>`) => `<form method="post" action="/send" enctype="application/x-www-form-urlencoded">${inner}${send}</form>`;
/** A drawn dropdown: a button, its list (put where `at` says), a hidden field that is what gets sent. */
export const drawn = (label: string, name: string, opts: string[], o: { role?: string; delay?: number; search?: boolean; body?: boolean } = {}) => `
  <div id="w-${name}"><span id="l-${name}">${label}</span><${o.role ? "div" : "button type=button"} id="b-${name}" ${o.role ? `role="${o.role}" tabindex="0"` : ""} aria-haspopup="listbox" aria-expanded="false" aria-labelledby="l-${name}" style="border:1px solid;min-width:200px;min-height:20px">Choose</${o.role ? "div" : "button"}>
  <input type="hidden" name="${name}"></div>
  <script>(()=>{const b=document.getElementById("b-${name}"),h=document.querySelector("[name=${name}]"),opts=${JSON.stringify(opts)};let box=null;
  b.addEventListener("click",()=>{ if(box){box.remove();box=null;b.setAttribute("aria-expanded","false");return;} setTimeout(()=>{box=document.createElement("div");
    ${o.search ? `const s=document.createElement("input");s.type="text";s.placeholder="Search";box.append(s);` : ""}
    const ul=document.createElement("div");ul.setAttribute("role","listbox");box.append(ul);
    const draw=(q)=>{ul.replaceChildren(...opts.filter(x=>x.toLowerCase().includes(q)).slice(0,${o.search ? 8 : 999}).map(x=>{const d=document.createElement("div");d.setAttribute("role","option");d.textContent=x;d.onclick=()=>{h.value=x;b.textContent=x;box.remove();box=null;b.setAttribute("aria-expanded","false");};return d;}))};draw("");
    ${o.search ? `s.oninput=()=>draw(s.value.toLowerCase());` : ""}
    ${o.body ? "document.body" : `document.getElementById("w-${name}")`}.append(box);b.setAttribute("aria-expanded","true");},${o.delay ?? 0});});})()</script>`;
export const mark = (label: string, name: string, role: string) => `<div id="m-${name}" role="${role}" aria-checked="false" aria-label="${label}" tabindex="0" style="display:inline-block;width:18px;height:18px;border:1px solid"></div><span>${label}</span><input type="hidden" name="${name}">
  <script>(()=>{const m=document.getElementById("m-${name}");m.onclick=()=>{const on=${role === "radio"}||m.getAttribute("aria-checked")!=="true";document.querySelectorAll('[role=radio]').forEach(r=>r!==m&&r.setAttribute("aria-checked","false"));m.setAttribute("aria-checked",String(on));document.querySelector("[name=${name}]").value=on?"on":"";}})()</script>`;
export const calendar = `<p><label for="fd">Formation date</label><input id="fd" name="formed" readonly placeholder="MM/DD/YYYY"></p><div id="cal" hidden><button type="button" id="pv" aria-label="Previous month">‹</button><span id="hd"></span><button type="button" id="nx" aria-label="Next month">›</button><table role="grid" id="gr"></table></div>
  <script>(()=>{const M=["January","February","March","April","May","June","July","August","September","October","November","December"];let y=2026,m=11;const $=i=>document.getElementById(i);
  const draw=()=>{$("hd").textContent=M[m]+" "+y;const n=new Date(y,m+1,0).getDate(),f=new Date(y,m,1).getDay();let h="<tr>";for(let i=0;i<f;i++)h+="<td></td>";for(let d=1;d<=n;d++){h+='<td role="gridcell" data-d="'+d+'">'+d+"</td>";if((d+f)%7===0)h+="</tr><tr>";}$("gr").innerHTML=h+"</tr>";$("gr").querySelectorAll("[data-d]").forEach(t=>t.onclick=()=>{$("fd").value=String(m+1).padStart(2,"0")+"/"+t.dataset.d.padStart(2,"0")+"/"+y;$("cal").hidden=true;});};
  $("fd").onclick=()=>{$("cal").hidden=false;draw();};$("pv").onclick=()=>{if(--m<0){m=11;y--;}draw();};$("nx").onclick=()=>{if(++m>11){m=0;y++;}draw();};})()</script>`;
export const shadow = (tag: string, inner: string) => `<${tag}></${tag}><script>customElements.define("${tag}",class extends HTMLElement{connectedCallback(){const r=this.attachShadow({mode:"open"});r.innerHTML=${JSON.stringify(inner)};}})</script>`;

export class One implements Store {
  f: Filing; constructor(f: Filing) { this.f = f; }
  async claim() { return null; }
  async reload() { return { ...this.f }; }
  async step(_f: Filing, e: LogEntry | null, patch: Record<string, unknown> = {}) {
    if (e) this.f.agent_log = [...this.f.agent_log, e];
    for (const [k, v] of Object.entries(patch)) (this.f as unknown as Record<string, unknown>)[k] = v;
    return { ...this.f };
  }
  async login() { return null; }
  async skill(): Promise<Skill | null> { return null; }
  async saveSkill(_s: Skill) {}
  async skillFailed() { return { disabled: false }; }
  async selfFiled() { return 99; }
  async download() { return new TextEncoder().encode("%PDF-1.4 test"); }
  async saveDoc(_f: Filing, name: string) { return `w/receipts/${name}`; }
  async saveProof(_f: Filing, name: string) { return `w/proof/${name}`; }
  async teamTask() {}
  async notify() {}
  async takeHeld() { return false; }
}

/** The stand-in: reads only the page state, does the next unfinished thing, then presses on. vals: what this business
 *  approved; also: other words a form may ask for one of them in, with the label it was approved under. */
export class Eyes implements Model {
  calls = 0; tried = new Map<string, number>();
  readonly vals: Record<string, string>; readonly also: Record<string, string>;
  constructor(vals: Record<string, string> = V, also: Record<string, string> = {}) { this.vals = vals; this.also = also; }
  async next(i: StepInput): Promise<ToolCall> {
    this.calls++;
    const s = i.state, low0 = (x: string) => x.toLowerCase().replace(/[:*]|\((required|optional)\)/g, "").trim(), V = this.vals;
    const low = (x: string) => { const y = low0(x), at = Object.keys(this.also).find((k) => y === k || y === `${k} yes` || y === `${k} no`); return at ? y.replace(at, this.also[at].toLowerCase()) : y; };
    const m = /Confirmation number: (\S+)/.exec(s.text);
    if (m) return { name: "done", input: { confirmation_number: m[1], summary: "Filed" } };
    const go = (sel: string, n = 2) => { const k = `${s.url} ${sel}`; const t = (this.tried.get(k) ?? 0) + 1; this.tried.set(k, t); return t <= n; };
    for (const c of s.controls) {
      const said = low(`${c.label}`);
      const q = low(c.group ?? "");
      // one part of a date: its month, day or year, as the box takes it
      const part = !!q && !/^(checkbox|radio)$/.test(c.type) && /^(month|day|year)$/.test(said) ? Object.entries(V).find(([l]) => q === low(l)) : undefined;
      if (part) {
        const [mm, dd, yy] = part[1].split("/"), opt = said === "month" ? (c.options ?? []).find((o) => o.toLowerCase() === new Date(2026, Number(mm) - 1, 1).toLocaleString("en-US", { month: "long" }).toLowerCase()) : undefined;
        const v = opt ?? (said === "month" ? mm : said === "day" ? dd : yy), has = c.value.trim();
        if ((has && (Number(has) === Number(said === "month" ? mm : said === "day" ? dd : yy) || has.toLowerCase() === v.toLowerCase())) || !go(c.selector)) continue;
        return c.type === "select" ? { name: "select", input: { selector: c.selector, option: v } } : { name: "fill", input: { selector: c.selector, value: v } };
      }
      const f = Object.entries(V).find(([l, v]) => said === low(l) || said === low(`${l}: ${v}`) || (!!q && q === low(l) && said === low(v)));
      if (!f) continue;
      const [, v] = f;
      if (c.type === "checkbox" || c.type === "radio") { if (!c.checked && said.endsWith(low(v)) && go(c.selector)) return { name: "check", input: { selector: c.selector, on: true } }; continue; }
      if (low(c.shown ?? c.value) === low(v) || (c.type === "date" && c.value) || !go(c.selector)) continue;
      return c.type === "select" ? { name: "select", input: { selector: c.selector, option: v } } : { name: "fill", input: { selector: c.selector, value: v } };
    }
    const next = [...s.buttons.map((x) => ({ ...x })), ...s.links].find((x) => /submit|continue|^next\b|start application/i.test(x.text) && go(x.selector, 3));
    if (next) return { name: "click", input: { selector: next.selector } };
    if (go("wait", 4)) return { name: "wait", input: { ms: 1500 } };
    return { name: "need_person", input: { question: "I can't find what to do on this page.", question_zh: "找不到下一步。" } };
  }
}

