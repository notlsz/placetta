/* Placetta for universities (site/universities.html). The founder, 2026-12-25: "Make a page for education / universities
   page where we can provide discounted rate. Make this page 100,000x better than openai and anthropic. For university
   entrepreneurship centers, we can provide heavily discounted opportunities and assistance."
   Their education pages describe a product to an administrator. This one is used: pick what a student team is starting,
   where, and what it's called, and its own stand opens on the green with every filing that city asks for (the same
   plans the guides print: /guides/plan/<city>.json). A team keeps the picture, a professor copies the assignment, a
   center asks for its rate.
   What the page promises, and no more: universities pay 25% less than our published price; entrepreneurship centers, and
   the teams they send, half of it. Both come off Placetta's own fee and never the government's or a partner's, and are
   put in writing before anything is filed (docs/PRICING.md, "Universities"). The founder left the number to us (Dec 25,
   18:39: "Idk do it like elon. Musk and peter thiel"): one printed price, nobody haggles, and one small market is won
   first. OFF is the only place the two numbers are set; the words for them (half, 五折) are checked against it by
   npm run test:seo. The help is a session each term and a person who answers by email.
   No university is named as a customer or shown by its mark: the names in the box (site/universities.js) only find the
   city a campus is in. Styles: site/places.css, site/book.css. The pictures: scripts/art/emoji. */
import { book, each, FIND, GO, OK, page1, picker, place, thing } from "./government.mjs";
const PIN = `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M10 17.2s5.6-4.9 5.6-9A5.6 5.6 0 0 0 4.4 8.2c0 4.1 5.6 9 5.6 9z M10 10.2a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
export { PIN, FIND };
/** What comes off Placetta's published price, in percent: any part of a university, and a center's teams. */
export const OFF = { uni: 25, center: 50 };
const T = {
  en: {
    eye: "Placetta for universities", h1: "From class project<br>to open for business", lead: "Your students have the idea. Odelia, Placetta's AI agent, finds every license it needs, fills in the forms, and files them when the team says yes.",
    what: "What are they starting?", ideas: [["coffee", "Coffee"], ["bakery", "Bakery"], ["truck", "Food truck"], ["shop", "Shop"], ["app", "App"], ["online", "Online store"]],
    where: "Where?", wherePh: "City or university", clear: "Clear", name: "What's it called?", namePh: "Office Hours Coffee",
    proof: ["Every plan is free", `${OFF.uni}% off for universities`, `${OFF.center}% off for entrepreneurship centers`], art: "Illustration: a brick university hall with a clock tower, students on the green, and a student's own coffee cart with its name on the sign",
    papers: [["Food enterprise permit", "City of Austin"], ["Certificate of Formation", "Texas Secretary of State"], ["Sales tax permit", "Texas Comptroller"], ["Employer Identification Number", "Internal Revenue Service"]],
    rs: "Every filing it takes to open, in order.", rsSub: "With the agency each one goes to and what it charges, from the agency's own page.", all: "See every filing", save: "Save the picture", link: "Copy the link", guide: "/guides/austin/coffee-shop.html",
    ct: { eye: "For entrepreneurship centers", h: "{n} teams pitch.", h2: "{n} teams open.", p: `Send us your teams. Each one gets its plan free, its forms filled in, and a person's yes before anything is filed. What Odelia files costs each team half <a href="/pricing">our published price</a>, and that's in writing before the term starts.`, btn: `Get ${OFF.center}% off for your teams`, names: ["Office Hours Coffee", "Late Night Dough", "Quad Cycles", "Second Draft Books", "Thesis Tea", "North Gate Noodles", "Dorm Room Records", "Lab Coat Laundry", "Commons Repair", "Bell Tower Bagels", "Syllabus Salads", "Green Room Vintage", "Study Hall Snacks", "Pop Quiz Popcorn"], teams: "Teams this term", say: "12 teams, and every form each one needs.",
      items: [["tag", "Half price for every team", "Off our own fee, in writing before the term starts, for every team your center sends."], ["mic", "A session each term", "We take your teams through what their city will ask for, with their own ideas on the screen."], ["headset", "A person to write to", "Your teams' questions go to our team by email, and get an answer in English or Chinese."], ["map", "A plan to hand in", "Every filing, its agency and its fee, with the official page beside it. Yours to grade."]] },
    as: { h: "An assignment for Monday.", h2: "Free for any class.", p: "Each team picks an idea and a city, and finds out what it would really take to open. Copy it into your course page.", btn: "Copy the assignment", t: "Is your idea legal to open?",
      li: ["Go to placetta.com/universities. Pick your team's idea and the city you'd open in.", "Count the filings. How many agencies are they with, and which one comes first?", "Open two of the agencies' own pages. What would you need in hand before you could apply?", "Add up the fees that are fixed. Which ones depend on your space or your sales?", "Write one paragraph: what would you do first on Monday, and what could stop you?"] },
    fo: { h: "The rest of campus, too.", h2: `At ${OFF.uni}% off.`,
      items: [["flask", "Spinouts", "A lab's new company, formed, registered for tax and licensed in the state and city it lands in.", "/guides/", "License guides"], ["cloche", "Dining and shops", "Health permits, inspections and renewals for every café, truck and shop on campus, on one calendar.", "/how-it-works", "How it works"], ["badge", "Conferences and fieldwork", "Visas for faculty and staff, to every country, prepared the minute you ask.", "/visas", "Travel visas"], ["bus", "Teams on the road", "Add everyone's passport and see where none of you needs a visa.", "/together", "Where can we all go?"]] },
    faq: { h: "FAQ", qs: c => [[`Who gets ${OFF.center}% off?`, "University entrepreneurship centers, incubators and accelerators, and the student teams they send us. Write from your university address and we'll confirm it in writing."],
      ["What does a student team pay?", "Nothing for the plan. When a team wants Odelia to prepare and file, it pays half our published price, or your center pays it. The half comes off our fee; government fees go to the agency, at cost."],
      ["What about the rest of the university?", `Any department gets ${OFF.uni}% off our published prices: dining, retail, tech transfer, research travel. We quote it in writing before anything is filed.`],
      ["Does a team need a company first?", "When a filing needs one, the plan lists forming it first, with the state's fee. We prepare and file; for legal advice, ask your university's law clinic or a lawyer."],
      ["Can international students use it?", "Yes, for the company's filings. Whether a student may work in the company is a separate question that depends on their visa: ask your international student office first."],
      ["Which places does the planner cover?", `${c.cities} cities in ${c.countries} countries. Somewhere else? Ask us, and Odelia reads that city's rules.`],
      ["What do you keep about our students?", "The planner keeps nothing. The idea, the city and the name stay in the browser, and in the link a team chooses to send."]] },
    form: { h: "Three blanks. <span>Your discount comes back in writing.</span>", head: "Your university", dear: "Dear Placetta,", say: "We're {org}.|This is for {pick}.|Please write to {email}.", alt: `Or email <a href="mailto:support@placetta.com?subject=University%20rate">support@placetta.com</a>.`,
      blanks: { org: ["text", "organization", "your university", "a university"], email: ["email", "email", "your university email", "you@university.edu"] }, pickCap: ["one of these", "choose one below"], trayL: "Who is it for?",
      picks: [["center", "sprout", "Our center", "our center"], ["class", "clipboard", "A class", "a class"], ["campus", "cloche", "Dining, shops or travel", "dining, shops or travel"], ["spinout", "flask", "Spinouts", "our spinouts"], ["team", "gradcap", "A student team", "a student team"]],
      end: { seal: "Received", who: "Placetta", fin: "Thank you.", then: "We'll write to {email} with your discount in writing and a start date.", again: "Write another" } },
    consent: "We'll only use this to reply. We never sell it.", submit: "Send it", msg: { sending: "Sending…", err: "That didn't go through. Please email support@placetta.com.", bad: "Fill in the red blanks, and it's ready to go." },
  },
  zh: {
    eye: "快哉高校版", h1: "从课堂项目，<br>到开门营业", lead: "学生有了点子，快哉的 AI 代理 Odelia 找出它需要的每一项许可，填好表格，团队点头后再提交。",
    what: "他们想开什么？", ideas: [["coffee", "咖啡"], ["bakery", "烘焙"], ["truck", "餐车"], ["shop", "小店"], ["app", "应用"], ["online", "网店"]],
    where: "在哪里？", wherePh: "城市或大学", clear: "清除", name: "叫什么名字？", namePh: "自习室咖啡",
    proof: ["每一份方案都免费", "高校享七五折", "创业中心享五折"], art: "示意图：带钟楼的红砖教学楼，草坪上的学生，以及一辆招牌上写着自己名字的学生咖啡车",
    papers: [["食品经营许可证", "奥斯汀市"], ["公司设立证明", "德州州务卿"], ["销售税许可证", "德州审计署"], ["雇主识别号", "美国国税局"]],
    rs: "开业所需的每一项申报，按顺序列出。", rsSub: "每一项交给哪个机构、收多少钱，均来自该机构自己的网页。", all: "查看全部申报", save: "保存图片", link: "复制链接", guide: "/guides/zh/austin/coffee-shop.html",
    ct: { eye: "致创业中心", h: "{n} 支团队路演。", h2: "{n} 支团队开张。", p: `把团队交给我们。每支团队都能免费拿到方案，表格由 Odelia 填好，提交前必有人点头。由 Odelia 提交的，每支团队只付<a href="/pricing">我们公开价</a>的一半，开学前以书面确认。`, btn: "为贵中心的团队领取五折", names: ["课间咖啡", "夜宵面包房", "操场单车", "旧书新读", "论文奶茶", "北门小面", "宿舍唱片", "白大褂洗衣", "公共维修铺", "钟楼贝果", "开学沙拉", "后台古着", "自习室零食", "随堂爆米花"], teams: "本学期的团队数", say: "12 支团队，以及每支团队需要的每一份表格。",
      items: [["tag", "每支团队都是半价", "减的是我们自己的服务费，开学前以书面确认，适用于贵中心送来的每一支团队。"], ["mic", "每学期一次讲解", "我们带着团队，用他们自己的点子，看清所在城市会要求什么。"], ["headset", "有人回信", "团队的问题通过邮件发给我们的同事，用中文或英文答复。"], ["map", "可以上交的方案", "每一项申报、对应机构和费用，旁边就是官方网页，方便您评分。"]] },
    as: { h: "周一就能布置的作业。", h2: "任何课程都可免费使用。", p: "每支团队选一个点子和一座城市，弄清真正开业需要什么。复制到课程页面即可。", btn: "复制作业", t: "你的点子，能合法开业吗？",
      li: ["打开 placetta.com/universities，选择团队的点子和想开业的城市。", "数一数有多少项申报，分别属于几个机构，哪一项最先办？", "打开其中两个机构的官方网页。申请之前，手上需要准备好什么？", "把固定的费用加起来。哪些费用取决于场地或销售额？", "写一段话：周一你会先做什么？什么可能会拦住你？"] },
    fo: { h: "校园里的其他部门也一样。", h2: "一律七五折。",
      items: [["flask", "成果转化公司", "实验室孵化的新公司，在落地的州和城市完成设立、税务登记和许可。", "/guides/zh/", "许可指南"], ["cloche", "餐饮与商店", "校园里每一家咖啡馆、餐车和商店的卫生许可、检查和续期，都在一张日历上。", "/how-it-works", "如何运作"], ["badge", "会议与田野调查", "教职员工前往任何国家的签证，提出即准备。", "/visas", "旅行签证"], ["bus", "团队出行", "加上每个人的护照，看看哪些地方大家都不用签证。", "/together", "我们能一起去哪？"]] },
    faq: { h: "常见问题", qs: c => [["谁能享受五折？", "高校的创业中心、孵化器和加速器，以及由它们送来的学生团队。请用学校邮箱来信，我们会以书面确认。"],
      ["学生团队要付多少？", "方案免费。团队需要 Odelia 准备并提交时，付我们公开价的一半，也可由中心支付。减的是我们的服务费；政府费用按原价交给相应机构。"],
      ["学校的其他部门呢？", "任何部门都享受公开价的七五折：餐饮、零售、技术转移、科研差旅。提交任何材料之前，我们会先给出书面报价。"],
      ["团队需要先成立公司吗？", "如果某项申报需要，方案会把设立公司列在最前面，并注明州政府收费。我们负责准备和提交；法律意见请咨询学校的法律诊所或律师。"],
      ["国际学生可以使用吗？", "可以，用于公司的申报。学生本人能否在公司工作是另一个问题，取决于其签证：请先咨询学校的国际学生办公室。"],
      ["方案覆盖哪些地方？", `${c.countries} 个国家和地区的 ${c.cities} 座城市。想去别的地方？告诉我们，Odelia 会去读那座城市的规定。`],
      ["你们会保留学生的哪些信息？", "方案工具不保留任何信息。点子、城市和名字只留在浏览器里，以及团队自己选择发送的链接里。"]] },
    form: { h: "填三个空，我们书面回复您的折扣。", head: "贵校", dear: "快哉团队：", say: "我们是{org}，|这是给{pick}用的。|请回信到{email}。", alt: `也可发邮件至 <a href="mailto:support@placetta.com?subject=University%20rate">support@placetta.com</a>。`,
      blanks: { org: ["text", "organization", "您的大学", "一所大学"], email: ["email", "email", "您的学校邮箱", "name@university.edu"] }, pickCap: ["选一样", "在下面选"], trayL: "是给谁用的？",
      picks: [["center", "sprout", "创业中心", "创业中心"], ["class", "clipboard", "一门课程", "一门课程"], ["campus", "cloche", "餐饮、商店或差旅", "餐饮、商店或差旅"], ["spinout", "flask", "成果转化公司", "成果转化公司"], ["team", "gradcap", "学生团队", "学生团队"]],
      end: { seal: "收讫", who: "快哉", fin: "谢谢您。", then: "我们会发邮件到 {email}，书面确认您的折扣和开始日期。", again: "再写一封" } },
    consent: "这些信息只用于回信，绝不出售。", submit: "寄出", msg: { sending: "正在寄出…", err: "没有寄出去，请发邮件至 support@placetta.com。", bad: "把红线上的空填好，就能寄出了。" },
  },
};
/* the picture of each idea a student opens and each thing a group does (scripts/art/emoji) */
export const PIC = { coffee: "coffee", bakery: "croissant", truck: "foodtruck", shop: "store", app: "phone", online: "parcel", pantry: "pantry", thrift: "sweater", rescue: "dog", run: "shoe", kids: "backpack", arts: "palette" };
/* the row of choices with a small 3D picture on each (this page's ideas, /nonprofits' work) */
export const choices = ({ legend, name, items, first = 0 }) => `<fieldset class="ch"><legend>${legend}</legend><div class="ch-g">${items.map(([v, t], i) => `<label data-c="${v}"><input type="radio" name="${name}" value="${v}" data-idea${i === first ? " checked" : ""}><span><img src="/img/3d/${PIC[v]}.webp" alt="" width="128" height="128" decoding="async">${t}</span></label>`).join("")}</div></fieldset>`;
export const nameBox = ({ id, label, ph }) => `<div class="ch-n"><label for="${id}">${label}</label><input id="${id}" type="text" data-name maxlength="26" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${ph}"></div>`;
export const things = items => `<ul class="fo">\n${each(items, ([pic, t, p, href, link]) => `<li>${thing(pic, 320)}<h3>${t}</h3><p>${p}</p>${href ? `<a class="gv-link" href="${href}">${link}${GO}</a>` : ""}</li>`)}\n</ul>`;
/* a line may break after the ) of 501(c), and never should */
/** 501(c)(3) stays on one line by a word joiner, not a span: a sentence in one piece is translated as one sentence. */
const whole = t => t.replace(/501\(c\)\(3\)/g, "501(c)\u2060(3)");
export const faqPart = (id, h, qs) => `<section class="gv-sec" id="${id}"><div class="gv-w gv-split">\n<div class="gv-split-h"><h2>${h}</h2></div>\n<div><div class="gv-faq-g">${qs.map(([q, a]) => `<details><summary>${q.includes("501(c)") ? `<span>${whole(q)}</span>` : q}</summary><p>${whole(a)}</p></details>`).join("")}</div></div>\n</div></section>`;
export const uniFaq = (l, cov) => T[l].faq.qs(cov);
export const uniBody = (l, cov) => {
  const g = T[l], id = s => `${s}-${l}`, c = g.ct;
  return `<section class="pl pl-hero" data-uni><div class="gv-w pl-hero-in">
<div class="pl-tx">
<p class="gv-eye">${g.eye}</p>
<h1>${g.h1}</h1>
<p class="gv-lead">${g.lead}</p>
<div class="of" data-plan id="${id("plan")}">
${choices({ legend: g.what, name: id("idea"), items: g.ideas })}
<div class="ch-2">
${picker({ id: id("at"), label: g.where, ph: g.wherePh, clear: g.clear, icon: PIN })}
${nameBox({ id: id("name"), label: g.name, ph: g.namePh })}
</div>
</div>
</div>
${place({ kind: "campus", pic: "campus-coffee", w: 1320, h: 1100, alt: g.art, name: g.namePh, papers: g.papers, load: ' fetchpriority="high"' })}
<ul class="gv-proof pl-proof">${g.proof.map(x => `<li>${OK}<span>${x}</span></li>`).join("")}</ul>
<div class="pl-wide rs" id="${id("filings")}">
<h2 class="rs-h" data-rs-h aria-live="polite">${g.rs}</h2>
<p class="rs-sub" data-rs-sub>${g.rsSub}</p>
<ol class="rs-list" data-rs></ol>
<div class="gv-ctas"><a class="gv-btn" href="${g.guide}" data-rs-all>${g.all}</a><button type="button" class="gv-btn gv-ghost" data-rs-save>${g.save}</button><button type="button" class="gv-btn gv-ghost" data-rs-link>${g.link}</button></div>
</div>
</div></section>
<section class="pr-hero dd" id="${id("centers")}"><div class="gv-w pr-in">
<div class="dd-tx"><p class="gv-eye">${c.eye}</p><h2>${[c.h, c.h2].map((x, i) => `<span${i ? ' class="m"' : ""}>${x.replace("{n}", "<b data-ct-n>12</b>")}</span>`).join(" ")}</h2><p class="ct-p">${c.p}</p></div>
<div class="pr-stage"><canvas data-ct-city aria-hidden="true"></canvas></div>
<div class="dd-n"><label><span>${c.teams}</span><input class="pr-r" type="range" min="1" max="40" step="1" value="12" data-ct style="--p:28.2%"></label>
<p class="ct-say" data-ct-say aria-live="polite">${c.say}</p>
<p class="ct-teams" aria-hidden="true" hidden>${c.names.map(n => `<b>${n}</b>`).join("")}</p>
<div class="gv-ctas"><a class="gv-btn" href="#${id("ask")}" data-role="center">${c.btn}</a></div></div>
</div></section>
<div class="gv-w ct-fo">${things(c.items)}</div>
<section class="gv-sec pl" id="${id("class")}"><div class="gv-w as">
<div><h2>${g.as.h} <span class="m">${g.as.h2}</span></h2><p class="as-p">${g.as.p}</p><div class="gv-ctas"><button type="button" class="gv-btn" data-as>${g.as.btn}</button></div></div>
<div class="as-s" data-as-t><h3>${g.as.t}</h3><ol>${g.as.li.map(x => `<li><span>${x}</span></li>`).join("")}</ol></div>
</div></section>
<section class="gv-sec pl" id="${id("campus")}"><div class="gv-w">
<div class="gv-head"><h2>${g.fo.h} <span class="m">${g.fo.h2}</span></h2></div>
${things(g.fo.items)}
</div></section>
${faqPart(id("faq"), g.faq.h, g.faq.qs(cov))}
<section class="gv-sec pl bk-sec" id="${id("ask")}"><div class="gv-w">
${book({ attr: "data-uni-form", id: id("bk"), ...g.form, art: page1({ kind: "campus", pic: "campus-coffee", w: 1320, h: 1100, name: g.namePh }), consent: g.consent, submit: g.submit, msg: g.msg })}
</div></section>`;
};
export const UNI_META = { title: "Placetta for universities", titleZh: "快哉高校版", desc: `Pick what a student team is starting and where, and see every license it needs, free. ${OFF.uni}% off for universities, and ${OFF.center}% off, with a session each term, for entrepreneurship centers.` };
