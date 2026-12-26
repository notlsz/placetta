(function () {
  var k = /[?&]for=([a-z0-9-]{4,40})(&|$)/.exec(location.search), c = document.documentElement.classList;
  if (!k) return;
  c.add("hold"); setTimeout(function () { c.remove("hold"); }, 4000);
  self.FORP = fetch("/opening-orders/go?for=" + k[1]).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
})();
