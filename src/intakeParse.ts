/* Business facts read from whatever an owner pastes or drops at sign-up, so the last screen of onboarding is a few taps
   to confirm, not a form to type (Stripe Atlas and Mercury prefill from what they already have). It reads:
     an email signature    "Mei Chen | Owner\nLucky Leaf Tea LLC\n1 N First St, San Jose, CA 95113\n(408) 555-0142"
     a website address     "luckyleaftea.com": kept as the website, for Odelia to read later
     an IRS EIN letter     CP 575: "assigned you an Employer Identification Number (EIN) 88-1234471" and the name on it
     articles, a lease or a business license: the company's name with LLC or Inc, the street address
   Every value carries the words it came from (quote), the way Odelia's own document reading does (review_documents).
   Pure and offline: nothing typed or dropped here leaves the browser until the workspace exists. */

export type Found = { value: string; quote: string };
export type Read = { legal?: Found; owner?: Found; address?: Found; ein?: Found; website?: Found; phone?: Found; email?: Found };

const SUFFIX = /\b(L\.?L\.?C\.?|Inc\.?|Incorporated|Corp\.?|Corporation|Co\.|Company|Ltd\.?|LLP|L\.?P\.?|PLLC|PC)(?=$|[\s,.)])/;
const STREET = /\b\d{1,6}\s+(?:[NSEW]\.?\s+)?[A-Z0-9][\w.'-]*(?:\s+[A-Z0-9][\w.'-]*){0,4}\s+(?:St|Street|Ave|Avenue|Blvd|Boulevard|Rd|Road|Dr|Drive|Ln|Lane|Way|Pl|Place|Ct|Court|Pkwy|Parkway|Hwy|Highway|Sq|Square|Ter|Terrace|Cir|Circle|Plaza|Broadway)\b\.?(?:,?\s*(?:Suite|Ste\.?|Unit|#|Apt\.?)\s*[\w-]+)?,?\s+[A-Z][A-Za-z.' ]{1,30},\s*[A-Z]{2}\s+\d{5}(?:-\d{4})?/;
const NOT_A_NAME = /\b(LLC|Inc|Corp|Street|St|Ave|Suite|Tea|Shop|Cafe|Restaurant|Bakery|Kitchen|Store|Market|Owner|Manager|Founder|CEO|President|Member|Department|Internal|Revenue|Service|State|County|City|Dear|Thanks|Thank|Best|Regards|Sincerely)\b/i;

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const lineOf = (text: string, at: number) => clean(text.slice(text.lastIndexOf("\n", at) + 1, (text.indexOf("\n", at) + 1 || text.length + 1) - 1));

/** The company's legal name: a line (or phrase) ending in LLC, Inc, Corp and the like. */
function legalName(text: string): Found | undefined {
  // a labeled one first: "Name of the limited liability company: Lucky Leaf Tea LLC", "Entity name", "Taxpayer name"
  const lab = /(?:name of (?:the )?(?:limited liability company|corporation|entity|business)|entity name|business name|legal name|company name)\s*[:\-]\s*([^\n]{2,90})/i.exec(text);
  if (lab && SUFFIX.test(lab[1])) return { value: clean(lab[1]).replace(/[.,;]+$/, ""), quote: clean(lab[0]) };
  for (const raw of text.split(/\n|\s{3,}|\s\|\s/)) {
    const m = new RegExp(String.raw`([A-Z0-9&][\w&'.-]*(?:\s+[A-Z0-9&][\w&'.-]*){0,6}\s*,?\s+` + SUFFIX.source + ")").exec(raw);
    if (m) {
      const v = clean(m[1]).replace(/^(?:the|dear|from|to|at)\s+/i, "").replace(/[,;]+$/, "");
      if (v.split(" ").length >= 2) return { value: v, quote: clean(raw).slice(0, 140) };
    }
  }
  return undefined;
}

/** A person's name: a labeled one ("Owner: Mei Chen", "Organizer", "Managing member", "Signed"), or the first line of a
 *  signature that reads as two or three capitalized words. */
function ownerName(text: string): Found | undefined {
  const label = /(?:owner|organizer|managing member|member|signature|signed|responsible party|applicant|tenant)\s*(?:name)?\s*[:\-]\s*/gi;
  for (let m = label.exec(text); m; m = label.exec(text)) {
    const name = /^[A-Z][a-z'-]+(?:\s+[A-Z]\.?)?(?:\s+[A-Z][a-z'-]+){1,2}/.exec(text.slice(m.index + m[0].length));
    if (name && !NOT_A_NAME.test(name[0])) return { value: clean(name[0]), quote: clean(m[0] + name[0]) };
  }
  for (const raw of text.split("\n").slice(0, 6)) {
    const head = clean(raw.split(/\s[|,–-]\s|,\s/)[0]);
    if (/^[A-Z][a-z'-]+(?:\s+[A-Z]\.?)?(?:\s+[A-Z][a-z'-]+){1,2}$/.test(head) && !NOT_A_NAME.test(head)) return { value: head, quote: clean(raw) };
  }
  return undefined;
}

/* A line that names what it holds ("Legal name: Qingchuan Tea LLC", "公司名称：晴川茶业有限公司") is read by its label, in
   English or Chinese, before anything is guessed from the shape of the words. The colon is ":" or the full-width "：";
   a PDF often sets a label and its value apart by spaces instead, so two or more spaces after a known label count too.
   Added 2026-12-03: until then the reader knew only English shapes (a name ending in LLC, a US street), so a Chinese
   introduction of the business read as "nothing new". */
const LABELS: [keyof Read, RegExp][] = [
  ["legal", /(?:legal name|legal business name|registered name|company name|business name|entity name|公司名称|公司全称|企业名称|企业全称|法定名称|注册名称|商号|字号|公司名|企业名)/i],
  ["owner", /(?:owner|founder|proprietor|legal representative|responsible party|负责人|法定代表人|法人代表|法人|创始人|经营者|店主|老板|联系人)/i],
  ["address", /(?:storefront|store address|business address|registered address|address|门店地址|店铺地址|经营地址|经营场所|注册地址|公司地址|办公地址|通讯地址|联系地址|地址|地点)/i],
  ["ein", /(?:EIN|FEIN|employer identification number|federal tax id|雇主识别号|联邦税号|税号)/i],
  ["website", /(?:website|web site|web|homepage|网址|网站|官网|官方网站|主页)/i],
  ["phone", /(?:phone|telephone|tel|mobile|cell|电话号码|联系电话|手机号码|手机号|手机|电话|联系方式|座机)/i],
  ["email", /(?:e-?mail address|e-?mail|电子邮箱地址|电子邮箱|电子邮件|邮箱地址|邮件地址|邮箱|邮件)/i],
];
const VALUE_OK: Partial<Record<keyof Read, (v: string) => boolean>> = {
  ein: v => /^\d{2}[-–]?\s?\d{7}$/.test(v),
  phone: v => (v.match(/\d/g) ?? []).length >= 7 && /^[+()\d][\d\s().+-]*(?:\s*(?:x|ext\.?|转)\s*\d+)?$/i.test(v),
  email: v => /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(v),
  website: v => /^(?:https?:\/\/)?[\w-]+(?:\.[\w-]+)+(?:\/\S*)?$/i.test(v),
  owner: v => v.length <= 40 && !/\d{3}/.test(v),
  legal: v => v.length <= 90,
  address: v => v.length >= 6,
};
/** What a line says of itself. Each label is read once, from the first line that carries it with a value that fits. */
export function readLabeled(text: string): Read {
  const out: Read = {};
  for (const raw of text.split("\n")) {
    const line = clean(raw);
    if (line.length < 3 || line.length > 200) continue;
    for (const [k, re] of LABELS) {
      if (out[k]) continue;
      const m = new RegExp(String.raw`^(?:[\d一二三四五六七八九十]+[.、)）]\s*)?` + re.source + String.raw`\s*(?:[:：]\s*|\s{2,}|\t)(.+)$`, "i").exec(raw.replace(/\u3000/g, "  ").trim());
      if (!m) continue;
      let v = clean(m[1]).replace(/[。；;，,]+$/, "");
      if (k === "ein") v = v.replace(/^(\d{2})[-–]?\s?(\d{7})$/, "$1-$2");
      if (k === "website") v = v.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "").toLowerCase();
      if (!v || !(VALUE_OK[k]?.(v) ?? true)) continue;
      out[k] = { value: v, quote: line.slice(0, 140) };
      break;
    }
  }
  return out;
}

export function readPasted(input: string): Read {
  const text = input.replace(/\r/g, "").replace(/[ \t]+/g, " ");
  const said = readLabeled(input.replace(/\r/g, ""));
  const out: Read = {};
  const legal = legalName(text); if (legal) out.legal = legal;
  const owner = ownerName(text); if (owner && owner.value !== legal?.value) out.owner = owner;
  const flat = text.replace(/\n/g, ", ").replace(/,\s*,/g, ",");
  const addr = STREET.exec(flat);
  if (addr) out.address = { value: clean(addr[0]).replace(/,\s*,/g, ","), quote: clean(addr[0]) };
  const ein = /\b(\d{2})[-–]\s?(\d{7})\b/.exec(text);
  if (ein && /\b(EIN|Employer Identification|federal tax id|FEIN|TIN)\b/i.test(text)) out.ein = { value: `${ein[1]}-${ein[2]}`, quote: lineOf(text, ein.index) };
  const mail = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/.exec(text);
  if (mail) out.email = { value: mail[0], quote: mail[0] };
  const web = /\b(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|co|us|biz|shop|cafe|tea|io|ca|uk|au|nz|jp))(?:\/[^\s]*)?/i.exec(text.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, " "));
  if (web) out.website = { value: web[1].toLowerCase(), quote: web[0] };
  const phone = /\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/.exec(text);
  if (phone) out.phone = { value: phone[0], quote: phone[0] };
  // what a line says of itself wins over what was guessed from the shape of the words
  return { ...out, ...said };
}

/** What a reading found, merged: what's already confirmed stays. */
export const merge = (a: Read, b: Read): Read => ({ ...b, ...Object.fromEntries(Object.entries(a).filter(([, v]) => v)) });
