import { useEffect, useState } from "react";
import { B } from "../bi.ts";
import type { Lang } from "../i18n";
import { fixEmail } from "../emailFix.ts";

/** "Did you mean jane@gmail.com?" under an email box, one tap to take it (src/emailFix.ts). It waits until they stop typing,
 *  so it doesn't speak while "gmail.co" is on its way to "gmail.com"; now: asked the moment they press the button.
 *  onAsked: it has been there long enough to read, so the next press is their answer. */
export function EmailFix({ value, lang, now = false, onFix, onAsked }: { value: string; lang: Lang; now?: boolean; onFix: (to: string) => void; onAsked?: (value: string) => void }) {
  const [settled, setSettled] = useState(value);
  useEffect(() => { const t = setTimeout(() => setSettled(value), 900); return () => clearTimeout(t); }, [value]);
  const fix = now || settled === value ? fixEmail(value) : null;
  const to = fix?.to;
  useEffect(() => { if (!to || !onAsked) return; const t = setTimeout(() => onAsked(value), 600); return () => clearTimeout(t); }, [to, value]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!fix) return null;
  return (
    <p className="email-fix" role="status">
      {B("Did you mean ", "您是想输入 ")[lang]}<button type="button" className="lnk" onClick={() => onFix(fix.to)}>{fix.to}</button>{B("?", " 吗？")[lang]}
    </p>
  );
}
