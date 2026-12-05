#!/usr/bin/env node
/* Supabase's own emails, in Placetta's look and in the person's language: the sign-in code, confirming a new
   account, a team invite (when Placetta's own invite mail isn't set up), a new password, a new email address and a
   verification code. The deploy workflow runs this after the migrations, so what's live is what's in the repo.

   Each email is one template with an English and a Chinese version: a person who signed up in Chinese (their
   user_metadata.lang, set at sign-up by src/cloud/api.ts and kept in step after) gets Chinese; everyone else English.
   The code goes in the subject, as OpenAI's does, and the button links to the app with the email's token_hash, which
   the app redeems itself (src/cloud/link.ts): it works on any device, unlike the PKCE link, which works only in the
   browser that asked. The layout is supabase/functions/_shared/mail_look.js.

   Usage:
     SUPABASE_ACCESS_TOKEN=... node scripts/auth-emails.mjs           apply (reads the project's settings first)
     node scripts/auth-emails.mjs --preview <dir>                     write each email as HTML, with sample values
     node scripts/auth-emails.mjs --export <dir>                      write each subject and template as Supabase
                                                                      takes them, to paste into the dashboard
                                                                      (Authentication, Emails)
   The token never leaves this script; without it, apply skips with a warning. A token without access to the sign-in
   settings (Supabase answers 403, auth_config_read or auth_config_write) skips with a warning that says so. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { esc, LOOK, mailPage } from "../supabase/functions/_shared/mail_look.js";

const REF = process.env.SUPABASE_PROJECT_REF || "esquxzcfsylffuijvzec";
const SUPPORT = "support@placetta.com";

/** How long a code lasts, in words: 3600 seconds is "1 hour" / "1 小时". */
export function lasts(seconds) {
  const m = Math.max(1, Math.round(Number(seconds) / 60) || 60);
  return m % 60 === 0 ? { en: m === 60 ? "1 hour" : `${m / 60} hours`, zh: `${m / 60} 小时` } : { en: `${m} minutes`, zh: `${m} 分钟` };
}

/* The language switch, in Go's template language (Supabase renders these with it). .Data is the person's
   user_metadata; a missing lang, or none at all, is English. */
// printf: a lang that isn't text (a person can write their own metadata) reads as English instead of failing the email
const ZH_FLAG = `{{ $zh := false }}{{ if .Data }}{{ if eq (printf "%v" .Data.lang) "zh" }}{{ $zh = true }}{{ end }}{{ end }}`;
const pick = (en, zh) => `${ZH_FLAG}{{ if $zh }}${zh}{{ else }}${en}{{ end }}`;

const strong = (t) => `<span style="color:${LOOK.ink};font-weight:600">${t}</span>`;
const FOOT = {
  en: `Placetta gets the licenses, permits and registrations a business needs to open in a new market, and keeps them current. Questions? Write to <a href="mailto:${SUPPORT}" style="color:${LOOK.muted};text-decoration:underline">${SUPPORT}</a>.`,
  zh: `快哉帮您办好开店所需的每一项执照、许可和登记，并持续保持有效。有问题？请写信至 <a href="mailto:${SUPPORT}" style="color:${LOOK.muted};text-decoration:underline">${SUPPORT}</a>。`,
};

/**
 * Every subject and body, as the Management API takes them (PATCH /v1/projects/{ref}/config/auth).
 * @param {{ app: string, expiry: number }} o  app: the app's address ("https://www.placetta.com/app/"); expiry: seconds a code lasts
 */
export function authEmails({ app, expiry }) {
  const t = lasts(expiry);
  const link = (type) => `${app}?token_hash={{ .TokenHash }}&amp;type=${type}`;
  const both = (make) => pick(make("en"), make("zh"));
  // the shape of each, as Anthropic's and OpenAI's: what this is (the title), one line with the address it's for, one
  // button, the code under it for another device, one line of fine print
  const en = (o) => mailPage({ lang: "en", foot: FOOT.en, ...o }), zh = (o) => mailPage({ lang: "zh", foot: FOOT.zh, ...o });

  const signIn = (l) => l === "en" ? en({ title: "Sign in to Placetta", preheader: `Your code is {{ .Token }}. It works once, for ${t.en}.`, heading: "Sign in to Placetta",
    blocks: [{ p: `We received a request to sign in to Placetta with ${strong("{{ .Email }}")}.` }, { button: { label: "Sign in to Placetta", href: link("email") } },
      { p: "Or enter this code where you asked for it:" }, { code: "{{ .Token }}" },
      { small: `The button and the code work once, for ${t.en}. If you didn't ask to sign in, you can safely ignore this email. No one can sign in without it.` }] })
    : zh({ title: "登录快哉", preheader: `您的验证码是 {{ .Token }}，仅可使用一次，${t.zh}内有效。`, heading: "登录快哉",
      blocks: [{ p: `我们收到了用 ${strong("{{ .Email }}")} 登录快哉的请求。` }, { button: { label: "登录快哉", href: link("email") } },
        { p: "或在发起登录的页面输入以下验证码：" }, { code: "{{ .Token }}" },
        { small: `按钮和验证码仅可使用一次，${t.zh}内有效。如果不是您本人操作，请忽略这封邮件：没有它，任何人都无法登录。` }] });

  const confirm = (l) => l === "en" ? en({ title: "Confirm your email", preheader: `Your code is {{ .Token }}. Confirm your email to finish creating your Placetta account.`, heading: "Confirm your email",
    blocks: [{ p: `Confirm ${strong("{{ .Email }}")} to finish creating your account.` }, { button: { label: "Confirm email", href: link("email") } },
      { p: "Or enter this code where you signed up:" }, { code: "{{ .Token }}" },
      { small: `The button and the code work once, for ${t.en}. If you didn't sign up for Placetta, you can safely ignore this email.` }] })
    : zh({ title: "确认您的邮箱", preheader: `您的验证码是 {{ .Token }}。确认邮箱即可完成快哉账户的创建。`, heading: "确认您的邮箱",
      blocks: [{ p: `确认 ${strong("{{ .Email }}")} 是您的邮箱，即可完成快哉账户的创建。` }, { button: { label: "确认邮箱", href: link("email") } },
        { p: "或在注册页面输入以下验证码：" }, { code: "{{ .Token }}" },
        { small: `按钮和验证码仅可使用一次，${t.zh}内有效。如果您没有注册快哉，请忽略这封邮件。` }] });

  const invite = (l) => l === "en" ? en({ title: "You're invited to Placetta", preheader: "A teammate invited you to their Placetta workspace.", heading: "You're invited to Placetta",
    blocks: [{ p: `A teammate invited ${strong("{{ .Email }}")} to their Placetta workspace, where the team keeps every store's licenses and permits.` },
      { button: { label: "Accept the invite", href: link("invite") } },
      { small: `The button works once, for ${t.en}. If it has expired, ask your teammate to invite you again. If you weren't expecting this, you can ignore it.` }] })
    : zh({ title: "邀请您加入快哉", preheader: "一位同事邀请您加入他们的快哉工作区。", heading: "邀请您加入快哉",
      blocks: [{ p: `一位同事邀请 ${strong("{{ .Email }}")} 加入他们的快哉工作区，团队在这里管理每家门店的执照和许可。` },
        { button: { label: "接受邀请", href: link("invite") } },
        { small: `按钮仅可使用一次，${t.zh}内有效。如已过期，请让同事重新邀请。如果这不是您预期的邮件，请忽略。` }] });

  const recovery = (l) => l === "en" ? en({ title: "Choose a new password", preheader: "Choose a new password for your Placetta account.", heading: "Choose a new password",
    blocks: [{ p: `We received a request to reset the password for ${strong("{{ .Email }}")}.` }, { button: { label: "Choose a new password", href: link("recovery") } },
      { small: `The button works once, for ${t.en}. If you didn't ask for this, you can safely ignore this email. Your password stays as it is.` }] })
    : zh({ title: "设置新密码", preheader: "为您的快哉账户设置新密码。", heading: "设置新密码",
      blocks: [{ p: `我们收到了重置 ${strong("{{ .Email }}")} 密码的请求。` }, { button: { label: "设置新密码", href: link("recovery") } },
        { small: `按钮仅可使用一次，${t.zh}内有效。如果不是您本人操作，请忽略这封邮件，您的密码不会改变。` }] });

  const change = (l) => l === "en" ? en({ title: "Confirm your new email", preheader: "Confirm the new email address for your Placetta account.", heading: "Confirm your new email",
    blocks: [{ p: `Confirm that you want to sign in to Placetta with ${strong("{{ .NewEmail }}")} from now on, instead of ${strong("{{ .Email }}")}.` },
      { button: { label: "Confirm new email", href: link("email_change") } },
      { small: `The button works once, for ${t.en}. If you didn't ask for this, ignore this email and your email stays as it is.` }] })
    : zh({ title: "确认新邮箱", preheader: "确认您快哉账户的新邮箱地址。", heading: "确认新邮箱",
      blocks: [{ p: `请确认今后用 ${strong("{{ .NewEmail }}")} 而不是 ${strong("{{ .Email }}")} 登录快哉。` },
        { button: { label: "确认新邮箱", href: link("email_change") } },
        { small: `按钮仅可使用一次，${t.zh}内有效。如果不是您本人操作，请忽略这封邮件，您的邮箱不会改变。` }] });

  const reauth = (l) => l === "en" ? en({ title: "Your verification code", preheader: `Your code is {{ .Token }}.`, heading: "Your verification code",
    blocks: [{ p: "Enter this code in Placetta to confirm it's you:" }, { code: "{{ .Token }}" },
      { small: `It works once, for ${t.en}. If you didn't ask for it, someone may know your password: change it in Settings, Account.` }] })
    : zh({ title: "您的验证码", preheader: `您的验证码是 {{ .Token }}。`, heading: "您的验证码",
      blocks: [{ p: "请在快哉中输入以下验证码，确认是您本人：" }, { code: "{{ .Token }}" },
        { small: `仅可使用一次，${t.zh}内有效。如果不是您本人操作，可能有人知道了您的密码：请在“设置 > 账户”中修改。` }] });

  return {
    mailer_subjects_magic_link: pick("Your Placetta code is {{ .Token }}", "您的快哉验证码：{{ .Token }}"),
    mailer_templates_magic_link_content: both(signIn),
    mailer_subjects_confirmation: pick("Your Placetta code is {{ .Token }}", "您的快哉验证码：{{ .Token }}"),
    mailer_templates_confirmation_content: both(confirm),
    mailer_subjects_invite: pick("You're invited to Placetta", "邀请您加入快哉"),
    mailer_templates_invite_content: both(invite),
    mailer_subjects_recovery: pick("Choose a new Placetta password", "设置新的快哉密码"),
    mailer_templates_recovery_content: both(recovery),
    mailer_subjects_email_change: pick("Confirm your new email for Placetta", "确认快哉账户的新邮箱"),
    mailer_templates_email_change_content: both(change),
    mailer_subjects_reauthentication: pick("Your Placetta verification code is {{ .Token }}", "您的快哉验证码：{{ .Token }}"),
    mailer_templates_reauthentication_content: both(reauth),
  };
}

/** A template with sample values in place of Supabase's fields, in one language: what a person would see. */
export function sample(tpl, lang, v = { Token: "482915", TokenHash: "pkce_1f0c9a", Email: "mei@goldenox.example", NewEmail: "mei.chen@goldenox.example" }) {
  const zh = lang === "zh";
  if (!tpl.startsWith(ZH_FLAG)) throw new Error("not a template from authEmails");
  const chosen = tpl.slice(ZH_FLAG.length).replace(/^\{\{ if \$zh \}\}([\s\S]*)\{\{ else \}\}([\s\S]*)\{\{ end \}\}$/, (_, z, e) => (zh ? z : e));
  return chosen.replace(/\{\{ \.(\w+) \}\}/g, (_, k) => esc(v[k] ?? k));
}

async function api(method, path, body) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/${path}`, {
    method, headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : {};
}

async function main() {
  const args = process.argv.slice(2), at = args.indexOf("--preview"), ex = args.indexOf("--export");
  if (ex >= 0) {
    const dir = args[ex + 1] || "auth-email-export";
    mkdirSync(dir, { recursive: true });
    const all = authEmails({ app: "https://www.placetta.com/app/", expiry: 3600 });
    for (const [k, v] of Object.entries(all)) writeFileSync(join(dir, `${k}.${k.includes("_subjects_") ? "txt" : "html"}`), v);
    console.log(`Wrote ${Object.keys(all).length} settings to ${dir}/: in Supabase, Authentication, Emails, paste each subject and body into its template.`);
    return;
  }
  if (at >= 0) {
    const dir = args[at + 1] || "auth-email-preview";
    mkdirSync(dir, { recursive: true });
    const all = authEmails({ app: "https://www.placetta.com/app/", expiry: 3600 });
    for (const [k, v] of Object.entries(all)) {
      if (!k.startsWith("mailer_templates_")) continue;
      const name = k.replace("mailer_templates_", "").replace("_content", "");
      for (const lang of ["en", "zh"]) {
        const subject = sample(all[`mailer_subjects_${name}`], lang);
        writeFileSync(join(dir, `${name}.${lang}.html`), sample(v, lang).replace("<title>", `<title>${esc(subject)} | `));
      }
    }
    console.log(`Wrote the emails to ${dir}/`);
    return;
  }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.log("::warning::No SUPABASE_ACCESS_TOKEN: the sign-in emails weren't updated."); return; }
  const denied = (e) => /: 403 /.test(String(e?.message)) && /auth_config_(read|write)/.test(String(e?.message));
  const SKIP = "::warning::The deploy's Supabase token can't change the sign-in settings (it needs auth_config_read and auth_config_write), so the sign-in emails weren't updated. Give the token that access, or paste them from `node scripts/auth-emails.mjs --export <dir>` (Authentication, Emails).";
  let cfg;
  try { cfg = await api("GET", "config/auth"); } catch (e) { if (denied(e)) { console.log(SKIP); return; } throw e; }
  // the app's address from the project's own site address, so a link never points anywhere the project doesn't allow
  const site = String(cfg.site_url || "https://www.placetta.com").replace(/\/+$/, "");
  const app = /\/app$/.test(site) ? `${site}/` : `${site}/app/`;
  const want = authEmails({ app, expiry: cfg.mailer_otp_exp ?? 3600 });
  const changed = Object.fromEntries(Object.entries(want).filter(([k, v]) => cfg[k] !== v));
  console.log(`Sign-in emails: links to ${app}, codes last ${lasts(cfg.mailer_otp_exp ?? 3600).en}, ${cfg.mailer_otp_length ?? 6} digits; ${Object.keys(changed).length} of ${Object.keys(want).length} settings to update.`);
  if (Object.keys(changed).length) try { await api("PATCH", "config/auth", changed); } catch (e) { if (denied(e)) { console.log(SKIP); return; } throw e; }
  console.log(Object.keys(changed).length ? "Updated." : "Already up to date.");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
