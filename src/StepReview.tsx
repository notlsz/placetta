import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "./ctx";
import { I, Modal } from "./ui";
import type { Frame } from "./keyframes";

/* Check the steps before Odelia sees them (Teach Odelia, "Show her once"). A recording keeps whatever was on the screen,
   so before anything leaves the browser the person sees each step, removes the ones she doesn't need and covers
   anything private by dragging a box over it. Copied: Scribe's and UiPath Task Capture's step review, where each
   picture is edited before it is shared. Covered means filled solid, not blurred: a blur can sometimes be undone. */

type Box = { x: number; y: number; w: number; h: number };

/** The picture with each box filled solid, as a new JPEG. */
export async function covered(f: Frame, boxes: Box[]): Promise<Frame> {
  if (!boxes.length) return f;
  const bmp = await createImageBitmap(f.jpeg);
  const c = document.createElement("canvas");
  c.width = f.w; c.height = f.h;
  const x = c.getContext("2d")!;
  x.drawImage(bmp, 0, 0, f.w, f.h);
  bmp.close?.();
  x.fillStyle = "#1F2328";
  for (const b of boxes) x.fillRect(b.x, b.y, b.w, b.h);
  const jpeg = await new Promise<Blob>((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error("This browser couldn't save the picture."))), "image/jpeg", 0.8));
  return { ...f, jpeg };
}

const clock = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

export function StepReview({ frames, onSend, onDiscard }: { frames: Frame[]; onSend: (frames: Frame[]) => void; onDiscard: () => void }) {
  const { lang } = useApp();
  const zh = lang === "zh";
  const [list, setList] = useState(frames);
  const [edit, setEdit] = useState<number | null>(null);
  const urls = useMemo(() => list.map(f => URL.createObjectURL(f.jpeg)), [list]);
  useEffect(() => () => urls.forEach(u => URL.revokeObjectURL(u)), [urls]);
  if (edit !== null && list[edit]) return (
    <Modal label={zh ? "遮盖隐私内容" : "Cover anything private"} onClose={() => setEdit(null)} wide>
      <CoverOne url={urls[edit]} frame={list[edit]} n={edit + 1} of={list.length}
        onDone={f => { setList(l => l.map((x, i) => (i === edit ? f : x))); setEdit(null); }} onCancel={() => setEdit(null)} />
    </Modal>
  );
  return (
    <Modal label={zh ? "发送前检查步骤" : "Check the steps"} onClose={onDiscard} wide>
      <div className="srv">
        <h2>{zh ? "发送给 Odelia 前先检查" : "Check the steps before Odelia sees them"}</h2>
        <p>{zh ? "删掉不需要的步骤，点开一张图片，拖动框选即可遮盖任何隐私内容。" : "Remove any step she doesn't need. Open a picture and drag over anything private to cover it."}</p>
        {list.length ? <ul className="srv-grid">{list.map((f, i) => (
          <li key={i}>
            <button type="button" className="srv-pic" onClick={() => setEdit(i)} aria-label={zh ? `编辑第 ${i + 1} 步` : `Edit step ${i + 1}`}><img src={urls[i]} alt="" /></button>
            <span className="srv-cap"><span>{zh ? `第 ${i + 1} 步，${clock(f.at)}` : `Step ${i + 1}, ${clock(f.at)}`}</span>
              <button type="button" className="lnk" onClick={() => setList(l => l.filter((_, k) => k !== i))}>{zh ? "删除" : "Remove"}</button></span>
          </li>
        ))}</ul> : <p className="quiet">{zh ? "所有步骤都已删除。" : "Every step was removed."}</p>}
        <div className="srv-act">
          <button type="button" className="pill quiet" onClick={onDiscard}>{zh ? "放弃" : "Discard"}</button>
          <button type="button" className="pill ink" disabled={!list.length} onClick={() => onSend(list)}>{zh ? `发送 ${list.length} 步给 Odelia` : `Send ${list.length} ${list.length === 1 ? "step" : "steps"} to Odelia`}</button>
        </div>
      </div>
    </Modal>
  );
}

/** One picture, at the size it fits: drag to draw a box, each box covers what's under it. */
function CoverOne({ url, frame, n, of, onDone, onCancel }: { url: string; frame: Frame; n: number; of: number; onDone: (f: Frame) => void; onCancel: () => void }) {
  const { lang } = useApp();
  const zh = lang === "zh";
  const img = useRef<HTMLImageElement>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [draw, setDraw] = useState<{ x0: number; y0: number; x: number; y: number } | null>(null);
  const [saving, setSaving] = useState(false);
  // a pointer's place, in the picture's own pixels
  const at = (e: React.PointerEvent) => {
    const r = img.current!.getBoundingClientRect(), k = frame.w / r.width;
    return { x: Math.max(0, Math.min(frame.w, (e.clientX - r.left) * k)), y: Math.max(0, Math.min(frame.h, (e.clientY - r.top) * k)) };
  };
  const pct = (b: Box) => ({ left: `${(100 * b.x) / frame.w}%`, top: `${(100 * b.y) / frame.h}%`, width: `${(100 * b.w) / frame.w}%`, height: `${(100 * b.h) / frame.h}%` });
  const live = draw ? { x: Math.min(draw.x0, draw.x), y: Math.min(draw.y0, draw.y), w: Math.abs(draw.x - draw.x0), h: Math.abs(draw.y - draw.y0) } : null;
  return (
    <div className="srv srv-one">
      <h2>{zh ? `第 ${n} 步，共 ${of} 步` : `Step ${n} of ${of}`}</h2>
      <p>{zh ? "拖动框选要遮盖的内容，例如身份证号、账号或密码。" : "Drag over what to cover, like an ID number, an account number or a password."}</p>
      <div className="srv-canvas" onPointerDown={e => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); const p = at(e); setDraw({ x0: p.x, y0: p.y, x: p.x, y: p.y }); }}
        onPointerMove={e => { if (draw) { const p = at(e); setDraw({ ...draw, x: p.x, y: p.y }); } }}
        onPointerUp={() => { if (live && live.w > 4 && live.h > 4) setBoxes(b => [...b, live]); setDraw(null); }}>
        <img ref={img} src={url} alt={zh ? `第 ${n} 步的画面` : `The screen at step ${n}`} draggable={false} />
        {boxes.map((b, i) => <i key={i} className="srv-box" style={pct(b)} />)}
        {live && <i className="srv-box drawing" style={pct(live)} />}
      </div>
      <div className="srv-act">
        <button type="button" className="pill quiet" disabled={!boxes.length} onClick={() => setBoxes(b => b.slice(0, -1))}><I.renew />{zh ? "撤销" : "Undo"}</button>
        <span className="srv-sp" />
        <button type="button" className="pill quiet" onClick={onCancel}>{zh ? "取消" : "Cancel"}</button>
        <button type="button" className="pill ink" disabled={saving} onClick={() => { setSaving(true); void covered(frame, boxes).then(onDone).finally(() => setSaving(false)); }}>{zh ? "完成" : "Done"}</button>
      </div>
    </div>
  );
}
