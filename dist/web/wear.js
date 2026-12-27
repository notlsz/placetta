/** Puts on the colour somebody chose before anything is drawn, so the page never flashes white first. A plain script, because a module would come too late. */
try { const l = JSON.parse(localStorage.getItem('meg.look') || '{}'), d = document.documentElement; if (l.mode) d.dataset.theme = l.mode; if (l.tint) d.dataset.tint = l.tint; } catch { /* a private window */ }
