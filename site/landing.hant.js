/* This script runs after the page's first screen is drawn (site/late.js), which can be after the page has been parsed
   and even after it has finished loading. A listener for an event that already happened would never run, so the two
   below run their work at once when it has: after the last late script, when the loader is still running them. */
const afterLate = fn => window.placettaLate === "loading" ? addEventListener("placetta:late", fn, { once: true }) : setTimeout(fn, 0);
const whenParsed = fn => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : afterLate(fn);
const whenLoaded = fn => document.readyState === "complete" ? afterLate(fn) : addEventListener("load", fn, { once: true });
// This script can start after the visitor has already entered a box (site/late.js): a listener for "focus" added now
// would never hear it. entered(el) says whether el, or any box when el is left out, is where the typing goes now.
const entered = el => { const a = document.activeElement; return !!a && (el ? a === el : !!(a.matches && a.matches("input,textarea"))); };
/* land9 (Oct 29): sections that left the home page for /more.html. An old link to one of them (/#agencies) lands there */
(() => { const h = location.hash.slice(1), MOVED = ["studies", "csFold", "numbers", "calcFold", "plans", "prMore", "tiers", "franchise", "trust", "security", "cost", "industries", "together", "agencies", "cn", "experts"];
  if (MOVED.includes(h) && !document.getElementById(h)) location.replace("/more.html#" + h); })();
/* "You approve. Odelia files." and "Kept current after you open" are the same height, side by side or stacked, in both
   languages: each card's words take the height of the tallest, so the two pictures start and end on the same line. */
(() => { const box = document.querySelector("#how95a .feat2"); if (!box) return;
  const fit = () => { const t = [...box.querySelectorAll(":scope > .fcard > .fct")]; t.forEach(e => e.style.minHeight = "");
    const h = Math.max(...t.map(e => e.getBoundingClientRect().height)); t.forEach(e => e.style.minHeight = h + "px"); };
  fit(); new ResizeObserver(fit).observe(box);
  new MutationObserver(fit).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  document.fonts && document.fonts.ready.then(fit);
})();
/* The page's photos and the hero video can't be saved, dragged out, copied or opened in a new tab (founder, 2026-11-01).
   This only stops the browser's own menus and gestures; a screenshot or the developer tools can still take them. */
(() => { const media = t => t instanceof Element && t.closest("img,video,picture,.show-ph,#hVid");
  document.addEventListener("contextmenu", e => { if (media(e.target)) e.preventDefault(); });
  document.addEventListener("dragstart", e => { if (media(e.target)) e.preventDefault(); });
  document.addEventListener("copy", e => { const s = getSelection(); if (!s || s.isCollapsed || !e.clipboardData) return;
    for (let i = 0; i < s.rangeCount; i++) if (s.getRangeAt(i).cloneContents().querySelector("img,video,picture")) {
      e.preventDefault(); e.clipboardData.setData("text/plain", s.toString()); return; } });
})();
(() => {
/* ============ PROOF: the switchboard for every claim about customers, backers, experts and results ============
   Each flag stays false until the claim behind it is substantiated in writing and that evidence is kept on file.
   Anything that names a real person or brand (a quote, a name, a photo, a logo, a case study) also needs written
   permission from that person or brand to use their name, quote and logo, kept on file with the evidence.
   A quote from a friend, a relative, an investor or the founder's own company must also say so next to the quote.
   While a flag is false the page shows the safe version: no names, no logos, no numbers we cannot prove.
   The wording each flag unlocks is in CLAIMS, right after T. */
const PROOF = {
  customerNames: true,  // hero brand marquee, named case studies, "Customers" in the nav. Evidence: signed customer list, and each brand's written OK to use its name and logo
  testimonials: true,   // customer quotes with names, photos and logos. Evidence: each person's signed release (quote, name, photo, employer logo), proof they are a real customer, any connection disclosed in `mc`
  backersLogos: true,   // company logos and named employers in the hero line and on the backers wall. Evidence: each investor's written OK to name their employer, and each company's permission for its logo
  expertLogos: true,    // company logos beside our advisors' former employers. Evidence: each advisor's CV or written confirmation, and each company's permission for its logo
  stats31000: true,     // "31,000+ businesses since 2016", "3+ a day", "7+ a day" and the busiest-markets map legend. Evidence: records counting each business served, by date and market
  freightVolume: true,  // "3,000+ containers a year" on the freight map. Evidence: shipping records for the last 12 months
  chagee: true,         // Jackie's (Ferrari) quote and "5 months saved". Evidence: CHAGEE's written permission, and the filing and approval dates that show the 5 months
  stanford: true,       // Stefan's quote, "9 filings" and "approved in 4 months". Evidence: his signed release and the approval records
  wakimasu: true,       // Wakimasu named as a case study with its logo. Evidence: Wakimasu's written permission and the engagement on file
  blank: true,          // Blank Robotics named among the customers with its US and EU launch plan (data/more.json, each requirement from an official page). The founder said on 2026-12-04 that SoftBank, Apollo and Amazon agreed to be named as investors with the unicorn valuation (Sequoia left off), and that Jonathan is its CEO. No quote or result is claimed
  blankspace: true,     // Blankspace named as a case study with its California plan (data/more.json, each requirement from an official page). Added at the founder's ask on 2026-12-09 ("add one"); the line naming it as his company was taken off the plan, its story and its card at his ask the same evening. No quote or result is claimed
  partners: true,       // Partners section: Anthropic, NVIDIA and Google, and the IPO note. Evidence: the partnership agreements, and each company's OK to show its logo
  monthsSooner: true    // "Open months sooner" and "Brands open sooner". Evidence: before and after timelines from real openings, enough to show it is typical
};
// counted from the agency list on this page (AGG), so the number is true by construction
function agCount(){ try { return AGG.reduce((a, g) => a + g[1].length, 0); } catch(e){ return 0; } }
function agRegions(){ try { return AGG.length; } catch(e){ return 0; } }

/* ============ copy ============ */
const T = {
en:{
 "nav.how":"How it works", "nav.faq":"FAQ","nav.login":"Log in","nav.app":"Open app",
 "q.goT":"Your {m} plan","q.free":"Your plan is free. Nothing is filed without your approval.","q.goP":"Open it and Odelia fills in each one for your address: the agency, the fee, the order and how long it takes.","q.go":"Open my plan","q.goN":"Saved for {c}. Free, and nothing is filed without your approval.",
 "cta.plan":"Start for free",
 "watch.h":"Watch Odelia file a permit.","watch.sub":"The real app, on a sample tea shop: you ask, you approve, she files. 49 seconds.","watch.play":"Watch, 0:49. Play the demo","watch.len":"Watch, 0:49","watch.aria":"Odelia demo: a San Jose sign permit, asked for, approved and filed","cmp.link":"Compare with an attorney and a permit expediter","edge.h":"Every week a permit waits, you pay rent on an empty store.","edge.p":"Agencies move at their own pace. Odelia works every step at yours, for less than the people you'd hire.","edge.1n":"Minutes","edge.1k":"to your full license plan","edge.1v":"A consultant takes weeks.","edge.2n":"$149","edge.2k":"a license, charged when approved","edge.2v":"An expediter charges $2,000 to $7,500 an opening, usually in one city.","edge.3n":"24/7","edge.3k":"Odelia watches every application","edge.3v":"When a counter needs a person, our team steps in.","vis.k":"Why we exist","vis.ill":"Illustrative scenes. The permits are the real ones each project needs.","show.by":"Cleared with Placetta:","show.1q":"We're switching on 300 wind turbines in Wyoming.","show.1d":"FAA tower clearances, state siting permit and grid interconnection.","show.2q":"Opening our first US tea house in Flushing.","show.2d":"Business license, seller's permit, health permit and sign permit.","show.3q":"Upgrading 120 miles of transmission lines.","show.3d":"Utility commission certificate, federal right-of-way and environmental review.","show.4q":"Putting our family name on a storefront in Houston.","show.4d":"Assumed name filing, sign permit and certificate of occupancy.","show.5q":"Flight-testing our autonomous drones in Arizona.","show.5d":"FAA waivers, test range approvals and export control classification.","show.6q":"Our farm wants to sell to stores in three states.","show.6d":"Food facility registration, organic certification and state seller's permits.","show.7q":"Powering on a 300 MW data center in Virginia.","show.7d":"Utility agreement, generator air permit and building approvals.","show.8q":"Our restaurant closed. How do we reopen?","show.8d":"Health reinspection, fire clearance and a renewed liquor license.","show.9q":"Our first trucks come off the line in Georgia this spring.","show.9d":"Air permit, stormwater permit and occupancy for 2 million square feet.","show.10q":"Hiring our first 40 people in Texas.","show.10d":"Employer registration, workers' comp and new-hire reporting, before day one.","show.11q":"Reopening a lithium mine in Nevada.","show.11d":"Federal plan of operations, water rights and a state reclamation bond.","show.12q":"Our new plant needs to run by spring.","show.12d":"Zoning, air permit and fire marshal sign-off, on schedule.","show.13q":"Switching on 400 MW of solar in Arizona.","show.13d":"Interconnection agreement, state siting permit and county use permit.","vis.h":"We bring the world's businesses to America.","vis.p":"Every license Odelia clears is a store that opens sooner, capital that lands instead of stalling, and jobs that start in an American town.","vis.n1":"$232B","vis.s1":"foreign investment into the US in 2025","vis.n2":"$13.8B","vis.s2":"of it built or grew a business","vis.n3":"20,700","vis.s3":"new jobs planned at those businesses","vis.src":"Source: U.S. Bureau of Economic Analysis, 2025.",
 "tm.cta":"Put Odelia to work on your stores","tm.m5":"The business tax certificate renews in 30 days. The renewal is drafted.","tm.m4":"The county asked for a revised floor plan. I let the construction manager know.","tm.m3":"Filed with Santa Clara County. The receipt is saved to your drive.","tm.m2":"The health permit packet for San José is ready. Approve it and I'll hand it to our team to file.","tm.m1":"Your week ahead: 3 filings due across 2 stores. Each one is ready for review.","tm.d5":"Fri","tm.d4":"Thu","tm.d3":"Wed","tm.d2":"Tue","tm.d1":"Mon","tm.wks":"Sample week","tm.wk":"A week with Odelia","tm.v8":"Files anything you have not approved","tm.k8":"Never","tm.v7":"Approvals, signatures, agency fees and ID checks","tm.k7":"Asks you for","tm.v6":"Every license each store needs, in order, filed on time and renewed before it lapses","tm.k6":"Owns","tm.v5":"Gmail, Outlook, Slack, Google Calendar, Google Drive","tm.k5":"Works in","tm.v4":"English and Chinese","tm.k4":"Languages","tm.v3":"Always on, every time zone","tm.k3":"Hours","tm.v2":"You","tm.k2":"Reports to","tm.v1":"Permits and licenses manager","tm.k1":"Role","tm.jdt":"Odelia","tm.jd":"Role card","tm.now":"Working now: San José health permit packet","tm.r4":"Odelia","tm.r4s":"Permits and licenses","tm.r3s":"Build-out and inspections","tm.r3":"Construction manager","tm.r2s":"Sites and leases","tm.r2":"Real estate lead","tm.r1s":"Head of US expansion","tm.a1":"Y","tm.a2":"R","tm.a3":"C","tm.r1":"You","tm.sample":"Sample team","tm.team":"US expansion team","tm.sub":"Add Odelia, Placetta's AI agent, to your expansion team like any other hire. She owns permits and licenses for every store, works in the tools your team already uses, and comes to you only for what needs a person.","tm.c1h":"She joins your team","tm.c1p":"Add Odelia like any other hire. She has a seat on your expansion team and a status you can see.","tm.on":"Online","tm.t1":"Odelia joined your team","tm.t1s":"US expansion, permits and licenses","tm.c2h":"She knows her job","tm.c2p":"One role, owned end to end: every license, filed on time and renewed before it lapses.","tm.v3s":"Always on","tm.gcal":"Google Calendar","tm.gdrive":"Google Drive","tm.t2":"Never files without your approval","tm.t2s":"You sign, pay agency fees and pass ID checks","tm.c3h":"She reports in","tm.c3p":"Updates arrive where your team already talks: Slack, email and your calendar.","tm.you":"Approved. Go ahead.","tm.t3":"Renewal drafted","tm.t3s":"Business tax certificate, 30 days before it lapses","tm.h":"Your newest teammate.","hero.badge":"Licenses and permits in 92 cities worldwide",
 "brands.l":"Built for",
 "hero.sample":"See a sample plan","hero.try":"Put Odelia to work","hero.demo":"Book a demo","how.try":"Try it on your store","aria.proof":"At a glance","pf.s3":"US states covered, plus 180+ countries", "foot.disc2":"Placetta is a private company, not a government agency. Product screens and example plans use sample data. Customer results describe their own openings; your timeline depends on your city, your build-out and each agency.", "price.m.note":"Illustrative calculation, not a quote or a promise. Your rent, timeline and agency fees will differ.", "xp.note":"Our advisors previously worked at these organizations. The organizations are not affiliated with Placetta and do not endorse it.", "bk.note":"Advisors advise personally. Their former and current employers are not affiliated with Placetta and do not endorse it.", "pf.appr":"filings sent without your approval", "pf.fm":"<a href=\"/guides/\">official forms</a>, each matched word for word to the agency\u2019s own page. Last re-read {d}", "pf.lang":"languages for every plan and dashboard", "pf.ag":"government agencies we handle, across {r} regions","ag.h":"Watch Odelia work.","ag.p":"She reads your documents, checks each agency's own site, fills the forms and drafts the letters. Every value shows the words it came from, and nothing is filed until you approve.","aria.ag":"Sample agent run","ag.tag":"Sample run","ag.l1":"Read your lease and LLC filing","ag.l2":"Checked Santa Clara County and City of San José requirements","ag.l2s":"Sources: sccgov.org, sanjoseca.gov","ag.l3":"Found 8 requirements, in order, with estimated fees","ag.l4":"Filled the health permit plan check from your lease","ag.l4q":"Tenant: Qinghuan Tea House LLC","ag.l5":"Drafted the landlord consent letter","ag.l5s":"landlord-consent.docx, saved to Documents","ag.l6":"Waiting for your approval before anything is filed",
 "app.proj":"Projected opening", "app.date":"Mar 2027", "app.est":"Estimate, not a guarantee", "app.done":"approved",
 "st.q":"Queued", "st.r":"In review", "st.d":"Approved", "st.b":"Blocked",
 "cost.h":"Permits set your opening date.", "cost.big":"3 to 6 mo", "cost.bigs":"The typical permit phase for a new restaurant. One late approval holds up every step that depends on it.",
 "src":"Source",
 "months":"Month",
 "leg.r":"Month of rent, no revenue", "leg.p":"Planned opening", "leg.o":"Opened", "leg.m":"Typical range",
 "itl.f1":"Plan-check packet",
 "map.all":"Full map",
 "tea.tab1":"Tea",
 "map.fr":"Freight", "map.fs":"ways we help move goods into a new market: sea, air, rail and road", "map.subfr":"Beyond permits, we help customers get their goods into each new market, by sea, air, rail and road.",
 "foot.slogan":"The world, one yes away.",
 "fl.desc":"Map of the sea, air, rail and road routes our customers' containers travel between Asia, the Americas, Europe, the Middle East, Africa and Australia, including the Arctic route", "fl.msea":"By sea", "fl.mair":"By air", "fl.mrail":"By rail", "fl.mroad":"By road",
 "mon.k1":"changes tracked", "mon.catch":"Odelia caught this for you", "mon.new":"New", "mon.imp.time":"Deadline impact", "mon.imp.cost":"Cost impact", "mon.imp.risk":"Risk to your stores", "mon.done":"Odelia already", "mon.dn1":"Read the source", "mon.dn2":"Matched it to your markets", "mon.dn3":"Added it to your deadlines", "mon.dn4":"Wrote your next step", "mon.catchd":"Flagged when it was published, {n} before the deadline", "mon.catche":"Flagged when it was published, with the next step ready", "mon.mo":"{n} months", "mon.mo1":"1 month", "mon.k2":"need action now", "mon.k3":"days to your next deadline",
 "bel.ex":"Example plan", "case.c5":"Changes the map", "case.c6":"Decides the site",
 "aria.app":"Sample plan",
 "tea.tabs":"Tea houses", "tea.sub":"Five examples", "tea.mk":"Steps", "tea.btn":"Plan my US opening", "tea.src":"", "tea.c1":"Sets the opening date", "tea.c2":"Takes longest", "tea.c3":"Biggest risk", "tea.c4":"Every shipment",
 "app.loc":"Tianxin Village, Wuyi Mountains → first US store in San José, CA",
 "st.note":"$149 a store a month, billed yearly, for tracking, renewals and Odelia. New licenses $149, charged when approved. Turned down because of a mistake on our side, you pay nothing. Your plan preview is free.",
 "q.fine":"Free, ready in minutes. Later: $149 a store a month for tracking, renewals and Odelia, and new licenses $149, charged when approved; nothing if one is turned down because of a mistake on our side.",
 "mon.price":"Included in every monthly plan",
 "price.risk":"Not ready? Your plan preview is free: every license a store needs, with agency fees and timelines.", "price.an.l":"A store waiting on permits", "price.an.v":"$15,000<small class=\"pmper\">a month</small>", "price.an.s":"in rent, with no sales. The example store in \"The cost of waiting\".", "price.an.l2":"Placetta for one location, billed yearly", "price.an.v2":"$4,829", "price.an.s2":"One month of waiting costs more than two restaurant openings, each with a year of Placetta.", "price.m.h":"The math on waiting", "price.m.sub":"One month of waiting costs more than a restaurant opening and a full year with Odelia.", "price.m.bad":"Without Odelia", "price.m.good":"With Odelia", "price.m.s1":"Rent with no sales, for every month a permit runs late. The example store waited 8 months.", "price.m.s2":"A restaurant opening, 9 licenses at $149 and 2 plan reviews at $999 ($3,339), plus its first year on the store plan ($1,490).", "price.m.s3":"Each new license charged when it's approved, filed and tracked to approval", "price.ex.l":"A permit expediter, per restaurant", "price.ex.v":"$2,000 to $7,500", "price.ex.s":"Typical permit expediter fee per restaurant opening, before agency fees. <a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">Source: PermitPlace</a>", "price.ex.l2":"Placetta, a typical restaurant opening", "price.ex.v2":"$3,339", "price.ex.s2":"9 licenses at $149 and 2 building plan reviews at $999, each filed and tracked to approval. From Placetta's own plan for a restaurant in San José. Agency fees at cost.", "price.f1q":"Is the plan preview free?", "price.f1a":"Yes. Every license a store needs, with agency fees and timelines, costs nothing. You pay when you start the store plan or approve a filing.", "price.f2q":"Who pays government fees?", "price.f2a":"You pay each agency directly, through the payment link we send. Estimated fees are in your plan upfront.", "price.f3q":"What if a filing is rejected?", "price.f3a":"Odelia reads the agency's reason, corrects the application with you and resubmits it, and our team steps in when the agency needs a person. Nothing is filed without your approval.", "price.fine":"The store plan includes Odelia, with a monthly allowance per store. Government fees go straight to each agency at cost, and attorneys and customs brokers bill you directly.", "price.hq":"10 or more stores on the plan? Every new license is included. <a href=\"mailto:support@placetta.com?subject=Odelia%20for%20franchisors\" data-track=\"price_scale\">Book a demo</a>", "price.entry":"<b>Not ready for a plan?</b> Your plan preview is free: every license for any market, ready in minutes.",
 "bel.ya":"Approval", "bel.yf":"Filing", "bel.yr":"Rule", "bel.sa":"Granted by the agency", "bel.sf":"Odelia prepares and files it", "bel.sr":"Odelia checks you meet it", "bel.cases":"Example plans", "bel.crit2":"Sets the payout cycle", "bel.tag":"Case study", "bel.tabs":"Markets", "bel.crit":"Sets the launch date", "bel.src":"Source: ", "bel.srcs":"Sources: ", "bel.btn":"Plan my next markets",
 "mon.allm":"All markets", "mon.sample":"See a sample alert", "mon.none2":"No deadlines in this market in the next 6 months.", "mon.al.to":"To: your team", "mon.al.subj":"Action needed: {t}", "mon.al.note":"Sample alert built from a real, sourced rule change.", "mon.body3":"Every rule change in your markets, with what it means for your stores and what to do next.", "mon.app":"Placetta Monitor",
 "mbar.t":"$149 a store a month\nNew licenses $149, when approved",
 "cta.free":"Get your free plan",
 "mon.l.aff2":"Affects", "mon.due":"Deadline in {n} days", "mon.due1":"Deadline in 1 day", "mon.duet":"Deadline today", "mon.dayn":"days left", "mon.day1":"day left",
 "ts.tabs":"Stories",
 "add.btn":"New plan", "add.c1":"Company", "add.c2":"Target market", "add.c3":"Target opening", "add.c4":"Status", "add.h":"Tell us where you're opening.<br>Get your plan in minutes.", "add.mapping":"Mapping…", "add.ready":"Plan ready", "add.r1c":"Lantern Noodle Bar", "add.r1m":"Houston, TX", "add.r1d":"Jun 2027", "add.r2c":"Copperleaf Coffee", "add.r2m":"Seattle, WA", "add.r2d":"Sep 2027", "add.r3c":"Golden Ox Hot Pot", "add.r3m":"Flushing, NY", "add.r3d":"Jan 2027", "add.r4c":"Jade Bun Bakery", "add.r4m":"Irvine, CA", "add.r4d":"Opened Aug 2026", "add.s1":"Filing", "add.s2":"In review", "add.s3":"Approved", "add.s4":"Open", "add.tab":"Plans", "cmp.1h":"Consultants", "cmp.1n":"Weeks", "cmp.2n":"Months", "cmp.3n":"Minutes", "cmp.1p":"A report, weeks later, billed by the hour.", "cmp.2h":"Doing it yourself", "cmp.2p":"Months of calls, forms and rejected applications.", "cmp.3p":"A plan in minutes, filing handled, one dashboard. The plan preview is free.", "cmp.h":"Why not a law firm or consultant?", "cn.btn":"Get my plan", "cn.t":"Lease risk flagged for both teams","cn.ts":"Odelia, before the lease is signed","cn.lm1":"Shenzhen","cn.lm2":"New York","fr.r1m":"You","fr.r1r":"Head of franchising","fr.r1l":"All 7 locations","fr.r1s":"Admin","fr.r2m":"Franchisee, Flushing NY","fr.r2r":"Franchise owner","fr.r2l":"3 locations","fr.r2s":"All current","fr.r3m":"Franchisee, Irvine CA","fr.r3r":"Franchise owner","fr.r3l":"1 location","fr.r3s":"Renews in 21 days","fr.r4m":"Franchisee, Houston TX","fr.r4r":"Franchise owner","fr.r4l":"2 locations","fr.r4s":"2 certificates due","fr.r5m":"Franchisee, San José CA","fr.r5r":"Franchise owner","fr.r5l":"1 opening","fr.r5s":"9 of 12 permits","cn.h":"Headquarters in Shenzhen. Permits in New York.", "cn.p":"Your team in Shanghai or Shenzhen decides; your team in New York signs the lease. Rules change from state to state, and some states limit leases and property ownership for foreign-owned companies. Both teams see the same dashboard, in Chinese or English, with those risks flagged before anyone signs.", "cn.q":"Su Shi, Song dynasty poet", "cn.s":"Wherever the heart is at ease, that is home.", "cn.sub":"Free plan preview. New licenses $149, charged when approved", "dash.a":"Shenzhen HQ", "dash.at":"9:00 PM", "dash.b":"New York team", "dash.bt":"9:00 AM", "dash.risk":"Risk flag: review state rules on foreign-owned leases before signing", "diff.1b":"Minutes", "diff.1s":"From target market to a full plan", "diff.after":"after", "diff.before":"before", "diff.2b":"6 → 1", "diff.2s":"Offices you chase, down to one team that handles them all", "diff.h":"The difference Placetta makes", "diff.team":"Your team", "diff.with":"with", "itl.a1":"Health permit packet for Santa Clara County is ready. Submit it?", "itl.a2":"Submitted. I'll book the inspection when the county opens a slot.", "itl.b1":"The sign permit needs your landlord's authorization. Send the request to them?", "itl.b2":"Got it. Landlord requests go to you first, at every location.", "itl.f2":"Landlord letter", "itl.h":"Odelia asks before every filing, and remembers your answer", "itl.m2":"1-page doc", "itl.saved":"Saved to your playbook", "itl.u1":"Yes, submit it 👍", "itl.u2":"No, send landlord requests to me first. I'll forward them.", "qr":"QR", "trust.1":"Partner attorneys in 180+ countries", "trust.2":"Local permit expediters", "trust.1s":"Need a lawyer? We brief one and handle the rest. You just sign.", "trust.2s":"In-person filings, pick-ups and inspections, handled in the city where you open.", "trust.ap":"Your approval, every time", "trust.3s":"Nothing is filed until you approve it, and every value shows the source it came from.", "trust.3":"English and Chinese", "trust.h":"Built for trust", "wt.l":"Work together", "wt.qr":"WeChat QR code goes here before launch", "wt.r":"from day one", "you.init":"HP",
 "xp.h":"Our experts previously worked at:", "xp.all":"Show all", "xp.less":"Show fewer", "cs.plan":"See the plan", "cs.planx":"Hide the plan", "agy.n":"{n} agencies", "agy.all":"See all {n} agencies in {r}", "agy.less":"Show fewer", "agy.h":"Where we work, and every agency we handle", "agy.tf":"We file", "agy.tp":"With partners", "agy.tm":"We monitor", "agy.kf":"Placetta's agents prepare and submit it", "agy.kp":"Agents prepare it, a licensed broker, lawyer or lab files it", "agy.km":"Agents track the rules and flag every change", "agy.note":"Placetta is not a government agency, and the agencies listed here don't endorse it.", "xp.ppl":"Placetta advisors", "fr.h":"One agreement. Every location covered.","fr.sub":"Make Odelia the required compliance system in your franchise agreement. Each franchisee pays for its own stores, and headquarters sees every store's status, live.","fr.k1":"Required across your system","fr.p1":"Written into the franchise agreement, so every new and existing franchisee runs on the same standard.","fr.k2":"Franchisees pay per location","fr.p2":"$149 a month for each store. Headquarters pays nothing extra to see them all.","fr.k3":"Odelia does the work","fr.p3":"She tracks every date, fills the forms and files them. People step in only for exceptions.","fr.hq":"Brand headquarters","fr.sample":"Sample stores","fr.o1":"Franchisee: 3 stores","fr.o2":"Franchisee: 1 store","fr.o3":"Franchisee: 2 stores","fr.o4":"Opening","fr.s1":"All current","fr.s2":"Health permit renews in 21 days","fr.s3":"2 staff certificates due","fr.s4":"9 of 12 permits approved", "fr.btn":"Add franchisee", "fr.c1":"Location", "fr.c2":"Franchisee", "fr.c3":"Stores", "fr.c4":"Status", "fr.f1":"Golden Ox Group", "fr.f2":"Jade Bun LLC", "fr.f3":"Lantern Foods", "fr.s2b":"Renewal in 21 days", "fr.s3b":"2 certificates due", "fr.new":"New franchisee", "fr.h3":"Just add Odelia<br>to your franchise agreement", "fr.btn2":"Add member", "fr.m1":"Member", "fr.m2":"Role", "fr.m3":"Locations", "fr.role":"Compliance manager", "fr.locs":"All 7 locations", "fr.join":"Joining…", "fr.watch":"On duty", "in.sample":"sample", "pt.h":"Odelia works in the portals you dread.", "pt.sub":"City permit sites, county health portals, state tax accounts, customs systems. She signs in once with your OK, then does the clicking.", "pt.s1":"Signs in with your approval", "pt.s1s":"One tap from you. Your password never leaves your vault.", "pt.s2":"Fills every field from your documents", "pt.s2s":"Lease, LLC filing and floor plan, each value linked to where it came from.", "pt.s3":"Submits, saves the receipt, follows up", "pt.s3s":"Nothing is submitted until you say so.", "pt.url":"City permit portal", "pt.form":"Food facility plan check application", "pt.sign":"Odelia signed in with your approval", "pt.f1":"Business name", "pt.f2":"Site address", "pt.f3":"Seats", "pt.f4":"Floor plan", "pt.submit":"Submit application", "pt.t":"Submitted. Receipt saved.", "pt.ts":"I'll follow up with the county on Thursday.", "pt.note":"Sample run with sample data.", "pt.s4":"Remembers your answer", "pt.s4s":"Tell her once that landlord letters go to you first, and she does it that way at every store.", "jb.h":"Give Odelia a job.", "jb.sub":"Start with one role. Add more as you open more stores.", "jb.1":"New store permits", "jb.1p":"Maps every permit for each opening, files them in order, and chases the agencies.", "jb.1c":"San José, 9 of 12 approved", "jb.2":"Renewals", "jb.2p":"Renews every license before it lapses, at every store.", "jb.2c":"Health permit due in 21 days", "jb.3":"Customs and imports", "jb.3p":"Importer filings, bonds and prior notices for every shipment.", "jb.3c":"Shipment 14 cleared", "jb.4":"Hiring paperwork", "jb.4p":"Payroll accounts, labor posters and staff certificates.", "jb.4c":"2 food handler cards due", "jb.5":"Rule monitor", "jb.5p":"Watches every market and tells you what to do next.", "jb.5c":"13 changes tracked", "jb.6":"Your own job", "jb.6p":"Show Odelia once how you handle something. She does it that way at every store.", "jb.6c":"Saved to your playbook", "in.gm":"Game studios", "in.gmp":"Entity and payroll registration, sales tax on digital goods, ESRB age ratings, children's privacy and in-game purchase rules.", "in.tkp":"Entity registration, payroll and sales tax for SaaS, privacy notices, office permits.", "in.mfp":"Air and stormwater permits, building and zoning approvals, workplace safety records.", "in.btp":"FDA facility registration, product listings, label review, sales tax.", "in.hcp":"FDA establishment registration, device listings, state licenses, lab certificates.", "in.avp":"Dealer licenses and bonds, charger permits, battery shipping registration.", "in.tk":"Technology", "in.mf":"Manufacturing", "in.bt":"Beauty and personal care", "in.hc":"Healthcare and life sciences", "in.av":"Automotive and EV", "fr.cap":"$149 per store a month, paid by each franchisee. Headquarters sees every store for free.", "fr.h2":"One agreement.<br>Every location covered.", "fr.sub2":"Written into your franchise agreement. Franchisees pay $149 per store a month, and headquarters sees every store, live.", "fr.n1":"per location a month. Each franchisee pays for its own stores.", "fr.n2":"for headquarters to see every store, live", "fr.n3":"standard, written into your franchise agreement", "fr.t1":"Irvine renewal drafted", "fr.t1s":"Health permit, sent to the franchisee to approve", "fr.tot":"locations", "fr.l1":"current", "fr.l2":"due soon", "fr.l3":"opening", "fr.a1":"Next renewal Mar 2027", "fr.a2":"Odelia drafted the renewal", "fr.a3":"Odelia reminded the franchisee","in.h":"Built for every brand entering the US.","in.sub":"Whether you open a store, an office or a factory, Odelia knows the filings your industry needs, city by city and shipment by shipment.","in.r":"Food and beverage","in.rp":"Health permits, food handler certificates, hood and pest service proof, inspections.","in.s":"Retail","in.sp":"Business licenses, sign and occupancy permits, sales tax registration, renewals.","in.f":"Home and furniture","in.fp":"Importer registration, customs bond, product safety certificates, flammability and state furniture licenses.","in.c":"Consumer goods","in.cp":"Importer and FDA registrations, product certificates, packaging and label rules.","in.w":"Logistics and warehousing","in.wp":"Fire and storage permits, hazardous materials plans, freight and customs filings.","hero.h1":"Meet Odelia,<br><em>the compliance agent for brands entering the&nbsp;US.</em>",
 "fqr.t":"Prefer WeChat? Scan to add Placetta.", "wt.qr":"Scan to open Placetta on your phone",
 "q.wc":"Prefer WeChat? Scan to add Placetta.",
 "mon.cnt2":"{n} tracked", "mon.dl6":"Next 6 months", "mon.d1":"1 day", "mon.dn":"{n} days",
 "final.h":"<span class=\"l1\">Stop paying rent on an empty store.</span><span class=\"l2\">Hire Odelia.</span>",
 "map.any":"Choose a market", "map.anyus":"Choose a state", "map.q":"Search countries and regions", "map.qus":"Search states", "map.none":"No match. Try another name.",
 "mon.i.high":"High", "mon.i.med":"Medium", "mon.i.low":"Watch", "mon.l.means":"What it means for you", "mon.l.next":"What to do next", "mon.plan":"Get a plan for {m}", "mon.dl":"Upcoming deadlines", "mon.alert":"Get alerts for my markets", "mon.live":"Live feed, every change linked to its source", "mon.all":"See all {n} changes",
 "mon.f.all":"All", "mon.f.pol":"Politics and trade", "mon.f.reg":"Regulation", "mon.f.lab":"Labor", "mon.f.ind":"Industry", "mon.lv.high":"High impact", "mon.lv.med":"Medium impact", "mon.lv.low":"Watch", "mon.today":"Today", "mon.note":"Summaries for information only, not legal advice. Each item links to its source.",
 "app.reqs":"Requirements", "app.rep":"You need 8 licenses and permits, from the state, the county and the city. Here they are in the order to file.", "app.cmp":"Reply to Odelia",
 "hw.wals":"San José, CA",
 "foot.disc":"Placetta is not a law firm and does not provide legal advice. Where a step requires a licensed attorney or customs broker, you engage one directly.",
 "bp.n":"N", "bp.bar":"TEA BAR, SERVICE COUNTER", "bp.prep":"PREP, 3-COMP SINK", "bp.seat":"SEATING, OCC. LOAD 34", "bp.rr":"RR, ADA", "bp.entry":"ENTRY, EXIT", "bp.title":"A-101  TENANT IMPROVEMENT  QINGHUAN TEA HOUSE",
 "demo.brand":"Qinghuan Tea House",
 "itl.m1":"14-page PDF",
 "q.siteph":"brand.com",
 "aria.map":"Map", "aria.restart":"Restart", "aria.pause":"Pause", "aria.play":"Play", "aria.brands":"Industries", "aria.lang":"Language", "aria.nav":"Primary", "menu.open":"Menu", "menu.close":"Close menu", "menu.aria":"Site menu", "aria.close":"Close", "aria.back":"Back",
 "price.h":"One plan per store.", "cmp.h":"Three ways to open a store.", "cmp.sub":"Every opening needs the same licenses. What changes is who finds them, who files them and who remembers to renew them.", "cmp.a":"Doing it yourself", "cmp.a.1":"Weeks on agency websites to work out what you need", "cmp.a.2":"One agency at a time, in whatever order you find them", "cmp.a.3":"Renewal dates kept in a spreadsheet, if anywhere", "cmp.a.4":"English only, and the rules change without notice", "cmp.b":"A permit expediter", "cmp.b.1":"Quoted per job, often per filing", "cmp.b.2":"Usually one city, so every new market means a new firm", "cmp.b.3":"The work often ends on opening day", "cmp.b.4":"Updates by phone and email", "cmp.c":"Placetta", "cmp.c.1":"Every license mapped in minutes, each one linked to the agency's own page", "cmp.c.2":"Federal to city, in the order agencies require, for every location", "cmp.c.3":"Renewals, inspections and rule changes tracked for as long as you're open", "cmp.c.4":"English or Chinese, and nothing is filed until you approve it",
 "brand":"Placetta",
 "cost.s1b":"3 to 6 months", "cost.s1s":"The typical permit phase for a new restaurant", "cost.s2b":"8 months instead of 2", "cost.s2s":"One Sacramento restaurant's wait, at an estimated cost of $1M", "cost.s3s":"New state and local laws passed every year", "cost.s3src":"Source: Gusto", "cost.cap":"in rent paid before your first sale, waiting on {m} months of permits",
 "calc.l":"Your monthly rent", "calc.r":"Rent paid with zero revenue", "calc.mo":"months", "calc.n":"Rent alone, before payroll, build-out and lost sales.",
 "cm.k":"Our commitments",
 "cm.h":"What you can hold us to.",
 "cm.sub":"Four promises, each one you can check.",
 "sec.k":"Security","sec.d":"Details","sec.a":"Open the Trust Center",
 "sec.n":"Our database and hosting providers each hold a SOC 2 Type 2 report and ISO 27001 certification.",
 "ft.k":"Product","ft.h":"Every license, handled in one place.",
 "ft.sub":"Licenses, permits, trademarks, EIN and ITIN: Odelia fills each on the agency's own form. For a patent, she lays out every step and fee, and the inventor files it in their own name.",
 "ft.1h":"Today's one thing","ft.1p":"Open the dashboard and see what needs you now, with the day it is due.",
 "ft.2h":"The agency's own form, filled","ft.2p":"Odelia opens the agency's form with your records already on it, and asks only for what is missing.","ft.2go":"Fill in yours, free",
 "ft.3h":"Every license and renewal","ft.3p":"One list for every store, with who has it and what happens next.",
 "ft.4h":"A report you can hand over","ft.4p":"Download it as a PDF or a spreadsheet for a landlord, a lender or headquarters.",
 "cm.1h":"Every rule has a source.",
 "cm.1p":"Odelia states a requirement only with the agency's own sentence and page, re-read every night. When she can\'t confirm one, she tells you who to ask.",
 "cm.1l":"See three sources",
 "cm.2h":"You approve every filing.",
 "cm.2p":"Nothing is filed, paid or sent until you say yes, and every action is on a record your team can export.",
 "cm.2l":"How approvals work",
 "cm.3h":"Our mistake, our cost.",
 "cm.3p":"If a filing is turned down because of a mistake on our side, you pay nothing for it, and we pay back the agency's fee it cost you, in money, not credit.",
 "cm.3l":"See pricing",
 "cm.4h":"Security, stated plainly.",
 "cm.4p":"Two-step sign-in, encryption in transit and at rest, and audit logs.",
 "cm.4l":"Trust Center",
 "crew.h":"One Odelia for every store.",
 "crew.sub":"Open in five cities and each store gets its own Odelia, working that city's rules. You see all of them in one place.",
 "how.h":"Mapped by Odelia. Filed by Odelia.",
 "lm.plan":"Plan", "lm.wallet":"Renewal calendar",
 "st.label":"Where are you opening?", "st.ph":"Where are you opening? e.g. Los Angeles", "st.btn":"Start for free",
 "q.step":"Step {n} of {t}", "q.0t":"Where are you opening?", "q.0s":"A city and state, or a country. Three quick questions, under a minute.", "q.0ph":"e.g. Los Angeles, CA", "q.1t":"What are you opening?", "q.1a":"Industry", "q.1b":"Headquarters", "q.1ph":"Which country?", "q.2t":"When, and how many?", "q.2a":"Target opening", "q.2b":"Locations in the next 12 months", "q.3t":"Where should we send your plan?", "q.prev":"Your {m} plan will cover", "q.prevn":"The final list depends on your address and build-out.", "q.email":"Email", "q.wechat":"WeChat", "q.emailph":"name@company.com", "q.wechatph":"Your WeChat ID", "q.plang":"Plan language", "q.opt":"Add company details (optional)", "q.company":"Company", "q.site":"Website", "q.next":"Continue", "q.send":"Send me my plan", "q.slip":"Did you mean {m}?", "q.errEmail":"Enter an email like name@company.com.", "q.errWechat":"Enter your WeChat ID (at least 5 characters).", "q.leaveT":"Leave before you get your plan?", "q.leaveP":"Your answers are saved on this device. You're {n} away from your plan.", "q.one":"one step", "q.many":"{n} steps", "q.keep":"Keep going", "q.leave":"Leave",
 "resume":"Finish your {m} plan",
 "mbar.r":"Finish your plan, step {n} of 4", "mbar.b":"Get my plan", "mbar.rb":"Continue",
 "map.h":"Where we work", "map.sub":"From São Paulo to Nairobi to Kuala Lumpur, one team files the paperwork. Pick a market to see what opening there takes.", "map.us":"United States", "map.world":"Worldwide", "map.s1":"US states covered", "map.s2":"countries and territories covered", "map.desc":"Map of markets where Placetta handles compliance", "map.pick":"Choose a market", "map.prompt":"Pick a state or country to start a plan there.", "map.go":"Get your free plan for {m}", "map.t1":"Deepest coverage", "map.t2":"Full coverage", "map.t3":"Growing coverage", "map.t4":"Covered",
 "faq.h":"Questions", "faq.talk":"Talk to a person on our team, in English or Chinese.",
 "foot.pricing":"Pricing", "foot.guides":"License guides", "foot.privacy":"Privacy policy", "foot.terms":"Terms & conditions", "foot.wechat":"WeChat", "foot.made":"Designed in USA", "foot.prefsrc":"Add to Preferred Sources", "vz.nav":"Visas", "vz.get":"Get a visa", "vz.getd":"Tourist or business, to every country and territory. Odelia prepares it the minute you pay, with no account.", "vz.tog":"Where can we all go?", "vz.togd":"Add your friends' passports and see where none of you needs a visa.", "vz.pop":"Popular", "vz.all":"Every destination", "vz.vn":"Vietnam", "vz.cn":"China", "vz.in":"India", "vz.tr":"Türkiye", "vz.ph":"Philippines", "vz.ke":"Kenya", "foot.cp":"Placetta © 2016–2027", "foot.official":"An official website of Placetta",
 "nav.cases":"Examples",
 "st.phs":"City or state",
 "cost.sub":"One permit running late moves the whole opening, and the rules keep changing while you wait.",
 "how.sub":"Odelia, Placetta's AI agent, finds every license, permit and registration your business needs and prepares each application. You approve, and it's filed, tracked and renewed.",
 "app.sample":"Sample plan",
 "f1.h":"Every license, mapped", "f1.p":"Federal to city, in the order they run, with timelines and estimated agency fees.", "f1.t":"Plan ready", "f1.ts":"8 requirements, in order, with estimated fees",
 "cat.entity":"Entity formation", "cat.license":"Business licenses and tax", "cat.health":"Health permits", "cat.fire":"Fire and building permits", "cat.sign":"Sign permits", "cat.liquor":"Liquor licenses", "cat.zoning":"Zoning and occupancy", "cat.renew":"Renewals and regulatory changes",
 "f2.h":"You approve. Odelia files.", "f2.p":"Nothing is filed until you say so. Odelia submits each approved application, and our team steps in when an agency needs a person.", "f2.from":"Odelia, Placetta agent", "f2.m":"The health permit packet for Santa Clara County is ready for your review.", "f2.ok":"Approve", "f2.ch":"Request changes", "f2.t":"Filed by Odelia", "f2.ts":"Santa Clara County, just now",
 "f3.h":"Kept current after you open", "f3.p":"Renewal dates, inspections and rule changes, tracked for every location.", "f3.r1":"Health permit", "f3.r1d":"Due in 30 days", "f3.r2":"Business tax certificate", "f3.r2d":"Renews Jan 2027", "f3.r3":"Fire inspection", "f3.r3d":"Due Jun 2027", "f3.r4":"New city rule on menu labels", "f3.r4d":"Action needed", "f3.t":"Health permit renewal filed", "f3.ts":"Santa Clara County DEH, just now",
 "feat.note":"Product screens show sample data.",
 "mon.h2":"Rules change after you open.<br>We tell you what to do.",
 "proof.h":"See the plan before you sign the lease.", "wak.crit":"Sets the opening date", "bk.h":"Advised by operators who built at", "bk.more":"Show all {n}", "bk.less":"Show fewer", "bk.hero":"Advised by operators from top AI, tech and finance companies", "sec.h":"Security", "sec.link":"Read our privacy policy", "sec.1":"Agency logins encrypted in a vault", "sec.2":"Every use of a login is logged", "sec.3":"A full audit trail of every action", "sec.4":"Nothing filed, paid or sent without your approval", "sec.5":"Payments run through Stripe, and we never see full card numbers", "sec.6":"We never sell your content or use it to train AI models", "proof.sub":"Example plans for businesses like yours, built from official sources. Each one cites the agencies and laws behind it.",
 "price.promise":"Every license, permit and certificate a store can't open or sell without, mapped, filed with your approval and tracked for renewal.", "price.sub":"$149 a store a month on the store plan, billed yearly. Each new license $149 when it's approved, or $999 for a liquor license, building plan review or an import permit. If one is turned down because of a mistake on our side, you pay nothing. Each franchisee pays for its own stores.",
 "faq.sub":"Something else? Email <a href=\"mailto:support@placetta.com\">support@placetta.com</a>."
},
zh:{
 "nav.how":"運作方式", "nav.faq":"常見問題","nav.login":"登錄","nav.app":"進入應用",
 "q.goT":"您的{m}開店計劃","q.free":"計劃免費。未經您批准，不會提交任何申請。","q.goP":"打開後，Odelia 會按您的地址逐項補全：主管機構、費用、順序和所需時間。","q.go":"打開我的計劃","q.goN":"已保存到 {c}。免費，未經您批准不會提交任何申請。",
 "cta.plan":"免費開始",
 "watch.h":"看 Odelia 辦一份許可。","watch.sub":"真實的應用，演示用的示例茶飲店：您提問、您批准，她來提交。49 秒。","watch.play":"觀看，0:49。播放演示","watch.len":"觀看，0:49","watch.aria":"Odelia 演示：一份聖何塞招牌許可，從提問、批准到提交","cmp.link":"對比律師和許可代辦","edge.h":"許可每拖一週，您就為一間空店多付一週房租。","edge.p":"政府機構有自己的節奏。Odelia 按您的節奏推進每一步，費用比您請的人更低。","edge.1n":"幾分鐘","edge.1k":"拿到完整的執照清單","edge.1v":"顧問要幾周。","edge.2n":"$149","edge.2k":"每張執照，獲批時才收費","edge.2v":"許可代辦每次開店收 $2,000 至 $7,500，通常只做一個城市。","edge.3n":"24/7","edge.3k":"Odelia 全天跟進每一份申請","edge.3v":"需要有人去窗口辦理時，我們的團隊出面。","vis.k":"我們為何存在","vis.ill":"示意場景。許可都是每個項目真正需要的那些。","show.by":"Placetta 辦妥：","show.1q":"我們要在懷俄明啟用 300 颱風力發電機。","show.1d":"FAA 高塔許可、州選址許可和電網併網。","show.2q":"在法拉盛開我們在美國的第一家茶館。","show.2d":"營業執照、銷售許可、衛生許可和招牌許可。","show.3q":"升級 120 英里輸電線路。","show.3d":"公用事業委員會許可、聯邦路權和環境審查。","show.4q":"把我們家的名字掛上休斯頓的店面。","show.4d":"商號登記、招牌許可和佔用證書。","show.5q":"在亞利桑那試飛我們的自主無人機。","show.5d":"FAA 豁免、試飛場審批和出口管制分類。","show.6q":"我們的農場想把產品賣進三個州的商店。","show.6d":"食品設施註冊、有機認證和各州銷售許可。","show.7q":"在弗吉尼亞啟用一座 300 兆瓦的數據中心。","show.7d":"電力協議、發電機空氣許可和建築審批。","show.8q":"我們的餐廳關門了，怎麼重新開業？","show.8d":"衛生複檢、消防許可和續期的酒類執照。","show.9q":"今年春天，我們在佐治亞的第一批卡車下線。","show.9d":"空氣許可、雨水許可和 200 萬平方英尺的佔用證書。","show.10q":"在德州招聘我們的前 40 名員工。","show.10d":"僱主登記、工傷保險和新員工申報，第一天之前辦好。","show.11q":"在內華達重啟一座鋰礦。","show.11d":"聯邦作業計劃、水權和州復墾保證金。","show.12q":"我們的新工廠必須在春天前投產。","show.12d":"分區、空氣許可和消防驗收，按期完成。","show.13q":"在亞利桑那接通 400 兆瓦太陽能。","show.13d":"併網協議、州選址許可和縣用地許可。","vis.h":"我們把世界的企業帶到美國。","vis.p":"Odelia 辦下的每一張執照，都意味著一家門店更早開業、一筆資本真正落地而不是卡在手續裡、一座美國小城多了幾份工作。","vis.n1":"2,322 億美元","vis.s1":"2025 年外國投資者投入美國","vis.n2":"138 億美元","vis.s2":"用於新建或擴建企業","vis.n3":"20,700","vis.s3":"這些企業計劃新增的崗位","vis.src":"來源：美國經濟分析局，2025 年。",
 "tm.cta":"讓 Odelia 為您的門店工作","tm.m5":"營業稅證書 30 天後到期，續期申請已起草。","tm.m4":"縣政府要求提供修改後的平面圖，我已通知工程經理。","tm.m3":"已向聖克拉拉縣提交，回執已保存到您的雲端硬盤。","tm.m2":"聖何塞衛生許可申請材料已準備好。您確認後，我會交給團隊提交。","tm.m1":"本週安排：2 家門店共有 3 項申請到期，均已準備好供您審閱。","tm.d5":"週五","tm.d4":"週四","tm.d3":"週三","tm.d2":"週二","tm.d1":"週一","tm.wks":"示例一週","tm.wk":"與 Odelia 共事的一週","tm.v8":"提交任何未經您確認的申請","tm.k8":"絕不","tm.v7":"確認、簽名、政府費用和身份核驗","tm.k7":"需要您提供","tm.v6":"每家門店所需的每一項證照，按順序按時提交，到期前完成續期","tm.k6":"負責","tm.v5":"Gmail、Outlook、Slack、Google 日曆、Google 雲端硬盤","tm.k5":"工作工具","tm.v4":"中文和英文","tm.k4":"語言","tm.v3":"全天候，覆蓋所有時區","tm.k3":"工作時間","tm.v2":"您","tm.k2":"彙報對象","tm.v1":"許可與證照經理","tm.k1":"崗位","tm.jdt":"Odelia","tm.jd":"崗位卡","tm.now":"正在處理：聖何塞衛生許可申請材料","tm.r4":"Odelia","tm.r4s":"許可與證照","tm.r3s":"裝修與驗收","tm.r3":"工程經理","tm.r2s":"選址與租約","tm.r2":"選址負責人","tm.r1s":"美國拓展負責人","tm.a1":"您","tm.a2":"址","tm.a3":"工","tm.r1":"您","tm.sample":"示例團隊","tm.team":"美國拓展團隊","tm.sub":"像招聘新同事一樣，把快哉的 AI 智能代理 Odelia 加入您的拓展團隊。她負責每家門店的許可與證照，在團隊現有的工具裡工作，只有需要真人處理的事才會找您。","tm.c1h":"她加入您的團隊","tm.c1p":"像招聘新同事一樣加入 Odelia。她在您的拓展團隊中有自己的位置，工作狀態一目瞭然。","tm.on":"在線","tm.t1":"Odelia 已加入您的團隊","tm.t1s":"美國拓展，許可與證照","tm.c2h":"她清楚自己的職責","tm.c2p":"一個崗位，從頭負責到底：每一項證照按時提交，到期前完成續期。","tm.v3s":"全天候","tm.gcal":"Google 日曆","tm.gdrive":"Google 雲端硬盤","tm.t2":"未經您確認，絕不提交","tm.t2s":"簽名、政府費用和身份核驗由您完成","tm.c3h":"她主動向您彙報","tm.c3p":"進展直接發到團隊已在用的地方：Slack、郵件和日曆。","tm.you":"確認，提交吧。","tm.t3":"續期申請已起草","tm.t3s":"營業稅證書，到期前 30 天","tm.h":"您團隊的新成員。","hero.badge":"執照與許可，覆蓋全球 92 座城市",
 "brands.l":"適用於",
 "hero.sample":"查看示例計劃","hero.try":"讓 Odelia 開始工作","hero.demo":"預約演示","how.try":"用您的門店試一試","aria.proof":"概覽","pf.s3":"個美國州全覆蓋，另有 180 多個國家和地區", "foot.disc2":"快哉是一傢俬營公司，不是政府機構。產品界面與示例計劃使用示例數據。客戶成果描述的是其各自門店的開業經歷；您的時間線取決於所在城市、裝修工程和各機構的審批。", "price.m.note":"示意計算，並非報價或承諾。您的房租、時間和政府規費會有所不同。", "xp.note":"我們的顧問曾任職於上述機構。這些機構與快哉無關聯，也不為快哉背書。", "bk.note":"顧問均以個人身份提供建議。其曾任職或現任職的公司與快哉無關聯，也不為快哉背書。", "pf.appr":"份未經您批准而提交的申請", "pf.fm":"張<a href=\"/guides/\">官方表格</a>，每張都逐字核對過政府機構官網原文。最近一次重讀：{d}", "pf.lang":"種語言，每份計劃和看板都能用", "pf.ag":"個政府機構由我們辦理，覆蓋 {r} 個地區","ag.h":"看 Odelia 如何工作。","ag.p":"她讀取您的文件，查詢各政府機構的官方網站，填寫表格並起草信函。每一項數據都標明出處原文，未經您確認不會提交任何申請。","aria.ag":"智能代理運行示例","ag.tag":"運行示例","ag.l1":"已讀取您的租約和 LLC 註冊文件","ag.l2":"已核對聖克拉拉縣和聖何塞市的要求","ag.l2s":"來源：sccgov.org、sanjoseca.gov","ag.l3":"找到 8 項要求，已排序並附預估費用","ag.l4":"已根據租約填寫衛生許可圖紙審查申請","ag.l4q":"租戶：Qinghuan Tea House LLC","ag.l5":"已起草房東同意函","ag.l5s":"landlord-consent.docx，已保存到文件","ag.l6":"等待您的確認，確認前不會提交任何申請",
 "app.proj":"預計開業", "app.date":"2027年3月", "app.est":"預估時間，非承諾", "app.done":"已批准",
 "st.q":"排隊中", "st.r":"審核中", "st.d":"已批准", "st.b":"受阻",
 "cost.h":"開業日期，由許可決定。", "cost.big":"3 至 6 個月", "cost.bigs":"新餐廳常見的許可審批週期。一項審批晚了，依賴它的每一步都得跟著等。",
 "src":"來源",
 "months":"月份",
 "leg.r":"付房租、無收入的月份", "leg.p":"原計劃開業", "leg.o":"開業", "leg.m":"常見區間",
 "itl.f1":"圖紙審查材料",
 "map.all":"查看全圖",
 "tea.tab1":"茶企",
 "map.fr":"跨境貨運", "map.fs":"種運輸方式：海運、空運、鐵路和公路，協助把貨物運進新市場", "map.subfr":"除了辦理許可，我們還協助客戶把貨物運進每個新市場，海陸空鐵皆可。",
 "foot.slogan":"一點浩然氣，千里快哉風。",
 "fl.desc":"客戶貨櫃經海運、空運、鐵路和公路往返於亞洲、美洲、歐洲、中東、非洲和澳洲之間的路線地圖，包括北極航線", "fl.msea":"海運", "fl.mair":"空運", "fl.mrail":"鐵路", "fl.mroad":"公路",
 "mon.k1":"項變化正在跟蹤", "mon.catch":"Odelia 為您發現了這項變化", "mon.new":"新", "mon.imp.time":"時間影響", "mon.imp.cost":"成本影響", "mon.imp.risk":"門店風險", "mon.done":"Odelia 已經", "mon.dn1":"讀完原始來源", "mon.dn2":"匹配到您的市場", "mon.dn3":"加入了截止日期", "mon.dn4":"寫好了下一步", "mon.catchd":"發佈當天即已標記，距截止日還有{n}", "mon.catche":"發佈當天即已標記，下一步已準備好", "mon.mo":"{n}個月", "mon.mo1":"1個月", "mon.k2":"項需要立即處理", "mon.k3":"天后到達下一個截止日",
 "bel.ex":"示例方案", "case.c5":"改變選址", "case.c6":"決定選址",
 "aria.app":"示例開店計劃",
 "tea.tabs":"茶企", "tea.sub":"五個示例", "tea.mk":"環節", "tea.btn":"規劃我的美國開店", "tea.src":"", "tea.c1":"決定開業時間", "tea.c2":"耗時最長", "tea.c3":"風險最大", "tea.c4":"每次發貨",
 "app.loc":"武夷山天心村 → 加州聖何塞首家美國門店",
 "st.note":"門店方案每家門店每月 149 美元，按年計費，含跟蹤、續期與 Odelia。新執照每項 149 美元，獲批時收取；如因我們的失誤被退回，您無需付費。計劃預覽免費。",
 "q.fine":"免費，幾分鐘即可生成。之後：門店方案每家門店每月 149 美元，含跟蹤、續期與 Odelia；新執照每項 149 美元，獲批時收取；如因我們的失誤被退回，您無需付費。",
 "mon.price":"所有月度方案均包含",
 "price.risk":"還沒準備好？計劃預覽免費：門店所需的每一項執照，附機構規費與時間。", "price.an.l":"一家等待許可的門店", "price.an.v":"15,000 美元<small class=\"pmper\">每月</small>", "price.an.s":"房租照付，卻沒有營業收入（即“等待的代價”中的示例門店）。", "price.an.l2":"快哉單店套餐，按年計費", "price.an.v2":"4,829 美元", "price.an.s2":"多等一個月的損失，超過兩家餐廳開業再各加一年快哉的費用。", "price.m.h":"等待的賬單", "price.m.sub":"多等一個月的房租，就超過一家餐廳開業加上一整年 Odelia 的費用。", "price.m.bad":"沒有 Odelia", "price.m.good":"有 Odelia", "price.m.s1":"許可每晚一個月，就多付一個月沒有營業收入的房租。示例門店等了 8 個月。", "price.m.s2":"一家餐廳開業：9 項執照每項 149 美元，2 項圖紙審查每項 999 美元（3,339 美元），加上首年門店方案（1,490 美元）。", "price.m.s3":"每項新執照在獲批時收費，提交併跟蹤至獲批", "price.ex.l":"許可代辦公司，每家餐廳", "price.ex.v":"2,000 至 7,500 美元", "price.ex.s":"許可代辦公司的常見收費，每家餐廳一次開店，不含政府規費。<a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">來源：PermitPlace</a>", "price.ex.l2":"快哉，一次典型的餐廳開業", "price.ex.v2":"3,339 美元", "price.ex.s2":"9 項執照每項 149 美元，2 項建築圖紙審查每項 999 美元，逐項提交併跟蹤至獲批。依據快哉為聖何塞一家餐廳制定的計劃。機構規費按實際金額。", "price.f1q":"計劃預覽免費嗎？", "price.f1a":"免費。門店所需的每一項執照，附機構規費與時間，不收任何費用。開通門店方案或批准申報時才付費。", "price.f2q":"政府規費由誰支付？", "price.f2a":"由您通過我們發送的付款鏈接直接支付給各機構。預估費用會提前列在計劃中。", "price.f3q":"申請被退回怎麼辦？", "price.f3a":"Odelia 會讀取機構給出的原因，與您一起修正後重新提交；如機構需要專人處理，由我們的團隊接手。未經您批准，不會提交任何申請。", "price.fine":"門店方案包含 Odelia，每家門店每月有額度。政府規費按實際金額直接支付給各機構，律師和報關行直接向您收費。", "price.hq":"方案內有 10 家及以上門店？每項新執照全部包含。<a href=\"mailto:support@placetta.com?subject=Odelia%20for%20franchisors\" data-track=\"price_scale\">預約演示</a>", "price.entry":"<b>還沒準備好訂閱？</b>計劃預覽免費：任一市場的全部執照，幾分鐘即可生成。",
 "bel.ya":"審批", "bel.yf":"備案", "bel.yr":"合規", "bel.sa":"由機構批准", "bel.sf":"Odelia 準備並提交", "bel.sr":"Odelia 核對是否達標", "bel.cases":"示例方案", "bel.crit2":"決定付款週期", "bel.tag":"客戶案例", "bel.tabs":"市場", "bel.crit":"決定上線時間", "bel.src":"來源：", "bel.srcs":"來源：", "bel.btn":"規劃我的下一個市場",
 "mon.allm":"全部市場", "mon.sample":"查看提醒示例", "mon.none2":"該市場未來 6 個月沒有截止日期。", "mon.al.to":"收件人：您的團隊", "mon.al.subj":"需要處理：{t}", "mon.al.note":"示例提醒，內容來自真實且附來源的規則變化。", "mon.body3":"您所在市場的每項規則變化，附上對門店的影響和下一步建議。", "mon.app":"快哉監測",
 "mbar.t":"每家門店每月 149 美元\n新執照獲批時 149 美元",
 "cta.free":"獲取免費開店計劃",
 "mon.l.aff2":"涉及", "mon.due":"距截止還有 {n} 天", "mon.due1":"距截止還有 1 天", "mon.duet":"今天截止", "mon.dayn":"天后截止", "mon.day1":"天后截止",
 "ts.tabs":"故事",
 "add.btn":"新建計劃", "add.c1":"公司", "add.c2":"目標市場", "add.c3":"目標開業", "add.c4":"狀態", "add.h":"告訴我們您在哪裡開店，<br>幾分鐘拿到計劃。", "add.mapping":"生成中…", "add.ready":"計劃已就緒", "add.r1c":"燈籠麵館", "add.r1m":"得州休斯頓", "add.r1d":"2027年6月", "add.r2c":"銅葉咖啡", "add.r2m":"華盛頓州西雅圖", "add.r2d":"2027年9月", "add.r3c":"金牛火鍋", "add.r3m":"紐約法拉盛", "add.r3d":"2027年1月", "add.r4c":"玉包烘焙", "add.r4m":"加州爾灣", "add.r4d":"2026年8月已開業", "add.s1":"申報中", "add.s2":"審核中", "add.s3":"已批准", "add.s4":"已開業", "add.tab":"開店計劃", "cmp.1h":"諮詢顧問", "cmp.1n":"幾周", "cmp.2n":"幾個月", "cmp.3n":"幾分鐘", "cmp.1p":"幾周後交一份報告，按小時計費。", "cmp.2h":"自己辦理", "cmp.2p":"數月的電話、表格和被退回的申請。", "cmp.3p":"幾分鐘出計劃，代辦申報，一個看板。計劃預覽免費。", "cmp.h":"為什麼不找律所或顧問？", "cn.btn":"獲取我的計劃", "cn.t":"雙方團隊均已收到租約風險提示","cn.ts":"Odelia，簽約之前","cn.lm1":"深圳","cn.lm2":"紐約","fr.r1m":"您","fr.r1r":"加盟發展負責人","fr.r1l":"全部 7 家門店","fr.r1s":"管理員","fr.r2m":"加盟商，紐約法拉盛","fr.r2r":"加盟店主","fr.r2l":"3 家門店","fr.r2s":"全部有效","fr.r3m":"加盟商，加州爾灣","fr.r3r":"加盟店主","fr.r3l":"1 家門店","fr.r3s":"21 天後續期","fr.r4m":"加盟商，德州休斯頓","fr.r4r":"加盟店主","fr.r4l":"2 家門店","fr.r4s":"2 份證書到期","fr.r5m":"加盟商，加州聖何塞","fr.r5r":"加盟店主","fr.r5l":"1 家籌備中","fr.r5s":"已獲批 9/12","cn.h":"總部在深圳，<br>許可在紐約。", "cn.p":"上海或深圳的團隊拍板，紐約的團隊簽租約。各州規則各不相同，部分州還限制外資企業租賃和持有房產。兩地團隊看到的是同一個看板，中英文隨時切換，這些風險在簽約之前就會標出。", "cn.q":"蘇軾《定風波》", "cn.s":"此心安處是吾鄉", "cn.sub":"計劃預覽免費。新執照每項 149 美元，獲批時收取", "dash.a":"深圳總部", "dash.at":"晚上 9:00", "dash.b":"紐約團隊", "dash.bt":"上午 9:00", "dash.risk":"風險提示：簽約前請複核該州對外資企業租賃的規定", "diff.1b":"幾分鐘", "diff.1s":"從目標市場到完整開店計劃", "diff.after":"之後", "diff.before":"之前", "diff.2b":"6 → 1", "diff.2s":"原本要跑的 6 個部門，變成一個團隊全部搞定", "diff.h":"快哉帶來的改變", "diff.team":"您的團隊", "diff.with":"攜手", "itl.a1":"聖克拉拉縣衛生許可材料已準備好，現在提交嗎？", "itl.a2":"已提交。縣裡一開放檢查時段，我就為您預約。", "itl.b1":"招牌許可需要房東授權。要我直接發請求給房東嗎？", "itl.b2":"明白。以後所有門店的房東請求都先發給您。", "itl.f2":"房東授權書", "itl.h":"Odelia 每次申報前都先問您，並記住您的回答", "itl.m2":"1 頁文檔", "itl.saved":"已記入您的偏好", "itl.u1":"好的，提交吧 👍", "itl.u2":"不用，房東相關的先發給我，我來轉。", "qr":"二維碼", "trust.1":"180 多個國家的合作律師", "trust.2":"本地許可代辦", "trust.1s":"需要律師？我們安排對接，全程代辦。您只需簽字。", "trust.2s":"現場遞交、取件和檢查，由開店所在城市的代辦團隊完成。", "trust.ap":"每一步都由您批准", "trust.3s":"未經您批准，任何申報都不會提交；每個數值都標明出處。", "trust.3":"中文和英文", "trust.h":"值得信賴", "wt.l":"隨時協作", "wt.qr":"上線前在此放置微信二維碼", "wt.r":"從第一天起", "you.init":"松",
 "xp.h":"我們的專家曾任職於：", "xp.all":"顯示全部", "xp.less":"收起", "cs.plan":"查看計劃", "cs.planx":"收起計劃", "agy.n":"{n} 個機構", "agy.all":"查看{r}全部 {n} 個機構", "agy.less":"收起", "agy.h":"我們覆蓋的市場，以及經手的每一個機構", "agy.tf":"代為申報", "agy.tp":"聯合夥伴", "agy.tm":"持續監測", "agy.kf":"由快哉智能代理準備並提交", "agy.kp":"由智能代理準備，持牌報關行、律師或實驗室提交", "agy.km":"智能代理持續跟蹤規則，並提示每一項變化", "agy.note":"快哉不是政府機構，此處列出的機構也未為其背書。", "xp.ppl":"快哉顧問", "fr.h":"一份協議，覆蓋每家門店。","fr.sub":"在加盟協議中將 Odelia 設為統一的合規系統。每位加盟商為自己的門店付費，總部實時查看每家門店的狀態。","fr.k1":"全體系統一要求","fr.p1":"寫入加盟協議，讓每一位新老加盟商都執行同一標準。","fr.k2":"加盟商按門店付費","fr.p2":"每家門店每月 149 美元。總部查看全部門店無需額外付費。","fr.k3":"Odelia 完成具體工作","fr.p3":"她跟蹤每一個日期，填寫表格並提交申請。只有例外事項才需要專人介入。","fr.hq":"品牌總部","fr.sample":"示例門店","fr.o1":"加盟商：3 家門店","fr.o2":"加盟商：1 家門店","fr.o3":"加盟商：2 家門店","fr.o4":"籌備開業","fr.s1":"全部有效","fr.s2":"衛生許可 21 天後續期","fr.s3":"2 份員工證書到期","fr.s4":"12 項許可已獲批 9 項", "fr.btn":"添加加盟商", "fr.c1":"門店位置", "fr.c2":"加盟商", "fr.c3":"門店數", "fr.c4":"狀態", "fr.f1":"金牛餐飲集團", "fr.f2":"玉包有限公司", "fr.f3":"燈籠食品", "fr.s2b":"21 天後續期", "fr.s3b":"2 份證書到期", "fr.new":"新加盟商", "fr.h3":"把 Odelia<br>寫進您的加盟協議", "fr.btn2":"添加成員", "fr.m1":"成員", "fr.m2":"職責", "fr.m3":"門店", "fr.role":"合規經理", "fr.locs":"全部 7 家門店", "fr.join":"加入中…", "fr.watch":"在崗", "in.sample":"示例", "pt.h":"那些讓人頭疼的政府網站，交給 Odelia。", "pt.sub":"市政許可網站、縣衛生局系統、州稅務賬戶、海關係統。經您同意登錄一次，之後的點擊和填寫都由她完成。", "pt.s1":"經您批准後登錄", "pt.s1s":"您只需點一下。密碼始終保存在您的密碼庫中。", "pt.s2":"根據您的文件填好每一欄", "pt.s2s":"租約、公司登記和平面圖，每個數值都標明出處。", "pt.s3":"提交、保存回執、持續跟進", "pt.s3s":"未經您同意，不會提交任何申請。", "pt.url":"市政許可網站", "pt.form":"餐飲設施圖紙審查申請", "pt.sign":"Odelia 已經您批准登錄", "pt.f1":"商戶名稱", "pt.f2":"門店地址", "pt.f3":"座位數", "pt.f4":"平面圖", "pt.submit":"提交申請", "pt.t":"已提交，回執已保存。", "pt.ts":"我會在週四向縣裡跟進。", "pt.note":"示例流程，數據為示例。", "pt.s4":"記住您的回答", "pt.s4s":"告訴她一次房東信函先發給您，她會在每家門店都照此執行。", "jb.h":"給 Odelia 分配工作。", "jb.sub":"先從一個崗位開始，開的店越多，加的崗位越多。", "jb.1":"新店許可", "jb.1p":"為每家新店梳理全部許可，按順序申報，並跟進各部門。", "jb.1c":"聖何塞：12 項已批 9 項", "jb.2":"續期", "jb.2p":"在每家門店的執照到期前完成續期。", "jb.2c":"衛生許可 21 天後到期", "jb.3":"海關與進口", "jb.3p":"每批貨物的進口申報、保證金和預先通報。", "jb.3c":"第 14 批貨物已清關", "jb.4":"招聘文書", "jb.4p":"工資稅賬戶、勞動法公示和員工證書。", "jb.4c":"2 張食品從業證到期", "jb.5":"規則監測", "jb.5p":"關注每個市場，告訴您下一步該做什麼。", "jb.5c":"跟蹤 13 項變化", "jb.6":"您自定義的崗位", "jb.6p":"給 Odelia 演示一次您的做法，她會在每家門店都照此執行。", "jb.6c":"已記入您的工作手冊", "in.gm":"遊戲", "in.gmp":"公司與工資稅登記、數字商品銷售稅、ESRB 年齡分級、兒童隱私與遊戲內購規則。", "in.tkp":"公司登記、工資稅與 SaaS 銷售稅、隱私聲明、辦公室許可。", "in.mfp":"空氣與雨水排放許可、建築與分區審批、職業安全記錄。", "in.btp":"FDA 設施註冊、產品備案、標籤審核、銷售稅。", "in.hcp":"FDA 企業註冊、器械列名、州執照、實驗室證書。", "in.avp":"經銷商執照與保證金、充電樁許可、電池運輸登記。", "in.tk":"科技", "in.mf":"製造業", "in.bt":"美妝個護", "in.hc":"醫療與生命科學", "in.av":"汽車與新能源", "fr.cap":"每家門店每月 149 美元，由加盟商支付。總部免費查看全部門店。", "fr.h2":"一份協議，<br>覆蓋每家門店。", "fr.sub2":"寫入您的加盟協議。加盟商每家門店每月 149 美元，總部實時查看每家門店。", "fr.n1":"每家門店每月。每位加盟商為自己的門店付費。", "fr.n2":"總部實時查看全部門店，無需付費", "fr.n3":"套統一標準，寫入您的加盟協議", "fr.t1":"已起草爾灣門店續期申請", "fr.t1s":"衛生許可，已發給加盟商審批", "fr.tot":"個門店", "fr.l1":"有效", "fr.l2":"即將到期", "fr.l3":"籌備中", "fr.a1":"下次續期 2027年3月", "fr.a2":"Odelia 已起草續期申請", "fr.a3":"Odelia 已提醒加盟商","in.h":"為每一個進入美國的品牌而建。","in.sub":"無論您開門店、辦公室還是工廠，Odelia 都清楚您所在行業需要的每一項申報，逐個城市，逐批貨物。","in.r":"餐飲","in.rp":"衛生許可、食品從業證書、排煙罩與蟲害服務憑證、檢查。","in.s":"零售","in.sp":"營業執照、招牌與使用許可、銷售稅登記、續期。","in.f":"家居傢俱","in.fp":"進口商登記、海關保證金、產品安全證書、阻燃要求和各州傢俱執照。","in.c":"消費品","in.cp":"進口商與 FDA 登記、產品證書、包裝與標籤規定。","in.w":"物流倉儲","in.wp":"消防與倉儲許可、危險品計劃、貨運與海關申報。","hero.h1":"認識 Odelia，<br><em>品牌進入美國的合規<br>智能代理。</em>",
 "fqr.t":"更習慣用微信？掃碼添加快哉。", "wt.qr":"掃碼在手機上打開快哉",
 "q.wc":"更習慣用微信？掃碼添加快哉。",
 "mon.cnt2":"共 {n} 條", "mon.dl6":"未來 6 個月", "mon.d1":"1 天", "mon.dn":"{n} 天",
 "final.h":"<span class=\"l1\">別再為空店付房租。</span><span class=\"l2\">讓 Odelia 加入您的團隊。</span>",
 "map.any":"選擇市場", "map.anyus":"選擇州", "map.q":"搜索國家和地區", "map.qus":"搜索州", "map.none":"沒有匹配項，請換個名稱試試。",
 "mon.live":"實時更新，每條變化均附來源", "mon.all":"查看全部 {n} 條變化", "mon.i.high":"較大", "mon.i.med":"中等", "mon.i.low":"關注", "mon.l.means":"對您意味著什麼", "mon.l.next":"下一步該做什麼", "mon.plan":"獲取{m}開店計劃", "mon.dl":"即將到來的截止日期", "mon.alert":"訂閱我的市場提醒",
 "mon.f.all":"全部", "mon.f.pol":"政治與貿易", "mon.f.reg":"監管", "mon.f.lab":"用工", "mon.f.ind":"行業", "mon.lv.high":"影響較大", "mon.lv.med":"影響中等", "mon.lv.low":"持續關注", "mon.today":"今天", "mon.note":"摘要僅供參考，不構成法律意見。每條動態均附來源鏈接。",
 "app.reqs":"全部要求", "app.rep":"您需要辦 8 項執照和許可，涉及州、縣、市三級。我已按申報順序排好。", "app.cmp":"回覆 Odelia",
 "hw.wals":"加州聖何塞",
 "foot.disc":"快哉不是律師事務所，不提供法律意見。如某一步驟需要持牌律師或報關行，由您直接聘請。",
 "bp.n":"北", "bp.bar":"茶飲吧檯與服務檯", "bp.prep":"備餐區 三格水槽", "bp.seat":"座位區 容納 34 人", "bp.rr":"無障礙衛生間", "bp.entry":"出入口", "bp.title":"101 號圖紙 室內裝修 清歡茶舍",
 "demo.brand":"清歡茶舍",
 "itl.m1":"14 頁文件",
 "q.siteph":"品牌官網網址",
 "aria.map":"地圖", "aria.restart":"重播", "aria.pause":"暫停", "aria.play":"播放", "aria.brands":"適用行業", "aria.lang":"語言", "aria.nav":"主導航", "menu.open":"菜單", "menu.close":"關閉菜單", "menu.aria":"網站菜單", "aria.close":"關閉", "aria.back":"返回",
 "price.h":"每家門店，一個方案。", "cmp.h":"開一家店，三種方式。", "cmp.sub":"每次開店需要的執照都一樣。不同的是：由誰來梳理、由誰來提交、由誰記得續期。", "cmp.a":"自己辦理", "cmp.a.1":"花幾周時間在各機構網站上摸索需要辦什麼", "cmp.a.2":"一個機構一個機構地辦，順序全憑摸索", "cmp.a.3":"續期日期記在表格裡，甚至沒人記", "cmp.a.4":"只有英文，規則變了也沒人提醒", "cmp.b":"許可代辦", "cmp.b.1":"按單報價，常常按每項申報收費", "cmp.b.2":"通常只做一個城市，每進一個新市場就要換一家", "cmp.b.3":"服務往往在開業當天結束", "cmp.b.4":"靠電話和郵件溝通進度", "cmp.c":"快哉", "cmp.c.1":"幾分鐘梳理出每一項執照，每項都附機構官方頁面", "cmp.c.2":"從聯邦到城市，按機構要求的順序，覆蓋每一家門店", "cmp.c.3":"開業之後持續跟蹤續期、檢查和規則變化", "cmp.c.4":"中英文均可，未經您批准不會提交任何申請",
 "brand":"快哉",
 "cost.s1b":"3 至 6 個月", "cost.s1s":"新餐廳常見的許可審批週期", "cost.s2b":"8 個月，而非 2 個月", "cost.s2s":"薩克拉門託一家餐廳的等待，預估損失約 100 萬美元", "cost.s3s":"美國每年新通過的州和地方法律", "cost.s3src":"來源：Gusto", "cost.cap":"開業前白付的房租：許可審批拖了 {m} 個月",
 "calc.l":"您的月租金", "calc.r":"無收入期間支付的房租", "calc.mo":"個月", "calc.n":"僅計房租，不含人工、裝修和銷售損失。",
 "cm.k":"我們的承諾",
 "cm.h":"您可以拿來檢驗我們的四件事。",
 "cm.sub":"四項承諾，每一項都可以核實。",
  "sec.k":"安全","sec.d":"詳情","sec.a":"打開信任中心",
  "sec.n":"我們的數據庫和託管服務商均持有 SOC 2 Type 2 報告和 ISO 27001 認證。",
  "ft.k":"產品","ft.h":"每一張執照，一處辦妥。",
  "ft.sub":"執照、許可證、商標、EIN 和 ITIN：Odelia 用各機構自己的表格逐項填好。專利則由她列出每一步和每項費用，由發明人以本人名義提交。",
  "ft.1h":"今天要辦的一件事","ft.1p":"打開首頁，就能看到現在需要您處理的事，以及它的截止日期。",
  "ft.2h":"機構的原表，已經填好","ft.2p":"Odelia 打開機構的官方表格，填入您已有的資料，只問還缺的內容。","ft.2go":"免費填寫您的",
  "ft.3h":"每一張執照和續期","ft.3p":"所有門店一張清單：誰在辦，下一步是什麼。",
  "ft.4h":"一份可以直接交出去的報告","ft.4p":"下載 PDF 或表格，交給房東、貸款方或總部。",
 "cm.1h":"每條要求，都有出處。",
 "cm.1p":"Odelia 陳述任何要求，都附上機構官網的原文和頁面，每晚重新核對。無法確認的，她會告訴您該向誰諮詢。",
 "cm.1l":"查看三條出處",
 "cm.2h":"每份申報，都由您批准。",
 "cm.2p":"在您同意之前，不申報、不付款、不發送；每一步都有記錄，您的團隊可以導出。",
 "cm.2l":"瞭解審批流程",
 "cm.3h":"我們的錯，我們承擔。",
 "cm.3p":"因我方失誤導致申請被駁回的，這一項您無需付費，因此損失的機構規費也由我們賠付，不折算為抵用額。",
 "cm.3l":"查看價格",
 "cm.4h":"安全，如實說明。",
 "cm.4p":"兩步驗證登錄、傳輸與存儲加密、審計日誌。",
 "cm.4l":"信任中心",
 "crew.h":"每家店，都有一個 Odelia。",
 "crew.sub":"在五個城市開店，每家店都有自己的 Odelia，按當地的規定辦事。所有門店，一處可見。",
 "how.h":"由 Odelia 梳理，由 Odelia 申報。",
 "lm.plan":"開店計劃", "lm.wallet":"續期日曆",
 "st.label":"您要在哪裡開店？", "st.ph":"您要在哪裡開店？例如：洛杉磯", "st.btn":"免費開始",
 "q.step":"第 {n} 步，共 {t} 步", "q.0t":"您要在哪裡開店？", "q.0s":"城市和州，或國家。共 3 個簡單問題，不到一分鐘。", "q.0ph":"例如：加州洛杉磯", "q.1t":"您要開什麼店？", "q.1a":"行業", "q.1b":"總部所在地", "q.1ph":"哪個國家？", "q.2t":"什麼時候開？開幾家？", "q.2a":"目標開業時間", "q.2b":"未來 12 個月門店數", "q.3t":"計劃發到哪裡？", "q.prev":"您的{m}開店計劃將包括", "q.prevn":"最終清單取決於具體地址和裝修情況。", "q.email":"郵箱", "q.wechat":"微信", "q.emailph":"name@company.com", "q.wechatph":"您的微信號", "q.plang":"計劃語言", "q.opt":"補充公司信息（選填）", "q.company":"公司名稱", "q.site":"網站", "q.next":"繼續", "q.send":"把計劃發給我", "q.slip":"您要填的是 {m} 嗎？", "q.errEmail":"請輸入有效郵箱，例如 name@company.com。", "q.errWechat":"請輸入微信號（至少 5 個字符）。", "q.leaveT":"還沒拿到計劃，確定要離開嗎？", "q.leaveP":"您的回答已保存在本設備上。距離拿到計劃只差 {n}。", "q.one":"1 步", "q.many":"{n} 步", "q.keep":"繼續填寫", "q.leave":"離開",
 "resume":"完成您的{m}開店計劃",
 "mbar.r":"完成您的計劃（第 {n}/4 步）", "mbar.b":"獲取計劃", "mbar.rb":"繼續",
 "map.h":"業務覆蓋", "map.sub":"從聖保羅到內羅畢，再到吉隆坡，同一支團隊為您辦妥所有手續。選擇一個市場，看看在當地開業需要哪些手續。", "map.us":"美國", "map.world":"全球", "map.s1":"個美國州", "map.s2":"個國家和地區", "map.desc":"快哉提供合規服務的市場地圖", "map.pick":"選擇市場", "map.prompt":"點擊任意州或國家，開始規劃在當地開店。", "map.go":"獲取{m}免費開店計劃", "map.t1":"覆蓋最深", "map.t2":"全面覆蓋", "map.t3":"覆蓋擴展中", "map.t4":"已覆蓋",
 "faq.h":"常見問題", "faq.talk":"直接與我們團隊的人溝通，中英文均可。",
 "foot.pricing":"價格", "foot.guides":"執照指南", "foot.privacy":"隱私政策", "foot.terms":"服務條款", "foot.made":"美國設計", "foot.prefsrc":"在 Google 設為首選來源", "vz.nav":"簽證", "vz.get":"辦理簽證", "vz.getd":"旅遊或商務，覆蓋全球每個國家和地區。付款後 Odelia 當場備好，無需註冊。", "vz.tog":"我們能一起去哪？", "vz.togd":"加上朋友的護照，看看哪些地方大家都免簽。", "vz.pop":"熱門", "vz.all":"全部目的地", "vz.vn":"越南", "vz.cn":"中國", "vz.in":"印度", "vz.tr":"土耳其", "vz.ph":"菲律賓", "vz.ke":"肯尼亞", "foot.cp":"快哉 © 2016–2027", "foot.official":"快哉官方網站", "foot.wechat":"微信",
 "nav.cases":"示例方案",
 "st.phs":"城市或州",
 "cost.sub":"一張許可晚了，整個開業都得推遲；而在您等待的時候，規則還在變。",
 "how.sub":"快哉的智能代理 Odelia 找出您的業務所需的每一項執照、許可和登記，並準備每一份申請。您確認後，即完成提交、跟蹤和續期。",
 "app.sample":"示例計劃",
 "f1.h":"每一項執照，一一列清", "f1.p":"從聯邦到市級，按辦理順序列出，附時間表和預估的政府規費。", "f1.t":"開店計劃已就緒", "f1.ts":"8 項要求，按順序排列，附預估費用",
 "cat.entity":"公司設立與註冊", "cat.license":"營業執照與稅務登記", "cat.health":"衛生許可", "cat.fire":"消防與建築許可", "cat.sign":"招牌許可", "cat.liquor":"酒類執照", "cat.zoning":"區劃與使用許可", "cat.renew":"續期與監管變化",
 "f2.h":"您確認，Odelia 申報。", "f2.p":"未經您確認，不會提交任何申請。Odelia 提交每一份已確認的申請，需要真人辦理時由我們的團隊接手。", "f2.from":"Odelia，快哉智能代理", "f2.m":"聖克拉拉縣衛生許可申請材料已準備好，請您審閱。", "f2.ok":"確認提交", "f2.ch":"需要修改", "f2.t":"已由 Odelia 提交", "f2.ts":"聖克拉拉縣，剛剛",
 "f3.h":"開業之後，持續合規", "f3.p":"所有門店的續期日期、檢查和規則變化，全部跟蹤。", "f3.r1":"衛生許可", "f3.r1d":"30 天後到期", "f3.r2":"營業稅證書", "f3.r2d":"2027年1月續期", "f3.r3":"消防年檢", "f3.r3d":"2027年6月到期", "f3.r4":"市裡新規：菜單標籤", "f3.r4d":"需要處理", "f3.t":"衛生許可續期已提交", "f3.ts":"聖克拉拉縣環境衛生局，剛剛",
 "feat.note":"產品界面中的數據均為示例。",
 "mon.h2":"開店之後，規則仍在變化。<br>我們告訴您該怎麼做。",
 "proof.h":"簽租約之前，先看清開店計劃。", "wak.crit":"決定開業時間", "bk.h":"我們的顧問曾任職於", "bk.more":"查看全部 {n} 家", "bk.less":"收起", "bk.hero":"顧問來自頂尖的人工智能、科技與金融公司", "sec.h":"數據安全", "sec.link":"閱讀隱私政策", "sec.1":"政府網站登錄信息加密存放於保險庫", "sec.2":"每次使用登錄信息都有記錄", "sec.3":"每一步操作都有完整審計記錄", "sec.4":"未經您批准，不提交、不付款、不發送", "sec.5":"付款由 Stripe 處理，我們看不到完整卡號", "sec.6":"我們絕不出售您的內容，也不用它訓練 AI 模型", "proof.sub":"為與您類似的企業製作的示例方案，均依據官方資料整理，並註明所依據的機構與法規。",
 "price.promise":"門店開業和營業離不開的每一項執照、許可和證書：逐項梳理，經您批准後提交，並跟蹤續期。", "price.sub":"門店方案每家門店每月 149 美元，按年計費。每項新執照獲批時收取 149 美元，酒類執照、建築圖紙審查或進口許可每項 999 美元。如因我們的失誤被退回，您無需付費。每位加盟商為自己的門店付費。",
 "faq.sub":"還有其他問題？請發郵件至 <a href=\"mailto:support@placetta.com\">support@placetta.com</a>。"
}};
/* named proof strip */
Object.assign(T.en, {"np.aria":"Customer results","np.1n":"5 months","np.1s":"saved in approval time","np.2n":"3 filings","np.2s":"handled end to end for a store GM","np.3l":"Wakimasu Wagyu","np.3n":"10 requirements","np.3s":"mapped from Japan to a New York dining room"});
Object.assign(T.zh, {"hero.subm":"快哉的 AI 代理 Odelia 辦好開店所需的每一項執照。您只需確認。"});
Object.assign(T.zh, {"np.aria":"客戶成果","np.1n":"5 個月","np.1s":"節省的審批時間","np.2n":"3 項申報","np.2s":"為門店總經理全程代辦","np.3l":"Wakimasu 和牛","np.3n":"10 項要求","np.3s":"從日本工廠到紐約餐廳，逐項梳理"});
/* hero and before and after, from the Oct 17 redesign */
Object.assign(T.en, {"dv.h1":"Enterprise security","dv.h2":"with fine-grained controls","dv.tc":"Trust Center","dv.b1":"SOC 2","dv.b1s":"Type I in progress","dv.b2":"ISO 27001","dv.b2s":"In progress","dv.b3":"SCIM","dv.b3s":"Rolling out","dv.b4s":"In progress","dv.b5s":"In progress","dv.b6s":"In progress","dv.l1":"Your filings and documents are always yours","dv.l2":"Nothing filed or paid without your approval","dv.l3":"Comprehensive audit logs","dv.l4":"Agency logins kept in an encrypted vault","dv.l5":"Two-step sign-in for your whole team","dv.l6":"Encrypted in transit and at rest"});
Object.assign(T.zh, {"dv.h1":"企業級安全","dv.h2":"精細的權限控制","dv.tc":"信任中心","dv.b1":"SOC 2","dv.b1s":"Type I 審計進行中","dv.b2":"ISO 27001","dv.b2s":"進行中","dv.b3":"SCIM","dv.b3s":"即將上線","dv.b4s":"進行中","dv.b5s":"進行中","dv.b6s":"進行中","dv.l1":"您的申報和文件始終歸您所有","dv.l2":"未經您批准，不申報、不付款","dv.l3":"完整的審計日誌","dv.l4":"機構登錄信息存放在加密保險庫中","dv.l5":"全團隊兩步驗證登錄","dv.l6":"傳輸和存儲全程加密"});
Object.assign(T.en, {"price.det":"See details","price.detsub":"The math on waiting, how Placetta compares, and the rent calculator.","price.moresub":"Renewals outside the plan, and the free plan preview.","foot.about":"About","foot.gov":"For government","foot.uni":"For universities","foot.np":"For nonprofits","cu.all":"Customer stories","cu.alld":"From one restaurant to 27 warehouses.","cu.gov":"Government","cu.govd":"Faster permits, from the team you have.","cu.uni":"Universities","cu.unid":"From class project to open for business.","cu.np":"Nonprofits","cu.npd":"You do the good. We do the paperwork.","cu.ent":"Enterprise","cu.entd":"The Permission Ontology, for programs across many locations.", "cu.fr":"Franchises", "cu.frd":"The day every signed store can open.","foot.visas":"Travel visas","foot.trip":"Flights and hotels"});
Object.assign(T.zh, {"price.det":"查看詳情","price.detsub":"等待的成本、與其他方式的對比，以及租金計算器。","price.moresub":"方案外的續期，以及免費的計劃預覽。","foot.about":"關於我們","foot.gov":"政務版","foot.uni":"高校版","foot.np":"公益版","cu.all":"客戶故事","cu.alld":"從一家餐廳，到 27 座倉庫。","cu.gov":"政府機構","cu.govd":"同樣的團隊，更快批出許可。","cu.uni":"高校","cu.unid":"從課堂項目，到開門營業。","cu.np":"公益機構","cu.npd":"你們做好事，我們辦手續。","cu.ent":"大型企業","cu.entd":"准入本體，面向多地點擴張的企業。", "cu.fr":"加盟品牌", "cu.frd":"每家已簽約門店，最早哪天能開。","foot.visas":"旅行簽證","foot.trip":"機票和酒店"});
Object.assign(T.en, {"diff.src": "Sources: <a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">PermitPlace</a> (expediter, restaurant permits), BLS median pay for <a href=\"https://www.bls.gov/oes/current/oes111021.htm\" target=\"_blank\" rel=\"noopener\">operations managers</a> (May 2023), and <a href=\"https://www.bls.gov/ooh/legal/lawyers.htm\" target=\"_blank\" rel=\"noopener\">lawyers</a>, <a href=\"https://www.bls.gov/ooh/business-and-financial/compliance-officers.htm\" target=\"_blank\" rel=\"noopener\">compliance officers</a>, <a href=\"https://www.bls.gov/ooh/office-and-administrative-support/bookkeeping-accounting-and-auditing-clerks.htm\" target=\"_blank\" rel=\"noopener\">bookkeepers</a>, <a href=\"https://www.bls.gov/ooh/media-and-communication/interpreters-and-translators.htm\" target=\"_blank\" rel=\"noopener\">translators</a> and <a href=\"https://www.bls.gov/ooh/office-and-administrative-support/secretaries-and-administrative-assistants.htm\" target=\"_blank\" rel=\"noopener\">administrative assistants</a> (May 2025)", "diff.h": "Seven people on the clock, and still no permit", "diff.before": "Before", "diff.after": "After", "diff.2b": "7 → 1", "diff.2s": "Seven hires to pay and chase, down to one employee and Odelia", "diff.3b": "$500,000+", "diff.3s": "A year in salaries for six of them, before the expediter's fee", "diff.1b": "About 1 minute", "diff.1s": "From one line to a full plan", "diff.team": "One employee", "diff.with": "with", "hero.h1": "Your store is built.<br><em>Your permits aren't.</em>"});
Object.assign(T.zh, {"diff.src": "來源：<a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">PermitPlace</a>（代辦費，餐廳許可）、美國勞工統計局<a href=\"https://www.bls.gov/oes/current/oes111021.htm\" target=\"_blank\" rel=\"noopener\">運營經理</a>（2023 年 5 月），以及<a href=\"https://www.bls.gov/ooh/legal/lawyers.htm\" target=\"_blank\" rel=\"noopener\">律師</a>、<a href=\"https://www.bls.gov/ooh/business-and-financial/compliance-officers.htm\" target=\"_blank\" rel=\"noopener\">合規專員</a>、<a href=\"https://www.bls.gov/ooh/office-and-administrative-support/bookkeeping-accounting-and-auditing-clerks.htm\" target=\"_blank\" rel=\"noopener\">會計</a>、<a href=\"https://www.bls.gov/ooh/media-and-communication/interpreters-and-translators.htm\" target=\"_blank\" rel=\"noopener\">翻譯</a>與<a href=\"https://www.bls.gov/ooh/office-and-administrative-support/secretaries-and-administrative-assistants.htm\" target=\"_blank\" rel=\"noopener\">行政助理</a>（2025 年 5 月）薪酬中位數", "diff.h": "請了七個人，執照還是沒下來", "diff.before": "之前", "diff.after": "之後", "diff.2b": "7 → 1", "diff.2s": "要僱、要催的 7 個人，變成一名員工加 Odelia", "diff.3b": "50 萬美元以上", "diff.3s": "其中六個人一年的薪酬，還不算許可代辦費", "diff.1b": "約 1 分鐘", "diff.1s": "從一句話到完整的開店計劃", "diff.team": "一名員工", "diff.with": "攜手", "hero.h1": "店裝好了，<br><em>執照還沒下來。</em>"});
/* Oct 18 section pass: new strings for the sections changed that day */
// the store plan month to month (founder, 2026-10-23): the pricing card's Yearly and Monthly choice
Object.assign(T.en, {"price.int": "Billing", "price.yr": "Yearly", "price.mo": "Monthly", "price.mv": "$149", "price.luy": "per store a year", "price.mps": "Billed monthly, cancel anytime", "c96.c2y": "Billed yearly, two months free, plus $149 a license when approved", "c96.c2m": "$149 a store a month", "c96.c2ms": "Billed monthly, cancel anytime, plus $149 a license when approved"});
Object.assign(T.zh, {"price.int": "計費方式", "price.yr": "按年", "price.mo": "按月", "price.mv": "149 美元", "price.luy": "每家門店每年", "price.mps": "按月計費，可隨時取消", "c96.c2y": "按年計費，免兩個月，另加每項執照獲批時 149 美元", "c96.c2m": "每家門店每月 149 美元", "c96.c2ms": "按月計費，可隨時取消，另加每項執照獲批時 149 美元"});
Object.assign(T.en, {"map.ccnt": "{m}: {n} city and county permits and filings in our form library, plus the state's {s} and {f} federal.", "map.ccnt0": "{m}: its city and county forms are researched when you start a plan there.", "map.cnt": "{m}: {n} permits and filings in our form library, {s} state and {l} city and county, plus {f} federal.", "map.cnt0": "{m}: {f} federal filings in our form library. Its state and city forms are researched when you start a plan.", "map.tipn": "{n} state and local forms", "final.h": "<span class=\"l1\">Stop paying rent on an empty store.</span><span class=\"l2\">Hire Odelia.</span>", "wt.h": "Answer from the app your team already uses", "ch.aria": "Channels", "ch.wechat": "WeChat", "ch.slack": "Slack", "ch.lark": "Lark / 飛書", "ch.wa": "WhatsApp", "ch.im": "iMessage", "ch.mail": "Email", "ch.tel": "Phone", "ch.note": "Text Odelia on WhatsApp or iMessage, email her, call her, or add her to your team's Slack or Lark. Our team is on WeChat.", "ch.add": "Add us on WeChat", "ch.qr": "Scan with WeChat to add Placetta", "price.x": "Less than an expediter, for every store you open.", "price.xsub": "A permit expediter charges $2,000 to $7,500 to open one restaurant, before agency fees, in one city. On Placetta a typical restaurant opening is $3,339, each license charged when it's approved, and nothing for one turned down because of a mistake on our side.", "price.src": "Source: <a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">PermitPlace, permit expediter costs</a>", "price.lu": "per store a month", "price.lic": "Plus $149 for each new license, charged when it's approved.", "price.nxh": "$149 a license now. $199 from February 1.", "price.nxp": "Get the store plan before then and your new licenses stay $149. On a restaurant's 9 licenses, that's $450 you keep.", "price.nxd": "days left", "price.nx1": "day left", "price.inc": "Included", "price.i1": "Every license and renewal date tracked, with alerts", "price.i2": "Renewals Odelia files on her own, included", "price.i3": "Staff certificates and vendor proof for every store", "price.i4": "Rule-change alerts for your markets", "price.i5": "Your document vault, and Odelia for your whole team", "price.i6": "English and Chinese, for your whole team", "price.more": "More plans", "price.moresub": "Renewals outside the plan, and the free plan preview.", "fr.hqv": "Headquarters sees each store's status, never its documents.", "fr.go": "See the day each signed store could open", "sec.trust": "Visit our Trust Center", "sec.soc": "In preparation. We have no SOC 2 report yet, and our Trust Center shows where each control stands.", "sec.det": "Details →", "mon.st": "Store affected", "mon.usd": "At stake", "mon.save": "You could save", "mon.smp": "Sample", "pt.f5": "Hours of operation", "pt.who": "Your answer, in WeChat", "pt.tr": "Translated from your answer in Chinese", "pt.rc": "Application received", "pt.rc1": "Confirmation no.", "pt.rc2": "Form", "pt.rc3": "Submitted", "pt.rc3v": "Oct 18, 2026, 10:42 AM", "pt.rcs": "Sample receipt, saved to your documents", "hw.more": "3 more, through the certificate of occupancy", "hw.mo": "January 2027", "ts.h": "Don't just take our word for it.", "in.h": "Every kind of store has its own permits.", "in.pm": "Permits", "app.ask": "Opening a tea house in San José. What do I need?"});
Object.assign(T.zh, {"map.ccnt": "{m}：我們的表格庫中有市縣級許可與申報 {n} 項，另有州級 {s} 項和聯邦 {f} 項。", "map.ccnt0": "{m}：在您開始計劃時，我們會逐項調研當地市縣的表格。", "map.cnt": "{m}：我們的表格庫中有 {n} 項許可與申報，州級 {s} 項，市縣級 {l} 項，另有聯邦 {f} 項。", "map.cnt0": "{m}：表格庫中有聯邦 {f} 項。該州和城市的表格會在您開始計劃時逐項調研。", "map.tipn": "州和地方表格 {n} 項", "final.h": "<span class=\"l1\">別再為空店付房租。</span><span class=\"l2\">讓 Odelia 加入您的團隊。</span>", "wt.h": "在團隊常用的應用裡直接回復", "ch.aria": "溝通渠道", "ch.wechat": "微信", "ch.slack": "Slack", "ch.lark": "飛書", "ch.wa": "WhatsApp", "ch.im": "iMessage", "ch.mail": "郵件", "ch.tel": "電話", "ch.note": "在 WhatsApp 或 iMessage 上給 Odelia 發消息、發郵件、打電話，或把她加入團隊的 Slack 或飛書。我們的團隊在微信上。", "ch.add": "添加我們的微信", "ch.qr": "用微信掃碼添加快哉", "price.x": "每開一家店，都比代辦公司更省。", "price.xsub": "許可代辦公司辦一家餐廳開業收費 2,000 至 7,500 美元，不含政府規費，且只做一個城市。在快哉，一次典型的餐廳開業為 3,339 美元，每項執照在獲批時收費，因我們的失誤被退回的不收費。", "price.src": "來源：<a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">PermitPlace，許可代辦費用</a>", "price.lu": "每家門店每月", "price.lic": "每辦一張新執照另收 149 美元，批准了才收費。", "price.nxh": "每項執照現價 149 美元，2 月 1 日起 199 美元。", "price.nxp": "在此之前開通門店方案，您的新執照一直是 149 美元。一家餐廳要辦 9 項，就省下 450 美元。", "price.nxd": "天后漲價", "price.nx1": "天后漲價", "price.inc": "包含", "price.i1": "跟蹤每一項執照與續期日期，並提醒", "price.i2": "Odelia 自行提交的續期，全部包含", "price.i3": "每家門店的員工證書與供應商憑證", "price.i4": "您所在市場的規則變化提醒", "price.i5": "文件庫，以及全團隊可用的 Odelia", "price.i6": "中英文雙語，全團隊可用", "price.more": "更多方案", "price.moresub": "方案外的續期，以及免費的計劃預覽。", "fr.hqv": "總部能看到每家門店的進度，但看不到門店的文件。", "fr.go": "看看每家已簽約門店最早哪天能開", "sec.trust": "查看信任中心", "sec.soc": "準備中。我們目前還沒有 SOC 2 報告，信任中心列出了每項控制的進展。", "sec.det": "詳情 →", "mon.st": "受影響門店", "mon.usd": "涉及金額", "mon.save": "可節省", "mon.smp": "示例", "pt.f5": "營業時間", "pt.who": "您在微信裡的回答", "pt.tr": "根據您的中文回答譯成英文", "pt.rc": "申請已受理", "pt.rc1": "受理編號", "pt.rc2": "表格", "pt.rc3": "提交時間", "pt.rc3v": "2026年10月18日 上午10:42", "pt.rcs": "示例回執，已存入您的文件", "hw.more": "還有 3 項，直到使用許可證", "hw.mo": "2027年1月", "ts.h": "別隻聽我們說。", "in.h": "每一種店，都有自己的一套許可。", "in.pm": "許可", "app.ask": "我要在聖何塞開一家茶飲店，需要辦哪些手續？"});
/* land95 (Oct 21): the trust and security sections, and the folds and tabs that shorten the page */
Object.assign(T.en, {"sc.ip": "In place", "sc.in": "Each control here is marked as it stands today.", "sc.rp": "Report a security issue", "sc.ct": "Security contact", "sc.p1": "Encrypted in transit with TLS 1.2 or newer, and at rest", "sc.p2": "Saved agency logins kept in Supabase Vault, readable only by our server", "sc.p3": "Two-step sign-in for your team, and required for our staff before they open customer records", "sc.p4": "Card payments handled by Stripe; we never see full card numbers", "sc.p5": "Placetta doesn't use your content to train AI models, and doesn't sell it", "sc.p6": "Every sign-in recorded in the audit trail", "sc.p7": "SOC 2 Type I audit", "sc.p8": "Written confirmation from each AI provider that it keeps none of what we send", "sc.sh": "Where your data goes", "sc.s1": "Database, files and sign-in, in its US East region", "sc.s2": "Hosts placetta.com and the app", "sc.s3": "Plan payments", "sc.s4": "Sign-in links, reminders and filing updates by email", "sc.s5": "Claude AI models", "sc.s6": "Runs portal filing, in Oregon", "sc.sa": "All subprocessors, and the AI models used only when needed", "trust.in": "Licensed people step in wherever the law requires them."});
Object.assign(T.zh, {"sc.ip": "已上線", "sc.in": "以下每項控制都按目前的實際進展標註。", "sc.rp": "報告安全問題", "sc.ct": "安全聯繫郵箱", "sc.p1": "傳輸中使用 TLS 1.2 或更高版本加密，存儲時同樣加密", "sc.p2": "保存的政府網站登錄信息存放在 Supabase Vault 中，只有我們的服務器可以讀取", "sc.p3": "您的團隊可開啟兩步驗證登錄；我們的員工必須通過兩步驗證才能查看客戶記錄", "sc.p4": "銀行卡付款由 Stripe 處理，我們看不到完整卡號", "sc.p5": "快哉不會用您的內容訓練 AI 模型，也不會出售您的內容", "sc.p6": "每次登錄都記入審計記錄", "sc.p7": "SOC 2 Type I 審計", "sc.p8": "各 AI 服務商書面確認不保留我們發送的任何內容", "sc.sh": "您的數據交給誰處理", "sc.s1": "數據庫、文件存儲和登錄，位於其美國東部區域", "sc.s2": "託管 placetta.com 和應用", "sc.s3": "套餐付款", "sc.s4": "通過郵件發送登錄鏈接、提醒和申報進展", "sc.s5": "Claude AI 模型", "sc.s6": "運行政府網站申報，位於俄勒岡州", "sc.sa": "全部數據處理方，以及僅在需要時使用的 AI 模型", "trust.in": "凡是法律要求持牌專業人士辦理的環節，都由他們負責。"});
Object.assign(T.en, {"sc.h1": "Enterprise security", "sc.h2": "with every step on the record", "sc.b1": "SOC 2 Type I", "sc.b1s": "In progress", "sc.b2": "SAML 2.0 SSO", "sc.b2s": "Rolling out", "sc.b3": "SCIM 2.0", "sc.b3s": "Rolling out", "sc.l1": "Owner, admin, member and viewer roles, enforced by the database", "sc.l2": "SAML 2.0 single sign-on, plus Google Workspace, Microsoft Entra ID and OpenID Connect sign-in", "sc.l3": "Single sign-on required for everyone at your verified email domain", "sc.l4": "SCIM 2.0 provisioning for users and groups", "sc.r1": "An append-only audit trail, exportable as CSV", "sc.r2": "Each portal filing runs in its own new browser session, with its temporary files deleted after", "sc.r3": "Nothing filed or paid without your approval", "sc.r4": "Every requirement linked to its official source", "sc.note": "Roles, single sign-on, SCIM and the audit trail are rolling out now. Our Trust Center shows where each control stands."});
Object.assign(T.zh, {"sc.h1": "企業級安全", "sc.h2": "每一步都有據可查", "sc.b1": "SOC 2 Type I", "sc.b1s": "進行中", "sc.b2": "SAML 2.0 單點登錄", "sc.b2s": "陸續上線", "sc.b3": "SCIM 2.0", "sc.b3s": "陸續上線", "sc.l1": "所有者、管理員、成員和查看者四種角色，由數據庫強制執行", "sc.l2": "SAML 2.0 單點登錄，並支持 Google Workspace、Microsoft Entra ID 和 OpenID Connect 登錄", "sc.l3": "可要求您已驗證郵箱域名下的所有人使用單點登錄", "sc.l4": "通過 SCIM 2.0 開通和停用用戶與用戶組", "sc.r1": "只增不改的審計記錄，可導出為 CSV", "sc.r2": "每次在政府網站上的申報都在全新的瀏覽器會話中進行，臨時文件隨後刪除", "sc.r3": "未經您批准，不提交、不付款", "sc.r4": "每項要求都附官方來源鏈接", "sc.note": "角色、單點登錄、SCIM 和審計記錄正在陸續上線。信任中心列出每項控制的進展。"});
Object.assign(T.en, {"h95.aria": "What Odelia does", "h95.t1": "Maps and files", "h95.t2": "Joins your team", "h95.t3": "Works in portals", "h95.t4": "Asks first"});
Object.assign(T.zh, {"h95.aria": "Odelia 的工作", "h95.t1": "梳理與申報", "h95.t2": "加入您的團隊", "h95.t3": "在政府網站上辦理", "h95.t4": "先問再辦"});
Object.assign(T.en, {"hero.subm": "Odelia, our AI agent, gets every license you need to open. You approve.", "p95.aria": "Why it pays", "p95.t2": "Three ways to open", "f95.all": "Show all {n} questions", "f95.less": "Show fewer", "m95.more": "Show deadlines and all markets", "m95.less": "Hide deadlines and markets", "in95.all": "Show all {n} industries", "in95.less": "Show fewer"});
Object.assign(T.zh, {"p95.aria": "為什麼划算", "p95.t2": "三種開店方式", "f95.all": "顯示全部 {n} 個問題", "f95.less": "收起", "m95.more": "查看截止日期和全部市場", "m95.less": "收起截止日期和市場", "in95.all": "顯示全部 {n} 個行業", "in95.less": "收起"});
/* land96 (Oct 23): the comparison table above the price cards, and the folds that shorten the page */
Object.assign(T.en, {"c96.h": "Three ways to open a store. <em>Only one gets you open sooner.</em>", "c96.sub": "Every opening needs the same licenses. What changes is your team's time, the cost, who files them and who keeps them current.", "c96.cap": "Doing it yourself, a permit expediter and Placetta, compared", "c96.a": "Do it yourself", "c96.b": "A permit expediter", "c96.c": "Placetta", "c96.r1": "Your team's time", "c96.r2": "Cost", "c96.r3": "Who files", "c96.r4": "After opening", "c96.a1": "40 to 120 hours", "c96.est": "Estimate", "c96.b1": "Calls and emails", "c96.c1": "About 1 hour of approvals", "c96.a2": "Your time, plus fines", "c96.b2": "$2,000 to $7,500", "c96.b2s": "Usually one city", "c96.c2": "$149 a store a month", "c96.c2s": "plus $149 a license when approved", "c96.a3": "You do", "c96.b3": "The expediter", "c96.c3": "Odelia files it for you", "c96.a4": "Renewals are on you", "c96.b4": "Ends on opening day", "c96.c4": "Renewals and inspections handled for as long as you're open", "c96.xs": "For one restaurant opening, before agency fees, usually one city", "c96.typl": "A typical restaurant opening in San José", "c96.typv": "11 licenses, Placetta $3,339", "c96.typs": "9 at $149 and 2 at $999, from Placetta's own plan for a restaurant there. Agency fees at cost.", "c96.yr": "Placetta, this year", "c96.cs": "Stores", "c96.cl": "New licenses this year", "c96.outs0": "1 store × $1,490 a year, plus 9 licenses at $149 and 2 at $999", "c96.vs": "For each opening, before agency fees, usually in one city", "c96.src": "Expediter range: <a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">PermitPlace</a>, for a restaurant opening, before agency fees. Hours are Placetta's estimates, not measured. A liquor license, building plan review or import permit is $999. A month counts as 4.33 weeks.", "wt96.sub": "WhatsApp, iMessage, email, a phone call, Slack or Lark with Odelia, and WeChat with our team.", "ag96.sub": "50 US states, 180+ countries and every agency Placetta files with, on one map.", "price.detsub": "The math on waiting."});
Object.assign(T.zh, {"c96.h": "開一家店，三種方式。<em>只有一種讓您更早開業。</em>", "c96.sub": "每次開店需要的執照都一樣。不同的是團隊花的時間、費用、由誰提交，以及由誰持續跟進。", "c96.cap": "自己辦理、許可代辦公司與快哉的對比", "c96.a": "自己辦理", "c96.b": "許可代辦公司", "c96.c": "快哉", "c96.r1": "團隊花的時間", "c96.r2": "費用", "c96.r3": "由誰提交", "c96.r4": "開業之後", "c96.a1": "40 至 120 小時", "c96.est": "估算", "c96.b1": "電話和郵件往來", "c96.c1": "約 1 小時，用於審批", "c96.a2": "您的時間，外加罰款", "c96.b2": "2,000 至 7,500 美元", "c96.b2s": "通常只做一個城市", "c96.c2": "每家門店每月 149 美元", "c96.c2s": "另加每項執照獲批時 149 美元", "c96.a3": "您自己", "c96.b3": "代辦公司", "c96.c3": "Odelia 替您提交", "c96.a4": "續期全靠自己", "c96.b4": "開業當天就結束", "c96.c4": "只要門店在營業，續期和檢查都替您處理", "c96.xs": "一家餐廳開業，不含政府規費，通常只做一個城市", "c96.typl": "聖何塞一家餐廳的典型開業", "c96.typv": "11 項執照，快哉 3,339 美元", "c96.typs": "9 項每項 149 美元，2 項每項 999 美元，依據快哉為當地一家餐廳制定的計劃。機構規費按實際金額。", "c96.yr": "快哉，今年", "c96.cs": "門店數", "c96.cl": "今年新辦執照數", "c96.outs0": "1 家門店 × 1,490 美元/年，另加 9 項執照每項 149 美元、2 項每項 999 美元", "c96.vs": "每次開店，不含政府規費，通常只做一個城市", "c96.src": "代辦費用區間：<a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">PermitPlace</a>，一家餐廳開業，不含政府規費。小時數為快哉的估算，並非實測。酒類執照、建築圖紙審查或進口許可每項 999 美元。每月按 4.33 周計算。", "wt96.sub": "通過 WhatsApp、iMessage、郵件、電話、Slack 或飛書聯繫 Odelia，通過微信聯繫我們的團隊。", "ag96.sub": "美國 50 個州、180 多個國家和地區，以及快哉經手的每一個機構，盡在一張地圖上。", "price.detsub": "等待的成本。"});
/* v95 (Oct 23): the comparison is attorney, expediter, Placetta; every figure cited in c96.src */
Object.assign(T.en, {"c96.sub": "Every opening needs the same licenses. What changes is the cost, who files them and who keeps them current.", "c96.cap": "An attorney, a permit expediter and Placetta, compared", "c96.a": "With an attorney", "c96.a2": "$378 an hour", "c96.a2s": "Average for business formation and compliance work", "c96.a3": "The attorney's office, billed by the hour", "c96.a4": "Each renewal billed again", "c96.r5": "How long", "c96.w": "The agencies set the clock, whoever files.", "c96.ws": "A building permit took 68 days in Los Angeles and 89 in New York City.", "c96.src": "Attorney rate: <a href=\"https://www.clio.com/resources/legal-trends/compare-lawyer-rates/\" target=\"_blank\" rel=\"noopener\">Clio Legal Trends</a>, average lawyer rate for business formation and compliance, 2025. Expediter range: <a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">PermitPlace</a>, for a restaurant opening, before agency fees. Building permit days: <a href=\"https://subnational.doingbusiness.org/content/dam/doingBusiness/country/u/united-states/USA.pdf\" target=\"_blank\" rel=\"noopener\">World Bank, Doing Business 2020</a>. A liquor license, building plan review or import permit is $999. A month counts as 4.33 weeks.", "bk.more": "See all {n}", "cn.sum": "Your team in China and your team in the US see the same plan, in Chinese or English.", "price.more": "More plans", "price.moresub": "A chain of 10 stores, renewals outside the plan, and the free plan preview."});
Object.assign(T.zh, {"c96.sub": "每次開店需要的執照都一樣。不同的是費用、由誰提交，以及由誰持續跟進。", "c96.cap": "律師、許可代辦公司與快哉的對比", "c96.a": "請律師", "c96.a2": "每小時 378 美元", "c96.a2s": "企業設立與合規業務的平均費率", "c96.a3": "律師事務所，按小時計費", "c96.a4": "每次續期另行計費", "c96.r5": "需要多久", "c96.w": "無論由誰提交，時間都由政府機構決定。", "c96.ws": "辦理一項建築許可，洛杉磯用時 68 天，紐約市 89 天。", "c96.src": "律師費率：<a href=\"https://www.clio.com/resources/legal-trends/compare-lawyer-rates/\" target=\"_blank\" rel=\"noopener\">Clio《法律趨勢報告》</a>，2025 年企業設立與合規業務的律師平均費率。代辦費用區間：<a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">PermitPlace</a>，一家餐廳開業，不含政府規費。建築許可天數：<a href=\"https://subnational.doingbusiness.org/content/dam/doingBusiness/country/u/united-states/USA.pdf\" target=\"_blank\" rel=\"noopener\">世界銀行《營商環境報告 2020》</a>。酒類執照、建築圖紙審查或進口許可每項 999 美元。每月按 4.33 周計算。", "cn.sum": "中國團隊和美國團隊看到同一份計劃，中英文均可。", "price.more": "更多方案", "price.moresub": "10 家門店的連鎖示例、方案外的續期，以及免費的計劃預覽。"});
/* land96: lines built from the city a visitor typed; T["en"] keeps them out of the crawler copy */
Object.assign(T.en, {"c96.fair": "<b>Expediter:</b> opening only, one city. <b>Placetta:</b> opening plus a full year kept current, any city.", "c96.vh": "What opening sooner is worth to you", "c96.vrl": "Monthly rent", "c96.vrph": "12,000", "c96.vsl": "Weekly sales once open <i>Optional</i>", "c96.vsph": "15,000", "c96.vwl": "If you open", "c96.vwr": "sooner", "c96.vnote": "Weeks sooner is your own assumption, not a Placetta promise. Placetta has no customer averages to quote yet.", "c96.vemp": "Type your rent to see what every week sooner is worth to you.", "c96.vr": "Rent you stop paying on an empty store", "c96.vs": "Sales you start earning sooner", "c96.vp": "Placetta, opening plus a year", "c96.vrs0": "Rent ÷ 4.33 weeks a month × weeks sooner", "c96.vss0": "Weekly sales × weeks sooner, if you add them", "c96.vpv0": "−$4,829", "c96.vchg": "Change stores or licenses", "c96.chex": "A chain of 10 stores, for example", "c96.chxl": "Permit expediters", "c96.chx0": "$20,000 to $75,000", "c96.chxs0": "10 openings × $2,000 to $7,500. Openings only, usually one city each.", "c96.chpl": "Placetta", "c96.chp0": "$17,880", "c96.chps0": "10 stores × $1,490 a year, every new license included. Openings plus a year kept current, any city.", "c96.chsl": "You keep", "c96.chs0": "$2,120 to $57,120", "c96.chss": "Against the expediter range, before agency fees, which you pay either way.", "c96.chmine": "Use my number of stores", "c96.w1": "1 week", "c96.w2": "2 weeks", "c96.w3": "3 weeks", "c96.w4": "4 weeks", "c96.w5": "5 weeks", "c96.w6": "6 weeks", "c96.w7": "7 weeks", "c96.w8": "8 weeks"});
Object.assign(T.zh, {"c96.fair": "<b>代辦公司：</b>只管開業，通常一個城市。<b>快哉：</b>開業加一整年持續跟進，任何城市。", "c96.vh": "提前開業，對您值多少", "c96.vrl": "月租金", "c96.vrph": "12,000", "c96.vsl": "開業後每週銷售額 <i>選填</i>", "c96.vsph": "15,000", "c96.vwl": "如果提前", "c96.vwr": "開業", "c96.vnote": "提前幾周由您自己假設，並非快哉的承諾。快哉目前還沒有可引用的客戶平均數據。", "c96.vemp": "輸入您的租金，看看每提前一週對您值多少。", "c96.vr": "空店少付的房租", "c96.vs": "提前賺到的銷售額", "c96.vp": "快哉，開業加一年", "c96.vrs0": "月租金 ÷ 每月 4.33 周 × 提前週數", "c96.vss0": "每週銷售額 × 提前週數（如您填寫）", "c96.vpv0": "−4,829 美元", "c96.vchg": "修改門店數或執照數", "c96.chex": "以 10 家門店的連鎖品牌為例", "c96.chxl": "許可代辦公司", "c96.chx0": "20,000 至 75,000 美元", "c96.chxs0": "10 次開店 × 2,000 至 7,500 美元。只管開業，通常每次一個城市。", "c96.chpl": "快哉", "c96.chp0": "17,880 美元", "c96.chps0": "10 家門店 × 1,490 美元/年，所有新執照全部包含。開業加一整年持續跟進，任何城市。", "c96.chsl": "您省下", "c96.chs0": "2,120 至 57,120 美元", "c96.chss": "與代辦費用區間相比，不含政府規費（兩種方式都要支付）。", "c96.chmine": "用我的門店數計算", "c96.w1": "1 周", "c96.w2": "2 周", "c96.w3": "3 周", "c96.w4": "4 周", "c96.w5": "5 周", "c96.w6": "6 周", "c96.w7": "7 周", "c96.w8": "8 周"});
Object.assign(T["en"], {"c96.vlede": "Every week sooner is worth", "c96.vto": "to you", "c96.vpay": "Pays for itself in {d} days", "c96.vpay1": "Pays for itself in 1 day", "c96.vrs": "{rent} ÷ 4.33 × {w}", "c96.vss": "{sales} × {w}", "c96.xst": " × {s} stores", "c96.vnet": "Net, if you open {w} sooner", "c96.chh": "Opening {n} stores", "c96.chxs": "{n} openings × $2,000 to $7,500. Openings only, usually one city each.", "c96.chps10": "{n} stores × $1,490 a year, every new license included. Openings plus a year kept current, any city.", "c96.chps": "{n} openings with their licenses, plus a year kept current, any city.", "c96.chup": "Up to", "c96.chupss": "Less than the expediter's high end, before agency fees.", "c96.chmore": "More than an expediter's high end", "c96.chmoress": "For openings plus a year kept current at every store. An expediter stops on opening day."});
Object.assign(T["zh"], {"c96.vlede": "每提前一週開業，對您值", "c96.vto": "", "c96.vpay": "{d} 天就回本", "c96.vpay1": "1 天就回本", "c96.vrs": "{rent} ÷ 4.33 × {w}", "c96.vss": "{sales} × {w}", "c96.xst": " × {s} 家門店", "c96.vnet": "提前 {w}開業的淨收益", "c96.chh": "開 {n} 家門店", "c96.chxs": "{n} 次開店 × 2,000 至 7,500 美元。只管開業，通常每次一個城市。", "c96.chps10": "{n} 家門店 × 1,490 美元/年，所有新執照全部包含。開業加一整年持續跟進，任何城市。", "c96.chps": "{n} 次開店及所需執照，加一整年持續跟進，任何城市。", "c96.chup": "最多省下", "c96.chupss": "低於代辦費用區間上限，不含政府規費。", "c96.chmore": "高於代辦費用區間上限", "c96.chmoress": "包含每家門店開業及一整年持續跟進；代辦公司在開業當天就結束。"});
Object.assign(T["en"], {"c96.you": "For your store in {city}", "c96.youv": "{n} licenses, Placetta {usd}", "c96.yous": "{a} at $149 and {b} at $999, from Placetta's own plan for a restaurant in {city}. Agency fees at cost.", "c96.none": "Your free plan preview counts every license and prices each one", "c96.nones": "Placetta's plan for {city} is mapped when you start, and each license shows its price before you approve it.", "c96.outs": "{s} × $1,490 a year, plus {l} licenses from $149", "c96.outc": "{s} stores × $1,490 a year. With 10 or more stores, new licenses are included.", "c96.outx": "{s} × $1,490 a year, plus {a} licenses at $149 and {b} at $999", "c96.st1": "1 store", "c96.stn": "{n} stores", "c96.from": "From {usd}"});
Object.assign(T["zh"], {"c96.you": "您在 {city} 的門店", "c96.youv": "{n} 項執照，快哉 {usd}", "c96.yous": "{a} 項每項 149 美元，{b} 項每項 999 美元，依據快哉為 {city} 一家餐廳制定的計劃。機構規費按實際金額。", "c96.none": "免費計劃預覽會列出每一項執照並逐項報價", "c96.nones": "開始後，快哉會為 {city} 梳理完整計劃，每項執照在您批准前顯示價格。", "c96.outs": "{s} × 1,490 美元/年，另加 {l} 項執照，每項 149 美元起", "c96.outc": "{s} 家門店 × 1,490 美元/年。門店達 10 家及以上，新執照全部包含。", "c96.outx": "{s} × 1,490 美元/年，另加 {a} 項執照每項 149 美元、{b} 項每項 999 美元", "c96.st1": "1 家門店", "c96.stn": "{n} 家門店", "c96.from": "{usd}起"});
Object.assign(T.en, {"h95.t5": "Tracks rule changes"});
/* Dec 2: "Check any fact yourself" (proof anyone can open) and the security contact */
Object.assign(T.en, {"ck.h": "Check any fact yourself.", "ck.sub": "Every requirement Odelia states carries the sentence that says so and the page it came from. Here are three, from three countries. Open the source and read it.", "ck.a1": "Money transmitter, United States", "ck.a2": "Work visa, United Kingdom", "ck.a3": "Money service, Hong Kong", "ck.s1": "31 CFR 1022.380, eCFR", "ck.s2": "GOV.UK", "ck.s3": "Customs and Excise Department", "sx.note": "Everyone who processes your information is listed in the <a href=\"/trust\">Trust Center</a>. Report a security issue to security@placetta.com."});
Object.assign(T.zh, {"ck.h": "每項事實，您都可以自己核對。", "ck.sub": "Odelia 陳述的每項要求，都附有原文和出處頁面。這裡有三條，來自三個國家。打開出處讀一讀。", "ck.a1": "匯款業務，美國", "ck.a2": "工作簽證，英國", "ck.a3": "金錢服務，香港", "ck.s1": "31 CFR 1022.380，eCFR", "ck.s2": "英國政府網 GOV.UK", "ck.s3": "香港海關", "sx.note": "處理您資料的每一方都列在<a href=\"/trust\">信任中心</a>。發現安全問題，請發郵件至 security@placetta.com。"});
/* Dec 2: the security section (Grok Bot's three cards; only what the Trust Center already states) */
Object.assign(T.en, {"sx.c3r5":"Roles for your team","sx.c3r5d":"Owner, admin, member, viewer"});
Object.assign(T.zh, {"sx.c3r5":"團隊角色","sx.c3r5d":"負責人、管理員、成員、只讀"});
Object.assign(T.en, {"sx.h": "Your name is on every filing.<br><em>So nothing leaves without it.</em>", "sx.sub": "A wrong fee or a missed date is a fine or a closed store. Odelia works inside limits you can see and check.", "sx.c1h": "Approval before it's filed", "sx.c1p": "Nothing is filed, paid or sent for your business without an owner's approval in the app.", "sx.c1t": "Waiting for you", "sx.c1r1": "File the plan check", "sx.c1r2": "Pay the sign permit fee", "sx.c1r3": "Text staff about their cards", "sx.c1w": "Needs your yes", "sx.c1d": "Approved by you", "sx.c1x": "Every action on the record", "sx.c1xs": "An audit trail you can export", "sx.c2h": "Every fact with its source", "sx.c2p": "Each requirement carries the sentence that states it and the page it was read on, re-read every night.", "sx.c2t": "Where this came from", "sx.c2from": "8 CFR 214.2, ecfr.gov", "sx.c2q": "\"A United States employer seeking to classify an alien as an H-1B, H-2A, H-2B, or H-3 temporary employee must file a petition\"", "sx.c2r1": "Older than 90 days", "sx.c2r1d": "No longer stated", "sx.c2x": "Not verified means she says so", "sx.c2xs": "Never a guess from memory", "sx.c3h": "Your information stays yours", "sx.c3p": "Encrypted in transit and at rest. Not used to train AI models, and never sold.", "sx.c3t": "Data controls", "sx.c3r1": "Encrypted in transit and at rest", "sx.c3r2": "Staff sign in with a second factor", "sx.c3r3": "Your content used to train AI", "sx.c3r4": "Odelia on a phone call", "sx.c3r4d": "Says she is an AI", "sx.on": "On", "sx.never": "Never", "sx.note": "Everyone who processes your information is listed in the <a href=\"/trust\">Trust Center</a>. Report a security issue to security@placetta.com."});
Object.assign(T.zh, {"sx.h": "每一份申請都署您的名。<br><em>所以沒有您的同意，什麼都不會發出。</em>", "sx.sub": "費用寫錯或錯過日期，換來的是罰款或停業。Odelia 在您看得見、查得到的邊界內工作。", "sx.c1h": "提交前先經您批准", "sx.c1p": "未經負責人在應用內批准，不會為您的企業提交、付款或發送任何內容。", "sx.c1t": "等待您處理", "sx.c1r1": "提交圖紙審查", "sx.c1r2": "支付招牌許可費", "sx.c1r3": "給員工發證件提醒", "sx.c1w": "需要您同意", "sx.c1d": "您已批准", "sx.c1x": "每個操作都有記錄", "sx.c1xs": "審計記錄可導出", "sx.c2h": "每項事實都有出處", "sx.c2p": "每項要求都附有原文和讀取它的頁面，並且每晚重新核對。", "sx.c2t": "出處", "sx.c2from": "8 CFR 214.2，ecfr.gov", "sx.c2q": "“美國僱主如需將外籍人士歸類為 H-1B、H-2A、H-2B 或 H-3 臨時僱員，必須提交申請”（原文為英文）", "sx.c2r1": "超過 90 天未核對", "sx.c2r1d": "不再陳述", "sx.c2x": "沒核實的，她會直說", "sx.c2xs": "絕不憑記憶猜測", "sx.c3h": "您的資料始終屬於您", "sx.c3p": "傳輸和存儲全程加密。不用於訓練 AI 模型，也絕不出售。", "sx.c3t": "數據控制", "sx.c3r1": "傳輸和存儲全程加密", "sx.c3r2": "員工登錄需二次驗證", "sx.c3r3": "用您的內容訓練 AI", "sx.c3r4": "Odelia 打電話時", "sx.c3r4d": "會說明自己是 AI", "sx.on": "已開啟", "sx.never": "絕不", "sx.note": "處理您資料的每一方都列在<a href=\"/trust\">信任中心</a>。發現安全問題，請發郵件至 security@placetta.com。"});
/* Dec 2: visas, the licenses that take a specialist, and suppliers, as cards with the product in them */
Object.assign(T.en, {"by.h": "More than permits.", "by.sub": "Visas for the people you hire, the licenses that take a specialist, and the suppliers you buy from. One rule for all of it: a fact comes with the sentence that states it, or Odelia says it isn't verified.", "by.c1h": "Visas for the people you hire", "by.c1p": "Work and visitor routes, each quoted from the government's own page. A country that isn't verified says so.", "by.c1t": "Work visa routes", "by.c1w": "Germany", "by.c1r1": "EU Blue Card (Germany)", "by.c1r1d": "bamf.de", "by.c1r2": "EU Blue Card (EU rule)", "by.c1r2d": "Directive 2021/1883", "by.c1r3": "Who may advise", "by.c1r3d": "Checked per country", "by.c1x": "Every route with its sentence", "by.c1xs": "Re-read at the source every night", "by.c2h": "Licenses that take a specialist", "by.c2p": "Money transmitter, FDA, alcohol, firearms: who needs it, and the rule that says so.", "by.c2t": "Do I need a money transmitter license?", "by.c2from": "31 CFR 1022.380, ecfr.gov", "by.c2q": "\"A money services business must be registered by filing such form as FinCEN may specify with FinCEN\"", "by.c2r1": "Each state's own license", "by.c2r1d": "Not verified yet", "by.c2x": "She says what she hasn't checked", "by.c2xs": "And never fills the gap from memory", "by.c3h": "Suppliers and buyers, in any country", "by.c3p": "A short list, each with the company's own website. Nothing is sent without your yes.", "by.c3t": "Paper cups, Vietnam", "by.sample": "Sample", "by.c3r1": "The company's own website", "by.c3r1d": "Opened", "by.c3r2": "Still trading", "by.c3r2d": "Not confirmed", "by.c3r3": "Minimum order", "by.c3r3d": "Not confirmed", "by.c3x": "First inquiry drafted", "by.c3xs": "Waiting for your approval"});
Object.assign(T.zh, {"by.h": "不止於許可證。", "by.sub": "為您聘用的人辦簽證，辦理需要專業人士的牌照，尋找您的供應商。只有一條規則：每項事實都附有出處原文，否則 Odelia 會說明尚未核實。", "by.c1h": "為您聘用的人辦簽證", "by.c1p": "工作簽證與訪問簽證途徑，每條都引自政府官方頁面。尚未核實的國家會直接說明。", "by.c1t": "工作簽證途徑", "by.c1w": "德國", "by.c1r1": "歐盟藍卡（德國）", "by.c1r1d": "bamf.de", "by.c1r2": "歐盟藍卡（歐盟規則）", "by.c1r2d": "第 2021/1883 號指令", "by.c1r3": "誰可以提供諮詢", "by.c1r3d": "逐國核查", "by.c1x": "每條途徑都附原文", "by.c1xs": "每晚在出處重新核對", "by.c2h": "需要專業人士的牌照", "by.c2p": "匯款、FDA、酒類、槍支：誰需要辦理，以及規定出自哪一條。", "by.c2t": "我需要匯款牌照嗎？", "by.c2from": "31 CFR 1022.380，ecfr.gov", "by.c2q": "“貨幣服務企業須按 FinCEN 指定的表格向 FinCEN 註冊”（原文為英文）", "by.c2r1": "各州自己的牌照", "by.c2r1d": "尚未核實", "by.c2x": "沒查過的，她會直說", "by.c2xs": "絕不憑記憶填補空白", "by.c3h": "任意國家的供應商和買家", "by.c3p": "一份短名單，每家附其官網。未經您同意，不會發出任何內容。", "by.c3t": "紙杯，越南", "by.sample": "示例", "by.c3r1": "公司官網", "by.c3r1d": "已打開", "by.c3r2": "是否仍在經營", "by.c3r2d": "未確認", "by.c3r3": "最低起訂量", "by.c3r3d": "未確認", "by.c3x": "已起草第一封詢價信", "by.c3xs": "等待您的批准"});
Object.assign(T.zh, {"h95.t5": "追蹤規則變化"});
Object.assign(T.en, {"g95.all": "Show all {n}", "g95.less": "Show fewer", "ag95.all": "Show all {n} regions", "calc95.open": "Try it with your rent", "calc95.less": "Hide the calculator"});
Object.assign(T.zh, {"g95.all": "顯示全部 {n} 項", "g95.less": "收起", "ag95.all": "顯示全部 {n} 個地區", "calc95.open": "用您的租金算一算", "calc95.less": "收起計算器"});
/* ===== THE PAYOFF LINE (Oct 23). The founder's one line, and every place it shows: the desktop and phone subs under the
   headline, the pricing headline and the final call to action. To swap the line, change these eight strings and nothing
   else; the crawler copy (npm run seo) picks them up from here. */
Object.assign(T.en, { "hero.subm": "Odelia gets every license you need, so you start making money sooner.", "c96.h": "Start making money sooner. <em>For less than an expediter.</em>", "final.h": "<span class=\"l1\">Start making money sooner.</span><span class=\"l2\">Hire Odelia.</span>"});
Object.assign(T.zh, { "hero.subm": "出海開店，Odelia 用中文辦好每一項執照，讓您更快開始賺錢。", "c96.h": "更快開始賺錢。<em>花得比找代辦公司還少。</em>", "final.h": "<span class=\"l1\">更快開始賺錢。</span><span class=\"l2\">讓 Odelia 加入您的團隊。</span>"});
/* land97 (Oct 24): the sample workspace from the hero, the folds, the trust strip, and the store plan month to month in every price line */
Object.assign(T.en, {"htrust": "Trusted by 31,000+ companies since 2016"});
Object.assign(T.zh, {"htrust": "自 2016 年起，31,000 多家企業的信賴之選"});
Object.assign(T.en, { "cs97.h": "Case studies and example plans", "cs97.sub": "What we mapped for real openings, and five tea houses' plans, step by step.", "xp96.h": "Our experts previously worked at", "xp96.sub": "Advisors who worked at the U.S. FDA, U.S. Customs, Harvard, MIT and more.", "calc97.h": "Your numbers: a typical opening, and what sooner is worth", "calc97.sub": "A typical restaurant opening, priced line by line, and a calculator for your rent.", "m97.aria": "More about Placetta",
  "tr97.tc": "Trust Center: security, AI, subprocessors and your rights", "tr97.encs": "Encrypted in transit and at rest. Your filings and documents are always yours.", "tr97.acc": "Two-step sign-in and audit logs", "tr97.accs": "For your whole team, with every action on the record.", "tr97.soc": "Your data, your rights", "tr97.socs": "What we keep, who processes it, and how to export or delete it, on our Trust Center.",
  "tr97.legal": "Placetta is not a law firm or a government agency. <a href=\"/trust\">Trust Center</a>, <a href=\"privacy.html\" data-legal=\"privacy.html\">Privacy</a>, <a href=\"terms.html\" data-legal=\"terms.html\">Terms</a>.",
  "st.note": "$149 a store a month, cancel anytime, or $1,490 a store a year (two months free). New licenses $149, charged when approved. Turned down because of a mistake on our side, you pay nothing. Your plan preview is free.",
  "price.sub": "$149 a store a month on the store plan, cancel anytime, or $1,490 a store a year (two months free). Each new license $149 when it's approved, or $999 for a liquor license, building plan review or an import permit. If one is turned down because of a mistake on our side, you pay nothing. Each franchisee pays for its own stores."});
Object.assign(T.zh, { "cs97.h": "客戶案例與示例方案", "cs97.sub": "我們為真實開店梳理的計劃，以及五家茶企的示例方案，逐步呈現。", "xp96.h": "我們的專家曾任職於", "xp96.sub": "顧問曾任職於美國食品藥品監督管理局、美國海關、哈佛、麻省理工等機構。", "calc97.h": "算一算：典型開店費用，以及早開業值多少", "calc97.sub": "一家典型餐廳開業的逐項價格，以及按您房租計算的工具。", "m97.aria": "更多關於快哉",
  "tr97.tc": "信任中心：安全、AI、數據處理方與您的權利", "tr97.encs": "傳輸和存儲全程加密。您的申報和文件始終歸您所有。", "tr97.acc": "兩步驗證登錄與審計日誌", "tr97.accs": "適用於全團隊，每一步操作都有記錄。", "tr97.soc": "您的數據，您的權利", "tr97.socs": "我們保存什麼、由誰處理、如何導出或刪除，都寫在信任中心。",
  "tr97.legal": "快哉不是律師事務所，也不是政府機構。<a href=\"/trust\">信任中心</a>、<a href=\"privacy.html\" data-legal=\"privacy.html\">隱私政策</a>、<a href=\"terms.html\" data-legal=\"terms.html\">服務條款</a>。",
  "st.note": "門店方案每家門店每月 149 美元，可隨時取消，或每家門店每年 1,490 美元（免兩個月）。新執照每項 149 美元，獲批時收取；如因我們的失誤被退回，您無需付費。計劃預覽免費。",
  "price.sub": "門店方案每家門店每月 149 美元，可隨時取消，或每家門店每年 1,490 美元（免兩個月）。每項新執照獲批時收取 149 美元，酒類執照、建築圖紙審查或進口許可每項 999 美元。如因我們的失誤被退回，您無需付費。每位加盟商為自己的門店付費。"});

/* c98 (Oct 27): the comparison's rows are questions, a status row, Placetta's own line on how long, and the price
   with its number set large (renderPrice writes it as HTML) */
Object.assign(T.en, {"c98.q1": "What does it cost?", "c98.q2": "Who files?", "c98.q3": "What happens after opening?", "c98.q4": "How do you see where it stands?", "c98.q5": "How long does it take?", "c96.c2": "<em>$1,490</em> a store a year", "c96.c2m": "<em>$149</em> a store a month", "c96.c4": "Renewals and inspections handled, so you can focus on scaling.", "c98.sa": "Ask the office", "c98.sb": "Ask the expediter", "c98.su": "Every license, live in your dashboard", "c98.l": "Filed once you approve", "c98.ls": "Odelia follows up until the agency decides."});
Object.assign(T.zh, {"c98.q1": "費用多少？", "c98.q2": "誰來提交？", "c98.q3": "開業之後呢？", "c98.q4": "進度怎麼查？", "c98.q5": "要多久？", "c96.c2": "每家門店每年<em>1,490 美元</em>", "c96.c2m": "每家門店每月<em>149 美元</em>", "c96.c4": "續期和檢查都替您辦好，您只管專心擴張。", "c98.sa": "去問律師事務所", "c98.sb": "去問代辦公司", "c98.su": "每項執照的進度，在看板上實時可見", "c98.l": "您一批准就提交", "c98.ls": "Odelia 持續跟進，直到機構作出決定。"});
/* c99 (Oct 27): the comparison reads like a pricing table: one short line a cell, the rest on a muted line under it */
Object.assign(T.en, {"c99.a3": "The attorney's office", "c99.a3s": "Billed by the hour", "c99.c4": "Renewals and inspections handled", "c99.c4s": "So you can focus on scaling."});
Object.assign(T.zh, {"c99.a3": "律師事務所", "c99.a3s": "按小時計費", "c99.c4": "續期和檢查都替您辦好", "c99.c4s": "您只管專心擴張。"});

Object.assign(T.en, {"vs.1": "Mapped 8 licenses and permits", "vs.2": "Prepared the health permit packet", "vs.3": "Waiting for your approval", "vs.3d": "You approved it", "vs.4": "Filed with Santa Clara County DEH", "vs.okd": "Approved"});
Object.assign(T.zh, {"vs.1": "梳理出 8 項執照和許可", "vs.2": "備好衛生許可申請材料", "vs.3": "等待您批准", "vs.3d": "您已批准", "vs.4": "已提交至聖克拉拉縣環境衛生局", "vs.okd": "已批准"});
/* land98: the hero's live count and the pay-and-safety band under the price table */
Object.assign(T.en, {
  "pb.h": "What you pay", "pb.p1": "$149 a store a month", "pb.p1s": "Billed monthly, cancel anytime. Or $1,490 a year, two months free.", "pb.p2": "$149 a license, charged when it's approved", "pb.p2s": "$999 for a liquor license, building plan review or an import permit. Turned down because of a mistake on our side, you pay nothing.", "pb.p3": "No credits, no usage meter", "pb.p3s": "Agency fees are paid at cost, by you, directly to each agency.",
  "pb.sh": "Never without you", "pb.s1": "Odelia never signs, attests, pays or submits without your approval", "pb.s1s": "You see each application first. Nothing is filed until you say so.", "pb.s2": "Odelia always says she's an AI agent", "pb.s2s": "Every time she calls an agency for you.", "pb.s3": "Every action on the record", "pb.s3s": "An append-only audit trail you can export as CSV.",
  "tr97.accs": "For your whole team, with every action on the record, exportable as CSV."});
Object.assign(T.zh, {
  "pb.h": "您要付的費用", "pb.p1": "每家門店每月 <span class=\"keep\">149 美元</span>", "pb.p1s": "按月計費，可隨時取消。或每年 1,490 美元，免兩個月。", "pb.p2": "每項執照 149 美元，獲批時才收取", "pb.p2s": "酒類執照、建築圖紙審查或進口許可每項 999 美元。如因我們的失誤被退回，您無需付費。", "pb.p3": "沒有點數，不按用量計費", "pb.p3s": "政府規費按實際金額，由您直接支付給各機構。",
  "pb.sh": "每一步都經過您", "pb.s1": "未經您批准，Odelia 絕不簽署、聲明、付款或提交", "pb.s1s": "每份申請先給您過目，您確認後才提交。", "pb.s2": "Odelia 始終表明自己是 AI 助手", "pb.s2s": "她每次替您致電機構時都會說明。", "pb.s3": "每個操作都有記錄", "pb.s3s": "只增不改的審計記錄，可導出為 CSV。",
  "tr97.accs": "適用於整個團隊，每個操作都有記錄，可導出為 CSV。"});
/* land9 (Oct 29): the home page keeps the hero, proof, how it works, price, FAQ and the last call; the rest is on /more.html, one quiet row of links away */
Object.assign(T.en, {"more.title": "More about Placetta: case studies, coverage and plans", "more.h": "More about Placetta", "more.sub": "Case studies, the numbers, where we work and the people behind Odelia.", "lk.aria": "More about Placetta", "lk.why": "Why we exist", "lk.studies": "Case studies", "lk.numbers": "Your numbers", "lk.plans": "More plans", "lk.trust": "Trust and security", "lk.cost": "Permits and your opening date", "lk.industries": "Permits by industry", "lk.apps": "Apps Odelia works in", "lk.where": "Where we work", "lk.cn": "Teams in China and the US", "lk.experts": "Our experts", "trl.tc": "Trust Center", "trl.vault": "Logins in an encrypted vault"});
Object.assign(T.zh, {"more.title": "快哉：客戶案例、覆蓋範圍與方案", "more.h": "更多關於快哉", "more.sub": "客戶案例、費用測算、服務範圍，以及 Odelia 背後的團隊。", "lk.aria": "更多關於快哉", "lk.why": "我們為何存在", "lk.studies": "案例研究", "lk.numbers": "費用測算", "lk.plans": "更多方案", "lk.trust": "信任與安全", "lk.cost": "許可與開業日期", "lk.industries": "各行業許可", "lk.apps": "Odelia 支持的應用", "lk.where": "服務範圍", "lk.cn": "中美兩地團隊", "lk.experts": "我們的專家", "trl.tc": "信任中心", "trl.vault": "登錄信息加密保管"});
/* copy each PROOF flag unlocks; while a flag is false, T above holds the safe wording */

/* furniture variant: placetta.com/furniture or ?for=furniture */
const VARIANT = (/^\/furniture\/?$/.test(location.pathname) || /[?&]for=furniture\b/.test(location.search)) ? "furniture" : "";
if (VARIANT === "furniture") {
  document.documentElement.classList.add("ind-furniture");
  document.title = "Placetta for furniture brands";
  whenLoaded(() => { const b = document.querySelector('.inb[data-k="10"]'); if (b) b.click(); scrollTo(0, 0); });
  const fuT = () => {
  Object.assign(T["en"], {"hero.h1":"Your showroom is built.<br><em>Your licenses aren't.</em>", "brands.l":"Built for brands like", "st.ph":"Where are you opening? e.g. a showroom in Los Angeles",
    "fu.h":"What a furniture brand files to sell in a new market.", "fu.sub":"From the first container to the hundredth showroom, every filing comes from the agency's own rules. Odelia maps them for your markets, files with your approval and renews them before they lapse.", "fu.c1":"Importing into the US", "fu.c1a":"Lacey Act declaration", "fu.c1as":"A plant and plant product declaration (PPQ Form 505) for wood products, filed by the importer.", "fu.c1b":"Formaldehyde rules for composite wood", "fu.c1bs":"TSCA import certification, and a TSCA Title VI compliance label on finished goods with the fabricator's name and production date.", "fu.c1c":"Tip-over standard", "fu.c1cs":"Dressers, chests and armoires must pass three stability tests, ship with an anti-tip device and carry a certificate of compliance (16 CFR part 1261).", "fu.c2":"Selling in each state", "fu.c2a":"California furniture license", "fu.c2as":"A state license before you operate as a retailer, importer, wholesaler or manufacturer of upholstered furniture.", "fu.c2b":"Sales tax and business registration", "fu.c2bs":"Registration in each state where you open, sell or store inventory, with returns and renewals on a calendar.", "fu.c3":"Showrooms and warehouses", "fu.c3a":"Every showroom", "fu.c3as":"Business license, certificate of occupancy and sign permits, in the order the city issues them.", "fu.c3b":"Every warehouse", "fu.c3bs":"Fire and storage permits, and the inspections that keep them current.", "fu.c4":"Expanding overseas", "fu.c4a":"EU Deforestation Regulation", "fu.c4as":"Due diligence for wood products placed on the EU market, applying to large companies from 30 December 2026.", "fu.c4b":"EU General Product Safety Regulation", "fu.c4bs":"Products from outside the EU need a responsible economic operator in the EU.", "fu.c5":"Customs and tariffs", "fu.c5a":"Importer of record and bond", "fu.c5as":"A single-entry or continuous customs bond, and from January 5, 2027 a foreign importer of record must be CTPAT validated or use a CTPAT validated broker.", "fu.c5b":"Section 301 and 232 tariffs", "fu.c5bs":"Most Chinese-origin furniture pays an added Section 301 duty. Upholstered wooden furniture, kitchen cabinets and vanities pay Section 232 tariffs, set to rise on January 1, 2027.", "fu.c5c":"Antidumping order on bedroom furniture", "fu.c5cs":"Wooden beds, nightstands, dressers and armoires from China fall under order A-570-890, with a cash deposit at entry.", "fu.c5d":"Forced labor proof", "fu.c5ds":"Goods made in Xinjiang or by entities on the UFLPA list are presumed barred, so every input needs a traceable supply chain.", "fu.c6":"California product rules", "fu.c6a":"CARB formaldehyde", "fu.c6as":"Composite wood meets California's formaldehyde limits through a third-party certifier, with a label on finished goods.", "fu.c6b":"Proposition 65", "fu.c6bs":"Warnings for listed chemicals on products sold in California. From January 1, 2028 the short-form warning names a chemical.", "fu.c6c":"TB 117-2013", "fu.c6cs":"Upholstered furniture meets the smolder standard and carries a label saying whether it contains added flame retardants.", "fu.c7":"Building a US plant", "fu.c7a":"Air permits for finishing lines", "fu.c7as":"A state permit before spray booths and finishing lines go in, and EPA's wood furniture rule (40 CFR 63 subpart JJ) for major sources.", "fu.c7b":"Stormwater and worker safety", "fu.c7bs":"Industrial stormwater coverage, and OSHA's wood dust and combustible dust rules.", "fu.c7c":"Zoning, building and fire", "fu.c7cs":"Zoning approval, building permits, fire inspections and the certificate of occupancy, in the order the county issues them.", "fu.c8":"Buying US land", "fu.c8a":"CFIUS review", "fu.c8as":"A foreign buyer's purchase or lease of land near a listed military installation can come under federal review.", "fu.c8b":"State land laws", "fu.c8bs":"Florida bars companies based in China from owning most real property, and Texas restricts buyers tied to designated countries. Other states limit farmland and sites near military bases.", "fu.note":"Agencies change their rules. Odelia re-reads each official source before she files. Tariff rates depend on each product's HTS code and origin."});
  Object.assign(T["zh"], {"hero.h1":"展廳已經建好，<br><em>執照還沒有。</em>", "brands.l":"適用於這些品牌", "st.ph":"您在哪裡開店？例如洛杉磯的展廳",
    "fu.h":"傢俱品牌進入新市場需要申報什麼。", "fu.sub":"從第一個貨櫃到第一百個展廳，每項申報都依據主管機構自己的規定。Odelia 為您的市場逐項梳理，經您批准後提交，並在到期前續辦。", "fu.c1":"進口到美國", "fu.c1a":"《雷斯法案》申報", "fu.c1as":"木製品須由進口商提交植物及植物產品申報（PPQ 505 表）。", "fu.c1b":"複合木材甲醛規定", "fu.c1bs":"TSCA 進口證明；含複合木材的成品須貼 TSCA Title VI 合規標籤，註明製造商名稱和生產年月。", "fu.c1c":"防傾倒標準", "fu.c1cs":"鬥櫃、五斗櫃和衣櫃須通過三項穩定性測試，隨附防傾倒裝置，並出具合規證書（16 CFR 第 1261 部分）。", "fu.c2":"在各州銷售", "fu.c2a":"加州傢俱執照", "fu.c2as":"在加州以軟體傢俱零售商、進口商、批發商或製造商身份經營前，須取得州執照。", "fu.c2b":"銷售稅與營業登記", "fu.c2bs":"在開店、銷售或存放庫存的每個州完成登記，報稅和續期按日曆進行。", "fu.c3":"展廳與倉庫", "fu.c3a":"每個展廳", "fu.c3as":"營業執照、使用許可證和招牌許可，按城市的審批順序辦理。", "fu.c3b":"每個倉庫", "fu.c3bs":"消防和倉儲許可，以及保持有效所需的檢查。", "fu.c4":"拓展海外", "fu.c4a":"歐盟《零毀林法規》", "fu.c4as":"在歐盟市場投放木製品須開展盡職調查，大型企業自 2026 年 12 月 30 日起適用。", "fu.c4b":"歐盟《通用產品安全法規》", "fu.c4bs":"歐盟以外的產品須在歐盟境內指定負責的經濟經營者。", "fu.c5":"清關與關稅", "fu.c5a":"進口商與海關保證金", "fu.c5as":"單次或連續海關保證金；自 2027 年 1 月 5 日起，境外進口商須通過 CTPAT 驗證，或委託通過 CTPAT 驗證的報關行。", "fu.c5b":"301 與 232 關稅", "fu.c5bs":"多數中國原產傢俱須加徵 301 關稅。木製軟體傢俱、櫥櫃和浴室櫃須繳納 232 關稅，並定於 2027 年 1 月 1 日上調。", "fu.c5c":"臥室傢俱反傾銷令", "fu.c5cs":"中國產木製床、床頭櫃、鬥櫃和衣櫃受 A-570-890 號反傾銷令約束，入境時須繳納現金保證金。", "fu.c5d":"強迫勞動舉證", "fu.c5ds":"在新疆生產或由 UFLPA 清單實體生產的貨物被推定禁止入境，因此每種原料都須有可追溯的供應鏈。", "fu.c6":"加州產品規定", "fu.c6a":"CARB 甲醛規定", "fu.c6as":"複合木材須經第三方認證機構認證符合加州甲醛限值，成品須貼標籤。", "fu.c6b":"65 號提案", "fu.c6bs":"在加州銷售的產品須就所列化學物質作出警示。自 2028 年 1 月 1 日起，簡短警示須寫明化學物質名稱。", "fu.c6c":"TB 117-2013", "fu.c6cs":"軟體傢俱須符合陰燃標準，並貼標籤註明是否添加阻燃劑。", "fu.c7":"在美國建廠", "fu.c7a":"塗裝線空氣許可", "fu.c7as":"安裝噴漆房和塗裝線前須取得州許可；主要排放源還須符合 EPA 木製傢俱規定（40 CFR 63 JJ 子部分）。", "fu.c7b":"雨水排放與職業安全", "fu.c7bs":"工業雨水排放許可，以及 OSHA 的木粉塵和可燃粉塵規定。", "fu.c7c":"分區、建築與消防", "fu.c7cs":"分區審批、建築許可、消防檢查和使用許可證，按縣裡的審批順序辦理。", "fu.c8":"在美國購地", "fu.c8a":"CFIUS 審查", "fu.c8as":"外國買方在所列軍事設施附近購買或租賃土地，可能須接受聯邦審查。", "fu.c8b":"各州土地法", "fu.c8bs":"佛羅里達州禁止總部在中國的公司擁有大部分不動產，德州限制與指定國家相關的買方。其他州限制農地及軍事基地附近的場地。", "fu.note":"主管機構會修改規定。Odelia 每次提交前都會重新核對官方來源。關稅稅率取決於每種產品的 HTS 編碼和原產地。"});
  };
  fuT();
  whenParsed(() => { fuT(); if (typeof applyAll === "function") applyAll(); if (typeof renderStrip === "function") renderStrip(); });
}

const CLAIMS = {
 stats31000: {
  en:{"pf.s1":"businesses served worldwide since 2016", "pf.n2":"3+ per day", "pf.s2":"new US businesses served, on average", "pf.s2b":"new US businesses served each day, on average", "price.proof":"31,000+ businesses served worldwide since 2016", "diff.c1":"Customers since 2016", "diff.c2":"Return customers", "map.n3":"3+ per day", "map.s3":"new US businesses served, on average, since 2016", "map.n3w":"7+ per day", "map.s3w":"new businesses served worldwide, on average, since 2016", "map.t1":"Most brand openings", "map.t2":"Active market", "map.t3":"Growing market", "map.sub":"From São Paulo to Nairobi to Kuala Lumpur, one team files the paperwork. The darker the market, the more brands we open there."},
  zh:{"pf.s1":"自 2016 年起服務過的全球企業", "pf.n2":"每天 3 家以上", "pf.s2":"平均每天服務的美國新企業", "pf.s2b":"平均每天服務的美國新企業", "price.proof":"自 2016 年起已服務全球 31,000+ 家企業", "diff.c1":"2016 年以來服務的客戶", "diff.c2":"回頭客戶比例", "map.n3":"每天 3 家以上", "map.s3":"2016 年以來，平均每天新服務的美國企業", "map.n3w":"每天 7 家以上", "map.s3w":"2016 年以來，平均每天在全球新服務的企業", "map.t1":"開店最多", "map.t2":"活躍市場", "map.t3":"增長市場", "map.sub":"從聖保羅到內羅畢，再到吉隆坡，同一支團隊為您辦妥所有手續。顏色越深，我們在當地幫助開店的品牌越多。"}},
 freightVolume: {
  en:{"map.fs":"containers of customer goods we help bring into new markets every year"},
  zh:{"map.fs":"個貨櫃：每年我們協助客戶運入新市場的貨物"}},
 monthsSooner: {
  en:{"proof.h":"Brands open sooner with Placetta."},
  zh:{"proof.h":"品牌藉助快哉，更早開業。"}},
 backersLogos: {
  en:{"bk.h":"Advised by operators from", "bk.hero":"Advised by operators from OpenAI, Anthropic, SpaceX and 31 more"},
  zh:{"bk.h":"我們的顧問來自", "bk.hero":"顧問來自 OpenAI、Anthropic、SpaceX 等 34 家公司"}},
 customerNames: {
  en:{"brands.l":"Built for brands like", "nav.cases":"Customers", "bel.cases":"Case studies", "aria.brands":"Brands", "tea.tabs":"Example plans", "tea.sub":"Five tea houses", "proof.sub":"Operators in their own words, and the plans we map for brands like theirs.", "inv.l":"The brands we serve are backed by"},
  zh:{"brands.l":"適用於這些品牌", "nav.cases":"客戶案例", "bel.cases":"客戶案例", "aria.brands":"合作品牌", "tea.tabs":"示例方案", "tea.sub":"五家茶企", "proof.sub":"聽聽加盟商怎麼說，再看看我們為同類品牌梳理的開店計劃。", "inv.l":"我們服務的品牌獲得以下機構投資"}},
 testimonials: {
  en:{"ts.tabs":"Customer stories"},
  zh:{"ts.tabs":"客戶故事"}},
 chagee: {
  en:{"pf.n4":"5 months", "pf.s4":"saved in approval time for Ferrari", "price.q":"“Placetta got our approvals through 5 months sooner than we planned.”", "price.qr":"Owner, Ferrari dealer. 5 months saved"},
  zh:{"pf.n4":"5 個月", "pf.s4":"為法拉利節省的審批時間", "price.q":"“快哉讓我們的審批比計劃提前 5 個月完成。”", "price.qr":"法拉利經銷商店主，節省 5 個月"}},
 stanford: {
  en:{"pf.n5":"4 months", "pf.s5":"to approve all 9 of Stefan's permits and filings"},
  zh:{"pf.n5":"4 個月", "pf.s5":"Stefan 的 9 項許可與申報全部獲批"}}
};
for (const f in CLAIMS) if (PROOF[f]) for (const l of ["en", "zh"]) Object.assign(T[l], CLAIMS[f][l]);


/* ============ data ============ */
const PLAN = [
 {n:["Foreign LLC registration","外州有限責任公司登記"],a:["CA Secretary of State","加州州務卿"],l:"state",s:0,d:1.6,w:[1,2]},
 {n:["Seller's permit","銷售許可證"],a:["CDTFA","加州稅費管理局"],l:"state",s:.5,d:3,w:[2,3]},
 {n:["Business tax certificate","營業稅證書"],a:["City of San José","聖何塞市"],l:"city",s:1,d:4.4,w:[2,4]},
 {n:["Health permit plan check","衛生許可圖紙審查"],a:["Santa Clara County DEH","聖克拉拉縣環境衛生局"],l:"county",s:2,d:8.2,w:[3,9]},
 {n:["Tenant improvement permit","室內裝修建築許可"],a:["San José Building Division","聖何塞建築部門"],l:"city",s:2,d:10.6,w:[3,11]},
 {n:["Fire clearance","消防審批"],a:["San José Fire Department","聖何塞消防局"],l:"city",s:6,d:12.2,w:[6,12]},
 {n:["Sign permit","招牌許可"],a:["City of San José","聖何塞市"],l:"city",s:9,d:13.6,w:[10,12]},
 {n:["Certificate of occupancy","使用許可證"],a:["After final inspection","最終驗收後簽發"],l:"city",s:13.6,d:16,w:[13,16],blk:true}
];
const STORIES = [
 {k:["Sacramento restaurant","薩克拉門託餐廳"],big:["8 mo","8 個月"],sub:["planned: 2 months","原計劃：2 個月"],
  q:["Expected to open in 2 months. It waited 8, spent $100,000 on permits, and estimates the delay cost about $1M in revenue.","原計劃 2 個月開業，實際等了 8 個月，許可花費 10 萬美元，延誤估計造成約 100 萬美元營收損失。"],
  src:["San Francisco Chronicle","《舊金山紀事報》"],mo:[8,8],cells:i=> i===1?"r p": i<8?"r": i===8?"o":"",leg:["r","p","o"]},
 {k:["Chinese tea chain, first US store","中國茶飲品牌，美國首店"],big:["7 mo","7 個月"],sub:["to open the first US store","美國首店開業耗時"],
  q:["A Chinese tea chain needed 7 months to open its first store in the US.","一家中國茶飲品牌在美國開出第一家門店，用了 7 個月。"],
  src:["Reuters via Malay Mail","路透社（經《馬來郵報》轉載）"],mo:[7,7],cells:i=> i<7?"r": i===7?"o":"",leg:["r","o"]},
 {k:["Typical new restaurant","典型的新餐廳"],big:["3 to 6 mo","3 至 6 個月"],sub:["permit phase alone","僅許可審批階段"],
  q:["The permit phase alone typically takes 3 to 6 months, before a single customer walks in.","僅許可審批階段通常就需要 3 到 6 個月，期間沒有一位顧客上門。"],
  src:["DoorDash Merchants","DoorDash 商家平臺"],mo:[3,6],cells:i=> i<3?"r": i<6?"m":"",leg:["r","m"]}
];
const TIERS = [
  {l:["Store plan","門店方案"],v:["$1,490","1,490 美元"],u:["/store a year","/門店/年"],ps:["Billed yearly, two months free","按年計費，免兩個月"],cta:["Get my plan","獲取我的計劃"],tag:["Most popular for chains","連鎖品牌首選"],hl:1,n:["For every store, open or opening, kept current.","適用於每家門店，已開業或籌備中，始終合規。"],f:[["Every license and renewal date tracked, with alerts","跟蹤每一項執照與續期日期，並提醒"],["Renewals Odelia files on her own, included","Odelia 自行提交的續期，全部包含"],["Your document vault, and Odelia for your whole team","文件庫，以及全團隊可用的 Odelia"],["10 or more stores: every new license included too","10 家及以上門店：每項新執照也全部包含"]]},
  {l:["New licenses","新執照"],v:["$149","149 美元"],u:["/license, when approved","/項，獲批時"],ps:["$999 for a liquor license, building plan review or an import permit.","酒類執照、建築圖紙審查或進口許可每項 999 美元。"],cta:["Get my plan","獲取我的計劃"],n:["Charged when the license is approved. If it's turned down because of a mistake on our side, you pay nothing.","執照獲批時收取。如因我們的失誤被退回，您無需付費。"],f:[["Mapped, filled by Odelia and filed with your approval","逐項梳理，由 Odelia 填寫，經您批准後提交"],["Tracked to approval, in English or Chinese","跟蹤至獲批，中英文均可"],["Government fees passed through at cost","政府規費按實際金額代付"]]},
  {l:["Renewals outside the plan","方案外續期"],v:["$99","99 美元"],u:["/renewal","/次"],ps:["Only when the store plan doesn't include it","僅在門店方案不包含時收取"],cta:["Get my plan","獲取我的計劃"],n:["A renewal that needs our team, or for a store without the plan.","需要團隊處理的續期，或未開通方案門店的續期。"],f:[["Started 60 days before it's due","到期前 60 天開始辦理"],["Charged only after your one-tap approval","經您一鍵批准後才收費"]]},
  {l:["Plan preview","計劃預覽"],v:["Free","免費"],u:["",""],ps:["No card needed","無需綁卡"],cta:["Get my free plan","獲取免費計劃"],n:["Every license a store needs, in order, with agency fees and timelines.","門店所需的每一項執照，按順序排列，附機構規費與時間。"],f:[["Ready in about a minute","約一分鐘即可生成"],["Every agency linked to its own page","每個機構都鏈接到其官方頁面"]]},
];
const FAQ = [
 [["How much does it cost?", "費用是多少？"],["$149 a store a month on the store plan, cancel anytime, or $1,490 a store a year (two months free): tracking, renewal monitoring, alerts, your document vault, Odelia, and the renewals she files on her own. Each new license is $149, or $999 for a liquor license, building plan review or an import permit, charged when the license is approved. If it's turned down because of a mistake on our side, you pay nothing. Turned down for another reason, such as zoning or information it was given, it's charged too. A renewal the plan doesn't include is $99. With 10 or more stores on the plan, every new license is included. Your plan preview is free. Government fees are paid at cost, by you directly to each agency. <a href=\"/pricing\" data-sec=\"pricing\">See pricing</a>", "門店方案每家門店每月 149 美元，可隨時取消，或每家門店每年 1,490 美元（免兩個月）：跟蹤、續期監控、提醒、文件庫、Odelia，以及她自行提交的續期。每項新執照 149 美元，酒類執照、建築圖紙審查或進口許可每項 999 美元，在執照獲批時收取。如因我們的失誤被退回，您無需付費；因分區規定或所提供的信息等其他原因被退回，同樣收費。方案不包含的續期每次 99 美元。方案內有 10 家及以上門店時，每項新執照全部包含。計劃預覽免費。政府規費按實際金額，由您直接支付給各機構。<a href=\"/pricing\" data-sec=\"pricing\">查看價格</a>"]],
 [["Who pays, headquarters or the franchisee?","由總部付費還是加盟商付費？"],["Usually each franchisee pays for its own locations, and headquarters makes Odelia the required compliance system in the franchise agreement. A brand can also pay for every store itself.","通常由每位加盟商為自己的門店付費，總部在加盟協議中將 Odelia 設為統一要求的合規系統。品牌也可以為所有門店統一付費。"]],
 [["What's in the free plan preview?", "免費的計劃預覽包含什麼？"],["Every license, permit and registration your store needs, from federal to city, in the order they run, with timelines and estimated agency fees. It's ready in minutes and costs nothing.", "您的門店所需的每一項執照、許可和登記，從聯邦到市級，按辦理順序排列，附時間表和預估規費。幾分鐘即可生成，不收任何費用。"]],
 [["What happens after my store opens?","門店開業之後呢？"],["We keep it compliant. Renewal dates, inspections and rule changes are tracked for every location, and the policy monitor tells you what each change means for your stores and what to do next.","我們持續為您保持合規。每家門店的續期日期、檢查和規則變化都會被跟蹤，政策監測會告訴您每項變化對門店意味著什麼、下一步該做什麼。"]],
 [["Who files the applications?","申請由誰提交？"],["Odelia, Placetta's AI agent, prepares each application from your documents. You review and approve it, then Odelia files it and follows up until the agency decides. When an agency needs a person, in person or on the phone, our team steps in.","快哉的智能代理 Odelia 根據您的資料準備每一份申請。您審閱並確認後，由 Odelia 提交，並持續跟進直至機構作出決定。如機構需要專人到場或電話溝通，由我們的團隊接手。"]],
 [["Do you do trademarks, patents, EIN and ITIN?","商標、專利、EIN 和 ITIN 也能辦嗎？"],["Yes. Odelia fills the IRS's own forms for an EIN and an ITIN, and your US trademark application, which you file in your own USPTO account; an owner based outside the US needs a US attorney for a trademark, and we introduce one you engage directly. For a patent, she lays out every step, fee and deadline, and the inventor writes it and files it in their own name.","可以。Odelia 用 IRS 的官方表格為您填好 EIN 和 ITIN 申請，也填好美國商標申請，由您用自己的 USPTO 賬戶提交；住所在美國境外的所有人申請商標須委託美國律師，我們可以介紹，由您直接聘請。專利則由她列出每一步、每項費用和期限，由發明人自己撰寫，並以本人名義提交。"]],
 [["What if a filing is rejected?","申請被退回怎麼辦？"],["Odelia reads the agency's reason, corrects the application with you and resubmits it, and our team steps in when the agency needs a person. Nothing is filed without your approval.","Odelia 會讀取機構給出的原因，與您一起修正後重新提交；如機構需要專人處理，由我們的團隊接手。未經您批准，不會提交任何申請。"]],
 [["Can I get a refund?", "可以退款嗎？"],["Yes, when the mistake is ours. If an agency turns a filing down because of a mistake on our side, you pay nothing for it: we refund what you paid us for it and pay back any agency fee it cost you, in money, not credit. Other fees aren't refunded, except where the law requires it or under a guarantee bought before October 2026, as our <a href=\"terms.html\" data-legal=\"terms.html\">terms</a> say. You can turn auto-renew off at any time in Settings, Billing; the plan ends with your current billing period and you keep the service until then. Questions about a charge: email <a href=\"mailto:support@placetta.com\">support@placetta.com</a>.", "可以，只要是我們的失誤。如因我們的失誤導致機構退回申請，這一項您無需付費：您為此支付給我們的費用全額退還，因此損失的機構規費也由我們賠付，均實際支付給您，不折算為抵用額。其他費用不予退還，但法律要求退款、或 2026 年 10 月前購買的保障所涵蓋的情形除外，詳見我們的<a href=\"terms.html\" data-legal=\"terms.html\">服務條款</a>。您可以隨時在“設置 → 賬單”中關閉自動續費，方案在當前計費週期結束時終止，在此之前服務照常。對某筆費用有疑問，請發郵件至 <a href=\"mailto:support@placetta.com\">support@placetta.com</a>。"]],
 [["Is this legal advice?","這是法律意見嗎？"],["No. Placetta is software and a managed service. Where a step requires a licensed attorney, we introduce an independent attorney you engage directly. Placetta takes no referral fee.","不是。快哉是軟件和託管服務。如某一步驟需要持牌律師，我們會為您介紹獨立執業的律師，由您直接聘請。快哉不收取介紹費。"]],
 [["Which markets do you cover?","覆蓋哪些市場？"],["All 50 US states and 180+ countries. Tell us your target city and we'll map every license, permit and registration it requires.","美國全部 50 個州，以及全球 180 多個國家和地區。告訴我們您的目標城市，我們會列出當地所需的全部執照、許可和登記。"]],
 [["How fast can you open my location?", "多快能讓我的門店開業？"],["It depends on the jurisdiction and your build-out. Your free plan preview includes a projected timeline before you commit. Timelines are estimates, not a promise.", "取決於所在轄區和裝修工程。您的免費計劃預覽會在您決定前給出預計時間表。時間均為預估，並非承諾。"]],
 [["Can my team at home work in its own language?","我在中國的團隊可以用中文協作嗎？"],["Yes. Placetta reads in 36 languages, so your team at home sees the same plan as your team in New York. We also flag US-specific risks early, like state limits on foreign-owned leases.","可以。您的計劃、看板和每次更新都支持中英文，上海或深圳的團隊與紐約團隊看到的是同一份計劃。我們還會盡早提示美國特有的風險，例如部分州對外資企業租賃的限制。"]]
];
const CHECK = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.6" stroke="#0F1B33" stroke-width="1.2"/><path d="M6.3 9.1l1.9 1.9 3.6-4" stroke="#0F1B33" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ============ state + i18n ============ */
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lang = "en";
const ONZH = /^\/zh(-hant)?(\.html)?\/?$/.test(location.pathname);
try { const q = new URLSearchParams(location.search).get("lang"), s = localStorage.getItem("placetta-lang"); if (ONZH) lang = "zh"; else if (q === "en" || q === "zh") { lang = q; localStorage.setItem("placetta-lang", q); } else if (s === "en" || s === "zh") lang = s; else if ((navigator.language||"").toLowerCase().startsWith("zh")) lang = "zh"; }
catch(e){ if ((navigator.language||"").toLowerCase().startsWith("zh")) lang = "zh"; }
// /more.html: the sections that left the home page (land9), with the same header, footer and lead sheet. One script
// serves both pages, so a section's observer is handed nothing on the page that doesn't show it: that's a no-op here
const IntersectionObserver = class extends window.IntersectionObserver { observe(el){ if (el) super.observe(el); } };
const PG_MORE = !!document.querySelector(".pgm");
const L = () => lang === "zh" ? 1 : 0;
const t = k => (T[lang][k] ?? T.en[k] ?? k);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

window.dataLayer = window.dataLayer || [];
let onTrack = null;
function track(event, data){ window.dataLayer.push(Object.assign({event, lang, ts: Date.now()}, data || {})); if (onTrack) try { onTrack(event); } catch(e){} }

// Website intent (Dec 14): when someone reads pricing, runs a calculator or starts a plan, the page tells Placetta,
// so the founder can follow up inside a day (supabase/functions/intent). Nothing is sent for visitors with Global
// Privacy Control or Do Not Track on. An email goes only when the visitor gave it in a plan request or is signed in.
(function(){
  try { if (navigator.globalPrivacyControl || navigator.doNotTrack === "1" || window.doNotTrack === "1") return; } catch(e){ return; }
  var URL_ = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/intent", sent = {}, sid;
  try { sid = localStorage.getItem("placetta-vid"); if (!sid) { sid = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9-]/gi, "").slice(0, 36); localStorage.setItem("placetta-vid", sid); } } catch(e){ return; }
  function who(){ try { var s = JSON.parse(localStorage.getItem("sb-esquxzcfsylffuijvzec-auth-token") || "null"); if (s && s.user && s.user.email) return s.user.email; var h = JSON.parse(localStorage.getItem("placetta-handoff") || "null"); return h && h.email || null; } catch(e){ return null; } }
  function send(sig){ if (sent[sig]) return; sent[sig] = 1; try { fetch(URL_, {method: "POST", keepalive: true, headers: {"content-type": "application/json"}, body: JSON.stringify({s: sid, sig: sig, path: location.pathname, ref: document.referrer ? new URL(document.referrer).host : "", email: who()})}).catch(function(){}); } catch(e){} }
  var FWD = {price_plan_click:1, value_calc:1, rent_calculator:1, sample_plan_click:1, form_open:1, starter_submit:1};   // a request itself goes with the row it's saved as (hearLead)
  onTrack = function(ev){ if (FWD[ev]) send(ev); };
  var p = document.getElementById("pricing"), tm;
  if (p && "IntersectionObserver" in window) new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) tm = setTimeout(function(){ send("pricing_view"); }, 3000); else clearTimeout(tm); }); }, {threshold: .35}).observe(p);
})();

function applyStatic(){
  if (PG_MORE) document.title = t("more.title");
  else document.title = lang === "zh" ? "快哉 Placetta｜港澳品牌出海美國開店：執照、許可、商標、簽證一次辦好" : "Placetta | US Licenses, Permits & Trademarks for Brands Opening in America";
  // Only what differs is written (2026-12-10). The page arrives with its own language's words already in it, so
  // writing all of them again was a few hundred DOM changes for nothing on every load, and on /zh-hant, whose <html>
  // says zh-Hant, setting zh-CN and having hant.js set it back restyled the whole page twice.
  const root = document.documentElement, zhTag = root.getAttribute("data-zh-script") === "hant" ? "zh-Hant" : "zh-CN";
  const tag = lang === "zh" ? (/^zh/i.test(root.lang) ? root.lang : zhTag) : "en";
  if (root.lang !== tag) root.lang = tag;
  document.querySelectorAll("[data-i18n]").forEach(el => { const v = t(el.dataset.i18n); if (el.innerHTML !== v) el.innerHTML = v; });
  applyPh();
  document.querySelectorAll("[data-i18n-alt]").forEach(el => { const v = t(el.dataset.i18nAlt); if (el.alt !== v) el.alt = v; });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => { const v = t(el.dataset.i18nAria); if (el.getAttribute("aria-label") !== v) el.setAttribute("aria-label", v); });
  document.querySelectorAll(".lgt [data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  const lCur = document.getElementById("lCur"); if (lCur) lCur.textContent = lang === "zh" ? "中文" : "EN";
  document.querySelectorAll("a[data-legal]").forEach(a => { a.href = a.dataset.legal + "?lang=" + lang; });
}
const phS = matchMedia("(max-width:639px),(min-width:1024px) and (max-width:1279px)");   // where the box is too narrow for the whole question
function applyPh(){ document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPhS && phS.matches ? el.dataset.i18nPhS : el.dataset.i18nPh); }); }
phS.addEventListener("change", applyPh);
/* land9 (Oct 29): h is each logo's height for one optical size (equal ink at height ~ 1/sqrt(width/height)), shown in one
   grey; Blackstone's mark without its box (blackstone-word.png, its own knocked-out letters) */
const INV = [
  {k:"berkshire", n:["Berkshire Hathaway","伯克希爾·哈撒韋"], h:22}, {k:"hongshan", n:["HongShan","紅杉中國"], h:40}, {k:"a16z", n:["Andreessen Horowitz","安德森·霍洛維茨"], h:32}, {k:"openai", n:["OpenAI","OpenAI"], h:34},
  {k:"nvidia", n:["NVIDIA","英偉達"], h:27}, {k:"foundersfund", n:["Founders Fund","創始人基金"], h:44},
  {k:"greylock", n:["Greylock","格雷洛克"], h:34}, {k:"yc", n:["Y Combinator","Y Combinator 創業加速器"], h:32}, {k:"softbank", n:["SoftBank","軟銀"], h:27},
  {k:"sequoia", n:["Sequoia","紅杉資本"], h:22}, {k:"hillhouse", n:["Hillhouse Investment","高瓴投資"], h:34}, {k:"idg", n:["IDG Capital","IDG資本"], h:27}, {k:"azureworld", n:["AzureWorld","湛藍領域"], h:36}, {k:"blackstone", f:"blackstone-word", n:["Blackstone","黑石"], h:27}, {k:"apollo", n:["Apollo","阿波羅"], h:26}
];
/* the investor marquee: loading="lazy" on its off-screen copies left gaps, so the whole row stays eager, and is only
   written once the section is within 600px of the screen (one IntersectionObserver, then it disconnects) */
let invNear = false;
if ("IntersectionObserver" in window) (() => { const sec = document.getElementById("backers"); if (!sec) { invNear = true; return; }
  const io2 = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io2.disconnect(); invNear = true; renderInv(); } }, {rootMargin: "600px 0px"}); io2.observe(sec); })();
else invNear = true;
function renderInv(){ if (!invNear || !document.getElementById("invR")) return; const i = L(), one = (hide) => INV.map(v => `<img src="logos/investors/${v.f || v.k}.png" alt="${hide ? "" : esc(v.n[i])}"${hide ? ' aria-hidden="true"' : ""} style="--h:${v.h}px" loading="eager" decoding="sync" draggable="false">`).join("");
  document.getElementById("invR").innerHTML = `<div class="ivt">${one(false)}${one(true)}</div>`; }
/* Book a demo: the one place for the booking link (founder, Oct 24). Set BOOK_URL.en to the Cal.com or Calendly event,
   and BOOK_URL.zh to the event with a Chinese-speaking host (the Chinese-language slot; left empty, Chinese visitors get
   the English link). Until a link is set, every "Book a demo" (a[data-book]) opens an email to the team, as before. */
const BOOK_URL = { en: "", zh: "" };
const BOOK_MAIL = { en: "mailto:support@placetta.com?subject=Placetta%20demo", zh: "mailto:support@placetta.com?subject=%E5%BF%AB%E5%93%89%E6%BC%94%E7%A4%BA%EF%BC%88%E4%B8%AD%E6%96%87%EF%BC%89" };
function applyBook(){ const u = BOOK_URL[lang] || BOOK_URL.en || BOOK_MAIL[lang] || BOOK_MAIL.en, web = /^https:\/\//.test(u);
  document.querySelectorAll("a[data-book]").forEach(a => { a.href = u; if (web) { a.target = "_blank"; a.rel = "noopener"; } else { a.removeAttribute("target"); a.removeAttribute("rel"); } }); }
/* until there is a booking link, every "Book a call" opens the sheet that asks for a day and an address (site/call.js, 2026-12-30);
   with the script gone or a key held, the link is still the email it was */
let bookGot = null;
document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[data-book]"); if (!a || /^https:/.test(a.getAttribute("href") || "") || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault();
  const box = document.getElementById("st-hero"), what = box ? box.value.trim() : "", go = () => { if (window.placettaCall) window.placettaCall.open({what, from: a.dataset.track || ""}); else location.href = a.href; };
  if (window.placettaCall) { go(); return; } bookGot = bookGot || new Promise(ok => { const s = document.createElement("script"); s.src = "/call.js"; s.onload = s.onerror = () => ok(); document.head.append(s); }); bookGot.then(go); });
function applyAll(){ if (typeof mnReady === "function") mnReady(); applyStatic(); if (typeof sgPaint === "function") sgPaint(); applyBook(); if (typeof renderBk === "function") renderBk(); if (typeof renderOld === "function") renderOld(); renderApp(); renderCost(); renderPrice(); renderProof(); renderFaq(); renderTs(); if (typeof renderCl === "function") renderCl(); if (typeof renderMon === "function") renderMon(); if (typeof renderBel === "function") renderBel(false); if (typeof renderStrip === "function") renderStrip(); if (typeof renderFlows === "function") renderFlows(); if (typeof renderInv === "function") renderInv(); }
function setLang(l){ if (l === lang) return; if (ONZH && l === "en") { try { localStorage.setItem("placetta-lang", "en"); } catch(e){} location.href = "/" + location.search + location.hash; return; } if (location.pathname === "/" && l === "zh") { let s = "hans"; try { localStorage.setItem("placetta-lang", "zh"); s = localStorage.getItem("placetta-zh-script"); } catch(e){} track("language_switch", {to: l}); location.href = (s === "hant" ? "/zh-hant" : "/zh") + location.search + location.hash; return; } lang = l; try { localStorage.setItem("placetta-lang", l); } catch(e){} track("language_switch", {to: l}); applyAll(); if (typeof renderMap === "function") renderMap(); if (!document.getElementById("modal").hidden) renderStep(); if (typeof updateResume === "function") updateResume(); }
document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => { setLang(b.dataset.lang); const m = document.getElementById("lMenu"), lb = document.getElementById("lBtn"); if (m) m.hidden = true; if (lb) lb.setAttribute("aria-expanded","false"); }));
// the footer's language picker (site/locale.js): English or Chinese switch the page's own words; the 33 others are
// translated over the English, so the page goes to English under them
document.addEventListener("placetta:lang", e => { const ui = e.detail && e.detail.ui; if (ui === "en" || ui === "zh") setLang(ui); });
document.getElementById("lBtn")?.addEventListener("click", e => { const m = document.getElementById("lMenu"); m.hidden = !m.hidden; e.currentTarget.setAttribute("aria-expanded", String(!m.hidden)); });

/* ============ video-style sample plan ============ */
const DUR = 18; let vt = RM ? DUR : -1.8, vPlaying = false, vVisible = false, vLast = 0;
/* vMode: "wait" (empty, until it scrolls into view), "intro" (a moment on the question, after Restart), "scroll" (each
   license checks itself off as the visitor scrolls, at a pace that can be read), "time" (the play button: runs on its
   own clock), "still" (reduced motion: the finished plan, nothing moves) */
let vMode = RM ? "still" : "wait", vTarget = 0;
const INTRO = 1.8, vSeen = {v: false};
const W0 = Date.UTC(2026, 10, 16); // week 1 of the sample plan starts Mon Nov 16, 2026, so week 16 ends in Mar 2027
function wkDates(w){ const a = new Date(W0 + (w[0] - 1) * 6048e5), b = new Date(W0 + (w[1] * 7 - 1) * 864e5), zh = lang === "zh";
  if (zh) return `${a.getUTCMonth() + 1}月${a.getUTCDate()}日至${b.getUTCMonth() !== a.getUTCMonth() ? (b.getUTCMonth() + 1) + "月" : ""}${b.getUTCDate()}日`;
  const m = d => d.toLocaleString("en-US", {month: "short", timeZone: "UTC"});
  return `${m(a)} ${a.getUTCDate()} to ${b.getUTCMonth() !== a.getUTCMonth() ? m(b) + " " : ""}${b.getUTCDate()}`; }
// land20: the day a license's window ends, shown on a phone in place of "Approved" once its stop on the line is ticked
function wkEnd(w){ const b = new Date(W0 + (w[1] * 7 - 1) * 864e5);
  return lang === "zh" ? `${b.getUTCMonth() + 1}月${b.getUTCDate()}日` : `${b.toLocaleString("en-US", {month: "short", timeZone: "UTC"})} ${b.getUTCDate()}`; }
function status(r, tt){ if (tt >= r.d) return "d"; if (r.blk) return "b"; return tt >= r.s ? "r" : "q"; }
/* the tea house (Dec 23; a photograph since 2026-12-27): the sample plan as the shop it opens. Eight stepping stones lead to its
   door, a permit each; as one is approved Odelia hops onto its stone and that part of a porcelain model becomes the real
   thing (scripts/art/tea, scripts/tea-house.mjs, site/landing.css "tea house"). A stone can be pressed: the plan goes to that day.
   The open shop is in the page itself; the model and what each permit changes are fetched as the card comes near, for the
   screen they are on, and again if a tablet is turned to the other view. */
const thTall = matchMedia("(max-width:999px)"); let thView = "";
function thPlace(done){
  const art = document.querySelector("#thApp .tea-art"), od = document.getElementById("thOd"); if (!art || !od) return; const D = JSON.parse(art.dataset.tea)[thTall.matches ? "t" : "w"], p = done >= PLAN.length ? D.d : D.a[Math.max(0, done - 1)];
  od.style.setProperty("--ox", p[0] + "%"); od.style.setProperty("--oy", p[1] + "%");
}
function thLoad(){
  const art = document.querySelector("#thApp .tea-art"), v = thTall.matches ? "t" : "w"; if (!art || v === thView) return; thView = v;
  const D = JSON.parse(art.dataset.tea)[v], big = art.clientWidth * Math.min(3, devicePixelRatio || 1) > D.w * 1.12, src = n => `/img/tea/${v}${n}-${D.m}${big ? "" : "-s"}.webp`;
  const put = (at, box, n, win) => { const e = art.querySelector(at), im = new Image(); if (!e) return; im.alt = ""; im.decoding = "async"; im.src = src(n); e.style.cssText = `left:${box[0]}%;top:${box[1]}%;width:${box[2]}%;height:${box[3]}%` + (win ? `;clip-path:inset(${win.map(x => x + "%").join(" ")});--cx:${(win[3] + 100 - win[1]) / 2}%;--cy:${(win[0] + 100 - win[2]) / 2}%` : ""); e.replaceChildren(im); };
  put(".t0", [0, 0, 100, 100], 0); D.l.forEach((b, k) => put(".p" + k, b, k + 1)); D.q.forEach((q, k) => put(".s" + k, D.s, "s", q)); thPlace(PLAN.filter(r => vt >= r.d).length);
}
if (document.querySelector("#thApp .tea-art")) { if (RM || !("IntersectionObserver" in window)) thLoad(); else { const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); thLoad(); } }, {rootMargin: "700px 0px"}); o.observe(document.getElementById("spCard")); } thTall.addEventListener("change", () => { if (thView) thLoad(); else thPlace(PLAN.filter(r => vt >= r.d).length); }); }
function renderApp(){
  const path = document.getElementById("thPath"); if (!path) return;   // the sample plan is on the home page
  const i = L(), app = document.getElementById("thApp");
  path.querySelectorAll("button").forEach((b, k) => { const r = PLAN[k]; b.querySelector(".sr").textContent = r.n[i] + (i ? "，" : ", ") + r.a[i] + (i ? "，" : ", "); b.querySelector("small").textContent = wkEnd(r.w); b.title = r.n[i]; });
  app.dataset.k = ""; thFit(true); paintApp(); renderHow();
}
/* how it works (Oct 18): card 1 shows the sample plan's first rows with their dates and status; card 3 a month of renewals */
function renderHow(){
  const i = L(), pl = document.getElementById("hwPlan"), cal = document.getElementById("hwCal");
  if (pl) pl.innerHTML = PLAN.slice(0, 5).map(r => { const s = status(r, 6); return `<div class="hwr" role="listitem"><span class="nm"><b>${r.n[i]}</b><small>${r.a[i]}</small></span><span class="hwd"><em>${wkDates(r.w)}</em><span class="hws ${s}">${t("st." + s)}</span></span></div>`; }).join("") + `<p class="hwmore">${t("hw.more")}</p>`;
  if (cal){ // January 2027 starts on a Friday; the health permit is due the 14th, the business tax certificate renews the 31st
    const wd = i ? ["日","一","二","三","四","五","六"] : ["S","M","T","W","T","F","S"], mk = {14: "a", 31: "b"};
    cal.innerHTML = `<p class="hwmo">${t("hw.mo")}</p><div class="hwg">${wd.map(d => `<i>${d}</i>`).join("")}${Array.from({length: 5}, () => "<span></span>").join("")}${Array.from({length: 31}, (_, k) => `<span${mk[k + 1] ? ` class="${mk[k + 1]}"` : ""}>${k + 1}</span>`).join("")}</div>`; }
}
const thFill = (k, r) => t(k).replace("{a}", r.a[L()]).replace("{d}", L() ? wkEnd(r.w).replace(/\d+/g, " $& ").trimEnd() : wkEnd(r.w).replace(" ", "\u00a0"));
/* the words' own room (2026-12-24): the tallest of the 17 things she says here, at this width and in this device's own
   fonts, kept from the start. With another Chinese font one permit took a line more, and the card that stands still while
   it is read grew under the reader's eyes. All of them are laid out once, out of sight. */
let thFor = "";
function thFit(again){
  const say = document.getElementById("thSay"); if (!say || !say.clientWidth) return;
  const i = L(), wide = getComputedStyle(say).width, is = wide + lang; if (is === thFor && !again) return; thFor = is;   // to the fraction: a third of a pixel can make a line
  const box = document.createElement("div"), n = PLAN.length - 1; box.setAttribute("aria-hidden", "true"); box.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;width:${wide}`;
  const put = (h, p) => { const d = document.createElement("div"); d.innerHTML = '<p class="tea-h"></p><p class="tea-p"></p>'; d.children[0].textContent = h; d.children[1].textContent = p; box.append(d); };
  put(t("th.0h"), t("th.0p")); PLAN.forEach((r, k) => { put(r.n[i], k === n ? t("th.8r") : thFill("th.rv", r)); if (k < n) put(r.n[i], thFill("th.ap", r) + "\n" + t("th." + (k + 1))); else put(t("th.8h"), t("th.8p")); });
  say.append(box); const high = Math.ceil(Math.max(...[...box.children].map(d => d.getBoundingClientRect().height))); box.remove(); say.style.setProperty("--say", high + "px");
}
document.fonts?.addEventListener?.("loadingdone", () => thFit(true));
let thAt = -1;
function paintApp(){
  const app = document.getElementById("thApp"); if (!app) return;
  const i = L(), done = PLAN.filter(r => vt >= r.d).length, all = done === PLAN.length, next = PLAN[done], last = PLAN[done - 1];
  // what she says: the plan, then each permit as it is approved, and halfway to the next one, where that one is
  const from = last ? last.d : 0, wait = !all && vt > from + (next.d - from) * (done ? .55 : .5), key = (all ? "all" : (wait ? "r" : "a") + done) + lang;
  if (app.dataset.k !== key) {
    const first = !app.dataset.k, say = document.getElementById("thSay"); app.dataset.k = key;
    const [h, p] = all ? [t("th.8h"), t("th.8p")] : wait ? [next.n[i], done === PLAN.length - 1 ? t("th.8r") : thFill("th.rv", next)] : done ? [last.n[i], thFill("th.ap", last) + "\n" + t("th." + done)] : [t("th.0h"), t("th.0p")];
    say.children[0].textContent = h; say.children[1].textContent = p;   // the approval on its own line, then what it lets you do
    if (!first && !RM && say.animate) say.animate([{opacity: 0, transform: "translateY(8px)"}, {opacity: 1, transform: "none"}], {duration: 380, easing: "cubic-bezier(.2,.8,.2,1)"});
  }
  if (thAt === done) return;
  for (let k = 0; k < PLAN.length; k++) app.querySelectorAll(`.tea-art .p${k},.tea-art .s${k}`).forEach(g => g.classList.toggle("on", k < done));
  app.classList.toggle("open", all);
  app.querySelectorAll(".tea-path li").forEach((li, k) => { li.className = k < done ? "on" : ""; li.firstElementChild.setAttribute("aria-current", k === done - 1 ? "step" : "false"); });
  app.style.setProperty("--at", done); thPlace(done);
  const od = document.getElementById("thOd").firstElementChild;
  if (thAt >= 0 && !RM && od.animate) od.animate([{transform: "none"}, {transform: "translateY(-30px) rotate(-5deg)", offset: .45}, {transform: "translateY(0) scale(1.08,.9)", offset: .86}, {transform: "none"}], {duration: 620, easing: "cubic-bezier(.35,0,.3,1)"});
  thAt = done;
}
/* Where the plan is, counted in permits (2026-12-24): 3.4 is four tenths of the way from the third approval to the
   fourth. The scroll and the play button both move along this, so each permit gets the same room and the same time,
   however many weeks it takes. Two limits keep it slow enough to read, on a phone and on a laptop:
     distance  the shop holds still under the header while the visitor scrolls 9 steps of about a seventh of a screen
               each (site/landing.css, .sp-pin); all 8 used to go by in four tenths of one screen;
     time      however fast the scroll, a permit takes about .8 s, .35 s when the scroll is far ahead. */
const STOPS = [0, ...PLAN.map(r => r.d)], LASTP = PLAN.length, vClamp = (v, a, b) => Math.min(b, Math.max(a, v));
const vStep = v => { if (!(v > 0)) return 0; for (let k = 1; k <= LASTP; k++) if (v < STOPS[k]) return k - 1 + (v - STOPS[k - 1]) / (STOPS[k] - STOPS[k - 1]); return LASTP; };
const vTime = u => { if (u >= LASTP) return DUR; const k = Math.floor(Math.max(0, u)); return STOPS[k] + (Math.max(0, u) - k) * (STOPS[k + 1] - STOPS[k]); };
const vPin = document.querySelector("#how .sp-pin"), vStage = vPin && vPin.parentElement;
let vRun = 0, vTop = 0, vFrom = 0, vHold = 0, vRaf = 0;
// how far it holds, and where; the card's height is told to the stylesheet, which places it (a phone too short for all of it keeps its foot in view)
function vMeasure(){ if (!vPin) return; thFit(); vStage.style.setProperty("--ch", vPin.offsetHeight + "px"); const c = getComputedStyle(vPin); vRun = c.position === "sticky" ? vStage.offsetHeight - vPin.offsetHeight : 0; vTop = parseFloat(c.top) || 0; }
const vHeld = () => vRun > 120;
if (vPin) { vMeasure(); if ("ResizeObserver" in window) new ResizeObserver(vMeasure).observe(vPin); addEventListener("resize", vMeasure, {passive: true}); }
document.getElementById("thPath")?.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const k = +b.dataset.k + 1;
  if (vHeld()) { vMode = "scroll"; setPlay(false); scrollTo({top: scrollY + vStage.getBoundingClientRect().top - vTop + vRun * V_FULL * (k + .02) / LASTP, behavior: "smooth"}); vWake(); return; }
  vMode = "time"; setPlay(false); vt = PLAN[k - 1].d + .01; paintApp(); });
/** What moves next, if anything does; a frame is only asked for while something is left to play. */
function vLoop(ts){
  vRaf = 0; if (!vVisible) { vLast = 0; return; }
  const dt = vLast ? vClamp((ts - vLast) / 1000, 0, .05) : 0; vLast = ts; let more = false;
  if (vMode === "intro"){ vt += dt; more = true; if (vt >= 0){ vt = 0; vMode = "scroll"; setPlay(false); vScrollTarget(); } paintApp(); }
  // the last bit is taken whole: where a frame ended a hair short of the eighth permit the plan stopped there and the shop stayed shut, one visit in ten at 60 frames a second and one in five at 120
  else if (vMode === "scroll"){ const u = vStep(vt), d = vTarget - u, far = Math.abs(d), go = dt * (1.25 + vClamp((far - 1.5) * .35, 0, 1.6)); if (far > 1e-6){ vt = vTime(far - go < .01 ? vTarget : u + Math.sign(d) * go); paintApp(); more = true; } }
  else if (vMode === "time" && vPlaying){ more = true; const u = vStep(vt); if (vt < 0) vt += dt; else if (u < LASTP) { vt = vTime(u + dt * .45); vHold = 0; } else if ((vHold += dt) > 4) { vHold = 0; vt = -INTRO; } paintApp(); }
  if (more) vWake(); else vLast = 0;
}
const vWake = () => { if (!vRaf && vVisible) vRaf = requestAnimationFrame(vLoop); };
/* today's one thing: the cards change only while the picture is on screen */
if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("on", e.isIntersecting)), {threshold: .35}).observe(document.getElementById("ftDay"));
/* the scroll moment: from the point where the shop comes to rest to just before it goes on, the plan runs from the first
   permit to the last, and the open shop holds for the last part. Where nothing is held (an older browser), the shop's roof
   travelling up the screen runs it. A passive listener reads it only while the card is on the screen. */
const V_FULL = .9;
function vScrollTarget(){
  if (vHeld()) { vTarget = vClamp((vTop - vStage.getBoundingClientRect().top) / vRun / V_FULL, 0, 1) * LASTP; return; }
  const c = document.querySelector("#thApp .tea-scene"); if (!c) return; const y = c.getBoundingClientRect().top, H = innerHeight;
  vTarget = vClamp((H * .8 - y) / (H * .72), 0, 1) * LASTP; }
addEventListener("scroll", () => { if (!vVisible) return;
  if (vMode === "time" && vHeld() && Math.abs(scrollY - vFrom) > 60) { vMode = "scroll"; setPlay(false); }   // the hand on the page leads again
  if (vMode === "scroll") { vScrollTarget(); vWake(); } }, {passive: true});
function setPlay(p){ vPlaying = p; const ic = document.getElementById("vIcon"), b = document.getElementById("vPlay"); if (!ic || !b) return;
  ic.innerHTML = p ? '<rect x="1" y="1" width="3.6" height="12" rx="1"/><rect x="8.4" y="1" width="3.6" height="12" rx="1"/>' : '<path d="M2 1.2v11.6a.8.8 0 0 0 1.2.7l9-5.8a.8.8 0 0 0 0-1.4l-9-5.8A.8.8 0 0 0 2 1.2z"/>';
  b.setAttribute("aria-label", t(p ? "aria.pause" : "aria.play")); }
document.getElementById("vPlay")?.addEventListener("click", () => { vFrom = scrollY; if (vMode === "time") setPlay(!vPlaying); else { const run = vMode !== "intro"; vMode = "time"; setPlay(run); } if (vPlaying && vStep(vt) >= LASTP) vt = 0; vWake(); });
document.getElementById("vRestart")?.addEventListener("click", () => { vFrom = scrollY; vt = -INTRO; vMode = RM ? "time" : "intro"; setPlay(RM); paintApp(); vWake(); });

/* ============ cost of waiting: month visual + rent calculator ============ */
let sIdx = 0, rent = 15000;
const money = n => "$" + Math.round(n).toLocaleString("en-US");
const LEGSTYLE = {r:"background:var(--gs)",p:"background:#fff;box-shadow:inset 0 0 0 2px var(--ink)",o:"background:var(--ok)",m:"background:repeating-linear-gradient(135deg,rgba(115,153,198,.6) 0 2px,transparent 2px 4px);outline:1px dashed var(--gs);outline-offset:-1px"};
function renderCost(){
  if (!document.getElementById("wcard")) return;
  const i = L(), s = STORIES[sIdx];
  const cells = Array.from({length:12},(_,m) => `<i class="${s.cells(m)}" style="animation-delay:${m*45}ms"></i>`).join("");
  document.getElementById("wcard").innerHTML = `
    <div class="wtabs" role="tablist">${STORIES.map((x,k) => `<button type="button" role="tab" aria-selected="${k===sIdx}" data-s="${k}">${x.k[i]}</button>`).join("")}</div>
    <div class="whead"><div><div class="wbig">${s.big[i]}</div><div class="wsub">${s.sub[i]}</div></div><p class="wq">${s.q[i]}</p></div>
    <div><div class="wgrid" aria-hidden="true">${cells}</div><div class="waxis">${Array.from({length:12},(_,m)=>`<span>${m+1}</span>`).join("")}</div>
      <div class="wleg">${s.leg.map(x => `<span><i style="${LEGSTYLE[x]}"></i>${t("leg."+x)}</span>`).join("")}<span style="margin-left:auto;color:var(--muted)">${t("months")} →</span></div></div>
    <p class="wsrc">${t("src")}${i ? "：" : ": "}${s.src[i]}</p>`;
  // the rent calculator lives in pricing, under the math on waiting; the months follow the story picked above
  const pc = document.getElementById("pmCalc");
  if (pc) pc.innerHTML = `<label for="rent">${t("calc.l")}</label><output id="rentOut" for="rent"></output>
      <input type="range" id="rent" min="3000" max="80000" step="1000" value="${rent}">
      <div class="wres"><span id="rentLbl"></span><b id="rentRes"></b><small>${t("calc.n")}</small></div>`;
  document.querySelectorAll("[data-s]").forEach(b => b.addEventListener("click", () => setStoryIdx(+b.dataset.s)));
  const rIn = document.getElementById("rent");
  if (rIn) { rIn.addEventListener("input", e => { rent = +e.target.value; paintCalc(); }); rIn.addEventListener("change", () => track("rent_calculator", {rent})); }
  document.querySelectorAll("[data-story]").forEach(b => b.classList.toggle("on", +b.dataset.story === sIdx));
  paintCalc();
}
function paintCalc(){
  if (!document.getElementById("rentOut")) return; // the rent calculator moved into the pricing value calculator (c96v)
  const s = STORIES[sIdx], a = s.mo[0], b = s.mo[1];
  document.getElementById("rentOut").textContent = money(rent);
  document.getElementById("rentLbl").textContent = L() ? `${t("calc.r")}，共 ${a===b?a:a+" 至 "+b} ${t("calc.mo")}` : `${t("calc.r")} for ${a===b?a:a+" to "+b} ${t("calc.mo")}`;
  document.getElementById("rentRes").textContent = a === b ? money(rent*a) : (L() ? `${money(rent*a)} 至 ${money(rent*b)}` : `${money(rent*a)} to ${money(rent*b)}`);
  const big = document.getElementById("costBig"); if (big) { big.textContent = money(rent * b); document.getElementById("costCap").textContent = t("cost.cap").replace("{m}", b); }
}
function setStoryIdx(k){ if (k === sIdx) return; sIdx = k; track("cost_story", {story: STORIES[k].src}); renderCost(); }
document.querySelectorAll("[data-story]").forEach(b => b.addEventListener("click", () => setStoryIdx(+b.dataset.story)));

/* ============ case studies: each company's plan; filings and times from the linked sources ============ */
const CASES_ALL = [];   // filled from /data/more.json on the page that shows it (moreData)
/* PROOF: a case keeps its company's name and logo only while its flag is on (Wakimasu: PROOF.wakimasu, the rest:
   PROOF.customerNames). Otherwise it is shown as an anonymous example plan: same rules and sources, no company named. */
const CASE_ANON = [
 {flag: "wakimasu", tab: ["Wagyu restaurant", "和牛餐廳"], n: ["A wagyu restaurant in New York", "紐約一家和牛餐廳"], lab: ["Wagyu restaurant, New York", "紐約和牛餐廳"],
  t: ["What a wagyu restaurant needs to open in New York.", "一家和牛餐廳在紐約開業，需要滿足的每一項要求。"],
  p: ["Example: a restaurant serving Japanese wagyu in New York. The plan lists every approval, filing and rule between the plant in Japan and the dining room, in order, and what each one takes. The liquor licence often takes longest, so it starts first.", "示例：一家在紐約供應日本和牛的餐廳。方案列出從日本工廠到餐廳之間的每一項審批、備案和合規要求，按順序排列，並說明每一項的要求和耗時。酒類執照通常耗時最長，因此最先啟動。"],
  win: ["Example opening plan", "示例開業計劃"], rep: [["Wakimasu", "the restaurant", "該餐廳"]]},
 {tab: ["Creator platform", "創作者平臺"], n: ["A creator marketing platform", "一家創作者營銷平臺"], lab: ["Creator marketing platform", "創作者營銷平臺"],
  t: ["What a creator marketing platform needs to launch in the UK, the EU and Japan.", "一家創作者營銷平臺進入英國、歐盟和日本，需要滿足的每一項要求。"],
  p: ["Example: a platform that connects brands with creators and pays creators for sponsored posts. The plan lists every approval, filing and rule it faces in each market, in order, and what each one takes. Most are rules rather than approvals, so they are built into the platform's campaign briefs and payouts from day one.", "示例：一家連接品牌與創作者、並向創作者支付推廣內容費用的平臺。方案列出它在每個市場需要的每一項審批、備案和合規要求，按順序排列，並說明每一項的要求和耗時。其中大多是合規規則而非審批，因此從第一天起就寫進平臺的活動簡報和付款流程。"],
  win: ["Example plan", "示例出海計劃"], rep: [["Tor", "the platform", "該平臺"]]},
 {tab: ["Warehouses", "倉儲企業"], n: ["A fulfillment warehouse operator", "一家倉儲履約企業"], lab: ["Fulfillment warehouse operator", "倉儲履約企業"],
  t: ["What a warehouse operator needs to open 27 US warehouses.", "一家倉儲企業在美國開設 27 座倉庫，需要滿足的每一項要求。"],
  p: ["Example: an operator of fulfillment warehouses for Chinese sellers on US marketplaces, putting $240 million into 27 sites in six states. The plan lists every approval, filing and rule from the first lease to daily operations, in order, and what each one takes. Fire permits set each opening date, so racking plans go in first.", "示例：一家為在美國電商平臺銷售的中國賣家提供倉儲履約服務的企業，計劃投資 2.4 億美元在六個州開設 27 座倉庫。方案列出從簽第一份租約到日常運營的每一項審批、備案和合規要求，按順序排列，並說明每一項的要求和耗時。消防許可決定每座倉庫的開業時間，因此貨架圖紙最先提交。"],
  win: ["Example US plan", "示例美國計劃"], rep: [["Yeesy Capital", "the operator", "該企業"], ["Yeesy", "the operator", "該企業"], ["易賽資本", null, "該企業"], ["易賽", null, "該企業"]]},
 {tab: ["Food factory", "食品工廠"], n: ["A bubble tea ingredient maker", "一家奶茶原料生產商"], lab: ["Bubble tea ingredient maker", "奶茶原料生產商"],
  t: ["What a food maker needs to open its first US factory.", "一家食品企業在美國開設首家工廠，需要滿足的每一項要求。"],
  p: ["Example: a maker of tapioca pearls and fruit syrups for bubble tea chains, building a $38 million plant in Ontario, California, to supply 1,200 US shops. The plan lists every approval, filing and rule from choosing the site to the first shipment, in order, and what each one takes. Where a China-headquartered company may build decides the rest, so the site comes first.", "示例：一家為奶茶連鎖品牌生產珍珠和果醬糖漿的企業，計劃投資 3,800 萬美元在加州安大略市建廠，供應美國 1,200 家門店。方案列出從選址到首批發貨的每一項審批、備案和合規要求，按順序排列，並說明每一項的要求和耗時。總部位於中國的公司能在哪裡建廠決定了其餘一切，因此先定廠址。"],
  win: ["Example factory plan", "示例建廠計劃"], rep: [["Qiaomu Foods", "the company", "該企業"], ["Qiaomu", "the company", "該企業"], ["喬木食品", null, "該企業"], ["喬木", null, "該企業"]]},
 {flag: "blank", tab: ["Home robots", "家用機器人"], n: ["A home robot company", "一家家用機器人公司"], lab: ["Home robot company", "家用機器人公司"],
  t: ["What a home robot company needs to launch in the US and the EU.", "一家家用機器人公司進入美國和歐盟，需要滿足的每一項要求。"],
  p: ["Example: a company building home robots each customer designs. The plan lists every approval, filing and rule between a preorder and a robot in a home, in order, and what each one takes. Preorders may open before FCC authorization, so they start first; no robot ships until it is authorized.", "示例：一家打造由每位客戶親自設計的家用機器人的公司。方案列出從預訂到機器人進入家庭之間的每一項審批、備案和合規要求，按順序排列，並說明每一項需要什麼。在取得 FCC 授權之前即可開放預訂，所以預訂最先開始；取得授權之前，任何機器人都不發貨。"],
  win: ["Example launch plan", "示例上市計劃"], rep: [["Blank Robotics", "the company", "該公司"], ["Blank", "the company", "該公司"]]},
 {flag: "blankspace", tab: ["Custom furniture", "定製傢俱"], n: ["A custom furniture company", "一家定製傢俱公司"], lab: ["Custom furniture company", "定製傢俱公司"],
  t: ["What a custom furniture company needs to sell in California.", "一家定製傢俱公司在加州銷售，需要滿足的每一項要求。"],
  p: ["Example: a company that makes sofas, sectionals, armchairs, beds and dining pieces to order, each in the size, covering and finish its client chooses. The plan lists every license, filing and rule between a custom order and a California home, in order, and what each one takes. California licenses the businesses behind upholstered furniture before they operate, so the license comes first; no upholstered piece is offered for sale until its labels are on.", "示例：一家按訂單定製沙發、組合沙發、扶手椅、床和餐桌椅的公司，尺寸、面料或皮革、飾面均由客戶選定。方案列出從定製訂單到加州家庭之間的每一項執照、備案和合規要求，按順序排列，並說明每一項需要什麼。加州要求軟體傢俱相關企業在營業前取得執照，所以執照最先辦理；標籤貼好之前，任何軟體傢俱都不得對外銷售。"],
  win: ["Example California plan", "示例加州計劃"], rep: [["Blankspace", "the company", "該公司"]]}
];
function anonCase(c, a){
  const rx = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const sub = (str, i) => a.rep.reduce((x, [from, en, zh]) => {
    if (i) return zh == null ? x : x.split(new RegExp("\\s?" + rx(from) + "\\s?")).join(zh);
    if (en == null) return x;
    return x.replace(new RegExp("(^|[.!?]\\s+)?\\b" + rx(from) + "\\b", "g"), (m, pre) => pre !== undefined ? pre + en[0].toUpperCase() + en.slice(1) : en);
  }, str);
  const pair = v => [sub(v[0], 0), sub(v[1], 1)];
  return Object.assign({}, c, {n: a.n, tab: a.tab, ex: 1, t: a.t, p: a.p, win: a.win,
    logo: a.lab.map(x => `<span class="exlab">${x}</span>`),
    st: c.st.map((x, k) => k === 2 && a.st2 ? a.st2 : [x[0], x[1], sub(x[2], 0), sub(x[3], 1)]),
    mk: c.mk.map(m => Object.assign({}, m, {r: m.r.map(r => Object.assign({}, r, {t: pair(r.t), d: pair(r.d)}))}))});
}
const caseOf = (c, k) => { const a = CASE_ANON[k];
  if (!PROOF[a.flag || "customerNames"]) return anonCase(c, a);
  return a.own ? Object.assign({}, c, {p: [c.p[0] + " " + a.own[0], c.p[1] + a.own[1]]}) : c; };
const CASES = [];   // CASES_ALL as shown, filled with it (moreData)
const TEA = [];   // filled from /data/more.json on the page that shows it (moreData); the tea houses are example plans (ex: 1)
const PICO = {"a": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"m8.4 12.3 2.5 2.5 4.7-5\"/></svg>", "f": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 3.5h7l4 4V20.5H6V4z\"/><path d=\"M14 3.5V8h4M9.5 12.5h5M9.5 16h5\"/></svg>", "r": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3.5l7 2.6v5.4c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9V6.1z\"/><path d=\"M9 12h6\"/></svg>"};
const SCHIP = {
  f: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#D0574A" stroke-width="1.8"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  a: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3F9A62" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8"/></svg>',
  r: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3B6FD9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 12.5-8 8a2.12 2.12 0 0 1-3-3l8-8"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/></svg>'
};
function caseUI(D, ids, o){
  const st = {c: 0, m: 0}, $ = k => document.getElementById(ids[k]), nm = x => Array.isArray(x) ? x[L()] : x, lead = o.lead;
  function render(anim){
    const i = L(), c = D[st.c]; if (!c) return;   // the plans arrive with /data/more.json
    const m = c.mk[st.m], rows = $("rows");
    const lon = !!(lead && lead.on());
    $("tabs").innerHTML = D.map((x, k) => `<button type="button" role="tab"${lead ? ' class="tstab"' : ""} data-case="${k}" aria-selected="${!lon && k === st.c}" aria-controls="${ids.body}" tabindex="${!lon && k === st.c ? 0 : -1}">${lead ? `<b>${nm(x.tab || x.n)}</b><span>${t(x.ex ? "bel.ex" : "bel.tag")}</span>` : `${x.sym ? `<svg viewBox="${x.vb}" aria-hidden="true"><use href="#${x.sym}"/></svg>` : ""}${nm(x.tab || x.n)}`}</button>`).join("") + (lead ? `<button type="button" role="tab" class="tstab" data-case="-1" aria-selected="${lon}" aria-controls="${lead.panel}" tabindex="${lon ? 0 : -1}">${lead.label()}</button>` : "");
    const logo = $("logo"); logo.innerHTML = Array.isArray(c.logo) ? c.logo[i] : c.logo; logo.setAttribute("role", "img"); logo.setAttribute("aria-label", nm(c.n));
    if (ids.nm) $("nm").textContent = c.nm ? c.nm[i] : "";
    const tag = $("body").querySelector(".beltag"); if (tag) { tag.hidden = !!c.notag && !c.ex; tag.textContent = t(c.ex ? "bel.ex" : "bel.tag"); }
    $("t").textContent = c.t[i];
    $("p").textContent = c.p[i];
    $("st").innerHTML = c.st.map(x => `<div><strong>${x[i]}</strong><span>${x[2 + i]}</span></div>`).join("");
    $("win").textContent = c.win[i];
    $("mtabs").innerHTML = c.mk.map((x, k) => `<button type="button" role="tab" data-bel="${k}" aria-selected="${k === st.m}" aria-controls="${ids.rows}" tabindex="${k === st.m ? 0 : -1}">${x.n[i]}</button>`).join("");
    // Alven's in-the-loop look: each step is a message from Odelia, with a chip for what kind of step it is, joined by connectors
    rows.classList.remove("st2"); rows.classList.add("st3");
    rows.innerHTML = m.r.map((r, k) => `${k ? `<li class="scn" aria-hidden="true"><svg width="16" height="26" viewBox="0 0 16 26"><path d="M8 0v26" stroke="#D3D9E3"/><circle cx="8" cy="13" r="6.5" fill="#fff" stroke="#C7D3E3"/><text x="8" y="16" text-anchor="middle" font-size="8" font-weight="600" fill="#4D73A3">${k + 1}</text></svg></li>` : ""}<li class="sbub y-${r.y}${r.c ? " crit" : ""}"><span class="sorb" aria-hidden="true"></span><div class="sbc"><b>${r.t[i]}</b><p>${r.d[i]}</p><div class="schips"><span class="sfile"><span class="sfi">${SCHIP[r.y]}</span><span><b>${t("bel.y" + r.y)}</b><small>${t("bel.s" + r.y)}</small></span></span>${r.c ? `<span class="scrit">${t(r.c)}</span>` : ""}</div></div></li>`).join("");
    $("src").innerHTML = (c.pre ? t(c.pre) : o.pre ? t(o.pre) : "") + t(m.src.length > 1 ? "bel.srcs" : "bel.src") + m.src.map(x => `<a href="${x[0]}" target="_blank" rel="noopener">${x[1 + i]} ↗</a>`).join(i ? "、" : ", ");
    if (anim === "rows" && !RM){ rows.classList.remove("sw"); void rows.offsetWidth; rows.classList.add("sw"); }
    if (anim === "case" && !RM){ const b = $("body"); b.classList.remove("sw"); void b.offsetWidth; b.classList.add("sw"); }
  }
  const tabs = $("mtabs"), ctabs = $("tabs");
  if (!tabs || !ctabs) return () => {};   // the case studies are on /more.html only (land9)
  const go = k => { if (k === st.m) return; st.m = k; render("rows"); track(o.ev + "_market", {c: st.c, m: k}); };
  const goCase = k => { if (k === st.c) return; st.c = k; st.m = 0; render("case"); track(o.ev + "_view", {c: k}); };
  const keys = (el, attr, cur, n, fn) => el.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); fn((cur() + (e.key === "ArrowRight" ? 1 : n() - 1)) % n()); el.querySelector(`[${attr}="${cur()}"]`).focus(); });
  tabs.addEventListener("click", e => { const b = e.target.closest("[data-bel]"); if (b) go(+b.dataset.bel); });
  ctabs.addEventListener("click", e => { const b = e.target.closest("[data-case]"); if (!b) return; const k = +b.dataset.case;
    if (k < 0) { if (!lead.on()) lead.set(true); return; }
    if (lead && lead.on()) { st.c = k; st.m = 0; lead.set(false); track(o.ev + "_view", {c: k}); return; }
    goCase(k); });
  keys(tabs, "data-bel", () => st.m, () => D[st.c].mk.length, go);
  if (lead) ctabs.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault();
    const n = D.length + 1, cur = lead.on() ? -1 : st.c, nx = ((cur + 1 + (e.key === "ArrowRight" ? 1 : n - 1)) % n) - 1;
    ctabs.querySelector(`[data-case="${nx}"]`).click(); ctabs.querySelector(`[data-case="${nx}"]`).focus(); });
  else keys(ctabs, "data-case", () => st.c, () => D.length, goCase);
  return render;
}
// one section: "Tea houses" opens the five tea-house plans, the other tabs are single case studies
let teaOn = false;   // Oct 18: the real case study (Wakimasu) leads; the example tea houses are the last tab
const showTea = () => { const a = document.getElementById("teaCard"), b = document.getElementById("caseCard"); if (a) a.hidden = !teaOn; if (b) b.hidden = teaOn; };
const caseLead = {panel: "teaBody", label: () => `<b>${t("tea.tabs")}</b><span>${t("tea.sub")}</span>`, on: () => teaOn, set: v => { teaOn = v; showTea(); renderCases(v ? undefined : "case"); renderTea(v ? "case" : undefined); }};
const renderCases = caseUI(CASES, {tabs: "caseTabs", body: "caseBody", logo: "caseLogo", t: "caseT", p: "caseP", st: "caseSt", win: "caseWin", mtabs: "belTabs", rows: "belRows", src: "belSrc"}, {ev: "case", lead: caseLead});
const renderTea = caseUI(TEA, {tabs: "teaTabs", body: "teaBody", logo: "teaLogo", nm: "teaNm", t: "teaT", p: "teaP", st: "teaSt", win: "teaWin", mtabs: "teaMk", rows: "teaRows", src: "teaSrc"}, {ev: "tea", pre: "tea.src"});
function renderBel(anim){ showTea(); renderCases(anim); renderTea(anim); }

/* ============ proof band: claims only behind their PROOF flag; otherwise facts true by construction ============ */
/* Dec 2: six states' money transmitter licenses are in the library; the card says which part is quoted and which is not */
Object.assign(T.en, {"by.c2r0": "California, New York and 6 more states", "by.c2r0d": "Quoted", "by.c2r1": "The other 42 states"});
Object.assign(T.zh, {"by.c2r0": "加州、紐約等 8 個州", "by.c2r0d": "已引原文", "by.c2r1": "其餘 42 個州"});
/* Dec 2: the hero speaks to Chinese brands going abroad (the founder's reviewer: "the hero speaks to US shop openers
   while you're now selling to Chinese brands going abroad") */
Object.assign(T.en, {"hero.h1": "Your brand is going abroad.<br><em>Your licenses aren't.</em>", "hero.subm": "Odelia gets every license your brand needs to open abroad. You approve.", "does.h": "Everything else Odelia does.", "trust.cl": "Partnered with Anthropic, NVIDIA and Google", "lp99.demo": "See Odelia plan an opening.", "lp99.stories": "Read customer stories", "lp99.co": "Placetta Inc., 1881 Page Mill Rd, Palo Alto, CA 94304, United States. New York office: 9 W 57th St, Fl 48, New York, NY 10019."});
Object.assign(T.zh, {"hero.h1": "品牌要出海了，<br><em>執照還沒有。</em>", "hero.subm": "Odelia 辦好品牌出海開店所需的每一項執照。您只需確認。", "does.h": "Odelia 還能做的事。", "trust.cl": "與 Anthropic、英偉達和谷歌合作", "lp99.demo": "看 Odelia 規劃一次開店。", "lp99.stories": "閱讀客戶案例", "lp99.co": "Placetta Inc.，地址：1881 Page Mill Rd, Palo Alto, CA 94304, United States；紐約辦公室：9 W 57th St, Fl 48, New York, NY 10019。"});
/* each checkable fact says when its sentence was last found at the source (the build writes data-read from the proof log) */
function ckDays(){ document.querySelectorAll(".ck97[data-read]").forEach(f => { const d = f.querySelector(".ckday"); if (d) d.textContent = L() ? `${pfDay(f.dataset.read)}在出處核對` : `Read at the source ${pfDay(f.dataset.read)}`; }); }
function pfDay(d){ if (!d) return ""; const x = new Date(d + "T12:00:00Z"); return L() ? `${x.getUTCMonth() + 1} 月 ${x.getUTCDate()} 日` : x.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }); }
/* What the last re-read of the agencies' pages changed (npm run proof:read, npm run qa -- --sweep). Newest first; the
   page shows the newest one under the numbers, with the agency's own page as the evidence. Add a row when a re-read
   changes a fact in the library; never a row for a change that wasn't read on the agency's page that day. */
const CHANGES = [
  { d: "2026-12-01", url: "https://dallascityhall.com/departments/sustainabledevelopment/buildinginspection/Pages/Signs.aspx", src: ["City of Dallas", "達拉斯市政府"],
    en: "Dallas raised its sign permit fee from $281 to $296. We corrected it the same day.", zh: "達拉斯把招牌許可費從 281 美元調到了 296 美元，我們當天已更正。" },
];
function renderProof(){ ckDays();
  const chg = document.getElementById("pfChg"), c = CHANGES[0];
  if (chg && c) chg.innerHTML = `${esc(L() ? `${pfDay(c.d)}重讀：` : `Re-read ${pfDay(c.d)}: `)}${esc(L() ? c.zh : c.en)} <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.src[L() ? 1 : 0])}</a>`;
  const el = document.getElementById("pfRow"); if (!el) return;
  const n = agCount(), items = [
    // Nov 1: "31,000+ businesses served worldwide since 2016" dropped at the founder's request
    // land98: Ferrari's 5 months and Stefan's 4 months stand on their own quote cards just below, with the person and
    // the organization, so the row does not say them twice
    // Nov 3: "3+ new US businesses a day" dropped from the row; it read small beside the counts that follow
    n && [String(n), t("pf.ag").replace("{r}", agRegions())],   // counted from the agency list on this page
    ["50", t("pf.s3")],                                           // the US map covers every state
    +el.dataset.forms && [Number(el.dataset.forms).toLocaleString("en-US"), t("pf.fm").replace("{d}", pfDay(el.dataset.read))],   // written by scripts/seo/build.mjs from the proof log
    ["0", t("pf.appr")],                                          // policy: nothing is filed without the customer's approval
    ["36", t("pf.lang")]                                          // English, Simplified and Traditional Chinese, and the 33 of site/locale.js (src/langs.ts)
  ].filter(Boolean).slice(0, 4);
  el.innerHTML = items.map(([b, x]) => `<div role="listitem"><b>${esc(b)}</b><span>${x}</span></div>`).join("");
}

Object.assign(T.en, { "pt10.t": "Partnered with Anthropic, NVIDIA and Google.", "pt10.l": "Read the announcements", "c96.h": "One price per store. <em>Less than an expediter.</em>"});
Object.assign(T.zh, { "pt10.t": "與 Anthropic、NVIDIA 和 Google 建立合作。", "pt10.l": "查看公告", "c96.h": "每家店一個價。<em>比找代辦公司還省。</em>"});
Object.assign(T.en, {"st.note": "$149 a store a month. Nothing is filed or paid without your approval."});
Object.assign(T.zh, {"st.note": "每家門店每月 149 美元。未經您批准，不提交、不付款。"});
Object.assign(T.en, {"cs10.k": "Plans we have mapped", "cs10.b": "Blank Robotics", "cs10.bs": "9 requirements in the US and the EU, for a unicorn backed by SoftBank, Apollo and Amazon", "cs10.w": "Wakimasu Wagyu", "cs10.ws": "10 requirements, from the plant in Japan to a New York dining room", "cs10.y": "Yeesy Capital", "cs10.ys": "27 US warehouses in six states, a $240 million build", "cs10.q": "Qiaomu Foods", "cs10.qs": "First US factory, a $38 million plant in Ontario, California"});
Object.assign(T.zh, {"cs10.k": "我們梳理過的方案", "cs10.b": "Blank Robotics", "cs10.bs": "獲軟銀、阿波羅和亞馬遜投資的獨角獸，進入美國和歐盟的 9 項要求", "cs10.w": "Wakimasu 和牛", "cs10.ws": "10 項要求，從日本工廠到紐約餐廳", "cs10.y": "易賽資本", "cs10.ys": "在美國六個州開設 27 座倉庫，總投資 2.4 億美元", "cs10.q": "喬木食品", "cs10.qs": "首家美國工廠，位於加州安大略市，投資 3,800 萬美元"});
// land10d: a named plan shows only while its PROOF flag is on, like the quotes
document.querySelectorAll("#case .pf-big[data-flag], #hTrust [data-flag]").forEach(e => { e.hidden = !PROOF[e.dataset.flag]; });
{ const c = document.getElementById("cs10"); if (c) { c.querySelectorAll("[data-flag]").forEach(li => { li.hidden = !PROOF[li.dataset.flag]; }); if (![...c.querySelectorAll("[data-flag]")].some(li => !li.hidden)) c.classList.add("solo"); } }
Object.assign(T.en, {"cl.more": "and more", "cl.h": "Trusted by teams at", "pt97.k": "Partners", "pt97.nl": "Read the announcement", "ipo.k": "Partners", "ipo.t": "Congratulations to our partner Anthropic on its IPO"});
Object.assign(T.zh, {"cl.more": "等等", "cl.h": "這些團隊信賴快哉", "pt97.k": "合作伙伴", "pt97.nl": "閱讀公告", "ipo.k": "合作伙伴", "ipo.t": "祝賀我們的合作伙伴 Anthropic 成功上市"});
Object.assign(T.en, { "htr.aria": "Why owners trust it", "htr.lang": "Plans and filings in English and Chinese" });
Object.assign(T.zh, { "htr.aria": "值得信賴的理由", "htr.lang": "計劃與申報中英雙語" });
/* ============ pricing, faq ============ */
let PR_INT = "month"; // Dec 13: the listed price, $149 a store a month, shows first
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#prInt [data-int]"); if (!b || b.dataset.int === PR_INT) return; PR_INT = b.dataset.int; renderPrice(); });
function renderPrice(){ const i = L();
  // Oct 18: the one number up front is the store plan, read from TIERS so it can never drift from the plan cards
  // Oct 23: Yearly (the default, and what shows without JS) or Monthly; Dec 13: $149 a store month to month, $1,490 a year
  const pv = document.getElementById("prV"), pps = document.getElementById("prPs"), pin = document.getElementById("prInt"), mo = PR_INT === "month";
  if (pv) pv.textContent = mo ? t("price.mv") : TIERS[0].v[i]; const plu = pv && pv.nextElementSibling; if (plu) plu.textContent = mo ? t("price.lu") : t("price.luy"); if (pps) pps.textContent = mo ? t("price.mps") : TIERS[0].ps[i];
  const cp = document.getElementById("c96P"), cps = document.getElementById("c96Ps");
  if (cp) cp.innerHTML = t(mo ? "c96.c2m" : "c96.c2"); if (cps) cps.textContent = t(mo ? "c96.c2ms" : "c96.c2y");
  if (pin) { pin.hidden = false; pin.querySelectorAll("[data-int]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.int === PR_INT))); }
  const tierHtml = p => `<div class="plan${p.hl ? " pfeat" : ""}"><p class="pl"><span>${p.l[i]}</span>${p.tag ? `<span class="ptag">${p.tag[i]}</span>` : ""}</p><p class="pv">${p.v[i]}<small>${p.u[i]}</small></p><p class="pps">${p.ps[i]}</p><p class="pn">${p.n[i]}</p><ul class="plist">${p.f.map(f => `<li>${CHECK}<p>${f[i]}</p></li>`).join("")}</ul><div class="pcta">${p.mail ? `<a class="btn b-out" href="mailto:support@placetta.com?subject=Odelia%20for%20franchisors" data-track="price_scale">${p.cta[i]}</a>` : `<button type="button" class="btn ${p.hl ? "b-ink" : "b-out"}" data-open="pricing">${p.cta[i]}</button>`}${p.hl ? `<small>${t("price.risk")}</small>` : ""}</div></div>`;
  if (document.getElementById("tiers2")) document.getElementById("tiers2").innerHTML = TIERS.slice(0, 2).map(tierHtml).join("");
  const tg = document.getElementById("tiers"); if (tg) tg.innerHTML = TIERS.slice(2).map(tierHtml).join(""); }
let fOpen = -1;   // every question starts closed: the price is the section right above, and four questions read at a glance
function renderFaq(){
  if (!document.getElementById("faqList")) return;
  const i = L();
  document.getElementById("faqList").innerHTML = FAQ.map((f,k) => `<div class="fq ${k===fOpen?"on":""}"><button type="button" data-f="${k}" aria-expanded="${k===fOpen}"><span class="fqt">${f[0][i]}</span><svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M7 1v12M1 7h12"/></svg></button><div class="tg"><div><p>${f[1][i]}</p></div></div></div>`).join("");
  document.querySelectorAll("#faqList [data-f]").forEach(b => b.addEventListener("click", () => { const k = +b.dataset.f; fOpen = fOpen === k ? -1 : k; renderFaq(); }));
}

/* ============ scroll: nav state ============ */
let ticking = false;
function onScroll(){
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const top = document.getElementById("top"), hero = top ? top.getBoundingClientRect() : {bottom: 0};   // /more.html has no hero: the light header
    const hdr = document.getElementById("hdr"), dark = hero.bottom;
    hdr.classList.toggle("light", (dark < 70 || !!(top && top.classList.contains("hl10"))) && document.documentElement.dataset.eveHead !== "night");
    hdr.classList.toggle("past", scrollY > 24);   // off the top of a photo hero, the menu needs its own ground: the hero's words pass under it
    if (dark >= 70) delete document.documentElement.dataset.eveTurn;   // back over the first screen in one jump: its words are white, and the evening's ground isn't for them
  });
}
addEventListener("scroll", onScroll, {passive:true});

/* ============ reveal + in-view behaviour ============ */
/* land98: nothing is hidden on load. A section is only faded in at the moment it comes within a fifth of a screen of
   the viewport's bottom edge: it gets .pre for two frames, then eases in. Without JavaScript or IntersectionObserver,
   with reduced motion, for crawlers and full-page captures, every section simply shows. */
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const el = e.target; io.unobserve(el);
  if (el.getBoundingClientRect().top < innerHeight * .8) return;
  el.classList.add("pre"); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("pre")));
}), {threshold:0, rootMargin:"0px 0px 20% 0px"}) : null;
if (io && !RM) document.querySelectorAll(".rv").forEach(el => { if (el.getBoundingClientRect().top > innerHeight) io.observe(el); });
// the finished plan is the still frame; the first time it scrolls into view (motion allowed) it plays from the typed line
// land10c: on the landing the sample plan rises out of the hero, so the question types itself as soon as its top strip shows
const V_START = document.getElementById("yes") ? .22 : .3;
new IntersectionObserver(es => es.forEach(e => { vVisible = e.isIntersecting; if (vVisible && !vSeen.v && e.intersectionRatio >= V_START){ vSeen.v = true; if (vMode === "wait"){ vt = 0; vMode = "scroll"; vScrollTarget(); paintApp(); } } if (vVisible && vMode === "scroll") vScrollTarget(); vWake(); }), {threshold: [0, V_START]}).observe(document.getElementById("spCard"));

/* ============ sample-plan links ============ */
document.addEventListener("click", e => { if (e.target.closest('a[data-sec="sample"]')) { track("sample_plan_click", {}); vFrom = scrollY; vt = -INTRO; vMode = RM ? "time" : "intro"; setPlay(RM); vWake(); } });

/* ============ plan request: 4 quick steps ============ */
const MARKETS = [["Los Angeles, CA","加州洛杉磯"],["New York, NY","紐約"],["San Francisco Bay Area","舊金山灣區"],["Houston, TX","得州休斯頓"],["Seattle, WA","華盛頓州西雅圖"],["Several markets","多個市場"]];
const INDUSTRIES = [["fb","Food and beverage","餐飲"],["retail","Retail","零售"],["health","Health and wellness","健康養生"],["fitness","Fitness","健身"],["other","Other","其他"]];
const HQS = [["cn","China","中國"],["us","United States","美國"],["other","Other","其他"]];
const OPENINGS = [["3m","Within 3 months","3 個月內"],["6m","3 to 6 months","3 至 6 個月"],["12m","6 to 12 months","6 至 12 個月"],["12m+","12+ months","12 個月以上"],["unsure","Not sure yet","還不確定"]];
const LOCS = ["1",["2–5","2 to 5","2 至 5"],["6–20","6 to 20","6 至 20"],"20+"];   // values stay as the lead form sends them
const CHK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4D73A3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const blankQ = () => ({market:"", industry:"", hq:"", hqOther:"", opening:"", locations:"", contact:"", email:"", wechat:"", company:"", website:"", plang:""});
let Q = blankQ(), qStep = 0, presetWhere = false, submitted = false, source = "unknown", lastFocus = null, leaveShown = false, errShown = false;
const modal = document.getElementById("modal");
const audienceOf = s => s === "cn" ? "chinese_brands" : "general";
const marketLabel = () => { const m = MARKETS.find(x => x[0] === Q.market); return m ? m[L()] : Q.market; };
const pick = (arr, v) => { const x = arr.find(a => a[0] === v); return x ? x[1 + L()] : v; };

try { const d = JSON.parse(localStorage.getItem("placetta-draft") || "null"); if (d && d.Q) { Q = Object.assign(blankQ(), d.Q); qStep = Math.min(3, d.step || 0); } submitted = localStorage.getItem("placetta-sent") === "1"; } catch(e){}
function save(){ try { localStorage.setItem("placetta-draft", JSON.stringify({Q, step: qStep})); } catch(e){} updateResume(); }

const valid = {
  0: () => !!Q.market.trim(),
  1: () => !!Q.industry,
  2: () => !!Q.opening && !!Q.locations,
  3: () => contactOk()
};
function contactOk(){
  if (Q.contact === "wechat") return /^[A-Za-z0-9_+\-]{5,30}$/.test(Q.wechat.trim());
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mailTidy(Q.email));
}
/* An address one slip from a real one (gmail.con, gmial.com): asked about once, with the right one a tap away, then taken as
   it was typed. On Dec 6, 2026 someone opening a restaurant asked for a plan at a ".con" address, and no answer could ever
   reach them. The guides' form has the same function (scripts/guides.js). */
function mailSlip(v){
  const m = /^(\S+)@([^\s@]+)$/.exec(v.trim()); if (!m) return "";
  const was = m[2].toLowerCase(), d = was.replace(/\.(con|cmo|ocm|comm|vom|xom|cim|coom)$/, ".com");
  const near = {gmail: "gmial gmai gmal gnail gamil gmaill gmil ggmail gmali gmsil", hotmail: "hotmial hotmal hotmai hotmaill hotmil homail", yahoo: "yaho yahooo yhoo", outlook: "outlok outloo outlookk otlook", icloud: "iclod icoud iclould"};
  const name = d.replace(/\.com$/, ""), fix = Object.keys(near).find(k => near[k].split(" ").includes(name)), to = fix ? fix + ".com" : d;
  return to === was ? "" : m[1] + "@" + to;
}
/* What a Chinese keyboard or a stray space puts in an address and can't be part of one (lin＠qq。com) is put right without
   asking: it looks right to the person who typed it, and they were told to enter a valid email. */
function mailTidy(v){ return v.normalize("NFKC").replace(/[。｡]/g, ".").replace(/[，、]/g, ",").replace(/\s+/g, "").replace(/[.,;]+$/, ""); }
let slipSeen = "";
const slipLine = to => t("q.slip").replace("{m}", `<button type="button" class="qfix" data-fix="${esc(to)}">${esc(to)}</button>`);
function chips(key, arr){ return `<div class="qchips" role="group">${arr.map(a => { const v = Array.isArray(a) ? a[0] : a; const lab = Array.isArray(a) ? (a.length === 2 ? a[L()] : a[1 + L()]) : a; return `<button type="button" data-k="${key}" data-v="${esc(v)}" aria-pressed="${Q[key] === v}">${lab}</button>`; }).join("")}</div>`; }

// what the plan covers, from the answers so far: shown before the email, and again as the plan itself after it. Worded
// for any country: until 2026-12-04 a Hong Kong plan "covered" state registration and a certificate of occupancy
// (Placetta QA). scripts/prevention-test.ts checks every item reads true outside the US.
function planItems(){
  const items = [["Business and tax registration","企業與稅務登記"],["Local business license","當地營業執照"]];
  if (Q.industry === "fb") items.push(["Health permit","衛生許可"],["Liquor license, if you serve alcohol","酒類執照（如供應酒精飲料）"]);
  items.push(["Fire and building permits","消防與建築許可"],["Sign permit","招牌許可"],["Zoning and occupancy approval","區劃與使用審批"]);
  if (Q.hq && Q.hq !== "us") items.push(["Foreign-ownership checks on your lease","外資租賃限制核查"]);
  items.push(["Timeline, order and government fees","時間表、順序和政府規費"]);
  return items;
}

function qHTML(){
  const i = L();
  if (qStep === 0) return `<div class="qpane">
      <h3 class="qh" id="qTitle">${t("q.0t")}</h3><p class="qs">${t("q.0s")}</p>
      <div class="qblk"><label class="sr" for="q-market">${t("q.0t")}</label><input class="qin" id="q-market" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="${t("q.0ph")}" value="${esc(MARKETS.find(x=>x[0]===Q.market) ? "" : Q.market)}"></div>
      <div class="qblk" style="margin-top:12px">${chips("market", MARKETS)}</div>
      <div class="qfoot"><small>${t("q.free")}</small><button type="button" class="btn b-ink" data-next ${valid[0]() ? "" : "disabled"}>${t("q.next")}</button></div></div>`;
  if (qStep === 1) return `<div class="qpane">
      <h3 class="qh" id="qTitle">${t("q.1t")}</h3>
      <div class="qblk"><span class="qlab">${t("q.1a")}</span>${chips("industry", INDUSTRIES)}</div>
      <div class="qfoot"><small>${t("q.free")}</small><button type="button" class="btn b-ink" data-next ${valid[1]() ? "" : "disabled"}>${t("q.next")}</button></div></div>`;
  if (qStep === 2) return `<div class="qpane">
      <h3 class="qh" id="qTitle">${t("q.2t")}</h3>
      <div class="qblk"><span class="qlab">${t("q.2a")}</span>${chips("opening", OPENINGS)}</div>
      <div class="qblk"><span class="qlab">${t("q.2b")}</span>${chips("locations", LOCS)}</div>
      <div class="qfoot"><small>${t("q.free")}</small><button type="button" class="btn b-ink" data-next ${valid[2]() ? "" : "disabled"}>${t("q.next")}</button></div></div>`;
  if (qStep === 3){
    if (!Q.contact) Q.contact = (lang === "zh" || Q.hq === "cn") ? "wechat" : "email";
    if (!Q.plang) Q.plang = lang;
    const items = planItems();
    const isW = Q.contact === "wechat";
    return `<div class="qpane">
      <h3 class="qh" id="qTitle">${t("q.3t")}</h3>
      <div class="qprev"><b>${t("q.prev").replace("{m}", esc(marketLabel()))}</b><ul>${items.map(x => `<li>${CHK}<span>${x[i]}</span></li>`).join("")}</ul><small>${t("q.prevn")}</small></div>
      <div class="qblk">
        <div class="qseg" role="group"><button type="button" data-contact="email" aria-pressed="${!isW}">${t("q.email")}</button><button type="button" data-contact="wechat" aria-pressed="${isW}">${t("q.wechat")}</button></div>
        <label class="sr" for="q-contact">${isW ? t("q.wechat") : t("q.email")}</label>
        <input class="qin" id="q-contact" ${isW ? 'autocomplete="off"' : 'type="email" autocomplete="email" inputmode="email" autocapitalize="off" autocorrect="off" spellcheck="false"'} enterkeyhint="send" placeholder="${isW ? t("q.wechatph") : t("q.emailph")}" value="${esc(isW ? Q.wechat : Q.email)}">
        <p class="qerr" id="qErr" ${errShown && !contactOk() ? "" : "hidden"}>${isW ? t("q.errWechat") : t("q.errEmail")}</p>
        <div class="qrow2"><span class="qlab">${t("q.plang")}</span><div class="qmini" role="group"><button type="button" data-pl="en" aria-pressed="${Q.plang === "en"}">English</button><button type="button" data-pl="zh" aria-pressed="${Q.plang === "zh"}">中文</button></div></div>
        <details class="qopt" ${Q.company || Q.website || Q.hq || Q.opening || Q.locations ? "open" : ""}><summary>${t("q.opt")}</summary>
          <div class="qblk"><span class="qlab">${t("q.1b")}</span>${chips("hq", HQS)}
            ${Q.hq === "other" ? `<input class="qin" id="q-hqo" style="margin-top:10px" autocomplete="country-name" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="${t("q.1ph")}" value="${esc(Q.hqOther)}">` : ""}</div>
          <div class="qblk"><span class="qlab">${t("q.2a")}</span>${chips("opening", OPENINGS)}</div>
          <div class="qblk"><span class="qlab">${t("q.2b")}</span>${chips("locations", LOCS)}</div>
          <div class="g2">
          <div><label class="qlab" for="q-company">${t("q.company")}</label><input class="qin" id="q-company" autocomplete="organization" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next" value="${esc(Q.company)}"></div>
          <div><label class="qlab" for="q-site">${t("q.site")}</label><input class="qin" id="q-site" inputmode="url" autocomplete="url" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${t("q.siteph")}" value="${esc(Q.website)}"></div></div></details>
      </div>
      <div class="qfoot"><small>${t("q.free")}</small><button type="button" class="btn b-ink" data-send>${t("q.send")}</button></div></div>`;
  }
  const c = Q.contact === "wechat" ? `${t("q.wechat")} ${esc(Q.wechat)}` : esc(Q.email);
  return `<div class="qpane qdone">
      <h3 class="qh" id="qTitle">${t("q.goT").replace("{m}", esc(marketLabel()))}</h3>
      <p class="qs">${t("q.goP")}</p>
      <div class="qprev"><ul>${planItems().map(x => `<li>${CHK}<span>${x[i]}</span></li>`).join("")}</ul></div>
      ${WECHAT_QR && Q.contact === "wechat" ? `<div class="qwc"><img src="${WECHAT_QR}" alt="" width="64" height="64"><p>${t("q.wc")}</p></div>` : ""}
      <div class="qfoot"><small>${t(Q.contact === "wechat" ? "q.goW" : "q.goN").replace("{c}", c)}</small><a class="btn b-ink" href="/app/" data-track="handoff_app">${t("q.go")}</a></div></div>`;
}

/** The step a person sees, counted over the screens they will actually see: 3 (where, what, where to send), or 2 when
 *  a market button already answered "where". Until 2026-12-04 a market button opened the form at "Step 2 of 3", so
 *  step 1 looked skipped (Placetta QA). scripts/prevention-test.ts runs this function. */
function stepNumber(step, presetWhere){
  const n = step >= 3 ? 3 : step + 1;
  return presetWhere && step >= 1 ? { n: n - 1, of: 2 } : { n, of: 3 };
}
function renderStep(){
  const done = qStep > 3;
  document.getElementById("qBody").innerHTML = qHTML();
  const { n: shown, of } = stepNumber(qStep, presetWhere);
  document.getElementById("qBar").style.width = (done ? 100 : ((shown - 1) / of) * 100 + 6) + "%";
  document.getElementById("qStep").textContent = done ? "" : t("q.step").replace("{n}", shown).replace("{t}", of);
  document.getElementById("qBack").disabled = qStep === 0 || done;
  const f = document.querySelector('#qBody input:not([type=hidden])');
  if (qStep === 0 || (qStep === 3)) setTimeout(() => { const el = qStep === 0 ? document.getElementById("q-market") : document.getElementById("q-contact"); if (el && innerWidth >= 640) el.focus(); }, 60);
}
function refreshNext(){ const b = document.querySelector("#qBody [data-next]"); if (b) b.disabled = !valid[qStep](); }
function go(n){
  if (n === 2) n = n > qStep ? 3 : 1;   // "When, and how many?" moved into the optional details (founder, 2026-11-01)
  if (n > qStep) track("form_step_complete", {step: qStep + 1, source});
  if (n === 0) presetWhere = false;
  qStep = n; errShown = false; save(); renderStep();
  track("form_step_view", {step: Math.min(qStep + 1, 5), source});
}
let autoT = null;
document.getElementById("qBody")?.addEventListener("click", e => {
  const c = e.target.closest("[data-k]");
  if (c){
    const k = c.dataset.k, v = c.dataset.v; Q[k] = v;
    if (k === "market"){ const inp = document.getElementById("q-market"); if (inp) inp.value = ""; }
    c.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === c)));
    save();
    if (k === "hq"){ renderStep(); if (v === "other") { const o = document.getElementById("q-hqo"); if (o) o.focus(); return; } }
    refreshNext();
    clearTimeout(autoT);
    // a tap moves on by itself only on the first two steps; on the last, the optional details never send the form
    if (qStep < 3 && valid[qStep]()) autoT = setTimeout(() => go(qStep + 1), 280);
    return;
  }
  if (e.target.closest("[data-next]")){ if (valid[qStep]()) go(qStep + 1); return; }
  const ct = e.target.closest("[data-contact]");
  if (ct){ Q.contact = ct.dataset.contact; errShown = false; save(); renderStep(); setTimeout(() => document.getElementById("q-contact").focus(), 30); return; }
  const pl = e.target.closest("[data-pl]");
  if (pl){ Q.plang = pl.dataset.pl; save(); pl.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === pl))); return; }
  const fx = e.target.closest("[data-fix]");
  if (fx){ Q.email = fx.dataset.fix; const inp = document.getElementById("q-contact"); if (inp) inp.value = Q.email; save(); submit(); return; }
  if (e.target.closest("[data-send]")){ submit(); return; }
  if (e.target.closest("[data-close]")){ closeForm(true); }
});
document.getElementById("qBody")?.addEventListener("input", e => {
  const id = e.target.id, v = e.target.value;
  if (id === "q-market"){ Q.market = v; document.querySelectorAll('#qBody [data-k="market"]').forEach(b => b.setAttribute("aria-pressed","false")); }
  else if (id === "q-hqo") Q.hqOther = v;
  else if (id === "q-contact"){ if (Q.contact === "wechat") Q.wechat = v; else Q.email = v; if (slipSeen && !errShown) document.getElementById("qErr").hidden = true; if (errShown){ document.getElementById("qErr").hidden = contactOk(); e.target.setAttribute("aria-invalid", String(!contactOk())); } }
  else if (id === "q-company") Q.company = v;
  else if (id === "q-site") Q.website = v;
  save(); refreshNext();
});
document.getElementById("qBody")?.addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
  e.preventDefault();
  if (qStep === 3) submit(); else if (valid[qStep]()) go(qStep + 1);
});
/* ============ plan requests: every submission is saved to the Placetta database ============ */
// LEADS.url and LEADS.key are the project's public API URL and publishable key. That key can only add rows:
// row-level security blocks reading, editing and deleting, so it is safe to ship in the page.
const LEADS = {url: "https://esquxzcfsylffuijvzec.supabase.co", key: "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p", table: "plan_requests"};
const OUTBOX = "placetta-outbox";
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
function leadRow(){
  const qs = new URLSearchParams(location.search), utm = {};
  qs.forEach((v, k) => { if (k.startsWith("utm_")) utm[k] = v.slice(0, 200); });
  const wc = Q.contact === "wechat";
  return {client_id: uuid(), source, page_lang: lang, preferred_language: Q.plang || null, market: Q.market || null, industry: Q.industry || null,
    hq: Q.hq === "other" ? (Q.hqOther || "other") : (Q.hq || null), opening: Q.opening || null, locations: Q.locations || null,
    contact_method: Q.contact || null, email: wc ? null : (Q.email || null), wechat: wc ? (Q.wechat || null) : null,
    company: Q.company || null, website: Q.website || null, answers: Object.assign({}, Q), utm,
    page_url: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300)};
}
/** The team hears of a request the minute it's saved (supabase/functions/intent, 2026-12-24): it gets the saved row's id
    and reads the row itself. Until then this page told them only that somebody hot was here, and nothing at all of a
    visitor with Global Privacy Control or Do Not Track on; that visitor's request now goes as the id alone. */
function hearLead(row){
  let s = null; try { if (!(navigator.globalPrivacyControl || navigator.doNotTrack === "1" || window.doNotTrack === "1")) s = localStorage.getItem("placetta-vid"); } catch(e){}
  fetch(`${LEADS.url}/functions/v1/intent`, {method: "POST", keepalive: true, headers: {"content-type": "application/json"},
    body: JSON.stringify(Object.assign({lead: row.client_id}, s ? {s, sig: "plan_request_submitted", path: location.pathname, email: row.email} : {}))}).catch(() => {});
}
function postLead(row){
  if (!LEADS.url || !LEADS.key) return Promise.resolve(false);
  return fetch(`${LEADS.url}/rest/v1/${LEADS.table}`, {method: "POST", keepalive: true,
      headers: {"apikey": LEADS.key, "Content-Type": "application/json", "Prefer": "return=minimal"}, body: JSON.stringify(row)})
    // saved, or already saved by an earlier retry; a 400 means the row itself was refused, so retrying cannot help
    .then(r => { if (r.ok) hearLead(row); return r; }).then(r => r.ok ? "saved" : r.status === 409 ? "dup" : (r.status === 400 || r.status === 422) ? "refused" : false).catch(() => false);
}
function outbox(){ try { return JSON.parse(localStorage.getItem(OUTBOX) || "[]"); } catch(e){ return []; } }
function setOutbox(a){ try { if (a.length) localStorage.setItem(OUTBOX, JSON.stringify(a.slice(-20))); else localStorage.removeItem(OUTBOX); } catch(e){} }
const dropSent = id => setOutbox(outbox().filter(r => r.client_id !== id));
// keep a copy in this browser until the database confirms it, so a dropped connection never loses a request
function sendLead(row){
  setOutbox(outbox().concat(row));
  return postLead(row).then(st => { if (st) dropSent(row.client_id); track(st === "refused" ? "plan_request_refused" : st ? "plan_request_saved" : "plan_request_queued", {source: row.source}); return st; });
}
function flushOutbox(){ outbox().forEach(row => postLead(row).then(ok => { if (ok) dropSent(row.client_id); })); }
flushOutbox(); addEventListener("online", flushOutbox);

function submit(){
  if (!contactOk()){
    errShown = true; const inp = document.getElementById("q-contact"); inp.setAttribute("aria-invalid","true"); document.getElementById("qErr").hidden = false; inp.focus();
    track("form_validation_error", {step: 4, field: Q.contact}); return;
  }
  Q.email = mailTidy(Q.email);
  const slip = Q.contact === "wechat" || slipSeen === Q.email ? "" : mailSlip(Q.email);
  if (slip){ slipSeen = Q.email; const er = document.getElementById("qErr"); er.innerHTML = slipLine(slip); er.hidden = false; track("form_email_slip", {step: 4, source}); return; }
  track("plan_request_submitted", {source, audience: audienceOf(source), preferred_language: Q.plang, contact_method: Q.contact, industry: Q.industry, hq: Q.hq === "other" ? (Q.hqOther || "other") : Q.hq, market: Q.market, opening: Q.opening, locations: Q.locations, has_company: !!Q.company});
  sendLead(leadRow());
  submitted = true;
  try { localStorage.setItem("placetta-handoff", JSON.stringify({v: 1, at: Date.now(), email: Q.contact === "wechat" ? "" : Q.email.trim(), company: Q.company.trim(), market: marketLabelEn(), industry: Q.industry, opening: Q.opening, plang: Q.plang || lang})); } catch(e){}
  try { localStorage.setItem("placetta-sent", "1"); localStorage.removeItem("placetta-draft"); } catch(e){}
  qStep = 4; renderStep(); updateResume();
}

/* Plan requests are kept in Placetta's database (public.plan_requests: anyone can add one, nobody can read them back
   except the team in Supabase). The publishable key is meant for the browser. */
const marketLabelEn = () => { const m = MARKETS.find(x => x[0] === Q.market); return m ? m[0] : Q.market.trim(); };

/* the Beam rides the sheet's border when Get my plan is clicked in the hero; its bundle loads once, when a hand or the cursor comes to what opens the sheet */
let beamP = null;
function beamLoad(){ return beamP || (beamP = new Promise(r => { const sc = document.createElement("script"); sc.src = "/beam.js"; sc.async = true; sc.onload = r; sc.onerror = r; document.head.appendChild(sc); })); }
function beam(on){ if (!on && !beamP) return; beamLoad().then(() => window.placettaBeam && window.placettaBeam(on && !modal.hidden)); }
for (const k of ["focusin", "pointerover", "touchstart"]) document.addEventListener(k, e => { if (!beamP && e.target && e.target.closest && e.target.closest("#sgF, .starter, [data-open]")) beamLoad(); }, {passive: true});
function openForm(src, preset){
  source = src; lastFocus = document.activeElement; leaveShown = false;
  if (submitted && qStep > 3){ Q = blankQ(); qStep = 0; submitted = false; try { localStorage.removeItem("placetta-sent"); } catch(e){} }
  if (qStep <= 3) submitted = false;
  const resumed = qStep > 0 && !preset;
  presetWhere = false;
  if (preset){ Q.market = preset; if (qStep < 1){ qStep = 1; presetWhere = true; } save(); }
  document.getElementById("qLeave").hidden = true;
  modal.hidden = false; document.body.style.overflow = "hidden";
  renderStep(); updateMbar();
  beam(src === "hero");
  track("form_open", {source, audience: audienceOf(src), resumed, start_step: qStep + 1});
}
function closeForm(force){
  if (!force && qStep >= 1 && qStep <= 3 && !leaveShown){
    leaveShown = true;
    const left = qStep >= 3 ? 1 : 3 - qStep;
    document.getElementById("qLeaveT").textContent = t("q.leaveT");
    document.getElementById("qLeaveP").textContent = t("q.leaveP").replace("{n}", left === 1 ? t("q.one") : t("q.many").replace("{n}", left));
    document.getElementById("qKeep").textContent = t("q.keep");
    document.getElementById("qLeaveBtn").textContent = t("q.leave");
    document.getElementById("qLeave").hidden = false; document.getElementById("qKeep").focus();
    track("form_leave_prompt", {step: qStep + 1}); return;
  }
  if (qStep <= 3) track("form_abandon", {step: qStep + 1, source});
  modal.hidden = true; document.body.style.overflow = ""; document.getElementById("qLeave").hidden = true;
  beam(false);
  if (lastFocus && lastFocus.focus) lastFocus.focus();
  updateResume(); updateMbar();
}
document.getElementById("qKeep")?.addEventListener("click", () => { document.getElementById("qLeave").hidden = true; track("form_leave_kept", {step: qStep + 1}); renderStep(); });
document.getElementById("qLeaveBtn")?.addEventListener("click", () => closeForm(true));
document.getElementById("qBack")?.addEventListener("click", () => { if (qStep > 0) go(qStep - 1); });
document.getElementById("mClose")?.addEventListener("click", () => closeForm(false));
modal.addEventListener("click", e => { if (e.target === modal) closeForm(false); });
addEventListener("keydown", e => {
  if (modal.hidden) return;
  if (e.key === "Escape") { if (!document.getElementById("qLeave").hidden) { document.getElementById("qKeep").click(); } else closeForm(false); }
  if (e.key === "Tab"){ const f = [...document.getElementById("sheet").querySelectorAll('button:not([disabled]),input,summary,a[href]')].filter(x => x.offsetParent !== null); if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length-1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length-1]) { e.preventDefault(); f[0].focus(); } }
});
document.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => { if (b.id === "mbarB" && inProgress()) openForm(b.dataset.open); else { track("plan_door", {source: b.dataset.open}); location.href = planAt(b.dataset.open); } }));
// plan buttons are re-rendered on every language switch, so they are handled by delegation
["tiers", "tiers2"].filter(id => document.getElementById(id)).forEach(id => document.getElementById(id).addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) { track("price_plan_click", {plan: b.textContent}); location.href = planAt(b.dataset.open); } }));
/** The plan's own page (/plan, src/site/plan.ts) in the language on the screen, on the store they named. The name goes after
    the #, which a browser never sends to anybody. */
const planAt = (from, kind, city, name) => { const q = [kind && "kind=" + kind, city && "city=" + city, from && "from=" + encodeURIComponent(from)].filter(Boolean).join("&"); return drFdaAt("/plan") + (q ? "?" + q : "") + (name ? "#n=" + encodeURIComponent(name).replace(/%20/g, "+") : ""); };
/** The app draws the plan of any business in any place, with no account: what the free lists don't cover goes there, with the
    state or the country they left out put in. */
const planDrawn = line => "/app/?line=" + encodeURIComponent(line.slice(0, 140)).replace(/%20/g, "+");
/** What isn't a shop opening is answered on a page of its own (/ask, src/ask): a passport, a wedding, a trademark, a rocket. The line stays after the #, where no server reads it. */
const askAt = line => drFdaAt("/ask") + "#" + encodeURIComponent(line.slice(0, 200)).replace(/%20/g, "+");
const ASKS = /\b(?:passports?|visas?|marr(?:y|ied|iage)|weddings?(?! (?:shop|venue|dress|planner|photo|cake|store))|(?:a |business )?trip (?:to|in)|travel(?:ing)? to|vacation|drones?(?! (?:store|shop|school|repair|compan|show))|dog(?! (?:groom|bakery|park|walk|day|hotel|treat|food|train|wash|spa|salon|boutique|store|shop|board|sit))|build (?:a|an) (?:deck|pool|fence|adu|shed)|deck in|remodel|renovate my|adu in|solar panels|airbnb|driver'?s licen[cs]e|real id|fishing licen[cs]e|go fishing|hunting licen[cs]e|citizen(?:ship)?|green card|trademarks?|patents?|copyright|rockets?|satellites?|robotaxis?|self-driving|driverless|waymo|nuclear reactor|(?:raise|raising) (?:a|our|\$)|(?:seed|series [a-e]) round|venture fund|h-?1b|nonprofit|c[- ]corp|incorporate|clinical trial|crypto|data cent(?:er|re)|block party|concealed carry|export (?:gpus?|chips))\b|^(?:(?:an? )?(?:llc|corporation) in|become an?|bring (?:an?|my|our)|move to|moving to|hir(?:e|ing) (?:an?|our|my|in|someone|people))\b|\b(?:form|start|register|set up|open) an? (?:llc|corporation)\b|\b(?:offices?|headquarters|hq) (?:in|at)\b|護照|護照|簽證|簽證|結婚|結婚|旅遊|旅遊|無人機(?!店|專賣)|無人機(?!店|專賣)|狗證|狗證|露臺|駕照|駕照|入籍|綠卡|綠卡|商標|商標|專利|專利|火箭|衛星|衛星|無人駕駛|無人駕駛|融資|融資|註冊公司|註冊公司|非營利|非營利|留學|留學|(?:開|設|設|開)辦公室|(?:開|開|設|設)辦公室/i;
/** One line typed into a box (the hero's, the closing one, the footer's, or a footer's on another page via /?ask=): one that
    names a town or a business opens its plan, and an empty one opens the page that asks for each with a tap. Anything else
    opens the page that answers any line, for a company or for themselves (until 2026-12-30 it opened the steps, which ask about a store). */
function startPlan(v, src, inp){
  track("starter_submit", {source: src, has_market: !!v});
  const sign = src === "hero" || src === "final" ? sgName() : "", classic = () => { openForm(src, v); if (inp) inp.value = ""; }, kindOn = W => (sign ? W.read(sign).kind : "");
  // nothing in the box: the plan's page asks for the rest with a tap, and has the name (and the kind, when the name says it)
  if (!v) { if (!sign) { location.href = planAt(src); return; } whLoad().then(W => { location.href = planAt(src, W && kindOn(W), "", sign); }); return; }
  if (ASKS.test(v)) { track("plan_ask", {source: src}); location.href = askAt(v); return; }
  whLoad().then(W => { if (!W) { location.href = planDrawn(v); return; } const r = W.read(v), c = whCity(r), k = r.kind || (r.named ? "" : kindOn(W)), kd = k ? mnIdx.kinds.findIndex(x => x[0] === k) : -1, name = sign || r.name;
    if (!r.place && !k && !r.named) { track("plan_ask", {source: src}); location.href = askAt(v); return; }
    // a pair with no ready list, or a town that isn't one of ours
    if (r.other || r.named && !r.kind || (k && r.place && !(c && c[4].includes(kd))) || (r.place && !r.place.wide && !c)) { track("plan_no_list", {source: src, kind: k || "other", city: c ? c[0] : null}); location.href = planDrawn(r.place && !r.place.wide ? r.line : v); return; }
    // the line itself waits in this browser: it can say more than two names do ("CA 90012, 20 seats"), and the pay page and the app read it
    if (c && k) try { localStorage.setItem("placetta-typed", JSON.stringify({v: v.slice(0, 160), kind: k, city: c[0], at: Date.now()})); } catch(e){}
    location.href = planAt(src, k, c && c[0], name); }).catch(classic);
}
document.querySelectorAll("form.starter, form.sg-f, form.fask").forEach(f => f.addEventListener("submit", e => {
  e.preventDefault(); const inp = f.querySelector("input"), v = inp.value.trim();
  // the footer's box is a question: sent empty, it waits for one
  if (!v && f.classList.contains("fask")) { inp.focus(); return; }
  startPlan(v, f.dataset.src, inp);
}));

/* resume chip + sticky mobile bar */
function updateResume(){
  const r = document.getElementById("resume");
  const show = !submitted && qStep >= 1 && qStep <= 3 && !!Q.market && modal.hidden;
  r.hidden = !show;
  if (show) document.getElementById("resumeT").textContent = t("resume").replace("{m}", marketLabel());
  updateMbar();
}
document.getElementById("resume")?.addEventListener("click", () => openForm("resume_chip"));
const inProgress = () => !submitted && qStep >= 1 && qStep <= 3;
function updateMbar(){
  const bar = document.getElementById("mbar"); if (!bar) return;
  const top = document.getElementById("top"), ctas = document.getElementById("close");   // /more.html has neither: the bar shows there
  const hero = top ? top.getBoundingClientRect() : {bottom: -1}, fin = ctas ? ctas.getBoundingClientRect() : {top: Infinity};
  const inProg = inProgress();
  document.getElementById("mbarT").textContent = inProg ? t("mbar.r").replace("{n}", qStep + 1) : t("mbar.t");
  document.getElementById("mbarB").textContent = inProg ? t("mbar.rb") : t("mbar.b");
  // not over the tea house while it holds still: the path it would cover is the plan (2026-12-24)
  const held = vHeld() && vStage.getBoundingClientRect().bottom > innerHeight * .8;
  const rt = document.getElementById("rent"), rb = rt && rt.getBoundingClientRect(), meter = !!rb && rb.top < innerHeight * .7 && rb.bottom > innerHeight * .4;   // nor over the meter, which has its own button
  bar.classList.toggle("show", modal.hidden && hero.bottom < 0 && !held && !meter && fin.top > innerHeight - 40);
}
addEventListener("scroll", () => requestAnimationFrame(updateMbar), {passive:true});

/* ============ favicon into <head> ============ */
(() => { const f = document.getElementById("favicon"); if (f && f.parentElement !== document.head) { document.querySelectorAll('head link[rel~="icon"]').forEach(l => l.remove()); document.head.appendChild(f); } })();

/* ============ franchise brand strip ============ */
const BRANDS = ["Chatime","Tous les Jours","bb.q Chicken","Paris Baguette","Bosch","Blackstone","KKR","Molly Tea","Chagee","Tiger Sugar","Gong Cha","Happy Lamb Hot Pot","Gyu-Kaku","Luckin Coffee","Mixue","Jollibee","Tim Hortons","Pollo Campero","Bafang Yunji","Naisnow","Zhu Guang Yu Hot Pot","LINLEE","Tastien","Juewei","Kuafu Fried Skewers","Zhengxin Chicken","Auntea Jenny","Guming","Wallace","Cotti Coffee","Zhangliang Malatang","Yang Guofu Malatang","Yang's Braised Chicken Rice","Tantanxiang","Yi Dian Dian","Five Guys","Chili's","Wingstop","McDonald's","Wendy's","Popeyes","Chick-fil-A","Burger King","Jersey Mike's","Pieology","Applebee's","7 Brew Coffee","Subway","Domino's","KFC","Dunkin'","Starbucks","Costa Coffee","Dutch Bros Coffee","Yogurtland","Pizza Hut","Miniso","Hertz","Planet Fitness","The UPS Store","Ligne Roset","Natuzzi","Roche Bobois","BoConcept","Oppein Home","Gautier","Calligaris","Schmidt","KUKA Home","Quanu","QM Qumei","Crunch Fitness","Gold's Gym","Meiyijia","Yonny","7-Eleven","Lawson","FamilyMart"];
// Logo files supplied by the user; brands without a file show their name until one is added.
const LOGOS = {"Bosch": "logos/brands/bosch.png", "Blackstone": "logos/investors/blackstone-word.png", "KKR": "logos/backers/kkr.svg", "Hertz": "logos/hertz.png", "Planet Fitness": {src: "logos/planet-fitness.png", big: true}, "The UPS Store": "logos/ups-store.png", "Ligne Roset": {src: "logos/ligne-roset.png", tall: true}, "Natuzzi": {src: "logos/natuzzi.png", mid: true}, "BoConcept": "logos/boconcept.png", "Oppein Home": "logos/oppein.png", "Gautier": "logos/gautier.png", "Calligaris": "logos/calligaris.png", "Schmidt": "logos/schmidt.png", "KUKA Home": {src: "logos/kuka.png", tall: true}, "Quanu": {src: "logos/quanu.png", mq: true}, "QM Qumei": {src: "logos/qumei.png", tall: true}, "Roche Bobois": {src: "logos/roche-bobois.png", big: true}, "Crunch Fitness": {src: "logos/crunch-fitness.png", big: true}, "Gold's Gym": {src: "logos/golds-gym.png", big: true, label: ["Gold's Gym","Gold's Gym"]}, "Starbucks": {src: "logos/starbucks.png", tall: true}, "Chick-fil-A": {src: "logos/chick-fil-a.png", tall: true}, "Costa Coffee": {src: "logos/costa-coffee.png", tall: true}, "Luckin Coffee": "logos/luckin-coffee.png", "Chagee": "logos/chagee.png", "Mixue": "logos/mixue.png", "Auntea Jenny": "logos/auntea-jenny.png", "Guming": "logos/guming.png", "Chili's": "logos/chilis.png", "Wallace": {src: "logos/wallace.png", tall: true}, "Happy Lamb Hot Pot": {src: "logos/happy-lamb.png", tall: true, label: ["Happy Lamb","快樂小羊"]}, "Gyu-Kaku": {src: "logos/gyu-kaku.png", tall: true}, "KFC": {src: "logos/kfc.png", tall: true}, "McDonald's": "logos/mcdonalds.png", "Domino's": "logos/dominos.png", "Paris Baguette": {src: "logos/paris-baguette.png", thin: true}, "Tim Hortons": "logos/tim-hortons.png", "7-Eleven": {src: "logos/7-eleven.png", tall: true}, "Tastien": "logos/tastien.png", "Tous les Jours": {src: "logos/tous-les-jours.png", mid: true}, "bb.q Chicken": "logos/bbq-chicken.png", "Bafang Yunji": {src: "logos/bafang.png", tall: true}, "Zhengxin Chicken": {src: "logos/zhengxin.png", tall: true}, "Juewei": "logos/juewei.png", "Naisnow": {src: "logos/naisnow.png", tall: true}, "Pizza Hut": {src: "logos/pizza-hut.png", tall: true}, "Five Guys": "logos/five-guys.png", "Yi Dian Dian": "logos/yi-dian-dian.png", "Wingstop": "logos/wingstop.png", "Wendy's": {src: "logos/wendys.png", tall: true}, "Popeyes": {src: "logos/popeyes.png", tall: true}, "Burger King": {src: "logos/burger-king.png", tall: true}, "Jersey Mike's": "logos/jersey-mikes.png", "Pieology": {src: "logos/pieology.png", tall: true}, "Applebee's": {src: "logos/applebees.png", tall: true}, "7 Brew Coffee": {src: "logos/7-brew.png", tall: true}, "Subway": {src: "logos/subway.png", mid: true}, "Yogurtland": "logos/yogurtland.png", "Dunkin'": {src: "logos/dunkin.png", mid: true}, "Dutch Bros Coffee": "logos/dutch-bros.png", "Tiger Sugar": {src: "logos/tiger-sugar.png", tall: true}, "Chatime": "logos/chatime.png", "Miniso": {src: "logos/miniso.png", tall: true}, "Gong Cha": {src: "logos/gong-cha.png", tall: true}, "Jollibee": {src: "logos/jollibee.png", tall: true}, "Pollo Campero": "logos/pollo-campero.png", "Molly Tea": "logos/molly-tea.png", "Zhangliang Malatang": "logos/zhangliang.png", "Yang's Braised Chicken Rice": "logos/yang-mingyu.png", "Meiyijia": "logos/meiyijia.png", "Lawson": {src: "logos/lawson.png", mid: true}, "FamilyMart": {src: "logos/familymart.png", mid: true}, "Cotti Coffee": {src: "logos/cotti.png", mid: true}, "Yang Guofu Malatang": "logos/yang-guofu.png", "Kuafu Fried Skewers": "logos/kuafu.png", "LINLEE": "logos/linlee.png", "Zhu Guang Yu Hot Pot": "logos/zhu-guangyu.png", "Yonny": "logos/yonny.png", "Tantanxiang": {src: "logos/tantanxiang.png", tall: true}};
/* Each logo file's own width and height (scripts/site-links-test.mjs checks them against the files): written on its
   <img>, the browser knows its shape before it loads, so the strip doesn't shuffle as they arrive (LESSONS 2026-12-10). */
const LOGO_DIMS = {"logos/brands/bosch.png":[985,220],"logos/investors/blackstone-word.png":[365,60],"logos/backers/kkr.svg":[230,56],"logos/7-brew.png":[120,120],"logos/7-eleven.png":[90,120],"logos/applebees.png":[290,120],"logos/auntea-jenny.png":[403,88],"logos/bafang.png":[443,100],"logos/bbq-chicken.png":[608,88],"logos/boconcept.png":[720,148],"logos/burger-king.png":[109,120],"logos/calligaris.png":[600,118],"logos/chagee.png":[312,88],"logos/chatime.png":[436,88],"logos/chick-fil-a.png":[267,120],"logos/chilis.png":[164,88],"logos/costa-coffee.png":[315,120],"logos/cotti.png":[732,88],"logos/crunch-fitness.png":[382,240],"logos/dominos.png":[439,88],"logos/dunkin.png":[485,88],"logos/dutch-bros.png":[275,88],"logos/familymart.png":[605,88],"logos/five-guys.png":[393,88],"logos/gautier.png":[600,102],"logos/golds-gym.png":[220,360],"logos/gong-cha.png":[90,120],"logos/guming.png":[266,88],"logos/gyu-kaku.png":[123,120],"logos/happy-lamb.png":[177,100],"logos/hertz.png":[640,225],"logos/jersey-mikes.png":[653,120],"logos/jollibee.png":[122,120],"logos/juewei.png":[253,88],"logos/kfc.png":[130,120],"logos/kuafu.png":[371,88],"logos/kuka.png":[495,200],"logos/lawson.png":[578,88],"logos/ligne-roset.png":[600,158],"logos/linlee.png":[224,88],"logos/luckin-coffee.png":[330,88],"logos/mcdonalds.png":[137,120],"logos/meiyijia.png":[227,88],"logos/miniso.png":[97,120],"logos/mixue.png":[264,88],"logos/molly-tea.png":[392,88],"logos/naisnow.png":[120,120],"logos/natuzzi.png":[720,125],"logos/oppein.png":[600,138],"logos/paris-baguette.png":[563,40],"logos/pieology.png":[393,120],"logos/pizza-hut.png":[118,120],"logos/planet-fitness.png":[252,300],"logos/pollo-campero.png":[234,88],"logos/popeyes.png":[108,120],"logos/quanu.png":[326,52],"logos/qumei.png":[189,173],"logos/roche-bobois.png":[400,294],"logos/schmidt.png":[600,129],"logos/starbucks.png":[120,120],"logos/subway.png":[440,88],"logos/tantanxiang.png":[110,120],"logos/tastien.png":[442,88],"logos/tiger-sugar.png":[80,120],"logos/tim-hortons.png":[462,88],"logos/tous-les-jours.png":[431,60],"logos/ups-store.png":[720,104],"logos/wallace.png":[116,120],"logos/wendys.png":[340,120],"logos/wingstop.png":[254,88],"logos/yang-guofu.png":[286,88],"logos/yang-mingyu.png":[354,88],"logos/yi-dian-dian.png":[166,88],"logos/yogurtland.png":[313,88],"logos/yonny.png":[265,88],"logos/zhangliang.png":[468,88],"logos/zhengxin.png":[121,120],"logos/zhu-guangyu.png":[374,88]};
/* backers: operators who invested in Placetta, shown with their company's mark; a missing file falls back to the name */
const BK = [["openai","OpenAI","OpenAI","png"],["anthropic","Anthropic","Anthropic"],["spacex","SpaceX","SpaceX"],["tesla","Tesla","特斯拉"],["amazon","Amazon","亞馬遜"],["deepmind","Google DeepMind","Google DeepMind"],["deepseek","DeepSeek","深度求索"],["janestreet","Jane Street","Jane Street"],["apollo","Apollo","阿波羅"],["renaissance","RenTec","文藝復興科技"],["cursor","Cursor","Cursor"],["nvidia","NVIDIA","英偉達"],["google","Google","谷歌"],["cognition","Cognition","Cognition","png"],["sierra","Sierra","Sierra","png"],["etched","Etched","Etched","png"],["ssi","Safe Superintelligence","安全超級智能"],["baseten","Baseten","Baseten","png"],["appliedintuition","Applied Intuition","Applied Intuition","png"],["nscale","Nscale","Nscale","png"],["isomorphic","Isomorphic Labs","Isomorphic Labs","png"],["prometheus","Prometheus","Prometheus","png"],["figure","Figure","Figure","png"],["kkr","KKR","KKR"],["tencent","Tencent","騰訊"],["bytedance","ByteDance","字節跳動"],["alibaba","Alibaba","阿里巴巴"],["huawei","Huawei","華為"],["goldmansachs","Goldman Sachs","高盛"],["merrilllynch","Merrill Lynch","美林"],["deutschebank","Deutsche Bank","德意志銀行"],["blackstone","Blackstone","黑石"],["binance","Binance","幣安"],["coinbase","Coinbase","Coinbase"]];
const BK_WORD = new Set(["goldmansachs","coinbase"]);
const BK_WIDE = {janestreet: 30, apollo: 17, merrilllynch: 30, blackstone: 26, kkr: 19, nscale: 15, isomorphic: 21, prometheus: 13};   // full wordmark files: drawn at their own shape, the name label hidden   // marks that are themselves the wordmark: shown large, the name label hidden
const BK_FILES = new Set(["cognition","sierra","etched","baseten","appliedintuition","nscale","isomorphic","prometheus","figure","openai","anthropic","spacex","tesla","amazon","deepmind","deepseek","cursor","nvidia","google","tencent","bytedance","alibaba","huawei","goldmansachs","deutschebank","binance","coinbase","janestreet","apollo","merrilllynch","blackstone","kkr"]);
// the wall starts folded to one row; "Show all" opens it
document.addEventListener("click", e => { const b = e.target.closest("#bkMore"); if (!b) return; const g = document.getElementById("bkG"), open = g.classList.toggle("fold") === false;
  b.setAttribute("aria-expanded", open); b.querySelector("span").textContent = open ? t("bk.less") : t("bk.more").replace("{n}", BK.length); track("backers_toggle", {open}); });
// PROOF.backersLogos off: employers as plain text, no marks, no brand colours, and no company named in the hero
function renderBk(){ const hb = document.getElementById("hBk"), lg = PROOF.backersLogos; if (hb) hb.innerHTML = (lg ? `<span class="hbkm" aria-hidden="true">${BK.filter(b => BK_FILES.has(b[0])).slice(0, 5).map(([k, , , ext]) => `<img src="logos/backers/${k}.${ext || "svg"}" alt="" loading="lazy" decoding="async" draggable="false">`).join("")}</span>` : "") + `<span>${esc(t("bk.hero"))}</span>`;
  const el = document.getElementById("bkG"); if (!el) return; const i = L(); el.classList.toggle("bkt", !lg);
  const mb = document.getElementById("bkMore"); if (mb) mb.querySelector("span").textContent = el.classList.contains("fold") ? t("bk.more").replace("{n}", BK.length) : t("bk.less");
  if (!lg) { el.innerHTML = BK.map(([, en, zh]) => `<li><span>${esc(i ? zh : en)}</span></li>`).join(""); return; }
  el.innerHTML = BK.map(([k, en, zh, ext]) => `<li${BK_FILES.has(k) ? (BK_WIDE[k] ? ' class="wl"' : BK_WORD.has(k) ? ' class="wm"' : "") : ' class="nm"'}>${BK_FILES.has(k) ? `<img src="logos/backers/${k}.${ext || "svg"}" alt="" aria-hidden="true" loading="lazy" decoding="async" draggable="false"${BK_WIDE[k] ? ` style="--h:${BK_WIDE[k]}px"` : ""}>` : ""}<span>${esc(i ? zh : en)}</span></li>`).join(""); }
// PROOF.customerNames off: the strip names the industries Odelia is built for, as plain text, and no brand
const STRIP_INDUSTRIES = [["Milk tea shops", "Coffee shops", "Restaurants", "Hot pot", "Bakeries", "Quick service", "Retail stores", "Furniture showrooms", "Fitness clubs", "Beauty and personal care", "Consumer goods", "Importers", "Warehouses", "Food factories", "Technology companies", "Game studios", "Healthcare and life sciences", "Automotive and EV"],
  ["奶茶店", "咖啡店", "餐廳", "火鍋店", "烘焙店", "快餐店", "零售門店", "傢俱展廳", "健身房", "美妝個護", "消費品", "進口商", "倉儲物流", "食品工廠", "科技公司", "遊戲工作室", "醫療與生命科學", "汽車與新能源"]];
const FURN = ["Ligne Roset","Natuzzi","Roche Bobois","BoConcept","Calligaris","Gautier","Schmidt","KUKA Home","QM Qumei","Oppein Home","Quanu"];
if (VARIANT === "furniture") { const rest = BRANDS.filter(b => !FURN.includes(b)); BRANDS.length = 0; BRANDS.push(...FURN, ...rest); }
// each country sees its own brands first in the row (the founder, 2026-12-27: "in each language you need to make the difference"); the rest follow as they were
const BRANDS_AT_HOME = {"zh-CN": ["Molly Tea", "Chagee", "Luckin Coffee", "Mixue", "Happy Lamb Hot Pot", "Naisnow", "Zhu Guang Yu Hot Pot", "Cotti Coffee", "Guming", "LINLEE"], ja: ["Gyu-Kaku", "7-Eleven", "Lawson", "FamilyMart"], ko: ["Paris Baguette", "Tous les Jours", "bb.q Chicken"],
  fr: ["Ligne Roset", "Roche Bobois", "Gautier", "Schmidt"], it: ["Natuzzi", "Calligaris"], de: ["Bosch"], da: ["BoConcept"], fil: ["Jollibee"], "es-419": ["Pollo Campero"]};
function brandsHere(){ const c = document.documentElement.lang || "en", h = VARIANT === "furniture" ? [] : BRANDS_AT_HOME[c] || BRANDS_AT_HOME[c.split("-")[0]] || []; return h.concat(BRANDS.filter(b => !h.includes(b))); }
function renderStrip(){
  if (!document.getElementById("mqt")) return;   // the hero's strip; /more.html has no hero
  if (!PROOF.customerNames) { const list = STRIP_INDUSTRIES[lang === "zh" ? 1 : 0], el = document.getElementById("mqt");
    el.innerHTML = list.map(x => `<span>${esc(x)}</span>`).join("") + list.map(x => `<span aria-hidden="true">${esc(x)}</span>`).join("");
    el.style.animationDuration = Math.round(list.length * 3) + "s"; return; }
  const dimAttr = src => (LOGO_DIMS[src] ? ` width="${LOGO_DIMS[src][0]}" height="${LOGO_DIMS[src][1]}"` : "");
  const item = (b, hide) => {
    const L = LOGOS[b], h = hide ? ' aria-hidden="true"' : "";
    if (!L) return `<span${h}>${esc(b)}</span>`;
    const src = typeof L === "string" ? L : L.src, label = typeof L === "object" && L.label, tall = typeof L === "object" && L.tall, thin = typeof L === "object" && L.thin, mid = typeof L === "object" && L.mid, big = typeof L === "object" && L.big;
    // a mascot-only file gets the brand name beside it so the strip stays readable
    return label
      ? `<span class="lg lgl${tall ? " tall" : ""}${big ? " big" : ""}"${h}><img src="${src}" alt="" decoding="async"${dimAttr(src)}><em>${esc(Array.isArray(L.label) ? L.label[lang === "zh" ? 1 : 0] : typeof L.label === "string" ? L.label : b)}</em></span>`
      : `<span class="lg${tall ? " tall" : ""}${thin ? " thin" : ""}${mid ? " mid" : ""}${big ? " big" : ""}${typeof L === "object" && L.mq ? " mq" : ""}"${h}><img src="${src}" alt="${hide ? "" : esc(b)}" decoding="async"${dimAttr(src)}></span>`;
  };
  // phones get a shorter loop of logo brands: iOS Safari drops very wide animated layers, which made the strip vanish
  const all = brandsHere(), list = innerWidth < 768 ? all.filter(b => LOGOS[b]).slice(0, 18) : all;
  const t = document.getElementById("mqt"); t.innerHTML = list.map(b => item(b, false)).join("") + list.map(b => item(b, true)).join("");
  t.style.animationDuration = Math.round(list.length * 1.25) + "s";
}
renderStrip();
if (document.getElementById("mqt")) { let first = brandsHere()[0]; new MutationObserver(() => { const f = brandsHere()[0]; if (f !== first) { first = f; renderStrip(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); }
/* Phones: iOS Safari drops a very wide animated layer under a mask, so the strip vanished. There it scrolls the
   container instead (scrolled content is tiled natively, at any width), paused when off screen. */
(() => {
  const mq = document.querySelector(".mq"), t = document.getElementById("mqt");
  if (!mq || !(innerWidth < 768 || matchMedia("(pointer:coarse)").matches)) return;
  mq.classList.add("mqs");
  if (RM) return;
  // how long one round of it is is read when it changes, not at every frame: reading it lays the page out. Off the screen nothing runs
  let x = 0, last = 0, on = true, half = 0, raf = 0;
  const round = () => { half = t.scrollWidth / 2; }, step = now => {
    raf = 0; const dt = Math.min(64, now - (last || now)); last = now;
    if (half > 0) { x = (x + dt * 0.04) % half; mq.scrollLeft = x; }
    go();
  }, go = () => { if (!on || document.hidden) last = 0; else if (!raf) raf = requestAnimationFrame(step); };
  round(); if (window.ResizeObserver) new ResizeObserver(round).observe(t); else setInterval(round, 1000); whenLoaded(round);
  new IntersectionObserver(es => { on = es[es.length - 1].isIntersecting; go(); }).observe(mq); document.addEventListener("visibilitychange", go); go();
})();

/* ============ hero: the founder's film, a shop at night (the sign on it: "land25") ============ */
const HMAP = {world: [], states: [], dots: []};   // filled from /data/more.json (moreData)
// /more.html has no hero: the film and its tint are then stand-ins nothing shows, so the code below runs the same way
const hVid = document.getElementById("hVid") || document.createElement("video");
// the film plays everywhere, except for a visitor who asked their device for reduced motion: they keep the still frame
const hRM = matchMedia("(prefers-reduced-motion: reduce)");
// the page opens with the agencies' forms on the shop's windows (site/yes.js), and the people in the film walk in front of that glass: it starts once
// the last form has let go, and never later than they fade by themselves (site/landing.css, .sg-d). It is fetched meanwhile
let hHeld = !hRM.matches && !window.placettaOpen && !!document.querySelector("#top .sg-d");
const hPlay = () => { if (!hRM.matches && !hHeld) hVid.play().catch(() => {}); };
const hOpen = () => { if (!hHeld) return; hHeld = false; if (document.getElementById("top").getBoundingClientRect().bottom > 0) hPlay(); };
addEventListener("placetta:open", hOpen, {once: true}); setTimeout(hOpen, 7000);
if (hRM.matches) { hVid.autoplay = false; hVid.removeAttribute("autoplay"); hVid.pause(); }
hRM.addEventListener("change", () => { if (hRM.matches) { hHeld = false; hVid.pause(); } else hPlay(); });
new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) hPlay(); else hVid.pause(); })).observe(document.getElementById("top"));
function startScene(){ if (hHeld) { hVid.preload = "auto"; hVid.load(); } hPlay(); }
// until it plays the page shows its first frame. A phone's film is a window of the laptop's, laid where it was cut from
// (site/landing.css): one of another shape than its place, an older film out of a browser's store, is never shown, and a phone
// turned on its side asks for the other one
hVid.muted = true; hVid.defaultMuted = true;
hVid.addEventListener("playing", () => hVid.classList.toggle("on", Math.abs(hVid.videoWidth / hVid.videoHeight - hVid.clientWidth / hVid.clientHeight) < .03));
matchMedia("(max-width:767px)").addEventListener("change", () => { hVid.classList.remove("on"); hVid.load(); hPlay(); });
// if the phone refused to autoplay (iOS low-power mode), start the footage on the first touch or scroll
/* the hero film plays on its own on every phone: muted and inline, started as soon as it can play, and again on the first touch where a phone blocks autoplay (Low Power Mode) */
(() => { const kick = () => { const top = document.getElementById("top"); if (!top) return; const r = top.getBoundingClientRect(); if (hVid.paused && r.bottom > 0) hPlay(); }; ["loadedmetadata", "canplay"].forEach(ev => hVid.addEventListener(ev, kick)); ["touchstart", "touchend", "pointerdown", "click", "scroll", "visibilitychange", "pageshow"].forEach(ev => addEventListener(ev, kick, {passive: true})); kick(); })();

const FLOWS = {"lanes": [], "hubs": [], "ports": [], "notes": []};   // filled from /data/more.json on the page that shows it (moreData)
// containers ride each lane on a loop; Pacific lanes leave the right edge and come back on the left, as on any Atlantic-centred map
// vehicles are drawn in plan view facing +x, so they stay upright whichever way they travel
const FLIC = {
  sea: '<path class="hull" d="M-8.4-3H4.4L8.6 0 4.4 3H-8.4Q-9.2 3-9.2 2.2V-2.2Q-9.2-3-8.4-3Z"/><rect class="c1" x="-7.6" y="-2" width="3.4" height="4" rx=".4"/><rect class="c2" x="-3.9" y="-2" width="3.4" height="4" rx=".4"/><rect class="c3" x="-.2" y="-2" width="3.4" height="4" rx=".4"/>',
  air: '<path class="pl" d="M7.6 0C7.6-.9 6.6-1.1 5.6-1.1H2L-1.4-6.6H-3.2L-1.1-1.1H-4.8L-6.4-3.4H-7.6L-6.6 0-7.6 3.4H-6.4L-4.8 1.1H-1.1L-3.2 6.6H-1.4L2 1.1H5.6C6.6 1.1 7.6.9 7.6 0Z"/>',
  rail: '<rect class="cab" x="3.4" y="-2.1" width="5.4" height="4.2" rx="1.7"/><rect class="c1" x="-2.4" y="-2.1" width="5.2" height="4.2" rx=".5"/><rect class="c2" x="-8.2" y="-2.1" width="5.2" height="4.2" rx=".5"/>',
  road: '<rect class="c1" x="-6.6" y="-2.4" width="8.8" height="4.8" rx=".6"/><rect class="cab" x="2.7" y="-2.1" width="3.8" height="4.2" rx="1.4"/>'
};
const FLSP = {sea: [12, 1.6], air: [7, .9], rail: [15, 2], road: [7.5, 1]};
const flLane = (m, d, id) => `<path${id ? ` id="${id}"` : ""} class="fl-${m}" d="${d}"/>` + (m === "rail" ? `<path class="fl-ties" d="${d}"/>` : "");
function renderFlows(){
  const svg = document.getElementById("flsvg"); if (!svg || !HMAP) return;
  const i = L(), desc = svg.querySelector("desc").outerHTML;
  const land = HMAP.world.map(c => `<path d="${c.d}"/>`).join("");
  const lanes = FLOWS.lanes.map((l, k) => flLane(l.m, l.d, "fll" + k)).join("");
  const veh = (l, k, n) => { const [base, step] = FLSP[l.m], dur = l.dur || base + (k % 4) * step, beg = -((k * 2.3 + n * dur / 2) % dur); return `<g class="flv"><g class="ic">${FLIC[l.m]}</g><animateMotion dur="${dur.toFixed(1)}s" begin="${beg.toFixed(1)}s" repeatCount="indefinite" rotate="auto"><mpath href="#fll${k}"/></animateMotion></g>`; };
  const moving = RM ? "" : FLOWS.lanes.map((l, k) => veh(l, k, 0) + (l.m === "sea" || l.m === "rail" ? veh(l, k, 1) : "")).join("");
  const lbl = (p, cls) => p.l ? `<text class="${cls}" x="${p.x + p.l[1]}" y="${p.y + p.l[2]}" text-anchor="${p.l[0]}">${i ? p.zh : p.en}</text>` : "";
  const hubs = FLOWS.hubs.map(h => `<g class="flhub"><circle cx="${h.x}" cy="${h.y}" r="1.9"/>${lbl(h, "")}</g>`).join("");
  const ports = FLOWS.ports.map(p => `<g class="flport"><circle class="rg" cx="${p.x}" cy="${p.y}" r="3.2"/><circle cx="${p.x}" cy="${p.y}" r="2.6"/>${lbl(p, ["sha","sin","rtm","lax","nyc"].includes(p.k) ? "key" : "")}</g>`).join("");
  const notes = (FLOWS.notes || []).map(n => `<text class="flnote" x="${n.x}" y="${n.y}" text-anchor="middle">${i ? n.zh : n.en}</text>`).join("");
  svg.innerHTML = desc + `<g class="flland">${land}</g><g class="fllanes">${lanes}</g>${notes}${hubs}<g id="flveh">${moving}</g>${ports}`;
  if (RM) {
    const out = [];
    FLOWS.lanes.forEach((l, k) => { const el = document.getElementById("fll" + k), n = el.getTotalLength(), p = el.getPointAtLength(n * .45), q = el.getPointAtLength(n * .45 + 1);
      out.push(`<g class="flv" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI).toFixed(0)})"><g class="ic">${FLIC[l.m]}</g></g>`); });
    document.getElementById("flveh").innerHTML = out.join("");
  }
  document.getElementById("flKey").innerHTML = ["sea", "air", "rail", "road"].map(m => `<li><svg viewBox="-24 -7 34 14" aria-hidden="true">${flLane(m, "M-23 0H-11")}<g class="flv">${FLIC[m]}</g></svg><span>${t("fl.m" + m)}</span></li>`).join("");
}

/* ============ where we work: maps ============ */
const MAP = HMAP;
// Tiers from public market data (Oct 2026): Kearney Global Retail Development Index, national franchise association counts
// (Brazil ~3,300 brands, Mexico 1,300+, France 1,927 franchisors, South Africa 727 systems) and Chinese F&B overseas store counts.
// Every market flagged m:1 in the map data is covered (173); the rest stay blank. Covered markets not listed here are tier 4.
const WT = {1:["US","CA","GB","AU","JP","KR","SG","MY","TH","ID","AE","SA","VN","PH","IN","CN","BR","MX","FR","DE","ES","ZA"],
            2:["NL","IT","CH","IE","NZ","QA","KW","TW","HK","IL","SE","NO","DK","BE","AT","CL","CO","PE","DO","CR","PT","PL","TR","MA","EG","KE","NG","KH"],
            3:["RU","CZ","GR","FI","HU","RO","PA","BH","OM","KZ","LU","CI","GH","DZ","TZ","TN","GT","PY","EC","AR","UY","BO","JO","AZ","LK","PK","BD","HR","SK","BG","RS","SI","LT","LV","EE","LA","BN"]};
const ST = {1:["California","New York","Texas","Florida","New Jersey","Illinois","Washington","Massachusetts","Georgia","Nevada"],
            2:["Arizona","Pennsylvania","Virginia","Maryland","North Carolina","Colorado","Michigan","Ohio","Oregon","Minnesota","Hawaii","Utah","Connecticut","Tennessee"]};
const STZH = {"Alabama":"阿拉巴馬州","Alaska":"阿拉斯加州","Arizona":"亞利桑那州","Arkansas":"阿肯色州","California":"加利福尼亞州","Colorado":"科羅拉多州","Connecticut":"康涅狄格州","Delaware":"特拉華州","District of Columbia":"華盛頓哥倫比亞特區","Florida":"佛羅里達州","Georgia":"佐治亞州","Hawaii":"夏威夷州","Idaho":"愛達荷州","Illinois":"伊利諾伊州","Indiana":"印第安納州","Iowa":"艾奧瓦州","Kansas":"堪薩斯州","Kentucky":"肯塔基州","Louisiana":"路易斯安那州","Maine":"緬因州","Maryland":"馬里蘭州","Massachusetts":"馬薩諸塞州","Michigan":"密歇根州","Minnesota":"明尼蘇達州","Mississippi":"密西西比州","Missouri":"密蘇里州","Montana":"蒙大拿州","Nebraska":"內布拉斯加州","Nevada":"內華達州","New Hampshire":"新罕布什爾州","New Jersey":"新澤西州","New Mexico":"新墨西哥州","New York":"紐約州","North Carolina":"北卡羅來納州","North Dakota":"北達科他州","Ohio":"俄亥俄州","Oklahoma":"俄克拉何馬州","Oregon":"俄勒岡州","Pennsylvania":"賓夕法尼亞州","Rhode Island":"羅得島州","South Carolina":"南卡羅來納州","South Dakota":"南達科他州","Tennessee":"田納西州","Texas":"得克薩斯州","Utah":"猶他州","Vermont":"佛蒙特州","Virginia":"弗吉尼亞州","Washington":"華盛頓州","West Virginia":"西弗吉尼亞州","Wisconsin":"威斯康星州","Wyoming":"懷俄明州"};
const MCOL = ["#DCE0E6","#0E2A52","#1F4C86","#3D6FAE","#6F98CB"];
const tierOf = (list, key, dflt) => list[1].includes(key) ? 1 : list[2].includes(key) ? 2 : (list[3] && list[3].includes(key)) ? 3 : dflt;
let mView = "us", mSel = null;
const mdd = {btn: document.getElementById("mppick"), pop: document.getElementById("mpddp"), q: document.getElementById("mpddq"), list: document.getElementById("mpddl"), opts: [], act: -1, open: false};
const mSvg = document.getElementById("mpsvg"), mTip = document.getElementById("mptip"), mWrap = document.getElementById("mpwrap");
function mItems(){
  if (mView === "us") return MAP.states.map(s => ({key: s.en, en: s.en, zh: STZH[s.en] || s.en, d: s.d, t: tierOf(ST, s.en, 4)}));
  return MAP.world.map(c => ({key: c.id, en: c.en, zh: c.zh, d: c.d, t: c.m ? tierOf(WT, c.id, 4) : 0}))
    .concat(MAP.dots.map(c => ({key: c.id, en: c.en, zh: c.zh, x: c.x, y: c.y, t: c.m ? tierOf(WT, c.id, 4) : 0})));
}
const mName = it => L() ? it.zh : it.en;
// pick a state or country: its landmark stands on the map and its major cities are marked (nothing shows until you pick)
const FOC = {"us": {}, "world": {}, "icons": {}};   // filled from /data/more.json on the page that shows it (moreData)
// selecting a state or country zooms the map to it; its landmark and biggest cities then fade in
const FULLVB = () => mView === "us" ? [0, 0, 975, 610] : [0, 0, 960, 480];
let zAnim = 0;
function bigBox(d){
  const NS = "http://www.w3.org/2000/svg", pr = document.createElementNS(NS, "path"); mSvg.appendChild(pr);
  let best = null, area = -1;
  d.split(/(?=M)/).forEach(sub => { pr.setAttribute("d", sub); const b = pr.getBBox(), a = b.width * b.height; if (a > area){ area = a; best = {x: b.x, y: b.y, w: b.width, h: b.height}; } });
  pr.remove(); return best;
}
function zoomBox(key){
  const full = FULLVB(), items = mSvg._items || [], it = key && items.find(x => x.key === key);
  if (!it) return full;
  const us = mView === "us", f = (FOC[us ? "us" : "world"] || {})[key];
  let x0, y0, x1, y1;
  if (it.d){ const b = bigBox(it.d); x0 = b.x; y0 = b.y; x1 = b.x + b.w; y1 = b.y + b.h; } else { x0 = x1 = it.x; y0 = y1 = it.y; }
  if (f) f.c.concat(f.l || []).forEach(p => { const x = p.length > 3 ? p[2] : p[1], y = p.length > 3 ? p[3] : p[2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  const asp = full[2] / full[3], minW = us ? 300 : 210;
  let w = Math.max((x1 - x0) * 1.55, minW), h = Math.max((y1 - y0) * 1.7, w / asp);
  if (w / h < asp) w = h * asp; else h = w / asp;
  if (w > full[2] * .8) return full;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - h * .06;   // a little headroom for the landmark
  return [cx - w / 2, cy - h / 2, w, h];
}
function setVB(v){
  mSvg.setAttribute("viewBox", v.map(n => +n.toFixed(2)).join(" "));
  const z = FULLVB()[2] / v[2];
  mSvg.querySelectorAll("circle.hit, circle.t0").forEach(c => { const r0 = +(c.dataset.r || (c.dataset.r = c.getAttribute("r"))); c.setAttribute("r", (r0 / Math.max(1, z * .8)).toFixed(2)); });
}
function zoomTo(v, now){
  if (!mSvg) return;
  cancelAnimationFrame(zAnim);
  const full = FULLVB(), zm = v[2] < full[2] - .5;
  mWrap.classList.toggle("zm", zm); document.getElementById("mpzo").hidden = !zm;
  const old = mSvg.querySelector(".mpfoc"); if (old) old.remove();
  const vb = mSvg.viewBox.baseVal, a = [vb.x, vb.y, vb.width, vb.height];
  if (now || RM || Math.abs(a[2] - v[2]) + Math.abs(a[0] - v[0]) + Math.abs(a[1] - v[1]) < .5){ setVB(v); addFocus(); return; }
  const t0 = performance.now(), D = 700, ac = [a[0] + a[2] / 2, a[1] + a[3] / 2], vc = [v[0] + v[2] / 2, v[1] + v[3] / 2];
  const step = tm => {
    const p = Math.min(1, (tm - t0) / D), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const w = a[2] * Math.pow(v[2] / a[2], e), h = w * a[3] / a[2], cx = ac[0] + (vc[0] - ac[0]) * e, cy = ac[1] + (vc[1] - ac[1]) * e;
    setVB([cx - w / 2, cy - h / 2, w, h]);
    if (p < 1) zAnim = requestAnimationFrame(step); else { setVB(v); addFocus(); }
  };
  zAnim = requestAnimationFrame(step);
}
function addFocus(){
  if (!mSvg) return;
  const old = mSvg.querySelector(".mpfoc"); if (old) old.remove();
  const us = mView === "us", f = mSel && (FOC[us ? "us" : "world"] || {})[mSel]; if (!f || mView === "freight") return;
  const vb = mSvg.viewBox.baseVal, rc = mSvg.getBoundingClientRect(), pu = Math.min(rc.width / vb.width, rc.height / vb.height) || 1, i = L();
  // what is actually on screen (the map is letterboxed), less the faded edge
  const vw = rc.width / pu, vh = rc.height / pu, ins = mWrap.classList.contains("zm") ? .07 : .01;
  const V = [vb.x - (vw - vb.width) / 2 + vw * ins, vb.y - (vh - vb.height) / 2 + vh * ins, vb.x + (vw + vb.width) / 2 - vw * ins, vb.y + (vh + vb.height) / 2 - vh * ins];
  const fs = (rc.width < 600 ? 11.5 : 12.5) / pu, r = 3.4 / pu, T = Math.min(Math.max(rc.width * .046, 42), 60) / pu;
  const NS = "http://www.w3.org/2000/svg", g = document.createElementNS(NS, "g"); g.setAttribute("class", "mpfoc"); g.setAttribute("aria-hidden", "true"); mSvg.appendChild(g);
  const boxes = [], tol = 1 / pu, hit = q => boxes.some(b => q[0] + tol < b[2] && q[2] - tol > b[0] && q[1] + tol < b[3] && q[3] - tol > b[1]);
  // cities first (their dots are reserved, so nothing lands on them), then each landmark stands at its site,
  // stepping aside if it would hide a city, and the labels go wherever is free
  const zo = document.getElementById("mpzo");   // keep clear of the "Full map" button
  if (!zo.hidden){ const zb = zo.getBoundingClientRect(), ux = px => vb.x + (px - rc.left - (rc.width - vb.width * pu) / 2) / pu, uy = py => vb.y + (py - rc.top - (rc.height - vb.height * pu) / 2) / pu;
    boxes.push([ux(zb.left - 6), uy(zb.top - 6), ux(zb.right + 6), uy(zb.bottom + 6)]); }
  let ds = [];
  f.c.forEach(([en, zh, x, y], n) => {
    const rr = n ? r : r * 1.25, dot = [x - rr * 1.6, y - rr * 1.6, x + rr * 1.6, y + rr * 1.6];
    if (x < V[0] || x > V[2] || y < V[1] || y > V[3] || (n && hit(dot))) return;
    boxes.push(dot); ds.push({n, nm: i ? zh : en, en, x, y, rr, dot});
  });
  let lms = "";
  (f.l || []).forEach(([key, x, y]) => { const ic = FOC.icons[key], k = Math.min(T / ic.h, T * 1.1 / ic.w), w = ic.w * k, h = ic.h * k, gap = r * 1.5;
    const top = Math.max(y - h - gap, V[1]), at = dx => { const bx = Math.min(Math.max(x + dx, V[0] + w / 2), V[2] - w / 2); return [bx, [bx - w / 2 + w * .04, top + h * .04, bx + w / 2 - w * .04, top + h - gap]]; };
    let [bx, box] = at(0);
    if (hit(box)) { const alt = [.65, -.65, 1.05, -1.05].map(m => at(m * w)).find(([, q]) => !hit(q)); if (alt) [bx, box] = alt;
      else ds = ds.filter(d => { const bad = d.n && d.dot[0] < box[2] && d.dot[2] > box[0] && d.dot[1] < box[3] && d.dot[3] > box[1]; if (bad) boxes.splice(boxes.indexOf(d.dot), 1); return !bad; }); }
    boxes.push(box);
    lms += `<g class="lmi" transform="translate(${(bx - w / 2).toFixed(2)} ${top.toFixed(2)}) scale(${k.toFixed(4)})">${ic.svg}</g>`; });
  g.innerHTML = lms;
  ds.forEach(d => {
    const {n, x, y, rr, dot} = d, other = boxes.filter(b => b !== dot);
    const tx = document.createElementNS(NS, "text"); tx.setAttribute("class", "fct" + (n ? "" : " big")); tx.style.fontSize = fs.toFixed(2) + "px"; tx.textContent = d.nm; g.appendChild(tx);
    const tw = tx.getComputedTextLength() + fs * 1.1, th = fs * 1.75, gp = rr + fs * .35, dx = tw / 2 + rr * .4, dy = gp * .55 + th / 2;
    const cand = [[x, y + gp + th / 2], [x + gp + tw / 2, y], [x - gp - tw / 2, y], [x, y - gp - th / 2], [x + dx, y + dy], [x - dx, y + dy], [x + dx, y - dy], [x - dx, y - dy]];
    const clash = q => other.some(b => q[0] + tol < b[2] && q[2] - tol > b[0] && q[1] + tol < b[3] && q[3] - tol > b[1]) || (q[0] < dot[2] && q[2] > dot[0] && q[1] < dot[3] && q[3] > dot[1]);
    let pick = null;
    for (const [cx0, cy] of cand){
      const cx = Math.min(Math.max(cx0, V[0] + tw / 2), V[2] - tw / 2), q = [cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2];
      if (q[1] < V[1] || q[3] > V[3] || clash(q)) continue;
      pick = [cx, cy, q]; break;
    }
    if (!pick){ if (n){ tx.remove(); boxes.splice(boxes.indexOf(dot), 1); return; } const cx = Math.min(Math.max(x, V[0] + tw / 2), V[2] - tw / 2), cy = y + gp + th / 2; pick = [cx, cy, [cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2]]; }
    boxes.push(pick[2]);
    tx.setAttribute("x", pick[0].toFixed(2)); tx.setAttribute("y", (pick[1] + fs * .36).toFixed(2)); tx.setAttribute("text-anchor", "middle");
    const pl = document.createElementNS(NS, "rect"), q = pick[2]; pl.setAttribute("class", "fcp");
    [["x", q[0]], ["y", q[1]], ["width", q[2] - q[0]], ["height", q[3] - q[1]], ["rx", (q[3] - q[1]) / 2]].forEach(([a, v]) => pl.setAttribute(a, v.toFixed(2)));
    g.insertBefore(pl, tx);
    if (us){ tx.dataset.city = pl.dataset.city = d.en; tx.dataset.nm = pl.dataset.nm = d.nm; }   // a tap shows the city's count
    const c = document.createElementNS(NS, "circle"); c.setAttribute("class", "fcd" + (n ? "" : " big")); c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", rr.toFixed(3));
    g.appendChild(c);
  });
}
let fRs = 0;
addEventListener("resize", () => { clearTimeout(fRs); fRs = setTimeout(() => { if (mSel && mView !== "freight" && !mWrap.hidden) addFocus(); }, 160); });
function renderMap(){
  if (!mSvg) return;   // the map is on /more.html
  // Freight swaps the market map for the routes our customers' goods travel
  const fr = mView === "freight";
  document.getElementById("mpfl").hidden = !fr; mWrap.hidden = fr; document.getElementById("mpfoot").hidden = fr;
  document.querySelectorAll(".mpstats .mpx").forEach(d => { d.hidden = fr; });
  document.getElementById("mpN1").textContent = fr ? (PROOF.freightVolume ? "3,000+" : "4") : "50";
  document.getElementById("mpS1").textContent = t(fr ? "map.fs" : "map.s1");
  
  if (fr) { document.querySelectorAll("[data-mv]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.mv === mView))); mddClose(false); return; }
  const items = mItems(), desc = mSvg.querySelector("desc").outerHTML;
  mSvg.setAttribute("viewBox", mView === "us" ? "0 0 975 610" : "0 0 960 480");
  mSvg.innerHTML = desc + items.map((it, i) => it.d
      ? `<path d="${it.d}" class="t${it.t}${it.t ? " hit" : ""}${mSel === it.key ? " sel" : ""}" data-i="${i}"></path>`
      : `<circle cx="${it.x}" cy="${it.y}" r="${it.t && it.t < 3 ? 4.5 : 3.2}" class="t${it.t}${it.t ? " hit" : ""}${mSel === it.key ? " sel" : ""}" data-i="${i}"></circle>`).join("");
  mSvg._items = items;
  addPulses(items); zoomTo(zoomBox(mSel), true);
  document.querySelectorAll("[data-mv]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.mv === mView)));
  document.getElementById("mpleg").innerHTML = [1,2,3,4].filter(n => items.some(it => it.t === n)).map(n => `<span><i class="t${n}" style="background:${MCOL[n]}"></i>${t("map.t"+n)}</span>`).join("");
  // PROOF.stats31000 on: the per-day counts (31,000+ over 3,927 days since Jan 1, 2016, about 40% in the US). Off: the agencies listed on this page
  if (PROOF.stats31000) { document.getElementById("mpN3").textContent = t(mView === "us" ? "map.n3" : "map.n3w"); document.getElementById("mpS3").textContent = t(mView === "us" ? "map.s3" : "map.s3w"); }
  else { document.getElementById("mpN3").textContent = agCount() || "73"; document.getElementById("mpS3").textContent = t("pf.ag").replace("{r}", agRegions() || 8); }
  mddLabel(); if (mdd.open) mddRender();
  paintSel();
}
function addPulses(items){
  const NS = "http://www.w3.org/2000/svg", g = document.createElementNS(NS, "g"), probe = document.createElementNS(NS, "path");
  g.setAttribute("class", "mppl"); g.setAttribute("aria-hidden", "true"); mSvg.appendChild(probe);
  const pts = [];
  items.forEach((it, i) => {
    if (it.t !== 1) return;
    if (!it.d){ pts.push([it.x, it.y]); return; }
    let best = null, area = -1;   // biggest landmass, so France sits in France and the US in the lower 48
    it.d.split(/(?=M)/).forEach(sub => { probe.setAttribute("d", sub); const b = probe.getBBox(), a = b.width * b.height; if (a > area){ area = a; best = b; } });
    if (!best) return;
    // keep the pulse on land: if the box centre falls outside the shape (Florida, Chile), step to the nearest point inside it
    probe.setAttribute("d", it.d);
    const cx = best.x + best.width / 2, cy = best.y + best.height / 2, inside = (x, y) => { const p = mSvg.createSVGPoint(); p.x = x; p.y = y; return probe.isPointInFill(p); };
    let pt = inside(cx, cy) ? [cx, cy] : null;
    for (let r = 1; !pt && r <= 12; r++) for (let a = 0; a < 16 && !pt; a++) { const x = cx + Math.cos(a * Math.PI / 8) * best.width * r / 24, y = cy + Math.sin(a * Math.PI / 8) * best.height * r / 24; if (inside(x, y)) pt = [x, y]; }
    pts.push(pt || [cx, cy]);
  });
  probe.remove();
  const sc = mView === "us" ? 1.15 : 1;
  g.innerHTML = pts.map(([x, y], k) => `<circle class="rg" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3.4 * sc).toFixed(1)}" style="--d:${((k * 0.53) % 3.2).toFixed(2)}s"></circle><circle class="dt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2.1 * sc).toFixed(1)}"></circle>`).join("");
  mSvg.appendChild(g);
}
// a covered market lights up every couple of seconds, like a new customer coming in
let mVis = false;
new IntersectionObserver(es => es.forEach(e => { mVis = e.isIntersecting; }), {threshold: .25}).observe(mSvg);
if (!RM) setInterval(() => {
  if (!mVis || document.hidden) return;
  const hits = mSvg.querySelectorAll("path.hit"); if (!hits.length) return;
  const el = hits[Math.floor(Math.random() * hits.length)];
  el.classList.remove("ping"); void el.getBoundingClientRect(); el.classList.add("ping");
  setTimeout(() => el.classList.remove("ping"), 1700);
}, 900);
/* Oct 18: tapping a state shows how many of its permits and filings are in Placetta's form library: the state's own
   forms and the city and county forms of its metros, counted from src/forms (registry.ts, local-us.ts) on 2026-10-18.
   Federal forms (15) apply everywhere. Recount when the library grows. [state forms, city and county forms] */
const MAP_FED = 15;
const MAP_FORMS = {"California": [8, 34], "Texas": [8, 26], "New York": [5, 5], "Florida": [4, 7], "Virginia": [3, 7], "Minnesota": [3, 2],
  "Washington": [2, 3], "Ohio": [2, 3], "Nevada": [2, 5], "Massachusetts": [2, 4], "Illinois": [2, 3], "Arizona": [2, 3],
  "Pennsylvania": [1, 5], "Oregon": [1, 3], "New Jersey": [1, 4], "Georgia": [1, 3], "Colorado": [1, 4], "District of Columbia": [0, 6]};
// the city labels shown when a state is open: city and county forms in the library for that metro (same count, same date)
const MAP_CITY = {"Los Angeles": 6, "San Francisco": 7, "San Diego": 4, "Houston": 5, "San Antonio": 2, "Dallas": 6, "New York": 5, "Miami": 3, "Orlando": 2,
  "Arlington": 3, "Minneapolis": 2, "Seattle": 3, "Columbus": 3, "Las Vegas": 5, "Boston": 4, "Chicago": 3, "Phoenix": 3, "Philadelphia": 5, "Portland": 3,
  "Atlanta": 3, "Denver": 4, "Washington": 6};
function cityCount(en, nm){ const n = MAP_CITY[en], st = (mSvg._items || []).find(x => x.key === mSel), f = st && MAP_FORMS[st.key];
  if (!n) return t("map.ccnt0").replace("{m}", nm);
  return t("map.ccnt").replace("{m}", nm).replace("{n}", `<b>${n}</b>`).replace("{s}", f ? f[0] : 0).replace("{f}", MAP_FED); }
function mapCount(it){ if (!it || mView !== "us") return "";
  const f = MAP_FORMS[it.key], m = mName(it);
  if (!f) return t("map.cnt0").replace("{m}", m).replace("{f}", MAP_FED);
  return t("map.cnt").replace("{m}", m).replace("{n}", `<b>${f[0] + f[1]}</b>`).replace("{s}", f[0]).replace("{l}", f[1]).replace("{f}", MAP_FED); }
function paintSel(){
  if (!mSvg) return;
  const items = mSvg._items || [], it = items.find(x => x.key === mSel), go = document.getElementById("mpgo"), info = document.getElementById("mpinfo");
  const cnt = document.getElementById("mpcnt"), c = mapCount(it); if (cnt){ cnt.innerHTML = c; cnt.hidden = !c; }
  if (!it){ go.hidden = true; info.hidden = false; info.textContent = t("map.prompt"); return; }
  info.hidden = true; go.hidden = false; go.textContent = t("map.go").replace("{m}", mName(it));
}
function selectMarket(key){
  mSel = key;
  mSvg.querySelectorAll(".sel").forEach(e => e.classList.remove("sel"));
  const i = (mSvg._items || []).findIndex(x => x.key === key);
  if (i >= 0){ const el = mSvg.querySelector(`[data-i="${i}"]`); if (el){ el.classList.add("sel"); el.parentNode.appendChild(el); } }
  const pl = mSvg.querySelector(".mppl"); if (pl) mSvg.appendChild(pl);
  mddLabel(); paintSel(); zoomTo(zoomBox(key));
  if (key) track("map_select", {view: mView, market: key});
}
document.getElementById("mpzo")?.addEventListener("click", () => { selectMarket(null); track("map_zoom_out", {view: mView}); });
mSvg?.addEventListener("click", e => { const cy = e.target.closest("[data-city]");
  if (cy){ const cnt = document.getElementById("mpcnt"); cnt.innerHTML = cityCount(cy.dataset.city, cy.dataset.nm); cnt.hidden = false; track("map_city", {city: cy.dataset.city}); return; }
  const el = e.target.closest(".hit"); if (!el) return; selectMarket(mSvg._items[+el.dataset.i].key); });
mSvg?.addEventListener("pointermove", e => {
  const el = e.target.closest(".hit");
  if (!el || e.pointerType === "touch"){ mTip.hidden = true; return; }
  const it = mSvg._items[+el.dataset.i], r = mWrap.getBoundingClientRect();
  const fc = mView === "us" && MAP_FORMS[it.key]; mTip.innerHTML = `<b>${esc(mName(it))}</b><span>${t("map.t" + it.t)}</span>${fc ? `<span>${t("map.tipn").replace("{n}", fc[0] + fc[1])}</span>` : ""}`;
  mTip.style.left = (e.clientX - r.left) + "px"; mTip.style.top = (e.clientY - r.top) + "px"; mTip.hidden = false;
});
mSvg?.addEventListener("pointerleave", () => { mTip.hidden = true; });
// market and state picker: searchable, grouped by coverage tier, keyboard friendly
const DDCHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
function mddOpts(){
  const q = mdd.q.value.trim().toLowerCase(), coll = L() ? "zh-Hans-CN-u-co-pinyin" : "en";
  return (mSvg._items || []).filter(it => it.t && (!q || it.en.toLowerCase().includes(q) || it.zh.includes(q)))
    .sort((a, b) => a.t - b.t || mName(a).localeCompare(mName(b), coll));
}
function mddLabel(){
  if (!mSvg) return;
  const it = (mSvg._items || []).find(x => x.key === mSel), v = document.getElementById("mpddv"), sw = document.getElementById("mpddsw");
  v.textContent = it ? mName(it) : t(mView === "us" ? "map.anyus" : "map.any"); v.classList.toggle("ph", !it);
  sw.hidden = !it; if (it) sw.style.background = MCOL[it.t];
  document.getElementById("mppickL").textContent = t(mView === "us" ? "map.anyus" : "map.any");
}
function mddRender(){
  if (!mSvg) return;
  const opts = mdd.opts = mddOpts(); let html = "", last = 0;
  if (mdd.act >= opts.length) mdd.act = opts.length - 1;
  opts.forEach((it, k) => {
    if (it.t !== last){ last = it.t; html += `<li class="gh" role="presentation"><span>${t("map.t" + it.t)}</span><span>${opts.filter(o => o.t === it.t).length}</span></li>`; }
    const on = mSel === it.key;
    html += `<li class="op${k === mdd.act ? " act" : ""}" role="option" id="mpo${k}" data-k="${k}" aria-selected="${on}"><i style="background:${MCOL[it.t]}"></i><span>${esc(mName(it))}</span>${on ? DDCHECK : ""}</li>`;
  });
  mdd.list.innerHTML = html || `<li class="none">${t("map.none")}</li>`;
  if (mdd.act >= 0) mdd.q.setAttribute("aria-activedescendant", "mpo" + mdd.act); else mdd.q.removeAttribute("aria-activedescendant");
}
function mddMove(k){
  if (!mdd.opts.length) return;
  mdd.act = Math.max(0, Math.min(mdd.opts.length - 1, k));
  mdd.list.querySelectorAll(".op").forEach(li => li.classList.toggle("act", +li.dataset.k === mdd.act));
  const li = document.getElementById("mpo" + mdd.act); if (li){ li.scrollIntoView({block: "nearest"}); mdd.q.setAttribute("aria-activedescendant", li.id); }
}
function mddOpen(){
  mdd.open = true; mdd.pop.hidden = false; mdd.btn.setAttribute("aria-expanded", "true");
  mdd.q.value = ""; mdd.q.placeholder = t(mView === "us" ? "map.qus" : "map.q");
  const r = mdd.btn.getBoundingClientRect(); mdd.pop.classList.toggle("down", r.top < 400 && innerHeight - r.bottom > r.top);
  mdd.opts = mddOpts(); mdd.act = Math.max(0, mdd.opts.findIndex(o => o.key === mSel)); mddRender(); mddMove(mdd.act);
  mdd.q.focus({preventScroll: true}); track("map_picker_open", {view: mView});
}
function mddClose(focus){ if (!mdd.open) return; mdd.open = false; mdd.pop.hidden = true; mdd.btn.setAttribute("aria-expanded", "false"); if (focus) mdd.btn.focus(); }
function mddPick(k){ const it = mdd.opts[k]; if (!it) return; selectMarket(it.key); mddClose(true); }
mdd.btn?.addEventListener("click", () => mdd.open ? mddClose(false) : mddOpen());
mdd.btn?.addEventListener("keydown", e => { if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); mddOpen(); } });
mdd.q?.addEventListener("input", () => { mdd.act = 0; mddRender(); mdd.list.scrollTop = 0; });
mdd.q?.addEventListener("keydown", e => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); mddMove(mdd.act + (e.key === "ArrowDown" ? 1 : -1)); }
  else if (e.key === "Home" || e.key === "End"){ e.preventDefault(); mddMove(e.key === "Home" ? 0 : mdd.opts.length - 1); }
  else if (e.key === "Enter"){ e.preventDefault(); mddPick(mdd.act); }
  else if (e.key === "Escape"){ e.preventDefault(); mddClose(true); }
  else if (e.key === "Tab"){ mddClose(false); }
});
mdd.list?.addEventListener("click", e => { const li = e.target.closest(".op"); if (li) mddPick(+li.dataset.k); });
document.addEventListener("pointerdown", e => { if (mdd.open && !e.target.closest("#mpdd")) mddClose(false); });
document.getElementById("mpgo")?.addEventListener("click", () => { const it = (mSvg._items || []).find(x => x.key === mSel); if (it) openForm("map", mName(it)); });
document.querySelectorAll("[data-mv]").forEach(b => b.addEventListener("click", () => { if (mView === b.dataset.mv) return; mView = b.dataset.mv; mSel = null; mddClose(false); renderMap(); track("map_view", {view: mView}); }));

/* ============ live policy + industry monitor ============ */
// Items are real, dated and sourced. Refresh MON / MON_DL and MON_UPDATED to keep the monitor current.
const MON_UPDATED = "2026-10-02";
const MON = [{"d": "2026-10-08", "r": ["United States", "美國"], "c": "reg", "lv": "med", "mk": "us", "h": ["FDA's new 2026 Food Code asks every restaurant for a written food safety plan and a written employee illness policy", "FDA發佈2026版《食品法典》，要求每家餐廳制定書面食品安全管理體系和書面員工疾病政策"], "m": ["Inspectors can ask to see both once your state or county adopts the code. The food safety plan has to be in place within four years of adoption, and each jurisdiction adopts on its own timeline.", "州或縣採納新法典後，檢查員可要求查看這兩份文件。食品安全管理體系須在採納後四年內落實，各地採納時間不同。"], "act": ["Write an employee illness policy for every US store now, and start the food safety plan before your county adopts the code.", "現在就為每家美國門店制定員工疾病政策，並在所在縣採納新法典前著手編寫食品安全管理體系。"], "per": [["Health permits", "衛生許可"], ["Health inspections", "衛生檢查"]], "s": ["Morrison Foerster", "Morrison Foerster"], "u": "https://www.mofo.com/resources/insights/261008-fda-releases-2026-food-code", "t": ["FDA 2026 Food Code", "FDA 2026版食品法典"], "imp": ["risk", ["Two written documents inspectors can ask to see", "檢查員可要求查看的兩份書面文件"]]}, {"d": "2026-09-29", "r": ["European Union", "歐盟"], "c": "lab", "lv": "med", "h": ["Greece becomes the fifth EU country to adopt the Pay Transparency Directive", "希臘成為第五個落實《薪酬透明指令》的歐盟成員國"], "m": ["From Nov 1, 2026, employers in Greece must share pay ranges before interviews. France, Spain and Germany have not yet published final laws, so hiring rules for EU openings are still moving.", "自2026年11月1日起，希臘僱主須在面試前告知薪酬範圍。法國、西班牙和德國尚未出臺最終法律，歐盟開店的招聘規則仍在變化。"], "s": ["Lewis Silkin", "Lewis Silkin"], "u": "https://www.lewissilkin.com/insights/2026/09/29/greece-transposes-the-eu-pay-transparency-directive-what-employers-need-to-know", "mk": "eu", "act": ["Publish pay ranges in Greek job ads and write down your pay structure before you hire for a Greek store.", "為希臘門店招聘前，在招聘廣告中公佈薪酬範圍，並形成書面薪酬體系。"], "per": [["Hiring", "招聘"], ["Employment registration", "用工登記"]], "t": ["Greece pay transparency law", "希臘薪酬透明新規"], "imp": ["time", ["Pay ranges must be shared before interviews from Nov 1, 2026", "2026年11月1日起須在面試前告知薪酬範圍"]]}, {"d": "2026-09-28", "r": ["United States and China", "中美"], "c": "pol", "lv": "high", "h": ["US and China cut tariffs on $60 billion of goods and extend their trade truce to Jan 10, 2027", "中美就600億美元商品下調關稅，並將貿易休戰延長至2027年1月10日"], "m": ["US duties fall on Chinese small kitchen appliances and tableware, which lowers fit-out costs for new stores. Watch the truce expiry before placing large equipment orders.", "美國下調中國產小家電和餐具關稅，新店裝修成本隨之降低。下大額設備訂單前，請關注休戰到期時間。"], "s": ["Insurance Journal", "Insurance Journal"], "u": "https://www.insurancejournal.com/news/national/2026/09/28/887019.htm", "mk": "uscn", "act": ["Place equipment and tableware orders from China before Jan 10, 2027, or budget for duties snapping back.", "在2027年1月10日前下單採購中國產設備和餐具，或在預算中預留關稅回升的空間。"], "per": [["Import entries", "進口報關"], ["Fit-out budget", "裝修預算"]], "t": ["US-China tariff cut and truce", "中美下調關稅並延長休戰"], "imp": ["cost", ["Lower US duties on Chinese small kitchen appliances and tableware until Jan 10, 2027", "2027年1月10日前，中國產小家電和餐具的美國關稅降低"]]}, {"d": "2026-09-15", "r": ["California, US", "美國加州"], "c": "lab", "lv": "med", "h": ["California minimum wage rises to $17.40 an hour on Jan 1, 2027", "加州最低工資將於2027年1月1日上調至每小時17.40美元"], "m": ["Most fast food restaurants stay at $20 an hour under the state's fast food law, so check which rate applies before you budget staffing for a California store.", "根據加州快餐法，大多數快餐店仍執行每小時20美元。為加州門店做人力預算前，請先確認適用哪一標準。"], "s": ["Ogletree", "Ogletree"], "u": "https://ogletree.com/insights-resources/blog-posts/californias-minimum-wage-rate-set-to-rise-to-17-40-in-2027/", "mk": "ca", "act": ["Re-run labor budgets for California stores at $17.40 an hour, or $20 if the fast food law covers you.", "按每小時17.40美元重新測算加州門店人力預算；如適用快餐法，則按20美元測算。"], "per": [["Payroll registration", "工資登記"], ["Labor law postings", "勞動法公示"]], "t": ["California minimum wage to $17.40", "加州最低工資升至17.40美元"], "imp": ["cost", ["$17.40 an hour from Jan 1, 2027, or $20 for most fast food", "2027年1月1日起每小時17.40美元，多數快餐店為20美元"]]}, {"d": "2026-08-26", "r": ["Malaysia", "馬來西亞"], "c": "reg", "lv": "med", "h": ["Malaysia will require imported food to follow recognized food safety programs from Mar 1, 2027", "馬來西亞將自2027年3月1日起要求進口食品符合認可的食品安全保障體系"], "m": ["Ingredients shipped from your home country will need supplier certificates by then, or customs clearance for your stores can stall.", "屆時從總部所在國運來的原料須備齊供應商認證，否則門店清關可能受阻。"], "s": ["Flavorist", "Flavorist"], "u": "https://www.flavorist.com/asia-food-flavor-regulatory-update-key-legal-and-regulatory-developments-august-1-september-15-2026/", "mk": "my", "act": ["Ask ingredient suppliers for recognized food safety certificates now. Checks at the border start Mar 1, 2027.", "現在就向原料供應商索取認可的食品安全證書。邊境核查自2027年3月1日開始。"], "per": [["Food import permits", "食品進口許可"], ["Customs clearance", "清關"]], "t": ["Malaysia imported food rules", "馬來西亞進口食品新規"], "imp": ["time", ["Supplier certificates needed at the border from Mar 1, 2027", "2027年3月1日起入境須提供供應商認證"]]}, {"d": "2026-08-12", "r": ["European Union", "歐盟"], "c": "reg", "lv": "high", "h": ["New EU packaging rules now apply, banning PFAS above strict limits in food-contact packaging", "歐盟新包裝法規正式實施，含超標全氟和多氟烷基物質的食品接觸包裝禁止上市"], "m": ["Takeaway containers, wrappers and cups for European stores must come from compliant suppliers. Reuse targets and limits on some single-use packaging follow in 2030.", "歐洲門店使用的外賣餐盒、包裝紙和杯子須來自合規供應商。重複使用目標和部分一次性包裝限制將於2030年實施。"], "s": ["European Commission", "歐盟委員會"], "u": "https://environment.ec.europa.eu/news/new-eu-rules-packaging-enter-application-2026-08-11_en", "mk": "eu", "act": ["Get written PFAS compliance from every packaging supplier before you order for European stores.", "為歐洲門店下單前，向每家包裝供應商取得書面的全氟和多氟烷基物質合規證明。"], "per": [["Food contact materials", "食品接觸材料"], ["Product compliance", "產品合規"]], "t": ["EU packaging rules now apply", "歐盟包裝新規正式實施"]}, {"d": "2026-08-07", "r": ["South Korea", "韓國"], "c": "reg", "lv": "med", "h": ["South Korea proposes four new mandatory allergens: sesame, perilla, almond and cashew", "韓國擬新增四種強制標註過敏原：芝麻、紫蘇、杏仁和腰果"], "m": ["Menus, packaging and recipes for Korean stores may need relabeling. GMO labeling for sugars and oils has also been moved up to Dec 31, 2026.", "在韓門店的菜單、包裝和配方可能需要重新標註。糖類和油類的轉基因標識要求也已提前至2026年12月31日。"], "s": ["Flavorist", "Flavorist"], "u": "https://www.flavorist.com/asia-food-flavor-regulatory-update-key-legal-and-regulatory-developments-august-1-september-15-2026/", "mk": "kr", "act": ["Audit menus and labels for sesame, perilla, almond and cashew before the rule is finalized.", "在新規定稿前，排查菜單和標籤中的芝麻、紫蘇、杏仁和腰果。"], "per": [["Food labeling", "食品標籤"], ["Menu disclosures", "菜單標註"]], "t": ["Korea adds four allergens", "韓國擬新增四種過敏原"], "imp": ["risk", ["Four more allergens to flag on menus and labels", "菜單和標籤須新增標註四種過敏原"]]}, {"d": "2026-04", "r": ["Mexico and Brazil", "墨西哥和巴西"], "c": "ind", "lv": "low", "h": ["Mixue opens its first stores in Mexico and Brazil", "蜜雪冰城在墨西哥和巴西開出首店"], "m": ["Chinese tea and dessert chains are moving into Latin America. Each country has its own business permits and health registrations, separate from any US approvals.", "中國茶飲和甜品品牌正在進入拉美。每個國家都有各自的營業許可和衛生登記，與美國的審批相互獨立。"], "s": ["Malaysia Sun", "Malaysia Sun"], "u": "https://www.malaysiasun.com/news/279001692/chinese-food-beverage-brands-expand-footprint-in-latin-america", "mk": "latam", "act": ["Start health registrations in Mexico and Brazil early. They run on their own clocks, separate from US approvals.", "儘早啟動墨西哥和巴西的衛生登記，它們的流程獨立於美國審批。"], "per": [["Business permits", "營業許可"], ["Health registration", "衛生登記"]], "t": ["Mixue opens in Mexico and Brazil", "蜜雪冰城進入墨西哥和巴西"]}, {"d": "2026-02-25", "r": ["United States", "美國"], "c": "ind", "lv": "low", "h": ["Franchising forecast to add more than 12,000 new US units in 2026", "預計2026年美國新增加盟門店超過12,000家"], "m": ["Texas, Florida, Georgia, Arizona and North Carolina lead the forecast, the states where new franchise openings will be most concentrated.", "得州、佛羅里達、佐治亞、亞利桑那和北卡羅來納位居增長預測前列，新開加盟店將最為集中。"], "s": ["Franchising.com", "Franchising.com"], "u": "https://www.franchising.com/articles/20260225_ifa_forecasts_12000_new_franchised_units_in_2026.html", "mk": "us", "act": ["Book permit expediters early in Texas, Florida and Georgia, where new openings are most concentrated.", "在新店最集中的得州、佛羅里達和佐治亞，儘早預約許可代辦。"], "per": [["Building permits", "建築許可"], ["Health permits", "衛生許可"]], "t": ["12,000 new US franchise units", "美國新增逾1.2萬家加盟店"]}, {"d": "2026-01-26", "r": ["Vietnam", "越南"], "c": "reg", "lv": "med", "h": ["Vietnam's new food safety decree replaces self-declaration with authority review", "越南新食品安全法令以主管部門審核取代自我聲明"], "m": ["Product declarations now take about 15 working days, and imported ingredients face risk-based inspections. Build both into your opening timeline.", "產品聲明現需約15個工作日審核，進口原料還須接受基於風險的檢查。請將兩者納入開業時間表。"], "s": ["InCorp Vietnam", "InCorp Vietnam"], "u": "https://vietnam.incorp.asia/vietnam-new-food-safety-regulation/", "mk": "vn", "act": ["Add about 15 working days for product declarations to every Vietnam opening plan.", "在每個越南開店計劃中，為產品聲明預留約15個工作日。"], "per": [["Product declarations", "產品聲明"], ["Import inspection", "進口檢驗"]], "t": ["Vietnam food safety decree", "越南食品安全新法令"], "imp": ["time", ["About 15 working days per product declaration", "每項產品聲明約需15個工作日"]]}, {"d": "2026-01-01", "r": ["Mexico", "墨西哥"], "c": "pol", "lv": "med", "h": ["Mexico raises tariffs to as much as 50% on imports from countries without trade deals, including China", "墨西哥對包括中國在內的無自貿協定國家進口商品加徵最高50%的關稅"], "m": ["1,463 product categories are affected, including furniture, plastics, glass and aluminum, so sourcing store fixtures from Asia for Mexican locations now costs more.", "涉及1,463類商品，包括傢俱、塑料、玻璃和鋁製品，為墨西哥門店從亞洲採購店內設施的成本隨之上升。"], "s": ["Mexico News Daily", "Mexico News Daily"], "u": "https://mexiconewsdaily.com/news/mexico-tariffs-go-into-effect-china/", "mk": "latam", "act": ["Source fixtures for Mexican stores from trade-deal countries, or budget for the higher duty.", "墨西哥門店的店內設施儘量從有自貿協定的國家採購，或在預算中計入更高關稅。"], "per": [["Import entries", "進口報關"], ["Fit-out budget", "裝修預算"]], "t": ["Mexico tariffs up to 50%", "墨西哥關稅最高達50%"], "imp": ["cost", ["Duties up to 50% across 1,463 product categories", "1,463類商品關稅最高50%"]]}, {"d": "2025-12-01", "r": ["Texas and Florida, US", "美國得州和佛州"], "c": "pol", "lv": "high", "h": ["Texas and Florida limits on property interests for some foreign buyers stay in force while court challenges continue", "得州和佛州對部分外國買家房產權益的限制在訴訟期間繼續有效"], "m": ["The Texas law also covers leases of one year or more. If your company has ties to a designated country, check the rules before you sign a store lease.", "得州的法律同樣適用於一年及以上的租約。如您的公司與被列名國家有關聯，簽訂門店租約前請先核查相關規定。"], "s": ["Vinson & Elkins", "Vinson & Elkins"], "u": "https://www.velaw.com/insights/state-level-foreign-land-ownership-bans-survive-for-now-as-circuit-courts-focus-on-procedural-issues/", "mk": "txfl", "act": ["Screen your ownership for ties to designated countries before signing a Texas lease of one year or more.", "在得州簽訂一年及以上租約前，核查公司股權是否與被列名國家有關聯。"], "per": [["Lease review", "租約審查"], ["Entity registration", "主體登記"]], "t": ["Texas and Florida lease limits", "得州佛州外資租約限制"], "imp": ["risk", ["Applies to store leases of one year or more", "適用於一年及以上的門店租約"]]}, {"d": "2025-11-20", "r": ["Indonesia", "印度尼西亞"], "c": "reg", "lv": "high", "mk": "id", "h": ["Indonesia's halal certification becomes mandatory for most food and beverage, including imports, on Oct 17, 2026", "印度尼西亞將於2026年10月17日起對多數食品飲料（含進口）強制實行清真認證"], "m": ["Products sold in Indonesian stores need certification from a body recognized by the national halal agency, or a clear non-halal label.", "在印尼門店銷售的產品須取得國家清真認證機構認可的認證，或明確標註非清真。"], "act": ["Get every imported product and ingredient certified, or labeled non-halal.", "讓每一項進口產品和原料取得清真認證，或標註為非清真。"], "per": [["Product registration", "產品註冊"], ["Labeling", "標籤"]], "s": ["Asia Pacific Food Industry", "Asia Pacific Food Industry"], "u": "https://www.apfoodonline.com/industry/indonesias-halal-countdown-what-fb-exporters-must-do-before-17-october-2026/", "t": ["Indonesia halal deadline", "印尼清真認證截止"], "imp": ["risk", ["Products with no halal certificate and no non-halal label come off Indonesian shelves", "既無清真認證也未標註非清真的產品將下架"]]}];
const MON_DL = [{"d": "2026-10-17", "r": ["Indonesia", "印度尼西亞"], "t": ["Halal certification required for most food and beverage, including imports", "多數食品飲料（含進口）須取得清真認證"], "u": "https://www.apfoodonline.com/industry/indonesias-halal-countdown-what-fb-exporters-must-do-before-17-october-2026/", "mk": "id", "s": ["Halal certification required", "清真認證強制實施"]}, {"d": "2026-11-01", "r": ["Greece", "希臘"], "t": ["Pay transparency obligations start", "薪酬透明義務開始執行"], "u": "https://www.lewissilkin.com/insights/2026/09/29/greece-transposes-the-eu-pay-transparency-directive-what-employers-need-to-know", "mk": "eu", "s": ["Pay transparency starts", "薪酬透明義務生效"]}, {"d": "2026-12-31", "r": ["South Korea", "韓國"], "t": ["GMO labeling for sugars and oils", "糖類和油類轉基因標識"], "u": "https://www.flavorist.com/asia-food-flavor-regulatory-update-key-legal-and-regulatory-developments-august-1-september-15-2026/", "mk": "kr", "s": ["GMO labels for sugars and oils", "糖類和油類轉基因標識"]}, {"d": "2027-01-01", "r": ["California, US", "美國加州"], "t": ["Minimum wage rises to $17.40 an hour", "最低工資上調至每小時17.40美元"], "u": "https://ogletree.com/insights-resources/blog-posts/californias-minimum-wage-rate-set-to-rise-to-17-40-in-2027/", "mk": "ca", "s": ["Minimum wage rises to $17.40", "最低工資升至17.40美元"]}, {"d": "2027-01-10", "r": ["United States and China", "中美"], "t": ["Trade truce expires unless extended", "貿易休戰到期（如未延長）"], "u": "https://www.insurancejournal.com/news/national/2026/09/28/887019.htm", "mk": "uscn", "s": ["Trade truce expires", "貿易休戰到期"]}, {"d": "2027-03-01", "r": ["Malaysia", "馬來西亞"], "t": ["Imported food safety assurance rule takes effect", "進口食品安全保障新規生效"], "u": "https://www.flavorist.com/asia-food-flavor-regulatory-update-key-legal-and-regulatory-developments-august-1-september-15-2026/", "mk": "my", "s": ["Imported food rule takes effect", "進口食品新規生效"]}];
const MON_WL = [{"k": "uscn", "c": "US-China", "n": ["US-China trade", "中美貿易"], "z": "中美"}, {"k": "ca", "c": "California", "n": ["California", "美國加州"], "z": "加州"}, {"k": "txfl", "c": "Texas, Florida", "n": ["Texas and Florida", "得州和佛州"], "z": "得州佛州"}, {"k": "us", "c": "United States", "n": ["United States", "美國"], "z": "美國"}, {"k": "eu", "c": "EU", "n": ["European Union", "歐盟"], "z": "歐盟"}, {"k": "latam", "c": "Mexico, Brazil", "n": ["Mexico and Brazil", "墨西哥和巴西"], "z": "拉美"}, {"k": "id", "c": "Indonesia", "n": ["Indonesia", "印度尼西亞"], "z": "印尼"}, {"k": "my", "c": "Malaysia", "n": ["Malaysia", "馬來西亞"], "z": "馬來"}, {"k": "vn", "c": "Vietnam", "n": ["Vietnam", "越南"], "z": "越南"}, {"k": "kr", "c": "South Korea", "n": ["South Korea", "韓國"], "z": "韓國"}];
let monSel = -1, monMk = null;
const MON_MO = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function monDate(iso){ const [y,m,d] = iso.split("-").map(Number); if (L()) return d ? `${y}年${m}月${d}日` : `${y}年${m}月`; return d ? `${MON_MO[m-1]} ${d}, ${y}` : `${MON_MO[m-1]} ${y}`; }
const monDays = iso => { const now = new Date(); now.setHours(0,0,0,0); return Math.round((new Date(iso + "T00:00:00") - now) / 86400000); };
const monWl = k => MON_WL.find(w => w.k === k);
const monCode = k => { const w = monWl(k); return w ? (L() ? w.z : w.c) : k; };
const monPill = lv => ({high: "p-b", med: "p-m", low: "p-q"})[lv];
const monCls = n => n <= 30 ? "soon" : n <= 120 ? "mid" : "";
const monNext = mk => MON_DL.map(x => monDays(x.d)).filter((n, k) => n >= 0 && MON_DL[k].mk === mk).sort((a, b) => a - b)[0];
const monDays_ = n => n === 0 ? t("mon.today") : t(n === 1 ? "mon.d1" : "mon.dn").replace("{n}", n);
// open on the change that needs action soonest: the high-impact item behind the nearest deadline
function monFeatured(){
  const up = MON_DL.map(x => ({x, n: monDays(x.d)})).filter(o => o.n >= 0).sort((a, b) => a.n - b.n);
  for (const o of up){ const k = MON.findIndex(m => m.mk === o.x.mk && m.lv === "high"); if (k >= 0) return k; }
  return 0;
}
const TICK_IC = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const NEXT_IC = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
let monAll = false;
/* Oct 18: each alert names the store it hits and what's at stake. SAMPLE data, shown with a "Sample" tag: the stores are
   the page's own examples (Qinghuan in San José, the franchisees in Irvine and Houston) or sample stores, and the dollar
   figures are illustrations built from the page's own numbers ($15,000 a month rent, 12 staff), not quotes or results.
   Keyed by each change's English short title in MON. */
const MON_STORE = {
 "FDA 2026 Food Code": [["Qinghuan Tea House, San José, CA", "清歡茶舍，加州聖何塞"], "$1,500", ["a failed inspection: re-inspection fee and a day closed", "檢查不合格：複檢費加停業一天"]],
 "Greece pay transparency law": [["Sample store, Athens", "示例門店，雅典"], "$6,000", ["back pay review for 9 staff", "9 名員工的薪酬追溯核查"]],
 "US-China tariff cut and truce": [["Qinghuan Tea House, San José, CA", "清歡茶舍，加州聖何塞"], "$3,200", ["lower duty on a $32,000 container of tableware that lands before Jan 10", "1 月 10 日前到港的一櫃 32,000 美元餐具，關稅更低"], "save"],
 "California minimum wage to $17.40": [["Franchisee, Irvine CA", "加盟商，加州爾灣"], "$12,480 a year", ["12 staff, 50 cents more an hour, 2,080 hours each", "12 名員工，每小時多 0.5 美元，每人 2,080 小時"]],
 "Malaysia imported food rules": [["Sample store, Kuala Lumpur", "示例門店，吉隆坡"], "$9,000", ["one container held at the border without supplier certificates", "缺少供應商證書，一櫃貨物在口岸被扣"]],
 "EU packaging rules now apply": [["Sample store, Paris", "示例門店，巴黎"], "$4,800", ["takeaway cups, wrappers and containers to replace", "需要更換的外帶杯、包裝紙和餐盒"]],
 "Korea adds four allergens": [["Sample store, Seoul", "示例門店，首爾"], "$2,500", ["menu boards and labels to reprint", "需要重印的菜單和標籤"]],
 "Mixue opens in Mexico and Brazil": [["Planned store, Mexico City", "籌備中的門店，墨西哥城"], "$15,000 a month", ["rent while its permits are pending", "許可未下來期間的房租"]],
 "12,000 new US franchise units": [["Franchisee, Houston TX", "加盟商，得州休斯頓"], "$15,000 a month", ["rent on each new unit that opens late", "每家新店延遲開業期間的房租"]],
 "Vietnam food safety decree": [["Sample store, Ho Chi Minh City", "示例門店，胡志明市"], "$7,500", ["3 products off the shelf for about 15 working days each", "3 款產品各下架約 15 個工作日"]],
 "Mexico tariffs up to 50%": [["Planned store, Mexico City", "籌備中的門店，墨西哥城"], "$16,000", ["up to 50% duty on a $32,000 container from China", "從中國運來的 32,000 美元貨櫃，最高 50% 關稅"]],
 "Texas and Florida lease limits": [["Franchisee, Houston TX", "加盟商，得州休斯頓"], "$15,000 a month", ["rent on a lease that may not hold", "可能無效的租約所付的房租"]],
 "Indonesia halal deadline": [["Sample store, Jakarta", "示例門店，雅加達"], "$11,000", ["unlabeled stock pulled from shelves", "未貼標的庫存被下架"]]
};
const monSt = x => MON_STORE[x.t[0]];
function monStore(x, i){ const v = monSt(x); if (!v) return "";
  return `<div class="mnst"><div><small>${t("mon.st")}</small><b>${v[0][i]}</b></div><div><small>${t(v[3] ? "mon.save" : "mon.usd")}</small><b class="mnusd${v[3] ? " up" : ""}">${v[1].replace(" a month", i ? "/月" : " a month").replace(" a year", i ? "/年" : " a year")}</b><span>${v[2][i]}</span></div><em class="mnsm">${t("mon.smp")}</em></div>`; }
function renderMon(center){
  if (!document.getElementById("mnCnt")) return;   // the monitor tab is on the home page
  const i = L();
  if (monSel < 0 || monSel >= MON.length){ monSel = monFeatured(); center = true; }
  const keep = x => !monMk || x.mk === monMk;
  if (!keep(MON[monSel])){ const r = {high: 0, med: 1, low: 2}; monSel = MON.map((x, k) => k).filter(k => keep(MON[k])).sort((a, b) => r[MON[a].lv] - r[MON[b].lv] || (MON[a].d < MON[b].d ? 1 : -1))[0]; center = true; }
  document.getElementById("mnLsH").textContent = monMk ? monWl(monMk).n[i] : t("mon.allm");
  document.getElementById("mnCnt").textContent = t("mon.cnt2").replace("{n}", MON.filter(keep).length);
  const items = MON.filter(keep);
  document.getElementById("mnKpi").innerHTML = `<div><strong>${items.length}</strong><span>${t("mon.k1")}</span></div><div><strong class="hi">${items.filter(x => x.lv === "high").length}</strong><span>${t("mon.k2")}</span></div>` +
    `<p class="mnlive"><i aria-hidden="true"></i>${t("mon.live")}</p>`;
  const list = document.getElementById("mnList");
  if (!list.dataset.mb) { list.dataset.mb = 1; list.addEventListener("click", e => { if (!e.target.closest("#mnMore")) return; e.stopPropagation(); monAll = !monAll; renderMon(false); }, true); }
  const rank = {high: 0, med: 1, low: 2};
  const fresh = x => x.d.length === 10 && monDays(x.d) >= -7;
  const order = MON.map((x, k) => k).filter(k => keep(MON[k])).sort((a, b) => (fresh(MON[b]) - fresh(MON[a])) || rank[MON[a].lv] - rank[MON[b].lv] || (MON[a].d < MON[b].d ? 1 : -1));
  const MNTOP = 2, shown = monAll ? order : order.slice(0, MNTOP).concat(order.slice(MNTOP).filter(k => k === monSel));
  list.innerHTML = shown.map(k => [MON[k], k]).map(([x, k]) => `<button type="button" class="mnr${k === monSel ? " on" : ""}" role="option" aria-selected="${k === monSel}" data-ti="${k}"><span class="t">${x.t[i]}</span><span class="pill ${monPill(x.lv)}">${t("mon.i." + x.lv)}</span><span class="m"><b>${monCode(x.mk)}</b>${monDate(x.d)}${monSt(x) ? `<span class="mnusd${monSt(x)[3] ? " up" : ""}">${monSt(x)[1].replace(/ a (month|year)/, "")}</span>` : ""}${fresh(x) ? `<i class="mnnew">${t("mon.new")}</i>` : ""}</span></button>`).join("") + (order.length > MNTOP ? `<button type="button" class="mnmore" id="mnMore" aria-expanded="${monAll}">${monAll ? t("agy.less") : t("mon.all").replace("{n}", order.length)}</button>` : "");
  if (center){ const on = list.querySelector(".on"); if (on){ const top = on.offsetTop - list.offsetTop; if (top < list.scrollTop || top + on.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = Math.max(0, top - 8); } }
  renderMonDetail(MON[monSel]);
  const dls = MON_DL.map(x => ({x, n: monDays(x.d)})).filter(o => o.n >= 0 && keep(o.x)).slice(0, 3);
  document.getElementById("mnDl").innerHTML = dls.length ? "" : `<p class="mnempty">${t("mon.none2")}</p>`;
  if (dls.length) document.getElementById("mnDl").innerHTML = dls.map(({x, n}) =>
    `<button type="button" class="mnd" data-dk="${x.mk}"><span class="n ${monCls(n)}">${n}<small>${t(n === 1 ? "mon.day1" : "mon.dayn")}</small></span><span><span class="t">${x.s[i]}</span><span class="m">${monCode(x.mk)}${i ? "，" : ", "}${monDate(x.d)}</span></span></button>`).join("");
}
function monLead(x, dd){
  if (!dd || x.d.length < 10) return t("mon.catche");
  const n = Math.round((new Date(dd.d) - new Date(x.d)) / 86400000);
  if (n < 45) return t("mon.catche");
  const mo = Math.round(n / 30.4);
  return t("mon.catchd").replace("{n}", mo === 1 ? t("mon.mo1") : t("mon.mo").replace("{n}", mo));
}
function renderMonDetail(x){
  const i = L(), w = monWl(x.mk), dd = MON_DL.find(d => d.mk === x.mk && d.u === x.u && monDays(d.d) >= 0), due = dd ? monDays(dd.d) : undefined;
  const kind = x.imp ? x.imp[0] : "risk";
  document.getElementById("mnDet").innerHTML = `<div class="mndt">
      <p class="mncatch"><span class="orb"></span><b>${t("mon.catch")}</b><span>${monLead(x, dd)}</span></p>
      <div class="mntop2"><div><div class="mnmeta"><span class="pill ${monPill(x.lv)}">${t("mon.lv." + x.lv)}</span><span class="mkn">${w.n[i]}</span><span>${monDate(x.d)}</span></div><p class="mnttl">${x.h[i]}</p></div>${due !== undefined && dd ? `<div class="mncd ${monCls(due)}"><b>${due}</b><span>${t(due === 1 ? "mon.day1" : "mon.dayn")}</span><small>${monDate(dd.d)}</small></div>` : ""}</div>
      <p class="mnrisk k-${kind}"><b>${t("mon.imp." + kind)}</b>${x.imp ? x.imp[1][i] : x.m[i]}</p>${monStore(x, i)}
      <div class="mndo"><span class="ic">${NEXT_IC}</span><div><b>${t("mon.l.next")}</b><p>${x.act[i]}</p></div></div>
      <p class="mndone">${t("mon.done")} ${[t("mon.dn1"), t("mon.dn2"), dd ? t("mon.dn3") : t("mon.dn4")].map(s => `<span class="it">${TICK_IC}${s}</span>`).join("")}</p>
    </div>
    <div class="mnfoot"><a href="${x.u}" target="_blank" rel="noopener">${t("src")}${i ? "：" : ": "}${x.s[i]} ↗</a><button type="button" class="btn b-ink" data-plan="${x.mk}">${t("mon.plan").replace("{m}", w.n[i])}</button></div>`;
}
function renderMkMenu(){
  const i = L(), cnt = k => MON.filter(x => x.mk === k).length;
  document.getElementById("mnMkP").innerHTML = `<button type="button" role="option" data-mk="" aria-selected="${!monMk}">${t("mon.allm")}<em>${MON.length}</em></button>` +
    MON_WL.filter(w => cnt(w.k)).map(w => `<button type="button" role="option" data-mk="${w.k}" aria-selected="${monMk === w.k}">${w.n[i]}<em>${cnt(w.k)}</em></button>`).join("");
}
function closeMk(focus){ const p = document.getElementById("mnMkP"); if (!p || p.hidden) return; p.hidden = true; const b = document.getElementById("mnMkB"); b.setAttribute("aria-expanded", "false"); if (focus) b.focus(); }
document.addEventListener("pointerdown", e => { if (!e.target.closest("#mnMk")) closeMk(false); });
document.getElementById("mnMk")?.addEventListener("keydown", e => {
  if (e.key === "Escape"){ e.preventDefault(); closeMk(true); return; }
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const opts = [...document.querySelectorAll("#mnMkP button")]; if (document.getElementById("mnMkP").hidden || !opts.length) return;
  e.preventDefault(); const k = opts.indexOf(document.activeElement); opts[(k + (e.key === "ArrowDown" ? 1 : opts.length - 1)) % opts.length].focus();
});
// sample alert: what a customer receives, built from the featured change
let pvLast = null;
const SEAL = '<svg viewBox="0 0 200 200" aria-hidden="true"><use href="#seal"/></svg>';
function openSample(){
  const i = L(), x = MON[monSel], w = monWl(x.mk), due = monNext(x.mk), dd = MON_DL.find(d => d.mk === x.mk && monDays(d.d) >= 0);
  document.getElementById("mnPvB").innerHTML = `<div class="mnml"><div class="fr">${SEAL}<b>${t("mon.app")}</b><span>${t("mon.al.to")}</span></div><p class="sb" id="mnPvT">${t("mon.al.subj").replace("{t}", x.t[i])}</p></div>
    <div class="mnmb">
      <div><p class="lb">${w.n[i]}${i ? "，" : ", "}${t("mon.f." + x.c)}</p><p class="tx" style="color:var(--ink);font-weight:500">${x.h[i]}</p></div>
      ${due !== undefined && dd ? `<div class="mndue"><span>${due === 0 ? t("mon.duet") : t(due === 1 ? "mon.due1" : "mon.due").replace("{n}", due)}</span><small>${monDate(dd.d)}</small></div>` : ""}
      ${monStore(x, i)}
      <div><p class="lb">${t("mon.l.next")}</p><p class="tx" style="color:var(--ink)">${x.act[i]}</p></div>
      <div><p class="lb">${t("mon.l.means")}</p><p class="tx">${x.m[i]}</p></div>
      <div class="ft"><a href="${x.u}" target="_blank" rel="noopener">${t("src")}${i ? "：" : ": "}${x.s[i]} ↗</a><button type="button" class="btn b-ink" data-plan="${x.mk}">${t("mon.plan").replace("{m}", w.n[i])}</button></div>
    </div><p class="mnmnote">${t("mon.al.note")}</p>`;
  pvLast = document.activeElement; const pv = document.getElementById("mnPv"); pv.hidden = false; document.getElementById("mnPvX").focus();
  track("monitor_sample_alert", {item: monSel});
}
function closeSample(){ const pv = document.getElementById("mnPv"); if (!pv || pv.hidden) return;   // the monitor section is not on every page: Escape threw on each press (2026-12-19)
  pv.hidden = true; if (pvLast) pvLast.focus(); }
document.getElementById("mnPv")?.addEventListener("click", e => {
  e.stopPropagation();
  if (e.target.id === "mnPv" || e.target.closest("#mnPvX")){ closeSample(); return; }
  const plan = e.target.closest("[data-plan]"); if (plan){ closeSample(); const w = monWl(plan.dataset.plan); track("monitor_plan", {market: w.k, from: "sample"}); openForm("monitor", w.n[L()]); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSample(); });
const monNear = () => { if (matchMedia("(max-width:767px)").matches) document.getElementById("mnDet").scrollIntoView({block: "start", behavior: RM ? "auto" : "smooth"}); };
document.getElementById("monitor")?.addEventListener("click", e => {
  const ti = e.target.closest("[data-ti]");
  if (ti){ monSel = +ti.dataset.ti; renderMon(false); monNear(); track("monitor_select", {item: monSel}); return; }
  const mkb = e.target.closest("#mnMkB");
  if (mkb){ const p = document.getElementById("mnMkP"), open = p.hidden; if (open) renderMkMenu(); p.hidden = !open; mkb.setAttribute("aria-expanded", String(open)); if (open) p.querySelector('[aria-selected="true"]').focus(); return; }
  const mko = e.target.closest("[data-mk]");
  if (mko){ monMk = mko.dataset.mk || null; closeMk(true); renderMon(true); track("monitor_market", {market: monMk}); return; }
  if (e.target.closest("#mnSampleB")){ openSample(); return; }
  const dk = e.target.closest("[data-dk]");
  if (dk){ const k = MON.findIndex(x => x.mk === dk.dataset.dk); if (k >= 0){ if (monMk && monMk !== dk.dataset.dk) monMk = null; monSel = k; renderMon(true); monNear(); } track("monitor_deadline", {market: dk.dataset.dk}); return; }
  const plan = e.target.closest("[data-plan]");
  if (plan){ const w = monWl(plan.dataset.plan); track("monitor_plan", {market: w.k}); openForm("monitor", w.n[L()]); return; }
  if (e.target.closest("#trAlert")){ track("monitor_alerts", {}); openForm("monitor_alerts"); }
});

/* ============ testimonials: real customer quotes ============ */
const TS_ALL = [
  {logo: "logos/ink/starbucks.png", lh: 44, alt: ["Starbucks", "星巴克"], n: "Richard", co: ["Starbucks", "星巴克"], ph: "media/people/richard.jpg", big: "media/people/richard-l.jpg", rl: ["General Manager, Starbucks", "星巴克總經理"],
   role: ["General Manager", "總經理"], pain: ["Chasing approvals", "追著審批跑"],
   q: ["Placetta filed all three of our permits from start to finish. My team stayed focused on running the store, not chasing approvals.", "快哉從頭到尾辦下了我們全部三項許可。我的團隊專心經營門店，不用再追著審批跑。"],
   st: ["3 filings", "3 項申報"], sl: ["handled end to end", "全程代辦"]},
  {flag: "chagee", logo: "logos/ink/ferrari.png", lh: 40, alt: ["Ferrari", "法拉利"], n: "Jackie", co: ["Ferrari", "法拉利"], ph: "media/people/jackie.jpg", big: "media/people/jackie-l.jpg", rl: ["Owner, Ferrari dealer", "法拉利經銷商店主"],
   role: ["Owner", "店主"], pain: ["Months of approval time", "數月的審批時間"],
   q: ["Placetta got our approvals through 5 months sooner than we planned.", "快哉讓我們的審批比計劃提前 5 個月完成。"],
   st: ["5 months", "5 個月"], sl: ["saved in approval time", "節省的審批時間"]},
  {flag: "stanford", logo: "logos/ink/stanford.svg", lh: 30, alt: ["Stanford University", "斯坦福大學"], n: "Stefan", co: ["Stanford", "斯坦福大學"], ph: "media/people/stefan.jpg", big: "media/people/stefan-l.jpg", rl: ["Stanford University", "斯坦福大學"],
   pain: ["Permits and filings", "許可與申報"],
   q: ["We had 9 permits and filings to get through. Placetta mapped the order, filed every one, and we had all our approvals in 4 months.", "我們有 9 項許可和申報要辦。快哉理清了先後順序，逐項提交，4 個月內我們拿到了全部批准。"],
   st: ["9 filings", "9 項申報"], sl: ["approved in 4 months", "4 個月獲批"]},
  {logo: "logos/ink/yale.svg", lh: 34, alt: ["Yale University", "耶魯大學"], n: "Jean", co: ["Yale", "耶魯大學"], ph: "media/people/jean.jpg", big: "media/people/jean-l.jpg", rl: ["Yale University", "耶魯大學"],
   q: ["I expected our approval to take 3 months. Placetta got it done in 4 weeks. They\u2019re the fastest company I\u2019ve worked with.", "我原以為我們的審批要 3 個月，快哉 4 周就辦下來了。他們是我合作過速度最快的公司。"],
   st: ["4 weeks", "4 周"], sl: ["instead of the 3 months expected", "原本預計需要 3 個月"]},
];
// PROOF: a quote shows only with PROOF.testimonials on, its own flag on where it has one, and, where the person has a
// connection to Placetta or its founder (needsMc), that connection written in mc: ["...", "..."] and shown under the name
const TS = TS_ALL.filter(v => PROOF.testimonials && (!v.flag || PROOF[v.flag]) && (!v.needsMc || v.mc));
/* trust row (Dec 2): Anthropic's Enterprise page shows one quiet row of customer logos. Same here: every logo in ink at
   one optical size, nothing between them; the quotes, VowAPI's among them, follow. Partners have their own section (#partners).
   A logo shows only while PROOF.customerNames is on, and its own flag where it has one. */
const CL = [
  {s: "logos/ink/starbucks.png", a: ["Starbucks", "星巴克"], h: 34},
  {s: "logos/ink/ferrari.png", a: ["Ferrari", "法拉利"], h: 34, flag: "chagee"},
  {s: "logos/ink/stanford.svg", a: ["Stanford University", "斯坦福大學"], h: 21, flag: "stanford"},
  {s: "logos/ink/yale.svg", a: ["Yale University", "耶魯大學"], h: 22},
];
/* one row: as many logos as the row holds, then "and more" (Dec 2). Measured after the logos load and on resize. */
function fitCl(){
  const g = document.getElementById("clG"); if (!g) return;
  const items = [...g.children], more = items.pop(); if (!more) return;
  items.forEach(li => li.hidden = false); more.hidden = false;
  const gap = parseFloat(getComputedStyle(g).columnGap) || 0, W = g.clientWidth;
  let used = more.offsetWidth, n = 0;
  for (const li of items) { const w = li.offsetWidth + gap; if (used + w > W) break; used += w; n++; }
  items.forEach((li, k) => li.hidden = k >= n);
}
addEventListener("resize", () => fitCl());
document.addEventListener("load", e => { if (e.target.closest && e.target.closest("#clG")) fitCl(); }, true);
function renderCl(){
  const row = document.getElementById("clRow"), g = document.getElementById("clG");
  if (!row || !g) return;
  const on = PROOF.customerNames ? CL.filter(c => !c.flag || PROOF[c.flag]) : [], i = L();
  row.hidden = !on.length;
  g.innerHTML = on.map(c => `<li><img src="${c.s}" alt="${esc(c.a[i])}" style="--h:${c.h}px" loading="lazy" decoding="async" draggable="false"></li>`).join("") + `<li class="clmore">${esc(t("cl.more"))}</li>`;
  fitCl();
  const pt = document.getElementById("partners"); if (pt) pt.hidden = !PROOF.partners;
}
let tsK = 0, tsHold = false, tsVis = true;
document.addEventListener("click", e => { const b = e.target.closest(".tsx"); if (!b) return; const t2 = document.querySelector(`.tstab[data-ts="${b.dataset.ts}"]`); if (t2) { t2.click(); document.getElementById("tsBar").scrollIntoView({behavior: RM ? "auto" : "smooth", block: "center"}); } });
function renderTsStrip(){
  const el = document.getElementById("tsStrip"); if (!el) return; const i = L();
  // Vanta-style: each customer's logo with the result they reported, nothing added
  el.innerHTML = TS.map((v, k) => { const r = null; return `<button type="button" class="tsx" data-ts="${k}"><img src="${v.logo}" alt="${v.alt[i]}" loading="lazy" style="height:${Math.round(v.lh * .7)}px" loading="lazy" decoding="async" draggable="false"><b>${r ? r[0][i] : v.st[i]}</b><span>${r ? r[1][i] : v.sl[i]}</span></button>`; }).join("");
}
function tsWho(v, i){ return v.role ? v.rl[i] : v.co[i]; }
function tsOff(){ if (!document.getElementById("tsGrid")) return true;   // the quotes are on the home page
  if (TS.length) return false; ["tsBar", "tsGrid"].forEach(id => { const e = document.getElementById(id); if (e) e.hidden = true; }); return true; }
function renderTsTabs(){
  if (tsOff()) return;
  renderTsStrip();
  const i = L();
  const el = document.getElementById("tsTabs"), had = el.contains(document.activeElement);
  el.innerHTML = TS.map((v, k) => `<button type="button" role="tab" class="tstab" id="tsTab${k}" data-ts="${k}" aria-selected="${k === tsK}" aria-controls="tsGrid" tabindex="${k === tsK ? 0 : -1}"><b>${v.n}</b><span>${tsWho(v, i)}</span><i><b></b></i></button>`).join("");
  document.getElementById("tsGrid").setAttribute("aria-labelledby", "tsTab" + tsK);
  const on = el.children[tsK];
  if (on) { if (had) on.focus({preventScroll: true}); const l = on.offsetLeft - 4, r = on.offsetLeft + on.offsetWidth + 4; if (l < el.scrollLeft) el.scrollLeft = l; else if (r > el.scrollLeft + el.clientWidth) el.scrollLeft = r - el.clientWidth; }
}
function renderTs(swap){
  if (tsOff()) return;
  // land97 (Oct 24): every named quote at once, Ramp style, each with its logo, its person and the one number they reported
  // (the tabbed card showed one at a time and ran a screen tall). The tabs stay in the HTML, hidden, for the code above.
  const i = L(), g = document.getElementById("tsGrid");
  renderTsTabs(); g.classList.add("tq97g"); g.removeAttribute("role"); g.removeAttribute("aria-labelledby"); g.removeAttribute("tabindex");
  g.innerHTML = TS.map(x => `<figure class="tq97">
    <span class="tq97lb"><img class="tq97l" src="${x.logo}" alt="${esc(x.alt[i])}" style="--lh:${Math.round(x.lh * .72)}px" decoding="async" draggable="false"></span>
    <p class="tq97r"><strong>${x.st[i]}</strong><small>${x.sl[i]}</small></p>
    <blockquote>\u201c${x.q[i]}\u201d</blockquote>
    <figcaption>${x.ph ? `<span class="tsav" aria-hidden="true" style="background-image:url('${x.ph}')"></span>` : ""}<span><b>${x.n}</b><small>${x.rl[i]}</small>${x.mc ? `<small class="tsmc">${x.mc[i]}</small>` : ""}</span></figcaption>
  </figure>`).join("");
}
/* testimonial portraits are CSS backgrounds (no image menu, no drag, no open-in-tab); the card blocks the menu and drag too */
["contextmenu", "dragstart", "copy"].forEach(ev => document.getElementById("tsGrid")?.addEventListener(ev, e => { if (e.target.closest(".tsph,.tsp,.tq97 .tsav")) e.preventDefault(); }));
let tsT = null;
(() => { const g = document.getElementById("tsSec"); if (!g || !("IntersectionObserver" in window)) { if (g) g.classList.add("near"); return; }
  const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); g.classList.add("near"); } }, {rootMargin: "600px 0px"}); o.observe(g); })();
function tsNext(){ clearTimeout(tsT); return; /* land97: the quotes all show at once, nothing rotates */ if (RM || !TS.length) return; tsT = setTimeout(() => { if (document.hidden || !tsVis) { tsNext(); renderTsTabs(); return; } tsK = (tsK + 1) % TS.length; renderTs(true); tsNext(); }, 8000); }
document.getElementById("tsTabs")?.addEventListener("click", e => { const b = e.target.closest("[data-ts]"); if (!b) return; const k = Number(b.dataset.ts); if (k !== tsK) { tsK = k; renderTs(true); track("testimonial_nav", {to: tsK}); } if (!tsHold) tsNext(); });
document.getElementById("tsTabs")?.addEventListener("keydown", e => {
  const n = TS.length, to = {ArrowRight: tsK + 1, ArrowDown: tsK + 1, ArrowLeft: tsK - 1, ArrowUp: tsK - 1, Home: 0, End: n - 1}[e.key];
  if (to === undefined || !n) return; e.preventDefault();
  tsK = (to + n) % n; renderTs(true); track("testimonial_nav", {to: tsK});
});
["tsGrid", "tsTabs"].forEach(id => { const el = document.getElementById(id); if (!el) return;
  el.addEventListener("mouseenter", () => { tsHold = true; clearTimeout(tsT); document.getElementById("tsBar").classList.add("hold"); });
  el.addEventListener("mouseleave", () => { tsHold = false; document.getElementById("tsBar").classList.remove("hold"); renderTsTabs(); tsNext(); }); });
tsNext();

/* ============ WeChat QR: set WECHAT_QR to the image path and it appears in the final call to action and the form ============ */
const WECHAT_QR = "";
if (WECHAT_QR){ document.getElementById("fqrImg").src = WECHAT_QR; document.getElementById("fqr").hidden = false;
  // work together: "Add us on WeChat" shows only with a real code behind it, and opens the code in place (601282ab)
  const wc = document.getElementById("chWc"), add = document.getElementById("chAdd"), box = document.getElementById("chQr");
  if (wc && add && box){ document.getElementById("chQrImg").src = WECHAT_QR; wc.hidden = false;
    add.addEventListener("click", () => { box.hidden = !box.hidden; add.setAttribute("aria-expanded", String(!box.hidden)); track("wechat_qr_open", {open: !box.hidden}); }); } const q = document.getElementById("wtQrImg"); if (q){ q.src = WECHAT_QR; document.getElementById("wtQrT").setAttribute("data-i18n", "fqr.t"); document.getElementById("wtQrT").textContent = t("fqr.t"); } }

/* ============ boot ============ */
/* ============ restored sections (from the earlier site) ============ */
// what each person costs, from the public sources in diff.src
const BEFORE_COST = [["$2,000 to $7,500 a restaurant","每家餐廳 2,000 至 7,500 美元"],["$159,670 a year","年薪 159,670 美元"],["$101,280 a year","年薪 101,280 美元"],["$80,730 a year","年薪 80,730 美元"],["$50,670 a year","年薪 50,670 美元"],["$60,170 a year","年薪 60,170 美元"],["$48,310 a year","年薪 48,310 美元"]];
const BEFORE = [["Permit expediter","許可代辦","On hold","電話排隊中"],["Lawyer","律師","Billing again","又在計費"],["Operations manager","運營經理","Form sent back","表格被退回"],["Compliance officer","合規專員","Deadline missed","錯過截止日期"],["Bookkeeper","會計","Renewal overdue","續期逾期"],["Translator","翻譯","Still translating","還在翻譯"],["Admin assistant","行政助理","In line at the county","在縣政府排隊"]];


const DASHROWS = [
 [["Business tax certificate","營業稅證書"],"d"],
 [["Health plan check","衛生許可圖紙審查"],"r"],
 [["Building permit (TI)","室內裝修建築許可"],"r"],
 [["Certificate of occupancy","使用許可證"],"b"]
];
const DASHPILL = {d:["p-d","Approved","已完成"], r:["p-r","In review","審核中"], b:["p-b","Blocked","等待驗收"]};
function renderDash(){
  if (!document.getElementById("dashA")) return;
  // Alven's in-the-loop cards: the plan as a task list, Odelia's note under it, and what she did with it.
  const T2 = (k, j) => (j ? T.zh : T.en)[k];
  const IC = {
    d: '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1L12.8 5" fill="none" stroke="#2F6B40" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    r: '<svg class="dspin" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="#E6E8EC" stroke-width="1.6"/><path d="M8 1.8a6.2 6.2 0 0 1 6.2 6.2" fill="none" stroke="#1a1816" stroke-width="1.6" stroke-linecap="round"/></svg>',
    b: '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.4v6.2M8 12.6h.01" stroke="#B8483B" stroke-width="1.9" stroke-linecap="round"/></svg>'
  };
  const card = (j, name, time, av, other) =>
    `<div class="bub dtask"><div class="dth"><span class="dav">${av}</span><b>${T2(name, j)}</b><small>${T2(time, j)}</small></div>` +
    DASHROWS.map(([n, st]) => `<div class="dtr">${IC[st]}<span>${n[j]}</span><em class="s-${st}">${DASHPILL[st][1 + j]}</em></div>`).join("") + `</div>` +
    `<svg class="dconn" width="16" height="22" viewBox="0 0 16 22" aria-hidden="true"><path d="M8 0v22" stroke="#D3D9E3"/></svg>` +
    `<div class="bub"><div><span class="orb av"></span><div class="bc"><p>${T2("dash.risk", j)}</p></div></div></div>` +
    `<div class="ichip dchip"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9D9D9C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3"/></svg><span>${j ? "已同步給" + other : "Shared with " + other}</span></div>`;
  const j = L();   // both teams read the page's language: fully English on the English page, fully Chinese on the Chinese one
  document.getElementById("dashA").innerHTML = card(j, "dash.a", "dash.at", j ? "深" : "SZ", T2("dash.b", j));
  document.getElementById("dashB").innerHTML = card(j, "dash.b", "dash.bt", j ? "紐" : "NY", T2("dash.a", j));
}


// second pass: the before-to-after beat plays once, when the card is half in view
(() => { const d = document.getElementById("diff"); if (!d || RM || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ setTimeout(() => d.classList.add("dgo"), 600); io.disconnect(); } }), {threshold: .5}); io.observe(d.querySelector(".dcard") || d); })();
function renderBefore(){ if (!document.getElementById("before")) return; const i = L(); document.getElementById("before").innerHTML = BEFORE.map((b, k) => `<div class="per" role="listitem"><span class="pain">${b[2 + i]}</span><svg class="sil" viewBox="0 0 30 90" aria-hidden="true"><use href="#sil"/></svg><div class="tag">${b[i]}</div><small class="pcost">${BEFORE_COST[k] ? BEFORE_COST[k][i] : ""}</small></div>`).join(""); }


const isLg = () => innerWidth >= 1024;
const ADDS = [
 {c:["Qinghuan Tea House","青環茶舍"],m:["San José, CA","加州聖何塞"],d:["Mar 2027","2027年3月"]},
 {c:["Lantern Noodle Bar","燈籠麵館"],m:["Houston, TX","得州休斯頓"],d:["Jun 2027","2027年6月"]},
 {c:["Copperleaf Coffee","銅葉咖啡"],m:["Seattle, WA","華盛頓州西雅圖"],d:["Sep 2027","2027年9月"]}
];
let aIdx = 0, aTimer = null, aRunning = false;
function renderAddRow(animate){
  const r = ADDS[aIdx], i = L(), row = document.getElementById("newRow"); if (!row) return;
  const fill = () => { document.getElementById("nr1").textContent = r.c[i]; document.getElementById("nr2").textContent = r.m[i]; document.getElementById("nr3").textContent = r.d[i];
    const p = document.getElementById("nr4"); p.className = "pill p-q"; p.textContent = t("add.mapping"); };
  if (!animate){ fill(); if (row.classList.contains("open")) { const p = document.getElementById("nr4"); p.className = "pill p-d"; p.textContent = t("add.ready"); } return; }
  const btn = document.getElementById("addBtn");
  row.classList.remove("open");
  setTimeout(() => { btn.classList.add("press"); setTimeout(() => btn.classList.remove("press"), 200); fill(); row.classList.add("open");
    setTimeout(() => { const p = document.getElementById("nr4"); p.className = "pill p-d"; p.textContent = t("add.ready"); }, 1400); }, 450);
}
function addCycle(){ renderAddRow(true); aTimer = setTimeout(() => { aIdx = (aIdx + 1) % ADDS.length; addCycle(); }, 5200); }
let fDone = false;
function renderFrRow(animate){
  const row = document.getElementById("frNew"), st = document.getElementById("fn4"); if (!row) return;
  if (!animate){ st.textContent = t(row.classList.contains("open") ? "fr.watch" : "fr.join"); return; }
  const btn = document.getElementById("frBtn");
  st.textContent = t("fr.join");
  setTimeout(() => { btn.classList.add("press"); setTimeout(() => btn.classList.remove("press"), 200); row.classList.add("open");
    setTimeout(() => { st.textContent = t("fr.watch"); }, 1400); }, 450);
}
const IND = [];   // filled from /data/more.json on the page that shows it (moreData)
let inK = 0, inLock = 0;
const IN_KEYS = ["r","s","tk","gm","c","mf","bt","hc","av","w","f"];
function renderInd(k){
  if (k !== undefined) inK = k;
  document.querySelectorAll(".inb").forEach(b => { const on = +b.dataset.k === inK; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  const key = IN_KEYS[inK], ct = document.getElementById("inCapT"); if (!ct) return;
  ct.textContent = t("in." + key); document.getElementById("inCapP").textContent = t("in." + key + "p");
  const pm = document.getElementById("inPm"), rows = IND[inK] && IND[inK].rows, li = L(); // the sector's own permits, by name
  if (pm) pm.innerHTML = rows ? (IND[inK].w ? `<li class="inpmh">${esc(IND[inK].t[li])}${li ? "，" : ", "}${esc(IND[inK].w[li])}</li>` : "") + rows.map(r => `<li>${esc(r[0][li])}</li>`).join("") : "";
  // land96: one row of sector tabs on every screen, the picture right under it
  const pn = document.querySelector(".inpanel"), row = document.querySelector(".inrow"), btn = document.querySelector(`.inb[data-k="${inK}"]`);
  if (pn && row && btn){
    if (pn.parentElement !== row) row.appendChild(pn);
    dispatchEvent(new Event("inresize"));
  }
  if (window.inArt) window.inArt(inK);
}
(function(){
  const sc = document.getElementById("inScroll"); if (!sc) return;
  const lg = () => matchMedia("(min-width:1024px)").matches;
  document.querySelector(".inlist")?.addEventListener("click", e => { const b = e.target.closest(".inb"); if (!b) return; const k = +b.dataset.k;
    if (lg() && !RM && sc.offsetHeight > innerHeight + 40){ inLock = Date.now() + 1200; const top = sc.getBoundingClientRect().top + scrollY, span = sc.offsetHeight - innerHeight; scrollTo({top: top + span * (k + .5) / IND.length, behavior: "smooth"}); }
    renderInd(k); track("industry_select", {k}); });
  addEventListener("scroll", () => { if (!lg() || Date.now() < inLock) return; const r = sc.getBoundingClientRect(), span = sc.offsetHeight - innerHeight; if (r.top > 0 || -r.top > span) return;
    const k = Math.min(IND.length - 1, Math.floor(-r.top / span * IND.length)); if (k !== inK) renderInd(k); }, {passive: true});
})();
function fitTable(){ document.querySelectorAll(".abox").forEach(box => { if (isLg()) { box.style.removeProperty("--ts"); return; } box.style.setProperty("--ts", (box.clientWidth / 600).toFixed(4)); }); }

const CH = [
 {ic:"wechat",t:["WeChat with our team","微信聯繫我們的團隊"]},
 {ic:"slack",t:["Slack with Odelia","在 Slack 與 Odelia 協作"]},
 {ic:"lark",t:["Lark with Odelia","在飛書與 Odelia 協作"]},
 {ic:"wa",t:["WhatsApp with Odelia","WhatsApp 聯繫 Odelia"]},
 {ic:"im",t:["iMessage with Odelia","iMessage 聯繫 Odelia"]},
 {ic:"email",t:["email to Odelia","給 Odelia 發郵件"]},
 {ic:"phone",t:["call Odelia any time","隨時致電 Odelia"]}
];
const CHIC = {
 wechat:'<span class="ci" style="background:#2AAE67"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M9 4C5 4 2 6.6 2 9.8c0 1.8 1 3.4 2.6 4.5L4 16.5l2.6-1.3c.8.2 1.6.3 2.4.3h.6a5 5 0 0 1-.2-1.4c0-3.2 3-5.6 6.7-5.6h.6C16 5.8 12.8 4 9 4zM22 14.3c0-2.6-2.6-4.6-5.8-4.6s-5.8 2-5.8 4.6 2.6 4.6 5.8 4.6c.6 0 1.3-.1 1.9-.3l2 1-.5-1.8c1.5-.8 2.4-2.1 2.4-3.5z"/></svg></span>',
 email:'<span class="ci" style="background:#fff"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3B6FD9" stroke-width="2.2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></span>',
 phone:'<span class="ci" style="background:#34B36A"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2"/></svg></span>',
 chat:'<span class="ci" style="background:#3B82F6"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M12 4c5 0 9 3.1 9 7s-4 7-9 7c-1 0-2-.1-2.9-.4L4 20l1.4-3.6C4 15 3 13.1 3 11c0-3.9 4-7 9-7z"/></svg></span>',
 dash:'<span class="ci orb"></span>',
 slack:'<span class="ci" style="background:#4A154B"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M6.2 14.6a1.9 1.9 0 1 1-1.9-1.9h1.9zm1 0a1.9 1.9 0 0 1 3.8 0v4.8a1.9 1.9 0 1 1-3.8 0zM9.1 6.2a1.9 1.9 0 1 1 1.9-1.9v1.9zm0 1a1.9 1.9 0 0 1 0 3.8H4.3a1.9 1.9 0 1 1 0-3.8zM17.8 9.1a1.9 1.9 0 1 1 1.9 1.9h-1.9zm-1 0a1.9 1.9 0 0 1-3.8 0V4.3a1.9 1.9 0 1 1 3.8 0zM14.9 17.8a1.9 1.9 0 1 1-1.9 1.9v-1.9zm0-1a1.9 1.9 0 0 1 0-3.8h4.8a1.9 1.9 0 1 1 0 3.8z"/></svg></span>',
 lark:'<span class="ci" style="background:#3370FF"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M8.6 4.5h7.6c1.4 1.4 2.3 3.1 2.8 5-1.8.4-3.3 1.2-4.6 2.3C13.1 9 11.2 6.5 8.6 4.5zM3.5 10.4c3.5-.3 6.8 1 9.5 3.5l1.8 1.7c1.7-2.5 3.9-4 6.8-4.6-1.6 4.8-5.3 8.3-10.4 8.5-3.2.1-5.8-.9-7.7-2.3z"/></svg></span>',
 wa:'<span class="ci" style="background:#25D366"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.9L3.5 20.5l4.2-1.1A8.5 8.5 0 1 0 12 3.5zm-2.7 4.4c.2-.5.5-.5.8-.5h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .4-.1.6l-.6.7c-.1.1-.2.3 0 .5.6 1 1.6 2 2.7 2.6.2.1.4.1.5 0l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.3.3.6-.2 1.1-1.2 1.8-2.2 1.7-3.4-.3-6.4-3.2-6.8-6.6 0-.5.1-1 .2-1.4z" fill-rule="evenodd"/></svg></span>',
 im:'<span class="ci" style="background:#34C759"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M12 4c5 0 9 3.2 9 7.2s-4 7.2-9 7.2c-.9 0-1.8-.1-2.6-.3L5 20l1.2-3.6C4.2 15.1 3 13.3 3 11.2 3 7.2 7 4 12 4z"/></svg></span>'
};
let rIdx = 0;
function renderRot(){
  const i = L(); if (!document.getElementById("rotl")) return;
  document.getElementById("rotl").innerHTML = CH.map((c,k) => `<div style="top:${k*55.5}px">${CHIC[c.ic]}<span>${c.t[i]}</span></div>`).join("");
  paintRot();
}
function paintRot(){
  if (!document.getElementById("rotl")) return;
  const items = [...document.getElementById("rotl").children];
  items.forEach((e,k) => { const d = Math.abs(k - rIdx); e.className = d === 0 ? "on" : d === 1 ? "n" : ""; });
  document.getElementById("rotl").style.transform = `translateY(${65 - 11 - rIdx*55.5}px)`;
}
if (!RM) setInterval(() => { rIdx = (rIdx + 1) % CH.length; paintRot(); }, 2000);

const XPG = [[["Government and academia", "政府與學術界"], [["U.S. FDA", "美國食品藥品監督管理局"], ["Harvard University", "哈佛大學"], ["MIT", "麻省理工學院"], ["University of Pennsylvania", "賓夕法尼亞大學"], ["Princeton University", "普林斯頓大學"], ["Stanford University", "斯坦福大學"]]], [["Customs", "海關"], [["U.S. Customs and Border Protection", "美國海關與邊境保護局"], ["Mexico's National Customs Agency (ANAM)", "墨西哥國家海關署（ANAM）"], ["EU Customs Union (DG TAXUD)", "歐盟關稅同盟（DG TAXUD）"]]], [["AI and technology", "人工智能與科技"], [["OpenAI", "OpenAI"], ["Google", "谷歌"], ["Amazon", "亞馬遜"], ["Huawei", "華為"], ["TikTok", "TikTok"], ["NVIDIA", "英偉達"], ["Tesla", "特斯拉"], ["TSMC", "臺積電"]]], [["Trading and finance", "交易與金融"], [["Jane Street", "簡街資本"], ["Citadel", "城堡投資"], ["Hudson River Trading", "哈德遜河交易"], ["Optiver", "澳帝華"], ["Renaissance Technologies", "文藝復興科技"], ["Goldman Sachs", "高盛"], ["J.P. Morgan", "摩根大通"], ["Blackstone", "黑石集團"]]], [["Consumer, health and logistics", "消費、醫療與物流"], [["Walmart", "沃爾瑪"], ["Costco", "開市客"], ["Johnson & Johnson", "強生"], ["DHL", "DHL"], ["Maersk", "馬士基"]]]];
/* experts tapestry: company names with the advisors' portraits woven in, each portrait pixelated until hovered */
const XPN = 60, xpFaces = [], xpWait = [], xpPx = [7, 11, 18, 32, 64];
let xpNear = !("IntersectionObserver" in window), xpQ = [];
if (!xpNear) { const xpEl = document.getElementById("experts"); if (!xpEl) xpNear = true; else { const xio = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { xio.disconnect(); xpNear = true; xpQ.splice(0).forEach(a => xpDraw(...a)); } }, {rootMargin: "1200px 0px"}); xio.observe(xpEl); } }
// the sixty portraits are one picture, eight across, 128px each (scripts/people/sheet.py); cut apart once, so none takes a
// pixel from its neighbour. Calls back when they are there.
function xpSheet(fn){
  if (xpFaces.length) return fn();
  if (xpWait.push(fn) > 1) return;
  const im = new Image(); im.decoding = "async";
  im.onload = () => { for (let k = 0; k < XPN; k++) { const c = document.createElement("canvas"); c.width = c.height = 128; c.getContext("2d").drawImage(im, k % 8 * 128, (k >> 3) * 128, 128, 128, 0, 0, 128, 128); xpFaces[k] = c; } xpWait.splice(0).forEach(f => f()); };
  im.src = "media/people/advisors.webp";
}
function xpDraw(cv, k, px){
  if (!xpNear) { xpQ.push([cv, k, px]); return; }
  const im = xpFaces[k]; if (!im) { xpSheet(() => xpDraw(cv, k, cv._px || px)); return; }
  const S = cv.width, g = cv.getContext("2d"), t = xpDraw.tmp || (xpDraw.tmp = document.createElement("canvas")), tg = t.getContext("2d");
  cv._px = px;
  if (px >= S) { g.imageSmoothingEnabled = true; g.drawImage(im, 0, 0, S, S); return; }
  t.width = t.height = px; tg.imageSmoothingEnabled = true; tg.drawImage(im, 0, 0, px, px);
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, S, S); g.drawImage(t, 0, 0, px, px, 0, 0, S, S);
}
function xpResolve(el, on){
  const cv = el.firstChild, k = +el.dataset.k; el.classList.toggle("on", on); clearInterval(el._t);
  if (RM) { xpDraw(cv, k, on ? cv.width : xpPx[0]); return; }
  let step = on ? 0 : xpPx.length; const seq = on ? [...xpPx, cv.width] : [...xpPx].reverse();
  let n = 0; el._t = setInterval(() => { xpDraw(cv, k, seq[n]); if (++n >= seq.length) clearInterval(el._t); }, 45);
}
// portrait swaps in the company tapestry: slot -> advisor photo index (photos past the tapestry slots are otherwise unused there)
const XPSWAP = {15: 52};   // Tesla
// PROOF.expertLogos on: a small mark beside the companies we hold a file for; off: names only
// Government and academia, AI and technology: each name with its small square icon (logos/fav). Every other row: names only.
const XPL = {"U.S. FDA": "fda.svg", "Harvard University": "harvard.svg", "MIT": "mit.svg", "University of Pennsylvania": "penn.svg", "Princeton University": "princeton.svg", "Stanford University": "stanford.svg",
  "OpenAI": "openai.png", "Google": "google.svg", "Amazon": "amazon.svg", "Huawei": "huawei.svg", "TikTok": "tiktok.svg", "NVIDIA": "nvidia.svg", "Tesla": "tesla.svg", "TSMC": "tsmc.svg"};
function renderXp(){
  const i = L(), art = document.getElementById("xpArt"); if (!art) return;
  // spread the portraits across the rows in proportion to the names, one after every name or so
  const total = XPG.reduce((a, g) => a + g[1].length, 0); let k = 0, used = 0;
  art.innerHTML = XPG.map((g, r) => {
    const names = g[1], share = r === XPG.length - 1 ? XPN - used : Math.round(XPN * names.length / total); used += share;
    const slots = new Set(Array.from({length: share}, (_, j) => Math.floor((j + .5) * names.length / share)));
    const parts = names.map((x, j) => `<span class="xpn">${PROOF.expertLogos && XPL[x[0]] ? `<img class="xpl xfav" src="logos/fav/${XPL[x[0]]}" alt="" aria-hidden="true" loading="lazy" decoding="async">` : ""}${x[i]}</span>` + (slots.has(j) && k < XPN ? `<span class="xpf" data-k="${XPSWAP[k] ?? k}" data-slot="${k++}" aria-hidden="true"><canvas width="128" height="128"></canvas></span>` : j < names.length - 1 ? `<span class="xps" aria-hidden="true">/</span>` : ""));
    return `<div class="xprow"><p class="xpcat">${g[0][i]}</p><p class="xpflow">${parts.join("")}</p></div>`;
  }).join("");
  art.querySelectorAll(".xpf").forEach(el => xpDraw(el.firstChild, +el.dataset.k, 128));
}

/* the wall: a blue whale made of the advisors. A whale silhouette (tail raised, spout rising) is drawn on a grid of
   small square cells; every cell inside it is one advisor's portrait (34 faces, spread so no face sits next to itself),
   lit from above and shaded toward the belly. It breathes and bobs on the navy deep while light ripples across it. */
(function xpWallInit(){
  const cv = document.getElementById("xpWall"); if (!cv) return;
  const g = cv.getContext("2d"), ims = [], tiles = [], mk = document.createElement("canvas"), mg = mk.getContext("2d", {willReadFrequently: true});
  let W = 0, H = 0, dpr = 1, run = false, t0 = performance.now(), cols = 80, rows = 28, cell = 15, sc = 1, offX = 0, offY = 0;
  // the still whale is drawn once at 4x the cell grid; each frame its rear columns are shifted up and down along a
  // travelling wave and the result is box-filtered down to one pixel per cell
  const SS = 4, st = document.createElement("canvas"), sg = st.getContext("2d"), bt = document.createElement("canvas"), bg = bt.getContext("2d"),
    hf = document.createElement("canvas"), hg = hf.getContext("2d");
  // each portrait is pre-scaled once to the exact device-pixel size of a tile (halving step by step from the sheet's
  // 128px, so it stays crisp), and drawn on whole pixels: no resampling at draw time, so no blur
  let TP = 0;
  const mkTile = k => { const im = ims[k]; if (!im || !TP) return;
    let src = im, w = im.width;
    while (w / 2 >= TP) { const h = document.createElement("canvas"); w = Math.round(w / 2); h.width = h.height = w; const hg2 = h.getContext("2d"); hg2.imageSmoothingQuality = "high"; hg2.drawImage(src, 0, 0, w, w); src = h; }
    const c = document.createElement("canvas"); c.width = c.height = TP; const cg = c.getContext("2d"); cg.imageSmoothingQuality = "high"; cg.drawImage(src, 0, 0, TP, TP); tiles[k] = c; };
  // Oct 18: the whale is drawn at once in plain tiles and the faces fill in when their picture arrives, so the panel is never
  // empty. With motion off nothing else draws it again, so it is drawn then (Dec 25: such a visitor never saw a face)
  let pend = false;
  const redraw = () => { if ((run && !RM) || pend) return; pend = true; requestAnimationFrame(n => { pend = false; frame(n); }); };
  // phone95: the advisors' photos load when the panel is a screen or so away, not with the first screen
  ((el, fn) => { if (!el || !("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, {rootMargin: "1200px 0px"}); io.observe(el); })(document.getElementById("experts"), () => xpSheet(() => { xpFaces.forEach((c, k) => { ims[k] = c; mkTile(k); }); redraw(); }));
  const size = () => {
    if (W && cv.clientWidth === W) return;   // its height follows its width only: a phone's toolbar moving changes nothing here
    dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth;
    cell = W < 640 ? 9 : W < 1024 ? 13 : 18; cols = Math.floor(W / cell); rows = Math.round(cols * 0.34); H = rows * cell;
    const tp = Math.round(cell * dpr) - Math.max(1, Math.round(dpr)); if (tp !== TP) { TP = tp; ims.forEach((_, k) => mkTile(k)); }
    cv.style.height = H + "px"; cv.parentElement.style.height = H + "px"; cv.width = W * dpr; cv.height = H * dpr; mk.width = cols; mk.height = rows;
    sc = Math.min(cols / 1000, rows / 372) * .88; offX = (cols - 1000 * sc) / 2; offY = (rows - 372 * sc) / 2 - 20 * sc;   // the whale spans y 20-392 of its 420 design box
    st.width = bt.width = cols * SS; st.height = bt.height = rows * SS; hf.width = cols * 2; hf.height = rows * 2;
    if (BODY) still(); sd = null;
  };
  let BODY = null;
  // the whale, in a 1000 x 420 design space, facing left with its flukes raised
  BODY = new Path2D("M60 262C60 182 170 137 330 132C480 127 600 162 690 222C730 247 760 242 790 202C805 182 812 152 805 127C770 117 735 92 720 62C770 72 815 92 830 112C850 82 890 62 945 57C920 92 880 127 845 142C835 182 815 232 770 272C700 332 560 352 400 350C230 348 100 332 60 262Z");
  const FIN = new Path2D("M300 330C330 350 360 380 405 392C392 366 368 342 340 328Z");
  const MOUTH = new Path2D("M62 272C120 288 190 296 250 292");
  const SPOUT = [[168, 92, 14], [150, 62, 11], [188, 58, 11], [132, 36, 8], [206, 32, 8], [168, 30, 9]];
  // the still whale, in mask colours: red = whale, yellow = eye and mouth line (dark), blue = spout
  function still(){
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, st.width, st.height);
    sg.setTransform(sc * SS, 0, 0, sc * SS, offX * SS, offY * SS);
    sg.fillStyle = "rgb(255,0,0)"; sg.fill(BODY); sg.fill(FIN);
    sg.fillStyle = "rgb(255,255,0)"; sg.beginPath(); sg.arc(150, 240, 11, 0, 7); sg.fill();
    sg.strokeStyle = "rgb(255,255,0)"; sg.lineWidth = 7; sg.lineCap = "round"; sg.stroke(MOUTH);
    sg.fillStyle = "rgb(0,0,255)"; SPOUT.forEach(([x, y, r]) => { sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.fill(); });
  }
  /* the stroke. A whale swims by bending its tail stock up and down. Here the tail curls about the root of the stock:
     each point turns about that root by an angle that grows with its distance from it, so the stock bends in a smooth
     arc and the flukes, furthest out, sweep the widest and trail a beat behind. The beat is a little quicker on the
     power (down) stroke. Front of the body, fin, eye and spout never move. */
  const PX0 = 735, PY0 = 275, R0 = 40, R1 = 250, AMAX = .2, OM = 1.5, LAG = 1.1;
  let sd = null;   // the still whale's pixels, read once per resize
  size(); addEventListener("resize", size);
  const face = (c, r) => ((c * 7 + r * 13) % XPN + XPN) % XPN;
  const PH = ["#2C4A72", "#36557F", "#2F4E78", "#3B5B86"];   // placeholder tiles, in the whale's blues
  function frame(now){
    if (!st.width || !st.height){ W = 0; size(); if (!st.width || !st.height){ if (run && !RM) requestAnimationFrame(frame); return; } }   // laid out at zero width: try again next frame
    const t = RM ? 0 : (now - t0) / 1000;
    const W4 = st.width, H4 = st.height, k = sc * SS, px = (offX + PX0 * sc) * SS, py = (offY + PY0 * sc) * SS;
    if (!sd || sd.width !== W4) sd = sg.getImageData(0, 0, W4, H4);
    const out = bg.createImageData(W4, H4), o = out.data, src = sd.data, x0 = Math.floor((offX + 640 * sc) * SS);
    // everything left of the tail is copied as is
    for (let y = 0; y < H4; y++) o.set(src.subarray(y * W4 * 4, (y * W4 + x0) * 4), y * W4 * 4);
    const ph0 = OM * t, r0 = R0 * k, r1 = R1 * k;
    for (let y = 0; y < H4; y++) for (let x = x0; x < W4; x++) {
      const dx = x + .5 - px, dy = y + .5 - py, d = Math.hypot(dx, dy);
      let sx = x, sy = y;
      if (d > r0) {
        const u = Math.min(1, (d - r0) / (r1 - r0)), e = u * u * (3 - 2 * u), ph = ph0 - LAG * u;
        // only the part behind the root curls; a soft ramp across x keeps the belly joint seamless
        const wx = Math.min(1, Math.max(0, (x - x0) / (40 * k)));
        const a = -AMAX * e * wx * (Math.sin(ph) + .18 * Math.sin(2 * ph)), ca = Math.cos(a), sa = Math.sin(a);
        sx = Math.round(px + dx * ca - dy * sa - .5); sy = Math.round(py + dx * sa + dy * ca - .5);
        if (sx < 0 || sy < 0 || sx >= W4 || sy >= H4) continue;
      }
      const i = (y * W4 + x) * 4, j = (sy * W4 + sx) * 4;
      o[i] = src[j]; o[i + 1] = src[j + 1]; o[i + 2] = src[j + 2]; o[i + 3] = src[j + 3];
    }
    bg.putImageData(out, 0, 0);
    // 4x -> 2x -> 1x: each halving averages a 2x2 block, so edge cells come out partly covered and fade smoothly
    hg.imageSmoothingEnabled = mg.imageSmoothingEnabled = true;
    hg.clearRect(0, 0, hf.width, hf.height); hg.drawImage(bt, 0, 0, hf.width, hf.height);
    mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, cols, rows); mg.drawImage(hf, 0, 0, cols, rows);
    const m = mg.getImageData(0, 0, cols, rows).data;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#0F1B33"; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    // water streaming past: specks and thin streaks drift toward the tail at different depths
    for (let i = 0; i < 90; i++) {
      const z = .4 + (i % 5) * .15, px = ((i * 97.3 + t * 42 * z) % (W + 40)) - 20, py = (i * 53.7) % H;
      g.fillStyle = `rgba(164,200,225,${(.05 + z * .07).toFixed(3)})`; g.fillRect(px, py, 2 + z * 10 * (i % 3 === 0), 1.5);
    }
    const ox = (W - cols * cell) / 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const rs = r, p = (r * cols + c) * 4, G = m[p + 1], B = m[p + 2], A = m[p + 3];
      if (A < 24) continue;
      g.globalAlpha = Math.min(1, A / 210);   // edge tiles fade in and out, so the beating tail moves smoothly
      const x = ox + c * cell, y = r * cell;
      if (G > 128) { g.fillStyle = "#0A1426"; g.fillRect(x, y, cell, cell); continue; }       // eye, mouth
      const k = face(c, rs), px = Math.round(x * dpr), py = Math.round(y * dpr);
      if (tiles[k]) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(tiles[k], px, py); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
      else { g.fillStyle = PH[k % 4]; g.fillRect(px / dpr, py / dpr, TP / dpr, TP / dpr); }
      // lit from above, darker toward the belly, with a band of light rippling along the body
      const v = rs / rows, shade = B > 128 ? .03 : Math.min(.32, Math.max(0, (v - .45) * .8)) - .02;   // light touch, so every face stays clear
      g.fillStyle = shade > 0 ? `rgba(11,22,42,${shade.toFixed(3)})` : `rgba(235,244,252,${(-shade).toFixed(3)})`;
      g.fillRect(px / dpr, py / dpr, TP / dpr, TP / dpr);
    }
    g.globalAlpha = 1;
    if (run && !RM) requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => es.forEach(e => { const was = run; run = e.isIntersecting; if (run && !was) requestAnimationFrame(frame); }), {rootMargin: "600px 0px"}).observe(cv);
  frame(performance.now());   // the still whale on first paint
})();

/* industries art: each sector drawn as a mosaic of small tiles on the deep navy, the same way the experts' whale is
   made. Clicking a sector sends the tiles flying from one picture to the next. Shapes live in a 1000 x 420 box:
   red = body, yellow = dark detail, blue = light (steam, smoke, glass). */
addEventListener("resize", () => { const pn = document.querySelector(".inpanel"); if (pn && pn.parentElement.classList.contains("inlist")) renderInd(); });
(function inArtInit(){
  const cv = document.getElementById("inCv"); if (!cv) return;
  const g = cv.getContext("2d"), mk = document.createElement("canvas"), mg = mk.getContext("2d", {willReadFrequently: true});
  let looping = false, kickUntil = 0, W = 0, H = 0, dpr = 1, baseCell = 10, cell = 14, cols = 0, rows = 0, sc = 1, ox = 0, oy = 0, cur = -1, tiles = [], tA = 0, run = false, t0 = performance.now();
  const R = "rgb(255,0,0)", Y = "rgb(255,255,0)", B = "rgb(0,0,255)", J = "rgb(0,255,0)", G = "rgb(255,0,255)", S = "rgb(0,255,255)", D = "rgb(0,0,100)";
  const rr = (x, y, w, h, r, c) => { mg.fillStyle = c; mg.beginPath(); mg.roundRect(x, y, w, h, r); mg.fill(); };
  const ln = (pts, w, c) => { mg.strokeStyle = c; mg.lineWidth = w; mg.lineCap = mg.lineJoin = "round"; mg.beginPath(); pts.forEach(([x, y], i) => i ? mg.lineTo(x, y) : mg.moveTo(x, y)); mg.stroke(); };
  const ci = (x, y, r, c) => { mg.fillStyle = c; mg.beginPath(); mg.arc(x, y, r, 0, 7); mg.fill(); };
  const poly = (pts, c) => { mg.fillStyle = c; mg.beginPath(); pts.forEach(([x, y], i) => i ? mg.lineTo(x, y) : mg.moveTo(x, y)); mg.closePath(); mg.fill(); };
  const wave = (x, y0, y1, a) => { const p = []; for (let y = y1; y >= y0; y -= 8) p.push([x + a * Math.sin(y / 26), y]); return p; };
  const SH = [
    () => { // a noodle bowl with chopsticks and steam
      mg.fillStyle = R; mg.beginPath(); mg.moveTo(270, 205); mg.lineTo(730, 205); mg.bezierCurveTo(725, 330, 610, 372, 500, 372); mg.bezierCurveTo(390, 372, 275, 330, 270, 205); mg.fill();
      rr(255, 190, 490, 26, 13, R); rr(430, 362, 140, 22, 8, R); ln([[300, 214], [700, 214]], 7, Y);
      ln([[600, 196], [830, 70]], 16, R); ln([[630, 198], [860, 96]], 16, R);
      ln(wave(400, 40, 170, 18), 18, B); ln(wave(470, 20, 170, -18), 18, B); ln(wave(540, 50, 170, 18), 18, B); },
    () => { // a shopping bag
      poly([[330, 150], [670, 150], [700, 385], [300, 385]], R); ln([[330, 150], [670, 150]], 8, Y);
      mg.strokeStyle = R; mg.lineWidth = 24; mg.beginPath(); mg.arc(500, 150, 92, Math.PI, 0); mg.stroke();
      ci(420, 190, 9, Y); ci(580, 190, 9, Y); rr(440, 255, 120, 60, 10, B); },
    () => { // the humanoid robot mid-kick, traced from its photo: 128 x 128, run-length coded by row.
      // r = brushed metal, b = highlight, j = black joints and gloves, g = the glowing visor
      const C = {r: S, b: B, j: J, g: G}, N = 128, z = 420 / N, x0 = 290;
      "128.|128.|128.|128.|128.|128.|69.4jr54.|12.j23.b32.r4jr34.4r15.|10.r4j21.b.4r26.8j32.rj2rgr14.|10.6j19.b6rb25.8j32.r2j2rgr13.|10.7j17.j6r4.r5j16.10j30.jgr5g13.|10.8j14.r5j2rb4.r9j12.6jrjr3j26.3j6gb2r11.|11.4j2r2j12.9j6.r8j12.12j25.5j7gjr10.|11.5jr4j3.b3.12j6.2b8j11.9jr3j6.5r12.7j5g3j10.|12.5j2r3jrj2r15j4.3br8j2r9.4j5r3j4.2rb5r11.7j5g3j10.|13.6jr4jr16j3r3b3r7jr6b6.3jr6j2.2r4br3br9.r8j4g3j10.|14.6jr21j3rb5r5j3r8b4.9j4r3b8r7.b2g3j6g4j10.|15.29j8r2br2j3r5b6r9j2rjr2b11r5.r9g6j10.|16.27j10r3brj4r3b3rj3r7j3r2j13rj4.j7gj2.5j10.|17.9j2.17j8r5b10r3b2r3jr3b17r11j6.3j11.|18.7j8.3j2.j4.3j7r7b14r2jr6b15r10j20.|18.7j19.3j6r9b4j4rj3r3j6b16r4jr4j20.|19.5j20.3j6r13b3jrj3rbrjr5b16r9j20.|21.j23.4j4r15bjr8j6b11r2b3r8j20.|46.3j6r15b8jr5b8rbr5br7j21.|46.4j6r15b5jrjr6b6r10b2r3j22.|47.4j5r3br12b3j2r2jr6b3r13br3j22.|47.4j5r17b5rjr6b2r14b2rj23.|48.4j4r17b5r2jr5b2r14b2rj23.|48.5j4rbr2br11b6rjr5b3r11b4rj23.|49.5j6r14b5r2jr5br8b4rb5r22.|50.4j7rbr11b5r2jr2b2rj4b17r20.|51.j2r2j6rj12b5r2jrjrb2r2b3rj2r3j9r20.|52.2j6r3jr11b5r4jr2brb2r3jr4jrb3rb3r20.|52.12j2b3jr5b6r3j6r5j8r3b2j20.|51.2r11j2b3j4rb8r4j5r4j2rb7r3j20.|52.13jr3j14r2j2rb3r3jr3b3rbr2jr2j20.|52.24j7rjrjrb6r4b3r7j20.|53.4jr20j4r4j6r6br2b6j21.|53.4j2r20j4r4j3rb2r3br2b2r6j21.|54.8j3r3jr6j4r2jr6jr2b9r5jr22.|55.6j2r2br8j5r9j2rb7r2jr27.|56.5j2r3br7j5r10jrb3r5j29.|56.4j4r3b8j3r13jr2jrj32.|56.2j7r2br18jr6j35.|57.jrj5r2br17jr2jr3jr35.|57.r2j6rbr16j2.5j37.|58.3j8r11j48.|58.3j6r10jr50.|59.3jr9j56.|59.14j55.|60.5j6r4j53.|61.4j7r3j53.|62.j3r3b4r3j52.|62.2j4rb4r3j52.|63.2jrj7r2j52.|63.4j7r2j52.|63.3j9rj52.|63.2jrj9r52.|64.2j10r52.|64.5rb6r52.|64.6r2b4r52.|64.2j4r3b3r52.|63.rjr7bj2r52.|63.jr8b2j53.|63.2r8b2r53.|64.r8br54.|64.r8br54.|64.r8br54.|64.r8br54.|64.r8br54.|64.2r7b55.|64.2r7b55.|64.3r6b55.|64.5r4b55.|64.7r2b55.|64.7r2b55.|64.7rbr55.|64.9r55.|64.2rj5rb55.|64.r3j4rb55.|64.6j3r55.|63.7j3r55.|63.8jrj55.|63.8jrj55.|63.8jrj55.|63.4j2r4j55.|63.3j5r2j55.|63.3j6rj55.|63.3j7r55.|64.2j5r2j55.|65.7rj55.|64.8rj55.|64.8rj55.|64.8r2j54.|64.8rjr54.|64.10r54.|64.9r55.|65.8r55.|65.8r55.|65.8r55.|65.8r55.|65.8r55.|65.8r55.|65.8r55.|66.7r55.|66.6r56.|67.4rj56.|67.5j56.|67.5j56.|67.4jr56.|67.5j56.|67.5j56.|67.5j56.|67.5j56.|67.5j56.|67.6j55.|67.6j55.|67.6j55.|66.7j55.|66.8j54.|66.7j55.|65.8j55.|65.8j55.|66.5j57.|128.|128.|128.".split("|").forEach((row, gy) => { let gx = 0;
        for (const m of row.matchAll(/(\d*)([.rbjg])/g)) { const n = +(m[1] || 1);
          if (m[2] !== ".") { mg.fillStyle = C[m[2]]; mg.fillRect(x0 + gx * z, gy * z, n * z + .5, z + .5); } gx += n; } }); },
    () => { // game studios: the supplied scene (a rider on a white tiger under a temple roof) as tiles, 118 x 86,
      // run-length coded by row; d = dim, r = mid, b = bright (the tiger and the rider's armour)
      const C = {r: R, b: B, d: D}, N = 118, z = 420 / 86, x0 = 500 - N * z / 2;
      "8d110.|rd.dr5d108.|2r7drd107.|.d3rd.2d2r2d100.d4.|3.2d2rd2.drd105.|5.5d101.3d2rd.|8.2d3.d95.4d.3d.|5.3d101.5d.3d|112.6d|111.4d.2d|d13.d97.5d.|4d10.d88.4d5.5d.|.2d99.6d5.2d2.d|d21.d3.d3.d9.d6.d6.d47.7d.d2.d4.|d18.d5.2d2.2d2.d6.2d.2d2.2d5.2d2.d2.d2.d2.2d5.2d2.2d.2d9.2d2.2d.d3.5d.d.d.d4.|16.d5.d2.2d2.2d2.d2.2d2.2d.2d2.2d2.d2.2d.2d2.d2.rd.2d2.d2.2d2.2d.3d.2d2.d2.2d2.2d7.2d11.|29.2d2.d2.2d2.d2.2d2.d3.d2.2d.2d2.d2.2d.2d2.d3.d2.2d2.2d.6d.2d13.2d9.|17.3d.2d2.2d2.d2.2d2.2d2.d2.2d2.2d2.d2.2d2.d2.d6.d2.2d2.rd.2d2.2d.2d.3d2.2d2.d3.d2.2d.2d9.|18.5d.drd.drd.dr2.rd.drd.2r.drd.dr2.2r.drd.rd.2d.drd.dr2.2r.drd.dr2.rd.dr2.rd2.2d.dr2.2d2.2d8.|2d16.d.drd.drd.drd.2rd.rd.drd.2r2.2r.drd.rd.drd.2d.2r2.rd.drd.2r.drd.2r2.2r.drd.drd.2r.drd.drd.2d8.|2.d18.rd.drd.drd.2r.d2r.2rd.2r.d2r.dr2d2r.drd.dr.drd.2r.drd.2rd.2r.drd.2r.d2r.drd.drd.2r2.rd.d9.|19.2drd.drd.2rd.2r.drd.drd.2r.drd.drd.2r.drd.dr.drd.2r2d2r.2rd.2r.d2r.2rd.2r.d2r.d2r.drd.2rd10.|20.dr2.2rd.2r2d2r.drd.2rd.2r.d2r.2rd.dr.d2r.2r.drd.2r.d2r.2rd.2r2d2r.drd.2r2d2r.d2r.drd.2d11.|20.drd.dr.d2r.d2r.drd.2rd.2r.d2r2drd.2r2.rd.2r.drd.drd.2r.d2r.drd.2r.drd.drd.2rd.2rd.2r2d12.|20.3d.2d.d2r.d2rd2r3dr2.2r2drd.2rd.2r.drd.dr.drd.3r.2r2d2r.drd.drd.2r.d2r.2rd.3d.drd13.|21.2d.2r.d2r.d2r.2rd.2r2drd.drd.drd.2r.drd.dr2d2r.drd.2rd.4d2r.drd.2r2d2r.d2r.drd.2d14.|29.d.3d.10d.drd.drd.4drd.2r2d2r4d.drd.drd.rd.dr6d2r4d.3d.d15.|22.d25.d.d.d8.dr4.r4.d.3d25.d15.|63.r2br51.|53.2d7.d4b51.|53.2r7.r4br50.|54.2r6.d2.d2r50.|55.drd5.2brdr50.|52.r3.dr.d.d5r2d49.|51.2r4.r2b.7r50.|50.2d5.r2bd2.dr.rbr49.|47.d2rd5.d2r2br2.d.r3bd47.|46.3rd7.r4b3rd5br46.|47.r9.2b.5r7b46.|56.5r12b45.|55.2r2.2d2r10bd44.|55.2r4d2r4b2r3b2r44.|54.dr4d.2r2b5r3bd44.|54.6r.dr2b3rd4brd43.|54.5r2.rd2r2brd5bd43.|54.2r.2r2d3r3b2r6b2r41.|54.2r2drd4rb3r2b3r4br33.d2r4.|53.d2r.d2.2rdrbr6br4br32.dr6.|54.2r5.2r4br11br30.2r6.|50.d.d2r5.d2r3br13b38.|43.r5b2r2.r8.d2b2r2b3r8br37.|42.rbr2d2r4.2d5.r2d2br2b3r10b37.|41.rb11.rd4.2r.br2br13b37.|41.bd11.rd.d.2d.3rbr14b27.rd8.|40.2r2.d11.4d2.2rb2r10br3bd26.3d5.r.|38.dr14.5d2.3rbr2br4br7bd27.2r5.2r|6.6d.4d17.drd2r7.d5.5drd.d2rbr2br2br2b2dr4brd26.drd2r3d2r|7.4d2.2d.d16.d4r13.dr3d2r2d5rb2rb5rd6br29.5d2r|7.dr2d3.2d16.5d14.r2d.4rd4r2br7br6bd30.d3r2d|5.d8.3d8.d24.3d2.d2r.2rd.r2br8brbr4b27.d3.r4d|d.d.2d.d.d.d.4d.d.d4.d24.5d.r2d2rd.rb2r4brbrbr2brbrbr11.2d.d.d.d2.d.d.3d4.3d|2.d2.d2.2d8.d6.d28.d3.2r2d.rbr2d2b2r3br10bd21.d6.d.d|3d2.d.3d2.d.2d2.d32.d2.2d.d2r.r.rbr.2r2b2rb6r6br8.d10.d.3d2.d2.d.|d.d.2d.d.d.d2.3d.d.d4.d23.4d.r2d3rdr.rbr.rdr2b3rd4r4b2rd7.2d.d.d.d2.d.d.d.d2.r3d.|d.d.2d.10d.d.d.d2.d22.5d.r2d3rd3rbrd3rb2rb6r4b2r8.2d.d.d.d2.d.d.d.d2.5d|d.d.2d.10d.d.d.d2.d22.5d.3d3rdrbrbrdrdrb7r3b4rd8.2d.d.d4.d.d.d3.6d|d.d.2d.3d.d.4d.d.d4.d22.8d5r.rbrb2d.3b4rdr3b5r8.2d.d.d4.d.d.10d|d.d.2d.d8.d8.d25.d3.d6rdb2rd.r2b3rd2r4br4bd7.2d10.d2.2r.d3.2d|d.d.2d.d.d5.2d.d6.d29.2d9rd.2rb3rd3r5br2br8.d5.d2.d.d4.rd2.2d.|d.d.2d3.d4.d.d8.d29.2d8r.2rd3b5rbr4br2brd7.d4.2d.d2.d9.2d|4.2d3.d15.d30.d6rbr.d3rb5r4brbrd3br7.d12.d6.2d.|d.4d.17d.2d19.d8.2d6r2bd.rd.d5r3b2r3b3r2d5.2d.12d.3d2.d2.|59d7rdr2d9rd2r2b4r5d.23dr|56d2r6dr2d10rd6rb3r28drd|7d.d.46d8r4d2r2d11r3br2d4.25d|d2rd2rd3r3d.2d8.2d24.3d2.3d8r.2drd7r4d9rd13rd2r2d5rd2r|d4rd7r6d4.9d3rd8rd5.d.d4.2d.6r3.d9r3d2rd2r4d.9rd7rdrd3r2dr|12r20d2r2d5rd2rd.4dr6d2r3d4r4d10rd6r6d.3d2rdrd3r2d2rdrdr5d|12r6d7rdr4dr11dr3dr2dr2d2r10dr4d3rd5r2d7r2dr3drdr6dr13dr|r17d5r27drd3r2d9r3drd2rd5r2d2r6d2r17d5r2d3r|12dr7drdr18dr7d.4d2rd9r6dr2d2r12dr12d.d2rd.rb8r|11d2r7dr2dr2d4r21dr2d4rd8r16dr3d3r14d3rd10r|20dr3dr2d3r24d4r2d7r6dr2d2rd4rdr3d3r3d2r11d10rd|20d2r7dr4dr14dr3d4r5d5r7d8r9d5r11d10rd|2d3rd2r5dr2drd3rdr2d2r4d5r14drd5r4d6r8d2rd3r4d2r4d4r10d2rd2rd3rd3r|rdr4dr4drd2r5dr3d2r5d2r19d4r2d8r13d2r10dr9dr2d12rd".split("|").forEach((row, gy) => { let gx = 0;
        for (const m of row.matchAll(/(\d*)([.rbd])/g)) { const n = +(m[1] || 1);
          if (m[2] !== ".") { mg.fillStyle = C[m[2]]; mg.fillRect(x0 + gx * z, gy * z, n * z + .5, z + .5); } gx += n; } }); },
    () => { // an open shipping box, products peeking out, a shipping label
      poly([[420, 160], [455, 52], [775, 52], [740, 160]], R);
      poly([[300, 205], [195, 150], [330, 112], [420, 160]], R);
      poly([[740, 160], [860, 122], [812, 214], [700, 205]], R);
      poly([[300, 205], [420, 160], [740, 160], [620, 205]], Y);
      rr(440, 64, 50, 150, 16, B); rr(452, 40, 26, 30, 6, B);
      rr(512, 96, 100, 110, 10, B); ln([[512, 128], [612, 128]], 7, Y);
      ci(668, 150, 38, B);
      poly([[300, 205], [620, 205], [620, 388], [300, 388]], R);
      poly([[620, 205], [740, 160], [740, 345], [620, 388]], R); ln([[620, 207], [620, 386]], 7, Y);
      rr(336, 280, 160, 80, 8, B); [356, 378, 392, 414, 436, 452, 474].forEach((x, i) => ln([[x, 316], [x, 348]], i % 2 ? 6 : 10, Y));
      ln([[352, 298], [440, 298]], 7, Y); },
    () => { // a factory with a smoking stack
      rr(200, 230, 600, 155, 6, R); poly([[200, 232], [290, 150], [290, 232], [380, 150], [380, 232], [470, 150], [470, 232], [560, 150], [560, 232]], R);
      rr(640, 70, 60, 165, 6, R); [[250, 280], [340, 280], [430, 280], [520, 280]].forEach(([x, y]) => rr(x, y, 52, 40, 6, B)); rr(610, 300, 90, 85, 6, Y);
      ci(690, 45, 26, B); ci(735, 25, 20, B); ci(772, 14, 14, B); },
    () => { // a perfume bottle with an atomizer bulb, a lipstick and a few sparkles
      rr(470, 176, 230, 212, 46, R); rr(552, 140, 66, 42, 8, R); ln([[548, 182], [622, 182]], 7, Y);
      rr(528, 62, 114, 82, 34, R); ln([[540, 102], [630, 102]], 5, Y);
      rr(492, 300, 186, 68, 28, B); ln([[488, 300], [682, 300]], 6, Y); rr(500, 196, 24, 96, 12, B);
      ln([[640, 96], [720, 92], [762, 118]], 9, R); ci(792, 150, 42, R); ln([[792, 190], [800, 236]], 6, R); ci(801, 244, 9, R);
      rr(300, 258, 92, 130, 10, R); ln([[300, 272], [392, 272]], 7, Y); rr(313, 206, 66, 54, 6, R);
      poly([[318, 206], [374, 206], [374, 128], [318, 168]], R); ln([[374, 134], [374, 204]], 5, B);
      [[420, 112, 16], [262, 200, 12], [742, 316, 14], [452, 60, 9]].forEach(([x, y, r]) => { ln([[x - r, y], [x + r, y]], 7, B); ln([[x, y - r], [x, y + r]], 7, B); }); },
    () => { // a double helix
      const a = 92, cy = 228, x0 = 170, x1 = 830, pa = [], pb = [];
      for (let x = x0; x <= x1; x += 6) { pa.push([x, cy + a * Math.sin((x - x0) / 62)]); pb.push([x, cy - a * Math.sin((x - x0) / 62)]); }
      for (let x = x0 + 16; x < x1; x += 44) { const y = a * Math.sin((x - x0) / 62); ln([[x, cy + y], [x, cy - y]], 8, B); }
      ln(pa, 30, R); ln(pb, 30, R); },
    () => { // a sleek electric car, side on: blue body, light glass, graphite tyres on silver rims, glowing light bar
      mg.fillStyle = R; mg.beginPath(); mg.moveTo(140, 300); mg.lineTo(140, 262); mg.bezierCurveTo(142, 244, 170, 236, 210, 232);
      mg.lineTo(300, 224); mg.bezierCurveTo(360, 186, 420, 150, 520, 146); mg.bezierCurveTo(600, 146, 640, 176, 690, 214);
      mg.lineTo(800, 228); mg.bezierCurveTo(846, 236, 866, 252, 868, 276); mg.lineTo(866, 300); mg.closePath(); mg.fill();
      poly([[318, 226], [380, 186], [430, 166], [510, 160], [510, 224]], B); poly([[528, 160], [590, 164], [632, 186], [668, 216], [528, 224]], B);
      ln([[519, 156], [519, 298]], 6, J); ln([[300, 266], [790, 266]], 4, J);
      rr(800, 240, 62, 10, 5, G); rr(142, 250, 30, 9, 4, G);
      [[280, 302], [730, 302]].forEach(([x, y]) => { ci(x, y, 70, Y); ci(x, y, 56, J); ci(x, y, 36, S); ci(x, y, 12, J);
        for (let k = 0; k < 5; k++) { const an = k * Math.PI * 2 / 5; ln([[x + 14 * Math.cos(an), y + 14 * Math.sin(an)], [x + 33 * Math.cos(an), y + 33 * Math.sin(an)]], 5, J); } }); },
    () => { // a container ship
      poly([[150, 300], [860, 300], [820, 378], [195, 378]], R); ln([[160, 318], [850, 318]], 8, Y);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) rr(240 + c * 58, 240 - r * 44, 52, 38, 4, (r + c) % 3 === 1 ? B : R);
      rr(730, 150, 64, 150, 6, R); rr(740, 165, 44, 22, 4, B); ln([[762, 150], [762, 105]], 10, R); },
    () => { // an armchair sofa
      rr(270, 140, 460, 150, 44, R); ln([[500, 160], [500, 270]], 7, Y);
      rr(300, 262, 400, 84, 22, R); ln([[500, 268], [500, 342]], 7, Y); ln([[306, 268], [694, 268]], 7, Y);
      rr(215, 205, 100, 160, 40, R); rr(685, 205, 100, 160, 40, R); ln([[315, 222], [315, 360]], 7, Y); ln([[685, 222], [685, 360]], 7, Y);
      rr(250, 362, 24, 30, 6, R); rr(726, 362, 24, 30, 6, R); }
  ];
  const BB = [];
  function bounds(k){
    if (BB[k]) return BB[k];
    mk.width = 500; mk.height = 210; mg.setTransform(.5, 0, 0, .5, 0, 0); mg.clearRect(0, 0, 1000, 420); SH[k]();
    const d = mg.getImageData(0, 0, 500, 210).data; let x0 = 500, y0 = 210, x1 = 0, y1 = 0;
    for (let y = 0; y < 210; y++) for (let x = 0; x < 500; x++) if (d[(y * 500 + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return BB[k] = [x0 * 2, y0 * 2, (x1 - x0 + 1) * 2, (y1 - y0 + 1) * 2];
  }
  // game studios: tiles sampled straight from the photo, each tile its own shade, on a finer grid
  const sceneImg = new Image(); sceneImg.decoding = "async";
  sceneImg.onload = () => { if (cur === 3) { cur = -1; go(3); } };
  ((el, fn) => { if (!el || !("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, {rootMargin: "1200px 0px"}); io.observe(el); })(document.getElementById("industries"), () => { sceneImg.src = "media/industries/game-studios-bw.jpg"; });
  function sceneCells(){
    // a window on the rider and the tiger, cut to the panel's shape so it fills edge to edge, sharpened so the stripes,
    // armour and face read at tile size, and faded into the navy at the edges instead of ending in a hard rectangle
    const iw = sceneImg.naturalWidth, ih = sceneImg.naturalHeight, ah = Math.round(rows * (W < 640 ? .66 : .8)), SS = 3;
    const sh = Math.min(ih * (W < 640 ? .6 : .8), iw * (W < 640 ? .62 : .8) * ah / cols), sw = sh * cols / ah, sx = Math.max(0, Math.min(iw - sw, iw * .532 - sw / 2)), sy = Math.max(0, Math.min(ih - sh, ih * (W < 640 ? .5 : .54) - sh / 2));
    const X = cols * SS, Y = ah * SS; mk.width = X; mk.height = Y; mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, X, Y); mg.imageSmoothingQuality = "high";
    mg.drawImage(sceneImg, sx, sy, sw, sh, 0, 0, X, Y);
    const d = mg.getImageData(0, 0, X, Y).data, L = new Float32Array(cols * ah);
    for (let r = 0; r < ah; r++) for (let c = 0; c < cols; c++) { let v = 0; for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) v += d[((r * SS + y) * X + c * SS + x) * 4]; L[r * cols + c] = v / (SS * SS * 255); }
    const B = new Float32Array(L.length), R = 3;   // a small box blur for the unsharp mask
    for (let r = 0; r < ah; r++) for (let c = 0; c < cols; c++) { let v = 0, n = 0; for (let y = Math.max(0, r - R); y <= Math.min(ah - 1, r + R); y++) for (let x = Math.max(0, c - R); x <= Math.min(cols - 1, c + R); x++) { v += L[y * cols + x]; n++; } B[r * cols + c] = v / n; }
    const px = (x, y) => [Math.round((x - sx) / sw * cols), Math.round((y - sy) / sh * ah)], eyes = [px(iw * .578, ih * .713), px(iw * .619, ih * .725)];
    const fade = (i, n, m) => { const e = Math.min(i, n - 1 - i) / m; return e >= 1 ? 1 : e <= 0 ? 0 : e * e * (3 - 2 * e); };
    const [scx, scy] = px(iw * .55, ih * .55), spot = (c, r) => { const q = Math.hypot((c - scx) / (cols * .62), (r - scy) / (ah * .72)); return q < .62 ? 1 : q > 1 ? .18 : 1 - .82 * ((q - .62) / .38); };   // the rider and tiger stay bright, the courtyard recedes
    const out = [];
    for (let r = 0; r < ah; r++) for (let c = 0; c < cols; c++) {
      const v0 = L[r * cols + c], v = v0 + .5 * (v0 - B[r * cols + c]);   // unsharp: edges and stripes pop
      const w2 = Math.min(1, Math.max(0, (v - .035) / .66)) * fade(c, cols, cols * .07) * fade(r, ah, ah * .1) * spot(c, r);
      if (eyes.some(([ex, ey]) => Math.hypot(c - ex, (r - ey) * 1.6) <= Math.max(1.2, cols / 140))) { out.push({c, r, ty: 7, lum: 1}); continue; }   // the tiger's eyes, the brightest tiles
      if (w2 > .05) out.push({c, r, ty: 7, lum: Math.pow(w2, 1.25)});
    }
    return out;
  }


  // tech: the robot cut out of its photo; each tile keeps the photo's colour, lifted so black joints still show on navy
  const botImg = new Image(); botImg.decoding = "async";
  botImg.onload = () => { if (cur === 2) { cur = -1; go(2); } };
  ((el, fn) => { if (!el || !("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, {rootMargin: "1200px 0px"}); io.observe(el); })(document.getElementById("industries"), () => { botImg.src = "media/industries/tech-robot-cut.png"; });
  function botCells(){
    // drawn at 3x and read per tile: a tile is a black joint when most of it is dark, so knees, elbows and gloves stay crisp
    const lg = hasSet(2), P = lg ? logoPlan(2) : null, gap = cols < 60 ? 2.5 : 4;   // with brand wordmarks under it, the robot gives up the room they need
    const SS = 3, iw = botImg.naturalWidth, ih = botImg.naturalHeight, ah = lg ? Math.max(rows * .3, Math.min(rows * .77, P.end - P.blockRows - gap - rows * .03)) : rows * .77, f = Math.min(cols * .8 / iw, ah / ih) * SS;
    const w = Math.round(iw * f), h = Math.round(ih * f), X = cols * SS, Y = rows * SS, x0 = Math.round((X - w) / 2), y0 = Math.round(rows * .03 * SS);
    mk.width = X; mk.height = Y; mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, X, Y); mg.imageSmoothingQuality = "high";
    mg.drawImage(botImg, x0, y0, w, h);
    const d = mg.getImageData(0, 0, X, Y).data, out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let n = 0, dark = 0, glow = 0, lum = 0;
      for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) {
        const i = ((r * SS + y) * X + c * SS + x) * 4; if (d[i + 3] < 110) continue;
        const R0 = d[i], G0 = d[i + 1], B0 = d[i + 2], l = R0 * .3 + G0 * .59 + B0 * .11; n++;
        if (B0 > R0 + 45 && B0 > 130 && c > cols * .62 && r < rows * .16) glow++; else if (l < 72) dark++; else lum += l;
      }
      if (n < 5) continue;
      let rgb;
      if (glow >= 2) rgb = [70, 205, 255];                         // the visor
      else if (dark > n * .45) rgb = [70, 78, 98];                   // black joints, gloves and feet: the dim end of the ramp
      else { const v = Math.min(1, Math.max(0, (lum / (n - dark) - 80) / 160)); rgb = [Math.round(120 + 128 * v), Math.round(132 + 116 * v), Math.round(156 + 96 * v)]; }   // brushed silver
      out.push({c, r, ty: 8, rgb});
    }
    if (lg) { let lo = 0; out.forEach(t => { if (t.r > lo) lo = t.r; }); out.push(...logoCells(Math.min(lo + gap, P.end - P.blockRows), P)); }
    return out;
  }
  // home and furniture: the brands' own wordmarks laid out under the sofa as fine tiles, the same light blue as the mosaic
  // sectors that carry brand wordmarks as fine tiles under their mosaic: file name and how much of the mark's height to keep
  // (Ligne Roset drops "depuis 1860", too fine for tiles). A sector shows its set once every file has loaded.
  const LOGOSETS = {
    // 2: technology, 7: healthcare, 9: logistics: add [file, 1] pairs once their logo files are in logos/
    10: [["ligne-roset", .79], ["natuzzi", 1], ["boconcept", 1], ["oppein", 1], ["gautier", 1], ["calligaris", 1], ["schmidt", 1]],   // home and furniture
  };
  const SETS = {}; Object.entries(LOGOSETS).forEach(([k, list]) => { SETS[k] = list.map(([n, ch]) => {
    const im = new Image(); im.decoding = "async"; im.ch = ch; im.onload = () => { if (cur === +k && SETS[k].every(x => x.naturalWidth)) { cur = -1; go(+k); } }; im.src = "logos/" + n + ".png"; return im; }); });
  const hasSet = k => !!SETS[k] && SETS[k].every(x => x.naturalWidth);
  function logoPlan(k){   // where the wordmark block goes: sizes, lines, and the caption it has to stay above
    const narrow = cols < 70, sub = Math.max(2, Math.round(cell / (narrow ? 1.75 : 2.1)));
    const H0 = (narrow ? 11 : 21) / (cell / sub);   // the logo's height in fine tiles (about 21px on desktop), balanced by its shape below
    const set = SETS[k], box = set.map(im => { const ar = im.naturalWidth / (im.naturalHeight * im.ch), h = Math.min(H0 * 1.7, Math.max(H0 * .66, H0 * Math.sqrt(4.6 / ar))); return [im, Math.round(h * ar), Math.round(h)]; });
    const gap = Math.round(H0 * (narrow ? 1.1 : 1.6)), n = set.length, per = [], lines = []; for (let m = n; m > 0;) { const q = narrow ? Math.min(m, m === 4 ? 2 : 3) : Math.min(m, Math.ceil(n / Math.ceil(n / 4))); per.push(q); m -= q; } let i = 0; per.forEach(n => { lines.push(box.slice(i, i + n)); i += n; });
    const lh = H0 * 1.25, lg = H0 * (narrow ? .7 : .85), blockH = lines.length * lh + (lines.length - 1) * lg;
    const cap = document.getElementById("inCap"), capRow = cap && cap.offsetHeight ? (cap.getBoundingClientRect().top - cv.getBoundingClientRect().top - (H - rows * cell) / 2) / cell : rows * .8;
    const end = capRow - (narrow ? 1.6 : 2.4);   // the wordmarks always end clear of the sector's caption
    return {narrow, sub, gap, lines, lh, lg, blockRows: blockH / sub, end};
  }
  function logoCells(top, P){
    const {sub, gap, lines, lh, lg} = P, X = cols * sub, Y = rows * sub, SS = 3;
    mk.width = X * SS; mk.height = Y * SS; mg.setTransform(SS, 0, 0, SS, 0, 0); mg.clearRect(0, 0, X, Y); mg.imageSmoothingQuality = "high";
    let y = top * sub;
    lines.forEach(L => { const tw = L.reduce((a, b) => a + b[1], 0) + gap * (L.length - 1); let x = (X - tw) / 2;
      L.forEach(([im, bw, bh]) => { mg.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight * im.ch, Math.round(x), Math.round(y + (lh - bh) / 2), bw, bh); x += bw + gap; }); y += lh + lg; });
    const d = mg.getImageData(0, 0, X * SS, Y * SS).data, out = [];
    for (let yy = 0; yy < Y; yy++) for (let xx = 0; xx < X; xx++) { let v = 0; for (let q = 0; q < SS; q++) for (let w = 0; w < SS; w++) v += d[((yy * SS + q) * X * SS + xx * SS + w) * 4 + 3];
      if (v > 255 * SS * SS * .42) out.push({c: xx / sub, r: yy / sub, ty: 2, sz: 1 / sub}); }
    return out;
  }
  function cells(k){
    if (k === 2 && botImg.naturalWidth) return botCells();
    if (k === 3) return sceneImg.naturalWidth ? sceneCells() : [];   // the photo loads first; its onload draws it
    const big = k === 2, scene = k === 3;   // the robot and the game scene are traced from photos and need more tiles
    const fu = hasSet(k);   // a sector with its brands: a smaller mosaic, the wordmarks beneath
    const P = fu ? logoPlan(k) : null, sofaTop = rows * (cols < 60 ? .05 : .07), sofaGap = cols < 60 ? 2.5 : 4, room = fu ? Math.max(rows * .16, P.end - P.blockRows - sofaGap - sofaTop) : 0;   // the sofa takes what the logos and caption leave
    const [bx, by, bw, bh] = bounds(k), SS = 3, aw = cols * (scene ? 1 : fu ? .76 : .78), ah = fu ? Math.min(room, rows * (cols < 60 ? .36 : .54)) : rows * (scene ? .8 : big ? .74 : cols < 60 ? .56 : .6), f = Math.min(aw / bw, ah / bh);
    const fx = (cols - bw * f) / 2 - bx * f, fy = (fu ? sofaTop + Math.max(0, (P.end - P.blockRows - sofaGap - sofaTop - ah) * .45) : rows * (scene ? 0 : big ? .04 : cols < 60 ? .1 : .12)) + (ah - bh * f) / 2 - by * f;
    mk.width = cols * SS; mk.height = rows * SS; mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, mk.width, mk.height);
    mg.setTransform(f * SS, 0, 0, f * SS, fx * SS, fy * SS); SH[k]();
    const d = mg.getImageData(0, 0, mk.width, mk.height).data, out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let n = 0, red = 0, yel = 0, blu = 0, joi = 0, glo = 0, sil = 0, dim = 0;
      for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) { const i = (((r * SS + y) * cols * SS) + c * SS + x) * 4; if (d[i + 3] > 100) { n++; if (d[i] > 128 && d[i + 1] > 128) yel++; else if (d[i] > 128 && d[i + 2] > 128) glo++; else if (d[i + 1] > 128 && d[i + 2] > 128) sil++; else if (d[i + 2] > 128) blu++; else if (d[i + 1] > 128) joi++; else if (d[i + 2] > 60) dim++; else red++; } }
      if (n >= 5) out.push({c, r, ty: dim > red && dim >= blu ? 6 : glo >= 2 ? 4 : yel > red && yel >= blu ? 1 : sil >= joi && sil >= blu && sil > red ? 5 : joi > red && joi >= blu ? 3 : blu > red ? 2 : 0});
    }
    if (fu) { let lo = 0; out.forEach(t => { if (t.r > lo) lo = t.r; }); out.push(...logoCells(Math.min(lo + sofaGap, P.end - P.blockRows), P)); }   // the wordmarks sit under the sofa, never into the caption
    return out;
  }
  const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  // a change of sector morphs the tiles already on screen into the new picture; nothing restarts from empty
  function go(k, instant){
    if (!cols) return;
    const want = k === 3 ? Math.max(3, Math.round(baseCell * .3)) : k === 2 ? Math.max(4, Math.round(baseCell * .6)) : baseCell;
    if (want !== cell) { const f = cell / want; tiles.forEach(x => { x.c *= f; x.r *= f; x.tc *= f; x.tr *= f; }); cell = want; cols = Math.floor(W / cell); rows = Math.floor(H / cell); }
    const T = cells(k); cur = k; tA = instant ? -1e9 : performance.now();
    T.sort((a, b) => a.c - b.c || a.r - b.r);
    const live = tiles.filter(x => x.out === 0).sort((a, b) => a.tc - b.tc || a.tr - b.tr), next = [];
    T.forEach((d, i) => {
      const src = live.length ? live[Math.floor(i * live.length / T.length)] : null;
      next.push({fc: src ? src.c : d.c + (Math.random() - .5) * 8, fr: src ? src.r : rows + 2 + Math.random() * 6, c: 0, r: 0, tc: d.c, tr: d.r, ty: d.ty, fty: src ? src.ty : d.ty, lum: d.lum, flum: src ? src.lum : d.lum, rgb: d.rgb, frgb: src ? src.rgb : d.rgb, sz: d.sz || 1, j: Math.random(), out: 0, a0: src ? 1 : 0});
    });
    tiles = next; kick();
  }
  // only a real change in the picture's size redraws it (a phone's toolbar sliding in and out on a tap is not one),
  // and then it is redrawn in place, without the opening animation again
  function size(){
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    if (w === W && h === H) return;
    const first = !W;
    dpr = Math.min(2, devicePixelRatio || 1); W = w; H = h;
    baseCell = W < 640 ? 7 : W < 900 ? 8 : 10; cell = cur === 3 ? Math.max(3, Math.round(baseCell * .3)) : cur === 2 ? Math.max(4, Math.round(baseCell * .6)) : baseCell; cols = Math.floor(W / cell); rows = Math.floor(H / cell);
    cv.width = W * dpr; cv.height = H * dpr;
    sc = Math.min(cols / 1000, rows / 420) * .84; ox = (cols - 1000 * sc) / 2; oy = (rows - 420 * sc) / 2 - rows * .06;
    if (cur >= 0 && !PHOTO[cur]) go(cur, !first);
  }
  const COL = [[115, 153, 198], [10, 20, 38], [214, 228, 242], [92, 104, 126], [64, 205, 255], [172, 188, 208], [38, 60, 96]];
  // the palette as a ramp, dim navy blue to body blue to near white: photo-traced sectors (the robot, the tiger) are shaded along it
  const ramp = v => { v = Math.min(1, Math.max(0, v)); const A = [34, 54, 92], M = COL[0], Z = COL[2], [p, q, w] = v < .5 ? [A, M, v * 2] : [M, Z, v * 2 - 1]; return [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w, p[2] + (q[2] - p[2]) * w]; };   // body, dark detail, light, graphite joint, visor glow, brushed metal
  function frame(now){
    if (!W) return;
    const t = RM ? 0 : (now - t0) / 1000, u0 = RM ? 1 : Math.min(1, (now - tA) / 1100);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#0F1B33"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { const z = .4 + (i % 5) * .15, px = ((i * 97.3 + t * 18 * z) % (W + 40)) - 20, py = (i * 53.7) % H; g.fillStyle = `rgba(164,200,225,${(.04 + z * .05).toFixed(3)})`; g.fillRect(px, py, 2, 2); }
    const gx = (W - cols * cell) / 2, gy = (H - rows * cell) / 2, s = cell - (cell < 5 ? .7 : cell < 7 ? 1 : 1.5);
    for (const x of tiles) {
      const u = ease(Math.min(1, Math.max(0, (u0 * 1.35 - x.j * .35)))) ;
      const c = x.fc + (x.tc - x.fc) * u, r = x.fr + (x.tr - x.fr) * u + (u === 1 && !RM ? Math.sin(t * 1.6 + x.tc * .18) * .12 : 0);
      const a = x.a0 + (1 - x.a0) * u, ty = u > .5 ? x.ty : x.fty;
      if (ty === 8) {   // a robot tile: its photo brightness on the same blue ramp as every other sector, the visor keeps its glow, with a slow sheen
        const q = (u > .5 ? x.rgb : x.frgb) || [170, 186, 206], sh = 10 * Math.max(0, Math.sin(t * 1.3 - x.tc * .07 + x.tr * .03));
        const c3 = q[2] > q[0] + 100 ? COL[4] : ramp((q[0] * .3 + q[1] * .59 + q[2] * .11 - 58) / 190);
        g.globalAlpha = a; g.fillStyle = `rgb(${Math.min(255, c3[0] + sh)},${Math.min(255, c3[1] + sh)},${Math.min(255, c3[2] + sh)})`;
      } else if (ty === 7) {   // a photo tile: its own shade, cool grey from the navy up to near white
        const v = (u > .5 ? x.lum : x.flum) ?? .6, sh = 5 * Math.max(0, Math.sin(t * 1.2 - x.tc * .08)), c3 = ramp(v);
        g.globalAlpha = a; g.fillStyle = `rgb(${Math.round(c3[0] + sh)},${Math.round(c3[1] + sh)},${Math.round(c3[2] + sh)})`;
      } else {
        const base = COL[ty], light = ty === 1 || ty === 4 ? 0 : ty === 3 || ty === 6 ? 8 : (1 - x.tr / rows) * 30 + 22 * Math.max(0, Math.sin(t * 1.2 - x.tc * .12));
        g.globalAlpha = a; g.fillStyle = `rgb(${Math.min(255, base[0] + light)},${Math.min(255, base[1] + light)},${Math.min(255, base[2] + light * .8)})`;
      }
      if (x.sz < 1) { const q = Math.max(1, cell * x.sz - .45); g.fillRect(gx + c * cell, gy + r * cell, q, q); }   // a brand-wordmark tile, on the finer grid
      else if (cell < 5) g.fillRect(gx + c * cell, gy + r * cell, s, s); else { g.beginPath(); g.roundRect(gx + c * cell, gy + r * cell, s, s, Math.min(3, s / 4)); g.fill(); }
    }
    g.globalAlpha = 1;
  }
  function loop(now){ frame(now); if (!RM && (run || now < kickUntil)) requestAnimationFrame(loop); else looping = false; }
  function kick(){ kickUntil = performance.now() + 1800; if (!looping){ looping = true; requestAnimationFrame(loop); } }
  // every sector, tech included, is drawn as a mosaic
  const PHOTO = {};   // every sector is a mosaic; game studios is traced from the supplied scene
  window.inArt = k => {
    Object.entries(PHOTO).forEach(([pk, el]) => el && el.classList.toggle("on", +pk === k));
    if (PHOTO[k]) { cur = k; tiles = []; kick(); return; }
    if (k !== cur) go(k);
  };
  addEventListener("resize", size); addEventListener("inresize", () => { if (cv.clientWidth !== W || cv.clientHeight !== H) size(); }); size(); window.inArt(typeof inK === "number" ? inK : 0);
  new IntersectionObserver(es => es.forEach(e => { run = e.isIntersecting; if (run) kick(); })).observe(cv);
})();

/* the portal run: sign in, type each field, attach the plan, press submit, receipt */
(function ptInit(){
  const win = document.getElementById("ptWin"); if (!win) return;
  const cur = document.getElementById("ptCur"), steps = [...document.querySelectorAll("#ptSteps li")], fs = [...win.querySelectorAll(".ptf")], btn = document.getElementById("ptBtn"), toast = document.getElementById("ptToast");
  let timers = [], on = false;
  const at = (ms, f) => timers.push(setTimeout(f, ms));
  const step = k => steps.forEach((li, i) => li.classList.toggle("on", i === k));
  const aim = el => { if (!el) return; const r = el.getBoundingClientRect(), w = win.getBoundingClientRect(), fld = el.classList.contains("ptf"); cur.style.transform = fld ? `translate(${r.right - w.left - 74}px,${r.top - w.top + r.height - 16}px)` : `translate(${r.left - w.left + Math.min(r.width - 20, 60)}px,${r.top - w.top + r.height / 2}px)`; };   // on a field she points at its right end, clear of the text she types
  function reset(){ timers.forEach(clearTimeout); timers = []; win.className = "ptwin"; fs.forEach(f => { f.classList.remove("on", "done", "ask"); const v = f.querySelector(".ptv"); if (v) v.textContent = ""; }); toast.classList.remove("on"); step(-1); }
  function type(f, t0){ const v = f.querySelector(".ptv"), txt = v ? v.dataset.v : ""; at(t0, () => { fs.forEach(x => x.classList.remove("on")); f.classList.add("on"); aim(f); });
    if (v) for (let i = 1; i <= txt.length; i++) at(t0 + 300 + i * 34, () => { v.textContent = txt.slice(0, i); });
    return t0 + 300 + txt.length * 34 + 250; }
  function run(){
    reset(); if (RM){ win.classList.add("s1"); fs.forEach(f => { const v = f.querySelector(".ptv"); if (v) v.textContent = v.dataset.v; f.classList.add("done", "ask"); }); toast.classList.add("on"); step(3); return; }
    step(0); at(500, () => win.classList.add("s1"));
    let t = 1400; at(t - 200, () => step(1));
    // the hours come from the owner's answer in Chinese: her WeChat reply shows first, then the field fills in English
    fs.forEach(f => { if (f.classList.contains("ptzh")) { const t1 = t; at(t1, () => { fs.forEach(x => x.classList.remove("on")); f.classList.add("ask"); aim(f); }); t += 1200; } t = type(f, t); at(t - 50, () => { f.classList.remove("on"); f.classList.add("done"); }); });
    at(t + 200, () => { step(2); aim(btn); }); at(t + 900, () => { btn.classList.add("press"); setTimeout(() => btn.classList.remove("press"), 180); });
    at(t + 1150, () => win.classList.add("s2")); at(t + 1300, () => toast.classList.add("on")); at(t + 2600, () => step(3)); at(t + 6200, () => { if (on) run(); });
  }
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !on){ on = true; run(); } else if (!e.isIntersecting && on){ on = false; reset(); } }), {threshold: .35}).observe(win);
})();

(function bindXp(){
  const art = document.getElementById("xpArt"); if (!art) return;
  const sec = document.getElementById("experts");
  ["contextmenu", "dragstart", "copy"].forEach(ev => sec.addEventListener(ev, e => e.preventDefault()));
})();

const AGG = [[["United States", "美國"], [["CBP", "CBP", "U.S. Customs and Border Protection", "美國海關與邊境保護局", "Customs, tariffs, forced-labor checks", "報關、關稅、強迫勞動審查", "p"], ["FDA", "FDA", "Food and Drug Administration", "美國食品藥品監督管理局", "Food, cosmetics, devices", "食品、化妝品、醫療器械", "f"], ["FCC", "FCC", "Federal Communications Commission", "美國聯邦通信委員會", "Radios and electronics", "無線電與電子產品", "p"], ["CPSC", "CPSC", "Consumer Product Safety Commission", "美國消費品安全委員會", "Product certificates and eFiling", "產品合規證書與電子申報", "f"], ["FTC", "FTC", "Federal Trade Commission", "美國聯邦貿易委員會", "Advertising, reviews and data", "廣告、評價與數據", "m"], ["State and local", "州與地方", "State, county and city offices", "州、縣、市政府部門", "Registration, health, building, fire", "公司登記、衛生、建築、消防", "f"], ["USDA", "USDA", "Department of Agriculture", "美國農業部", "Plants, animals, organic", "動植物產品、有機認證", "f"], ["EPA", "EPA", "Environmental Protection Agency", "美國環境保護署", "Chemicals and pesticides", "化學品與農藥", "f"], ["TTB", "TTB", "Alcohol and Tobacco Tax and Trade Bureau", "美國酒類和菸草稅務貿易局", "Alcohol permits and labels", "酒類許可與標籤", "f"], ["CFIUS", "CFIUS", "Committee on Foreign Investment in the U.S.", "美國外國投資委員會", "Foreign investment review", "外國投資審查", "p"], ["BIS", "BIS", "Bureau of Industry and Security", "美國商務部工業與安全局", "Export controls", "出口管制", "m"], ["OFAC", "OFAC", "Office of Foreign Assets Control", "美國財政部海外資產控制辦公室", "Sanctions screening", "制裁篩查", "m"], ["USPTO", "USPTO", "Patent and Trademark Office", "美國專利商標局", "Trademarks", "商標", "p"], ["USCIS", "USCIS", "Citizenship and Immigration Services", "美國公民及移民服務局", "Visas for your team", "員工簽證", "p"], ["SEC", "SEC", "Securities and Exchange Commission", "美國證券交易委員會", "Securities offerings", "證券發行", "p"], ["IRS", "IRS", "Internal Revenue Service", "美國國稅局", "Employer ID (EIN) and federal tax", "僱主識別號（EIN）與聯邦稅務", "f"], ["DOL", "DOL", "Department of Labor", "美國勞工部", "Wages, hours and hiring rules", "工資、工時與僱傭規則", "m"], ["OSHA", "OSHA", "Occupational Safety and Health Administration", "職業安全與健康管理局", "Workplace safety", "工作場所安全", "m"], ["FinCEN", "FinCEN", "Financial Crimes Enforcement Network", "金融犯罪執法局", "Beneficial ownership reporting", "受益所有人申報", "m"], ["USTR", "USTR", "Office of the U.S. Trade Representative", "美國貿易代表辦公室", "Section 301 tariffs and exclusions", "301 關稅與豁免", "m"], ["NHTSA", "NHTSA", "National Highway Traffic Safety Administration", "國家公路交通安全管理局", "Vehicles and vehicle equipment", "汽車與汽車配件", "m"]]], [["Canada", "加拿大"], [["CBSA", "CBSA", "Canada Border Services Agency", "加拿大邊境服務局", "Customs and duties", "海關與關稅", "p"], ["CFIA", "CFIA", "Canadian Food Inspection Agency", "加拿大食品檢驗局", "Food licences, plants, animals", "食品許可與動植物", "f"], ["Health Canada", "加拿大衛生部", "Federal health department", "聯邦衛生部門", "Cosmetics, health and consumer products", "化妝品、健康產品與消費品", "f"], ["ISED", "ISED", "Innovation, Science and Economic Development Canada", "加拿大創新、科學及經濟發展部", "Foreign investment review", "外國投資審查", "p"], ["Competition Bureau", "加拿大競爭局", "Competition Bureau Canada", "加拿大競爭局", "Advertising and labeling", "廣告與標籤", "m"], ["CRA", "CRA", "Canada Revenue Agency", "加拿大稅務局", "Business number, GST/HST, import account", "企業編號、GST/HST、進口賬戶", "f"], ["IRCC", "IRCC", "Immigration, Refugees and Citizenship Canada", "加拿大移民、難民與公民部", "Work permits for your team", "團隊工作許可", "p"], ["CIPO", "CIPO", "Canadian Intellectual Property Office", "加拿大知識產權局", "Trademarks", "商標", "p"], ["ECCC", "ECCC", "Environment and Climate Change Canada", "加拿大環境與氣候變化部", "Chemicals and new substances", "化學品與新物質", "m"], ["Transport Canada", "加拿大交通部", "Transport Canada", "加拿大交通部", "Vehicles, tires and child seats", "汽車、輪胎與兒童座椅", "m"], ["GAC", "GAC", "Global Affairs Canada", "加拿大全球事務部", "Import and export permits, sanctions", "進出口許可與制裁", "m"]]], [["Mexico", "墨西哥"], [["ANAM", "ANAM", "National Customs Agency", "墨西哥國家海關署", "Customs", "海關", "p"], ["COFEPRIS", "COFEPRIS", "Federal Commission for Protection against Sanitary Risks", "墨西哥聯邦衛生風險保護委員會", "Health, food, cosmetics", "衛生、食品與化妝品", "p"], ["SE", "SE", "Secretariat of Economy", "墨西哥經濟部", "Foreign investment, product standards", "外國投資與產品標準", "p"], ["IMPI", "IMPI", "Mexican Institute of Industrial Property", "墨西哥工業產權局", "Trademarks", "商標", "p"], ["PROFECO", "PROFECO", "Federal Consumer Protection Agency", "墨西哥聯邦消費者保護署", "Consumer protection and labeling", "消費者保護與標籤", "m"], ["SAT", "SAT", "Tax Administration Service", "墨西哥稅務局", "Tax ID (RFC) and importer registry", "稅號（RFC）與進口商登記", "p"], ["SENASICA", "SENASICA", "National Service for Agri-Food Health, Safety and Quality", "國家農業食品衛生、安全與質量服務局", "Plant and animal imports", "動植物進口", "p"], ["IMSS", "IMSS", "Mexican Social Security Institute", "墨西哥社會保障局", "Employer registration", "僱主登記", "p"], ["SEMARNAT", "SEMARNAT", "Secretariat of Environment and Natural Resources", "環境與自然資源部", "Environmental permits", "環境許可", "m"], ["INM", "INM", "National Migration Institute", "國家移民局", "Visas and work permits", "簽證與工作許可", "p"]]], [["Europe", "歐洲"], [["EC", "EC", "European Commission", "歐盟委員會", "AI, digital and competition rules", "人工智能、數字與競爭規則", "m"], ["EMA", "EMA", "European Medicines Agency", "歐洲藥品管理局", "Medicines", "藥品", "p"], ["EFSA", "EFSA", "European Food Safety Authority", "歐洲食品安全局", "Food safety", "食品安全", "m"], ["ECHA", "ECHA", "European Chemicals Agency", "歐洲化學品管理局", "REACH and chemical registration", "REACH 與化學品註冊", "m"], ["EUIPO", "EUIPO", "EU Intellectual Property Office", "歐盟知識產權局", "EU trademarks and designs", "歐盟商標與外觀設計", "p"], ["DG TAXUD", "DG TAXUD", "EU customs union (national customs authorities)", "歐盟關稅同盟（各國海關）", "Customs, EORI number, duties", "海關、EORI 號碼與關稅", "p"], ["Notified bodies", "公告機構", "EU notified bodies", "歐盟公告機構", "CE marking for regulated products", "受監管產品的 CE 認證", "p"], ["DPAs", "數據保護機構", "National data protection authorities", "各國數據保護機構", "GDPR", "GDPR", "m"], ["EU AI Office", "歐盟人工智能辦公室", "European AI Office", "歐盟人工智能辦公室", "AI Act obligations", "《人工智能法案》義務", "m"]]], [["United Kingdom", "英國"], [["Companies House", "英國公司註冊處", "Companies House", "英國公司註冊處", "Company registration", "公司註冊", "f"], ["HMRC", "HMRC", "HM Revenue and Customs", "英國稅務海關總署", "Customs, VAT and EORI", "海關、增值稅與 EORI", "p"], ["FSA", "FSA", "Food Standards Agency", "英國食品標準局", "Food business registration and safety", "食品經營登記與安全", "p"], ["MHRA", "MHRA", "Medicines and Healthcare products Regulatory Agency", "藥品和保健產品監管局", "Medicines and medical devices", "藥品與醫療器械", "p"], ["OPSS", "OPSS", "Office for Product Safety and Standards", "產品安全與標準辦公室", "Product safety and UKCA marking", "產品安全與 UKCA 標誌", "m"], ["ICO", "ICO", "Information Commissioner's Office", "信息專員辦公室", "Data protection", "數據保護", "m"], ["UKIPO", "UKIPO", "UK Intellectual Property Office", "英國知識產權局", "Trademarks", "商標", "p"]]], [["China", "中國"], [["SAMR", "市場監管總局", "State Administration for Market Regulation", "國家市場監督管理總局", "Company registration, standards, food business", "企業登記、標準與食品經營", "p"], ["GACC", "海關總署", "General Administration of Customs", "海關總署", "Imports, exporter and food facility registration", "進出口與境外食品企業註冊", "p"], ["NMPA", "藥監局", "National Medical Products Administration", "國家藥品監督管理局", "Drugs, cosmetics, devices", "藥品、化妝品與醫療器械", "p"], ["CNIPA", "知識產權局", "China National Intellectual Property Administration", "國家知識產權局", "Trademarks and patents", "商標與專利", "p"], ["MOFCOM", "商務部", "Ministry of Commerce", "商務部", "Foreign investment and trade", "外商投資與貿易", "m"], ["CAC", "網信辦", "Cyberspace Administration of China", "國家互聯網信息辦公室", "Data and cross-border transfers", "數據與跨境傳輸", "m"]]], [["Japan", "日本"], [["MHLW", "厚生勞動省", "Ministry of Health, Labour and Welfare", "厚生勞動省", "Food imports, drugs, cosmetics", "食品進口、藥品與化妝品", "p"], ["Japan Customs", "日本海關", "Japan Customs", "日本海關", "Imports and duties", "進口與關稅", "p"], ["METI", "經濟產業省", "Ministry of Economy, Trade and Industry", "經濟產業省", "Product safety marks and trade", "產品安全標誌與貿易", "m"], ["JPO", "JPO", "Japan Patent Office", "日本特許廳", "Trademarks", "商標", "p"], ["PPC", "PPC", "Personal Information Protection Commission", "個人信息保護委員會", "Data protection", "數據保護", "m"]]], [["Singapore", "新加坡"], [["ACRA", "ACRA", "Accounting and Corporate Regulatory Authority", "會計與企業管制局", "Company registration", "公司註冊", "p"], ["SFA", "SFA", "Singapore Food Agency", "新加坡食品局", "Food licences and imports", "食品執照與進口", "p"], ["HSA", "HSA", "Health Sciences Authority", "衛生科學局", "Health products and cosmetics", "健康產品與化妝品", "p"], ["Singapore Customs", "新加坡海關", "Singapore Customs", "新加坡海關", "Imports, permits and GST", "進口、許可與消費稅", "p"]]]];
let agSel = 0, agAll = false;
const AGTOP_DESK = 3;   // first tile spans two cells, so three fill one row of four; "See all" opens the rest (land95: one row, was two)
const AGTOP = matchMedia("(max-width: 767px)").matches ? 3 : AGTOP_DESK;   // phones: the wide first tile and two more, then "See all"
// each region tab also points the map: the US map for the United States, the world map zoomed to the country otherwise
const AGMAP = ["us", "CA", "MX", "EU", "GB", "CN", "JP", "SG"], EUK = ["FR", "DE", "IT", "ES", "PL", "NL", "BE", "AT", "PT", "SE"];
function agSyncMap(){
  if (!mSvg) return;
  const key = AGMAP[agSel]; if (!key) return;
  if (key === "us") { if (mView !== "us") { mView = "us"; mSel = null; renderMap(); } else selectMarket(null); return; }
  if (mView !== "world") { mView = "world"; mSel = null; renderMap(); }
  if (key !== "EU") { selectMarket(key); return; }
  selectMarket(null);
  const its = (mSvg._items || []).filter(x => EUK.includes(x.key) && x.d); if (!its.length) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; its.forEach(it => { const q = bigBox(it.d); x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x + q.w); y1 = Math.max(y1, q.y + q.h); });
  const full = FULLVB(), asp = full[2] / full[3]; let w = (x1 - x0) * 1.35, h = (y1 - y0) * 1.35; if (w / h < asp) w = h * asp; else h = w / asp;
  zoomTo([(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h]);
}
const agWide = matchMedia("(min-width:1024px)");
// wide screens: the window sits on the right; narrower: it opens right beneath the selected region
// the legend sits under the region list on wide screens and inside the card otherwise
function placeAg(){ if (!document.getElementById("agTabs")) return; const mapEl = document.getElementById("agMap"), mapHome = agWide.matches ? document.getElementById("agRight") : document.querySelector(".agleft"); if (mapEl && mapEl.parentNode !== mapHome) { mapHome.prepend(mapEl); }   /* land96: the heading sits in the fold's summary, so the map leads its own column */
  const card = document.getElementById("agCard"), home = document.getElementById("agRight"), btn = document.getElementById("agTab" + agSel), key = document.getElementById("agKey");
  const keyHome = agWide.matches ? document.querySelector(".agleft") : card; if (key.parentNode !== keyHome) keyHome.appendChild(key);
  if (agWide.matches || !btn) { if (card.parentNode !== home) home.appendChild(card); } else if (btn.nextElementSibling !== card) btn.after(card);
  // On a narrow screen the open region's card sits under its button, inside the list. A tab list may hold only tabs
  // (Lighthouse, 2026-12-10: "children which are not allowed: [role=tabpanel], ul"), so there the buttons are a group
  // of disclosures, each saying whether its card is open, and the card is a region; side by side they are tabs.
  const tabsEl = document.getElementById("agTabs"), winEl = document.getElementById("agWin"), wide = agWide.matches;
  tabsEl.setAttribute("role", wide ? "tablist" : "group"); if (winEl) winEl.setAttribute("role", wide ? "tabpanel" : "region");
  tabsEl.querySelectorAll(".agb").forEach(b => { const on = +b.id.slice(5) === agSel;
    if (wide) { b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(on)); b.removeAttribute("aria-expanded"); b.tabIndex = on ? 0 : -1; }
    else { b.removeAttribute("role"); b.removeAttribute("aria-selected"); b.setAttribute("aria-expanded", String(on)); b.tabIndex = 0; } }); }
function renderAg(swap){
  if (!document.getElementById("agTabs")) return;   // the agencies are on /more.html
  const i = L(), g = AGG[agSel], tabs = document.getElementById("agTabs"), win = document.getElementById("agWin");
  document.getElementById("agRight").appendChild(document.getElementById("agCard"));
  tabs.innerHTML = AGG.map((r, k) => `<button type="button" class="agb" role="tab" id="agTab${k}" aria-selected="${k === agSel}" aria-controls="agWin" tabindex="${k === agSel ? 0 : -1}"><span>${r[0][i]}</span><small>${r[1].length}</small></button>`).join("");
  const cnt = ["f", "p", "m"].map(x => [x, g[1].filter(a => a[6] === x).length]).filter(x => x[1]);
  win.setAttribute("aria-labelledby", "agTab" + agSel);
  win.innerHTML = `<div class="agwh"><p><b>${g[0][i]}</b><span>${t("agy.n").replace("{n}", g[1].length)}</span></p><p class="agws">${cnt.map(([x, n]) => `<em class="agt agt-${x}">${t("agy.t" + x)}<b>${n}</b></em>`).join("")}</p></div>` +
    `<ul class="agi">${(agAll ? g[1] : g[1].slice(0, AGTOP)).map((a, k) => `<li class="agk-${a[6]}" style="--d:${k * 22}ms"><div class="agh"><b>${a[i]}</b><em class="agt agt-${a[6]}">${t("agy.t" + a[6])}</em></div><small>${a[2 + i]}</small><span>${a[4 + i]}</span></li>`).join("")}</ul>` + (g[1].length > AGTOP ? `<button type="button" class="agmore" id="agMore" aria-expanded="${agAll}">${agAll ? t("agy.less") : t("agy.all").replace("{n}", g[1].length).replace("{r}", g[0][i])}</button>` : "");
  placeAg();
  if (swap && !RM) { win.classList.remove("sw"); void win.offsetWidth; win.classList.add("sw"); }
}
document.getElementById("agWin")?.addEventListener("click", e => { if (!e.target.closest("#agMore")) return; agAll = !agAll; renderAg(false); track("agencies_all", {region: agSel, open: agAll}); });
document.getElementById("agTabs")?.addEventListener("click", e => { const b = e.target.closest(".agb"); if (!b) return; const k = +b.id.slice(5); if (k === agSel) return; agSel = k; agAll = false; renderAg(true); agSyncMap(); document.getElementById("agTab" + k).focus({preventScroll: true}); });
document.getElementById("agTabs")?.addEventListener("keydown", e => { const d = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.key]; if (!d || !e.target.closest(".agb")) return; e.preventDefault(); agSel = (agSel + d + AGG.length) % AGG.length; agAll = false; renderAg(true); agSyncMap(); document.getElementById("agTab" + agSel).focus(); });
agWide.addEventListener("change", placeAg);
const cntDone = new WeakSet();
function runCount(el){
  if (cntDone.has(el)) return; cntDone.add(el);
  const to = +el.dataset.to, fmt = n => Math.round(n).toLocaleString("en-US");
  if (RM){ el.textContent = fmt(to); return; }
  const t0 = performance.now(), dur = to > 1000 ? 1800 : 1200;
  const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(step); };
  el.textContent = "0"; requestAnimationFrame(step);
}
const cntIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ runCount(e.target); cntIO.unobserve(e.target); } }), {threshold:.6});
function bindCounters(){ document.querySelectorAll(".ox .cnt").forEach(el => { if (!cntDone.has(el)) cntIO.observe(el); }); }

function renderOld(){ document.querySelectorAll(".ox .cnt").forEach(el => { el.textContent = (+el.dataset.to).toLocaleString("en-US"); }); renderBefore(); renderRot(); renderAddRow(false); renderFrRow(false); renderInd(); renderDash(); renderXp(); renderAg(false); }
if (document.getElementById("itl")) new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) document.getElementById("itl").classList.add("itl-on"); }), {threshold:.25}).observe(document.getElementById("itl"));
new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting && !aRunning && !RM){ aRunning = true; addCycle(); }
  if (!e.isIntersecting && aRunning){ aRunning = false; clearTimeout(aTimer); }
}), {threshold:.3}).observe(document.getElementById("abox") || document.body);
if (RM && document.getElementById("newRow")){ document.getElementById("newRow").classList.add("open"); }
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting && !fDone){ fDone = true; o.disconnect(); if (RM) { document.getElementById("frNew").classList.add("open"); renderFrRow(false); } else renderFrRow(true); } }), {threshold:.4}).observe(document.getElementById("frBox"));
addEventListener("resize", fitTable);
/* ============ what they typed, read ============
   A line in a box names a business and a city, in the visitor's own words; the guides' index (/guides/plan/index.json) says
   which of ours they are. The answer is the plan's own page (planAt). Until 2026-12-24 it was drawn in the window under the
   hero: five filings of sixteen, an email box for the rest, and no address to send to anybody. */
Object.assign(T.en, {"st.ph": "What are you opening, and where?", "st.phs": "Business and city",
  "mn.title": "{k} in {c}",
  "rd.h": "Start with a plan that knows your business.", "rd.sub": "Each one lists what that business files in that city, from the agencies' own pages. Open one, or type yours at the top.",
  "rd.n": "{n} filings with {k} agencies", "rd.f": "About {f} in fixed government fees", "rd.fv": "Fees are set by the space", "rd.go": "Open this plan"});
Object.assign(T.zh, {"st.ph": "您要開什麼店？開在哪裡？", "st.phs": "業務和城市",
  "mn.title": "在{c}開{k}",
  "rd.h": "從一份懂您行業的計劃開始。", "rd.sub": "每份計劃列出該行業在該城市需要辦理的申請，均來自各機構官網。打開一份，或在頁面頂部輸入您的業務。",
  "rd.n": "{k} 個機構，{n} 項申請", "rd.f": "固定金額的政府規費約 {f}", "rd.fv": "費用按場所計算", "rd.go": "打開這份計劃"});
let mnIdx = null, mnIdxP = null;
// On a page published in Traditional (/zh-hant) this script's own Chinese is Traditional (scripts/hant.mjs hantScript:
// site/landing.hant.js), and so is the plans' index it reads (.hant.json). What a reader types is read in Traditional
// too, so a Simplified 紐約 still finds 紐約: the dictionary is fetched when the reader first steps into a text box.
const HANT_PAGE = document.documentElement.getAttribute("data-zh-script") === "hant";
const typedZh = s => (HANT_PAGE && window.PlacettaHant && window.PlacettaHant.to ? window.PlacettaHant.to(String(s || "")) : s);
const MN_JSON = HANT_PAGE ? ".hant.json" : ".json";
if (HANT_PAGE) { const need = e => { if (!(e.target && e.target.matches && e.target.matches("input,textarea"))) return; document.removeEventListener("focusin", need);
  const H = window.PlacettaHant; if (H && H.load) H.load().catch(() => {}); }; document.addEventListener("focusin", need); if (entered()) need({ target: document.activeElement }); }
function mnIndex(){ return mnIdxP || (mnIdxP = fetch("/guides/plan/index" + MN_JSON).then(r => r.ok ? r.json() : null).then(j => (mnIdx = j && j.cities && j.kinds ? j : null)).catch(() => null)); }
/* What somebody types in a box is read on their own machine (src/site/where.ts): the town, the business, and the shop's name
   when one is there. The reader and its list of 14,000 places come when somebody steps into a box, and never before. */
let WH = null, whP = null;
function whLoad(){
  if (whP) return whP; const get = u => fetch(u).then(r => (r.ok ? r.text() : "")).catch(() => ""), run = new Promise(ok => { const s = document.createElement("script"); s.src = "/where.js"; s.onload = s.onerror = ok; document.head.append(s); });
  return whP = Promise.all([mnIndex(), get("/where.txt"), run]).then(([i, list]) => { const W = window.PlacettaWhere; if (!i || !list || !W) { whP = null; return null; } W.load(list, i); return WH = W; });
}
/** The city of a line, when the free lists cover it. */
const whCity = r => (r && r.place && r.place.slug && mnIdx.cities.find(c => c[0] === r.place.slug)) || null;
const mnCap = s => s.charAt(0).toUpperCase() + s.slice(1);
const mnKindName = s => { const k = mnIdx.kinds.find(x => x[0] === s); return k ? k[1 + L()] : s; };
const mnDay = d => { const m = /^(\d+)-(\d+)-(\d+)$/.exec(d || ""); if (!m) return ""; return lang === "zh" ? `${+m[2]} 月 ${+m[3]} 日` : `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m[2] - 1]} ${+m[3]}`; };
const mnFill = (k, o) => Object.keys(o).reduce((s, x) => s.split("{" + x + "}").join(o[x]), t(k));
/** The pay page (site/start.js), in the language on the screen. */
const startAt = q => `/start?${q ? q + "&" : ""}lang=${L() ? "zh" : "en"}${HANT_PAGE ? "#script=hant" : ""}`;
document.querySelector(".prbtn")?.addEventListener("click", e => { e.currentTarget.href = startAt(""); });
/* ready plans: six named plans with their own counts, from plan/index.json. Each is a link to its guide; a press opens the plan itself (planAt). */
function mnReady(){
  const g = document.getElementById("rdG"), sec = document.getElementById("ready"); if (!g || !sec) return;
  if (!mnIdx) { if (!mnIdxP) mnIndex().then(j => { if (j) mnReady(); }); return; }
  const i = L(), items = (mnIdx.ready || []).slice(0, 6);
  if (items.length < 3) { sec.hidden = true; return; }
  g.innerHTML = items.map(r => { const c = mnIdx.cities.find(x => x[0] === r[0]); if (!c) return "";
    return `<a class="rd-c" href="/guides/${i ? "zh/" : ""}${r[0]}/${r[1]}.html" data-rc="${r[0]}" data-rk="${r[1]}"><b>${esc(mnFill("mn.title", {k: i ? mnKindName(r[1]) : mnCap(mnKindName(r[1])), c: c[1 + i]}))}</b><span>${mnFill("rd.n", {n: r[2], k: r[3]})}</span><span>${r[4] ? mnFill("rd.f", {f: esc(r[4])}) : t("rd.fv")}</span><i>${t("rd.go")}<span aria-hidden="true">→</span></i></a>`; }).join("");
}
document.getElementById("rdG")?.addEventListener("click", e => {
  const a = e.target.closest("a[data-rc]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); track("ready_plan_open", {city: a.dataset.rc, kind: a.dataset.rk});
  location.href = planAt("ready", a.dataset.rk, a.dataset.rc);
});
if (document.getElementById("st-hero") || document.getElementById("st-final")) {
  // the list of cities and kinds loads when the page is idle, and at the latest when the box is touched
  (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => mnIndex().then(() => mnReady()));
  // the first touch of a box fetches the plan's page too, so the answer is there as the button is let go
  const near = () => { whLoad(); if (near.done) return; near.done = true; for (const [href, as] of [[drFdaAt("/plan"), "document"], ["/plan.js", "script"], ["/plan.css", "style"], ["/media/plan/shop-shut.avif", "image"]]) { const l = document.createElement("link"); l.rel = "prefetch"; l.href = href; l.as = as; document.head.appendChild(l); } };
  ["sgI", "st-hero", "st-final"].forEach(id => { const el = document.getElementById(id); if (!el) return; el.addEventListener("focus", near, {once: true}); if (entered(el)) near(); });
}
// land10d: each partner card says what the partner does, once; the shared second sentence is gone
Object.assign(T.en, {"lf.k": "What Odelia does", "lf.more": "See all 16 services", "lf.h": "From the first permit to the last day.", "lf.sub": "Odelia works your side of the lease, for the whole life of a store. Nothing is filed, paid or sent without your approval.", "lf.1h": "Open", "lf.1p": "Every license a new store needs, on the agency's own form, filed in the right order.", "lf.2h": "Renew", "lf.2p": "Every expiry date watched, and each renewal prepared before it's due.", "lf.3h": "Inspections", "lf.3p": "The store made ready from the agency's own checklist, and every citation fixed.", "lf.4h": "Lease", "lf.4p": "Your lease read against your licenses, and every lease date on the calendar.", "lf.5h": "Repairs", "lf.5p": "Contractors whose licenses she checked, and a permit when the work needs one.", "lf.6h": "Rent and fees", "lf.6p": "Rent, royalties, agency fees and taxes on one calendar, with a warning before each.", "lf.7h": "Books", "lf.7p": "Sales, payroll and income read from your apps into the returns that depend on them.", "lf.8h": "Close or move", "lf.8p": "Every license cancelled or transferred in order, and the record for your deposit.", "za.k": "Athletes", "za.h": "Olympic medallist Zoe Atkin joins Placetta.", "za.d": "The halfpipe world champion and an Olympic medallist at Milano Cortina 2026, with our partner Tor Labs.", "za.s1": "World champion", "za.s1d": "Halfpipe, 2025", "za.s2": "Gold", "za.s2d": "X Games Aspen 2026", "za.s3": "Olympic medal", "za.s3d": "Milano Cortina 2026", "fc.l": "Security and compliance", "fc.soc": "SOC 2 Type I", "fc.csa": "CSA STAR Level 1", "fc.pci": "PCI DSS", "fc.gdpr": "GDPR", "fc.ai": "EU AI Act", "fc.st": "In progress"});
Object.assign(T.zh, {"lf.k": "Odelia 能做什麼", "lf.more": "查看全部 16 項服務", "lf.h": "從第一張許可，到最後一天。", "lf.sub": "在門店的整個生命週期裡，Odelia 站在您這一邊。未經您批准，絕不提交、付款或發送。", "lf.1h": "開店", "lf.1p": "新店所需的每項執照，用機構自己的表格填寫，按正確順序提交。", "lf.2h": "續期", "lf.2p": "盯住每個到期日，在到期前備好每項續期。", "lf.3h": "檢查", "lf.3p": "按機構自己的清單讓門店做好準備，並整改每一項被指出的問題。", "lf.4h": "租約", "lf.4p": "對照您的證照閱讀租約，並把租約上的每個日期記入日曆。", "lf.5h": "維修", "lf.5p": "找已核實執照的承包商，施工需要許可時一併辦理。", "lf.6h": "租金與規費", "lf.6p": "租金、特許權使用費、政府規費和稅款放在同一個日曆上，到期前提醒。", "lf.7h": "賬目", "lf.7p": "從您的應用讀取銷售、薪資和收入，填入相關的各項申報。", "lf.8h": "關店或遷址", "lf.8p": "按順序註銷或轉移每一項證照，並留存取回押金所需的記錄。", "za.k": "運動員", "za.h": "奧運獎牌得主 Zoe Atkin 加入快哉。", "za.d": "U 型場地世界冠軍、米蘭-科爾蒂納 2026 冬奧會獎牌得主，經由我們的合作伙伴 Tor Labs。", "za.s1": "世界冠軍", "za.s1d": "U 型場地，2025", "za.s2": "金牌", "za.s2d": "2026 阿斯彭 X Games", "za.s3": "奧運獎牌", "za.s3d": "米蘭-科爾蒂納 2026", "fc.l": "安全與合規", "fc.soc": "SOC 2 Type I", "fc.csa": "CSA STAR 一級", "fc.pci": "PCI DSS", "fc.gdpr": "GDPR", "fc.ai": "歐盟《人工智能法》", "fc.st": "進行中"});
Object.assign(T.en, {"th.loc": "Wuyi Mountains to San José", "th.aria": "The 8 licenses and permits, in order", "th.note": "A sample plan. Dates are estimates, not a guarantee.", "th.ap": "Approved by the {a}, {d}.", "th.rv": "In review at the {a}.",
 "th.0h": "You need 8 licenses and permits.", "th.0p": "From the state, the county and the city. I file them in order.", "th.1": "You can do business in California.", "th.2": "You can sell, and collect the sales tax.", "th.3": "The city knows you by name.", "th.4": "Your kitchen can be built.",
 "th.5": "The build-out can begin.", "th.6": "The lanterns can be lit.", "th.7": "Your sign goes up.", "th.8r": "Comes with the final inspection.", "th.8h": "Open in March 2027.", "th.8p": "All 8 are approved. I track every renewal from here."});
Object.assign(T.zh, {"th.loc": "從武夷山到聖何塞", "th.aria": "8 項執照和許可，按辦理順序", "th.note": "示例計劃。日期為預估，非承諾。", "th.ap": "{a}已於{d}批准。", "th.rv": "{a}審理中。",
 "th.0h": "您需要辦 8 項執照和許可。", "th.0p": "涉及州、縣、市三級，由我按順序申報。", "th.1": "可以在加州經營了。", "th.2": "可以銷售，並代收銷售稅。", "th.3": "市政府已為您登記在冊。", "th.4": "廚房可以動工了。",
 "th.5": "裝修可以開工了。", "th.6": "可以點燈了。", "th.7": "招牌掛起來。", "th.8r": "隨最終驗收簽發。", "th.8h": "2027 年 3 月開業。", "th.8p": "8 項全部獲批。此後的每一次續期，都由我來跟進。"});
Object.assign(T.en, {"app.fin": "All 8 are approved. Your projected opening is March 2027. I track every renewal from here."});
Object.assign(T.zh, {"app.fin": "8 項全部獲批。預計 2027 年 3 月開業。此後的每一次續期，都由我來跟進。"});
// Dec 7: the footer's question box (claude.com's "How can I help you today?", for permits; its answer is at the end)
Object.assign(T.en, {"fask.l": "Ask Odelia about permits and licenses", "fask.ph": "Which permits do you need?", "fask.go": "Send"});
Object.assign(T.zh, {"fask.l": "向 Odelia 諮詢許可和執照", "fask.ph": "需要辦哪些許可？", "fask.go": "發送"});
/* land15 (2026-12-03, the founder: "you should sell the dream to the buyer. buyers buy because they believe in the dream"):
   the hero leads with where the brand ends up, open in the cities its owner pictures, and Odelia is how. Nothing here
   promises a date or a count: every country works (docs/WORLD.md), and she files only on approval. */
Object.assign(T.en, { "hero.subm": "Pick the city. Odelia gets every license it takes to open there. You approve.", "lp99.demo": "Watch a store go from an idea to open."});
Object.assign(T.en, {"final.h": "<span class=\"l1\">Your next city is waiting.</span><span class=\"l2\">Hire Odelia.</span>"});
Object.assign(T.zh, {"final.h": "<span class=\"l1\">下一座城市在等您。</span><span class=\"l2\">讓 Odelia 加入您的團隊。</span>"});
Object.assign(T.zh, { "hero.subm": "選好城市，Odelia 辦好在當地開店所需的每一項執照。您只需確認。", "lp99.demo": "看一家門店從想法走到開業。"});
Object.assign(T.en, {"foot.store": "Open a store in the USA", "foot.tm": "US trademark", "foot.l1": "L-1 visa guide"});
Object.assign(T.zh, {"foot.store": "美國開店", "foot.tm": "美國商標註冊", "foot.l1": "L1簽證", "foot.pricing": "價格"});
// 2026-12-24: paying is one press from the plan and from the price (/start, docs/PRICING.md "Paying before an account")
Object.assign(T.en, {"q.goW": "Saved for {c}. We'll message you there. Nothing is filed without your approval.", "price.go": "Get the store plan", "price.free": "Or see your plan free first"});
Object.assign(T.zh, {"q.goW": "已保存：{c}。我們會通過微信聯繫您。未經您批准，不會提交任何申請。", "price.go": "開通門店方案", "price.free": "或先免費查看計劃"});
/* who it is for, said first (the founder, 2026-12-21: Chinese brands opening in the USA; 2026-12-27: that is said to the people it is true of).
   English speaks to any brand; Simplified to China's, Traditional to Hong Kong's and Macau's (scripts/hant.mjs BRANDS_OF), and each of the 33
   other languages to its own country's (scripts/i18n-own, more.json) */
Object.assign(T.en, { "hero.subm": "Built for brands opening in the USA. Copy.\u00a0Paste.\u00a0Open."});
Object.assign(T.zh, { "hero.subm": "<span class=\"keep\">專為港澳品牌出海美國而建，</span><span class=\"keep\">一次建成，處處開業。</span>"});
/* land25 (Dec 26): the first screen is one picture, one line, one box (the founder: "do it like Elon Musk and Peter Thiel").
   The headline's first words are the sign over the shop, and a visitor writes their own there; the box under it asks what and
   where, and the line and the count answer as it's typed. A visa and the FDA's renewal stand beside the box, each a press
   from its own page. Every word of theirs is what that page sells: src/visas/sell.ts (the lowest tier) and
   scripts/seo/fda.mjs, held by npm run test:seo. When the FDA's last renewal order is taken its door turns by itself into
   the registration's, for whoever missed the date (/fda-registration). */
Object.assign(T.en, {"ys.m1": "Nobody tells their grandchildren about a permit.", "ys.m2": "They tell them about the night the lights came on.", "ys.m3": "We do the permit. You get the night.", "ys.s1": "You can smell a yes.", "ys.s1p": "The first tray, before the street is awake.", "ys.s1n": "It took a health permit, an employer registration and workers' comp.", "ys.s2": "You can hear it down the block.", "ys.s2p": "Your friends on a wet sidewalk, louder than a stadium.", "ys.s2n": "It took a business license, a seller's permit, a health permit and a sign permit.", "ys.s3": "You can taste it.", "ys.s3p": "The first glass you pour after they let you back in.", "ys.s3n": "It took a health reinspection, a fire clearance and a renewed liquor license.", "ys.s4": "You can feel it.", "ys.s4p": "A high five at midnight, so hard it stings.", "ys.s4n": "It took a utility commission certificate, a federal right-of-way and an environmental review.", "ys.s5": "You can see it for miles.", "ys.s5p": "Three hundred red lights, blinking on all at once.", "ys.s5n": "It took FAA tower clearances, a state siting permit and a grid interconnection.", "ys.hear": "Hear it", "ys.five": "High five", "ys.5h": "One yes, or five thousand.", "ys.5p": "Every store, every license and every renewal on one list. She files, you approve. With 10 or more stores, every new license is included.", "ys.5l": "stores open", "ys.5a": "A wall of small forms. Each one turns over as a store opens, and together they become a photograph of a factory crew waving their caps", "ys.h": "Behind every form, somebody is waiting for a yes.", "ys.yes": "Yes.", "ys.a.harvest":"A girl on her father's shoulders holds up ears of corn in front of a combine at dusk, her mother laughing beside them", "ys.a.night":"A couple walks out of their new tea house on its first night, friends on both sides clapping and filming", "ys.a.family":"A mother blows a kiss from a car window beside her son, their lit shop behind them", "ys.a.factory":"Workers in hard hats cheer around a loading dock on a wet night", "ys.a.line":"Workers wave their caps as the first truck comes down a new assembly line", "ys.a.bakers":"Three bakers laugh over the first steaming trays of bread", "ys.a.miner":"A miner covers his face with both hands while his crew smiles around him", "ys.a.solar":"An engineer in a white hard hat dances in front of solar panels at night while two of her crew film her", "ys.a.drones":"Seven people around a laptop on a truck's tailgate cheer in the desert at night, small lights in formation above them", "ys.a.servers":"People in rain jackets laugh under umbrellas beside a wall of lit servers", "ys.a.license":"A woman laughs into her hand at a restaurant table with wine and a cake with one candle, as a man shows her the framed license", "ys.a.hands":"Two engineers in hard hats slap hands in front of a lit substation at night", "ys.a.wind":"Three muddy wind technicians cheer on a truck's tailgate, a row of red turbine lights on the dark horizon behind them", "ys.call": "Book a call", "ys.callp": "With a person", "foot.sd": "Open a friend's shop", "foot.why": "Why Placetta", "foot.run": "Run every store", "foot.onto": "The Permission Ontology", "foot.door": "When an inspector walks in", "foot.insp": "You're the inspector", "dh.i": "Or be the inspector for a minute", "dh.h": "The inspector is here.<br>You're not.", "dh.p": "Put this sign by the register. Whoever's on shift scans it. Their phone tells them what to do, says it in English for them, and calls you.", "dh.a": "Make my sign", "dh.t": "Tap it. The phone works.", "dh.ph": "A working phone: what your staff see when they scan the sign", "sg.you": "Your brand", "hero.h1": "open in every city you dream of.", "sg.in": "open in {c}.", "sg.hint": "Write your brand on the sign", "sg.send": "Send this to your partner", "sg.sent": "Link copied", "sg.logo": "Add your logo", "sg.letters": "Use letters instead", "sg.save": "Save the picture", "sg.saved": "Saved", "sg.nologo": "We couldn't find a logo in that file. Try a PNG.", "sg.hold": "Press and hold the picture to save it.", "sg.shut": "Close",
  "hero.how": "Odelia files each license, and you pay when it's approved.", "sg.n": "{what} takes {n} filings with {k} agencies there.", "sg.go": "See every license {what} needs there, free.", "sg.goit": "See every license it takes there, free.", "sg.ask": "Add what you're opening to see every license it takes.", "sg.city": "Add the city to see every license it takes.", "dr.see": "See my licenses", "dr.note.store": "Free list, no card. Then from $149 a store a month.",
  "dr.visa": "Get a visa", "dr.visap": "From $29", "dr.fda": "FDA renewal", "dr.fdue": "$99, by Dec 31", "dr.days": "$99, {n} days left", "dr.day": "$99, 1 day left", "dr.last": "$99, last day", "dr.reg": "FDA registration", "dr.regp": "$149",
  "pap.n": "Example: <b>{f}</b>, filled in by Odelia", "pap.one": "<b>{f}</b>, 1 of your {n} filings", "pap.yours": "<b>{f}</b>, with your store on it", "pap.light": "Light: examples", "pap.sign": "You sign here", "pap.name": "Your store's name", "pap.alt": "{f}, filled in by Odelia for a made-up tea house"});
Object.assign(T.zh, {"ys.m1": "沒有人會跟孫輩講起一張許可證。", "ys.m2": "他們講的，是燈亮起來的那個晚上。", "ys.m3": "許可證我們來辦，那個晚上歸您。", "ys.s1": "一聲“批了”，聞得到。", "ys.s1p": "整條街還沒醒，第一盤面包已經出爐。", "ys.s1n": "為了它，辦了衛生許可、僱主登記和工傷保險。", "ys.s2": "半條街外，都聽得到。", "ys.s2p": "雨後的人行道上，朋友們的掌聲比球場還響。", "ys.s2n": "為了它，辦了營業執照、銷售許可、衛生許可和招牌許可。", "ys.s3": "嘗得到。", "ys.s3p": "重新開門以後，您倒的第一杯酒。", "ys.s3n": "為了它，辦了衛生複檢、消防許可和續期的酒類執照。", "ys.s4": "摸得到。", "ys.s4p": "午夜的一次擊掌，響得手心發麻。", "ys.s4n": "為了它，辦了公用事業委員會許可、聯邦路權和環境審查。", "ys.s5": "幾英里外，都看得到。", "ys.s5p": "三百盞紅燈，同一刻亮起。", "ys.s5n": "為了它，辦了 FAA 高塔許可、州選址許可和電網併網。", "ys.hear": "聽一聽", "ys.five": "擊個掌", "ys.5h": "一句“批了”，或者五千句。", "ys.5p": "每家門店、每項執照、每次續期，都在一張清單上。她來提交，您來批准。門店滿 10 家，新執照全部包含在內。", "ys.5l": "家門店開業", "ys.5a": "一面由小表格拼成的牆：每開一家店，就翻過一張，最後合成一張照片，工廠裡的工人們揮著帽子", "ys.h": "<span class=\"keep\">每張表格背後，</span><span class=\"keep\">都有人在等一句<span class=\"keep\">“批了”。</span></span>", "ys.yes": "批了。", "ys.a.harvest":"黃昏時分，女孩騎在父親肩上，在收割機前舉起玉米，母親在一旁大笑", "ys.a.night":"一對夫妻在開業第一晚走出自己的新茶館，兩旁的朋友又鼓掌又拍照", "ys.a.family":"母親在車窗邊送出一個飛吻，兒子在她身旁，身後是他們亮著燈的店", "ys.a.factory":"下雨的夜裡，戴安全帽的工人們在裝卸口旁歡呼", "ys.a.line":"第一輛車駛下新生產線，工人們揮舞著帽子", "ys.a.bakers":"三位麵包師圍著第一盤冒著熱氣的麵包大笑", "ys.a.miner":"一名礦工雙手捂著臉，身邊的工友都在笑", "ys.a.solar":"戴白色安全帽的工程師夜裡在太陽能板前跳舞，兩名同事在拍她", "ys.a.drones":"沙漠的夜裡，七個人圍著皮卡尾板上的電腦歡呼，頭頂是排成隊形的點點燈光", "ys.a.servers":"人們穿著雨衣、撐著傘，在一排亮著燈的服務器旁大笑", "ys.a.license":"餐桌上有酒和插著一支蠟燭的蛋糕，女人捂著嘴笑，男人給她看裝了框的執照", "ys.a.hands":"夜裡，兩名戴安全帽的工程師在亮著燈的變電站前擊掌", "ys.a.wind":"三名滿身泥點的風機技師坐在皮卡尾板上歡呼，身後漆黑的地平線上是一排紅色的風機燈", "ys.call": "預約通話", "ys.callp": "真人接聽", "foot.sd": "替朋友開一家店", "foot.why": "為什麼是快哉", "foot.run": "管好每家店", "foot.onto": "准入本體", "foot.door": "檢查員來了怎麼辦", "foot.insp": "你是檢查員", "dh.i": "也可以當一分鐘檢查員", "dh.h": "檢查員來了，<br>您卻不在店裡。", "dh.p": "把這張標牌貼在收銀臺旁。誰當班，誰掃一掃：手機會一步步告訴他怎麼做，替他說英文，再打給您。", "dh.a": "製作我的標牌", "dh.t": "點點看，這部手機能用。", "dh.ph": "一部可以操作的手機：員工掃碼後看到的畫面", "sg.you": "您的品牌", "hero.h1": "開到您想去的每一座城市。", "sg.in": "開到{c}。", "sg.hint": "在招牌上寫下您的品牌", "sg.send": "發給合夥人看看", "sg.sent": "鏈接已複製", "sg.logo": "放上您的標誌", "sg.letters": "改用文字", "sg.save": "保存圖片", "sg.saved": "已保存", "sg.nologo": "沒能從這個文件裡認出標誌，換一張 PNG 試試。", "sg.hold": "長按圖片即可保存。", "sg.shut": "關閉",
  "hero.how": "<span class=\"keep\">每一項執照都由 Odelia 辦理，</span><span class=\"keep\">獲批後才收取該項費用。</span>", "sg.n": "<span class=\"keep\">在當地開{what}，</span><span class=\"keep\">需向 {k} 個機構辦理 {n} 項申請。</span>", "sg.go": "<span class=\"keep\">在當地經營{what}需要哪些執照，</span><span class=\"keep\">點一下就能看到，免費。</span>", "sg.goit": "<span class=\"keep\">在當地開業需要哪些執照，</span><span class=\"keep\">點一下就能看到，免費。</span>", "sg.ask": "<span class=\"keep\">再寫上您要開什麼店，</span><span class=\"keep\">就能看到需要辦的每一項執照。</span>", "sg.city": "<span class=\"keep\">再寫上城市，</span><span class=\"keep\">就能看到需要辦的每一項執照。</span>", "dr.see": "查看所需執照", "dr.note.store": "清單免費，無需銀行卡。之後每店每月 149 美元起。",
  "dr.visa": "辦簽證", "dr.visap": "29 美元起", "dr.fda": "FDA 續期", "dr.fdue": "99 美元，年底截止", "dr.days": "99 美元，剩 {n} 天", "dr.day": "99 美元，剩 1 天", "dr.last": "99 美元，今天截止", "dr.reg": "FDA 註冊", "dr.regp": "149 美元",
  "pap.n": "示例：<b>{f}</b>，由 Odelia 填寫", "pap.one": "<b>{f}</b>，您 {n} 項申請之一", "pap.yours": "<b>{f}</b>，已寫上您的店", "pap.light": "淺色為示例", "pap.sign": "您在此簽字", "pap.name": "您的店名", "pap.alt": "{f}，由 Odelia 為一家虛構的茶館填寫"});

/* ============ the meter: what waiting costs, on the visitor's own rent (2026-12-27; a part of its own since 2026-12-30: the founder, "more urgent and fomo and aggressive") ============
   They say when they mean to start, and a landlord's receipt prints a line for every day until then while the number over it runs up; then it goes on at the rent's real speed for as long as
   the page is open. The one way to make it small is to start today. Every number is the visitor's own rent times days (a thirtieth of the month each), or one of our published prices. */
Object.assign(T.en, {"rt.h": "Your landlord just got paid. <em>You didn't.</em>", "rt.l": "My rent is", "rt.m": "a month.", "rt.q": "When will you start?", "rt.w0": "Today", "rt.w1": "Next week", "rt.w2": "Next month", "rt.w3": "In 3 months",
  "rt.d0": "is all that waiting has cost you. Start today and it stops there.", "rt.d7": "is what waiting until next week costs you. {p}", "rt.d30": "is what waiting until next month costs you. {p}", "rt.d90": "is what waiting 3 months costs you. {p}",
  "rt.py": "That's {n} years of Placetta.", "rt.p1": "That's a year of Placetta.", "rt.pm": "That's {n} months of Placetta.", "rt.p0": "Placetta is $4.08 a day.",
  "rt.go": "Stop the meter", "rt.x": "<b>{n} days left</b> to keep $149 licenses: get the store plan by January 31. $199 from February 1.", "rt.x1": "<b>Last day</b> to keep $149 licenses: get the store plan today. $199 from February 1.",
  "rt.f": 'Restaurant permits <a href="https://merchants.doordash.com/en-us/blog/opening-a-restaurant" target="_blank" rel="noopener">can take 3 to 6 months</a>. Yours start the day you file.',
  "rt.r1": "Rent on a closed store", "rt.r2": "Paid to: your landlord", "rt.r3": "Rent {v}", "rt.r4": "Sales $0", "rt.r5": "Total rent", "rt.r6": "Total sales", "rt.r7": "Thank you for waiting", "rt.r8": "Days waited", "rt.r9": "Nothing more to print"});
Object.assign(T.zh, {"rt.h": "房東剛收了錢。<em>您還沒開張。</em>", "rt.l": "我的房租是每月", "rt.m": "。", "rt.q": "您打算什麼時候開始？", "rt.w0": "今天", "rt.w1": "下週", "rt.w2": "下個月", "rt.w3": "三個月後",
  "rt.d0": "是等待至今的全部代價。今天開始，就停在這裡。", "rt.d7": "是等到下週的代價。{p}", "rt.d30": "是等到下個月的代價。{p}", "rt.d90": "是再等三個月的代價。{p}",
  "rt.py": "夠用 {n} 年快哉。", "rt.p1": "夠用一年快哉。", "rt.pm": "夠用 {n} 個月快哉。", "rt.p0": "快哉一天只要 $4.08。",
  "rt.go": "讓它停下", "rt.x": "<b>還剩 {n} 天</b>：1 月 31 日前開通門店方案，每張執照一直是 149 美元；2 月 1 日起 199 美元。", "rt.x1": "<b>最後一天</b>：今天開通門店方案，每張執照一直是 149 美元；2 月 1 日起 199 美元。",
  "rt.f": '餐廳許可<a href="https://merchants.doordash.com/en-us/blog/opening-a-restaurant" target="_blank" rel="noopener">可能要辦 3 至 6 個月</a>，從您遞交的那天算起。',
  "rt.r1": "空店房租", "rt.r2": "付給：您的房東", "rt.r3": "房租 {v}", "rt.r4": "營業額 $0", "rt.r5": "房租合計", "rt.r6": "營業額合計", "rt.r7": "感謝您的等待", "rt.r8": "等待天數", "rt.r9": "沒有要打印的了"});
(() => {
  const at = id => document.getElementById(id), box = at("rent"), rent = at("rtR"), n = at("rtN"), d = at("rtD"), P = at("rtP"), roll = at("rtRoll"), pile = at("rtPile"), go = at("rtGo"), x = at("rtX"), days = at("rtG"); if (!box || !rent) return;
  const LH = 26, LEAF = 150, YEAR = 1490, usd = v => "$" + Math.round(v).toLocaleString("en-US"), calm = matchMedia("(prefers-reduced-motion:reduce)"), put = (tag, c, ...kids) => { const e = document.createElement(tag); if (c) e.className = c; e.append(...kids); return e; };
  const said = () => Math.min(999999, +rent.value.replace(/\D/g, "") || 0), picked = () => +days.querySelector("input:checked").value;   // a browser puts back what was typed before a reload
  let month = said(), wait = picked(), p = 0, near = false, ran = false, off = false, raf = 0, t0 = 0, last = 0, H = 0, W = 0;
  const cost = () => month / 30 * wait, live = () => month / 30 / 86400 * performance.now() / 1000, ease = v => v < .5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2, long = () => wait > 40 ? 5200 : wait > 10 ? 3200 : wait ? 1300 : 500;
  const show = v => { const c = Math.floor(v * 1e4 + 1e-6), f = String(c % 1e4).padStart(4, "0"), s = "$" + Math.floor(c / 1e4).toLocaleString("en-US") + "." + f.slice(0, 2); if (n.firstChild.data !== s) { n.firstChild.data = s; n.style.setProperty("--n", s.length + 1); } n.lastChild.textContent = f.slice(2); };
  const say = () => { const c = cost(), y = Math.floor(c / YEAR), m = Math.floor(c / 149), left = Math.ceil((Date.parse(x.dataset.until) - Date.now()) / 864e5);
    d.textContent = t("rt.d" + wait).replace("{p}", y > 1 ? t("rt.py").replace("{n}", y) : y === 1 ? t("rt.p1") : m > 1 ? t("rt.pm").replace("{n}", m) : t("rt.p0"));
    x.hidden = left < 1; x.innerHTML = left === 1 ? t("rt.x1") : t("rt.x").replace("{n}", left); go.href = L() ? "/start?lang=zh" : "/start"; };
  // the paper: the first line printed is the one nearest the floor
  const paper = () => {
    const row = (...a) => put("p", "", ...a.map(s => put("span", "", s))), sum = (a, b) => put("p", "t", put("b", "", a), put("b", "", b)), day = i => { const d = new Date(Date.now() + (i + 1) * 864e5).toLocaleDateString(L() ? "zh-CN" : "en-US", {weekday: "short", month: "short", day: "numeric"}); return document.documentElement.lang === "zh-Hant" ? d.replace("\u5468", "\u9031") : d; /* one browser's zh-TW puts a space before the day of the week and another's doesn't */ }, one = t("rt.r3").replace("{v}", usd(month / 30));
    const top = wait ? [sum(t("rt.r5"), usd(cost())), sum(t("rt.r6"), "$0"), put("p", "", t("rt.r7"))] : [sum(t("rt.r5"), "$0"), sum(t("rt.r8"), "0"), put("p", "", t("rt.r9"))], rows = []; for (let i = wait - 1; i >= 0; i--) rows.push(row(day(i), one, t("rt.r4")));
    roll.replaceChildren(put("i", "gap"), ...top, put("i", "gap"), ...rows, ...(rows.length ? [put("i", "gap")] : []), put("p", "", t("rt.r2")), put("p", "t", put("b", "", t("rt.r1"))), put("i", "gap")); H = roll.offsetHeight; W = roll.parentElement.clientHeight; pile.replaceChildren();
  };
  const draw = () => { const out = p >= 1 ? H : Math.min(H, (Math.floor(ease(p) * H / LH) + Math.min(1, ease(p) * H / LH % 1 * 1.6)) * LH), k = Math.min(15, Math.ceil((out - W) / LEAF)); roll.style.transform = `translateY(${(out - H).toFixed(1)}px)`; P.style.setProperty("--out", `${Math.max(0, Math.min(out, W) - 7 + Math.max(0, k) * 5).toFixed(0)}px`); while (pile.children.length < k) pile.append(put("i")); show(cost() * ease(p) + live()); };
  const beat = now => { raf = 0; if (off || !near || document.hidden) return; if (p < 1) { p = t0 ? Math.min(1, (now - t0) / long()) : 0; draw(); } else if (now - last > 70) { last = now; show(cost() + live()); } if (!t0) t0 = now; raf = requestAnimationFrame(beat); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(beat); };
  const print = () => { ran = true; say(); if (calm.matches) { p = 1; paper(); draw(); return; } const old = roll.cloneNode(true); if (p > 0) { old.removeAttribute("id"); old.classList.add("off"); roll.after(old); setTimeout(() => old.remove(), 420); } paper(); p = t0 = 0; draw(); wake(); };
  rent.addEventListener("input", () => { month = said(); const q = rent.value.length - rent.selectionStart; rent.value = month ? month.toLocaleString("en-US") : ""; const to = Math.max(0, rent.value.length - q); rent.setSelectionRange(to, to); say(); paper(); p = 1; draw(); });
  rent.addEventListener("change", () => track("wait_rent", {rent: Math.round(month / 1000) * 1000}));
  days.addEventListener("change", () => { wait = picked(); print(); track("wait_when", {days: wait}); });
  // pressed: the paper is torn off, the number stops, and the page goes where the button says
  go.addEventListener("click", e => { if (calm.matches || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); off = true; roll.classList.add("off"); setTimeout(() => { location.href = go.href; }, 340); });
  addEventListener("pageshow", e => { if (e.persisted) { off = false; roll.classList.remove("off"); wake(); } }); document.addEventListener("visibilitychange", () => { if (near) wake(); });
  say(); paper(); if (calm.matches) { p = 1; draw(); setInterval(() => { if (near && !document.hidden) show(cost() + live()); }, 1000); } else { p = 0; draw(); show(cost() + live()); }
  new MutationObserver(() => { say(); paper(); if (ran) p = 1; draw(); }).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});
  new IntersectionObserver(es => { const e = es[es.length - 1]; near = e.isIntersecting; if (near && !calm.matches) { if (ran) wake(); else print(); } }, {rootMargin: "0px 0px -42% 0px"}).observe(box);
  addEventListener("resize", () => { W = roll.parentElement.clientHeight; if (ran) draw(); });
})();
/* ============ take hold of it (2026-12-30): the words of the parts loaded by touch.js, each when it's near: the shop cut in half (cut.js) ============ */
// the scale's reviews (#doubt) are the customers' own words, from the page's one list of them. They are put in as the page starts, so that part has its height before anybody is near it; without a quote on a doubt the other three weights still do it
const doubtWords = () => document.querySelectorAll("[data-wg-quote]").forEach(e => { const i = L() ? 1 : 0, q = TS.find(x => x.n === e.dataset.wgQuote); if (!q) { e.remove(); return; }
  e.querySelector("div").innerHTML = `<blockquote>\u201c${esc(q.q[i])}\u201d</blockquote><p class="wg-by">${q.ph ? `<span class="tsav" aria-hidden="true" style="background-image:url('/${q.ph}')"></span>` : ""}<span><b>${esc(q.n)}</b>, ${esc(q.rl[i])}</span></p>`; });
doubtWords(); window.placettaPage = {t, L, track, uuid, esc, send: sendLead, quotes: () => TS, reviews: doubtWords};
Object.assign(T.en, {"ct.c.new-york-city": "New York City", "ct.c.los-angeles": "Los Angeles", "ct.c.houston": "Houston", "ct.c.san-francisco": "San Francisco", "ct.c.san-jose": "San Jose", "ct.c.chicago": "Chicago", "ct.c.seattle": "Seattle", "ct.c.boston": "Boston", "ct.c.miami": "Miami", "ct.c.dallas": "Dallas", "ct.c.austin": "Austin", "ct.c.washington-dc": "Washington, DC", "ct.c.atlanta": "Atlanta", "ct.c.philadelphia": "Philadelphia", "ct.c.las-vegas": "Las Vegas", "ct.c.san-antonio": "San Antonio", "ct.c.tampa": "Tampa", "ct.c.san-diego": "San Diego", "ct.c.irvine": "Irvine", "ct.c.orlando": "Orlando", "ct.c.fort-worth": "Fort Worth", "ct.c.phoenix": "Phoenix", "ct.c.oakland": "Oakland", "ct.c.sacramento": "Sacramento", "ct.c.portland": "Portland", "ct.c.plano": "Plano", "ct.c.arlington": "Arlington", "ct.c.fairfax-county": "Fairfax County", "ct.c.edison": "Edison", "ct.c.jersey-city": "Jersey City", "ct.c.denver": "Denver", "ct.c.minneapolis": "Minneapolis", "ct.c.columbus": "Columbus", "ct.c.fremont": "Fremont", "ct.c.cupertino": "Cupertino", "ct.c.milpitas": "Milpitas", "ct.c.daly-city": "Daly City", "ct.c.palo-alto": "Palo Alto", "ct.c.arcadia": "Arcadia", "ct.c.alhambra": "Alhambra", "ct.c.torrance": "Torrance", "ct.c.glendale": "Glendale", "ct.c.san-gabriel": "San Gabriel", "ct.c.san-mateo": "San Mateo", "ct.c.fort-lee": "Fort Lee", "ct.c.sugar-land": "Sugar Land", "ct.c.duluth": "Duluth", "ct.c.henderson": "Henderson", "ct.c.bellevue": "Bellevue", "ct.c.quincy": "Quincy", "ct.c.rockville": "Rockville", "ct.c.salt-lake-city": "Salt Lake City", "ct.h": "What is a coffee shop made of?", "ct.ho": "Paper. Mostly paper.", "ct.s": "Oak, steel, glass, coffee. And one thing nobody mentions until you've signed the lease.", "ct.so1": "Everything you'd photograph is on top. Underneath:", "ct.so2": "filings with", "ct.so3": "agencies. Pull one out and read it.", "ct.m1": "Mine is a", "ct.m2": "in", "ct.mk": "What you're opening", "ct.mc": "The city", "ct.alt": "A coffee shop with its front cut away, standing on a stack of paper taller than itself", "ct.list": "What it stands on, the last filing first", "ct.t1": "Coffee shop, San Francisco", "ct.t2": "Oak, steel, glass, coffee", "ct.t3": "and one material not listed", "ct.n1": "A rendering.", "ct.n2": "The filings, fees and agencies are real.", "ct.lf": "Federal", "ct.ls": "State", "ct.ll": "City or county", "ct.go": "Cut it open", "ct.back": "Put it back", "ct.page": "The agency's own page", "ct.fee": "Fee", "ct.time": "Time", "ct.renews": "Renews", "ct.up": "The one above", "ct.down": "The one below", "ct.one": "That was one. {n} to go, or none: Odelia does all of them.", "ct.more": "That's {r}. {n} to go, or none: Odelia does all of them.", "ct.all": "You read every one. Most owners never want to again.", "ct.k.coffee-shop": "coffee shop", "ct.k.milk-tea-shop": "milk tea shop", "ct.k.bakery": "bakery", "ct.k.dessert-shop": "dessert shop", "ct.k.restaurant": "restaurant"});
Object.assign(T.zh, {"ct.c.new-york-city": "紐約市", "ct.c.los-angeles": "洛杉磯", "ct.c.houston": "休斯頓", "ct.c.san-francisco": "舊金山", "ct.c.san-jose": "聖何塞", "ct.c.chicago": "芝加哥", "ct.c.seattle": "西雅圖", "ct.c.boston": "波士頓", "ct.c.miami": "邁阿密", "ct.c.dallas": "達拉斯", "ct.c.austin": "奧斯汀", "ct.c.washington-dc": "華盛頓特區", "ct.c.atlanta": "亞特蘭大", "ct.c.philadelphia": "費城", "ct.c.las-vegas": "拉斯維加斯", "ct.c.san-antonio": "聖安東尼奧", "ct.c.tampa": "坦帕", "ct.c.san-diego": "聖地亞哥", "ct.c.irvine": "爾灣", "ct.c.orlando": "奧蘭多", "ct.c.fort-worth": "沃斯堡", "ct.c.phoenix": "鳳凰城", "ct.c.oakland": "奧克蘭（加州）", "ct.c.sacramento": "薩克拉門託", "ct.c.portland": "波特蘭", "ct.c.plano": "普萊諾", "ct.c.arlington": "阿靈頓", "ct.c.fairfax-county": "費爾法克斯縣", "ct.c.edison": "愛迪生", "ct.c.jersey-city": "澤西市", "ct.c.denver": "丹佛", "ct.c.minneapolis": "明尼阿波利斯", "ct.c.columbus": "哥倫布", "ct.c.fremont": "弗裡蒙特", "ct.c.cupertino": "庫比蒂諾", "ct.c.milpitas": "米爾皮塔斯", "ct.c.daly-city": "戴利城", "ct.c.palo-alto": "帕洛阿爾託", "ct.c.arcadia": "阿凱迪亞", "ct.c.alhambra": "阿罕布拉", "ct.c.torrance": "託倫斯", "ct.c.glendale": "格倫代爾", "ct.c.san-gabriel": "聖蓋博", "ct.c.san-mateo": "聖馬特奧", "ct.c.fort-lee": "李堡", "ct.c.sugar-land": "糖城", "ct.c.duluth": "德盧斯", "ct.c.henderson": "亨德森", "ct.c.bellevue": "貝爾維尤", "ct.c.quincy": "昆西", "ct.c.rockville": "羅克維爾", "ct.c.salt-lake-city": "鹽湖城", "ct.h": "一家咖啡店，是什麼做的？", "ct.ho": "紙。主要是紙。", "ct.s": "橡木、鋼、玻璃、咖啡。還有一樣，簽了租約才有人告訴您。", "ct.so1": "拍照會拍到的，都在上面。下面是", "ct.so2": "項申報，來自", "ct.so3": "個機構。抽出一張看看。", "ct.m1": "我要開一家", "ct.m2": "，在", "ct.mk": "您要開什麼店", "ct.mc": "城市", "ct.alt": "一家被切去正面的咖啡店，立在一摞比它還高的紙上", "ct.list": "它立在什麼上面，最後辦的在最前", "ct.t1": "咖啡店，舊金山", "ct.t2": "橡木、鋼、玻璃、咖啡", "ct.t3": "另有一種材料未列出", "ct.n1": "效果圖。", "ct.n2": "申報、費用和機構都是真的。", "ct.lf": "聯邦", "ct.ls": "州", "ct.ll": "市或縣", "ct.go": "切開看看", "ct.back": "裝回去", "ct.page": "機構官網原頁", "ct.fee": "費用", "ct.time": "用時", "ct.renews": "續期", "ct.up": "上一張", "ct.down": "下一張", "ct.one": "這是一張，還剩 {n} 張。也可以一張都不看：全交給 Odelia。", "ct.more": "看了 {r} 張，還剩 {n} 張。也可以不看了：全交給 Odelia。", "ct.all": "您全看完了。多數店主再也不想看第二遍。", "ct.k.coffee-shop": "咖啡店", "ct.k.milk-tea-shop": "奶茶店", "ct.k.bakery": "烘焙店", "ct.k.dessert-shop": "甜品店", "ct.k.restaurant": "餐廳"});
/* one yes sets off the next (fall.js), and the wall that comes down (pull.js) */
Object.assign(T.en, {"fl.h": "Open without filling in a single form.", "fl.s": "The way we do it had no name, so we gave it one.", "fl.n": "The Yesfall", "fl.d": "One yes sets off the next, until your lights come on.", "fl.go": "Say yes", "fl.goa": "Say yes, and watch the line fall", "fl.on": "Yes.", "fl.end": "Open.", "fl.again": "Again", "fl.1h": "Found", "fl.1p": "Nobody hands you the list. Odelia builds it from your address: what the federal government, your state, your county and your city each ask of it, on their own pages.", "fl.2h": "Filled", "fl.2p": "Every form asks the same things in a different order. You answer once, and she writes it on all of them. Your signature and Social Security number stay yours to write.", "fl.3h": "Stood in line", "fl.3p": "Some can't go in until another is approved. She reads which from the agencies' own rules. The ones that wait for nobody go first, together.", "fl.4h": "Tipped", "fl.4p": "The weeks go in the gaps: one approval comes, and the next form is still in a drawer. Here it's already filled. When one is approved, the next comes up for your yes.", "fl.x": "A rendering. The line in it is a coffee shop's in San Francisco. You approve every filing before it goes in, and each agency takes its own time.", "fl.alt0": "Fifteen government forms standing in line on a wet street at night, like dominoes, up to the door of a dark coffee shop", "fl.alt1": "The forms lie where they fell, each one marked Yes, and the coffee shop at the end of them is lit", "pl.h": "This is what opening a shop looks like from the inside.", "pl.ho": "None of that was ever your job.", "pl.pull": "Pull", "pl.pa": "Pull the string and take it all down", "pl.again": "Put it back up", "pl.th1": "By hand", "pl.th2": "With Odelia", "pl.c0": "ours (soon)", "pl.c1": "ours.", "pl.alt0": "A shop with paper over its windows", "pl.alt1": "The same shop, open and lit", "pl.b1": "Which one goes first??", "pl.a1": "Every one in order, before you sign up.", "pl.b2": "My phone number. For the 15th time.", "pl.a2": "You type it once.", "pl.b3": "On hold since 2:10", "pl.a3": "She makes the call. You get the answer.", "pl.b4": "Window 9, then 4, then 9 again", "pl.a4": "One page, with every agency on it.", "pl.b5": "Returned. Start over.", "pl.a5": "Checked before it goes in. If the mistake is ours, we pay for it.", "pl.b6": "Opening March 1. April 15. June??", "pl.a6": "You see what it's waiting for, and who has it.", "pl.o": "Opening", "pl.o1": "March 1", "pl.o2": "April 15", "pl.o3": "June??", "pl.f": "15 times: a coffee shop's forms in Los Angeles, counted."});
Object.assign(T.zh, {"fl.h": "一張表都不用填，就能開業。", "fl.s": "這套辦法本來沒有名字，我們給它起了一個。", "fl.n": "關關過", "fl.d": "別人關關難過，您關關過：一關批了，下一關就接上，直到您的燈亮。", "fl.go": "點個頭", "fl.goa": "點個頭，看它們一關接一關", "fl.on": "批了。", "fl.end": "開業。", "fl.again": "再來一次", "fl.1h": "找齊", "fl.1p": "沒有人會給您一份清單。Odelia 從您的地址查起：聯邦、州、縣、市各要什麼，都以他們自己的網頁為準。", "fl.2h": "填好", "fl.2p": "每張表問的都差不多，只是換了順序。您答一遍，她寫到每一張上。簽名和社會安全號，留給您自己寫。", "fl.3h": "排好隊", "fl.3p": "有些要等另一項批下來才能遞。她按各機構自己的規定排先後，不用等的先走，一起走。", "fl.4h": "一推", "fl.4p": "時間都耗在空檔裡：一項批了，下一張表還在抽屜裡。在這裡，它早就填好了。一項批下來，下一項就來請您點頭。", "fl.x": "效果圖。圖中排隊的，是舊金山一家咖啡店要辦的手續。每一項都由您點頭才遞交，各機構按自己的進度審批。", "fl.alt0": "十五張政府表格像多米諾骨牌一樣，在雨後的夜街上一路排到一家黑著燈的咖啡店門口", "fl.alt1": "表格倒了一路，每一張上都寫著 Yes，盡頭的咖啡店亮了", "pl.h": "開一家店，從裡面看是這樣的。", "pl.ho": "這些事，本來就不該您來做。", "pl.pull": "拉一下", "pl.pa": "拉一下繩子，把它們全拿下來", "pl.again": "再貼回去", "pl.th1": "自己辦", "pl.th2": "交給 Odelia", "pl.c0": "我們的店（快了）", "pl.c1": "我們的店。", "pl.alt0": "一家櫥窗糊著紙的店", "pl.alt1": "同一家店，開著，亮著燈", "pl.b1": "到底先辦​哪一個？？", "pl.a1": "先後都排好，註冊之前就能看。", "pl.b2": "又填電話，​第 15 遍了", "pl.a2": "只填一遍。", "pl.b3": "2:10 打的，​還在等", "pl.a3": "電話她來打，答覆給您。", "pl.b4": "9 號窗，​4 號窗，​又回 9 號窗", "pl.a4": "一個頁面，所有機構都在。", "pl.b5": "退回，​重來", "pl.a5": "遞交前先檢查。錯在我們，費用我們出。", "pl.b6": "開業：3 月 1 日、​4 月 15 日、​6 月？？", "pl.a6": "在等什麼、在誰手裡，隨時看得到。", "pl.o": "開業", "pl.o1": "3 月 1 日", "pl.o2": "4 月 15 日", "pl.o3": "6 月？？", "pl.f": "15 遍：洛杉磯一家咖啡店的全部表格，逐項數的。"});
/* a phone from one day soon (soon.js) */
Object.assign(T.en, {"sn.h": "Nobody reads a roadmap. Everybody reads these.", "sn.s": "What we're building next. None of it is for sale yet, and none of it has a date.", "sn.d": "One day soon", "sn.now": "now", "sn.1h": "Your trip to Houston", "sn.1p": "Your inspector comes Tuesday. I found a flight, and a room near the shop.", "sn.1w": "Flights and hotels, booked around your inspections.", "sn.2h": "Your container", "sn.2p": "The ovens left Ningbo this morning. The customs papers are ready for you.", "sn.2w": "Freight, from the factory's door to yours.", "sn.3h": "Noodles", "sn.3p": "Three makers can deliver every week. Here are their prices, side by side.", "sn.3w": "Suppliers, found and compared.", "sn.4h": "City hall", "sn.4p": "The permit office took an early look at your plans. Nothing to correct.", "sn.4w": "The city sees your plans before you file.", "sn.5h": "Opening night", "sn.5p": "A caterer, a photographer and a band, all licensed, all free on the 14th.", "sn.5w": "Local pros for any job, their licenses checked.", "sn.go": "Tell me first", "sn.on": "You'll hear first", "sn.q": "Where should we tell you?", "sn.ph": "you@company.com", "sn.b": "Tell me first", "sn.w": "One moment…", "sn.ok": "Done. One email when it's ready, and nothing before.", "sn.bad": "That doesn't look like an email address.", "sn.err": "That didn't go through. Please try again.", "sn.n": "One email when it's ready. Nothing else.", "sn.l": "What we're building next", "sn.no": "Never mind"});
Object.assign(T.zh, {"sn.h": "沒人看產品規劃。​人人都看這個。", "sn.s": "這是我們接下來要做的。都還沒開賣，也都沒定日期。", "sn.d": "不久後的一天", "sn.now": "現在", "sn.1h": "去休斯敦的行程", "sn.1p": "檢查員週二來。航班找好了，酒店就在店附近。", "sn.1w": "機票和酒店，按您的驗收日期來訂。", "sn.2h": "您的貨櫃", "sn.2p": "烤箱今早從寧波出發了。報關文件備好了，等您簽字。", "sn.2w": "貨運，從工廠門口到您門口。", "sn.3h": "麵條", "sn.3p": "三家麵條廠每週都能送貨。價格放在一起了，您比一比。", "sn.3w": "幫您找供應商，幫您比價。", "sn.4h": "市政廳", "sn.4p": "許可辦公室提前看過您的圖紙了，沒有要改的。", "sn.4w": "圖紙遞交之前，先請市裡看一遍。", "sn.5h": "開業那晚", "sn.5p": "餐飲、攝影、樂隊，14 號都有空，執照都查過了。", "sn.5w": "各行各業的本地師傅，執照都查過。", "sn.go": "先告訴我", "sn.on": "會先告訴您", "sn.q": "通知發到哪裡？", "sn.ph": "郵箱或微信號", "sn.b": "先告訴我", "sn.w": "請稍候…", "sn.ok": "好了。做好了發您一條，之前不打擾。", "sn.bad": "這不像郵箱或微信號。", "sn.err": "沒有發送成功，請再試一次。", "sn.n": "做好了發您一條，別的不發。", "sn.l": "我們接下來要做的", "sn.no": "算了"});
Object.assign(T.en, {"foot.stuck": "Waiting on a permit?", "foot.empty": "That empty shop"});
Object.assign(T.zh, {"foot.stuck": "還在等許可？", "foot.empty": "那間空鋪子"});
/* what a country runs on (country.js) */
Object.assign(T.en, {"cy.h": "Somebody had to say yes to all of it.", "cy.s": "Sixteen things a country can't switch off. Every one of them waited on a permit first.", "cy.p": "A shop or a shipyard, it's the same three things: find the rule, fill in the form, get the yes.", "cy.g": "For government", "cy.e": "For enterprise", "cy.n": "Photographs of real places, from Unsplash. None of them is a customer. Each permit is one such a project needs, and links to the rule.", "cy.nuclear": "Nuclear power", "cy.nuclearp": "A license from the Nuclear Regulatory Commission", "cy.government": "Government", "cy.governmentp": "An environmental review, before a federal project starts", "cy.data": "Data centers", "cy.datap": "An air permit for the backup generators", "cy.port": "Ports", "cy.portp": "An Army Corps permit to build on the water", "cy.farm": "Farms", "cy.farmp": "A labor certification, to bring in a crew for the harvest", "cy.grid": "The grid", "cy.gridp": "An agreement to interconnect", "cy.rescue": "Fire and rescue", "cy.rescuep": "A radio license from the FCC", "cy.dam": "Dams", "cy.damp": "A federal license to make power", "cy.telecom": "Satellites", "cy.telecomp": "An FCC license to transmit", "cy.mining": "Mining", "cy.miningp": "A plan of operations, approved before the digging", "cy.steel": "Steel", "cy.steelp": "A permit to operate, under the Clean Air Act", "cy.hospital": "Hospitals", "cy.hospitalp": "A state license, before the first patient", "cy.defense": "Defense", "cy.defensep": "Registration with the State Department", "cy.water": "Clean water", "cy.waterp": "A discharge permit, under the Clean Water Act", "cy.bank": "Banks", "cy.bankp": "A charter and deposit insurance, before the doors open", "cy.chemicals": "Chemicals", "cy.chemicalsp": "A risk management plan, filed with the EPA"});
Object.assign(T.zh, {"cy.h": "這一切，都等過一次點頭。", "cy.s": "十六樣一個國家停不下來的東西，樣樣都先等過一張許可。", "cy.p": "開一家小店，還是造一座船廠，要做的是同樣三件事：找到規定，填好表，等到有人點頭。", "cy.g": "政府機構", "cy.e": "大型企業", "cy.n": "照片拍的都是真實的地方，來自 Unsplash，都不是我們的客戶。每張許可都是這類項目需要的，點開就是法規原文。", "cy.nuclear": "核電", "cy.nuclearp": "核管理委員會的許可證", "cy.government": "政府", "cy.governmentp": "聯邦項目動工之前的環境審查", "cy.data": "數據中心", "cy.datap": "備用發電機的空氣許可", "cy.port": "港口", "cy.portp": "陸軍工兵團的水上施工許可", "cy.farm": "農場", "cy.farmp": "請外來工人收割的勞工認證", "cy.grid": "電網", "cy.gridp": "併網協議", "cy.rescue": "消防救援", "cy.rescuep": "聯邦通信委員會的電臺執照", "cy.dam": "水壩", "cy.damp": "聯邦水力發電許可證", "cy.telecom": "衛星通信", "cy.telecomp": "聯邦通信委員會的發射許可", "cy.mining": "採礦", "cy.miningp": "開挖之前獲批的作業計劃", "cy.steel": "鋼鐵", "cy.steelp": "《清潔空氣法》下的運營許可", "cy.hospital": "醫院", "cy.hospitalp": "收治第一位病人之前的州執照", "cy.defense": "國防", "cy.defensep": "在美國國務院登記註冊", "cy.water": "水處理", "cy.waterp": "《清潔水法》下的排放許可", "cy.bank": "銀行", "cy.bankp": "開門營業之前的牌照和存款保險", "cy.chemicals": "化工", "cy.chemicalsp": "向環保署提交的風險管理計劃"});
/* a doubt on the scale (weigh.js) */
Object.assign(T.en, {"wg.h": "Put your biggest doubt on the scale.", "wg.s": "On the other side go the proof, a demo, a customer and a guarantee.", "wg.q": "What's holding you back?", "wg.k1": "Proof", "wg.k2": "Demo", "wg.k3": "Review", "wg.k4": "Guarantee", "wg.a": "They'll get it wrong.", "wg.a1": "Every rule comes with the agency's own sentence and a link to its page. We read each page again every night.", "wg.a2": "Pick any form off the wall and read the rule yourself.", "wg.a2l": "Pick one", "wg.a4": "If our mistake gets a filing turned down, you pay nothing for it, and we pay back the agency's fee. In money, not credit.", "wg.b": "It'll take forever anyway.", "wg.b1": "San Francisco gives eligible small businesses a <a href=\"https://www.sf.gov/learn-about-our-building-permit-review-processes\" target=\"_blank\" rel=\"noopener\">30-day building permit review</a>. The clock starts when the application is complete.", "wg.b2": "Say yes once, and watch fifteen filings go.", "wg.b2l": "Watch the Yesfall", "wg.b4": "We're paid for a license when the agency approves it, and not a day before. So we want it as badly as you do.", "wg.c": "It's one more thing to manage.", "wg.c1": "Eight forms for one Los Angeles coffee shop have 158 blanks. Ten answers fill 118 of them.", "wg.c2": "Pull one string and see what's left for you to do.", "wg.c2l": "Pull it", "wg.c4": "Nothing is filed, paid or sent until you say yes, and every step is on a record you can export.", "wg.d": "It won't be worth the money.", "wg.d1": "A permit expediter charges <a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">$2,000 to $7,500</a> for one restaurant. We're $149 a store a month, or $1,490 a year, and $149 a license.", "wg.d2": "See every filing your own shop needs, and what each agency charges. Free, no card.", "wg.d2l": "See mine", "wg.d4": "No contract: it's $149 month to month, and you can cancel any time.", "wg.n1": "That one's gone. Got another?", "wg.n2": "Nothing left on that side."});
Object.assign(T.zh, {"wg.h": "把您最大的顧慮，放上來稱一稱。", "wg.s": "另一邊放的是：證據、演示、一位客戶，還有保證。", "wg.q": "您在顧慮什麼？", "wg.k1": "證據", "wg.k2": "演示", "wg.k3": "評價", "wg.k4": "保證", "wg.a": "他們會辦錯。", "wg.a1": "每條要求都附上機構官網的原文和鏈接。每一頁，我們每晚重讀一遍。", "wg.a2": "從牆上隨便挑一張表，自己讀一讀原文。", "wg.a2l": "挑一張", "wg.a4": "因我們的失誤被駁回的，這一項不收費，機構規費也由我們賠。賠的是錢，不是抵用額。", "wg.b": "反正怎麼都要等很久。", "wg.b1": "舊金山為符合條件的小企業提供<a href=\"https://www.sf.gov/learn-about-our-building-permit-review-processes\" target=\"_blank\" rel=\"noopener\">30 天裝修許可審查</a>。但要等材料齊全，才開始計時。", "wg.b2": "您點一次頭，看十五項申報一個接一個地走。", "wg.b2l": "看關關過", "wg.b4": "機構批了，我們才收這張執照的錢，早一天都不收。所以我們和您一樣急。", "wg.c": "又多一件事要我操心。", "wg.c1": "洛杉磯一家咖啡店的八張表，共有 158 個空。回答十個問題，就填好了 118 個。", "wg.c2": "拉一下那根紅線，看看還剩什麼要您做。", "wg.c2l": "去拉一下", "wg.c4": "您點頭之前，不申報、不付款、不發送。每一步都有記錄，隨時可以導出。", "wg.d": "不值這個錢。", "wg.d1": "找許可代辦開一家餐廳，要 <a href=\"https://permitplace.com/permit-expediter-cost-guide/\" target=\"_blank\" rel=\"noopener\">2,000 至 7,500 美元</a>。我們每家店每月 149 美元，或每年 1,490 美元，每張執照 149 美元。", "wg.d2": "看看您的店要辦哪些，每個機構收多少。免費，不用綁卡。", "wg.d2l": "看我的", "wg.d4": "不簽長約：按月付 149 美元，隨時取消。", "wg.n1": "這個解決了。還有別的嗎？", "wg.n2": "那一邊，什麼都不剩了。"});
/* ============ evening (2026-12-30): from the questions to the foot of the page is one ground. It is day there until the store comes up; then evening falls on all of it at once, the
   store with it, and its lamps come on (site/someday.js). The founder, of the edge that was there: "way too abrupt" ============ */
(() => {
  const S = document.getElementById("someday"), R = document.documentElement; if (!S) return; let on = null, over = 0;
  const head = () => { R.dataset.eveHead = on ? "night" : "day"; onScroll(); };   // the menu's words turn when the ground under them is half way, as the page's own do
  const set = () => { const top = S.getBoundingClientRect().top, now = top < innerHeight * (on ? .64 : .54); if (now === on) return; const first = on === null; on = now; R.dataset.eve = on ? "night" : "day"; dispatchEvent(new Event("placetta:eve")); if (first) return head(); R.dataset.eveTurn = ""; clearTimeout(over); over = setTimeout(() => { delete R.dataset.eveTurn; }, 1500); setTimeout(head, 330); };
  set(); addEventListener("scroll", set, {passive: true}); addEventListener("resize", set); whenLoaded(set);
})();
/* land24 (Dec 24): the work itself, on the first screen. A visitor had to type before the page showed them anything, and
   what it showed was a list, which is what we say other software sells. Now one of the agencies' own forms fills itself
   in beside the box, by the code that fills a customer's (npm run seo:papers: the picture, and where
   each answer lands). It arrives as Los Angeles County's; a store typed in the box, or a ready plan under the pointer,
   turns it to that city's own, with the visitor's words on it in ink and the example's answers lighter. */
const PAPERS = {
  "lac-health-permit": ["LA County's own form", "洛杉磯縣官方表格"], "oc-health-permit": ["Orange County's own form", "橙縣官方表格"], "sf-dph-plan-check": ["San Francisco's own form", "舊金山官方表格"],
  "ny-dol-100": ["New York State's own form", "紐約州官方表格"], "hou-food-dealer": ["Houston's own form", "休斯頓官方表格"], "aus-food-permit": ["Austin's own form", "奧斯汀官方表格"],
  "tx-ap201": ["Texas's own form", "得克薩斯州官方表格"], "wa-bls": ["Washington's own form", "華盛頓州官方表格"], "bos-food-permit": ["Boston's own form", "波士頓官方表格"],
  "il-tax": ["Illinois's own form", "伊利諾伊州官方表格"], "fl-dbpr": ["Florida's own form", "佛羅里達州官方表格"], "snhd-plan-review": ["Las Vegas's own form", "拉斯維加斯官方表格"],
  "nj-reg": ["New Jersey's own form", "新澤西州官方表格"], "az-tpt": ["Arizona's own form", "亞利桑那州官方表格"], "md-cra": ["Maryland's own form", "馬里蘭州官方表格"],
  "fulton-plan-review": ["Fulton County's own form", "富爾頓縣官方表格"], "irs-ss4": ["The IRS's own form", "美國國稅局官方表格"]
};
// whose sheet a city turns to: the food permit of its own health department, else what any business in the state files
const PAPER_CITY = {"los-angeles": "lac-health-permit", arcadia: "lac-health-permit", alhambra: "lac-health-permit", torrance: "lac-health-permit", glendale: "lac-health-permit", "san-gabriel": "lac-health-permit",
  irvine: "oc-health-permit", "san-francisco": "sf-dph-plan-check", houston: "hou-food-dealer", austin: "aus-food-permit", boston: "bos-food-permit", miami: "fl-dbpr", tampa: "fl-dbpr", orlando: "fl-dbpr",
  "las-vegas": "snhd-plan-review", henderson: "snhd-plan-review", atlanta: "fulton-plan-review"};
const PAPER_STATE = {NY: "ny-dol-100", TX: "tx-ap201", IL: "il-tax", NJ: "nj-reg", AZ: "az-tpt", MD: "md-cra", WA: "wa-bls"};
/** Drawn the same by the build (scripts/seo/build.mjs takes this object as it stands) and by the page. */
const PAPER_DRAW = {
  esc: s => String(s).split("&").join("&amp;").split("<").join("&lt;").split('"').join("&quot;"),
  pc: (n, of) => +(n / of * 100).toFixed(2) + "%",
  /** The answers, in the order a pen reaches them. f: the visitor's own words ({name, city, st}); what they haven't
   *  said yet stays the example's, lighter. ph: what stands where a store's name goes until there is one. */
  rows(j, f, ph) {
    const { esc, pc } = this;
    return j.on.map((r, i) => {
      if (typeof r[3] !== "string") return `<b style="left:${pc(r[0], j.w)};top:${pc(r[1], j.h)};width:${pc(r[2], j.w)};height:${pc(r[3], j.h)};--i:${i}"${f ? ' class="ex"' : ""}></b>`;
      const [x, y, size, text, k, w, cells] = r, at = f && f.city && f.st ? f.city + ", " + f.st : "";
      const mine = f && (k === "n" || (k === "c" && f.city) || (k === "s" && f.st) || (k === "a" && at)), say = !mine ? text : k === "n" ? f.name || ph : k === "c" ? f.city : k === "s" ? f.st : at;
      const s = +Math.max(5, Math.min(k === "n" ? Math.max(size, 9) : size, (w - 3) / Math.max(1, say.length * .54))).toFixed(1), cls = [cells ? "cb" : "", f && !mine ? "ex" : "", mine ? (k !== "n" ? "me" : f.name ? "me nm" : "me nm ask") : ""].filter(Boolean).join(" ");
      return `<i style="left:${pc(x, j.w)};top:${pc(y - s * .85, j.h)};--s:${s};--i:${i}${cells ? `;width:${pc(w, j.w)};--c:${cells}` : ""}"${cls ? ` class="${cls}"` : ""}>${cells ? [...say].slice(0, cells).map(c => `<u>${esc(c)}</u>`).join("") : esc(say)}</i>`;
    }).join("");
  },
  /** The sheet's own measures, and where it's cut: below the line the owner signs, or the last answer. */
  size(j) { const l = j.on[j.on.length - 1]; return `--w:${j.w};--cut:${Math.round(Math.min(j.h, j.sign ? j.sign[1] + j.sign[3] + 16 : Math.max(j.w, l[1] + 46)))}`; },
  /** Odelia is the pen: she goes from answer to answer and comes to rest where the owner signs. */
  fly(j) {
    const u = n => +(n / j.w * 100).toFixed(1) + "cqw", at = (x, y) => `transform:translate(calc(${u(x)} - 50%),calc(${u(y)} - 96%))`, n = j.on.length, step = Math.max(1, Math.round(n / 14)), out = [];
    for (let i = 0; i < n; i += step) { const r = j.on[i], t = typeof r[3] === "string"; out.push(`${+((i + .6) / n * 92).toFixed(1)}%{${at(t ? r[0] + Math.min(r[5], r[3].length * r[2] * .5) : r[0] + r[2], t ? r[1] - r[2] : r[1])}}`); }
    const e = j.sign || (r => typeof r[3] === "string" ? [r[0], r[1], Math.min(r[5], r[3].length * r[2] * .5), 0] : r)(j.on[n - 1]);
    return `@keyframes papFly{0%{${at(j.w * .5, 0)}}${out.join("")}100%{transform:translate(calc(${u(e[0] + e[2])} - ${j.sign ? 96 : 50}%),calc(${u(e[1] + (e[3] || 0) / 2)} - ${j.sign ? 50 : 96}%))}}`;
  },
  /** The sheet's inside: the picture, the answers, the line the owner signs, and Odelia. */
  sheet(id, j, f, w) {
    const { esc, pc } = this, n = j.on.length;
    return `<style>${this.fly(j)}</style><img src="/img/paper/${id}.webp" width="${Math.round(j.w * 5 / 3)}" height="${Math.round(j.h * 5 / 3)}" alt="${esc(w.alt)}" decoding="async" fetchpriority="low"><div class="pap-i" aria-hidden="true" style="--n:${n};--d:${Math.min(95, Math.round((f || w.quick ? 1500 : 3200) / n))}ms">${this.rows(j, f, w.name)}${j.sign ? `<em style="left:${pc(j.sign[0], j.w)};top:${pc(j.sign[1] - 2, j.h)};width:${pc(j.sign[2], j.w)};height:${pc(j.sign[3] + 4, j.h)}"><span>${esc(w.sign)}</span></em>` : ""}<span class="pap-o"><svg viewBox="0 0 100 100"><use href="#od-av"/></svg></span></div>`;
  },
};
let paperReady = false;
/** A page's address in the page's own script. */
// a declaration, not a const: a box already being typed in asks for the plan's address before the script gets here
function drFdaAt(p){ return (L() ? (document.documentElement.lang === "zh-Hant" ? "/zh-hant" : "/zh") : "") + p; }
/** The days until a new license's next price (src/pricing.ts, NEXT_LICENSE), beside today's price. The day it does, this says nothing. */
function nxClock(){
  const d = document.getElementById("prNx"), n = document.getElementById("prNxN"); if (!d || !n) return;
  const left = Math.ceil((Date.parse(d.dataset.until) - Date.now()) / 864e5), w = n.lastElementChild; d.hidden = left < 1; n.hidden = left < 1;
  n.firstElementChild.textContent = left; w.dataset.i18n = left === 1 ? "price.nx1" : "price.nxd"; w.textContent = t(w.dataset.i18n);
}
/** What is left of the FDA's own days, beside its price; past the last order its door leads to the registration instead. */
function drClock(){
  const d = document.getElementById("drFda"), e = document.getElementById("drLeft"); if (!d || !e) return;
  const left = Math.floor((Date.parse(d.dataset.deadline) - Date.now()) / 864e5), shut = Date.now() >= Date.parse(d.dataset.until), w = d.querySelector("b"), k = shut ? "dr.reg" : "dr.fda";
  e.textContent = shut ? t("dr.regp") : left > 1 ? t("dr.days").replace("{n}", left) : left === 1 ? t("dr.day") : t("dr.last");
  d.href = drFdaAt(shut ? "/fda-registration" : "/fda-renewal"); w.dataset.i18n = k; w.textContent = t(k);
}
/* The sign. What is written on it is built and lit on the wall over the shop, on the visitor's own machine (src/site/lit.ts):
   the letters that stood already stay lit, the new ones flicker on. The name is the visitor's own: it is kept in this browser
   and nowhere else, goes to the plan's page after the #, which a browser never sends to anybody, and is lit again when they
   come back. */
const sg = {name: "", mine: false, at: null, what: null, other: false, n: 0, k: 0, wait: false, line: "", logo: null, pic: null, hung: null, run: 0, maker: null, due: 0}, sgAt = id => document.getElementById(id);
function sgName(){ return sg.name.trim(); }
/** The page has been put in another language, by site/locale.js or by the browser's own translator. */
const sgFar = () => /\b(pl-said|translated-(ltr|rtl))\b/.test(document.documentElement.className);
/** What the maker is to hang: their name, or the page's own words where they are in another language, as there is no picture of those. */
function sgSays(){ const l = sgAt("sgL"); return sgName() || (sgFar() && !l.classList.contains("dim") ? l.textContent.trim() : ""); }
/** As large as the wall takes, whatever the name's length. */
function sgFit(){
  const l = sgAt("sgL"), n = sgAt("sgN"); if (!l || !n) return; const x = l.parentElement; x.style.setProperty("--fit", 1);
  const w = l.getBoundingClientRect().width, room = n.clientWidth * .92; if (w > room) x.style.setProperty("--fit", Math.max(.14, room / w).toFixed(3));
}
/** v: what stands on the sign now. by: "hand" when they write on it, "box" when the box below names the shop, "link" when
    somebody sent it to them: that one is shown and not kept, so it never takes the place of a name of their own. */
function sgWrite(v, by){
  const l = sgAt("sgL"); if (!l) return; const s = String(v || "").replace(/\s+/g, " ").replace(/^ /, "").slice(0, 40), was = l.dataset.t || "", here = by === "hand";
  if (here && s.trim() && sg.logo) sgLogo(null); if (s !== sg.name) { sg.pic = null; l.closest(".sg-w").classList.remove("sent"); }
  if (by) sg.mine = here ? !!s.trim() : by === "link" || sg.mine; sg.name = s; l.closest(".sg-w").classList.toggle("named", !!s.trim());
  if (!s) { const bare = here && document.activeElement === sgAt("sgI"); if (bare || was || l.classList.contains("dim") || !sgFar()) l.textContent = bare ? "\u200b" : t("sg.you"); l.removeAttribute("data-t"); l.classList.toggle("dim", bare); sgFit(); }
  else {
    l.classList.remove("dim"); l.textContent = s; l.dataset.t = s; sgFit();
    l.parentElement.classList.toggle("rtl", /[\u0590-\u08ff]/.test(s));
  }
  let k = 0; while (k < was.length && k < s.length && was[k] === s[k]) k++; sgHang(k);      // what stood already: the letters both have from the start
  sgBox();
  try { if (here) { if (s.trim()) localStorage.setItem("placetta-sign", s.trim()); else localStorage.removeItem("placetta-sign"); } } catch(e){}
}
/** The light box by the door: their logo where its shape fits, or the first letter of what is on the sign (in Thai and Lao a vowel can be written before it). The page's own is the sheet's (site/landing.css, .sg-m). */
function sgBox(){
  const m = sgAt("sgM"), g = sg.logo, box = !!g && g.ratio < 1.9 && g.ratio > .4, one = ([...sgSays()].find(c => !/[\u0e40-\u0e44\u0ec0-\u0ec4]/.test(c)) || "").toUpperCase(); if (!m) return; if (m.textContent !== one) m.textContent = one;
  m.classList.toggle("mk", box); m.classList.toggle("no", !one && !box && (!!g || sgAt("sgL").classList.contains("dim"))); m.style.setProperty("--mk", box ? `url(${g.dark})` : "none");
}
/** Hangs what is written, or their logo, on the wall: two pictures laid over the film, the letters unlit and their light. The
    page's own two words were made ahead (site/landing.css, .sg-y). Until the maker is here the words themselves shine, and so
    they do in a browser that won't draw. Keys that come within one frame are one sign, so a slow phone keeps up with the hand.
    In another language the page's words come a frame after English does (site/locale.js): what hangs there stays until then.
    was: how many of the letters stood there already. */
function sgHang(was, late){
  const n = sgAt("sgN"), l = sgAt("sgL"), x = l.parentElement, name = sgSays(), blank = l.classList.contains("dim"), k = Math.min(1.6, Math.max(1, Math.round(devicePixelRatio * n.clientWidth / 940 * 10) / 10)), key = blank ? "" : [name, sg.logo ? sg.logo.art.length + sg.logo.art.slice(-40) : "", k, L()].join("|");
  clearTimeout(sg.due); if (!late && name && !sgName() && !sg.logo && name === t("sg.you")) { sg.due = setTimeout(() => sgHang(0, true), 900); return; }
  if (!name && !sg.logo && !blank) { sg.hung = null; sg.run++; n.classList.remove("own", "flat"); for (const c of n.querySelectorAll(".sg-z")) c.remove(); return; }
  if (sg.hung === key) return; sg.hung = key; const run = ++sg.run, put = z => { for (const c of n.querySelectorAll(".sg-z")) c.remove(); for (const c of z) n.append(c); n.classList.add("own"); n.classList.remove("flat"); };
  if (blank) { put([]); return; } if (!sg.maker || !n.classList.contains("own")) { n.classList.remove("own"); n.classList.add("flat"); }
  sgMaker().then(M => new Promise(ok => requestAnimationFrame(() => ok(M)))).then(M => (sg.maker = M) && run === sg.run ? M.draw({name, logo: sg.logo, k, font: getComputedStyle(x).fontFamily, was}) : null).then(h => {
    if (run !== sg.run) return; if (!h) { n.classList.remove("own"); n.classList.add("flat"); return; }
    const fresh = !RM && !sg.logo && was < name.length && !/[\u0590-\u08ff]/.test(name), up = fresh && document.createElement("canvas"); h.off.className = "sg-z"; h.on.className = "sg-z on"; for (const c of [h.off, h.on]) c.setAttribute("aria-hidden", "true");
    if (up) { up.width = h.on.width; up.height = h.on.height; up.getContext("2d").drawImage(h.on, 0, 0); up.className = "sg-z nw go"; up.setAttribute("aria-hidden", "true"); for (const c of [h.on, up]) c.style.setProperty("--a", (was ? h.from * 100 : -5).toFixed(2) + "%"); up.addEventListener("animationend", () => { h.on.style.removeProperty("--a"); up.remove(); }); } put([h.off, h.on, up].filter(Boolean));
  }).catch(() => { if (run === sg.run) { n.classList.remove("own"); n.classList.add("flat"); } });
}
/** The page's own two words are a picture. Where it can't be had, the words themselves shine, so the headline never loses its first half. */
function sgSeen(){
  if (sgFar()) return; const y = document.querySelector(".sg-y"), from = y ? [...getComputedStyle(y, "::before").backgroundImage.matchAll(/url\("?([^")]+)/g)].map(x => x[1]) : []; if (!from.length) return;
  const p = document.createElement("picture"), i = new Image(), s = document.createElement("source"); if (from[1]) { s.type = "image/avif"; s.srcset = from[0]; p.append(s); } p.append(i); i.onerror = () => y.parentElement.classList.add("bare"); i.src = from[from.length - 1];
}
/** The shop as it stands, for somebody else to open: the name and what the box says go after the #, which a browser sends to
    nobody. Theirs opens with the name already lit. */
function sgLink(){
  const u = new URLSearchParams({n: sgName()}), q = (sgAt("st-hero").value || "").trim(); if (q) u.set("q", q);
  return location.origin + (drFdaAt("") || "/") + "#" + u;
}
async function sgSend(){
  const b = sgAt("sgS"), url = sgLink(), text = sgName() + (L() ? "，" : ", ") + sgAt("sgH").textContent, sent = () => { b.closest(".sg-w").classList.add("sent"); sgPicture(); }; track("hero_sign_sent", {});
  if (navigator.share && matchMedia("(pointer:coarse)").matches) { navigator.share({title: text, text, url}).catch(() => {}); sent(); return; }
  try { await navigator.clipboard.writeText(url); }
  catch(e) { const a = document.createElement("textarea"); a.value = url; a.style.cssText = "position:fixed;top:0;opacity:0"; document.body.append(a); a.select(); try { document.execCommand("copy"); } catch(x){} a.remove(); b.focus({preventScroll: true}); }
  sent(); sgFlash(b, "sg.sent", "sg.send");
}
const sgFlash = (b, now, then) => { b.textContent = t(now); clearTimeout(b.back); b.back = setTimeout(() => { b.textContent = t(then); }, 2600); };
/* Their own logo in place of the letters, and the picture of the shop with it: both made on their machine by a script that comes
   when it's asked for (src/site/sign.ts). The logo is kept in this browser and sent nowhere. */
let sgMakerP = null;
const sgMaker = () => sgMakerP || (sgMakerP = new Promise(ok => { const s = document.createElement("script"); s.src = "/sign.js"; s.onload = () => ok(window.PlacettaSign || null); s.onerror = () => { sgMakerP = null; ok(null); }; document.head.append(s); }));
/** g: a logo as the maker read it, or null for letters again. It takes the wall as the letters do: whole, whatever its shape. */
function sgLogo(g){
  sg.logo = g; sg.pic = null; sgAt("sgN").closest(".sg-w").classList.toggle("logo", !!g); sgHang(99); sgBox(); if (g) sgPicture();
  try { if (g) localStorage.setItem("placetta-logo", JSON.stringify(g)); else localStorage.removeItem("placetta-logo"); } catch(e){}
}
async function sgTake(file, how){
  if (!file) return; const M = await sgMaker(), g = M && await M.logo(file); track("hero_logo", {how, lit: !!g}); if (g) { sgLogo(g); return; }
  const w = sgAt("sgN").closest(".sg-w"), e = sgAt("sgE"); e.textContent = t("sg.nologo"); w.classList.add("note"); clearTimeout(sgTake.t); sgTake.t = setTimeout(() => { w.classList.remove("note"); e.textContent = ""; }, 4200);
}
/** The picture, made ahead of the press that saves it: a phone lets a page share a file only while the press is fresh. */
function sgPicture(){
  if (sg.pic) return sg.pic; const f = e => getComputedStyle(e).fontFamily, h = sgAt("sgH"), p = sgAt("sgP"), x = sgAt("sgL").parentElement, name = sgName();
  const run = sg.pic = sgMaker().then(M => M && M.picture({name, logo: sg.logo, line: h.textContent, small: p.textContent, site: "placetta.com", link: name || (sgAt("st-hero").value || "").trim() ? sgLink() : location.origin + (drFdaAt("") || "/"), zh: !!L(), fonts: {sign: f(x), line: f(h), text: f(p)}}))
    .then(b => b && new File([b], ((name || t("sg.you")) + " " + h.textContent).replace(/[\\/:*?"<>|.。]+/g, " ").replace(/\s+/g, " ").trim() + ".jpg", {type: "image/jpeg"})).catch(() => null); run.then(v => { if (!v && sg.pic === run) sg.pic = null; else run.file = v; }); return run;
}
async function sgSave(){
  const b = sgAt("sgV"), had = sg.pic && sg.pic.file, file = had || await sgPicture(); track("hero_picture", {logo: !!sg.logo}); if (!file) return;
  const url = URL.createObjectURL(file), touch = matchMedia("(pointer:coarse)").matches, talk = /MicroMessenger/i.test(navigator.userAgent);
  let can = false; try { can = touch && !talk && navigator.canShare && navigator.canShare({files: [file]}); } catch(e){}
  if (can) { const ok = await navigator.share({files: [file]}).then(() => true, e => e && e.name === "AbortError"); if (ok) return; }
  if (!touch) { const a = document.createElement("a"); a.href = url; a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 6e4); sgFlash(b, "sg.saved", "sg.save"); return; }
  // a phone that can't hand the file on (WeChat's own browser): the picture itself, to press and hold
  const d = document.createElement("dialog"), i = new Image(), p = document.createElement("p"), x = document.createElement("button"); d.className = "sg-dl"; i.src = talk ? await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(file); }) : url; i.alt = ""; p.textContent = t("sg.hold"); x.type = "button"; x.textContent = t("sg.shut"); x.onclick = () => d.close(); d.onclose = () => d.remove(); d.append(i, p, x); document.body.append(d); d.showModal();
}
/** The line under the shop, and the one under it, as the box is typed in: "milk tea shop in Los Angeles" opens it there, and
    what it takes there stands where the page said whom it is for. A count stands only where a list is ready; for any other
    town or business the line says what comes of pressing, or what is missing. Each keeps its room (site/landing.css), so the
    box they are typing in stays where it is. */
function sgSay(){
  const h = sgAt("sgH"), p = sgAt("sgP"); if (!h || !p) return; const i = L(), at = sg.at, own = i && HANT_PAGE && window.PlacettaHant && window.PlacettaHant.to || (x => x), line = at ? t("sg.in").replace("{c}", i ? own(at.zh) : at.en) : t("hero.h1");
  const what = sg.what ? own(sg.what[i]) : "", an = /^[aeiou]/i.test(what) ? "an " : "a ", say = !at && !what && !sg.other ? t("hero.subm") : sg.n ? mnFill("sg.n", {n: sg.n, k: sg.k, what: i ? what : mnCap(an) + what}) : mnFill(!at || at.wide ? "sg.city" : what ? "sg.go" : sg.other ? "sg.goit" : "sg.ask", {what: i ? what : an + what});
  if (!sg.wait && p.dataset.say !== say) { p.dataset.say = say; p.innerHTML = say; } sg.pic = null;
  if (h.textContent === line) return;
  if (RM || !h.offsetParent) { h.textContent = line; return; }
  h.style.opacity = 0; clearTimeout(sgSay.t); sgSay.t = setTimeout(() => { h.textContent = line; h.style.opacity = ""; }, 170);
}
async function sgRead(v){
  sg.line = v; if (!v.trim()) { Object.assign(sg, {at: null, what: null, other: false, n: 0, k: 0, wait: false}); if (!sg.mine) sgWrite("", "box"); sgSay(); return; }
  const H = HANT_PAGE && window.PlacettaHant; if (H && H.load) await H.load().catch(() => {});   // the names of towns, in the page's own script
  const W = WH || await whLoad(); if (!W || sg.line !== v) return;
  const r = W.read(v), k = r.kind || (!r.named && sg.mine ? W.read(sg.name).kind : ""), kind = k && mnIdx.kinds.findIndex(x => x[0] === k), c = whCity(r); if (!sg.mine && r.name !== sg.name) sgWrite(r.name, "box");
  Object.assign(sg, {at: r.place, what: r.named || (k ? mnIdx.kinds[kind].slice(1, 3) : null), other: r.other || (!!r.name && !r.named), n: 0, k: 0, wait: false}); if (!c || !k || !c[4].includes(kind)) { sgSay(); return; }
  sg.wait = true; sgSay(); const j = await fetch("/guides/plan/" + c[0] + ".json").then(x => x.ok ? x.json() : null).catch(() => null), g = j && j.g[k]; if (sg.line !== v) return; if (g) { sg.n = g.f.length; sg.k = g.k; } sg.wait = false; sgSay();
}
{ const i = sgAt("sgI"), box = sgAt("st-hero"), l = sgAt("sgL"); if (i && box && l) {
  let wait = 0; box.addEventListener("input", () => { clearTimeout(wait); wait = setTimeout(() => sgRead(box.value), 90); });
  // the page's own words, put in another language: the sign takes them at their own length
  new MutationObserver(() => { if (l.dataset.t) return; sgFit(); sgHang(0); sgBox(); }).observe(l, {childList: true, characterData: true, subtree: true});
  i.addEventListener("input", () => { sgWrite(i.value, "hand"); if (/^#n=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); if (sg.at && box.value) sgRead(box.value); });
  const open = () => { sgMaker(); if (!i.value) sgWrite("", "hand"); track("hero_sign_open", {}); };
  i.addEventListener("focus", open); if (entered(i)) open(); i.addEventListener("pointerenter", sgMaker, {once: true}); setTimeout(sgSeen, 4000);
  i.addEventListener("blur", () => { if (!i.value) { sgWrite("", "hand"); if (!sg.mine && box.value) sgRead(box.value); } else track("hero_sign_named", {letters: sgName().length}); });
  i.addEventListener("keydown", e => { if (e.key !== "Enter" || e.isComposing) return; e.preventDefault(); if (box.value.trim()) sgAt("sgF").requestSubmit(); else box.focus(); });
  // the sign is there to be written on, so a key pressed with nothing else open is written there
  addEventListener("keydown", e => { if (e.key.length !== 1 || e.key === " " || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    const a = document.activeElement; if (a && a !== document.body) return; if (scrollY > innerHeight * .4 || document.querySelector("dialog[open],[aria-modal=true]:not([hidden])")) return; i.focus({preventScroll: true}); });
  // written before the script was here, kept by the browser, or from the last visit
  const sent = /^#n=/.test(location.hash) ? new URLSearchParams(location.hash.slice(1)) : null, from = sent && !entered() ? (sent.get("n") || "").trim().slice(0, 40) : "", asked = sent && !entered() ? (sent.get("q") || "").trim().slice(0, 80) : "";
  if (from) { i.value = from; sgWrite(from, "link"); } if (asked) box.value = asked; if (from || asked) track("hero_sign_opened", {});
  let kept = ""; try { kept = localStorage.getItem("placetta-sign") || ""; } catch(e){} if (!i.value && kept && !entered(i)) i.value = kept.slice(0, 40);
  if (i.value && !from) sgWrite(i.value, "hand"); if (box.value) sgRead(box.value); if (sgFar() && !sgName()) { sgFit(); sgHang(0); sgBox(); }
  sgAt("sgS").addEventListener("click", sgSend); sgAt("sgV").addEventListener("click", sgSave); sgAt("sgX").addEventListener("click", () => { sgLogo(null); i.focus({preventScroll: true}); });
  // a logo: picked (before this script was here, too), dropped on the shop, pasted, or left from the last visit
  const up = sgAt("sgU"), sec = sgAt("top"), w = l.closest(".sg-w"), pick = () => { const f = up.files && up.files[0]; if (f) sgTake(f, "pick"); up.value = ""; }; up.addEventListener("change", pick); if (up.files && up.files[0]) pick();
  const held = e => !!e.dataTransfer && [...e.dataTransfer.types].includes("Files"); let out = 0; sec.addEventListener("dragover", e => { if (!held(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = "copy"; clearTimeout(out); w.classList.add("over"); sgMaker(); });
  sec.addEventListener("dragleave", () => { clearTimeout(out); out = setTimeout(() => w.classList.remove("over"), 120); }); sec.addEventListener("drop", e => { if (!held(e)) return; e.preventDefault(); w.classList.remove("over"); sgTake(e.dataTransfer.files[0], "drop"); });
  document.addEventListener("paste", e => { const f = e.clipboardData && [...e.clipboardData.files].find(x => /^image\//.test(x.type)); if (!f || scrollY > innerHeight * .6 || document.querySelector("dialog[open],[aria-modal=true]:not([hidden])")) return; e.preventDefault(); sgTake(f, "paste"); });
  if (!from) try { const g = JSON.parse(localStorage.getItem("placetta-logo") || "null"); if (g && g.v === 2 && g.art && g.ratio > 0) sgLogo(g); else localStorage.removeItem("placetta-logo"); } catch(e){}
  addEventListener("resize", () => { sgFit(); sgHang(99); }, {passive: true}); if (document.fonts && document.fonts.ready) document.fonts.ready.then(sgFit);
  for (const [id, ev] of [["drVisa", "visa"], ["drCall", "call"], ["drFda", "fda"]]) sgAt(id).addEventListener("click", () => track("hero_door", {door: ev}));
  setInterval(drClock, 6e4);
} }
/** The page's words were set again (its first run, or another language), the sign's default among them: what stands on it stands. */
function sgPaint(){ if (!sgAt("sgL")) return; drClock(); nxClock(); sgWrite(sg.name, ""); sgSay(); if (paperReady) paperSays(); }
paperReady = true;
const paperGot = {}, paperNow = {id: "lac-health-permit", key: "", f: null, n: 0};
const paperGet = id => paperGot[id] || (paperGot[id] = Promise.all([fetch(`/img/paper/${id}.json`).then(r => r.ok ? r.json() : null).catch(() => null), new Promise(ok => { const im = new Image(); im.onload = im.onerror = () => ok(); im.src = `/img/paper/${id}.webp`; })]).then(x => x[0]));
/** The caption: whose form it is, and whose answers are on it. */
function paperSays(){
  const fig = document.getElementById("pap"); if (!fig) return; const q = e => fig.querySelector(e), {id, f, n} = paperNow, name = PAPERS[id][L()];
  q("figcaption span").innerHTML = mnFill(f ? (n ? "pap.one" : "pap.yours") : "pap.n", {f: name, n}); q("figcaption small").textContent = t("pap.light"); q("figcaption small").hidden = !f;
  // that very form, theirs to fill in, with the store's name on it when they've written one
  const go = document.getElementById("papGo"); if (go) go.href = drFdaAt("/plan?form=" + id + "&from=home") + (f && f.name ? "#n=" + encodeURIComponent(f.name).replace(/%20/g, "+") : "");
  const im = q("img"), y = q("em span"), ask = q(".ask"); if (im) im.alt = mnFill("pap.alt", {f: name}); if (y) y.textContent = t("pap.sign"); for (const e of fig.querySelectorAll(".ask")) e.textContent = t("pap.name");
}
/** Turns to another agency's form, or writes the visitor's words on the one that's there. */
async function paperTurn(id, f, n){
  const fig = document.getElementById("pap"), key = JSON.stringify([id, f, n || 0]); if (!fig || !PAPERS[id] || key === paperNow.key) return;
  const turn = id !== paperNow.id; paperNow.key = key;
  const j = await paperGet(id); if (!j || paperNow.key !== key) return;
  Object.assign(paperNow, {id, f, n: n || 0, j});
  const s = fig.querySelector(".pap-s"), w = {alt: "", sign: t("pap.sign"), name: t("pap.name"), quick: true};
  if (turn) { s.parentElement.style.cssText = PAPER_DRAW.size(j); s.innerHTML = PAPER_DRAW.sheet(id, j, f, w); fig.dataset.id = id; s.classList.remove("still"); fig.classList.remove("turn"); void fig.offsetWidth; fig.classList.add("turn"); track("hero_sheet", {form: id, typed: !!f}); }
  else { s.classList.add("still"); const box = s.querySelector(".pap-i"), rest = [...box.children].filter(e => e.matches("em,.pap-o")); box.innerHTML = PAPER_DRAW.rows(j, f, w.name); box.append(...rest); }
  paperSays();
}
const paperOf = (c, k) => { if (!c || c[5] !== "United States") return ""; const food = !k || (mnIdx.kinds.find(x => x[0] === k) || [])[3] === "food", at = PAPER_CITY[c[0]], st = PAPER_STATE[c[7]]; return at && food ? at : st || "irs-ss4"; };
/** What they typed, as it's typed. A place abroad, or none yet, leaves the sheet where it is. */
async function paperTyped(text){
  // a name goes on an American form when its letters are Latin: the one on the sign, or the one in the line
  const lat = n => (/[a-z]/i.test(n) && !/[^\x00-\x7f]/.test(n.replace(/[À-ÿ’]/g, "")) ? n : ""), sign = typeof sgName === "function" ? lat(sgName()) : "";
  if (!String(text || "").trim()) { paperTurn("lac-health-permit", sign ? {name: sign, city: "", st: ""} : null); return; }
  const W = WH || await whLoad(); if (!W) return; const r = W.read(text), c = whCity(r), k = r.kind, at = r.place && r.place.cc === "US" ? r.place : null, id = c ? paperOf(c, k) : at ? PAPER_STATE[at.st] || "irs-ss4" : "";
  const f = {name: sign || lat(r.name), city: !id || at.wide ? "" : c ? (c[0] === "new-york-city" ? "New York" : c[1]) : at.en.replace(/,.*$/, ""), st: id ? at.st : ""};
  if (!id && !f.name) { if (!c) paperTurn(paperNow.id, paperNow.f && paperNow.f.city ? paperNow.f : null, paperNow.n); return; }
  const data = c && id && k ? await fetch("/guides/plan/" + c[0] + ".json").then(r => r.ok ? r.json() : null).catch(() => null) : null, el = document.getElementById("st-hero");
  if (el && el.value !== text) return;   // they went on typing while it loaded
  paperTurn(id || paperNow.id, f, data && data.g[k] ? data.g[k].f.length : 0);
}
{ const el = document.getElementById("st-hero"), si = document.getElementById("sgI"), fig = document.getElementById("pap"); if (el && fig) {
  let wait = 0; const again = () => { clearTimeout(wait); wait = setTimeout(() => paperTyped(el.value), 120); };
  el.addEventListener("input", again); if (si) si.addEventListener("input", again); if (el.value || sgName()) again();
  // it is filled in when it's first seen, not behind the visitor's back
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fig.classList.add("go"); } }, {threshold: .35}).observe(fig);
  const go = document.getElementById("papGo"), fill = how => track("paper_fill", {form: paperNow.id, how, typed: !!(paperNow.f && paperNow.f.name)});
  if (go) { go.addEventListener("click", () => fill("link")); fig.addEventListener("click", () => { fill("sheet"); location.href = go.href; }); }
} }
applyAll(); fitTable(); bindCounters(); setPlay(vPlaying); onScroll(); vWake(); updateResume(); startScene(); renderMap();
(function signedIn(){
  // Someone already signed in to the app on this site sees "Open app" instead of "Log in".
  try {
    const s = JSON.parse(localStorage.getItem("sb-esquxzcfsylffuijvzec-auth-token") || "null");
    if (!s || !s.refresh_token) return;
    document.querySelectorAll('a[href="/app/"][data-i18n="nav.login"]').forEach(a => { a.dataset.i18n = "nav.app"; a.textContent = t("nav.app"); });
  } catch(e){}
})();
(function featurePlay(){
  document.querySelectorAll(".fcard").forEach(card => {
    const steps = [...card.querySelectorAll("[data-st]")], bar = card.querySelector(".fprog i"), chips = card.querySelectorAll(".fchips li").length;
    if (!steps.length) return;
    const show = n => { steps.forEach((el, k) => el.classList.toggle("on", k < n)); if (bar && chips) bar.style.width = Math.min(100, 100 * Math.min(n, chips) / chips) + "%"; };
    if (bar && !chips) bar.style.width = "37.5%";   // how it works: 3 of the plan's 8 requirements approved
    if (RM) { show(steps.length); return; }
    let k = 0, seen = false, t = 0;
    // how it works and your newest teammate: never a blank panel; everything but the toast and the button press is drawn before it scrolls in
    if (card.closest("#how, #teammate")) { const first = steps.findIndex(el => el.classList.contains("ftoast") || el.dataset.fx); k = first < 0 ? steps.length : first; show(k); }
    const tick = () => {
      if (!seen) { t = setTimeout(tick, 400); return; }
      if (k < steps.length) { k++; show(k); t = setTimeout(tick, Number(steps[Math.min(k, steps.length - 1)].dataset.ms) || 600); }
      // once played, the card stays complete: never blank again
    };
    new IntersectionObserver(es => { seen = es.some(e => e.isIntersecting); }, {threshold: .35}).observe(card);
    tick();
  });
})();
(function agentLog(){
  const items = [...document.querySelectorAll("#agLog li")]; if (!items.length) return;
  if (RM) { items.forEach(li => li.classList.add("on")); return; }
  const START = 3; let k = START, seen = false;
  items.slice(0, START).forEach(li => li.classList.add("on"));
  new IntersectionObserver(es => { seen = es.some(e => e.isIntersecting); }, {threshold: .2}).observe(document.getElementById("agLog"));
  setInterval(() => {
    if (!seen) return;
    if (k < items.length) items[k++].classList.add("on");
    else if (k++ > items.length + 3) { items.slice(START).forEach(li => li.classList.remove("on")); k = START; }
  }, 1100);
})();
/* land96:js (Oct 23): the comparison above the price cards. When a visitor has typed a city (the hero box, or the plan
   request they started), the expediter's range sits next to Placetta's price for a restaurant there, from Placetta's own
   registry plan (npm run landing:cities writes CITY_PRICES). A city we haven't counted gets no number, only the promise
   of the free preview. The calculator is the store plan and $149 licenses (outcome pricing, 2026-10-28). The value calculator (c96v) uses only the
   visitor's own rent, sales and weeks sooner, and the chain math only the PermitPlace range: no averages, no promised dates. */
/* city-prices */
const CITY_PRICES = {"New York City":{"n":7,"c":1,"usd":2042},"Los Angeles":{"n":7,"c":2,"usd":3041},"Houston":{"n":8,"c":2,"usd":3190},"San Francisco":{"n":10,"c":2,"usd":3488},"San Jose":{"n":9,"c":2,"usd":3339},"Chicago":{"n":5,"c":2,"usd":2743},"Seattle":{"n":6,"c":2,"usd":2892},"Boston":{"n":8,"c":2,"usd":3190},"Miami":{"n":8,"c":1,"usd":2191},"Dallas":{"n":9,"c":2,"usd":3339},"Austin":{"n":8,"c":2,"usd":3190},"Washington, DC":{"n":5,"c":2,"usd":2743},"Atlanta":{"n":5,"c":2,"usd":2743},"Philadelphia":{"n":7,"c":2,"usd":3041},"Las Vegas":{"n":6,"c":2,"usd":2892},"Irvine":{"n":7,"c":2,"usd":3041},"Phoenix":{"n":4,"c":2,"usd":2594},"Jersey City":{"n":6,"c":1,"usd":1893},"Cupertino":{"n":7,"c":2,"usd":3041},"Milpitas":{"n":7,"c":2,"usd":3041},"Daly City":{"n":7,"c":2,"usd":3041}};
/* /city-prices */
(function c96(){
  const you = document.getElementById("c96You"); if (!you) return;
  const fold = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[.,]/g, " ").replace(/\s+/g, " ").trim();
  // names people type for the cities CITY_PRICES counts, English and Chinese
  const ALIAS = {"nyc": "New York City", "new york": "New York City", "new york ny": "New York City", "manhattan": "New York City", "brooklyn": "New York City", "queens": "New York City", "flushing": "New York City", "紐約": "New York City", "紐約市": "New York City",
    "la": "Los Angeles", "los angeles ca": "Los Angeles", "洛杉磯": "Los Angeles", "加州洛杉磯": "Los Angeles", "sf": "San Francisco", "san francisco ca": "San Francisco", "舊金山": "San Francisco",
    "san jose": "San Jose", "san jose ca": "San Jose", "聖何塞": "San Jose", "加州聖何塞": "San Jose", "houston tx": "Houston", "休斯頓": "Houston", "得州休斯頓": "Houston",
    "chicago il": "Chicago", "芝加哥": "Chicago", "seattle wa": "Seattle", "西雅圖": "Seattle", "華盛頓州西雅圖": "Seattle", "boston ma": "Boston", "波士頓": "Boston", "miami fl": "Miami", "邁阿密": "Miami",
    "dallas tx": "Dallas", "達拉斯": "Dallas", "austin tx": "Austin", "奧斯汀": "Austin", "dc": "Washington, DC", "washington dc": "Washington, DC", "washington d c": "Washington, DC", "華盛頓特區": "Washington, DC",
    "atlanta ga": "Atlanta", "亞特蘭大": "Atlanta", "philadelphia pa": "Philadelphia", "費城": "Philadelphia", "irvine ca": "Irvine", "爾灣": "Irvine", "phoenix az": "Phoenix", "鳳凰城": "Phoenix",
    "jersey city nj": "Jersey City", "澤西市": "Jersey City", "cupertino ca": "Cupertino", "庫比蒂諾": "Cupertino", "milpitas ca": "Milpitas", "米爾皮塔斯": "Milpitas", "daly city ca": "Daly City", "戴利城": "Daly City",
    // the same names in Traditional characters, where they differ (a reader of /zh-hant types 紐約)
    "紐約": "New York City", "紐約市": "New York City", "洛杉磯": "Los Angeles", "加州洛杉磯": "Los Angeles", "舊金山": "San Francisco", "聖何塞": "San Jose", "加州聖何塞": "San Jose", "休斯頓": "Houston", "得州休斯頓": "Houston",
    "西雅圖": "Seattle", "華盛頓州西雅圖": "Seattle", "波士頓": "Boston", "邁阿密": "Miami", "達拉斯": "Dallas", "奧斯汀": "Austin", "華盛頓特區": "Washington, DC", "亞特蘭大": "Atlanta", "費城": "Philadelphia",
    "爾灣": "Irvine", "鳳凰城": "Phoenix", "澤西市": "Jersey City", "庫比蒂諾": "Cupertino", "米爾皮塔斯": "Milpitas"};
  const BYKEY = {}; Object.keys(CITY_PRICES).forEach(c => { BYKEY[fold(c)] = c; });
  function cityOf(typed){
    const f = fold(typedZh(typed)); if (!f) return null;
    const hit = BYKEY[f] || ALIAS[f] || BYKEY[f.replace(/ (ca|tx|ny|wa|il|ma|fl|ga|pa|az|nj|dc)$/, "")] || ALIAS[f.replace(/ (ca|tx|ny|wa|il|ma|fl|ga|pa|az|nj|dc)$/, "")];
    return hit && CITY_PRICES[hit] ? hit : null;
  }
  const usd = n => lang === "zh" ? Math.round(n).toLocaleString("en-US") + " 美元" : "$" + Math.round(n).toLocaleString("en-US");
  const fill = (k, o) => Object.keys(o).reduce((s, x) => s.split("{" + x + "}").join(o[x]), t(k));
  const hero = document.getElementById("st-hero");
  // what the visitor typed: the hero box while it holds text, otherwise the market of the plan request they started
  const typed = () => { const v = hero && hero.value.trim(); if (v) return v; try { return (typeof Q === "object" && Q.market && Q.market !== "Several markets") ? (typeof marketLabel === "function" ? marketLabel() : Q.market) : ""; } catch(e){ return ""; } };
  let lastCity = "";
  function paintYou(){
    const raw = typed(), c = cityOf(raw), L1 = document.getElementById("c96YouL"), V = document.getElementById("c96YouV"), S = document.getElementById("c96YouS");
    if (!raw){ L1.textContent = t("c96.typl"); V.textContent = t("c96.typv"); S.textContent = t("c96.typs"); you.classList.remove("mine"); return; }
    const shown = esc(raw.slice(0, 40));
    L1.innerHTML = fill("c96.you", {city: shown});
    if (c){ const p = CITY_PRICES[c]; V.textContent = fill("c96.youv", {n: p.n + p.c, usd: usd(p.usd)}); S.innerHTML = fill("c96.yous", {a: p.n, b: p.c, city: shown}); }
    else { V.textContent = t("c96.none"); S.innerHTML = fill("c96.nones", {city: shown}); }
    you.classList.add("mine");
    if (c !== lastCity){ lastCity = c; track("compare_city", {matched: !!c}); }
  }
  const sIn = document.getElementById("cmpS"), lIn = document.getElementById("cmpL"), outS = document.getElementById("cmpOutS");
  const num = (el, lo, hi, d) => { const n = Math.floor(+el.value); return Number.isFinite(n) && el.value !== "" ? Math.min(hi, Math.max(lo, n)) : d; };
  const $ = id => document.getElementById(id);
  const signed = n => (n < 0 ? "−" : "") + usd(Math.abs(n));
  const range = (lo, hi) => lang === "zh" ? Math.round(lo).toLocaleString("en-US") + " 至 " + Math.round(hi).toLocaleString("en-US") + " 美元" : usd(lo) + " to " + usd(hi);
  // the plan the license field was filled from: the visitor's city, or the typical San José restaurant (9 at $149, 2 at $999)
  const TYPICAL = {n: 9, c: 2};
  let mix = TYPICAL, lTouched = false;
  /* Placetta's price for the year: stores on the plan, plus the licenses (each store's counted mix while the field holds it) */
  function price(){
    const s = num(sIn, 1, 999, 1), l = num(lIn, 0, 9999, 0), chain = s >= 10;
    const exact = !lTouched && mix && l === (mix.n + mix.c) * s;
    const lic = chain ? 0 : exact ? s * (mix.n * 149 + mix.c * 999) : l * 149;
    const st = s === 1 ? t("c96.st1") : fill("c96.stn", {n: s});
    const note = chain ? fill("c96.outc", {s}) : exact ? fill("c96.outx", {s: st, a: mix.n * s, b: mix.c * s}) : fill("c96.outs", {s: st, l});
    return {s, total: s * 1490 + lic, from: !chain && !!l && !exact, note};
  }
  /* the value calculator: the visitor's own rent, sales and weeks sooner. Nothing here is a Placetta claim or an average. */
  const vR = $("vRent"), vS = $("vSales"), vW = $("vW");
  const amt = el => { const d = String(el.value).replace(/[^\d]/g, "").slice(0, 9); return d ? +d : 0; };
  const weeks = w => t("c96.w" + w);
  function paintValue(P){
    const s = P.s, rentM = amt(vR), sales = amt(vS), w = Math.min(8, Math.max(1, +vW.value || 2));
    const rentWk = rentM / 4.33 * s, perWeek = rentWk + sales * s;
    const rPart = Math.round(rentWk * w), sPart = sales * s * w, net = rPart + sPart - P.total;
    const many = s > 1 ? fill("c96.xst", {s}) : "";
    $("vRv").textContent = usd(rPart);
    $("vRs").textContent = rentM ? fill("c96.vrs", {rent: usd(rentM), w: weeks(w)}) + many : t("c96.vrs0");
    $("vSv").textContent = usd(sPart);
    $("vSs").textContent = sales ? fill("c96.vss", {sales: usd(sales), w: weeks(w)}) + many : t("c96.vss0");
    $("vPv").textContent = (P.from ? fill("c96.from", {usd: "−" + usd(P.total)}) : "−" + usd(P.total));
    outS.textContent = P.note;
    const lede = $("vLede"), big = $("vBig"), pay = $("vPay"), netRow = $("vNet");
    if (perWeek > 0){
      lede.textContent = t("c96.vlede");
      big.innerHTML = usd(perWeek) + (t("c96.vto") ? "<small>" + t("c96.vto") + "</small>" : "");
      big.hidden = false;
      const d = Math.max(1, Math.ceil(P.total / (perWeek / 7)));
      pay.hidden = !(d <= w * 7);
      if (!pay.hidden) pay.textContent = d === 1 ? t("c96.vpay1") : fill("c96.vpay", {d});
      $("vNl").textContent = fill("c96.vnet", {w: weeks(w)});
      $("vNv").textContent = signed(net);
      netRow.hidden = false;
    } else { lede.textContent = t("c96.vemp"); big.hidden = true; pay.hidden = true; netRow.hidden = true; }
  }
  /* the chain math: the expediter's published range for the same number of openings, against Placetta for those stores */
  function paintChain(P){
    const mine = P.s >= 2, n = mine ? P.s : 10, pz = mine ? P.total : n * 1490;
    const lo = n * 2000, hi = n * 7500;
    $("chH").textContent = mine ? fill("c96.chh", {n}) : t("c96.chex");
    $("chX").textContent = range(lo, hi);
    $("chXs").textContent = fill("c96.chxs", {n});
    $("chP").textContent = mine && P.from ? fill("c96.from", {usd: usd(pz)}) : usd(pz);
    $("chPs").textContent = n >= 10 ? fill("c96.chps10", {n}) : fill("c96.chps", {n});
    const L = $("chSl"), V = $("chS"), S = $("chSs");
    if (lo > pz){ L.textContent = t("c96.chsl"); V.textContent = range(lo - pz, hi - pz); S.textContent = t("c96.chss"); }
    else if (hi > pz){ L.textContent = t("c96.chup"); V.textContent = usd(hi - pz); S.textContent = t("c96.chupss"); }
    else { L.textContent = t("c96.chmore"); V.textContent = usd(pz - hi); S.textContent = t("c96.chmoress"); }
    $("chMine").hidden = mine;
  }
  function paintCalc(){ const P = price(); paintValue(P); paintChain(P); }
  // money fields keep their thousands separators as you type (only while the cursor is at the end, so editing mid-number works)
  [vR, vS].forEach(el => {
    const tidy = force => { const d = String(el.value).replace(/[^\d]/g, "").slice(0, 9), f = d ? (+d).toLocaleString("en-US") : "";
      if (el.value !== f && (force || el.selectionStart === el.value.length)) el.value = f; };
    el.addEventListener("input", () => { tidy(false); paintCalc(); });
    el.addEventListener("blur", () => tidy(true));
    el.addEventListener("change", () => track("value_calc", {rent: amt(vR) > 0, sales: amt(vS) > 0, weeks: +vW.value}));
  });
  vW.addEventListener("change", () => { paintCalc(); track("value_calc", {rent: amt(vR) > 0, sales: amt(vS) > 0, weeks: +vW.value}); });
  // stores and licenses sit behind one button, so three inputs show at a time
  const sl = $("c96sl"), chg = $("vChg");
  const openSl = open => { sl.hidden = !open; chg.setAttribute("aria-expanded", String(open)); };
  chg.addEventListener("click", () => { openSl(sl.hidden); track("fold_stores", {open: !sl.hidden}); });
  $("chMine").addEventListener("click", () => { openSl(true); sIn.focus(); sIn.select(); });
  // a city with a counted plan fills in its own license count, once per store, until the visitor changes the field
  const fillL = () => { if (!lTouched) lIn.value = (mix ? mix.n + mix.c : 11) * num(sIn, 1, 999, 1); };
  lIn.addEventListener("input", () => { lTouched = true; paintCalc(); });
  sIn.addEventListener("input", () => { fillL(); paintCalc(); });
  [sIn, lIn].forEach(el => el.addEventListener("change", () => track("compare_calc", {stores: num(sIn, 1, 999, 1), licenses: num(lIn, 0, 9999, 0)})));
  function paint(){
    paintYou();
    const c = cityOf(typed());
    if (!lTouched){ const p = c ? CITY_PRICES[c] : null; mix = p || (typed() ? null : TYPICAL); fillL(); }
    paintCalc();
  }
  if (hero) { let tm = 0; hero.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(paint, 250); }); }
  new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) paint(); }).observe(document.getElementById("cmp"));
  const orig = applyAll; applyAll = function(){ orig.apply(this, arguments); paint(); };
  paint();
})();
/* the coverage fold: opening it lets the map and the agency list measure themselves again */
(function(){ const w = document.getElementById("wtFold"); if (w) w.addEventListener("toggle", () => { dispatchEvent(new Event("resize")); track("fold_together", {open: w.open}); }); })();
(function(){ const f = document.getElementById("agFold"); if (f) f.addEventListener("toggle", () => { dispatchEvent(new Event("resize")); track("fold_agencies", {open: f.open}); }); })();
/* land97: every other fold does the same (a canvas, the industries scroll or the calculator measures itself again) */
document.querySelectorAll("details.fold97").forEach(d => { if (d.id === "wtFold" || d.id === "agFold") return; d.addEventListener("toggle", () => { dispatchEvent(new Event("resize")); track("fold_" + d.id, {open: d.open}); }); });
/* /land96:js */
/* land95:js */
/* land95 (Oct 21): tabs and folds that keep every section while shortening the page */
(function land95(){
  /* tabs: a .seg95 tablist shows one of its panels; arrow keys move between tabs. Opening a panel sends a resize, so a
     canvas, map or table inside it measures itself again */
  function pick(list, btn, focus){
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    tabs.forEach(x => { const on = x === btn; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = !on; });
    if (focus) btn.focus();
    dispatchEvent(new Event("resize"));
    track("tab_" + list.id, {tab: tabs.indexOf(btn)});
  }
  document.querySelectorAll(".seg95").forEach(list => {
    list.addEventListener("click", e => { const b = e.target.closest('[role="tab"]'); if (b) pick(list, b); });
    list.addEventListener("keydown", e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault();
      const tabs = [...list.querySelectorAll('[role="tab"]')], k = tabs.indexOf(document.activeElement); pick(list, tabs[(k + d + tabs.length) % tabs.length], true); });
  });

  /* folds: a long list shows its first few, and a button opens the rest. The CSS decides where a fold applies
     (some only on phones); the button hides itself where nothing is folded */
  const folds = [];
  function fold(list, o){
    if (!list) return;
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "more95"; btn.setAttribute("aria-expanded", "false");
    if (list.id) btn.setAttribute("aria-controls", list.id);
    list.classList.add("fold95");
    const label = () => { const open = list.classList.contains("open95"), n = list.querySelectorAll(o.items || ":scope > *").length;
      btn.textContent = open ? t(o.less) : t(o.all).replace("{n}", n); btn.hidden = n <= (o.keep || 0); };
    btn.addEventListener("click", () => { const open = list.classList.toggle("open95"); btn.setAttribute("aria-expanded", open); label(); track("fold_" + (list.id || o.name), {open}); if (!open && o.back) o.back.scrollIntoView({block: "nearest"}); });
    if (o.before) list.before(btn); else list.after(btn);
    folds.push(label); label();
  }
  const faq = document.getElementById("faqList");
  fold(faq, {keep: 6, all: "f95.all", less: "f95.less", back: faq});
  const inl = document.querySelector(".inlist");
  // land96: the sectors are one scrolling tab row now, so nothing folds there
  const mns = document.querySelector("#monitor .mnside");
  if (mns) { mns.id = mns.id || "mnSide"; fold(mns, {keep: 0, items: ".mnsc", all: "m95.more", less: "m95.less", before: true}); }
  // phones only (the CSS folds these below 768px or 1024px, and hides the buttons above)
  fold(document.querySelector("#pricing .prlist"), {keep: 3, items: "li", all: "g95.all", less: "g95.less", name: "included"});
  fold(document.getElementById("agTabs"), {keep: 4, items: ".agb", all: "ag95.all", less: "g95.less"});
  const relabel = () => folds.forEach(f => f());
  const orig = applyAll; applyAll = function(){ orig.apply(this, arguments); relabel(); };
})();
/* /land95:js */
/* phone95:js (Oct 21): the phone menu, the nav and price bar that step aside while you read, a testimonial card that
   keeps one height, a visible "more" on the stories tab bar, and the security list folded to four */
(function phone95(){
  const root = document.documentElement, hdr = document.getElementById("hdr"), sheet = document.getElementById("mSheet"), mb = document.getElementById("mnBtn");
  const setMenu = open => { if (!sheet || !mb) return; sheet.hidden = !open; mb.setAttribute("aria-expanded", open); mb.setAttribute("aria-label", t(open ? "menu.close" : "menu.open")); if (open) root.classList.remove("p95hide"); root.classList.toggle("menu-open", open); };
  if (mb) mb.addEventListener("click", () => { setMenu(sheet.hidden); track("menu_toggle", {open: !sheet.hidden}); });
  if (mb) { const orig = applyAll; applyAll = function(){ orig.apply(this, arguments); mb.setAttribute("aria-label", t(sheet.hidden ? "menu.open" : "menu.close")); }; }
  if (sheet) sheet.addEventListener("click", e => { if (e.target.closest("a,[data-open]")) setMenu(false); });
  document.addEventListener("click", e => { if (sheet && !sheet.hidden && !e.target.closest(".hwrap")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && sheet && !sheet.hidden) { setMenu(false); mb.focus(); } });
  /* scrolling down hides the nav and the price bar; scrolling up brings them back */
  const phone = matchMedia("(max-width:1023px)");
  let lastY = scrollY;
  addEventListener("scroll", () => { const y = scrollY, d = y - lastY; if (Math.abs(d) < 8) return; lastY = y;
    const hide = phone.matches && y > 120 && d > 0 && (!sheet || sheet.hidden) && !hdr.contains(document.activeElement);
    root.classList.toggle("p95hide", hide); }, {passive: true});
  /* testimonials: they turn on their own only while the card is on screen, and on phones only when tapped, so the
     page below never jumps while you read */
  const grid = document.getElementById("tsGrid");
  if (grid) new IntersectionObserver(es => { tsVis = es.some(e => e.isIntersecting) && !phone.matches; }, {threshold: .15}).observe(grid);
  /* stories tab bar: an arrow at the end while more names sit past the edge */
  const tabs = document.getElementById("tsTabs"), bar = document.getElementById("tsBar");
  if (tabs && bar) {
    const arr = document.createElement("button"); arr.type = "button"; arr.className = "p95arr"; arr.tabIndex = -1; arr.setAttribute("aria-hidden", "true"); arr.setAttribute("aria-label", lang === "zh" ? "更多" : "More");
    arr.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3l5 5-5 5"/></svg>';
    bar.appendChild(arr);
    const upd = () => { const end = tabs.scrollLeft + tabs.clientWidth >= tabs.scrollWidth - 4; tabs.classList.toggle("p95end", end); arr.hidden = end || !phone.matches; };
    arr.addEventListener("click", () => tabs.scrollBy({left: tabs.clientWidth * .7, behavior: "smooth"}));
    tabs.addEventListener("scroll", upd, {passive: true}); addEventListener("resize", upd);
    new MutationObserver(upd).observe(tabs, {childList: true}); upd();
  }
  /* case studies: on phones the tabs drop the "Case study" line each one repeats */
  const ct = document.getElementById("caseTabs");
  if (ct) { const dup = () => ct.querySelectorAll(".tstab span").forEach(x => x.classList.toggle("p95dup", x.textContent === t("bel.tag")));
    new MutationObserver(dup).observe(ct, {childList: true}); dup(); }
  /* security: four controls, then "Show all" */
  const sl = document.querySelector(".sc95lists");
  if (sl) { const btn = document.createElement("button"); btn.type = "button"; btn.className = "more95 p95fb"; btn.setAttribute("aria-expanded", "false");
    sl.id = sl.id || "scList"; btn.setAttribute("aria-controls", sl.id); sl.classList.add("p95f");
    const label = () => { const open = sl.classList.contains("p95o"); btn.textContent = open ? t("g95.less") : t("g95.all").replace("{n}", sl.querySelectorAll("li").length); };
    btn.addEventListener("click", () => { const open = sl.classList.toggle("p95o"); btn.setAttribute("aria-expanded", open); label(); track("fold_security", {open}); });
    sl.after(btn); label(); const orig = applyAll; applyAll = function(){ orig.apply(this, arguments); label(); };
  }
})();
/* /phone95:js */
/* land9 (Oct 29): the case studies, example plans, maps, freight routes and sectors are drawn on /more.html only, from
   /data/more.json, fetched there and nowhere else, so the home page carries none of it */
let moreP = null;
function moreData(){
  return moreP || (moreP = fetch("/data/more.json").then(r => r.json()).then(d => {
    Object.assign(HMAP, d.map); Object.assign(FLOWS, d.flows); Object.assign(FOC, d.foc); IND.push(...d.ind);
    CASES_ALL.push(...d.cases); CASES.push(...d.cases.map(caseOf)); TEA.push(...d.tea.map(c => Object.assign(c, {ex: 1})));
    applyAll(); renderMap(); renderInd();
    const h = location.hash.slice(1), el = h && document.getElementById(h); if (el) el.scrollIntoView({block: "start"});
  }).catch(() => {}));
}
if (PG_MORE) moreData();
track("page_view", {});
/* land99:js (Oct 29): the "Where are you opening?" boxes suggest places the way Airbnb's search does. Focus shows the
   most asked-for US cities, typing narrows them (English or Chinese, a neighborhood, a state). Each city has its own
   line icon, drawn here: a landmark or thing the place is known for. Picking one fills the box; nothing is sent. */
(function cityPick(){
  const P = (d, x) => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/>' + (x || "") + '</svg>';
  const C = (cx, cy, r) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>';
  // [name, Chinese, state, state in Chinese, icon, other names people type]
  // Airbnb-style suggestion art: a small flat, colored illustration of each city on a soft tile of its own color.
  // [tile color, shapes in a 32 box]
  const ART = {
    "New York City": ["#E6EEF9", '<rect x="15.3" y="2.5" width="1.4" height="5" rx=".7" fill="#7D8AA0"/><rect x="13.5" y="7" width="5" height="4.5" rx=".6" fill="#D6C29A"/><rect x="11.5" y="11" width="9" height="5" rx=".6" fill="#E2D2AE"/><rect x="9" y="15.5" width="14" height="14" rx=".8" fill="#EADDBE"/><rect x="16" y="11" width="4.5" height="5" fill="#CDB68A"/><rect x="16" y="15.5" width="7" height="14" fill="#D6C29A"/><path d="M11 18.5h2v2h-2zM11 22.5h2v2h-2zM11 26.5h2v2h-2zM14 18.5h1.5v2H14zM14 22.5h1.5v2H14zM18 18.5h2v2h-2zM18 22.5h2v2h-2zM18 26.5h2v2h-2zM14.5 12.5h1.5v2h-1.5z" fill="#FFE59A"/>'],
    "Los Angeles": ["#FFE9DA", '<circle cx="21" cy="12" r="7" fill="#FFB37A"/><path d="M2 26c6-3 22-3 28 0v4H2z" fill="#F2C48B"/><path d="M15 29c.4-5 .9-10 .3-15" stroke="#A8693A" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M15.5 13c-3-3.5-7.5-3.8-10.5-1.5 3.5-.4 6.5.3 10.5 1.5zM15.5 13c2.5-4 7-5 10.5-3-3.5 0-7 1-10.5 3zM15.5 13c-1-4-4-6.5-7.5-6.5 3 1.3 5.3 3.5 7.5 6.5zM15.5 13c1.5-3.5 4.5-5.5 7.5-5.5-2.7 1.3-5.2 3.2-7.5 5.5zM15.5 13c-3.3.2-6 2.3-7 5 2.2-2 4.6-3.6 7-5zM15.5 13c3 .8 5.3 3.2 5.8 6-1.8-2.4-3.8-4.4-5.8-6z" fill="#38A169"/>'],
    "San Francisco": ["#E3EFFA", '<path d="M0 22h32v10H0z" fill="#7DB4E0"/><path d="M0 24.5c3 0 3-1 6-1s3 1 6 1 3-1 6-1 3 1 6 1 3-1 6-1 3 1 4 1" stroke="#A9CFEE" stroke-width="1.2" fill="none"/><path d="M2 20h28v2.2H2z" fill="#D9472B"/><path d="M8 5h2.6v22H8zM21.4 5H24v22h-2.6z" fill="#E8552F"/><path d="M8 9h2.6M21.4 9H24M8 14h2.6M21.4 14H24" stroke="#B8381F" stroke-width="1"/><path d="M9.3 6c3 9 10.4 9 13.4 0M1 13c4 2 6.5 4.5 8.3 7M22.7 20c1.8-2.5 4.3-5 8.3-7" stroke="#E8552F" stroke-width="1.2" fill="none"/><path d="M12 12.5V20M14.5 14V20M17.5 14V20M20 12.5V20M4 15v5M6.5 17v3M25.5 17v3M28 15v5" stroke="#E8552F" stroke-width=".7"/>'],
    "San Jose": ["#E5F5EC", '<path d="M9 5v3M13 5v3M17 5v3M21 5v3M9 24v3M13 24v3M17 24v3M21 24v3M5 10h3M5 14h3M5 18h3M5 22h3M24 10h3M24 14h3M24 18h3M24 22h3" stroke="#9AA7B7" stroke-width="1.6" stroke-linecap="round"/><rect x="7" y="7" width="18" height="18" rx="3" fill="#2E3A4D"/><rect x="11" y="11" width="10" height="10" rx="1.6" fill="#3DCB8B"/><path d="M13 14h6M13 16.5h4M13 19h5" stroke="#1F8F5C" stroke-width="1.2" stroke-linecap="round"/><circle cx="9.5" cy="9.5" r=".9" fill="#5C6B80"/>'],
    "Houston": ["#ECE9FC", '<path d="M13 23.5c0 3 1.5 5.5 3 7 1.5-1.5 3-4 3-7z" fill="#FF9F1C"/><path d="M14.5 23.5c0 2 .7 3.6 1.5 4.6.8-1 1.5-2.6 1.5-4.6z" fill="#FFD43B"/><path d="M11.5 17l-4 4v4l4-2.5zM20.5 17l4 4v4l-4-2.5z" fill="#E5484D"/><path d="M16 2c4 3 5.5 8 5.5 14 0 3-.5 6-1 8h-9c-.5-2-1-5-1-8C10.5 10 12 5 16 2z" fill="#F4F6FB"/><path d="M16 2c4 3 5.5 8 5.5 14 0 3-.5 6-1 8H16z" fill="#DDE2EE"/><path d="M16 2c1.9 1.4 3.2 3.2 4.1 5.5h-8.2C12.8 5.2 14.1 3.4 16 2z" fill="#E5484D"/><circle cx="16" cy="13" r="2.6" fill="#5B8DEF" stroke="#C3CCDF" stroke-width="1"/><path d="M15 17v7h2v-7z" fill="#C5CCDB"/>'],
    "Seattle": ["#E2F1F6", '<path d="M0 26l9-11 6 6 5-5 12 10v6H0z" fill="#C9E0EA"/><path d="M9 15l-2.5 3 2.5-.6 2.4 1z" fill="#fff"/><path d="M16 2v5" stroke="#8C97A8" stroke-width="1.4" stroke-linecap="round"/><path d="M9 9.5h14l-2.5 3h-9z" fill="#F2A541"/><path d="M10.5 8h11l1.5 1.5H9z" fill="#E08F2A"/><path d="M14.6 12.5L12 30M17.4 12.5L20 30" stroke="#7D899B" stroke-width="1.6" stroke-linecap="round"/><path d="M13 19h6M12.5 23h7" stroke="#7D899B" stroke-width="1"/><path d="M8 30h16" stroke="#6E7A8C" stroke-width="1.6" stroke-linecap="round"/>'],
    "Chicago": ["#EEF1F6", '<path d="M3 20V9h3v-3h3v14zM10 20V4h4v16zM15 20V8h3v12zM19 20v-9h4v9zM24 20V6h3v3h2v11z" fill="#C3CCDA"/><path d="M4 23c0-5 5-8 12-8s12 3 12 8c0 2.6-2.4 4-5 4-1.5 0-3-1.2-7-1.2S10.5 27 9 27c-2.6 0-5-1.4-5-4z" fill="#A9B5C6"/><path d="M4 23c0-5 5-8 12-8s12 3 12 8c-5-3-19-3-24 0z" fill="#D7DEE8"/><path d="M9 18.5c3-1.4 10-1.4 14 .3" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M2 29h28" stroke="#9AA6B8" stroke-width="1.4" stroke-linecap="round"/>'],
    "Boston": ["#E3EEF9", '<path d="M0 26c4-1.5 8-1.5 12 0s8 1.5 12 0 6-1 8-.5V32H0z" fill="#5E9ED6"/><path d="M5 7l4 1.5M27 7l-4 1.5" stroke="#FFD34D" stroke-width="1.6" stroke-linecap="round"/><path d="M13 9h6l1.8 18h-9.6z" fill="#F6F7FA"/><path d="M12.6 13h6.8l.4 4h-7.6zM11.9 21h8.2l.4 4h-9z" fill="#E5484D"/><rect x="13.5" y="5" width="5" height="4" rx="1" fill="#FFD34D"/><path d="M12.5 5l3.5-3 3.5 3z" fill="#E5484D"/><path d="M12 9h8" stroke="#2E3A4D" stroke-width="1.2" stroke-linecap="round"/>'],
    "Miami": ["#FFE7EE", '<path d="M0 26c4-1.5 8-1.5 12 0s8 1.5 12 0 6-1 8-.5V32H0z" fill="#8FD6E8"/><path d="M15 20v8M15 23.5l-3 2.5" stroke="#F06A8D" stroke-width="1.5" stroke-linecap="round" fill="none"/><path d="M11 17c3-4.5 12-5 16-.5-1.5 4.5-7.5 6.5-13 5-2.6-.7-3.8-2.5-3-4.5z" fill="#FF8FAE"/><path d="M17 15c3.5-1 7.5-.3 10 1.5-2.5 1-6 1.2-10-1.5z" fill="#FF6F96"/><path d="M12.5 7.5c-3 2.5-1.5 5 0 7.5s1.2 4-.8 5" stroke="#FF8FAE" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="12" cy="6" r="2.4" fill="#FF8FAE"/><path d="M13.8 5.5l3.5 1.5-2.2 1.6z" fill="#2E3A4D"/><circle cx="11.6" cy="5.6" r=".6" fill="#2E3A4D"/>'],
    "Dallas": ["#FFF2D6", '<path d="M16 3.5l3.7 7.8 8.5.9-6.4 5.8 1.8 8.4L16 22.1l-7.6 4.3 1.8-8.4-6.4-5.8 8.5-.9z" fill="#F5B82E"/><path d="M16 3.5l3.7 7.8 8.5.9-6.4 5.8 1.8 8.4L16 22.1z" fill="#E39E12"/><path d="M16 9.5l1.8 3.8 4.1.4-3.1 2.8.9 4.1-3.7-2.1z" fill="#F7C95A" opacity=".7"/>'],
    "Austin": ["#ECE6F8", '<circle cx="22" cy="10" r="6" fill="#FFE08A"/><circle cx="24" cy="8.5" r="1.2" fill="#F5CC5C"/><path d="M0 27l5-3 4 2 5-4 5 3 5-2 8 3v6H0z" fill="#B7A6DB"/><path d="M16 13l-1.3-2v3.3c-1.4 0-2 1-2 2.6-2-2-5.4-2.4-10-1.3 2.7 1.3 4 3.3 4 6 1.3-1.3 3.4-1.3 4.7 0 .7-1.3 2-2 3.3-1.3.4 2 .9 3.3 1.3 4 .4-.7.9-2 1.3-4 1.3-.7 2.6 0 3.3 1.3 1.3-1.3 3.4-1.3 4.7 0 0-2.7 1.3-4.7 4-6-4.6-1.1-8-.7-10 1.3 0-1.6-.6-2.6-2-2.6V11z" fill="#3B3152"/>'],
    "Washington, DC": ["#E7EDF8", '<path d="M16 2v3" stroke="#8792A6" stroke-width="1.2"/><path d="M12.5 5.5h7l-1 2h-5z" fill="#E3E8F0"/><path d="M10 12a6 6 0 0 1 12 0z" fill="#F8F9FC"/><path d="M16 6a6 6 0 0 1 6 6h-6z" fill="#DCE3EE"/><rect x="9" y="12" width="14" height="3" fill="#E6EBF3"/><path d="M3 17h26l-2-2H5z" fill="#F1F4F9"/><rect x="3" y="17" width="26" height="10" fill="#F8F9FC"/><path d="M5.5 18.5v7M9 18.5v7M12.5 18.5v7M16 18.5v7M19.5 18.5v7M23 18.5v7M26.5 18.5v7" stroke="#C5CEDD" stroke-width="1.4"/><path d="M1 29h30" stroke="#9AA6B8" stroke-width="1.6" stroke-linecap="round"/><path d="M11 12.5v2.5M14 12.5v2.5M18 12.5v2.5M21 12.5v2.5" stroke="#C5CEDD" stroke-width=".9"/>'],
    "Atlanta": ["#FFEAE0", '<path d="M16 10c-6.5 0-10.5 4.5-10.5 10S10 30 16 30s10.5-4.5 10.5-10S22.5 10 16 10z" fill="#FFA06E"/><path d="M16 10c6.5 0 10.5 4.5 10.5 10S22 30 16 30c2.5-3 3-12.5 0-20z" fill="#FF7F5C"/><ellipse cx="11.5" cy="16" rx="2.2" ry="3" fill="#FFC3A0" opacity=".8"/><path d="M16 10c0-2.5.8-4 2-5.5" stroke="#8A5A33" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M17.5 7.5c2.5-3.5 6.5-4 9-2.5-1.5 3-5.5 4.5-9 2.5z" fill="#46B06A"/>'],
    "Philadelphia": ["#F6EEDF", '<rect x="5" y="4" width="22" height="3" rx="1.2" fill="#7A5230"/><path d="M16 7v3" stroke="#6B4729" stroke-width="2"/><path d="M9 25c1.5-2.5 1.5-6 1.5-10a5.5 5.5 0 0 1 11 0c0 4 0 7.5 1.5 10z" fill="#C08A52"/><path d="M16 9.5a5.5 5.5 0 0 1 5.5 5.5c0 4 0 7.5 1.5 10h-7z" fill="#A06C38"/><rect x="7" y="24.5" width="18" height="2.6" rx="1.3" fill="#8C5C2F"/><path d="M15.2 13.5l1.4 2.5-1.6 2.5 1.4 2.6" stroke="#4A3220" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="16" cy="29" r="1.6" fill="#7A5230"/>'],
    "Las Vegas": ["#FBE5F1", '<path d="M16 5l10 4.5-10 4.5-10-4.5z" fill="#F36B70"/><path d="M6 9.5l10 4.5v13l-10-4.5z" fill="#E5484D"/><path d="M26 9.5l-10 4.5v13l10-4.5z" fill="#C7353A"/><ellipse cx="16" cy="9.5" rx="1.5" ry=".8" fill="#fff"/><circle cx="9" cy="14.5" r="1.1" fill="#fff"/><circle cx="13" cy="20.5" r="1.1" fill="#fff"/><circle cx="19.5" cy="16" r="1.1" fill="#fff"/><circle cx="22.5" cy="14.5" r="1.1" fill="#fff"/><circle cx="19.5" cy="22" r="1.1" fill="#fff"/><circle cx="22.5" cy="20.5" r="1.1" fill="#fff"/>'],
    "Irvine": ["#FFF0D9", '<circle cx="16" cy="18" r="10" fill="#FF9F1C"/><path d="M16 8a10 10 0 0 1 0 20c4-3 4.5-17 0-20z" fill="#F28C0F"/><ellipse cx="12" cy="14" rx="2.4" ry="1.6" fill="#FFC56B" transform="rotate(-30 12 14)"/><path d="M16 8.5c0-2 .5-3.2 1.5-4.5" stroke="#7A5230" stroke-width="1.4" stroke-linecap="round"/><path d="M17 6c2-3 6-3.5 8.5-2-1.5 3-5.5 4-8.5 2z" fill="#46B06A"/>'],
    "Phoenix": ["#FFEBDB", '<circle cx="23" cy="9" r="5" fill="#FFC15E"/><path d="M0 27c6-2 26-2 32 0v5H0z" fill="#EFBF7A"/><path d="M13 28V8a3 3 0 0 1 6 0v20z" fill="#3FA66B"/><path d="M16 5a3 3 0 0 1 3 3v20h-3z" fill="#2E8C55"/><path d="M13 18H9.5A2.5 2.5 0 0 1 7 15.5V12a1.5 1.5 0 0 1 3 0v3h3zM19 15h3v-3.5a1.5 1.5 0 0 1 3 0V14a3.5 3.5 0 0 1-3.5 3.5H19z" fill="#3FA66B"/><path d="M14.5 9v17M17.5 9v17" stroke="#2A7D4B" stroke-width=".6"/><circle cx="16" cy="4.8" r="1.2" fill="#FF6F96"/>'],
    "Jersey City": ["#E3EFFA", '<path d="M4 18v-6h3v6zM8 18V8h3v10zM12 18v-8h2.5v8zM20 18V9h3v9zM24 18v-5h3v5z" fill="#BFCBDB"/><path d="M15 18V5h4v13z" fill="#A9B7CB"/><path d="M0 24h32v8H0z" fill="#7DB4E0"/><path d="M5 20.5l2.5 5h17l2.5-5z" fill="#F5F7FB"/><path d="M5 20.5h22l-.8 1.6H5.8z" fill="#2F6FB8"/><rect x="10" y="16.5" width="12" height="4" rx="1" fill="#FFFFFF"/><path d="M11.5 18h2M15 18h2M18.5 18h2" stroke="#5B8DEF" stroke-width="1.3" stroke-linecap="round"/><rect x="14" y="13.5" width="4" height="3" fill="#E5484D"/><path d="M0 27c3 0 3-1 6-1s3 1 6 1 3-1 6-1 3 1 6 1 3-1 6-1" stroke="#A9CFEE" stroke-width="1.2" fill="none"/>'],
    "Cupertino": ["#E9F6E5", '<path d="M3 28c6-2 20-2 26 0v4H3z" fill="#A8D88F"/><path d="M15 28v-9" stroke="#8A5A33" stroke-width="2.4" stroke-linecap="round"/><path d="M15 22l-3-2.5M15 21l3-2.5" stroke="#8A5A33" stroke-width="1.4" stroke-linecap="round"/><circle cx="15" cy="12" r="9" fill="#5DBB63"/><circle cx="18" cy="10" r="5.5" fill="#6FCB72"/><circle cx="11" cy="10" r="1.6" fill="#FF8A3D"/><circle cx="18" cy="15" r="1.6" fill="#FF8A3D"/><circle cx="14.5" cy="16" r="1.4" fill="#FF8A3D"/><circle cx="19" cy="8" r="1.4" fill="#FF8A3D"/>'],
    "Milpitas": ["#FFF5D4", '<path d="M16 3c-3 0-4.5 4.5-4.5 11.5S13 26 16 26s4.5-4.5 4.5-11.5S19 3 16 3z" fill="#F7C948"/><path d="M16 3c3 0 4.5 4.5 4.5 11.5S19 26 16 26z" fill="#ECB52A"/><path d="M12.2 8h7.6M11.6 12h8.8M11.6 16h8.8M12 20h8M14 4.5v20M18 4.5v20" stroke="#D99E1E" stroke-width=".7" opacity=".8"/><path d="M11.5 15c-3.5 0-5.5 3.5-6.5 11 4.5 0 8-1.8 10.5-5.5zM20.5 15c3.5 0 5.5 3.5 6.5 11-4.5 0-8-1.8-10.5-5.5z" fill="#5FB84E"/><path d="M16 26v3" stroke="#4E9A40" stroke-width="2" stroke-linecap="round"/>'],
    "Daly City": ["#EDF1F6", '<path d="M0 22c6-6 14-7 20-4s9 2 12 0v14H0z" fill="#9ACB8B"/><path d="M4 22h4.5v4H4zM9.5 21h4.5v5H9.5zM15 22h4.5v4H15zM20.5 21H25v5h-4.5zM26 22h4v4h-4z" fill="#FFB3C1"/><path d="M9.5 21h4.5v5H9.5zM20.5 21H25v5h-4.5z" fill="#A6D3F2"/><path d="M15 22h4.5v4H15z" fill="#FFE08A"/><path d="M3.5 22l2.75-2 2.75 2zM9 21l2.75-2 2.75 2zM14.5 22l2.75-2 2.75 2zM20 21l2.75-2 2.75 2zM25.5 22l2.25-2 2.25 2z" fill="#E07A8B"/><path d="M7 14a4 4 0 0 1 .8-7.9 5.5 5.5 0 0 1 10.6 1.4A3.4 3.4 0 0 1 18.5 14z" fill="#fff"/><path d="M17 16a3 3 0 0 1 .6-5.9 4 4 0 0 1 7.8 1A2.5 2.5 0 0 1 25.5 16z" fill="#fff" opacity=".85"/>'],
    "San Diego": ["#E2F3FB", '<circle cx="24" cy="8" r="4" fill="#FFC15E"/><path d="M0 25h32v7H0z" fill="#5DB3E4"/><path d="M15 4v18" stroke="#7A5230" stroke-width="1.2"/><path d="M16 5l9 15h-9z" fill="#FFFFFF"/><path d="M14 8l-7 12h7z" fill="#FF8A65"/><path d="M5 22h22l-3 4.5H8z" fill="#2F6FB8"/><path d="M0 28c3 0 3-1 6-1s3 1 6 1 3-1 6-1 3 1 6 1 3-1 6-1" stroke="#9AD3F0" stroke-width="1.2" fill="none"/>'],
    "Denver": ["#E5EFFA", '<circle cx="25" cy="7" r="3.5" fill="#FFD166"/><path d="M1 28l9-16 5 7 4-6 12 15z" fill="#7E9CCB"/><path d="M10 12l-3.2 5.7 2-1 1.7 1.3 1.6-1.6 1.6.9zM19 13l-2.4 3.6 1.6-.4 1 1 1.3-1 1 .4z" fill="#FFFFFF"/><path d="M1 28l6-7 5 4 6-5 6 4 7-2v6H1z" fill="#4F6E9E"/><path d="M1 30h30" stroke="#3D5A86" stroke-width="2" stroke-linecap="round"/>'],
    "Nashville": ["#FCEBDC", '<path d="M18.5 13.5L26 6" stroke="#6B4A2B" stroke-width="2.6" stroke-linecap="round"/><path d="M24.5 3.5l4 4-2.5 1.5-3-3z" fill="#4A3320"/><path d="M18.5 13.5c-2-2-5.3-1.6-6.6.6-.8 1.3-.3 2.4-1.6 3.2-1.6.9-3.7.5-4.8 2.4-1.3 2.4 0 5.3 2.1 6.6s5 1.1 6.4-1c1-1.7.6-3.4 1.6-4.8.8-1 2.1-.8 3.2-1.8 1.8-1.6 1.7-3.8-.3-5.2z" fill="#E0913F"/><path d="M18.8 13.7c2 1.4 2.1 3.6.3 5.2-1.1 1-2.4.8-3.2 1.8-1 1.4-.6 3.1-1.6 4.8-1.4 2.1-4.3 2.3-6.4 1z" fill="#C2722A"/><circle cx="12.6" cy="19.4" r="1.8" fill="#4A3320"/><path d="M8.5 23.5l1.8 1.8" stroke="#4A3320" stroke-width="1.6" stroke-linecap="round"/><path d="M10 22l14-14" stroke="#F6E1C3" stroke-width=".5"/>'],
    "Portland": ["#FDE7EC", '<path d="M16 17v13" stroke="#3E9A5C" stroke-width="1.8" stroke-linecap="round"/><path d="M16 24c-3.5 0-6-1.5-7-4.5 3.5 0 5.7 1.5 7 4.5zM16 26c3 0 5.5-1.3 6.5-4-3.2 0-5.3 1.3-6.5 4z" fill="#46B06A"/><path d="M16 3.5c-4.5 0-7.5 3.2-7.5 7.2S11.5 18 16 18s7.5-3.3 7.5-7.3-3-7.2-7.5-7.2z" fill="#F0506A"/><path d="M16 3.5c4.5 0 7.5 3.2 7.5 7.2S20.5 18 16 18c2.5-2.5 3.5-11.5 0-14.5z" fill="#D63A55"/><path d="M16 7.5c-2 0-3.3 1.4-3.3 3s1.3 3 3.3 3 3-1.3 3-3M12 5.5c1.8 1 3 3 3 5.5M20.5 6.5c-1 .8-1.5 2-1.6 3.4" stroke="#A8253D" stroke-width="1" fill="none" stroke-linecap="round"/>'],
    "Honolulu": ["#DFF5F7", '<circle cx="24" cy="8" r="4.5" fill="#FFC15E"/><path d="M2 22c3.5 0 5-11 12-11 4.5 0 6 3 6 6-3-1.5-6 0-6 3 0 4 6 5 10 2.5 1.5 3 5 3.5 6 3.5v6H2z" fill="#2BA4C8"/><path d="M14 11c4.5 0 6 3 6 6-3-1.5-6 0-6 3-1.5-3-1.5-6.5 0-9z" fill="#E8F8FB"/><path d="M2 28c3 0 3-1 6-1s3 1 6 1 3-1 6-1 3 1 6 1 3-1 6-1" stroke="#9BDDEB" stroke-width="1.3" fill="none"/>'],
  };
  const A = n => '<svg viewBox="0 0 32 32" width="44" height="44" fill="none" aria-hidden="true"><rect width="32" height="32" fill="' + ART[n][0] + '"/>' + ART[n][1] + '</svg>';
  const CITIES = [
    ["New York City", "紐約", "New York", "紐約州", A("New York City"), ["nyc", "new york", "manhattan", "brooklyn", "queens", "flushing", "法拉盛", "紐約市"]],
    ["Los Angeles", "洛杉磯", "California", "加利福尼亞州", A("Los Angeles"), ["la", "l a", "hollywood", "alhambra", "arcadia", "洛杉磯縣"]],
    ["San Francisco", "舊金山", "California", "加利福尼亞州", A("San Francisco"), ["sf", "s f", "san fran", "三藩市"]],
    ["San Jose", "聖何塞", "California", "加利福尼亞州", A("San Jose"), ["silicon valley", "硅谷", "聖荷西"]],
    ["Houston", "休斯頓", "Texas", "得克薩斯州", A("Houston"), ["休士頓"]],
    ["Seattle", "西雅圖", "Washington", "華盛頓州", A("Seattle"), []],
    ["Chicago", "芝加哥", "Illinois", "伊利諾伊州", A("Chicago"), ["chi", "芝城"]],
    ["Boston", "波士頓", "Massachusetts", "馬薩諸塞州", A("Boston"), []],
    ["Miami", "邁阿密", "Florida", "佛羅里達州", A("Miami"), ["miami beach", "邁阿密海灘"]],
    ["Dallas", "達拉斯", "Texas", "得克薩斯州", A("Dallas"), []],
    ["Austin", "奧斯汀", "Texas", "得克薩斯州", A("Austin"), []],
    ["Washington, DC", "華盛頓特區", "District of Columbia", "哥倫比亞特區", A("Washington, DC"), ["dc", "d c", "washington dc", "華府"]],
    ["Atlanta", "亞特蘭大", "Georgia", "佐治亞州", A("Atlanta"), []],
    ["Philadelphia", "費城", "Pennsylvania", "賓夕法尼亞州", A("Philadelphia"), ["philly"]],
    ["Las Vegas", "拉斯維加斯", "Nevada", "內華達州", A("Las Vegas"), ["vegas", "賭城"]],
    ["Irvine", "爾灣", "California", "加利福尼亞州", A("Irvine"), ["orange county", "oc", "橙縣"]],
    ["Phoenix", "鳳凰城", "Arizona", "亞利桑那州", A("Phoenix"), []],
    ["Jersey City", "澤西市", "New Jersey", "新澤西州", A("Jersey City"), []],
    ["Cupertino", "庫比蒂諾", "California", "加利福尼亞州", A("Cupertino"), []],
    ["Milpitas", "米爾皮塔斯", "California", "加利福尼亞州", A("Milpitas"), []],
    ["Daly City", "戴利城", "California", "加利福尼亞州", A("Daly City"), []],
    ["San Diego", "聖地亞哥", "California", "加利福尼亞州", A("San Diego"), ["聖迭戈"]],
    ["Denver", "丹佛", "Colorado", "科羅拉多州", A("Denver"), []],
    ["Nashville", "納什維爾", "Tennessee", "田納西州", A("Nashville"), []],
    ["Portland", "波特蘭", "Oregon", "俄勒岡州", A("Portland"), []],
    ["Honolulu", "檀香山", "Hawaii", "夏威夷州", A("Honolulu"), ["hawaii", "夏威夷", "火奴魯魯"]],
  ];
  const ABBR = {"New York":"ny","California":"ca","Texas":"tx","Washington":"wa","Illinois":"il","Massachusetts":"ma","Florida":"fl","District of Columbia":"dc","Georgia":"ga","Pennsylvania":"pa","Nevada":"nv","Arizona":"az","New Jersey":"nj","Colorado":"co","Tennessee":"tn","Oregon":"or","Hawaii":"hi"};
  const POPULAR = 8;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const fold = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[.,，]/g, " ").replace(/\s+/g, " ").trim();
  const keysOf = c => [c[0], c[1], ...c[5]].map(fold);
  function score(q, c){
    const f = fold(typedZh(q)); if (!f) return 1;
    const ks = keysOf(c), st = [fold(c[2]), c[3], ABBR[c[2]] || ""];
    if (fold(c[0]).startsWith(f) || c[1].startsWith(f)) return 5;
    if (ks.some(k => k.startsWith(f))) return 4;
    if (ks.some(k => k.includes(" " + f) || (/[㐀-鿿]/.test(f) && k.includes(f)))) return 3;
    // "san jose ca", "austin, texas": the city, then its state
    const ws = f.split(" ");
    for (let i = ws.length - 1; i > 0; i--){ const a = ws.slice(0, i).join(" "), b = ws.slice(i).join(" ");
      if (ks.some(k => k.startsWith(a)) && st.some(s => s && s.startsWith(b))) return 3; }
    if (f.length >= 2 && st.some(s => s && s.startsWith(f))) return 2;
    return 0;
  }
  const zh = () => (document.documentElement.lang || "").startsWith("zh");
  const nameOf = c => zh() ? c[1] : c[0];
  const subOf = c => zh() ? c[3] : c[2];
  const bold = (label, q) => { const f = typedZh(q).trim(); if (!f) return esc(label); const i = label.toLowerCase().indexOf(f.toLowerCase());
    return i < 0 ? esc(label) : esc(label.slice(0, i)) + "<b>" + esc(label.slice(i, i + f.length)) + "</b>" + esc(label.slice(i + f.length)); };

  /* What the list answers to: the place, wherever it stands in the line. "milk tea shop in los" looks for "los", and a pick
     writes the rest of that word and leaves the business alone (until Dec 26 it answered a bare city only, and a pick
     wiped what was typed before it). */
  /* A place that stands finished at the end of the line is left alone: "Austin, TX", "Miami FL", "Plano". Until Dec 26 the list took
     "TX" for a city being typed and offered Houston first, so Enter turned "bakery in Austin, TX" into "bakery in Austin, Houston". */
  function finished(line, head, q){
    const f = fold(typedZh(q)); if (!f) return false;
    if (WH) { const p = WH.read(q).place, all = WH.read(line).place; return !!p && !p.wide || !!all && !all.wide && (p ? all.cc === p.cc && (!p.st || p.st === all.st) : all.st.toLowerCase() === f); }
    // before the reader is here: a city's own name, with its state or without, or a state after a comma
    return CITIES.some(c => keysOf(c).some(k => k === f || f === k + " " + (ABBR[c[2]] || "") || f === k + " " + fold(c[2]))) || /[,，]\s*$/.test(head) && (f.length === 2 && !/[㐀-鿿]/.test(f) || CITIES.some(c => fold(c[2]) === f || c[3] === f));
  }
  const cutAt = q => { const m = /^([\s\S]*(?:\b(?:in|at|near)\s+|[,，]\s*))([^,，]*)$/i.exec(q); return m && m[1].trim() ? [m[1], m[2]] : ["", q]; };
  ["st-hero", "st-final"].forEach(id => {
    const inp = document.getElementById(id); if (!inp) return;
    const wrap = inp.closest(".stwrap"), form = inp.closest("form"), hero = id === "st-hero";
    const box = document.createElement("div"); box.className = "cpk"; box.hidden = true; box.id = id + "-list"; box.setAttribute("role", "listbox");
    document.body.appendChild(box);
    inp.setAttribute("role", "combobox"); inp.setAttribute("aria-autocomplete", "list"); inp.setAttribute("aria-expanded", "false"); inp.setAttribute("aria-controls", box.id);
    let rows = [], act = -1, picked = false;
    function render(){
      const [head, q] = cutAt(inp.value), f = fold(typedZh(q));
      // on the first screen it opens for a place being written, not for an empty box: the shop is over it
      if (hero && !inp.value.trim() || finished(inp.value, head, q)) { close(); return; }
      rows = q.trim() ? CITIES.map((c, i) => ({c, n: score(q, c), i})).filter(x => x.n > 0).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, hero ? 3 : 6).map(x => x.c) : CITIES.slice(0, hero ? 3 : POPULAR);
      if (!rows.length || (rows.length === 1 && fold(nameOf(rows[0])) === fold(q))) { close(); return; }
      // Enter takes the first one only when it is the word being typed, finished ("los": Los Angeles); any other is there to be chosen
      act = f && (fold(rows[0][0]).startsWith(f) || rows[0][1].startsWith(f)) ? 0 : -1;
      box.innerHTML = (q.trim() ? "" : '<p class="cpkh">' + (zh() ? "熱門開店城市" : "Popular places to open") + "</p>") +
        rows.map((c, i) => '<div class="cpko' + (i === act ? " on" : "") + '" role="option" id="' + id + "-o" + i + '" aria-selected="' + (i === act) + '" data-i="' + i + '"><span class="cpki">' + c[4] + '</span><span class="cpkt"><span class="cpkn">' + bold(nameOf(c), q) + '</span><span class="cpks">' + esc(subOf(c)) + "</span></span></div>").join("");
      box.hidden = false; inp.setAttribute("aria-expanded", "true"); paintAct();
      place();
    }
    // the list floats over the page (the hero clips anything inside it), under the box, or above it when there's no room
    function place(){
      if (box.hidden) return;
      const r = form.getBoundingClientRect(), need = Math.min(box.scrollHeight, 420) + 12;
      // room below the box (over a phone's keyboard, when it's up), and above it under the fixed site header
      const seen = window.visualViewport ? visualViewport.height + visualViewport.offsetTop : innerHeight, below = seen - r.bottom - 16, above = r.top - 96;
      const up = below < Math.min(need, 240) && above > below;
      box.style.maxHeight = Math.max(160, Math.min(420, up ? above : below)) + "px";
      box.style.left = r.left + "px"; box.style.width = r.width + "px";
      box.style.top = up ? "auto" : (r.bottom + 8) + "px";
      box.style.bottom = up ? (innerHeight - r.top + 8) + "px" : "auto";
    }
    addEventListener("scroll", place, {passive: true}); addEventListener("resize", place);
    function paintAct(){ [...box.querySelectorAll(".cpko")].forEach((o, i) => { o.classList.toggle("on", i === act); o.setAttribute("aria-selected", String(i === act)); });
      if (act >= 0) inp.setAttribute("aria-activedescendant", id + "-o" + act); else inp.removeAttribute("aria-activedescendant"); }
    function close(){ box.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); act = -1; }
    function pick(i){ const c = rows[i]; if (!c) return; inp.value = cutAt(inp.value)[0] + nameOf(c); picked = true; close();
      inp.dispatchEvent(new Event("input", {bubbles: true}));
      if (typeof track === "function") track("city_suggestion_pick", {source: form.dataset.src, city: c[0], typed: !!inp.value}); inp.focus(); }
    inp.addEventListener("focus", () => { if (!WH) whLoad().then(() => { if (!box.hidden) render(); }); if (!picked) render(); }); if (entered(inp) && !inp.value) render();
    inp.addEventListener("click", () => { if (box.hidden) render(); });
    inp.addEventListener("input", e => { if (e.isTrusted) { picked = false; render(); } });
    inp.addEventListener("keydown", e => {
      if (e.isComposing) return;      // an Enter that ends a word in Chinese input is the keyboard's
      if (box.hidden) { if (e.key === "ArrowDown") { render(); e.preventDefault(); } return; }
      if (e.key === "ArrowDown") { act = Math.min(rows.length - 1, act + 1); paintAct(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { act = Math.max(-1, act - 1); paintAct(); e.preventDefault(); }
      else if (e.key === "Enter" && act >= 0) { e.preventDefault(); pick(act); }
      else if (e.key === "Escape") { close(); e.stopPropagation(); }
      else if (e.key === "Tab") close();
    });
    // pointerdown, not click, so the pick lands before the input's blur closes the list
    box.addEventListener("pointerdown", e => { const o = e.target.closest(".cpko"); if (o) { e.preventDefault(); pick(+o.dataset.i); } });
    inp.addEventListener("blur", () => setTimeout(close, 120));
    form.addEventListener("submit", () => close());
    if (wrap) wrap.classList.add("cpkw");
  });
})();
/* Dec 7: the footer's question box (claude.com's "How can I help you today?", for permits). On another page it is a plain
   form to /?ask=...; here the question is answered as if typed into the hero's box, and taken out of the address. */
(() => {
  const u = new URL(location.href); if (!u.searchParams.has("ask")) return;
  const q = (u.searchParams.get("ask") || "").replace(/\s+/g, " ").trim().slice(0, 200);
  u.searchParams.delete("ask"); history.replaceState(history.state, "", u.pathname + u.search + u.hash);
  if (q) startPlan(q, "footer_ask", document.getElementById("st-hero"));
})();
})();

/* ============ section links: real paths (/pricing, /faq ...), never a # in the address bar or in a shared link ============ */
const SEC_PATH = {top: "/", how: "/how-it-works", pricing: "/pricing", faq: "/faq", backers: "/backers", sample: "/sample-plan"};
const PATH_SEC = Object.fromEntries(Object.entries(SEC_PATH).map(([k, v]) => [v, k]));
const secRM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function goSec(sec, smooth){ const el = document.getElementById(sec); if (!el) return false;
  // a section folded away (land97) opens before the page scrolls to it
  for (let d = el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
  const hd = document.getElementById(el.getAttribute("aria-labelledby") || ""), own = hd && hd.closest("details.fold97"); if (own) own.open = true;
  if (sec === "top") scrollTo({top: 0, behavior: smooth && !secRM() ? "smooth" : "auto"}); else { el.scrollIntoView({behavior: smooth && !secRM() ? "smooth" : "auto", block: "start"}); landOn(el); } return true; }
/* What stands between here and there may take its real height while the page is on its way (a part's script, a picture): once the page has stopped it is made exact, unless they have taken the page in hand themselves (2026-12-31) */
function landOn(el, n = 0){ const at = () => el.getBoundingClientRect().top + scrollY, was = at(), T = ["wheel", "touchstart", "pointerdown", "keydown"]; let off = false; const theirs = () => { off = true; }; T.forEach(t => addEventListener(t, theirs, {passive: true, once: true}));
  const check = () => { T.forEach(t => removeEventListener(t, theirs)); if (off || n > 2 || Math.abs(at() - was) < 3) return; el.scrollIntoView({behavior: secRM() ? "auto" : "smooth", block: "start"}); landOn(el, n + 1); };
  let y = -1, k = 0; const still = () => { if (off) return check(); if (scrollY === y && k > 3) return check(); y = scrollY; if (++k < 40) setTimeout(still, 120); else check(); }; setTimeout(still, 120); }
document.addEventListener("click", e => { const a = e.target.closest("a[data-sec]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  if (!goSec(a.dataset.sec, true)) return; e.preventDefault(); const path = SEC_PATH[a.dataset.sec]; if (location.pathname !== path) history.pushState({sec: a.dataset.sec}, "", path + location.search); });
addEventListener("popstate", () => { const sec = PATH_SEC[location.pathname.replace(/\/+$/, "") || "/"]; if (sec) goSec(sec, true); });
// an old link with a # still lands in the right place, and the # is dropped from the address bar. A # that names a part
// of this page and isn't one of the home page's sections (/more.html#trust, #experts, #numbers) stays: the page scrolls
// to it once loaded, its fold opened first. Dropping it sent every such link to the top of /more.html (docs/LESSONS.md,
// 2026-12-07: every "Read the case study" on /customers opened the top of /more.html).
(function(){ let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch(e){}
  if (h && !SEC_PATH[h] && document.getElementById(h)) { whenLoaded(() => setTimeout(() => goSec(h, false), 60)); return; }
  const sec = SEC_PATH[h] ? h : PATH_SEC[location.pathname.replace(/\/+$/, "") || "/"] || null;
  if (location.hash && !/^#n=/.test(location.hash)) history.replaceState(null, "", (sec ? SEC_PATH[sec] : location.pathname) + location.search);   // a sign somebody sent keeps its name in the address
  if (sec && sec !== "top") whenLoaded(() => setTimeout(() => goSec(sec, false), 60)); })();

/* experts: one line per category, "Show all" opens them; phones: each case study's plan folds behind "See the plan" */
(function(){
  const art = document.getElementById("xpArt"), more = document.getElementById("xpMore");
  const S = {en: {"xp.all": "Show all", "xp.less": "Show fewer", "cs.plan": "See the plan", "cs.planx": "Hide the plan"}, zh: {"xp.all": "顯示全部", "xp.less": "收起", "cs.plan": "查看計劃", "cs.planx": "收起計劃"}};
  const t = k => S[document.documentElement.lang.startsWith("zh") ? "zh" : "en"][k];
  const label = () => {
    if (more) more.textContent = t(art.classList.contains("open") ? "xp.less" : "xp.all");
    document.querySelectorAll(".csplan").forEach(b => { b.textContent = t(b.parentElement.classList.contains("planopen") ? "cs.planx" : "cs.plan"); });
  };
  if (art && more) {
    const fit = () => { const over = art.children.length > 3 || [...art.querySelectorAll(".xpflow")].some(f => f.scrollHeight > f.clientHeight + 2); more.hidden = !art.classList.contains("open") && !over; };
    more.addEventListener("click", () => { const on = art.classList.toggle("open"); more.setAttribute("aria-expanded", on); label(); fit(); });
    new MutationObserver(fit).observe(art, {childList: true}); addEventListener("resize", fit); setTimeout(fit, 400);
  }
  document.querySelectorAll(".csr").forEach(r => {
    if (!r.querySelector(".belstage")) return;
    const card = r.parentElement, b = document.createElement("button");
    b.type = "button"; b.className = "csplan"; b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", () => { const on = card.classList.toggle("planopen"); b.setAttribute("aria-expanded", on); label(); });
    card.insertBefore(b, r);
  });
  label();
  document.querySelectorAll("[data-lang]").forEach(x => x.addEventListener("click", () => setTimeout(label, 0)));
})();
/* Card groups arrive one card after another as each group scrolls in (Grok Bot's entry pop-in: about 420 ms, staggered).
   Only groups below the fold when the page loads wait; the class comes off once they are in, so nothing lingers on hover. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const o = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const g = e.target; o.unobserve(g); g.classList.add("in"); setTimeout(() => g.classList.remove("sg9", "in"), 1400);
  }), { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".cm-g, .ck97g, #how .feat, #tsGrid").forEach(g => {
    if (g.getBoundingClientRect().top > innerHeight) { g.classList.add("sg9"); o.observe(g); }
  });
})();

;document.addEventListener("contextmenu",function(e){if(e.target.closest&&e.target.closest("img,picture,video,.za26p,.th"))e.preventDefault()});document.addEventListener("dragstart",function(e){if(e.target.closest&&e.target.closest("img"))e.preventDefault()});

/* the Visas menu in the header (landing.css .dd), as on every other page (nav.js): opens on hover, or from the keyboard
   with ArrowDown or Space on its word; closed, Tab walks past it. Escape or leaving it closes it. */
(function () {
  document.querySelectorAll("#hdr .dd").forEach(function (dd) {
    var t = dd.querySelector(".dd-t"); if (!t) return;
    t.setAttribute("aria-expanded", "false");
    var set = function (o) { dd.classList.toggle("open", o); t.setAttribute("aria-expanded", String(o)); };
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); set(true); var f = dd.querySelector(".dd-p a"); if (f) f.focus(); }
    });
    dd.addEventListener("keydown", function (e) { if (e.key === "Escape" && dd.classList.contains("open")) { set(false); t.focus(); } });
    dd.addEventListener("focusout", function (e) { if (!dd.contains(e.relatedTarget)) set(false); });
  });
})();

/* At the door (Dec 25): the phone in #door works (src/door, built as /door.js). Its two files come when the section is
   about to be seen, so a visitor who never gets there never waits for them. */
(function(){
  const h = document.querySelector("#door [data-door]"); if (!h) return;
  const get = () => { const c = document.createElement("link"), s = document.createElement("script"); c.rel = "stylesheet"; c.href = "/door.css"; s.src = "/door.js"; document.head.append(c, s); };
  if (!window.IntersectionObserver) return get();
  new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); get(); } }, {rootMargin: "1200px 0px"}).observe(h);
})();
