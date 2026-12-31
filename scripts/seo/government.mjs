/* Placetta for government (site/government.html), rebuilt on 2026-12-25 for the founder: "Make for government page
   100,000x better than opengov.com, anthropic, devin.ai, openai, sierra.ai, and perplexity. Make conversions 100,000x
   higher on gov page dont delete the quotes".
   What those pages ask of a buyer is a form, and then a wait. This one asks where the office is, and gives something back
   at every step: its own published pages, already read, with the sentence taken from each (site/government.js, from
   /guides/offices, scripts/build-guides.mts); what second reads cost it, from its own four numbers; and a
   written quote as a PDF (site/quote-pdf.js), at once, at the two prices the page has always published.
   What stays from before: the officials' statements, all of them (eleven on the page since 2026-12-30, set large on the dark: "dont delete quotes"), each under 15 words and copied from the page it links
   to (read 2026-12-16 and 2026-12-19: the government's own page, except the mayor of San José's, which Government
   Technology reported), under a heading that says each is about the speaker's own program: nobody has endorsed Placetta
   and the page must never read as if someone had. The pilot's price, half of it on the result (the founder, 2026-12-16),
   under San Francisco's limit for buying general services directly ("valued at $20,000 or less", sf.gov, Chapter 21) and
   the federal micro-purchase limit, $15,000 since 2025-10-01 (FAR 2.101; the purchase card is the preferred way to pay,
   FAR 13.201). Each option is its own scope, never one job cut into pieces to stay under a limit (FAR 13.003). Service
   credits up to $1 million, never cash. Security lines are the trust page's own facts, and what isn't done yet says so.
   Seven parts and no more (the founder, 2026-12-16: "short, sharp, concise"; npm run test:seo counts them).
   Every picture on it is ours: City Hall is an architect's model with the country's own flag over it (scripts/art/model), and the
   small things are scripts/art/emoji's (2026-12-26, the founder: "use custom designed emojis like airbnb").
   The last part is a letter with blanks (the founder, the same day: "take inspiration from interactive fill in the blank
   children's books … as few items as possible", and the morning after: "more professional not like a childrens toy"): one
   sentence, three blanks, no last name, no second screen. */
import { wallCount } from "./wall.mjs";
export const OK = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const NO = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 8h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
export const GO = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 3.5l4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const FIND = `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M9 3.6a5.4 5.4 0 1 1 0 10.8A5.4 5.4 0 0 1 9 3.6zM13 13l3.6 3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
const SHUT = `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
export const each = (a, f) => a.map(f).join("\n");
/* a box that finds a place (site/places.js P.picker): its list is filled by the page's script */
export const picker = ({ id, label, ph, clear, icon = FIND }) => `<div class="pk"><label class="pk-l" for="${id}">${label}</label><div class="pk-box">${icon}<input id="${id}" type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}-l" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" maxlength="60" placeholder="${ph}"><button class="pk-x" type="button" aria-label="${clear}" hidden>${SHUT}</button></div><ul class="pk-list" id="${id}-l" role="listbox" aria-label="${label}" hidden></ul></div>`;
/* a place: the picture, the sign the page writes on, and the papers in the air (site/places.js P.scene) */
export const place = ({ kind, pic, w, h, alt, name, sub = "", papers, cap, load = "" }) => `<figure class="sc sc-${kind}" data-scene="${pic}"><div class="sc-box" style="--w:${w};--h:${h}"><img class="sc-img" src="/img/places/${pic}.webp" srcset="/img/places/${pic}-680.webp 680w, /img/places/${pic}.webp 1320w" sizes="(min-width: 1024px) 54vw, (min-width: 600px) 560px, 100vw" alt="${alt}" width="${w}" height="${h}"${load} decoding="async"><p class="sc-sign" aria-hidden="true"><b>${name}</b><small>${sub}</small></p></div><ol class="sc-papers" aria-hidden="true">${papers.map(([t, a], i) => `<li style="--i:${i}">${OK}<b>${t}</b><span>${a}</span></li>`).join("")}</ol>${cap ? `<figcaption class="sc-cap" data-cap>${cap}</figcaption>` : ""}</figure>`;
/* a thing of ours, small (scripts/art/emoji): 320 dots a side, on the page itself, never on a circle */
export const thing = (name, side = 128) => `<img src="/img/3d/${name}.webp" alt="" width="${side}" height="${side}" loading="lazy" decoding="async">`;
/* the letter every one of these pages ends with (site/places.js P.book, site/book.css): beside the visitor's own place, a sheet of
   their own paper with one sentence on it and its blanks. head: whose paper it is until they say; say: the sentence, a | for each new
   line, {name} where a blank is; blanks: { name: [type, autocomplete, the words under the line, an example] }; the one called "pick" is
   filled from the choices under it. Sent, the sheet gets the stamp an office puts on what it has received, with the day. */
export const book = ({ attr, id, h, lv = "h2", w = "", art, head, dear, say, blanks, picks, pickCap, trayL, more = "", consent, alt, submit, msg, end }) => {
  const blank = n => { if (n === "pick") return `<span class="bk-b bk-b-pick"><button type="button" class="bk-pick" aria-describedby="${id}-tray"><span>${pickCap[0]}</span></button><small>${pickCap[1]}</small></span>`; const [type, auto, cap, eg] = blanks[n]; return `<label class="bk-b"><input name="${n}" type="${type}" autocomplete="${auto}" placeholder="${eg}" maxlength="${type === "email" ? 200 : 80}"${type === "email" ? ' inputmode="email" autocapitalize="off"' : ' autocapitalize="words"'} spellcheck="false" size="1" required><small>${cap}</small></label>`; };
  // a | starts a new line of the page; a blank runs to the margin, and keeps the mark after it and the word a _ ties to it
  const words = say.split("|").map(l => `<span class="bk-l">${l.split(/((?:[^\s{}]+_)?\{\w+\}[.,，。！：、]?)/).map(t => { const m = t.match(/^(?:([^{}]+)_)?\{(\w+)\}(.?)$/); return m ? `<span class="bk-nb${m[2] === "pick" ? " bk-np" : m[2] === "email" ? " bk-nw" : ""}">${m[1] ? `<span>${m[1].replace(/_/g, "&nbsp;")}</span>` : ""}${blank(m[2])}${m[3]}</span>` : t.trim() ? `<span>${t.trim()}</span>` : ""; }).join("")}</span>`).join(" ");
  return `<form class="bk" ${attr} novalidate data-sending="${msg.sending}" data-err="${msg.err}" data-bad="${msg.bad}">
<div class="bk-in">
<div class="bk-p bk-p1"><${lv} class="bk-h"${w ? ` data-w="${w}"` : ""}>${h}</${lv}><div class="bk-art">${art}</div></div>
<div class="bk-p bk-p2">
<div class="bk-top" aria-hidden="true"><b data-head data-was="${head}">${head}</b><time data-today></time></div>
<p class="bk-dear">${dear}</p>
<p class="bk-s">${words}</p>
<div class="bk-fill">
<fieldset class="bk-tray" id="${id}-tray"><legend>${trayL}</legend><div>${picks.map(([v, pic, t, inSentence]) => `<label><input type="radio" name="${id}-pick" value="${v}"${inSentence ? ` data-say="${inSentence}"` : ""}><span>${thing(pic, 320)}<b>${t}</b></span></label>`).join("")}</div></fieldset>${more}
<div class="bk-send"><button class="gv-btn" type="submit">${submit}</button><p class="gv-status bk-st" role="status" aria-live="polite"></p></div>
<p class="bk-note">${consent} ${alt}</p>
</div>
<div class="bk-end" tabindex="-1" role="status" hidden><p class="bk-seal" aria-hidden="true"><b>${end.seal}</b><time data-stamp></time><span>${end.who}</span></p><p class="bk-fin">${end.fin}</p><p class="bk-then">${end.then.replace("{email}", '<b data-to></b>')}</p><button type="button" class="bk-again" data-again>${end.again}</button></div>
</div>
</div>
</form>`; };
/* the same place again, on the book's left page: no papers in the air, its sign written by the page */
export const page1 = ({ kind, pic, w, h, name, sub = "" }) => `<figure class="sc sc-${kind}" data-scene="${pic}" data-book-scene><div class="sc-box" style="--w:${w};--h:${h}"><img class="sc-img" src="/img/places/${pic}.webp" srcset="/img/places/${pic}-680.webp 680w, /img/places/${pic}.webp 1320w" sizes="(min-width: 1024px) 40vw, 92vw" alt="" width="${w}" height="${h}" loading="lazy" decoding="async"><p class="sc-sign" aria-hidden="true"><b>${name}</b><small>${sub}</small></p></div></figure>`;

// flag, official page, the words as that page gives them, the speaker, and their language when it isn't English
const QUOTES = [
  ["us", "https://www.govtech.com/artificial-intelligence/san-jose-will-leverage-ai-to-address-the-housing-crisis", "It's time to bring permitting into the 21st century", "Matt Mahan"],
  ["gb", "https://www.gov.uk/government/news/ai-tool-to-slash-planning-decision-times-as-government-accelerates-push-to-build-15-million-homes", "…it's about taking admin off their desks so they can focus…", "Ian Murray"],
  ["fr", "https://www.info.gouv.fr/actualite/ia-connaissez-vous-albert", "À l'IA les tâches rébarbatives, et aux agents publics, le lien avec nos concitoyens", "Gabriel Attal", "fr"],
  ["de", "https://www.bundesregierung.de/breg-de/service/newsletter-und-abos/bulletin/bmds-zwischenbilanz-2429726", "Genehmigung statt Geduldspiel. Wir machen den Staat schneller und wirksamer.", "Karsten Wildberger", "de"],
  ["us", "https://www.news.caloes.ca.gov/governor-newsom-announces-launch-of-new-ai-tool-to-supercharge-the-approval-of-building-permits-and-speed-recovery-from-los-angeles-fires/", "The current pace of issuing permits locally is not meeting the magnitude of the challenge…", "Gavin Newsom"],
  ["us", "https://harrell.seattle.gov/2025/06/23/mayor-harrell-orders-comprehensive-permitting-reforms-to-accelerate-housing-and-small-business-growth/", "With this executive order, we're improving how the City does business…", "Bruce Harrell"],
  ["us", "https://www.honolulu.gov/dpp/city-earns-national-ai-50-award-for-innovative-permit-review-technology/", "It's a win for our customers, our staff, and our community.", "Dawn Takeuchi Apuna"],
  ["ae", "https://cd1.mediaoffice.ae/en/news/2026/august/09-08/dubai-redefines-the-future-of-building-permits-with-an-ai-system-that-issues-licences-automatically", "…using artificial intelligence not merely to improve government services…", "Mariam Al Muhairi"],
  ["ca", "https://www.kelowna.ca/node/526658", "The City's building permit chatbots support homeowners, builders and the development community", "Andreas Boehm"],
  ["au", "https://www.nsw.gov.au/ministerial-releases/nsw-takes-lead-on-adoption-of-artificial-intelligence-planning", "…using technology to do more of the heavy lifting in the planning system", "Paul Scully"],
  ["kr", "https://en.president.go.kr/news/korea-net/kPoB7oeu", "The core of an AI-powered democratic government is not simply adopting AI…", "Yun Ho Jung"],
];
/* the example the page opens on: San Jose's own pages, as the wall has them (test:who compares every word). All six the
   script would draw, so nothing moves when it draws them and a button's jump lands on its part; the first four are the
   papers over the City Hall */
const PG = "https://www.sanjoseca.gov/your-government/departments-offices/planning-building-code-enforcement/";
export const EXAMPLE = [
  ["City of San José Business Tax Certificate", "圣何塞市营业税证书", "City of San José Finance Department", "圣何塞市财政局", "must register for a Business Tax Certificate within 90 days of starting their business.", "https://www.sanjoseca.gov/your-government/departments-offices/finance/business-tax-registration/register-for-a-business-tax-certificate"],
  ["Building permit for a tenant improvement", "租户装修建筑许可证", "City of San José Building Division", "圣何塞市建筑处", "To obtain a building permit for a tenant improvement project, you must submit plans.", "https://www.sanjoseca.gov/businesses/development-services-permit-center/start-your-project/commercial-industrial-properties/tenant-improvement"],
  ["Fire protection system permit", "消防系统许可证", "San José Fire Department, Bureau of Fire Prevention", "圣何塞市消防局防火处", "Express plan review appointments for small sprinkler, suppression, and alarm projects for fire protection systems.", "https://www.sanjoseca.gov/your-government/departments-offices/fire-department/fire-prevention-permits/fire-development-construction-permit-appointments/fire-development-express-permit-appointments"],
  ["Building final inspection", "建筑竣工验收", "City of San José Building Division", "圣何塞市建筑处", "This final inspection is made after finish grading and the building is completed and ready for occupancy or use.", PG + "building-division/inspections/inspection-success"],
  ["Sidewalk or parklet seating permit (Al Fresco)", "人行道或停车道座位许可（Al Fresco）", "City of San José Public Works, Development Services", "圣何塞市公共工程局开发服务处", "convert an adjacent public sidewalk or street parklet to an outdoor use/dining space, you must use the Public Works Department's Al Fresco process", PG + "planning-division/start-a-new-project-or-use/planning-guides/conversion-of-parking-to-outdoor-uses-dining"],
  ["Sign permit", "招牌许可证", "City of San José Planning Division", "圣何塞市规划处", "Signs - Sign Permit Application", PG + "planning-division/start-a-new-project-or-use/applications-and-appointments"],
];

const READ = wallCount(), many = n => n.toLocaleString("en-US");
const T = {
  en: {
    eye: "Placetta for government", h1: "Faster permits,<br>from the team you&nbsp;have",
    lead: "Odelia, Placetta's AI agent, checks every application against your own checklists before it reaches your counter, and answers applicants in their language.",
    pick: "Find your office", ph: "Your city, county or state", clear: "Clear", tryL: "Try", tries: [["san-jose-ca", "San Jose"], ["king-county-wa", "King County"], ["texas", "Texas"]],
    read: `<b>We've already read 6 of San Jose's own pages.</b>`, quick: { label: "Work email", ph: "you@city.gov", btn: "Get the quote" }, note: "A PDF, right now. $9,500 for 90 days, half of it due only if returns fall.",
    proof: ["Live in two weeks, nothing to install", "Half the fee is due only if returns fall", "Backed by up to $1 million in credits"],
    art: "Illustration: City Hall with a golden dome, applicants on the steps with their papers, and the office's own forms in the air, each one checked", center: "Permit Center", cap: "Shown: San Jose, from its public pages.",
    q: { h: "Governments in eight countries are already doing this.", h2: "In their own words.", p: "What each official said about their own government's program, linked to its source.", src: "Source", aria: "What officials said, a row to scroll",
      rows: [["United States", "Mayor of San José, California, September 2025", "On San José's AI pilot for building permits, reported by Government Technology."],
        ["United Kingdom", "Minister for Data and Modern Digital Government, UK, June 2026", "On the AI tools England is giving every council's planning officers."],
        ["France", "Prime Minister of France, April 2024", "In English: \u201cLeave the tedious tasks to AI, and the bond with citizens to public servants.\u201d On Albert, the French state's AI for public services."],
        ["Germany", "Federal Minister for Digital Affairs and State Modernisation, Germany, May 2026", "In English: \u201cApproval instead of a waiting game. We are making the state faster and more effective.\u201d On checking permit procedures with AI."],
        ["United States", "Governor of California, April 2025", "Launching an AI tool to speed building permit approvals after the Los Angeles fires."],
        ["United States", "Mayor of Seattle, Washington, June 2025", "Ordering permit reforms, with an AI pilot to help applicants catch common errors."],
        ["United States", "Director, Honolulu Department of Planning and Permitting, July 2026", "On CivCheck, the AI check Honolulu runs on permit plans."],
        ["United Arab Emirates", "CEO, Building Regulation and Permits Agency, Dubai Municipality, August 2026", "On Dubai's AI system that issues building permits automatically."],
        ["Canada", "Intelligent Cities Manager, City of Kelowna, British Columbia, August 2024", "On the AI chatbots that guide Kelowna's building permit applicants."],
        ["Australia", "New South Wales Minister for Planning and Public Spaces, September 2025", "On putting AI to work in New South Wales' planning assessments."],
        ["South Korea", "Minister of the Interior and Safety, August 2026", "On Korea's plan for AI in government services, with citizens at its center."]] },
    how: { h: "From application to approval,", h2: "your team gets its time back.",
      items: [["Your reviewers open complete files", "Applicants check their files against your checklists before they submit."], ["Your counter hears fewer repeat questions", "Odelia explains each gap in the applicant's language and cites your page."], ["You see what to fix, every Monday", "A Monday report shows what applicants missed that week, by permit type."]],
      docs: "Illustration: an applicant's equipment list. Two of its four units have no make and model.", list: ["Equipment list", "Moonleaf Tea"], gap: "make and model",
      units: [["Hand sink", "Alder HS-17"], ["Ice machine", "Norden IM-300", 1], ["Undercounter fridge", "Norden UF-48", 1], ["Tea brewer", "Alder TB-2"]],
      say: "Your equipment list needs the make and model of each unit. The plan review checklist asks for both.", fix: "Add them", done: "Every unit has both. Now it goes to your reviewer.",
      ask: "我的设备清单还缺什么？", gloss: "What is my equipment list missing?", ans: [["请写明每台设备的品牌和型号。图纸审查清单要求两项都提供。", "zh-CN"], ["Add the make and model of each unit. The plan review checklist asks for both.", "en"]], src: "Source: your plan review checklist",
      rep: "Monday report", repSide: "Example week", repAlt: "Illustration: a Monday report. For each permit type, what applicants missed that week and how many times.",
      missed: [["Plan review, food service", [["Make and model of each unit", 14], ["Grease interceptor size", 9], ["Floor and wall finishes", 6]]], ["Tenant improvement", [["Second set of plans", 8], ["Owner's signature", 3]]]] },
    pg: { h: "San Jose's own pages, already read.", p: "Odelia answers applicants from these, word for word, and links every answer to the page it came from.", all: `${many(READ.agencies)} offices in ${READ.countries} countries read so far: ${many(READ.n)} sentences, each with its page and the day it was read.`, on: "On", more: "Show more" },
    nu: { h: "What do second reads cost you?", h2: "Move the four numbers.", rows: [["apps", "Applications a month", 10, 1000, 10, 150, "150"], ["back", "Come back incomplete", 5, 90, 5, 40, "40%"], ["mins", "Minutes to read one again", 10, 240, 5, 60, "60"], ["rate", "Cost of a staff hour", 30, 150, 5, 75, "$75"]],
      big: "$54,000", per: "a year", say: "Your team reads 720 files twice a year. That is 720 hours.", note: "The 90-day pilot pays for itself once 127 files don't come back. 180 come back to you in 90 days.", eg: "These are example numbers, not a benchmark. Set yours, and they print on your quote." },
    by: { h: "The quote is ready now.", h2: "No call, no demo, no waiting.", kinds: [["pilot", "90-day pilot"], ["review", "Page review"]], kindsL: "What to buy", quote: "Quote", for: "Prepared for", place: "San Jose, California",
      rows: [["90-day pilot, one permit type", "$9,500.00"], ["Due at kickoff", "$4,750.00"], ["Due at day 90, only if returned applications fall below your baseline", "$4,750.00"]], get: ["Applicants check their files against your checklists before they submit", "Answers for applicants in English or Chinese, each citing your page", "A report every Monday: what applicants missed, and why"],
      btn: "Download the quote", b2: "Talk to a person", tm: "What each team will ask.",
      teams: [["invoice", "Procurement", ["Under the federal $15,000 micro-purchase limit", "Under San Francisco's $20,000 limit for direct purchases", "Pay by purchasing card or invoice", "A W-9 and your vendor forms, done by us", "Nothing renews on its own", "A smaller limit? Tell us, and we'll scope the pilot to fit it"], null],
        ["lock", "IT and security", ["Nothing to install, and no access to your permitting system", "Database and files stored in the United States, encrypted in transit and at rest", "Staff reach data only with multi-factor sign-in", "SCIM provisioning and an audit trail you can export", "Your security questionnaire, answered in writing before you sign", "-Not done yet: SAML sign-in, SOC 2 Type I, GovRAMP, and an outside accessibility audit (WCAG 2.1 AA)"], ["/trust", "Trust and security"]],
        ["gavel", "Legal", ["A person decides every application, and nothing is filed or sent without one", "Your data is never sold and never used to train AI models", "No AI providers based in China", "What counts as falling short is written into your agreement"], ["/ai.html", "How Placetta's AI works"]],
        ["stamp", "The permit center", ["What we need: links to your checklists and forms", "Last year's return rate for the permit type", "About an hour of your team's time a week", "Restaurants and food businesses first, more permit types after the pilot"], null]] },
    why: { h: "You pay for fewer returns.", h2: "Not for promises.", rows: [["$4,750", "when we start"], ["$4,750", "on day 90, only if fewer applications come back than before"], ["$1,000,000", "in service credits, the most we fund if Odelia falls short"]], p: "What counts as falling short is written into your agreement and measured from your own records. Credits pay for Placetta's services; they aren't cash." },
    faq: { h: "FAQ", qs: [["Does it replace reviewers?", "No. Reviewers decide every application. Odelia helps applicants submit complete ones."],
      ["Does it connect to our permitting system?", "No. For the pilot, Odelia works from the checklists, forms and fees you publish, so there's nothing for your IT team to install or integrate."],
      ["Where is data stored?", "In the United States. Our database and files are kept with Supabase in the US, and every company that processes data for us is listed on our trust page."],
      ["How do we buy it?", "Directly, in most cities, by purchasing card or invoice. A page review is $2,500 and the pilot $9,500, under the federal $15,000 micro-purchase limit and San Francisco's $20,000 limit for general services. The written quote is on this page; a W-9 and your vendor forms come by email."],
      ["What happens after 90 days?", "The pilot ends. You see the results against your baseline first, then decide whether to continue. Nothing renews on its own. More permit types are priced from your pilot's results and bought your usual way: a direct contract, or a bid we answer."],
      ["What does the $1 million cover?", "If Odelia falls short of what your office paid for, we fund your usage with service credits until she delivers, up to $1 million. Credits pay for Placetta's services; they aren't cash. What counts as falling short is written into your agreement and measured from your own records."]] },
    form: { h: "Three blanks. <span>A person writes back.</span>", head: "City of San Jose", dear: "Dear Placetta,", say: "We're {agency}.|We'd like {pick}.|Please write to {email}.", alt: `Or email <a href="mailto:support@placetta.com?subject=Government%20pilot">support@placetta.com</a>.`,
      blanks: { agency: ["text", "organization", "your office", "City of San Jose"], email: ["email", "email", "your work email", "you@city.gov"] }, pickCap: ["one of these", "choose one below"], trayL: "What would you like?",
      picks: [["pilot", "calendar", "The 90-\u2060day pilot", "the 90-day pilot"], ["review", "magnifier", "A page review", "a page review"], ["question", "bubble", "An answer", "an answer"]], note: "Your question", noteP: "Which permit type would we start with?",
      end: { seal: "Received", who: "Placetta", fin: "Thank you.", then: "We'll write to {email} with answers, your vendor forms and a start date.", again: "Write another" } },
    consent: "We'll only use this to reply. We never sell it.", submit: "Send it",
    msg: { sending: "Sending…", err: "That didn't go through. Please email support@placetta.com.", bad: "Fill in the red blanks, and it's ready to go." }, badMail: "Type your work email, and the quote is yours.",
  },
  zh: {
    eye: "快哉政务版", h1: "同样的团队，<br>更快批出许可",
    lead: "快哉的 AI 代理 Odelia 在申请递到您窗口之前，对照您自己公布的清单逐项检查，并用申请人的语言解答。",
    pick: "找到您的机构", ph: "您的市、县或州", clear: "清除", tryL: "试试", tries: [["san-jose-ca", "圣何塞"], ["king-county-wa", "金县"], ["texas", "德州"]],
    read: "<b>圣何塞的网页，我们已经读过 6 页。</b>", quick: { label: "工作邮箱", ph: "name@city.gov", btn: "获取书面报价" }, note: "一份 PDF，现在就能拿到。90 天 9,500 美元，一半仅在退件减少时支付。",
    proof: ["两周上线，无需安装", "一半费用仅在退件减少时支付", "以最高 100 万美元的服务额度作保"],
    art: "示意图：金色圆顶的市政厅，申请人拿着材料走在台阶前，空中是这家机构自己的表格，每一份都已核对", center: "许可中心", cap: "图中为圣何塞，内容来自其公开网页。",
    q: { h: "八个国家的政府已经在这样做。", h2: "他们自己的话。", p: "每位官员谈的是本地政府自己的计划，均链接到出处。", src: "来源", aria: "官员们的原话，可左右滑动",
      rows: [["美国", "加州圣何塞市市长，2025 年 9 月", "谈圣何塞的建筑许可 AI 试点，由 Government Technology 报道。"], ["英国", "英国数据与现代数字政府部长，2026 年 6 月", "谈英格兰为各地议会规划审批人员提供的 AI 工具。"],
        ["法国", "法国总理，2024 年 4 月", "意为：\u201c把繁琐的工作交给 AI，把与民众的联系留给公务人员。\u201d谈法国政府为公共服务开发的 AI 工具 Albert。"], ["德国", "德国联邦数字化与国家现代化部长，2026 年 5 月", "意为：\u201c以审批取代漫长等待。我们让国家更快、更有效。\u201d在联邦议院谈用 AI 审查许可程序。"],
        ["美国", "加州州长，2025 年 4 月", "洛杉矶山火后，推出加快建筑许可审批的 AI 工具。"], ["美国", "华盛顿州西雅图市市长，2025 年 6 月", "下令改革许可审批，并试点用 AI 帮申请人发现常见错误。"],
        ["美国", "檀香山规划与许可局局长，2026 年 7 月", "谈檀香山用于审查许可图纸的 AI 工具 CivCheck。"], ["阿联酋", "迪拜市政府建筑法规与许可局首席执行官，2026 年 8 月", "谈迪拜自动签发建筑许可的 AI 系统。"],
        ["加拿大", "不列颠哥伦比亚省基洛纳市智慧城市经理，2024 年 8 月", "谈为基洛纳建筑许可申请人答疑的 AI 助手。"], ["澳大利亚", "新南威尔士州规划与公共空间部长，2025 年 9 月", "谈新南威尔士州把 AI 用于规划评估。"], ["韩国", "行政安全部长，2026 年 8 月", "谈韩国以公民为中心的政府服务 AI 计划。"]] },
    how: { h: "从申请到批准，", h2: "您的团队省下时间。",
      items: [["审查员打开的都是完整材料", "申请人在提交前，对照您公布的清单检查材料。"], ["窗口听到的重复问题更少", "Odelia 用申请人的语言说明每一处缺漏，并注明出自您的哪个网页。"], ["每周一，看到该改进什么", "周一报告按许可类型列出申请人本周缺了什么。"]],
      docs: "示意图：申请人的设备清单，四台设备中有两台没有写品牌和型号。", list: ["设备清单", "月叶茶"], gap: "品牌和型号",
      units: [["洗手池", "Alder HS-17"], ["制冰机", "Norden IM-300", 1], ["台下冰箱", "Norden UF-48", 1], ["泡茶机", "Alder TB-2"]],
      say: "设备清单需要写明每台设备的品牌和型号，图纸审查清单要求两项都提供。", fix: "补上", done: "每台设备都已写全，可以交给您的审查员了。",
      ask: "我的设备清单还缺什么？", gloss: "", ans: [["请写明每台设备的品牌和型号。图纸审查清单要求两项都提供。", "zh-CN"], ["Add the make and model of each unit. The plan review checklist asks for both.", "en"]], src: "出处：您的图纸审查清单",
      rep: "周一报告", repSide: "示例", repAlt: "示意图：一份周一报告，按许可类型列出申请人本周缺了什么、缺了几次。",
      missed: [["餐饮图纸审查", [["每台设备的品牌和型号", 14], ["隔油池尺寸", 9], ["地面和墙面材料", 6]]], ["租户装修", [["第二套图纸", 8], ["业主签名", 3]]]] },
    pg: { h: "圣何塞自己的网页，我们已经读过。", p: "Odelia 依据这些网页逐字回答申请人，每个回答都链接到出处。", all: `至今已读 ${READ.countries} 个国家和地区的 ${many(READ.agencies)} 个机构：${many(READ.n)} 句原文，每一句都附有网页和阅读日期。`, on: "出自", more: "显示更多" },
    nu: { h: "同一份材料读两遍，要花多少钱？", h2: "拖动四个数字看看。", rows: [["apps", "每月申请数量", 10, 1000, 10, 150, "150"], ["back", "材料不全被退回的比例", 5, 90, 5, 40, "40%"], ["mins", "重读一份所需分钟数", 10, 240, 5, 60, "60"], ["rate", "员工每小时成本", 30, 150, 5, 75, "75 美元"]],
      big: "54,000 美元", per: "每年", say: "您的团队每年有 720 份材料要读两遍，合 720 小时。", note: "只要少退回 127 份材料，90 天试点就已回本。90 天内退回到您手上的有 180 份。", eg: "以上为示例数字，并非行业基准。换成您的数字，它们会印在您的报价单上。" },
    by: { h: "报价单现在就能拿到。", h2: "不用约电话，不用看演示，不用等。", kinds: [["pilot", "90 天试点"], ["review", "页面审查"]], kindsL: "选择采购内容", quote: "报价单", for: "报价对象", place: "San Jose, California",
      rows: [["90 天试点，一种许可类型", "$9,500.00"], ["启动时支付", "$4,750.00"], ["第 90 天，仅在退件低于您的基线时支付", "$4,750.00"]], get: ["申请人在提交前对照您的清单自查材料", "用英文或中文解答申请人，每个回答都注明出自您的网页", "每周一一份报告：申请人缺了什么、为什么"],
      btn: "下载报价单", b2: "与真人沟通", tm: "每个团队会问什么。",
      teams: [["invoice", "采购", ["低于联邦 15,000 美元小额采购上限", "低于旧金山 20,000 美元直接采购上限", "可用采购卡或发票付款", "W-9 表和您的供应商表格由我们填写", "不会自动续约", "您的上限更低？告诉我们，我们按上限调整试点范围"], null],
        ["lock", "信息技术与安全", ["无需安装，也不需要接入您的许可系统", "数据库和文件存储在美国，传输和存储全程加密", "员工须经多重身份验证才能访问数据", "SCIM 账号同步和可导出的审计记录", "签约前书面答复您的安全问卷", "-尚未完成：SAML 单点登录、SOC 2 Type I、GovRAMP，以及外部无障碍审计（WCAG 2.1 AA）"], ["/trust", "信任与安全"]],
        ["gavel", "法务", ["每一份申请都由人来决定，未经人工批准不提交、不发送", "您的数据绝不出售，也绝不用于训练 AI 模型", "不使用位于中国的 AI 服务商", "怎样算没有做到，会写进您的协议"], ["/ai.html", "快哉的 AI 如何工作"]],
        ["stamp", "许可中心", ["我们需要：清单和表格的链接", "该许可类型去年的退件率", "您的团队每周约一小时", "先从餐厅和食品企业开始，试点后可增加其他类型"], null]] },
    why: { h: "退件少了，您才付全款。", h2: "不为承诺买单。", rows: [["4,750 美元", "启动时支付"], ["4,750 美元", "第 90 天，仅在退件比以前少时支付"], ["100 万美元", "服务额度：如果 Odelia 没有做到，由我们承担的上限"]], p: "怎样算没有做到，会写进您的协议，并以您自己的记录衡量。服务额度用于抵扣快哉的服务，不是现金。" },
    faq: { h: "常见问题", qs: [["会取代审查员吗？", "不会。每一份申请都由审查员决定。Odelia 只帮助申请人提交完整的申请。"], ["会接入我们的许可系统吗？", "不会。试点期间，Odelia 只使用您公布的清单、表格和收费标准，您的信息技术团队无需安装或对接任何东西。"],
      ["数据存储在哪里？", "在美国。我们的数据库和文件存放在 Supabase 的美国服务器上，为我们处理数据的每一家公司都列在我们的信任页面上。"], ["怎么采购？", "大多数城市可以直接采购，用采购卡或发票付款。页面审查 2,500 美元，试点 9,500 美元，都低于联邦 15,000 美元小额采购上限和旧金山一般服务 20,000 美元的直接采购上限。书面报价就在本页，W-9 表和您的供应商表格通过邮件提供。"],
      ["90 天之后呢？", "试点结束。您先看到与基线对比的结果，再决定是否继续。不会自动续约。增加的许可类型按试点结果定价，用您惯常的方式采购：直接签约，或由我们参与投标。"], ["100 万美元承担的是什么？", "如果 Odelia 交付的成果低于您所支付的费用，我们将以服务额度承担您的使用费用，直到她做到为止，最高 100 万美元。服务额度用于抵扣快哉的服务，不是现金。怎样算没有做到，会写进您的协议，并以您自己的记录衡量。"]] },
    form: { h: "填三个空，就有人回信。", head: "圣何塞市", dear: "快哉团队：", say: "我们是{agency}，|想{pick}。|请回信到{email}。", alt: `也可发邮件至 <a href="mailto:support@placetta.com?subject=Government%20pilot">support@placetta.com</a>。`,
      blanks: { agency: ["text", "organization", "您的机构", "圣何塞市"], email: ["email", "email", "您的工作邮箱", "name@city.gov"] }, pickCap: ["选一项", "在下面选"], trayL: "您想做什么？",
      picks: [["pilot", "calendar", "试用 90 天", "试用 90 天"], ["review", "magnifier", "审查网页", "请你们审查网页"], ["question", "bubble", "问一个问题", "问一个问题"]], note: "您的问题", noteP: "我们会先从哪种许可开始？",
      end: { seal: "收讫", who: "快哉", fin: "谢谢您。", then: "我们会发邮件到 {email}，附上解答、供应商表格和开始日期。", again: "再写一封" } },
    consent: "这些信息只用于回信，绝不出售。", submit: "寄出",
    msg: { sending: "正在寄出…", err: "没有寄出去，请发邮件至 support@placetta.com。", bad: "把红线上的空填好，就能寄出了。" }, badMail: "填写您的工作邮箱，报价单就是您的。",
  },
};
export const govFaq = l => T[l].faq.qs;
export const govBody = l => {
  const g = T[l], k = l === "zh" ? 1 : 0, id = s => `${s}-${l}`, h = g.how, b = g.by, orb = `<b class="gv-who"><i class="gv-orb" aria-hidden="true"></i>Odelia</b>`;
  // three things as they look on a reviewer's desk: the applicant's own list, a question at the counter, the Monday report
  const sheet = (top, side, body) => `<div class="vs"><p class="vs-h"><b>${top}</b><span>${side}</span></p>${body}</div>`;
  const pics = [
    `<figure class="gv-vis gv-fix" role="group" aria-label="${h.docs}">${sheet(h.list[0], h.list[1], `<ul class="vs-l">${h.units.map(([a, m, gone]) => `<li${gone ? ' class="gap"' : ""}><span>${a}</span><b${gone ? ` data-gap="${h.gap}"` : ""}><i>${m}</i></b></li>`).join("")}</ul>`)}<div class="gv-say">${orb}<span class="a">${h.say}</span><span class="b" aria-live="polite">${h.done}</span><button type="button" class="gv-add" data-fix aria-pressed="false">${h.fix}</button></div></figure>`,
    `<figure class="gv-vis gv-photo"><div class="gv-chat"><p class="gv-me" lang="zh-CN">${h.ask}${h.gloss ? `<small lang="en">${h.gloss}</small>` : ""}</p><div class="gv-od">${orb}${h.ans.map(([t, lg]) => `<p lang="${lg}">${t}</p>`).join("")}<p class="gv-src">${h.src}</p></div></div></figure>`,
    `<figure class="gv-vis gv-rep" role="group" aria-label="${h.repAlt}">${sheet(h.rep, h.repSide, h.missed.map(([kind, rows]) => `<p class="vs-k">${kind}</p><ul class="vs-b">${rows.map(([t, n]) => `<li style="--n:${n / 14}"><span>${t}</span><b>${n}</b></li>`).join("")}</ul>`).join(""))}</figure>`,
  ];
  // all of them, whatever the order: the four shortest fill the first column
  if (QUOTES.length !== 11) throw new Error("government: every statement goes on the page"); const quote = ([flag, url, words, who, ql = "en"], i) => `<figure class="gq${i ? "" : " gq-1"}"><img src="/img/flags/${flag}.svg" alt="${g.q.rows[i][0]}" width="44" height="33" loading="lazy" decoding="async"><blockquote lang="${ql}" cite="${url}">“${words}”</blockquote><figcaption><b>${who}</b><span>${g.q.rows[i][1]}</span></figcaption><p class="gq-c">${g.q.rows[i][2]} <a href="${url}" rel="noopener">${g.q.src}</a></p></figure>`;
  return `<section class="pl pl-hero"><div class="gv-w pl-hero-in">
<div class="pl-tx">
<p class="gv-eye">${g.eye}</p>
<h1>${g.h1}</h1>
<p class="gv-lead">${g.lead}</p>
<div class="of-pick of" data-of id="${id("office")}">
${picker({ id: id("of"), label: g.pick, ph: g.ph, clear: g.clear })}
<p class="pk-try"><span>${g.tryL}</span>${g.tries.map(([v, t]) => `<button type="button" class="pl-chip" data-try="${v}">${t}</button>`).join("")}</p>
<div class="of-next">
<p class="of-read" data-read>${g.read}</p>
<form class="gv-quick" data-gov-quick novalidate data-bad="${g.badMail}"><label><span class="gv-sr">${g.quick.label}</span><input name="email" type="email" autocomplete="email" inputmode="email" placeholder="${g.quick.ph}" required></label><button class="gv-btn" type="submit">${g.quick.btn}</button><p class="gv-status" role="status" aria-live="polite"></p></form>
<p class="of-note">${g.note}</p>
</div>
</div>
</div>
${place({ kind: "hall", pic: "hall", w: 1320, h: 1200, alt: g.art, name: k ? "圣何塞" : "San Jose", sub: g.center, papers: EXAMPLE.slice(0, 4).map(r => [r[k], r[2 + k]]), cap: g.cap, load: ' fetchpriority="high"' })}
<ul class="gv-proof pl-proof">${g.proof.map(x => `<li>${OK}<span>${x}</span></li>`).join("")}</ul>
</div></section>
<section class="gv-sec pl gq-sec" id="${id("said")}"><div class="gv-w">
<div class="gv-head"><h2>${g.q.h} <span class="m">${g.q.h2}</span></h2><p class="gv-sub">${g.q.p}</p></div>
${quote(QUOTES[0], 0)}
<div class="gq-all" data-hscroll tabindex="0" role="group" aria-label="${g.q.aria}">
${each([1, 4, 5, 6, 2, 3, 7, 8, 9, 10], i => quote(QUOTES[i], i))}
</div>
</div></section>
<section class="gv-sec pl" id="${id("how")}"><div class="gv-w">
<div class="gv-head"><h2><span class="m">${h.h}</span> ${h.h2}</h2></div>
<ol class="gv-trio">
${each(h.items, ([t, p], i) => `<li>${pics[i]}<h3>${t}</h3><p>${p}</p></li>`)}
</ol>
<div class="pg" id="${id("pages")}">
<h3 data-pg-h>${g.pg.h}</h3>
<p class="pg-sub" data-pg-sub>${g.pg.p}</p>
<ul class="pg-list" data-pg>
${each(EXAMPLE, r => `<li><b>${r[k]}</b><span>${r[2 + k]}</span><q lang="en" translate="no" data-no-hant>${r[4]}</q><p>${g.pg.on} <a href="${r[5]}" target="_blank" rel="noopener">sanjoseca.gov</a></p></li>`)}
</ul>
<p class="pg-more"><button type="button" class="pl-chip" data-pg-more hidden>${g.pg.more}</button></p>
<p class="pg-all">${g.pg.all}</p>
</div>
</div></section>
<section class="gv-sec pl" id="${id("numbers")}"><div class="gv-w">
<div class="gv-head"><h2>${g.nu.h} <span class="m">${g.nu.h2}</span></h2></div>
<div class="nu">
<div class="nu-in">
${each(g.nu.rows, ([n, t, min, max, step, v, say]) => `<label><span>${t}</span><output data-o="${n}">${say}</output><input class="pl-range" type="range" data-n="${n}" min="${min}" max="${max}" step="${step}" value="${v}" style="--p:${((v - min) / (max - min) * 100).toFixed(1)}%"></label>`)}
<p class="gv-note">${g.nu.eg}</p>
</div>
<div class="nu-out"><p class="nu-big" aria-live="polite"><b data-nu-big>${g.nu.big}</b><span>${g.nu.per}</span></p><div class="nu-tx"><p class="nu-say" data-nu-say>${g.nu.say}</p><p class="nu-note" data-nu-note>${g.nu.note}</p></div><div class="nu-pile" data-pile aria-hidden="true"></div></div>
</div>
</div></section>
<section class="gv-sec pl" id="${id("quote")}"><div class="gv-w">
<div class="gv-head"><h2>${b.h} <span class="m">${b.h2}</span></h2></div>
<div class="by">
<div>
<div class="by-kinds" role="radiogroup" aria-label="${b.kindsL}">${b.kinds.map(([v, t], i) => `<label><input type="radio" name="${id("kind")}" value="${v}" data-kind${i ? "" : " checked"}><span>${t}</span></label>`).join("")}</div>
<div class="qt">
<div class="qt-top"><svg viewBox="0 0 2464 572" role="img" aria-label="Placetta"><use href="/guides/wordmark.svg#wm-en"/></svg><span>Placetta Inc.</span></div>
<h3>${b.quote}</h3>
<p class="qt-for">${b.for}<b data-qt-for>${b.place}</b></p>
<dl data-qt-rows>${b.rows.map(([a, v]) => `<dt>${a}</dt><dd>${v}</dd>`).join("")}</dl>
<ul data-qt-get>${b.get.map(x => `<li>${OK}<span>${x}</span></li>`).join("")}</ul>
</div>
<div class="gv-ctas"><button type="button" class="gv-btn" data-qt-get-it>${b.btn}</button><a class="gv-btn gv-ghost" href="#${id("pilot")}">${b.b2}</a></div>
<p class="gv-note gv-status" data-qt-say role="status" aria-live="polite"></p>
</div>
<div class="tm">
<h3 class="tm-h">${b.tm}</h3>
${each(b.teams, ([pic, t, lines, link], i) => `<details${i ? "" : " open"}><summary>${thing(pic)}${t}</summary><ul>${lines.map(x => x[0] === "-" ? `<li class="no">${NO}<span>${x.slice(1)}</span></li>` : `<li>${OK}<span>${x}</span></li>`).join("")}</ul>${link ? `<a class="gv-link" href="${link[0]}">${link[1]}${GO}</a>` : ""}</details>`).replace(/<details/g, '<details class="tm-d"')}
</div>
</div>
<div class="gv-pay"><h3>${g.why.h} <span class="m">${g.why.h2}</span></h3><ol>${g.why.rows.map(([n, x]) => `<li><b>${n}</b><span>${x}</span></li>`).join("")}</ol><p>${g.why.p}</p></div>
</div></section>
<section class="gv-sec" id="${id("faq")}"><div class="gv-w gv-split">
<div class="gv-split-h"><h2>${g.faq.h}</h2></div>
<div><div class="gv-faq-g">${g.faq.qs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div>
</div></section>
<section class="gv-sec pl bk-sec" id="${id("pilot")}"><div class="gv-w">
${book({ attr: "data-gov-form", id: id("bk"), ...g.form, art: page1({ kind: "hall", pic: "hall", w: 1320, h: 1200, name: k ? "圣何塞" : "San Jose", sub: g.center }), consent: g.consent, submit: g.submit, msg: g.msg,
    more: `<label class="bk-more" data-for="question" hidden><span>${g.form.note}</span><textarea name="note" rows="2" maxlength="2000" placeholder="${g.form.noteP}"></textarea></label>` })}
</div></section>`;
};
export const GOV_META = { title: "AI services for permit offices", titleZh: "面向许可部门的 AI 服务", desc: "Find your city, county or state, see which of its own permit pages Placetta has already read, and leave with a written quote: a 90-day pilot at $9,500, half of it due only if returned applications fall." };
