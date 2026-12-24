// The free lists: tap an animal and the days that clash with it turn green.
(() => {
  const days = document.getElementById("days"), tiles = [...days.querySelectorAll("li[data-c]")], say = days.querySelector(".stick p"), first = say.textContent, on = new Set();
  const show = () => {
    let left = 0; tiles.forEach((t) => { const out = on.has(t.dataset.c); t.classList.toggle("out", out); if (!out) left++; });
    say.textContent = !on.size ? first : on.size === 1 && on.has("7") ? days.dataset.goat : days.dataset.left.replace("{k}", left).replace("{n}", days.dataset.n);
  };
  document.querySelector(".signs").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const z = b.dataset.z, add = !on.has(z);
    add ? on.add(z) : on.delete(z); b.setAttribute("aria-pressed", add); show();
  });
})();
