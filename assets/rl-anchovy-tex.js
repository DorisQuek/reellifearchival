/* Reel-life Archival local copy, 16 Dec 2026.
   M - Anchovy Process: paints the sea and ground textures of the Boat M drawing
   into the white background around the Anchovy factory drawing (the buildings stay white).
   The drawing files are not changed; this happens in the browser each time the page opens. */
(function () {
  var DRAW = ['ce752d_97ae7ba3a162', 'ce752d_8ff2db6468da', 'ce752d_00ddc23df0d4'];
  var SRC = '/media/42996e_c6adb8d4a777-a01bb03a.jpg';          // Boat M drawing (same drawing scale)
  var SEA = [940, 0, 498, 720], GROUND = [125, 625, 170, 70];    // clean patches in it: x, y, w, h
  // shoreline in the Anchovy drawing (1224 x 656): land to the left, sea to the right
  var SHORE = [[760, 0], [548, 292], [465, 375], [385, 460], [250, 656]];
  var cache = {};

  function load(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  function pixels(img, r) { var c = document.createElement('canvas'); c.width = r[2]; c.height = r[3]; var g = c.getContext('2d'); g.drawImage(img, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return g.getImageData(0, 0, r[2], r[3]); }
  function mirror(v, n) { var p = v % (2 * n); if (p < 0) p += 2 * n; return p < n ? p : 2 * n - 1 - p; }
  // signed distance to the shoreline: + on the sea side
  function side(x, y) {
    var best = 1e9, sgn = 1;
    for (var i = 0; i < SHORE.length - 1; i++) {
      var a = SHORE[i], b = SHORE[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
      var t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
      var px = a[0] + t * dx - x, py = a[1] + t * dy - y, d = Math.sqrt(px * px + py * py);
      if (d < best) { best = d; sgn = (dx * (y - a[1]) - dy * (x - a[0])) < 0 ? 1 : -1; }
    }
    return sgn * best;
  }

  // ground: grey flecks like the Boat drawing's ground, drawn fresh so nothing repeats
  function speckle(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
    g.fillStyle = '#f6f6f6'; g.fillRect(0, 0, w, h);
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var n = Math.round(w * h / 55);
    for (var j = 0; j < n; j++) {
      var a = 0.08 + rnd() * 0.32, v = 60 + Math.round(rnd() * 60);
      g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + a.toFixed(2) + ')';
      g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 0.6 + rnd() * 1.8, 0.4 + rnd() * 1.0, -0.45 + rnd() * 0.3, 0, 6.3); g.fill();
    }
    return g.getImageData(0, 0, w, h);
  }

  function paint(img, boat) {
    var w = img.naturalWidth, h = img.naturalHeight;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.drawImage(img, 0, 0);
    var im = g.getImageData(0, 0, w, h), d = im.data;
    // background = white area reachable from the edges (inside the buildings is not reachable)
    var bg = new Uint8Array(w * h), st = [], i;
    function white(k) { return d[k * 4] + d[k * 4 + 1] + d[k * 4 + 2] > 726; }
    for (var x = 0; x < w; x++) { st.push(x, (h - 1) * w + x); }
    for (var y = 0; y < h; y++) { st.push(y * w, y * w + w - 1); }
    while (st.length) {
      i = st.pop(); if (bg[i] || !white(i)) continue; bg[i] = 1;
      var px = i % w, py = (i / w) | 0;
      if (px > 0) st.push(i - 1); if (px < w - 1) st.push(i + 1); if (py > 0) st.push(i - w); if (py < h - 1) st.push(i + w);
    }
    // let the texture reach the anti-aliased edge of the lines too
    var bg2 = bg.slice();
    for (i = 0; i < w * h; i++) if (!bg[i] && d[i * 4] > 200) { var q = i % w; if ((q > 0 && bg[i - 1]) || (q < w - 1 && bg[i + 1]) || (i >= w && bg[i - w]) || (i < w * h - w && bg[i + w])) bg2[i] = 1; }
    var sea = pixels(boat, SEA), gr = speckle(w, h);
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
      i = yy * w + xx; if (!bg2[i]) continue;
      var s = side(xx, yy), k = Math.max(0, Math.min(1, (s + 18) / 36)); k = k * k * (3 - 2 * k);
      var su = Math.min(SEA[2] - 1, Math.max(0, Math.round((xx - 230) / 2))), sv = Math.min(SEA[3] - 1, Math.round(yy / 2)), si = (sv * SEA[2] + su) * 4,   // one stretched sheet of sea, no repeats
          gi = i * 4;
      var haze = Math.exp(-Math.abs(s) / 45) * 0.75;     // the soft white band along the shore, as in the Boat drawing
//      var e = Math.min(xx, yy, w - 1 - xx, h - 1 - yy) / 90; if (e < 1) haze = Math.max(haze, 1 - e * e * (3 - 2 * e));   // fade out at the picture's edges
      for (var ch = 0; ch < 3; ch++) {
        var t = k * sea.data[si + ch] + (1 - k) * gr.data[gi + ch];
        t = t + (255 - t) * haze;
        d[i * 4 + ch] = Math.round(d[i * 4 + ch] * t / 255);
      }
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL('image/jpeg', 0.9);
  }

  function run() {
    var imgs = [].filter.call(document.querySelectorAll('img'), function (m) { return DRAW.some(function (k) { return (m.currentSrc || m.src).indexOf(k) >= 0; }); });
    if (!imgs.length) return;
    load(SRC).then(function (boat) {
      imgs.forEach(function (m) {
        var key = (m.currentSrc || m.src).split('/').pop();
        (m.complete && m.naturalWidth ? Promise.resolve(m) : load(m.currentSrc || m.src)).then(function (src) {
          if (!cache[key]) cache[key] = paint(src, boat);
          m.removeAttribute('srcset'); m.src = cache[key]; m.dataset.rlTex = 1;
        });
      });
    });
  }
  if (document.readyState === 'complete') run(); else addEventListener('load', run);
})();
