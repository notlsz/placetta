/* What moves by CSS goes on being drawn sixty times a second when it has left the screen: a browser works out every frame of it
   (docs/LESSONS.md, 2026-12-27). Given to an element as its ref, this marks it while nobody can see it (data-away, src/bot.css),
   and it holds still until it's back. One watcher for the whole page. */
let io: IntersectionObserver | null = null;
export const seen = (el: Element | null) => {
  if (!el || typeof IntersectionObserver === "undefined") return;
  io ??= new IntersectionObserver(l => { for (const e of l) e.target.toggleAttribute("data-away", !e.isIntersecting); }, { rootMargin: "40px" });
  const w = io; w.observe(el); return () => w.unobserve(el);
};
