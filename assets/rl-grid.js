/* 16 Dec (Doris): gallery groups end on a full row – no photo left alone in the last row.
   Rows are balanced (e.g. 3+2+2 instead of 3+3+1) and every row is stretched to the full width.
   A figure with data-span="2" (a film) is shown big: two rows tall, with two rows of photos
   beside it. A group with a single photo keeps its normal size.
   Phones (<=760px) keep one photo per row. */
(function () {
  var GAP = 8;
  function el(cls) { var d = document.createElement('div'); d.className = cls; return d; }
  function size(f, w, h) { f.style.flex = '0 0 ' + w + 'px'; f.style.width = w + 'px'; f.style.height = h + 'px'; f.style.aspectRatio = 'auto'; }
  function cost(h, T) { return (h < T ? 3 : 1) * Math.pow((h - T) / T, 2) + (h > T * 1.9 ? 50 * (h - T * 1.9) / T : 0); }
  function sum(a, i, j) { var s = 0; for (var x = i; x < j; x++) s += a[x]; return s; }
  function arOf(f) { return +f.dataset.ar; }
  // justified rows, at least 2 photos each
  function rowsFor(ar, W, T) {
    var n = ar.length, best = [0], from = [0];
    for (var j = 1; j <= n; j++) {
      best[j] = Infinity;
      for (var i = j - 2; i >= 0; i--) {
        var h = (W - GAP * (j - i - 1)) / sum(ar, i, j);
        if (h < T * 0.45) break;
        var c = cost(h, T);
        if (best[i] + c < best[j]) { best[j] = best[i] + c; from[j] = i; }
      }
    }
    if (!isFinite(best[n])) return null;
    var rows = [], e = n;
    while (e > 0) { var s = from[e]; rows.unshift([s, e, (W - GAP * (e - s - 1)) / sum(ar, s, e)]); e = s; }
    return rows;
  }
  function fillRow(box, figs, ar, s, e, W, h) {
    var avail = W - GAP * (e - s - 1), tot = sum(ar, s, e), used = 0;
    for (var x = s; x < e; x++) {
      var w = x === e - 1 ? avail - used : Math.floor(ar[x] * avail / tot); used += w;
      size(figs[x], w, Math.round(h)); box.appendChild(figs[x]);
      var m = figs[x].querySelector('img,video');   // a portrait cropped to fit: keep its lower part (people, doorways)
      if (m) m.style.objectPosition = (w / h > ar[x] * 1.15) ? '50% 72%' : '';
    }
  }
  // tall item (aspect arT) + two rows beside it made of exactly m items
  function blockFor(arT, ar, m, W, T) {
    var best = null;
    for (var k1 = 1; k1 < m; k1++) {
      var S1 = sum(ar, 0, k1), S2 = sum(ar, k1, m), A = 1 / S1 + 1 / S2;
      var c1 = GAP * (k1 - 1), c2 = GAP * (m - k1 - 1);
      var H = ((W - GAP) * A - c1 / S1 - c2 / S2 + GAP) / (1 + arT * A);
      var R = W - GAP - arT * H, h1 = (R - c1) / S1, h2 = (R - c2) / S2;
      if (R < W * 0.3 || h1 < T * 0.45 || h2 < T * 0.45) continue;
      var c = cost(h1, T) + cost(h2, T);
      if (!best || c < best.c) best = { c: c, m: m, k1: k1, H: H, R: R, h1: h1 };
    }
    return best;
  }
  function layout() {
    if (document.documentElement.classList.contains('rl-bands')) return;   // band view (rl-bands.js) lays out instead
    [].forEach.call(document.querySelectorAll('.rlg-row'), function (row) {
      if (!row._figs) row._figs = [].slice.call(row.querySelectorAll('figure'));
      var figs = row._figs;
      figs.forEach(function (f) {
        if (!f.dataset.ar) f.dataset.ar = parseFloat(f.style.aspectRatio) || 1.5;
        f.style.flex = ''; f.style.width = ''; f.style.height = ''; f.style.maxWidth = '';
      });
      while (row.firstChild) row.removeChild(row.firstChild);   // back to plain order, no wrappers
      figs.forEach(function (f) { row.appendChild(f); });
      row.classList.remove('rlg-fit');
      if (innerWidth <= 760 || figs.length < 2) {
        figs.forEach(function (f) { var a = arOf(f); f.style.flex = a + ' 1 ' + Math.round(a * 250) + 'px'; f.style.aspectRatio = a; });
        return;
      }
      var W = row.clientWidth, T = Math.max(220, Math.min(340, W * 0.22));
      var si = -1; figs.forEach(function (f, i) { if (si < 0 && f.dataset.span === '2') si = i; });
      var blk = null, pre = [], mid = [], post = [];
      if (si >= 0) {
        var others = figs.filter(function (_, i) { return i !== si; }), oar = others.map(arOf);
        var nb = si === 1 ? 0 : si;                 // photos before the film stay before it (0 or 2+)
        var left = oar.length - nb;
        for (var m = 2; m <= Math.min(8, left); m++) {
          if (left - m === 1) continue;              // never leave one photo alone after the block
          var b = blockFor(+figs[si].dataset.ar, oar.slice(nb, nb + m), m, W, T);
          if (b) { b.c -= 0.05 * m; if (!blk || b.c < blk.c) blk = b; }
        }
        if (blk) { pre = others.slice(0, nb); mid = others.slice(nb, nb + blk.m); post = others.slice(nb + blk.m); }
      }
      while (row.firstChild) row.removeChild(row.firstChild);
      row.classList.add('rlg-fit');
      function addRows(list) {
        if (!list.length) return;
        var a = list.map(arOf), r = rowsFor(a, W, T);
        if (!r) { list.forEach(function (f) { row.appendChild(f); }); return; }
        r.forEach(function (x) { fillRow(row, list, a, x[0], x[1], W, Math.min(x[2], T * 1.8)); });   // very tall rows: cap height, photos crop to fill
      }
      if (!blk) { addRows(figs); return; }
      addRows(pre);
      var t = figs[si], box = el('rlg-blk'), col = el('rlg-col'), r1 = el('rlg-sub'), r2 = el('rlg-sub');
      var H = Math.round(blk.H), wT = W - GAP - Math.round(blk.R), Rw = W - GAP - wT, h1 = Math.round(blk.h1);
      size(t, wT, H);
      var ma = mid.map(arOf);
      fillRow(r1, mid, ma, 0, blk.k1, Rw, h1);
      fillRow(r2, mid, ma, blk.k1, blk.m, Rw, H - h1 - GAP);
      col.appendChild(r1); col.appendChild(r2);
      box.appendChild(t); box.appendChild(col); row.appendChild(box);
      addRows(post);
    });
  }
  var st = document.createElement('style');
  st.textContent = '.rlg-row.rlg-fit::after{display:none}' +
    '.rlg-blk{display:flex;gap:' + GAP + 'px;width:100%}.rlg-col{display:flex;flex-direction:column;gap:' + GAP + 'px}' +
    '.rlg-sub{display:flex;gap:' + GAP + 'px}.rlg-sub>figure,.rlg-blk>figure{margin:0}';
  document.head.appendChild(st);
  layout();
  addEventListener('load', layout);
  var tm; addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(layout, 150); });
})();
