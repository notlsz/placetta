/* The companies the founder asked for on 2026-12-26 ("Add to customers page Walmart, bytedance, meituan ... Also add to partners page"), 78 of
   them, drawn once: site/logos/companies.svg holds each one's own mark as one shape in whatever ink the page writes in, so a wall is one
   file (54 KB) instead of 78 pictures, sharp at any size, and a mark can take its own colour. Where each came from: docs/BRAND-LOGOS.md.

   What the walls say: on /customers they stand under "Built for brands like these", on /partners under "Built for companies like these".
   Nothing on file says these companies are customers or partners, so no page may call them that. When one signs, it moves to the list
   that says so (PT_WITH in build.mjs, WHO in company.mjs, BR's neighbours in site/customers.html) with the date and who said it.

   The build writes the walls into the pages and their style into the page's own sheet, so the two pages can't drift apart. */
export const SHEET = "/logos/companies.svg", TALL = 103;
/** [symbol, name, kind, its window's width (every window is 103 high, a hair of room on each side), its width on the wall in px, its own
 *  colour]. The widths even out what each weighs at a glance: a long name is lower, a solid badge smaller than a thin one. */
export const COMPANIES = [
  ["walmart", "Walmart", "shops", 554, 114.0, "#0053E2"], ["google", "Google (Alphabet)", "software", 306.8, 90.8, "#4285F4"],
  ["microsoft", "Microsoft", "software", 471.9, 108.6, "#0078D4"], ["nvidia", "NVIDIA", "ai", 545.4, 118.1, "#76B900"],
  ["amazon", "Amazon", "shops", 334.8, 91.0, "#FF9900"], ["meta", "Meta", "software", 499.3, 110.0, "#0081FB"], ["openai", "OpenAI", "ai", 374, 97.7, "#0A0A0A"],
  ["anthropic", "Anthropic", "ai", 893, 122.2, "#D97757"], ["bytedance", "ByteDance 字节跳动", "software", 393.9, 103.3, "#325AB4"],
  ["cisco", "Cisco", "software", 192.7, 74.3, "#1BA0D7"], ["alibaba", "Alibaba", "shops", 613.1, 122.0, "#FF6A00"],
  ["americanexpress", "American Express", "banks", 103, 42.0, "#2E77BC"], ["spacexsi", "SpaceX and SpaceXSI", "ai", 824.2, 121.6, "#0A0A0A"],
  ["target", "Target", "shops", 103, 42.0, "#CC0000"], ["oracle", "Oracle", "software", 772.4, 122.2, "#C74634"],
  ["tencent", "Tencent", "software", 528.9, 115.0, "#0052D9"], ["homedepot", "The Home Depot", "shops", 103, 42.0, "#F96302"],
  ["att", "AT&T", "telecom", 246.3, 85.6, "#009FDB"], ["ibm", "IBM", "software", 253.6, 79.5, "#1F70C1"], ["jd", "JD.com", "shops", 478.1, 109.1, "#E2231A"],
  ["hp", "HP", "software", 103, 42.0, "#0096D6"], ["verizon", "Verizon", "telecom", 443.7, 105.1, "#F50A23"],
  ["databricks", "Databricks", "ai", 636.4, 121.7, "#FF3621"], ["siemens", "Siemens", "software", 635.8, 119.8, "#009999"],
  ["fedex", "FedEx", "shops", 371.3, 95.9, "#4D148C"], ["meituan", "Meituan 美团", "shops", 103, 42.0, "#FFC300"],
  ["mistral", "Mistral AI", "ai", 533.4, 117.0, "#FA520F"], ["telekom", "Deutsche Telekom", "telecom", 87, 35.5, "#E20074"],
  ["intel", "Intel", "software", 260.8, 79.5, "#0068B5"], ["capitalone", "Capital One", "banks", 281.5, 91.6, "#013D5B"],
  ["ups", "UPS", "shops", 87.3, 35.6, "#644117"], ["perplexity", "Perplexity", "ai", 465, 117.8, "#20808D"], ["sap", "SAP", "software", 205.2, 69.7, "#0070F2"],
  ["cursor", "Cursor (Anysphere)", "ai", 423.7, 112.3, "#26251E"], ["lowes", "Lowe's", "shops", 220.8, 69.5, "#012169"],
  ["pingan", "Ping An 中国平安", "banks", 242, 76.8, "#EA5504"], ["salesforce", "Salesforce", "software", 145.9, 55.8, "#00A1E0"],
  ["cohere", "Cohere", "ai", 586.3, 121.8, "#355146"], ["vodafone", "Vodafone", "telecom", 103, 42.0, "#E60000"],
  ["huggingface", "Hugging Face", "ai", 484.7, 119.5, "#FF9D00"], ["mercadolibre", "Mercado Libre", "shops", 409.8, 103.0, "#2D3277"],
  ["dell", "Dell Technologies", "software", 103, 42.0, "#007DB8"], ["comcast", "Comcast", "telecom", 288.6, 92.7, "#0089CF"],
  ["palantir", "Palantir", "ai", 421.8, 112.2, "#101113"], ["rakuten", "Rakuten", "shops", 339, 90.8, "#BF0000"],
  ["elevenlabs", "ElevenLabs", "ai", 774.1, 121.8, "#0A0A0A"], ["hpe", "Hewlett Packard Enterprise", "software", 353, 102.5, "#01A982"],
  ["naver", "Naver", "software", 558.2, 121.9, "#03C75A"], ["grab", "Grab", "shops", 262.6, 83.6, "#00B14F"],
  ["aws", "Amazon Web Services", "software", 170.2, 66.9, "#FF9900"], ["telefonica", "Telefónica", "telecom", 419.7, 111.6, "#0066FF"],
  ["scale", "Scale AI", "ai", 528.6, 117.0, "#0A0A0A"], ["dbs", "DBS", "banks", 349.9, 91.0, "#FF3333"],
  ["snowflake", "Snowflake", "software", 445.6, 115.1, "#29B5E8"], ["singtel", "Singtel", "telecom", 185.9, 74.4, "#ED1A3D"],
  ["glean", "Glean", "ai", 253.6, 80.0, "#343CED"], ["shopee", "Shopee (Sea Limited)", "shops", 70.6, 28.8, "#EE4D2D"],
  ["servicenow", "ServiceNow", "software", 688.1, 122.3, "#62D84E"], ["claro", "Claro (América Móvil)", "telecom", 101.7, 41.5, "#DA291C"],
  ["sierra", "Sierra", "ai", 322.6, 98.0, "#006838"], ["ocbc", "OCBC", "banks", 373.6, 101.2, "#ED1C24"],
  ["atlassian", "Atlassian", "software", 808.9, 121.7, "#0052CC"], ["telkom", "Telkom Indonesia", "telecom", 186.2, 73.0, "#D51100"],
  ["harvey", "Harvey", "ai", 333.8, 96.3, "#0F0E0D"], ["takealot", "Takealot", "shops", 496, 107.4, "#0B79BF"], ["xero", "Xero", "software", 103, 42.0, "#13B5EA"],
  ["telstra", "Telstra", "telecom", 366.3, 94.2, "#0D54FF"], ["runway", "Runway", "ai", 446.4, 101.8, "#0A0A0A"],
  ["paystack", "Paystack", "banks", 564.3, 117.8, "#00C3F7"], ["zoho", "Zoho", "software", 238.2, 81.6, "#E42527"],
  ["mtn", "MTN Group", "telecom", 203, 77.7, "#FFCB05"], ["totvs", "TOTVS", "software", 352.9, 102.4, "#0089B6"],
  ["prosus", "Prosus", "shops", 104.3, 42.5, "#0332AF"], ["freshworks", "Freshworks", "software", 503, 116.7, "#19BB7D"],
  ["vodacom", "Vodacom", "telecom", 410.4, 110.4, "#E60000"], ["flutterwave", "Flutterwave", "banks", 509.6, 122.2, "#EBA12A"],
  ["naspers", "Naspers", "shops", 172.6, 70.4, "#F37023"], ["americamovil", "América Móvil", "telecom", 354, 102.8, "#304B84"],
];
/** What each kind is called, and how a company of that kind would partner: its customers, and one of the six ways on the page. */
export const KINDS = {
  en: [["", "All", "Every one has customers who open, sell or travel somewhere new."], ["ai", "AI", "Owners already ask AI what a new shop needs. Placetta can answer inside yours."],
    ["software", "Software", "Owners run the shop in your software. Put the plan box where they already work."], ["shops", "Commerce", "Your sellers need their licenses before the first sale. Send them your link."],
    ["telecom", "Telecom", "A new shop calls you for its line. Send it to us for its licenses."], ["banks", "Banks", "A new business account is often a new shop. Hand it its license list, too."]],
  zh: [["", "全部", "每一家的客户，都有人要去新的地方开店、销售或出行。"], ["ai", "AI", "店主已经在问 AI 开店要办什么。快哉可以在您的 AI 里回答。"],
    ["software", "软件与云", "店主本来就用您的软件管店，把开店计划框放进去就好。"], ["shops", "零售与配送", "您的卖家开卖之前要先办好执照，把您的链接发给他们。"],
    ["telecom", "电信", "新店找您装网络，您介绍它来办执照。"], ["banks", "银行与支付", "新开的企业账户，往往就是一家新店，把执照清单也交给它。"]],
};
/** The wall. Each mark is asked for only when the wall comes near (data-href becomes href in the page's script), and its place is kept
 *  from the first paint, so nothing moves. The last place is the reader's. */
export const wall = ({ you, to, track }) => `<ul class="cw" data-cw>${COMPANIES.map(([id, name, kind, w, px, c]) => `<li data-k="${kind}" style="--w:${px};--c:${c}"><svg viewBox="0 0 ${w} ${TALL}" role="img" aria-label="${name.replace(/&/g, "&amp;")}"><use data-href="${SHEET}#${id}"/></svg></li>`).join("")}<li class="cw-you"><a href="${to}"${track ? ` data-track="${track}"` : ""}>${you}</a></li></ul>`;
export const WALL_CSS = `.cw{--k:1;list-style:none;margin:40px 0 0;padding:20px 12px;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:0;border-radius:20px;background:#fff;box-shadow:0 1px 2px rgba(15,14,13,.04),0 18px 48px rgba(15,14,13,.05);color:#474644}
.cw>li{display:flex;align-items:center;justify-content:center;min-width:0;height:84px;transition:color .2s,opacity .25s}
.cw svg{display:block;flex:none;width:calc(var(--w)*var(--k)*1px);max-width:calc(100% - 12px);height:auto;overflow:visible;fill:currentColor}
/* pointed at, or picked by its kind, a mark is in its own colour */
.cw li.on{color:var(--c)}
@media (hover:hover){.cw li:hover{color:var(--c)}}
.cw.pick li:not(.on):not(.cw-you){opacity:.13}
/* the last place is a blank, as in the site's letters: it is the reader's */
.cw .cw-you{grid-column-end:span 2;color:#6B675F}
.cw-you a{display:block;max-width:100%;padding:9px 20px 8px;border-radius:8px 8px 0 0;background:#F1F4FD;box-shadow:inset 0 -1.5px #8FA2DC;font:400 20px/1.3 var(--serif);color:inherit;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background-color .2s,color .2s}
.cw-you a:focus-visible{outline:2px solid #0F0E0D;outline-offset:3px}
@media (hover:hover){.cw-you a:hover{background:#E6ECFC;color:#0F0E0D}}
html[lang^="zh"] .cw-you a{font-size:18px}
@media (max-width:1199px){.cw{grid-template-columns:repeat(6,minmax(0,1fr))}.cw .cw-you{grid-column:1/-1}}
@media (max-width:1023px){.cw{--k:.8}.cw>li{height:72px}}
@media (max-width:767px){.cw{--k:.7;padding:12px 6px;grid-template-columns:repeat(3,minmax(0,1fr))}.cw>li{height:58px}.cw>.cw-you{height:80px}
/* on a phone the kind picked stands alone: nobody scrolls a wall of faded names to find seven */
.cw.pick li:not(.on):not(.cw-you){display:none}.cw.pick>.cw-you{grid-column:auto;height:58px}.cw.pick .cw-you a{padding:6px 9px 5px;font-size:15px}}
@media (prefers-reduced-motion:reduce){.cw li,.cw-you a{transition:none}}`;
/** The marks come when the wall is near. Written once; both pages' scripts carry it. */
export const NEAR = `for (const w of document.querySelectorAll("[data-cw]")) { const go = () => { for (const u of w.querySelectorAll("use[data-href]")) { u.setAttribute("href", u.dataset.href); u.removeAttribute("data-href"); } }; if (!("IntersectionObserver" in window)) { go(); continue; } new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); go(); } }, { rootMargin: "900px 0px" }).observe(w); }`;
