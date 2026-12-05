/* One look for the emails a person gets from Placetta about their account: the sign-in code, confirming an email,
   a team invite, a new password. Plain JavaScript so both the deploy script that writes Supabase's own templates
   (scripts/auth-emails.mjs, in Node) and the server functions (in Deno) can build from it.

   Dec 4, second pass (the founder, on the first: "score all these out of 10 / Make it look 9.5 exceptional like
   anthropic and openai ours look shit now"). What the first pass got wrong, next to Anthropic's and OpenAI's: a white
   card on a beige page, a beige code box and a beige footer band (three surfaces where they use one), a warm palette
   the app doesn't have, six blocks of text and a sign-off, the footer centred under a left-aligned letter, and a serif
   that only system fonts drew. Now: one white page and one column, left-aligned like a letter; the logo in the app's
   navy; the title in the app's own serif (Newsreader, served from placetta.com, which mail apps that take web fonts
   load, Apple Mail first; the rest draw Iowan Old Style or Georgia); one line, one black pill button like the app's,
   the code under it for another device, one line of fine print, and the footer in the same column. The code goes in
   the subject too, so it can be read from the notification.

   Mail apps don't load SVG and Outlook ignores most CSS, so: tables, inline styles, a PNG logo (site/email,
   scripts/email-logos.mjs) with its name as the alt text, and light only. */

export const LOOK = {
  page: "#FFFFFF", ink: "#0E1116", body: "#3F4753", muted: "#6B7380", code: "#F3F5F8", rule: "#E8ECF1", brand: "#192F47",
  sans: "-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Helvetica,Arial,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif",
  serif: "Newsreader,'Iowan Old Style','Palatino Linotype',Georgia,'Times New Roman',serif",
};
export const SITE = "https://www.placetta.com";
export const LOGO = {
  en: { src: `${SITE}/email/placetta.png`, width: 122, height: 25, alt: "Placetta" },
  zh: { src: `${SITE}/email/kuaizai.png`, width: 75, height: 24, alt: "快哉" },
};
/** The app's title serif, from the site (served with Access-Control-Allow-Origin: *, as fonts must be). */
const FONTS = `@font-face{font-family:Newsreader;font-style:normal;font-weight:200 800;font-display:swap;src:url(${SITE}/fonts/files/newsreader-latin-opsz-normal.woff2) format('woff2')}`;

/** Text for HTML. Leaves {{ … }} alone, so Supabase's template fields pass through. */
export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const row = (style, html, cls = "") => `<tr><td${cls ? ` class="${cls}"` : ""} style="${style}">${html}</td></tr>`;

/**
 * One email, as a whole HTML document.
 * @param {{ lang: "en" | "zh", title: string, preheader: string, heading: string,
 *   blocks: ({ p: string } | { code: string } | { button: { label: string, href: string } } | { small: string })[],
 *   foot: string }} m
 *   p, small and foot are HTML (escape what isn't yours with esc); the rest is text. A p right after a button is the
 *   way to the code, so it sits further down, as a second way rather than more text.
 */
export function mailPage(m) {
  const L = LOOK, logo = LOGO[m.lang] ?? LOGO.en, zh = m.lang === "zh";
  const text = (size, line, color) => `font-family:${L.sans};font-size:${size}px;line-height:${line}px;color:${color}`;
  const head = zh
    ? `font-family:${L.sans};font-size:24px;line-height:32px;font-weight:600;color:${L.ink}`
    : `font-family:${L.serif};font-size:32px;line-height:38px;font-weight:400;letter-spacing:-0.5px;color:${L.ink}`;
  const rows = m.blocks.map((b, i) => {
    const after = m.blocks[i - 1];
    if ("p" in b) return row(`padding:${after && "button" in after ? 32 : 14}px 0 0;${text(16, 26, L.body)}`, b.p);
    if ("small" in b) return row(`padding:32px 0 0;${text(13, 20, L.muted)}`, b.small);
    if ("code" in b) return row("padding:12px 0 0",
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td class="code" style="background:${L.code};border-radius:14px;padding:18px 22px 18px 26px;font-family:${L.sans};font-size:32px;line-height:40px;font-weight:600;letter-spacing:5px;font-variant-numeric:tabular-nums;color:${L.ink}">${esc(b.code)}</td></tr></table>`);
    return row("padding:28px 0 0",
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:${L.ink};border-radius:999px">` +
      `<a href="${b.button.href}" style="display:inline-block;padding:15px 30px;font-family:${L.sans};font-size:15px;line-height:18px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:999px">${esc(b.button.label)}</a></td></tr></table>`);
  }).join("\n");
  return `<!doctype html>
<html lang="${zh ? "zh-CN" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>${esc(m.title)}</title>
<style>${FONTS}@media (max-width:520px){.wrap{padding:36px 24px 32px!important}.h1{font-size:${zh ? 22 : 28}px!important;line-height:${zh ? 30 : 34}px!important}.code{font-size:30px!important}}</style></head>
<body style="margin:0;padding:0;background:${L.page};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(m.preheader)}${"&#8204;&nbsp;".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${L.page}"><tr><td align="center" class="wrap" style="padding:56px 24px 48px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px">
${row("padding:0 0 44px", `<img src="${logo.src}" width="${logo.width}" height="${logo.height}" alt="${logo.alt}" style="display:block;border:0;outline:none;color:${L.brand};font-family:${L.sans};font-size:18px;font-weight:600">`)}
${row(`padding:0;${head}`, esc(m.heading), "h1")}
${rows}
${row(`padding:44px 0 0`, `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid ${L.rule};font-size:0;line-height:0;height:1px">&nbsp;</td></tr></table>`)}
${row(`padding:20px 0 0;${text(12, 19, L.muted)}`, m.foot)}
</table>
</td></tr></table>
</body></html>`;
}
