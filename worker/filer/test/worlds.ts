// The gym's second room (worlds.test.ts): the filings Placetta sells, each on the kinds of site agencies really run. A
// number draws one: which filing, which platform, how it is split into pages, what's marked how, what opens late.
//
//   filings     FDA food facility renewal, an EIN, a city business license, a restaurant's health permit, a travel visa,
//               a trademark: the questions in the agency's own kind of words, not the words the business approved them in
//   platforms   ASP.NET that redraws the form after an answer (state portals), Salesforce's web components (city licenses),
//               Angular Material with its lists in an overlay (permit suites), Element UI and Ant Design with options that
//               have no role (portals built in Asia), PrimeFaces (Latin America, Africa), the US design system's combo box
//               and three-box date (federal), one question a page (gov.uk and those that copied it), and a form in a frame
//               in a frame (Accela)
//
// Drawn here by hand from how each platform's published components behave; no agency's page is copied and none is reached.
// The stand-in model knows which approved line each question means, as the real one reads it; what is tested is her eyes and
// hands: finding it, choosing it, and it arriving exactly.
import { esc, rand, type Form, type Rand } from "./gymkit.ts";
import { COUNTRIES, STATES } from "./handskit.ts";

type Kind = "text" | "long" | "date" | "date3" | "pick" | "yesno" | "phone" | "email" | "money" | "agree";
/** ask: the agency's words; of: the approved line it means (null: nobody approved an answer, and it isn't required). */
type Ask = { ask: string; of: string | null; kind: Kind; opts?: string[]; say?: string; when?: [ask: string, is: string] };
export type Filed = { id: string; title: string; approved: Record<string, string>; pages: { head: string; asks: Ask[] }[] };

const LEGAL = ["Lotus Pantry LLC", "Blue Heron Foods Inc.", "Saffron & Salt Co.", "Café Niño LLC", "Golden Hour Trading Corp."], PEOPLE = ["Mei Chen", "Ana Luísa Ferreira", "Tomás O'Neill", "Yuki Tanaka", "Oluwaseun Ade"];

/** The six filings, with answers drawn for this seed. */
export function filingOf(r: Rand): Filed {
  const two = (n: number) => String(n).padStart(2, "0"), day = (from: number, span: number) => `${two(1 + Math.floor(r.n() * 12))}/${two(1 + Math.floor(r.n() * 28))}/${from + Math.floor(r.n() * span)}`;
  const legal = r.pick(LEGAL), who = r.pick(PEOPLE), phone = `(${r.pick(["415", "212", "626", "718"])}) 555-0${100 + Math.floor(r.n() * 99)}`, email = `office@${legal.toLowerCase().normalize("NFKD").replace(/[^a-z]/g, "").slice(0, 12)}.com`;
  const street = `${10 + Math.floor(r.n() * 9000)} ${r.pick(["Harbor Road", "Mott Street", "Castro Street", "Geary Blvd"])}`, city = r.pick(["Oakland", "San Jose", "Brooklyn", "Houston"]), state = r.pick(STATES), zip = String(10001 + Math.floor(r.n() * 89000)), yn = () => r.pick(["Yes", "No"]);
  const co = [{ ask: "Name of facility or establishment", of: "Legal name", kind: "text" }, { ask: "Trade names, if any", of: "Trade name", kind: "text" }] as Ask[];
  const where = [{ ask: "Street address, line 1", of: "Street address", kind: "text" }, { ask: "Suite or unit (optional)", of: null, kind: "text" }, { ask: "City or town", of: "City", kind: "text" }, { ask: "State or province", of: "State", kind: "pick", opts: STATES }, { ask: "Postal code", of: "ZIP code", kind: "text" }] as Ask[];
  const reach = [{ ask: "Contact person's full name", of: "Contact name", kind: "text" }, { ask: "Daytime telephone", of: "Business phone", kind: "phone" }, { ask: "E-mail address for notices", of: "Business email", kind: "email" }] as Ask[];
  const base = { "Legal name": legal, "Trade name": `${legal.split(" ")[0]} Kitchen`, "Street address": street, "City": city, "State": state, "ZIP code": zip, "Contact name": who, "Business phone": phone, "Business email": email };
  const kinds: (() => Filed)[] = [
    () => { const act = ["Manufacturer or processor", "Packer or repacker", "Warehouse or holding facility", "Importer"], cat = ["Bakery products", "Beverage bases", "Cheese and dairy products", "Spices and seasonings", "Soft drinks and waters"], abroad = r.pick(["Domestic", "Foreign"]);
      return { id: "fda-ffr", title: "Food facility registration renewal", approved: { ...base, "Facility location": abroad, "Facility activity": r.pick(act), "Main food category": r.pick(cat), "Seasonal facility": yn(), "Renewal date (mm/dd/yyyy)": day(2026, 1) },
        pages: [{ head: "Facility", asks: [...co, { ask: "Is the facility domestic or foreign?", of: "Facility location", kind: "pick", opts: ["Domestic", "Foreign"] }] }, { head: "Location", asks: where }, { head: "Contact", asks: reach },
          { head: "Activities and products", asks: [{ ask: "Primary activity conducted at the facility", of: "Facility activity", kind: "pick", opts: act }, { ask: "General product category", of: "Main food category", kind: "pick", opts: cat }, { ask: "Does the facility operate seasonally?", of: "Seasonal facility", kind: "yesno" }] }] }; },
    () => { const ent = ["Limited liability company", "Corporation", "Partnership", "Sole proprietor", "Trust"], why = ["Started a new business", "Hired employees", "Banking purposes", "Changed type of organization"], members = String(1 + Math.floor(r.n() * 5));
      return { id: "ein", title: "Employer identification number", approved: { ...base, "Entity type": "Limited liability company", "Reason for applying": r.pick(why), "Members": members, "Start date (mm/dd/yyyy)": day(2025, 2), "Has employees": yn() },
        pages: [{ head: "Legal structure", asks: [{ ask: "Type of legal structure", of: "Entity type", kind: "pick", opts: ent }, { ask: "How many members does the LLC have?", of: "Members", kind: "text" }, { ask: "Why is an EIN requested?", of: "Reason for applying", kind: "pick", opts: why }] },
          { head: "The entity", asks: [co[0], { ask: "Trade name or DBA (optional)", of: "Trade name", kind: "text" }, ...where] }, { head: "Details", asks: [{ ask: "Date the business started or was acquired", of: "Start date (mm/dd/yyyy)", kind: "date3" }, { ask: "Do you have, or expect to have, employees?", of: "Has employees", kind: "yesno" }, reach[1]] }] }; },
    () => { const own = ["LLC", "Corporation", "Sole proprietorship", "Partnership", "Nonprofit"], act = ["Restaurant", "Retail store", "Professional office", "Warehouse", "Personal services"], home = yn();
      return { id: "city-license", title: "Business license application", approved: { ...base, "Ownership type": "LLC", "Business activity": r.pick(act), "Opening date (mm/dd/yyyy)": day(2027, 1), "Number of employees": String(1 + Math.floor(r.n() * 60)), "Estimated yearly sales": `$${(50 + Math.floor(r.n() * 900)).toLocaleString("en-US")},000`, "Home based": home, "Sells alcohol": yn() },
        pages: [{ head: "Business", asks: [...co, { ask: "Form of ownership", of: "Ownership type", kind: "pick", opts: own }, { ask: "Nature of business", of: "Business activity", kind: "pick", opts: act }] }, { head: "Premises", asks: [...where, { ask: "Is this a home-based business?", of: "Home based", kind: "yesno" }] },
          { head: "Operations", asks: [{ ask: "Proposed opening date", of: "Opening date (mm/dd/yyyy)", kind: "date" }, { ask: "Total employees, including owners", of: "Number of employees", kind: "text" }, { ask: "Projected annual gross receipts", of: "Estimated yearly sales", kind: "money" }, { ask: "Will alcoholic beverages be sold or served?", of: "Sells alcohol", kind: "yesno" }, ...reach] }] }; },
    () => { const kind = ["Restaurant", "Market", "Bakery", "Mobile food facility", "Commissary"], water = ["Municipal water", "Private well"];
      return { id: "health-permit", title: "Health permit to operate", approved: { ...base, "Facility type": r.pick(kind), "Seats": String(8 + Math.floor(r.n() * 120)), "Square feet": String(600 + Math.floor(r.n() * 4000)), "Water source": r.pick(water), "Outdoor dining": yn(), "Food safety manager": r.pick(PEOPLE), "Opening date (mm/dd/yyyy)": day(2027, 1) },
        pages: [{ head: "Food facility", asks: [{ ask: "Facility name (doing business as)", of: "Trade name", kind: "text" }, { ask: "Type of food facility", of: "Facility type", kind: "pick", opts: kind }, ...where] },
          { head: "Site", asks: [{ ask: "Seating capacity, indoors and out", of: "Seats", kind: "text" }, { ask: "Total square footage", of: "Square feet", kind: "text" }, { ask: "Water supply", of: "Water source", kind: "pick", opts: water }, { ask: "Will there be outdoor dining?", of: "Outdoor dining", kind: "yesno" }] },
          { head: "People", asks: [{ ask: "Certified food protection manager on duty", of: "Food safety manager", kind: "text" }, { ask: "Expected first day of operation", of: "Opening date (mm/dd/yyyy)", kind: "date3" }, ...reach] }] }; },
    () => { const why = ["Tourism", "Business meetings", "Visiting family", "Conference"], port = ["Noi Bai International Airport", "Tan Son Nhat International Airport", "Da Nang International Airport", "Cam Ranh International Airport"], nat = r.pick(COUNTRIES), [first, ...rest] = who.split(" ");
      return { id: "e-visa", title: "Electronic visa application", approved: { "Given names": first, "Surname": rest.join(" "), "Nationality": nat, "Date of birth (mm/dd/yyyy)": day(1965, 35), "Purpose of visit": r.pick(why), "Entry date (mm/dd/yyyy)": day(2027, 1), "Arrival airport": r.pick(port), "Address in the country": `${10 + Math.floor(r.n() * 90)} Trang Tien, Hoan Kiem, Hanoi`, "Been there before": yn(), "Business email": email },
        pages: [{ head: "Personal information", asks: [{ ask: "Surname (as in passport)", of: "Surname", kind: "text" }, { ask: "Middle and given name", of: "Given names", kind: "text" }, { ask: "Current nationality", of: "Nationality", kind: "pick", opts: COUNTRIES }, { ask: "Birthday", of: "Date of birth (mm/dd/yyyy)", kind: "date3" }, { ask: "Email to receive the result", of: "Business email", kind: "email" }] },
          { head: "The trip", asks: [{ ask: "Purpose of entry", of: "Purpose of visit", kind: "pick", opts: why }, { ask: "Intended date of entry", of: "Entry date (mm/dd/yyyy)", kind: "date" }, { ask: "Allowed to enter through checkpoint", of: "Arrival airport", kind: "pick", opts: port }, { ask: "Intended temporary residential address", of: "Address in the country", kind: "long" }, { ask: "Have you visited in the last year?", of: "Been there before", kind: "yesno" }] }] }; },
    () => { const cls = ["Class 25: Clothing", "Class 30: Coffee, tea and baked goods", "Class 43: Restaurant services", "Class 35: Retail services"], basis = ["Use in commerce", "Intent to use"], mark = r.pick(["LOTUS PANTRY", "BLUE HERON", "KINFOLK & CO.", "NIÑO"]);
      return { id: "trademark", title: "Trademark application", approved: { ...base, "Mark": mark, "Class": r.pick(cls), "Goods and services": r.pick(["Restaurant and tea house services", "Loose leaf tea; tea bags; baked goods", "T-shirts, caps and aprons"]), "Filing basis": r.pick(basis), "First use date (mm/dd/yyyy)": day(2020, 6), "Standard characters": yn() },
        pages: [{ head: "Owner of the mark", asks: [{ ask: "Owner's legal name", of: "Legal name", kind: "text" }, ...where, reach[2]] },
          { head: "The mark", asks: [{ ask: "Enter the mark", of: "Mark", kind: "text" }, { ask: "Claim standard characters?", of: "Standard characters", kind: "yesno" }, { ask: "International class", of: "Class", kind: "pick", opts: cls }, { ask: "Identification of goods or services", of: "Goods and services", kind: "long" }, { ask: "Basis for filing", of: "Filing basis", kind: "pick", opts: basis }, { ask: "Date of first use anywhere", of: "First use date (mm/dd/yyyy)", kind: "date" }] }] }; },
  ];
  return r.pick(kinds)();
}

// ------------------------------------------------------------------ the platforms

type Box = { html: string; sent: Record<string, string> };
type Skin = { name: string; one?: boolean; box(a: Ask, name: string, v: string | null, r: Rand, k: number): Box; page(head: string, title: string, boxes: string[], n: number, of: number, r: Rand): { body: string; frames?: Record<string, string> } };
const MON = "January February March April May June July August September October November December".split(" ");
const req = (a: Ask) => a.of !== null;
const only = (name: string, v: string | null): Record<string, string> => ({ [name]: v ?? "" });
/** A list drawn at the end of the page, as overlays are; how: what one line of it looks like. */
const overlay = (id: string, opts: string[], how: (o: string, i: number) => string, o: { wrap?: string; delay?: number; close?: string } = {}) => `<script>(()=>{const at=document.getElementById(${JSON.stringify(id)}),val=document.getElementById(${JSON.stringify(id + "_v")}),show=document.getElementById(${JSON.stringify(id + "_t")})||at;let open=null;
const shut=()=>{open&&open.remove();open=null;at.setAttribute("aria-expanded","false")};
at.addEventListener("click",(e)=>{e.preventDefault();if(open){shut();return;}setTimeout(()=>{open=document.createElement("div");open.className=${JSON.stringify(o.wrap ?? "")};open.style.cssText="position:absolute;z-index:1000;background:#fff;border:1px solid #888;max-height:260px;overflow:auto;width:340px";
const b=at.getBoundingClientRect();open.style.left=(b.left+scrollX)+"px";open.style.top=(b.bottom+scrollY)+"px";open.innerHTML=${JSON.stringify(opts.map(how).join(""))};document.body.append(open);at.setAttribute("aria-expanded","true");
open.addEventListener("click",(ev)=>{const li=ev.target.closest("[data-v]");if(!li)return;val.value=li.dataset.v;if("value" in show&&show.tagName==="INPUT")show.value=li.dataset.v;else show.textContent=li.dataset.v;val.dispatchEvent(new Event("change",{bubbles:true}));shut();});},${o.delay ?? 0})});
document.addEventListener("mousedown",(e)=>{if(open&&!open.contains(e.target)&&!at.contains(e.target))shut()})})()</script>`;
const date3 = (a: Ask, name: string, v: string | null, wrap: (label: string, id: string, input: string) => string): Box => {
  const [m, d, y] = v ? v.split("/") : ["", "", ""];
  return { html: `<fieldset><legend>${a.ask}</legend>${wrap("Month", `${name}m`, `<select id="${name}m" name="${name}_month"><option value="">- Select -</option>${MON.map((x, i) => `<option value="${String(i + 1).padStart(2, "0")}">${x}</option>`).join("")}</select>`)}${wrap("Day", `${name}d`, `<input id="${name}d" name="${name}_day" inputmode="numeric" maxlength="2">`)}${wrap("Year", `${name}y`, `<input id="${name}y" name="${name}_year" inputmode="numeric" maxlength="4">`)}</fieldset>`,
    sent: { [`${name}_month`]: m, [`${name}_day`]: d, [`${name}_year`]: y } };
};
const plainRadios = (a: Ask, name: string, v: string | null, item: (input: string, id: string, text: string) => string, vals = ["Yes", "No"]): Box => ({ html: `<fieldset><legend>${a.ask}</legend>${vals.map((x, i) => item(`<input type="radio" id="${name}_${i}" name="${name}" value="${esc(x)}">`, `${name}_${i}`, x)).join("")}</fieldset>`, sent: v ? { [name]: v } : {} });
const options = (o: string[] = [], first = "-- Select --") => `<option value="">${first}</option>${o.map((x) => `<option>${esc(x)}</option>`).join("")}`;
const area = (a: Ask) => a.kind === "long";

export const SKINS: Skin[] = [
  { name: "ASP.NET, redrawn after an answer",
    box(a, name, v, r) {
      const id = `ctl00_MainContent_${name}`, n = `ctl00$MainContent$${name}`, lab = `<td class="lbl"><span id="${id}_lbl">${a.ask}${req(a) ? ` <span style="color:red">*</span>` : ""}</span></td>`;
      if (a.kind === "date3") return date3(a, n, v, (l, i, x) => `<label for="${i}">${l}</label>${x}`);
      if (a.kind === "yesno") return { html: `<tr>${lab}<td><table id="${id}"><tr>${["Yes", "No"].map((x, i) => `<td><input id="${id}_${i}" type="radio" name="${n}" value="${x[0]}"><label for="${id}_${i}">${x}</label></td>`).join("")}</tr></table></td></tr>`, sent: { [n]: v ? v[0] : "" } };
      const ctl = a.kind === "pick" ? `<select name="${n}" id="${id}" onchange="postBack()">${options(a.opts)}</select>` : area(a) ? `<textarea name="${n}" id="${id}" rows="3"></textarea>` : `<input name="${n}" type="text" id="${id}"${/ZIP/.test(a.ask) || r.chance(0.15) ? ` onchange="postBack()"` : ""}>`;
      return { html: `<tr>${lab}<td>${ctl}</td></tr>`, sent: only(n, v) };
    },
    page: (head, title, boxes, n, of, r) => ({ body: `<form method="post" action="/next/${n}" id="aspnetForm"><input type="hidden" id="__VIEWSTATE" value="x"><h2>${title}</h2><div class="steps">Step ${n} of ${of}</div><div id="up"><h3>${head}</h3><table>${boxes.join("")}</table><input type="submit" name="btn" value="Next &gt;" onclick="this.name=''"></div></form>
<script>function postBack(){const u=document.getElementById("up"),v={};u.querySelectorAll("input,select,textarea").forEach(e=>{if(e.type==="radio"){if(e.checked)v[e.name]=e.value}else if(e.type!=="submit")v[e.name]=e.value});document.body.style.cursor="wait";
fetch("/redraw/${r.pick([180, 420, 900])}",{method:"POST"}).then(()=>{u.innerHTML=u.innerHTML.replace(/<!--.*?-->/g,"");u.querySelectorAll("input,select,textarea").forEach(e=>{if(e.type==="radio")e.checked=v[e.name]===e.value;else if(e.type!=="submit"&&e.name in v)e.value=v[e.name]});document.body.style.cursor=""})}</script>` }) },
  { name: "Salesforce components",
    box(a, name, v, r) {
      const id = `input-${r.pick(["17", "204", "88"])}${name}`, star = req(a) ? `<abbr title="required">*</abbr>` : "";
      if (a.kind === "yesno") return { html: `<c-radio><fieldset><legend>${star}${a.ask}</legend>${["Yes", "No"].map((x) => `<span class="slds-radio"><input type="radio" id="${id}${x}" name="${name}" value="${x}"><label for="${id}${x}"><span class="slds-radio_faux"></span><span>${x}</span></label></span>`).join("")}</fieldset></c-radio>`, sent: v ? { [name]: v } : {} };
      if (a.kind === "date3") return date3(a, name, v, (l, i, x) => `<label for="${i}">${l}</label>${x}`);
      if (a.kind === "pick") return { html: `<div class="slds-form-element"><label id="${id}_l">${star}${a.ask}</label><button type="button" id="${id}" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${id}_l ${id}_t"><span id="${id}_t">Select an Option</span></button><input type="hidden" id="${id}_v" name="${name}"></div>${overlay(id, a.opts!, (o, i) => `<div role="option" data-v="${esc(o)}" id="${id}-${i}"><span><span title="${esc(o)}">${esc(o)}</span></span></div>`, { wrap: "slds-dropdown", delay: 250 })}`, sent: only(name, v) };
      return { html: `<div class="slds-form-element"><label for="${id}">${star}${a.ask}</label>${area(a) ? `<textarea id="${id}" name="${name}"></textarea>` : `<input id="${id}" name="${name}" type="${a.kind === "email" ? "email" : a.kind === "phone" ? "tel" : "text"}">`}</div>`, sent: only(name, v) };
    },
    page: (head, title, boxes, n, of) => ({ body: `<h1>${title}</h1><div id="spin" role="status">Loading...</div><template id="t"><form method="post" action="/next/${n}"><h2>${head}</h2><p>Step ${n} of ${of}</p>${boxes.join("")}<button type="submit">Next</button></form></template><script>setTimeout(()=>{const f=document.getElementById("t").content.cloneNode(true);document.getElementById("spin").replaceWith(f);document.querySelectorAll("form script").forEach(o=>{const s=document.createElement("script");s.textContent=o.textContent;o.replaceWith(s)})},600)</script>` }) },
  { name: "Angular Material",
    box(a, name, v) {
      const id = `mat-${name}`;
      if (a.kind === "date3") return date3(a, name, v, (l, i, x) => `<span><label for="${i}">${l}</label>${x}</span>`);
      if (a.kind === "yesno") return { html: `<div role="radiogroup" aria-labelledby="${id}_l"><p id="${id}_l">${a.ask}</p>${["Yes", "No"].map((x, i) => `<div class="mat-mdc-radio-button"><input type="radio" id="${id}_${i}" name="${name}" value="${x}" style="opacity:0;position:absolute;width:20px;height:20px"><span style="display:inline-block;width:20px;height:20px;border:2px solid #555;border-radius:50%"></span><label for="${id}_${i}">${x}</label></div>`).join("")}</div>`, sent: v ? { [name]: v } : {} };
      if (a.kind === "pick") return { html: `<div class="mat-mdc-form-field"><mat-label id="${id}_l">${a.ask}${req(a) ? " *" : ""}</mat-label><div id="${id}" role="combobox" tabindex="0" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${id}_l" style="border-bottom:1px solid;min-height:24px;width:300px"><span id="${id}_t"></span></div><input type="hidden" id="${id}_v" name="${name}"></div>${overlay(id, a.opts!, (o, i) => `<mat-option role="option" data-v="${esc(o)}" id="mat-option-${name}-${i}" style="display:block;padding:8px"><span class="mdc-list-item__primary-text">${esc(o)}</span></mat-option>`, { wrap: "cdk-overlay-pane", delay: 120 })}`, sent: only(name, v) };
      return { html: `<div class="mat-mdc-form-field" style="position:relative;padding-top:18px"><input id="${id}" name="${name}" ${a.kind === "email" ? `type="email"` : ""} placeholder=" "><label for="${id}" style="position:absolute;left:4px;top:20px;pointer-events:none">${a.ask}${req(a) ? " *" : ""}</label></div>`, sent: only(name, v) };
    },
    page: (head, title, boxes, n) => ({ body: `<mat-toolbar>${title}</mat-toolbar><form method="post" action="/next/${n}"><h2 class="mat-step-label">${head}</h2>${boxes.join("")}<button type="submit" class="mdc-button"><span class="mdc-button__label">Next</span><mat-icon aria-hidden="true">chevron_right</mat-icon></button></form>` }) },
  { name: "Element UI",
    box(a, name, v) {
      const id = `el-${name}`, lab = `<label class="el-form-item__label">${a.ask}</label>`;
      if (a.kind === "yesno") return { html: `<div class="el-form-item">${lab}<div role="radiogroup" class="el-radio-group" aria-label="${a.ask}">${["Yes", "No"].map((x) => `<label role="radio" class="el-radio" aria-checked="false" tabindex="0" style="display:inline-block;padding:4px"><span class="el-radio__inner" style="display:inline-block;width:14px;height:14px;border:1px solid;border-radius:50%"></span><input type="radio" class="el-radio__original" name="${name}" value="${x}" tabindex="-1" aria-hidden="true" style="opacity:0;position:absolute;z-index:-1;width:14px;height:14px"><span class="el-radio__label">${x}</span></label>`).join("")}</div></div><script>document.querySelectorAll('[name="${name}"]').forEach(i=>i.addEventListener("change",()=>document.querySelectorAll('[name="${name}"]').forEach(j=>j.closest("label").setAttribute("aria-checked",String(j.checked)))))</script>`, sent: v ? { [name]: v } : {} };
      if (a.kind === "date3") return date3(a, name, v, (l, i, x) => `<label for="${i}">${l}</label>${x}`);
      if (a.kind === "pick") return { html: `<div class="el-form-item">${lab}<div class="el-form-item__content"><div class="el-select" id="${id}"><div class="el-input"><input type="text" readonly placeholder="Please select" class="el-input__inner" id="${id}_t" autocomplete="off"></div><input type="hidden" id="${id}_v" name="${name}"></div></div></div>${overlay(id, a.opts!, (o) => `<li class="el-select-dropdown__item" data-v="${esc(o)}" style="list-style:none;padding:8px;cursor:pointer"><span>${esc(o)}</span></li>`, { wrap: "el-select-dropdown el-popper", delay: 200 })}`, sent: only(name, v) };
      return { html: `<div class="el-form-item">${lab}<div class="el-form-item__content"><div class="el-input">${area(a) ? `<textarea class="el-textarea__inner" name="${name}" autocomplete="off"></textarea>` : `<input type="text" autocomplete="off" class="el-input__inner" name="${name}">`}</div></div></div>`, sent: only(name, v) };
    },
    page: (head, title, boxes, n) => ({ body: `<div class="el-steps"><div>${title}</div></div><form class="el-form" method="post" action="/next/${n}"><h3>${head}</h3>${boxes.join("")}<button type="button" class="el-button"><span>Reset</span></button><button type="submit" class="el-button el-button--primary"><span>Next step</span></button></form>` }) },
  { name: "Ant Design",
    box(a, name, v) {
      const id = `rc_${name}`;
      if (a.kind === "date3") return date3(a, name, v, (l, i, x) => `<label for="${i}">${l}</label>${x}`);
      if (a.kind === "yesno") return { html: `<div class="ant-form-item"><label title="${a.ask}">${a.ask}</label><div class="ant-radio-group">${["Yes", "No"].map((x) => `<label class="ant-radio-wrapper"><span class="ant-radio"><input type="radio" class="ant-radio-input" name="${name}" value="${x}"><span class="ant-radio-inner"></span></span><span>${x}</span></label>`).join("")}</div></div>`, sent: v ? { [name]: v } : {} };
      if (a.kind === "pick") return { html: `<div class="ant-form-item"><label for="${id}_s" title="${a.ask}">${a.ask}</label><div class="ant-select" id="${id}" style="width:300px;border:1px solid #ccc;min-height:30px;position:relative"><div class="ant-select-selector"><input id="${id}_s" role="combobox" type="search" readonly autocomplete="off" aria-haspopup="listbox" aria-expanded="false" style="opacity:0;width:100%;height:28px;position:absolute;left:0;top:0"><span class="ant-select-selection-item" id="${id}_t"></span></div></div><input type="hidden" id="${id}_v" name="${name}"></div>${overlay(id, a.opts!, (o, i) => (i === 0 ? `<div role="listbox" style="height:0;width:0;overflow:hidden">${a.opts!.slice(0, 2).map((x) => `<div role="option">${esc(x)}</div>`).join("")}</div>` : "") + `<div class="ant-select-item ant-select-item-option" title="${esc(o)}" data-v="${esc(o)}" style="padding:6px 12px"><div class="ant-select-item-option-content">${esc(o)}</div></div>`, { wrap: "ant-select-dropdown", delay: 180 })}`, sent: only(name, v) };
      return { html: `<div class="ant-form-item"><label for="${id}" title="${a.ask}">${a.ask}</label>${area(a) ? `<textarea id="${id}" class="ant-input" name="${name}"></textarea>` : `<input id="${id}" class="ant-input" name="${name}" type="text" placeholder="Enter ${a.ask.toLowerCase()}">`}</div>`, sent: only(name, v) };
    },
    page: (head, title, boxes, n) => ({ body: `<div class="ant-layout"><h1>${title}</h1><form method="post" action="/next/${n}"><h2>${head}</h2>${boxes.join("")}<button type="submit" class="ant-btn ant-btn-primary"><span>Next</span></button></form></div>` }) },
  { name: "PrimeFaces, each part redrawn as it's left",
    box(a, name, v) {
      const id = `frm:${name}`, wrap = (x: string) => `<div class="ui-field ui-g-12" data-part="${name}">${x}</div>`;
      if (a.kind === "date3") return date3(a, name, v, (l, i, x) => `<label for="${i}">${l}</label>${x}`);
      if (a.kind === "yesno") { return { html: `<div class="ui-field"><label id="${id}_q">${a.ask}</label><table role="radiogroup" aria-labelledby="${id}_q" class="ui-selectoneradio"><tr>${["Yes", "No"].map((x, i) => `<td><input type="radio" id="${id}:${i}" name="${name}" value="${x}"></td><td><label for="${id}:${i}">${x}</label></td>`).join("")}</tr></table></div>`, sent: v ? { [name]: v } : {} }; }
      if (a.kind === "pick") return { html: `<div class="ui-field"><label id="${id}_label0">${a.ask}</label><div id="${id}" class="ui-selectonemenu ui-widget" role="combobox" tabindex="0" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${id}_label0" style="width:300px;border:1px solid #999;min-height:24px"><label class="ui-selectonemenu-label" id="${id}_t">Seleccione uno</label><div class="ui-selectonemenu-trigger"></div></div><input type="hidden" id="${id}_v" name="${name}"></div>${overlay(id, a.opts!, (o, i) => `<li class="ui-selectonemenu-item" role="option" data-v="${esc(o)}" data-label="${esc(o)}" id="${id}_${i}" style="list-style:none;padding:6px">${esc(o)}</li>`, { wrap: "ui-selectonemenu-panel", delay: 80 })}`, sent: only(name, v) };
      return { html: wrap(`<label for="${id}">${a.ask}</label>${area(a) ? `<textarea id="${id}" name="${name}" onblur="redraw(this)"></textarea>` : `<input id="${id}" name="${name}" type="text" class="ui-inputtext" onblur="redraw(this)">`}`), sent: only(name, v) };
    },
    page: (head, title, boxes, n) => ({ body: `<h1>${title}</h1><form id="frm" method="post" action="/next/${n}"><h2>${head}</h2>${boxes.join("")}<button type="submit" class="ui-button"><span class="ui-button-text">Continue</span></button></form><script>function redraw(e){const p=e.closest("[data-part]"),v=e.value;if(!p||p.dataset.was===v)return;fetch("/redraw/160",{method:"POST"}).then(()=>{p.innerHTML=p.innerHTML;const n=p.querySelector("input,textarea");n.value=v;p.dataset.was=v})}</script>` }) },
  { name: "the US design system",
    box(a, name, v) {
      if (a.kind === "date" || a.kind === "date3") return date3(a, name, v, (l, i, x) => `<div class="usa-form-group"><label class="usa-label" for="${i}">${l}</label>${x}</div>`);
      if (a.kind === "yesno") return plainRadios(a, name, v, (i, id, t) => `<div class="usa-radio">${i.replace("<input", `<input class="usa-radio__input" style="position:absolute;left:-999em"`)}<label class="usa-radio__label" for="${id}" style="display:block;padding:6px 6px 6px 28px;border:1px solid #ccc">${t}</label></div>`);
      if (a.kind === "pick" && a.opts!.length > 6) return { html: `<label class="usa-label" for="${name}c" id="${name}l">${a.ask}</label><div class="usa-combo-box" style="position:relative"><input id="${name}c" class="usa-combo-box__input" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-owns="${name}ls" autocomplete="off"><input type="hidden" name="${name}" id="${name}v"><button type="button" aria-label="Toggle the dropdown list" tabindex="-1">&#9662;</button><ul id="${name}ls" role="listbox" hidden style="position:absolute;z-index:9;background:#fff;border:1px solid;max-height:200px;overflow:auto;margin:0;padding:0"></ul></div>
<script>(()=>{const i=document.getElementById("${name}c"),v=document.getElementById("${name}v"),u=document.getElementById("${name}ls"),all=${JSON.stringify(a.opts)};const draw=()=>{const q=i.value.toLowerCase(),hit=all.filter(x=>x.toLowerCase().includes(q));u.innerHTML=hit.length?hit.map((x,k)=>'<li role="option" id="${name}o'+k+'" tabindex="-1" style="list-style:none;padding:6px"></li>').join(""):'<li class="usa-combo-box__list-option--no-results">No results found</li>';[...u.children].forEach((l,k)=>{if(hit[k]){l.textContent=hit[k];l.onclick=()=>{i.value=hit[k];v.value=hit[k];u.hidden=true;i.setAttribute("aria-expanded","false")}}});u.hidden=false;i.setAttribute("aria-expanded","true")};
i.oninput=()=>{v.value="";setTimeout(draw,150)};i.nextElementSibling.nextElementSibling.onclick=draw;i.onblur=()=>setTimeout(()=>{if(!v.value)i.value="";u.hidden=true},250)})()</script>`, sent: only(name, v) };
      const ctl = a.kind === "pick" ? `<select class="usa-select" name="${name}" id="${name}">${options(a.opts, "- Select -")}</select>` : area(a) ? `<textarea class="usa-textarea" id="${name}" name="${name}"></textarea>` : `<input class="usa-input" id="${name}" name="${name}" type="${a.kind === "email" ? "email" : "text"}" ${a.kind === "phone" ? `inputmode="tel" aria-describedby="${name}h"` : ""}>`;
      return { html: `<div class="usa-form-group"><label class="usa-label" for="${name}">${a.ask}${req(a) ? ` <abbr title="required" class="usa-hint--required">*</abbr>` : ""}</label>${a.kind === "phone" ? `<span class="usa-hint" id="${name}h">10-digit number</span>` : ""}${ctl}</div>`, sent: only(name, v) };
    },
    page: (head, title, boxes, n, of) => ({ body: `<section class="usa-banner">An official website of the United States government</section><div class="usa-step-indicator">Step ${n} of ${of}</div><h1>${title}</h1><form class="usa-form" method="post" action="/next/${n}"><h2>${head}</h2><p>Required fields are marked with an asterisk (<abbr title="required">*</abbr>).</p>${boxes.join("")}<button class="usa-button usa-button--outline" type="button">Save for later</button><button class="usa-button" type="submit">Continue</button></form>` }) },
  { name: "one question a page", one: true,
    box(a, name, v) {
      if (a.kind === "date" || a.kind === "date3") { const [m, d, y] = v!.split("/"); return { html: `<fieldset><legend><h1>${a.ask}</h1></legend><div class="govuk-hint">For example, 27 3 2027</div>${["Day", "Month", "Year"].map((l) => `<label for="${name}-${l.toLowerCase()}">${l}</label><input id="${name}-${l.toLowerCase()}" name="${name}-${l.toLowerCase()}" inputmode="numeric" class="govuk-input--width-2">`).join("")}</fieldset>`, sent: { [`${name}-day`]: d, [`${name}-month`]: m, [`${name}-year`]: y } }; }
      if (a.kind === "yesno" || (a.kind === "pick" && a.opts!.length <= 5)) { const b = plainRadios({ ...a, ask: `<h1>${a.ask}</h1>` }, name, v, (i, id, t) => `<div class="govuk-radios__item">${i}<label class="govuk-radios__label" for="${id}">${esc(t)}</label></div>`, a.kind === "yesno" ? undefined : a.opts); return b; }
      const ctl = a.kind === "pick" ? `<select class="govuk-select" id="${name}" name="${name}">${options(a.opts, "Choose")}</select>` : area(a) ? `<textarea class="govuk-textarea" id="${name}" name="${name}"></textarea>` : `<input class="govuk-input" id="${name}" name="${name}" type="text" ${a.kind === "email" ? `autocomplete="email" spellcheck="false"` : ""}>`;
      return { html: `<h1 class="govuk-label-wrapper"><label class="govuk-label" for="${name}">${a.ask}</label></h1>${ctl}`, sent: only(name, v) };
    },
    page: (_head, title, boxes, n) => ({ body: `<div class="govuk-phase-banner">This is a new service. Your feedback will help us to improve it.</div><a href="#" class="govuk-back-link">Back</a><span class="govuk-caption-l">${title}</span><form method="post" action="/next/${n}" novalidate>${boxes.join("")}<button type="submit" class="govuk-button">Save and continue</button></form>` }) },
  { name: "a frame in a frame",
    box(a, name, v) {
      const id = `ctl00_PlaceHolderMain_${name}`, req1 = req(a) ? `<div class="ACA_Required_Indicator">*</div>` : "";
      if (a.kind === "date3") return date3(a, name, v, (l, i, x) => `<label for="${i}">${l}:</label>${x}`);
      if (a.kind === "yesno") return plainRadios(a, name, v, (i, id2, t) => `<span>${i}<label for="${id2}">${t}</label></span>`);
      const ctl = a.kind === "pick" ? `<select id="${id}" name="${name}">${options(a.opts)}</select>` : area(a) ? `<textarea id="${id}" name="${name}"></textarea>` : `<input type="text" id="${id}" name="${name}">`;
      return { html: `<div class="ACA_FLeft"><div class="aca_label">${req1}<label for="${id}">${a.ask}:</label></div>${ctl}</div>`, sent: only(name, v) };
    },
    page: (head, title, boxes, n, _of) => ({ body: `<h1>${title}: step ${n}</h1><iframe src="/frame/o${n}" title="Citizen access" style="width:1000px;height:900px;border:0"></iframe>`, frames: { [`o${n}`]: `<div class="aca_header">Permits</div><iframe src="/frame/i${n}" id="ACAFrame" title="Application" style="width:960px;height:840px;border:0"></iframe>`,
      [`i${n}`]: `<form method="post" action="/next/${n}" target="_top"><h2>${head}</h2>${boxes.join("")}<div class="aca_btns"><a href="#" onclick="document.body.innerHTML='Saved. Come back any time.';return false">Save and resume later</a> <a href="#" role="button" class="ACA_LgButton" onclick="this.closest('form').requestSubmit();return false"><span>Continue Application »</span></a></div></form>` } }) },
];

/** One filing on one platform, from a number. vals: another business's answers (the same form, a different seed's). */
export function worldOf(seed: number, who = seed): Form & { filing: string; platform: string; vals: Record<string, string>; also: Record<string, string> } {
  const r = rand(seed), skin = r.pick(SKINS), filed = filingOf(rand(seed * 31 + 7)), other = who === seed ? filed : (() => { for (let i = 0; i < 400; i++) { const x = filingOf(rand(who * 31 + 7 + i * 1009)); if (x.id === filed.id) return x; } return filed; })();
  const f = { pages: [], frames: {}, want: {}, labels: [], what: [], filing: filed.id, platform: skin.name, vals: other.approved, also: {} } as Form & { filing: string; platform: string; vals: Record<string, string>; also: Record<string, string> };
  let k = 0;
  const all = skin.one ? filed.pages.flatMap((p) => p.asks.filter((a) => a.of).map((a) => ({ head: p.head, asks: [a] }))).slice(0, 9) : filed.pages;
  all.forEach((p, i) => {
    const boxes = p.asks.map((a) => {
      const v = a.of ? other.approved[a.of] : null, b = skin.box(a, `q${++k}`, v, r, k);
      if (a.of) { if (!f.labels.includes(a.of)) f.labels.push(a.of); f.also[a.ask.toLowerCase().replace(/\((required|optional)\)/g, "").replace(/[:*]/g, "").trim()] = a.of; }
      Object.assign(f.want, b.sent); return b.html;
    });
    const { body, frames } = skin.page(p.head, filed.title, boxes, i + 1, all.length, r);
    f.pages.push(body); Object.assign(f.frames, frames ?? {});
  });
  f.what.push(`${filed.title} on ${skin.name}`);
  // the agency's review page: each question and, beside or under it, what it was sent
  const style = r.pick(["beside", "under", "table"]), asked = all.flatMap((p) => p.asks); let n = 0;
  const rows = asked.map((a) => ({ a, name: `q${++n}` }));
  f.review = (sent) => rows.map(({ a, name }) => {
    const part = (x: string) => Object.entries(sent).find(([key]) => key.replace(/^ctl00\$MainContent\$/, "") === `${name}${x}`)?.[1] ?? "", m = part("_month") || part("-month"), raw = part("");
    const v = m ? `${MON[Number(m) - 1] ?? m} ${Number(part("_day") || part("-day"))}, ${part("_year") || part("-year")}` : a.kind === "yesno" ? ({ Y: "Yes", N: "No" }[raw] ?? raw) : raw;
    return style === "table" ? `<tr><th>${a.ask}</th><td>${esc(v)}</td></tr>` : style === "under" ? `<dt>${a.ask}</dt><dd>${esc(v) || "Not provided"}</dd>` : `<p>${a.ask}${/[?]$/.test(a.ask) ? "" : ":"} ${esc(v)}</p>`;
  }).join("").replace(/^/, style === "table" ? "<table>" : style === "under" ? "<dl>" : "").replace(/$/, style === "table" ? "</table>" : style === "under" ? "</dl>" : "");
  return f;
}
