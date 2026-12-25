/* /together, before the first paint: somebody who opens a friend's link finds the invitation in the page from the start, so
   nothing moves when the answers arrive (site/world.js fills it in). `data-has` on this tag: the passports asked about a visa they may already have. */
(function () {
  var m = /^#(?:([a-z2-9]{10})(?=\.|$)|with=.)/.exec(location.hash), get = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, root = document.documentElement;
  if (!m || (m[1] && get("pl-trip:" + m[1]))) return;
  var said = get("placetta-lang"), l = navigator.language || "", zh = said ? said.indexOf("zh") === 0 : /^zh/i.test(l), pass = (get("pl-passport") || (zh ? "CN" : l.split("-")[1] || "")).toUpperCase();
  root.classList.add("wd-asked"); if ((" " + document.currentScript.getAttribute("data-has") + " ").indexOf(" " + pass + " ") >= 0) root.classList.add("wd-asked-has");
})();
