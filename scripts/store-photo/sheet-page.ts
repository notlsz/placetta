import { sheet, type Words } from "./sheet.ts";
/* The sheet of words, drawn in a browser's own fonts (make.sh). */
(globalThis as unknown as { draw: (w: Words) => string }).draw = w => { const s = sheet(w, "Inter, 'Helvetica Neue', Arial, sans-serif", false); let q = s.next(); while (!q.done) q = s.next(); return q.value!.toDataURL("image/png"); };
