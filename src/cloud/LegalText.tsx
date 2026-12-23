import { LegalBody } from "../Legal";
import { LEGAL } from "../legal.ts";
import type { Lang } from "../i18n";

/** A legal document over the sign-in screens, fetched when someone opens it (the texts are 270 KB). */
export default function LegalText({ id, lang, onClose }: { id: string; lang: Lang; onClose: () => void }) {
  const d = LEGAL.find(x => x.id === id);
  if (!d) return null;
  return (
    <div className="scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal wide" role="dialog" aria-modal="true" aria-label={d.title[lang]}>
        <header className="m-h"><h2>{d.title[lang]}</h2><button type="button" className="icbtn close" onClick={onClose} aria-label="Close">×</button></header>
        <div className="m-body legal"><LegalBody text={d.body[lang]} /></div>
      </div>
    </div>
  );
}
