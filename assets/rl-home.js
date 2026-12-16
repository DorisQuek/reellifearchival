/* 16 Dec (Doris): home page cards. "View Gallery" lines up with "View Archive";
   "Pangkor Living Museum" under Anchovy and Boat, a link like "View Gallery" (page made 16 Dec) */
(function () {
  var PAIRS = [['comp-lxjsm9n4', 'comp-m7jvrxif'], ['comp-m7ebzq5b', 'comp-mlf067qn']];
  PAIRS.forEach(function (p) {
    var g = document.getElementById(p[1]); if (!g || g.querySelector('.rl-lm')) return;
    var q = document.createElement('p'); q.className = 'font_8 wixui-rich-text__text rl-lm';
    q.innerHTML = '<span style="text-decoration:underline;" class="wixui-rich-text__text"><a href="/pangkor-living-museum/" target="_self" class="wixui-rich-text__text">Pangkor Living Museum</a></span>';
    g.appendChild(q);
  });
  function line() {
    PAIRS.forEach(function (p) {
      var a = document.getElementById(p[0]), g = document.getElementById(p[1]); if (!a || !g) return;
      var ta = a.querySelector('a'), tg = g.querySelector('a'); if (!ta || !tg) return;
      var box = g.querySelector('p'); [].forEach.call(g.querySelectorAll('p'), function (x) { x.style.position = 'relative'; x.style.left = '0px'; });
      var dx = ta.getBoundingClientRect().left - tg.getBoundingClientRect().left;
      if (Math.abs(dx) > 0.5) [].forEach.call(g.querySelectorAll('p'), function (x) { x.style.left = dx + 'px'; });
    });
  }
  [200, 800, 1600, 3000, 5000].forEach(function (t) { setTimeout(line, t); });
  addEventListener('load', function () { setTimeout(line, 300); });
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(line, 700); });
})();
