/* One look for the emails a person gets from Placetta about their account: the sign-in code, confirming an email,
   a team invite, a new password. Plain JavaScript so both the deploy script that writes Supabase's own templates
   (scripts/auth-emails.mjs, in Node) and the server functions (team/index.ts, in Deno) build from it.

   Copied (Dec 4, the founder: "create an exceptional confirmation email like anthropic and openai ... also copy
   abridge's"): OpenAI's and Anthropic's sign-in mails for the shape (the logo, one serif line, the code large in its own
   box, one dark button, the fine print last) and Abridge's for the words (what was asked, with which address, and that
   it can be ignored). The code goes in the subject too, so it can be read from the notification.

   Mail apps don't load web fonts or SVG and Outlook ignores most CSS, so: tables, inline styles, system fonts, a PNG
   logo (site/email, scripts/email-logos.mjs) with its name as the alt text, and light only. */

export const LOOK = {
  page: "#F4F2EE", card: "#FFFFFF", ink: "#0F0E0D", ink2: "#56534D", muted: "#8C8982", code: "#F4F2EE",
  sans: "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif",
  serif: "'Iowan Old Style','Palatino Linotype',Georgia,'Times New Roman','Songti SC','STSong',serif",
};
export const SITE = "https://www.placetta.com";
export const LOGO = {
  en: { src: `${SITE}/email/placetta.png`, width: 121, height: 20, alt: "Placetta" },
  zh: { src: `${SITE}/email/kuaizai.png`, width: 79, height: 24, alt: "快哉" },
};

/** Text for HTML. Leaves {{ … }} alone, so Supabase's template fields pass through. */
export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const td = (style, html) => `<tr><td class="px" style="${style}">${html}</td></tr>`;

/**
 * One email, as a whole HTML document.
 * @param {{ lang: "en" | "zh", title: string, preheader: string, heading: string,
 *   blocks: ({ p: string } | { code: string, label?: string } | { button: { label: string, href: string } } | { small: string })[],
 *   signoff?: string, foot: string }} m
 *   p, small and foot are HTML (escape what isn't yours with esc); the rest is text.
 */
export function mailPage(m) {
  const L = LOOK, logo = LOGO[m.lang] ?? LOGO.en, zh = m.lang === "zh";
  const pad = "padding:0 40px", body = `font-family:${L.sans};font-size:15px;line-height:1.6;color:${L.ink2}`;
  const rows = m.blocks.map((b) => {
    if ("p" in b) return td(`${pad};padding-top:14px;${body}`, b.p);
    if ("small" in b) return td(`${pad};padding-top:20px;font-family:${L.sans};font-size:13px;line-height:1.6;color:${L.muted}`, b.small);
    if ("code" in b) return td(`${pad};padding-top:18px`,
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="background:${L.code};border-radius:12px;padding:20px 12px">` +
      (b.label ? `<div style="font-family:${L.sans};font-size:12px;line-height:1;letter-spacing:.08em;text-transform:uppercase;color:${L.muted};padding-bottom:12px">${esc(b.label)}</div>` : "") +
      `<div style="font-family:${L.sans};font-size:34px;line-height:1;font-weight:600;letter-spacing:10px;font-variant-numeric:tabular-nums;color:${L.ink};padding-left:10px">${esc(b.code)}</div></td></tr></table>`);
    return td(`${pad};padding-top:22px`,
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:${L.ink};border-radius:10px">` +
      `<a href="${b.button.href}" style="display:inline-block;padding:14px 24px;font-family:${L.sans};font-size:15px;line-height:1;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:10px">${esc(b.button.label)}</a></td></tr></table>`);
  }).join("");
  return `<!doctype html>
<html lang="${zh ? "zh-CN" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(m.title)}</title>
<style>@media (max-width:480px){.px{padding-left:24px!important;padding-right:24px!important}.card{border-radius:0!important}.wrap{padding:0!important}}</style></head>
<body style="margin:0;padding:0;background:${L.page};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(m.preheader)}${"&#8204;&nbsp;".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${L.page}"><tr><td class="wrap" align="center" style="padding:40px 12px">
<table class="card" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;background:${L.card};border-radius:16px">
${td(`${pad};padding-top:36px`, `<img src="${logo.src}" width="${logo.width}" height="${logo.height}" alt="${logo.alt}" style="display:block;border:0;outline:none;color:${L.ink};font-family:${L.serif};font-size:18px">`)}
${td(`${pad};padding-top:30px;font-family:${L.serif};font-size:28px;line-height:1.2;font-weight:400;color:${L.ink}`, esc(m.heading))}
${rows}
${m.signoff ? td(`${pad};padding-top:22px;${body}`, m.signoff) : ""}
${td("padding:36px 0 0;font-size:0;line-height:0", "&nbsp;")}
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px"><tr><td class="px" style="padding:20px 40px 24px;font-family:${L.sans};font-size:12px;line-height:1.6;color:${L.muted};text-align:center">${m.foot}</td></tr></table>
</td></tr></table>
</body></html>`;
}
