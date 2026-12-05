/* What happens to a file between the moment a person picks it and the moment it is stored: one place, used by every
   upload in the app (Documents, Business facts, an application's checklist).

   Why it exists (docs/LESSONS.md, 2026-12-03): the storage bucket keeps a list of the kinds of file it takes and a
   size limit, and the app knew neither. A file the phone gave no type for ("" from some Android pickers and from
   AirDrop) was sent as nothing and refused; an .eml or a .zip was sent, refused, and the person was told "try again";
   an iPhone photo arrived as HEIC, which was stored but which nothing downstream could read.

     typeFor    the type a file is stored as: the browser's when the bucket takes it, else the one its extension means
     refusal    why a file can't be kept, in words a person can act on, before anything is sent
     prepared   the file as it should be sent: typed, and an iPhone HEIC photo as a JPEG where this browser can read it
     cleanName  a new name for a document, in any language: the same rule the database applies (rename_document) */

import type { Bi } from "./model";

/** The bucket's size limit (supabase/migrations/20261016114500_security_hardening.sql). */
export const MAX_BYTES = 50 * 1024 * 1024;

/** Every kind the bucket takes, by extension. The same list as the migration's allowed_mime_types;
 *  `npm run test:documents` fails when the two differ. */
export const KINDS: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", heic: "image/heic", heif: "image/heif", tif: "image/tiff", tiff: "image/tiff",
  doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  odt: "application/vnd.oasis.opendocument.text", ods: "application/vnd.oasis.opendocument.spreadsheet",
  txt: "text/plain", csv: "text/csv",
  // a calendar export (.ics) is plain text, and kept as such: the bucket needs no new type for it (Dec 4)
  ics: "text/plain",
  // a screen recording or a video that shows Odelia how a job is done (Dec 5, Playbooks "Teach Odelia"; she watches it
  // with study_tutorial). Migration 20261205050000_documents_video.sql adds the same three types to the bucket.
  webm: "video/webm", mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime",
};
const TAKEN = new Set(Object.values(KINDS));

export const extOf = (name: string) => { const m = /\.([A-Za-z0-9]{1,10})$/.exec(name.trim()); return m ? m[1].toLowerCase() : ""; };

/** The type to store a file as, or null when it is a kind Placetta doesn't keep. The extension is believed over an
 *  empty or generic type from the browser; a type the bucket takes is believed over an unknown extension. */
export function typeFor(name: string, type = ""): string | null {
  const t = type.split(";")[0].trim().toLowerCase();
  if (TAKEN.has(t)) return t;
  return KINDS[extOf(name)] ?? null;
}

const mb = (n: number) => (n / 1048576 >= 10 ? Math.round(n / 1048576) : Math.round(n / 104857.6) / 10);

/** Why this file can't be kept, or null when it can. Said before anything is sent, so a phone on a slow connection
 *  never uploads 80 MB to be told no. The sentence doesn't name the file: it stands on the file's own card, under its
 *  name (a toast puts the name in front of it). */
export function refusal(file: { name: string; size: number; type?: string }): Bi | null {
  if (!file.size) return { en: "This file is empty, so there is nothing to keep. Check it and add it again.", zh: "这是空文件，没有可保存的内容。请检查后重新添加。" };
  if (file.size > MAX_BYTES) return { en: `This file is ${mb(file.size)} MB. Placetta keeps files up to 50 MB, so send a smaller copy.`, zh: `这个文件有 ${mb(file.size)} MB。快哉最多保存 50 MB 的文件，请换一个较小的版本。` };
  if (!typeFor(file.name, file.type)) return { en: "Placetta doesn't keep this kind of file. It keeps PDFs, photos, videos, Word, Excel, PowerPoint and text files.", zh: "快哉不保存这类文件。可以保存 PDF、照片、视频、Word、Excel、PowerPoint 和文本文件。" };
  return null;
}
/** A file's name as a sentence can carry it: long ones cut. */
export const shortName = (name: string) => (name.length > 60 ? name.slice(0, 57) + "..." : name);

/** The file as it should be sent. Its type is the one it will be stored as. An iPhone photo (HEIC) becomes a JPEG
 *  where this browser can open it (Safari can; Chrome on a laptop cannot, and there it is sent as it is): a JPEG is
 *  what Odelia and every agency's site can read. Never throws: when anything goes wrong the file is sent as it came. */
export async function prepared(file: File): Promise<File> {
  const type = typeFor(file.name, file.type) ?? file.type;
  try {
    if ((type === "image/heic" || type === "image/heif") && typeof createImageBitmap === "function" && typeof document !== "undefined") {
      const bmp = await createImageBitmap(file);
      const c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height;
      c.getContext("2d")!.drawImage(bmp, 0, 0); bmp.close?.();
      const blob = await new Promise<Blob | null>(res => c.toBlob(res, "image/jpeg", 0.9));
      if (blob?.size) return new File([blob], file.name.replace(/\.[A-Za-z0-9]+$/, "") + ".jpg", { type: "image/jpeg", lastModified: file.lastModified });
    }
  } catch { /* this browser can't open HEIC: send the photo as it is */ }
  return type && type !== file.type ? new File([file], file.name, { type, lastModified: file.lastModified }) : file;
}

/** A new name for a document, as it will be saved, or null when it can't be one. Any language. Line breaks, tabs and
 *  other control characters become a space; a slash is refused (a name is not a path); 1 to 200 characters; the
 *  extension stays what it was. The database applies the same rule (rename_document), so the two never disagree. */
export function cleanName(input: string, was: string): string | null {
  // eslint-disable-next-line no-control-regex
  let n = String(input ?? "").replace(/[\u0000-\u001f\u007f-\u009f]/g, " ").replace(/\s+/g, " ").trim();
  if (!n || /[/\\]/.test(n)) return null;
  const ext = extOf(was);
  if (ext && extOf(n) !== ext) n = `${n}.${ext}`;
  return [...n].length > 200 ? null : n;
}
/** A document's name without its extension: what the rename box shows, so the extension can't be typed away. */
export const baseName = (name: string) => { const e = extOf(name); return e ? name.slice(0, name.length - e.length - 1) : name; };

/** What Odelia is asked to learn a job from: a tutorial's link, or a recording or video just sent (Playbooks, "Teach
 *  Odelia"). She reads or watches it, writes the playbook marked with where it came from, and says which of its facts she
 *  confirmed on the agency's own page: a tutorial is a lead, never the source (src/live.ts, "Taught by a tutorial"). */
export function learnAsk(from: { url?: string; names?: string[] }, lang: "en" | "zh"): string {
  const zh = lang === "zh";
  const names = from.names ?? [], steps = names.length > 0 && names.every(n => /\.pdf$/i.test(n));
  const what = from.url ? (zh ? `这个教程：${from.url}` : `this tutorial: ${from.url}`)
    : steps ? (zh ? `我刚发送的录屏${names.map(n => `“${n}”`).join("、")}（每一步一张画面）` : `the screen recording I just sent, ${names.map(n => `"${n}"`).join(", ")} (a picture of each step)`)
    : zh ? `我刚发送的视频${names.map(n => `“${n}”`).join("、")}` : `the video I just sent, ${names.map(n => `"${n}"`).join(", ")}`;
  return zh
    ? `从${what}学会这项工作。阅读或观看它，把步骤写成手册（skill_save，注明 tutorial 来源），然后告诉我你学到了什么、哪些内容已在机构官网核实、哪些还需要核实。`
    : `Learn this job from ${what}. Read or watch it, write the steps as a playbook (skill_save with tutorial), then tell me what you learned, which of its facts you confirmed on the agency's own page, and which you still need to.`;
}

/** What Odelia is asked when files land in Documents: read them now, so the person never has to ask. For a file added
 *  for the business's facts the ask is the facts; otherwise what each document is and when it runs out. */
export function readAsk(names: string[], why: "facts" | undefined, lang: "en" | "zh"): string {
  const list = names.map(n => `"${n}"`).join(lang === "zh" ? "、" : ", ");
  if (why === "facts") return lang === "zh"
    ? `我刚把 ${list} 加入“文件”，用来更新企业资料。请读取，把其中写明的企业资料（法定名称、负责人、地址、电话、网站、EIN 等）与现有资料不同的逐项保存，并告诉我每一项改动及其出处原文。文件没有写明的不要猜。`
    : `I just added ${list} to Documents for my business facts. Read ${names.length > 1 ? "them" : "it"}, save each business fact ${names.length > 1 ? "they state" : "it states"} that differs from what's on file (legal name, owner, address, phone, website, EIN and the like), and tell me each change with the words it came from. Don't guess what ${names.length > 1 ? "they don't" : "it doesn't"} say.`;
  return lang === "zh"
    ? `我刚上传了 ${list}。请读取：说明每份文件是什么、编号和到期日，为会到期的添加续期提醒，并保存其中写明的企业资料。`
    : `I just uploaded ${list}. Read ${names.length > 1 ? "them" : "it"}: tell me what each one is, with its number and expiry, add a renewal reminder for anything that expires, and save any business fact ${names.length > 1 ? "they state" : "it states"}.`;
}
