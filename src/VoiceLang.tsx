/* The language Odelia hears, on the listening screen (src/Composer.tsx): Placetta's one dropdown (the field, .sel, and
   its menu, Menu in src/ui.tsx), as every other choice in the app is made (Dec 3, the founder: one picker everywhere).
   Each language sits beside its flag, with its own name when that differs; Auto has a globe. Flags are flag-icons'
   (MIT, src/assets/flags/LICENSE), drawn as files so they look the same on Windows, where flag emoji show as two
   letters. */
import type { KeyboardEvent } from "react";
import { I, Menu } from "./ui";
import { VOICE_LANGS, type VoiceLang } from "./speech";
import usFlag from "./assets/flags/us.svg";
import cnFlag from "./assets/flags/cn.svg";
import hkFlag from "./assets/flags/hk.svg";

const FLAG: Record<VoiceLang, string | null> = { auto: null, en: usFlag, zh: cnFlag, yue: hkFlag, wuu: cnFlag };

function Mark({ k }: { k: VoiceLang }) {
  const src = FLAG[k];
  return src ? <img className="vl-flag" src={src} alt="" width={20} height={15} /> : <span className="vl-flag vl-globe" aria-hidden="true"><I.globe /></span>;
}

/** mixed: the server hears (Wispr Flow or Whisper), so Auto takes English, Mandarin and Cantonese mixed in one sentence;
 *  without it Auto is the browser's own ear in the app's language, and the menu says so. */
export function VoiceLangPicker({ value, zh, disabled, onPick, mixed = false }: { value: VoiceLang; zh: boolean; disabled?: boolean; onPick: (k: VoiceLang) => void; mixed?: boolean }) {
  const name = (k: VoiceLang) => { const o = VOICE_LANGS.find(x => x.k === k)!; return zh ? o.zh : o.en; };
  // after the name, quieter: what Auto hears here, or the language's own name when the page is in another one
  const sub = (o: (typeof VOICE_LANGS)[number]) => o.k === "auto" ? (mixed ? (zh ? "中英粤混说" : "Mixed languages") : (zh ? "跟随应用语言" : "App's language"))
    : o.native && o.native !== (zh ? o.zh : o.en) && !(zh && (o.k === "yue" || o.k === "wuu")) ? o.native : "";
  // Enter and Space open the menu and pick in it; the listening screen's own keys (Enter puts the words in the box)
  // never hear them. Escape is the menu's: it closes the menu, not the screen.
  const keep = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") e.stopPropagation(); };
  return (
    <div className="vl" onKeyDown={keep}>
      <Menu kind="listbox" className="vl-wrap" label={zh ? "说话语言" : "Language you speak"} disabled={disabled}
        buttonClass="sel vl-sel" buttonLabel={(zh ? "说话语言：" : "Language you speak: ") + name(value)}
        button={<><Mark k={value} /><span>{name(value)}</span></>}
        items={VOICE_LANGS.map(o => {
          const s = sub(o);
          return { key: o.k, icon: <Mark k={o.k} />, label: <>{zh ? o.zh : o.en}{s && <small className="vl-sub">{s}</small>}</>, picked: o.k === value, onPick: () => { if (o.k !== value) onPick(o.k); } };
        })} />
    </div>
  );
}
