/* 16 Dec (Doris): "Make all gallery just a full page, but when hover over the L only it span out the L band".
   The gallery fits one screen: each scale group is a slim band (label + a strip of its photos).
   Hovering a band's label opens that band to show all its photos; the others shrink to thin strips.
   Leaving the band closes it. Touch screens: tap the label to open / close.
   Turns off rl-grid.js (it checks the html.rl-bands class). */
(function () {
  var root = document.documentElement;
  root.classList.add('rl-bands');
  var GAP = 6, canHover = window.matchMedia('(hover: hover)').matches;

  var css = document.createElement('style');
  css.textContent = [
    'html.rl-bands .rlg{height:calc(100vh - 52px);display:flex;flex-direction:column;padding:0 0 6px!important;overflow:hidden}',
    'html.rl-bands .rlg-top{flex:none;margin:0!important;padding-top:16px!important;padding-bottom:12px!important;gap:28px!important}',
    'html.rl-bands .rlg-top h1{font-size:30px!important}',
    'html.rl-bands .rlg-nav{display:none!important}',
    'html.rl-bands .rlg,html.rl-bands .rlg *{pointer-events:auto}',   /* the Wix wrapper sets pointer-events:none */
    'html.rl-bands .rlg-g{flex:none;display:flex;align-items:stretch;padding:0!important;margin:0 0 ' + GAP + 'px!important;overflow:hidden;transition:height .4s ease}',
    'html.rl-bands .rlg-h{flex:none;width:200px;margin:0!important;padding:0 18px 0 24px!important;align-items:center!important;cursor:pointer;overflow:hidden;white-space:nowrap;border-top:1px solid #e6e6e6}',
    'html.rl-bands .rlg-h h2{font-size:22px!important;white-space:normal;line-height:1.1!important;min-width:0}',
    'html.rl-bands .rlg-g.open .rlg-h h2{text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1px}',
    'html.rl-bands .rlg-row{flex:1;min-width:0;display:flex!important;flex-wrap:wrap;align-content:flex-start;gap:' + GAP + 'px!important;overflow:hidden}',
    'html.rl-bands .rlg-g:not(.open) .rlg-row{flex-wrap:nowrap}',
    'html.rl-bands .rlg-row::after{display:none!important}',
    'html.rl-bands .rlg-row figure{flex:none!important;aspect-ratio:auto!important;transition:width .4s ease,height .4s ease}',
    'html.rl-bands .rlg-g:not(.open) figcaption,html.rl-bands .rlg-g:not(.open) .rlv-snd{display:none}',
    '@media (max-width:760px){',
    ' html.rl-bands .rlg-top{display:block!important}html.rl-bands .rlg-top p{display:none}',
    ' html.rl-bands .rlg-g{flex-direction:column}',
    ' html.rl-bands .rlg-h{width:auto;height:34px;padding:0 14px!important}',
    ' html.rl-bands .rlg-h h2{font-size:18px!important}',
    '}'
  ].join('\n');
  document.head.appendChild(css);

  var rlg, top, bands = [], open = null;
  function labH() { return innerWidth <= 760 ? 34 : 0; }
  function arOf(f) { if (!f.dataset.ar) f.dataset.ar = parseFloat(f.style.aspectRatio) || 1.5; return +f.dataset.ar; }
  function size(f, w, h) { f.style.width = Math.max(1, Math.round(w)) + 'px'; f.style.height = Math.max(1, Math.round(h)) + 'px'; }

  // open band: all photos in r rows of equal height, each row filling the width (slight crop)
  function fillAll(row, figs, W, H) {
    var ar = figs.map(arOf), S = ar.reduce(function (a, b) { return a + b; }, 0), best = null;
    for (var r = 1; r <= Math.min(8, figs.length); r++) {
      var hr = (H - GAP * (r - 1)) / r, rows = [], start = 0, worst = 0, n = figs.length, cum = [0];
      for (var i = 0; i < n; i++) cum.push(cum[i] + ar[i]);
      for (var j = 1; j < r; j++) {          // split where the running width is closest to j/r of the total
        var bestE = start + 1;
        for (var e = start + 1; e <= n - (r - j); e++) if (Math.abs(cum[e] - S * j / r) < Math.abs(cum[bestE] - S * j / r)) bestE = e;
        rows.push([start, bestE]); start = bestE;
      }
      rows.push([start, n]);
      rows.forEach(function (x) {
        var sa = 0; for (var k = x[0]; k < x[1]; k++) sa += ar[k];
        var sc = (W - GAP * (x[1] - x[0] - 1)) / (sa * hr); worst = Math.max(worst, Math.abs(Math.log(sc)));
      });
      if (!best || worst < best.w) best = { w: worst, rows: rows, hr: hr };
    }
    best.rows.forEach(function (x) {
      var sa = 0, k; for (k = x[0]; k < x[1]; k++) sa += ar[k];
      var avail = W - GAP * (x[1] - x[0] - 1), used = 0;
      for (k = x[0]; k < x[1]; k++) {
        var w = k === x[1] - 1 ? avail - used : Math.floor(ar[k] / sa * avail); used += w;
        size(figs[k], w, best.hr);
      }
    });
  }
  // closed band: one strip at its natural widths, clipped at the right edge
  function strip(figs, H) { figs.forEach(function (f) { size(f, arOf(f) * H, H); }); }

  function layout() {
    if (!rlg) return;
    var n = bands.length, avail = rlg.clientHeight - top.offsetHeight - 6 - GAP * n, mob = labH();
    var thin = Math.max(mob ? mob + 30 : 40, Math.min(60, avail * 0.07));
    bands.forEach(function (b) {
      var H = !open ? avail / n : (b === open ? avail - thin * (n - 1) : thin);
      b.style.height = Math.floor(H) + 'px';
      var row = b.querySelector('.rlg-row'), figs = b._figs, ph = H - mob;
      var W = mob ? row.clientWidth || innerWidth : rlg.clientWidth - 200;
      if (b === open) fillAll(row, figs, W, ph); else strip(figs, ph);
      b.classList.toggle('open', b === open);
    });
  }
  function set(b) { if (open === b) return; open = b; layout(); }

  function init() {
    rlg = document.querySelector('.rlg'); if (!rlg) return;
    top = rlg.querySelector('.rlg-top');
    bands = [].slice.call(rlg.querySelectorAll('.rlg-g'));
    bands.forEach(function (b) {
      b._figs = [].slice.call(b.querySelectorAll('.rlg-row figure'));
      var h = b.querySelector('.rlg-h');
      if (canHover) {
        h.addEventListener('mouseenter', function () { set(b); });
        b.addEventListener('mouseleave', function (e) {
          var to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.rlg-g');
          if (open === b && (!to || !to.classList.contains('rlg-g'))) set(null);
        });
      } else {
        h.addEventListener('click', function () { set(open === b ? null : b); });
      }
    });
    rlg.addEventListener('mouseleave', function () { if (canHover) set(null); });
    layout();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  addEventListener('load', layout);
  var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(layout, 150); });
})();
