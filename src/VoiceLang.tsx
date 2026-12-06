/* The language Odelia hears, on the listening screen (src/Composer.tsx): one pill with the language and its flag, and a
   short menu of the four, as Claude's and ChatGPT's own pickers are a single control, not a row of choices. Auto has a
   globe: it hears Chinese and English mixed in one sentence. Flags are flag-icons' (MIT, src/assets/flags/LICENSE),
   drawn as files so they look the same on Windows, where flag emoji show as two letters. */
import { useEffect, useRef, useState } from "react";
import { I } from "./ui";
import { VOICE_LANGS, type VoiceLang } from "./speech";
import usFlag from "./assets/flags/us.svg";
import cnFlag from "./assets/flags/cn.svg";
import hkFlag from "./assets/flags/hk.svg";

const FLAG: Record<VoiceLang, string | null> = { auto: null, en: usFlag, zh: cnFlag, yue: hkFlag };

function Mark({ k }: { k: VoiceLang }) {
  const src = FLAG[k];
  return src ? <img className="vl-flag" src={src} alt="" width={20} height={15} /> : <span className="vl-flag vl-globe" aria-hidden="true"><I.globe /></span>;
}

export function VoiceLangPicker({ value, zh, disabled, onPick }: { value: VoiceLang; zh: boolean; disabled?: boolean; onPick: (k: VoiceLang) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const name = (k: VoiceLang) => { const o = VOICE_LANGS.find(x => x.k === k)!; return zh ? o.zh : o.en; };
  useEffect(() => {
    if (!open) return;
    const items = () => [...(box.current?.querySelectorAll<HTMLButtonElement>(".vl-menu button") ?? [])];
    window.setTimeout(() => (items().find(b => b.getAttribute("aria-selected") === "true") ?? items()[0])?.focus(), 0);
    // first, before the listening screen's own keys: Escape closes the menu (not the screen), Enter picks
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); box.current?.querySelector<HTMLButtonElement>(".vl-btn")?.focus(); return; }
      if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); return; }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); e.stopPropagation();
        const all = items(), at = all.indexOf(document.activeElement as HTMLButtonElement);
        all[(at + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length]?.focus();
      }
    };
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", keys, true);
    document.addEventListener("pointerdown", away);
    return () => { window.removeEventListener("keydown", keys, true); document.removeEventListener("pointerdown", away); };
  }, [open]);
  return (
    <div className="vl" ref={box}>
      <button type="button" className="vl-btn" aria-haspopup="listbox" aria-expanded={open} disabled={disabled}
        aria-label={(zh ? "说话语言：" : "Language you speak: ") + name(value)} onClick={() => setOpen(o => !o)}>
        <Mark k={value} /><span>{name(value)}</span><I.chev />
      </button>
      {open && (
        <ul className="vl-menu" role="listbox" aria-label={zh ? "说话语言" : "Language you speak"}>
          {VOICE_LANGS.map(o => (
            <li key={o.k}>
              <button type="button" role="option" aria-selected={o.k === value} onClick={() => { setOpen(false); if (o.k !== value) onPick(o.k); }}>
                <Mark k={o.k} /><span>{zh ? o.zh : o.en}</span>{o.k === value && <I.check />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
