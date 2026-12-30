/* 繁體中文 in the app. The app writes its Chinese once, in Simplified; /hant.js (site/hant.js, shared with the website)
   turns what's on screen into Traditional when the reader picks 繁 (the same words in the other script, no regional vocabulary), and keeps converting
   whatever React draws next. The language stays "zh" everywhere in the app; only the script differs. */
import { useState } from "react";
import type { Lang } from "./i18n";
import { siteFile } from "./siteFile";

const KEY = "placetta-zh-script";
export const hantOn = (): boolean => { try { return localStorage.getItem(KEY) === "hant"; } catch { return false; } };
const choose = (hant: boolean) => { try { localStorage.setItem(KEY, hant ? "hant" : "hans"); } catch { /* storage off */ } };

/** Loads /hant.js once (it does the converting and follows <html lang>). */
export function loadHant() {
  if (typeof document === "undefined" || document.querySelector('script[data-hant]')) return;
  const s = document.createElement("script");
  s.src = siteFile("/hant.js"); s.defer = true; s.dataset.hant = "1";
  document.head.appendChild(s);
}

/** 简 and 繁, in place of a single 中文 button. Going back from 繁 to 简 reloads, so nothing already converted stays. */
export function ZhButtons({ lang, setLang }: { lang: Lang | string; setLang: (l: "zh") => void }) {
  const [hant, setHant] = useState(hantOn);
  const zh = lang === "zh";
  const pick = (h: boolean) => {
    const was = hantOn();
    choose(h); setHant(h);
    if (!zh) { setLang("zh"); return; }        // <html lang> changes; /hant.js follows it
    if (h) (window as unknown as { PlacettaHant?: { apply: () => void } }).PlacettaHant?.apply();
    else if (was) location.reload();
  };
  return <>
    <button type="button" data-lang="zh" data-hant-done="1" data-no-hant="" lang="zh-Hans" aria-pressed={zh && !hant} onClick={() => pick(false)}>简</button>
    <button type="button" data-lang="zh" data-script="hant" data-no-hant="" lang="zh-Hant" aria-pressed={zh && hant} onClick={() => pick(true)}>繁</button>
  </>;
}
