/* Key frames: a screen recording, or a video someone sends, turned into the still picture of each step, one PDF page
   each, so Odelia reads it the way she reads screenshots (review_documents: the model reads a PDF page by page).

   Why pictures and not the video (2026-12-05): the founder wants anyone to teach Odelia a job by recording their screen
   once. A video needs a model that watches video (Gemini, src/live.ts study_tutorial), which Placetta may only use with its
   paid key; the pictures need nothing new. They also keep less of the person's screen: only the moments that changed,
   no sound, no in-between frames, under the size and page limits a document may have (src/agentCore.ts PDF_MAX and
   PDF_PAGES).

     changed      how much of the screen moved between two small thumbnails (pure)
     keep         whether that moment is a new step (pure)
     Sampler      looks at a frame, keeps it when it is a new step
     fromStream   samples a live screen share while the person works
     fromFile     samples a video file by seeking through it
     toPdf        the kept frames as one PDF, each page captioned with its step and time, shrunk to fit the limit

   Copied: scene-change detection as video tools cut a recording into shots (a share of pixels that moved, not the
   average, so a cursor or a blinking caret is not a step), and Loom's and Scribe's "a picture of each step". */

export type Frame = { at: number; jpeg: Blob; w: number; h: number };

const TW = 96, TH = 60;
/** The most steps one recording keeps: under the 50 pages a document may have, with room to spare. */
export const MAX_FRAMES = 30;
/** Under PDF_MAX (4.5 MB), which keeps the request well under the model's limit once base64-encoded. */
export const PDF_BUDGET = 4_200_000;
const WIDE = 1280, QUALITY = 0.72;

/** The share of pixels that moved by more than 24 levels in any channel between two thumbnails of the same size
 *  (stride: values a pixel, 3 for red, green and blue: a colour change of the same brightness is still a change). */
export function changed(a: ArrayLike<number>, b: ArrayLike<number>, stride = 1): number {
  if (a.length !== b.length || !a.length) return 1;
  let n = 0;
  for (let i = 0; i < a.length; i += stride) {
    for (let k = 0; k < stride; k++) if (Math.abs(a[i + k] - b[i + k]) > 24) { n++; break; }
  }
  return n / (a.length / stride);
}

/** A new step: a new page, a dialog or a menu (over 1.5% of the screen moved), or a smaller change such as typing once
 *  some time has passed since the last kept frame (`slow`, 8 seconds). A cursor alone moves far less than 0.2%. */
export function keep(share: number, sinceLast: number, slow = 8000): boolean {
  return share > 0.015 || (share > 0.002 && sinceLast >= slow);
}

const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const jpeg = (c: HTMLCanvasElement, q: number) => new Promise<Blob>((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error("This browser couldn't save a picture of the screen."))), "image/jpeg", q));

/** Looks at frames as they come and keeps the ones that start a new step. */
export class Sampler {
  frames: Frame[] = [];
  private last: Uint8ClampedArray | null = null;
  private lastAt = -Infinity;
  private thumb = canvas(TW, TH);
  private slow: number;
  constructor(slow = 8000) { this.slow = slow; }
  /** The thumbnail of a frame: red, green and blue for each of its pixels. */
  private small(src: CanvasImageSource): Uint8ClampedArray {
    const x = this.thumb.getContext("2d", { willReadFrequently: true })!;
    // the best filter the browser has, so a line of text shrinks to grey instead of being skipped between samples
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
    x.drawImage(src, 0, 0, TW, TH);
    const d = x.getImageData(0, 0, TW, TH).data, g = new Uint8ClampedArray(TW * TH * 3);
    for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { g[j] = d[i]; g[j + 1] = d[i + 1]; g[j + 2] = d[i + 2]; }
    return g;
  }
  /** Look at one frame `at` ms into the recording. final: the screen as it ended, kept unless it is the last one again
   *  (and it takes the last place when the steps are full). True when it was kept. */
  async look(src: CanvasImageSource, w: number, h: number, at: number, final = false): Promise<boolean> {
    if (!w || !h) return false;
    const g = this.small(src);
    const share = this.last ? changed(g, this.last, 3) : 1;
    if (final ? share <= 0.002 && this.frames.length > 0 : !keep(share, at - this.lastAt, this.slow)) return false;
    if (!final && this.frames.length >= MAX_FRAMES) return false;
    const s = Math.min(1, WIDE / w), c = canvas(Math.round(w * s), Math.round(h * s));
    c.getContext("2d")!.drawImage(src, 0, 0, c.width, c.height);
    const f: Frame = { at, jpeg: await jpeg(c, QUALITY), w: c.width, h: c.height };
    if (final && this.frames.length >= MAX_FRAMES) this.frames[this.frames.length - 1] = f; else this.frames.push(f);
    this.last = g; this.lastAt = at;
    return true;
  }
}

/** Sample a live screen share while the person works: one look a second (`every`). stop() takes a last look at the
 *  screen as it ended and gives back the steps; count() is how many so far. */
export async function fromStream(stream: MediaStream, o: { every?: number; slow?: number } = {}): Promise<{ count(): number; stop(): Promise<Frame[]> }> {
  const v = document.createElement("video");
  v.muted = true; v.playsInline = true; v.srcObject = stream;
  await v.play();
  const s = new Sampler(o.slow), t0 = performance.now();
  let busy: Promise<unknown> = Promise.resolve(), done = false;
  const tick = () => { if (!done) busy = busy.then(() => s.look(v, v.videoWidth, v.videoHeight, performance.now() - t0)).catch(() => undefined); };
  tick();
  const timer = setInterval(tick, o.every ?? 1000);
  return {
    count: () => s.frames.length,
    async stop() {
      done = true; clearInterval(timer);
      await busy;
      // the screen as it ended, while the share is still live
      if (v.videoWidth) await s.look(v, v.videoWidth, v.videoHeight, performance.now() - t0, true).catch(() => undefined);
      v.pause(); v.srcObject = null;
      return s.frames;
    },
  };
}

const once = (el: HTMLMediaElement, ev: string, ms: number) => new Promise<void>((res, rej) => {
  const t = setTimeout(() => { el.removeEventListener(ev, ok); rej(new Error("timeout")); }, ms);
  const ok = () => { clearTimeout(t); el.removeEventListener(ev, ok); res(); };
  el.addEventListener(ev, ok);
});

/** Sample a video file by seeking through it a second at a time (up to 15 minutes). Throws when this browser can't play
 *  it (an iPhone's HEVC in Chrome, say): the caller sends the video itself instead. */
export async function fromFile(file: Blob, o: { every?: number; slow?: number } = {}): Promise<Frame[]> {
  const url = URL.createObjectURL(file);
  const v = document.createElement("video");
  v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = url;
  try {
    await Promise.race([once(v, "loadeddata", 15_000), new Promise((_, rej) => v.addEventListener("error", () => rej(new Error("unplayable")), { once: true }))]);
    // a recording saved by a browser can say its length is Infinity until it is sought to the end
    if (!Number.isFinite(v.duration)) { v.currentTime = 1e9; await once(v, "durationchange", 5_000).catch(() => undefined); v.currentTime = 0; await once(v, "seeked", 5_000).catch(() => undefined); }
    const end = Number.isFinite(v.duration) ? Math.min(v.duration, 15 * 60) : 0;
    if (!end) throw new Error("unknown length");
    const s = new Sampler(o.slow), step = (o.every ?? 1000) / 1000;
    for (let t = Math.min(0.5, end / 2); t < end; t += step) {
      v.currentTime = t;
      await once(v, "seeked", 5_000);
      await s.look(v, v.videoWidth, v.videoHeight, t * 1000);
    }
    v.currentTime = Math.max(0, end - 0.05);
    await once(v, "seeked", 5_000).catch(() => undefined);
    await s.look(v, v.videoWidth, v.videoHeight, end * 1000, true);
    return s.frames;
  } finally {
    v.removeAttribute("src"); v.load(); URL.revokeObjectURL(url);
  }
}

const clock = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

/** Make the frames smaller until together they fit the budget (at most three passes). */
async function fit(frames: Frame[]): Promise<Frame[]> {
  let out = frames;
  for (let pass = 0; pass < 3 && out.reduce((n, f) => n + f.jpeg.size, 0) > PDF_BUDGET; pass++) {
    out = await Promise.all(out.map(async f => {
      const bmp = await createImageBitmap(f.jpeg), c = canvas(Math.round(f.w * 0.8), Math.round(f.h * 0.8));
      c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.();
      return { ...f, jpeg: await jpeg(c, 0.6), w: c.width, h: c.height };
    }));
  }
  return out;
}

/** The steps as one PDF: a page each, the picture under a line naming its step and its time in the recording. */
export async function toPdf(frames: Frame[], title: string): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  doc.setTitle(title); doc.setCreator("Placetta"); doc.setProducer("Placetta");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const all = await fit(frames);
  for (const [i, f] of all.entries()) {
    const img = await doc.embedJpg(new Uint8Array(await f.jpeg.arrayBuffer()));
    const k = 612 / Math.max(f.w, f.h) * (f.w >= f.h ? 1.3 : 1), W = f.w * k, H = f.h * k;
    const page = doc.addPage([W, H + 24]);
    page.drawImage(img, { x: 0, y: 0, width: W, height: H });
    page.drawText(`Step ${i + 1} of ${all.length}, at ${clock(f.at)}`, { x: 10, y: H + 8, size: 10, font, color: rgb(0.36, 0.38, 0.42) });
  }
  // pages as plain objects, not packed into object streams, so the page cap a document has can count them (src/agentCore.ts pdfPages)
  return new Blob([(await doc.save({ useObjectStreams: false })) as BlobPart], { type: "application/pdf" });
}
