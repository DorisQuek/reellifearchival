/* Reel-life Archival local copy, 15 Dec 2026.
   Every part of the page is one full screen, scrolling stops at each screen,
   and the last part shares its screen with the footer.
   Content never sits under the fixed header (R.Archival / Teaching & Learning…):
   each screen keeps a clear band below the header plus some air before the content.
   Computers and tablets (751 px and wider; Wix shows its phone layout below); add ?notight to the address to see the page without it. */
(function () {
  var AIR = 32;      // space between the header and the content, and above the bottom of the screen
  var st = document.createElement('style');
  st.textContent = '@media (min-width:751px){html{scroll-snap-type:y mandatory}main section{scroll-snap-align:start}footer{scroll-snap-align:end}main section [id^="comp-"]{transition-property:opacity,visibility,color,background-color,border-color,filter!important}html body header{position:sticky!important;top:0!important;z-index:60!important;background:#fff;box-shadow:0 16px 0 #fff}}';   // the top bar stays on every screen (16 Dec 2026); each screen fits below it   // fitting moves and enlarges things: no sliding or growing on the way
  document.head.appendChild(st);

  function kids(sec) { return [].filter.call(sec.querySelectorAll('[id^="comp-"]'), function (e) { return e.parentElement.closest('[id^="comp-"]') === sec; }); }
  function isTxt(e) { return !e.querySelector('img,video,svg') && (e.innerText || '').trim().length > 2; }
  function hasMedia(e) { return !!e.querySelector('img,video'); }
  // things that only show on hover (menu pictures) don't count; things waiting to fade in do
  var ENTER = {};
  ((window.__RL && window.__RL.enter) || []).forEach(function (r) { ENTER[r[1] || r[0]] = 1; });
  function unseen(x, sec) {
    for (var n = x; n && n !== sec.parentElement; n = n.parentElement) {
      var c = getComputedStyle(n);
      if (c.visibility === 'hidden' || c.display === 'none') return true;
      if (c.opacity === '0' && !ENTER[n.id] && !n.getAnimations().length) return true;
    }
    return false;
  }
  // top and bottom of what can be seen in a part (pictures and words), ignoring full-size backgrounds
  function ext(sec, ks) {
    var sr = sec.getBoundingClientRect(), lo = 1e9, hi = -1e9;
    ks.forEach(function (e) {
      var r = e.getBoundingClientRect(); if (r.height < 4 || r.width <= 3 || (r.height >= sr.height - 2 && r.width >= sr.width - 2)) return;   // thin dotted rules may run past the screen
      [e].concat([].slice.call(e.querySelectorAll('img,video,p,h1,h2,h3,h4,li'))).forEach(function (x) { var q = x.getBoundingClientRect(); if (q.height < 4 || unseen(x, sec)) return; lo = Math.min(lo, q.top); hi = Math.max(hi, q.bottom); });
    });
    return [lo - sr.top, hi - sr.top];
  }
  // where the header's words end (the pinned layer is shorter than its own text)
  function headerBottom() {
    var b = 0;
    [].forEach.call(document.querySelectorAll('[id$="-pinned-layer"], header'), function (L) {
      var c = getComputedStyle(L); if (c.position !== 'fixed' && c.position !== 'sticky') return;   // a header that scrolls away covers nothing
      [].forEach.call(L.querySelectorAll('p,h1,h2,h3,span,a,img'), function (x) { var r = x.getBoundingClientRect(), cs = getComputedStyle(x); if (cs.visibility === 'hidden' || cs.opacity === '0' || !(x.innerText || x.alt || '').trim()) return; if (r.height > 2 && r.top >= -2 && r.top < 80) b = Math.max(b, r.bottom); });
    });
    return Math.ceil(b);
  }
  // left and right edge (0–1) of a film's picture inside its black side bands
  function band(v) {
    if (!v) return [0, 1];
    if (v.dataset.cx) return v.dataset.cx.split(',').map(Number);
    if (v.readyState < 2 || !v.videoWidth) return [0, 1];
    try {
      var c = document.createElement('canvas'), w = c.width = 192, h = c.height = 108, g = c.getContext('2d'); g.drawImage(v, 0, 0, w, h);
      var d = g.getImageData(0, 0, w, h).data, x0 = w, x1 = -1;
      for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x++) { var i = (y * w + x) * 4; if (d[i] + d[i + 1] + d[i + 2] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; } }
      var r = x1 > x0 ? [x0 / w, (x1 + 1) / w] : [0, 1]; v.dataset.cx = r.join(','); return r;
    } catch (err) { return [0, 1]; }
  }
  var KEYS = ['height', 'min-height', 'max-height'];
  function setH(sec, v) { sec.style.setProperty('height', v + 'px', 'important'); sec.style.setProperty('min-height', v + 'px', 'important'); sec.style.setProperty('max-height', 'none', 'important'); sec.dataset.ft = v; }
  function tr(e) { var t = (e.style.translate || '0 0').split(' '); return [parseFloat(t[0]) || 0, parseFloat(t[1]) || 0]; }
  function move(e, dx, dy) { var c = tr(e); e.style.translate = Math.round(c[0] + dx) + 'px ' + Math.round(c[1] + dy) + 'px'; }
  function shift(list, d) { list.forEach(function (e) { move(e, 0, d); }); }

  function fit() {
    var ss = [].slice.call(document.querySelectorAll('main section'));
    // undo the last pass (only where nothing else has changed the part since)
    ss.forEach(function (sec) {
      [].forEach.call(sec.querySelectorAll('.rl-stop,.rl-path'), function (m) { m.remove(); });
      [].forEach.call(sec.querySelectorAll('.rlb[data-rb]'), function (b) { ['top', 'left', 'width', 'grid-template-columns', 'gap', 'align-items'].forEach(function (k) { b.style.removeProperty(k); }); delete b.dataset.rb; });
      if (sec.dataset.fo) { sec.style.removeProperty('overflow'); delete sec.dataset.fo; }
      kids(sec).forEach(function (e) { e.style.translate = ''; if (e.dataset.sc) { e.style.removeProperty('scale'); e.style.removeProperty('transform-origin'); delete e.dataset.sc; } if (e.dataset.fz) { e.style.removeProperty('height'); e.style.removeProperty('margin-top'); e.style.removeProperty('margin-bottom'); delete e.dataset.fz; }
        if (e.dataset.mh) { e.style.removeProperty('max-height'); e.style.removeProperty('overflow-y'); if (e.dataset.mw !== undefined) { e.style.removeProperty('max-width'); if (e.dataset.mw) e.style.setProperty('width', e.dataset.mw); else e.style.removeProperty('width'); delete e.dataset.mw; } delete e.dataset.mh; }
        delete e.dataset.xl; if (e.dataset.fs) { e.style.removeProperty('width'); e.style.removeProperty('height'); [].forEach.call(e.querySelectorAll('[data-fs2]'), function (x) { ['width', 'height', 'object-fit'].forEach(function (k) { x.style.removeProperty(k); }); delete x.dataset.fs2; }); delete e.dataset.fs; } });
      if (sec.dataset.fh !== undefined) {
        if (sec.style.getPropertyValue('height') === sec.dataset.ft + 'px') { KEYS.forEach(function (k) { sec.style.removeProperty(k); }); if (sec.dataset.fh) sec.style.cssText += ';' + sec.dataset.fh; }
        delete sec.dataset.fh; delete sec.dataset.ft;
      }
    });
    if (innerWidth < 751 || /notight/.test(location.search)) return;
    ss = ss.filter(function (s) { return s.offsetHeight > 0; }).sort(function (a, b) { return a.offsetTop - b.offsetTop; });
    var V = innerHeight, SAFE = headerBottom() + Math.max(AIR, Math.round(V * 0.08)), ft = document.querySelector('footer'), tail = ft ? ft.offsetHeight : 0, n = ss.length - 1;
    if (n > 0 && ss[n].offsetHeight < 300) { tail += ss[n].offsetHeight; n--; }
    ss.forEach(function (sec, i) {
      if (i > n) return;
      var last = i === n, small = false;
      var T = V - (last ? tail : 0), h = sec.offsetHeight, w0 = sec.offsetWidth;
      if (window.rlSteps && window.rlSteps.ids.indexOf(sec.id) >= 0) { window.rlSteps(sec, { V: V, SAFE: SAFE, AIR: AIR, w0: w0, kids: kids(sec), setH: setH, move: move, isTxt: isTxt, hasMedia: hasMedia, unseen: unseen }); return; }   // the Hands pages: one or two whole steps per screen (rl-steps.js)
      var ks0 = kids(sec), hs = ks0.map(function (e) { return e.offsetHeight; });
      var lab = ks0.some(function (e) { return isTxt(e) && !hasMedia(e); });
      // a film across the whole part (or a few pixels short of it) is its background: it fills the whole screen
      var bgs = ks0.filter(function (e) { return e.querySelector('video') && e.offsetWidth >= w0 - 2 && e.offsetWidth <= w0 + 2 && e.offsetHeight >= h * 0.95 - 2; });   // (a film; drawings with labels keep their size)
      var full = bgs.length > 0 || ks0.some(function (e) { return hasMedia(e) && e.offsetHeight >= h - 2 && e.offsetWidth >= w0 - 2; });
      sec.dataset.fh = KEYS.map(function (k) { var v = sec.style.getPropertyValue(k); return v ? k + ':' + v + (sec.style.getPropertyPriority(k) ? ' !important' : '') : ''; }).filter(Boolean).join(';');
      var grow = !small && h < T - 1;
      if (grow) {
        var gr = sec.getBoundingClientRect(), gt0 = ks0.map(function (e) { return e.getBoundingClientRect().top - gr.top; });
        setH(sec, T);
        // pictures with words laid over them keep their size, so the words stay in place
        if (lab) ks0.forEach(function (e, j) { if (hasMedia(e) && bgs.indexOf(e) < 0 && Math.abs(e.offsetHeight - hs[j]) > 2) { e.style.setProperty('height', hs[j] + 'px', 'important'); e.dataset.fz = 1; } });
        // things centred or set at the bottom of the part would drift apart as it grows: keep the layout as it was
        // (not around a big drawing: those parts were already right)
        var lv = ks0.filter(function (e) { var m = e.querySelector('img,video'); return m && !unseen(m, sec) && e.offsetWidth > 2; }).sort(function (a, b) { return b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight; })[0];
        var isLab = lv && lv.offsetWidth >= w0 * 0.4;   // only rows of small pictures (portrait cards) are kept as they were
        var gr2 = sec.getBoundingClientRect();
        if (!isLab) ks0.forEach(function (e, j) { var a = getComputedStyle(e).alignSelf; if (e.offsetHeight >= T - 2 || !/center|end/.test(a)) return; var dt = e.getBoundingClientRect().top - gr2.top - gt0[j]; if (Math.abs(dt) > 1) move(e, 0, -dt); });
      }
      // an interview: a wide film with a portrait and the transcript under it. All of it on one screen:
      // the film on top, the portrait made smaller (the same share of the screen on every page) with the
      // transcript beside it; a long transcript scrolls inside its own box
      var films = ks0.filter(function (e) { var v = e.querySelector('video'); return v && !unseen(e, sec) && e.offsetWidth >= w0 * 0.55 && e.offsetHeight < h - 2; });
      if (!grow && films.length === 1 && h > T) {
        var f = films[0], srf = sec.getBoundingClientRect(), fr = f.getBoundingClientRect();
        var rel = function (e) { var r = e.getBoundingClientRect(); return { l: r.left - srf.left, t: r.top - srf.top, r: r.right - srf.left, b: r.bottom - srf.top, w: r.width, h: r.height }; };
        var rest = ks0.filter(function (e) { return e !== f && e.offsetWidth > 3 && e.offsetHeight > 3 && !(e.offsetHeight >= h - 2 && e.offsetWidth >= w0 - 2); });
        var pics = rest.filter(hasMedia);
        if (pics.length && rest.every(function (e) { return e.getBoundingClientRect().top >= fr.bottom - 12; })) {
          var pr = pics.map(rel), pb = { l: Math.min.apply(null, pr.map(function (q) { return q.l; })), t: Math.min.apply(null, pr.map(function (q) { return q.t; })), r: Math.max.apply(null, pr.map(function (q) { return q.r; })), b: Math.max.apply(null, pr.map(function (q) { return q.b; })) };
          pb.w = pb.r - pb.l; pb.h = pb.b - pb.t;
          var card = rest.filter(function (e) { if (hasMedia(e)) return true; var q = rel(e); return q.l >= pb.l - 6 && q.l < pb.r - 20 && q.t >= pb.t - 6 && q.t < pb.b; });
          var side = rest.filter(function (e) { return card.indexOf(e) < 0; });
          var sr3 = side.map(rel), sb = { l: Math.min.apply(null, sr3.map(function (q) { return q.l; })), t: Math.min.apply(null, sr3.map(function (q) { return q.t; })), r: Math.max.apply(null, sr3.map(function (q) { return q.r; })) };
          var room = T - SAFE - AIR, gap = Math.max(16, Math.round(V * 0.03)), lowB = Math.round(room * 0.4), kc = lowB / pb.h;   // film and portrait row: the same shares of the screen on every page
          var fv = f.querySelector('video'); if (!fv.videoWidth && !fv.dataset.rw) { fv.dataset.rw = 1; fv.addEventListener('loadeddata', function () { setTimeout(fit, 50); }, { once: true }); }
          // the name and role keep their size: the lower row is as tall as the small portrait, or the words under it if they reach further
          var ctx = card.filter(function (e) { return !hasMedia(e); }), cth = 0, ct0 = 1e9; ctx.forEach(function (e) { var q = rel(e); cth += q.h + 2; ct0 = Math.min(ct0, q.t - pb.t); });
          if (ctx.length && ct0 * kc + cth > lowB) kc = Math.max(0.2, (lowB - cth) / ct0);   // the portrait gives way so its name still fits
          var fw = fv.videoWidth || 16, fh = fv.videoHeight || 9, Hf = room - lowB - gap, Wf = Math.round(Hf * fw / fh);
          if (Wf > w0 - 2 * AIR) { Wf = w0 - 2 * AIR; Hf = Math.round(Wf * fh / fw); }
          var cr = card.map(rel);
          // where each person's words go: under their photo, each column clear of the one before
          var tcw = function (e) { var w = 0; [].forEach.call(e.querySelectorAll('*'), function (x) { [].forEach.call(x.childNodes, function (n) { if (n.nodeType === 3 && n.textContent.trim()) { var rg = document.createRange(); rg.selectNodeContents(n); [].forEach.call(rg.getClientRects(), function (q) { w = Math.max(w, q.right - e.getBoundingClientRect().left); }); } }); }); return Math.ceil(w); };
          var cols = []; card.forEach(function (e, j) { if (hasMedia(e)) return; var q = cr[j], c = cols.filter(function (c) { return Math.abs(c.l - q.l) < 40; })[0]; if (!c) cols.push(c = { l: q.l, w: 0, es: [] }); c.w = Math.max(c.w, tcw(e)); c.es.push(e); });
          cols.sort(function (a, b) { return a.l - b.l; }); var cx0 = -1e9;
          cols.forEach(function (c) { c.x = Math.max((c.l - pb.l) * kc, cx0); cx0 = c.x + c.w + 16; });
          var cardW = Math.max(pb.w * kc, cols.length ? cx0 - 16 : 0);
          var tw = cardW + 40 + (side.length ? sb.r - sb.l : 0), LX = Math.round((w0 - tw) / 2), LY = SAFE + Hf + gap;
          // the film
          f.style.setProperty('width', Wf + 'px', 'important'); f.style.setProperty('height', Hf + 'px', 'important'); f.dataset.fs = 1;
          [].forEach.call(f.querySelectorAll('*'), function (x) { if (x.tagName === 'IMG' || x.tagName === 'VIDEO' || x.querySelector('img,video')) { x.style.setProperty('width', '100%', 'important'); x.style.setProperty('height', '100%', 'important'); if (x.tagName === 'IMG' || x.tagName === 'VIDEO') x.style.setProperty('object-fit', 'cover', 'important'); x.dataset.fs2 = 1; } });
          var q0 = rel(f); move(f, (w0 - Wf) / 2 - q0.l, SAFE - q0.t);
          // the portrait, smaller, with its name
          // (the photo and frame shrink; the name and role keep their size, so they stay readable, one under the other)
          var below = {};   // one column of words under each person
          card.map(function (e, j) { return [e, cr[j]]; }).sort(function (x, y) { return x[1].t - y[1].t; }).forEach(function (p) {
            var e = p[0], q = p[1], nx = LX + (q.l - pb.l) * kc, ny = LY + (q.t - pb.t) * kc;
            cols.forEach(function (c) { if (c.es.indexOf(e) >= 0) nx = LX + c.x; });
            if (hasMedia(e)) { e.style.transformOrigin = '0 0'; e.style.scale = String(kc); e.dataset.sc = 1; }
            else { var col = Object.keys(below).filter(function (c) { return Math.abs(c - q.l) < 40; })[0]; if (col === undefined) col = q.l; ny = Math.max(ny, (below[col] || 0) + 2); below[col] = ny + q.h; }
            move(e, nx - q.l, ny - q.t);
          });
          // the transcript beside it
          var SX = LX + cardW + 40 - sb.l, SY = LY - sb.t;
          side.forEach(function (e) { move(e, SX, SY); });
          side.forEach(function (e) { var q = rel(e); if (q.b > LY + lowB + 1 && e.offsetHeight > 60) { e.style.setProperty('max-height', Math.max(60, Math.round(LY + lowB - q.t)) + 'px', 'important'); e.style.setProperty('overflow-y', 'auto', 'important'); e.dataset.mh = 1; } });
          // a film added to this part on the local copy (e.g. Drawing His Old Boats) gets the next screen:
          // the film as tall as the screen allows, its words beside it
          var extra = [].filter.call(sec.querySelectorAll('.rlb'), function (b) { return b.parentElement === sec; });
          extra.forEach(function (b, i) {
            var bv = b.querySelector('video'); if (!bv) return;
            // the film's shape: from the film, or before it loads from its poster picture
            if (!b.dataset.ar) {
              if (bv.videoWidth) b.dataset.ar = bv.videoHeight / bv.videoWidth;
              else if (bv.poster) { var pim = b._pim || (b._pim = new Image()); if (!pim.src) { pim.onload = function () { setTimeout(fit, 30); }; pim.src = bv.poster; } if (pim.naturalWidth) b.dataset.ar = pim.naturalHeight / pim.naturalWidth; }
            }
            var ar = +b.dataset.ar || 16 / 9, tw = Math.round(Math.min(360, w0 * 0.3)), gx = 48, vh = V - SAFE - AIR, vw = Math.round(vh / ar);
            if (vw > w0 - 4 * AIR - tw - gx) { vw = w0 - 4 * AIR - tw - gx; vh = Math.round(vw * ar); }
            var bw = vw + gx + tw, y0 = (i + 1) * V;
            b.style.setProperty('grid-template-columns', vw + 'px ' + tw + 'px', 'important'); b.style.setProperty('gap', gx + 'px', 'important'); b.style.setProperty('align-items', 'center', 'important');
            b.style.setProperty('width', bw + 'px', 'important'); b.style.setProperty('left', Math.round((w0 - bw) / 2) + 'px', 'important');
            b.style.setProperty('top', Math.round(y0 + SAFE + Math.max(0, (V - SAFE - AIR - b.offsetHeight) / 2)) + 'px', 'important'); b.dataset.rb = 1;
            var mk = document.createElement('div'); mk.className = 'rl-stop'; mk.style.cssText = 'position:absolute;left:0;width:1px;height:1px;pointer-events:none;scroll-snap-align:start;top:' + y0 + 'px'; sec.appendChild(mk);
          });
          setH(sec, T + extra.length * V); sec.style.setProperty('overflow', 'clip'); sec.dataset.fo = 1;
          if (extra.length && getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
          return;
        }
      }
      // a labelled diagram (one big picture with names and notes on it): the picture fills the screen,
      // the names and notes move with it, and none of them sit under the header
      var vis = ks0.filter(function (e) { var m = e.querySelector('img,video'); return m && !unseen(m, sec) && e.offsetWidth > 2; });
      var main = vis.slice().sort(function (a, b) { return b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight; })[0];
      var notes = ks0.filter(function (e) { return isTxt(e) && !hasMedia(e); });
      if (main && notes.length >= 3 && main.offsetWidth >= w0 * 0.6 && h <= V * 1.4) {
        var sr1 = sec.getBoundingClientRect(), mr = main.getBoundingClientRect();
        var same = ks0.filter(function (e) { if (!hasMedia(e)) return false; var r = e.getBoundingClientRect(); return Math.abs(r.left - mr.left) < 4 && Math.abs(r.top - mr.top) < 4 && Math.abs(r.width - mr.width) < 4; });
        var others = ks0.filter(function (e) { return same.indexOf(e) < 0; });
        var mw = mr.width, mh = mr.height, kk = Math.max(w0 / mw, T / mh), mx = mr.left - sr1.left, my = mr.top - sr1.top;
        var lt = 1e9, lb = -1e9; notes.forEach(function (e) { var r = e.getBoundingClientRect(); lt = Math.min(lt, r.top - sr1.top - my); lb = Math.max(lb, r.bottom - sr1.top - my); });
        var x0 = (w0 - mw * kk) / 2, y0 = Math.max(SAFE - lt * kk, T - mh * kk, Math.min(0, (T - mh * kk) / 2));
        if (y0 + lb * kk > T - AIR) y0 = Math.max(SAFE - lt * kk, T - AIR - lb * kk);
        var olds = others.map(function (e) { var r = e.getBoundingClientRect(); return [r.left - sr1.left, r.top - sr1.top, r.height]; });
        setH(sec, T); sec.style.setProperty('overflow', 'clip'); sec.dataset.fo = 1;
        // enlarge with a scale (it does not disturb the page's layout grid), then move into place
        var sr2 = sec.getBoundingClientRect();
        same.forEach(function (e) {
          var r = e.getBoundingClientRect();
          e.style.transformOrigin = '0 0'; e.style.scale = String(kk); e.dataset.sc = 1;
          move(e, sr2.left + x0 - r.left, sr2.top + y0 - r.top);
        });
        others.forEach(function (e, j) {
          var o = olds[j], r = e.getBoundingClientRect();
          if (e.offsetWidth <= 3 && o[2] > 10) { e.style.transformOrigin = '0 0'; e.style.scale = '1 ' + kk; e.dataset.sc = 1; }   // pointer lines grow with the picture
          var nx = x0 + (o[0] - mx) * kk, ny = y0 + (o[1] - my) * kk;
          move(e, sr2.left + nx - r.left, sr2.top + ny - r.top);
        });
        return;
      }
      // tall drawings stacked in one part: each gets its own screen, its building at the bottom
      // and its words in the sky, the same distance below the header as everywhere else
      var big = ks0.filter(function (e) { return hasMedia(e) && e.offsetHeight > V * 0.9 && !(e.offsetHeight >= h - 2 && e.offsetWidth >= w0 - 2); });
      var wide = big.length && big.every(function (e) { return e.offsetWidth >= w0 * 0.9; });
      var words = ks0.filter(function (e) { return isTxt(e) && !hasMedia(e) && (e.innerText || '').trim().length > 150; });
      var pics = ks0.filter(function (e) { return hasMedia(e) && e.offsetWidth > 2; });
      if (XL && !grow && words.length && pics.length && pics.every(function (e) { return e.offsetHeight > V * 0.9; }) && (h > V * 1.3 || pics.some(function (e) { return e.offsetHeight > V * 1.3; }))) {
        var big = pics;
        // 16 Dec (Doris): words on the left half, the pictures stacked on the right half, one screen each (Look Port Weld on Charcoal XL)
        var half = Math.round(w0 / 2), srs = sec.getBoundingClientRect();
        big.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
        words.forEach(function (e) { e.style.setProperty('width', half + 'px', 'important'); e.style.setProperty('height', 'auto', 'important'); e.dataset.fs = 1; });
        big.forEach(function (e) {
          e.style.setProperty('width', (w0 - half) + 'px', 'important'); e.style.setProperty('height', V + 'px', 'important'); e.dataset.fs = 1;
          [].forEach.call(e.querySelectorAll('*'), function (x) { if (x.tagName === 'IMG' || x.tagName === 'VIDEO' || x.querySelector('img,video')) { x.style.setProperty('width', '100%', 'important'); x.style.setProperty('height', '100%', 'important'); if (x.tagName === 'IMG' || x.tagName === 'VIDEO') x.style.setProperty('object-fit', 'cover', 'important'); x.dataset.fs2 = 1; } });
        });
        setH(sec, big.length * V);   // first: the grid rows follow the part's height
        srs = sec.getBoundingClientRect();
        var pos = big.map(function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top]; });
        big.forEach(function (e, k) { move(e, srs.left + half - pos[k][0], k * V - (pos[k][1] - srs.top)); });
        var wt = 1e9, wb = -1e9; words.forEach(function (e) { var r = e.getBoundingClientRect(); wt = Math.min(wt, r.top - srs.top); wb = Math.max(wb, r.bottom - srs.top); });
        var room2 = V - SAFE - AIR, dy = Math.round(SAFE + Math.max(0, (room2 - (wb - wt)) / 2) - wt);
        words.forEach(function (e) { var r = e.getBoundingClientRect(); move(e, srs.left - r.left, dy); });
        sec.style.setProperty('overflow', 'clip'); sec.dataset.fo = 1;
        if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
        for (var k3 = 1; k3 < big.length; k3++) { var m3 = document.createElement('div'); m3.className = 'rl-stop'; m3.style.cssText = 'position:absolute;left:0;width:1px;height:1px;pointer-events:none;scroll-snap-align:start;top:' + (k3 * V) + 'px'; sec.appendChild(m3); }
        return;
      }
      if (!grow && (h > V * 1.3 || wide) && big.length && ks0.every(function (e) { return !hasMedia(e) || big.indexOf(e) >= 0; })) {
        // each drawing fills one whole screen; its words sit on top, in the sky
        var sr0 = sec.getBoundingClientRect(), top0 = function (e) { return e.getBoundingClientRect().top - sr0.top; };
        big.sort(function (a, b) { return top0(a) - top0(b); });
        var T0 = big.map(top0);
        var groups = big.map(function () { return []; });
        ks0.filter(function (e) { return isTxt(e) && !hasMedia(e); }).forEach(function (e) {
          var t = top0(e), k = 0; T0.forEach(function (b, j) { if (b <= t + 1) k = j; }); groups[k].push(e);
        });
        var gt = groups.map(function (g) { return g.length ? Math.min.apply(null, g.map(top0)) : 0; });
        big.forEach(function (e, k) {
          // films with black bands at the sides: size them so only the drawing shows
          var v = e.querySelector('video'); if (v && !v.dataset.cx && !v.dataset.rw) { v.dataset.rw = 1; v.addEventListener('loadeddata', function () { setTimeout(fit, 50); }, { once: true }); } var cx = band(v), pi = e.querySelector('img'), vw = v ? v.videoWidth || 16 : pi && pi.naturalWidth || 16, vh = v ? v.videoHeight || 9 : pi && pi.naturalHeight || 9;
          var Wv = w0 / (cx[1] - cx[0]), Hv = Wv * vh / vw;
          if (Hv < V) { Hv = V; Wv = Hv * vw / vh; }
          Wv = Math.ceil(Wv); Hv = Math.ceil(Hv);
          e.style.setProperty('width', Wv + 'px', 'important'); e.style.setProperty('height', Hv + 'px', 'important'); e.dataset.fs = 1;
          [].forEach.call(e.querySelectorAll('*'), function (x) { if (x.tagName === 'IMG' || x.tagName === 'VIDEO' || x.querySelector('img,video')) { x.style.setProperty('width', '100%', 'important'); x.style.setProperty('height', '100%', 'important'); if (x.tagName === 'IMG') x.style.setProperty('object-fit', 'cover', 'important'); x.dataset.fs2 = 1; } });
          var r = e.getBoundingClientRect(), mid = (cx[0] + cx[1]) / 2;
          e.style.translate = Math.round(sr0.left + w0 / 2 - mid * Wv - r.left) + 'px ' + Math.round(k * V - (Hv - V) * (v ? 0.1 : 0.5) - (r.top - sr0.top)) + 'px';
        });
        groups.forEach(function (g, k) { if (g.length) shift(g, Math.round(k * V + SAFE - gt[k])); });
        setH(sec, big.length * V);
        sec.style.setProperty('overflow', 'clip'); sec.dataset.fo = 1;
        if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
        for (var k2 = 1; k2 < big.length; k2++) { var m = document.createElement('div'); m.className = 'rl-stop'; m.style.cssText = 'position:absolute;left:0;width:1px;height:1px;pointer-events:none;scroll-snap-align:start;top:' + (k2 * V) + 'px'; sec.appendChild(m); }
        return;
      }
      var H = grow ? T : h, ks = kids(sec);
      bgs.forEach(function (e) { e.style.setProperty('height', H + 'px', 'important'); e.style.setProperty('margin-top', '0px', 'important'); e.style.setProperty('margin-bottom', '0px', 'important'); e.dataset.fz = 1; });   // the background fills the whole screen
      if (full) {
        // a drawing fills the whole part: it stays; only words that would sit under the header move down
        var tx = ks.filter(function (e) { return isTxt(e) && !hasMedia(e); }), top = 1e9, sr = sec.getBoundingClientRect();
        tx.forEach(function (e) { top = Math.min(top, e.getBoundingClientRect().top - sr.top); });
        if (top < SAFE) shift(tx, Math.ceil(SAFE - top));
        else { var bot = -1e9; tx.forEach(function (e) { bot = Math.max(bot, e.getBoundingClientRect().bottom - sr.top); }); if (bot > H - AIR) shift(tx, -Math.ceil(Math.min(bot - (H - AIR), top - SAFE))); }   // words running off the bottom move up
        // anything else in the part (a second drawing, its words) must not spill into the next part
        var rest = ks.filter(function (e) { return !(hasMedia(e) && e.offsetHeight >= H - 2 && e.offsetWidth >= w0 - 2); }), mm = ext(sec, rest);
        if (mm[0] <= mm[1] && mm[1] > H + 2) { setH(sec, Math.ceil(mm[1] + AIR)); return; }
        if (!grow) { delete sec.dataset.fh; }
        return;
      }
      var m = ext(sec, ks); if (m[0] > m[1]) { if (!grow) delete sec.dataset.fh; return; }
      var ch = m[1] - m[0], room = H - SAFE - AIR, d;
      if (!small && ch <= room) d = Math.round(SAFE + (room - ch) / 2 - m[0]);      // fits: centre it below the header
      else d = Math.max(0, Math.ceil(SAFE - m[0]));                                  // taller than a screen: just clear the header
      if (!grow && ch <= room && h > T && h < T * 1.45) {   // a little taller than a screen only because of rules or spacing: make it one screen
        setH(sec, T); sec.style.setProperty('overflow', 'clip'); sec.dataset.fo = 1;
        var m2 = ext(sec, ks), r2 = T - SAFE - AIR, d2 = Math.round(SAFE + (r2 - (m2[1] - m2[0])) / 2 - m2[0]);   // the grid may move things when the part shrinks: measure again
        if (d2) shift(ks.filter(function (e) { return !(e.offsetHeight >= T - 2 && e.offsetWidth >= w0 - 2); }), d2);
        return;
      }
      if (!d) { if (!grow) delete sec.dataset.fh; stops(sec, ks); return; }
      var movers = ks.filter(function (e) { return !(e.offsetHeight >= H - 2 && e.offsetWidth >= w0 - 2); });
      shift(movers, d);
      if (!grow && d > 0) {
        var need = Math.ceil(m[1] + d + AIR);
        if (need > h) setH(sec, need); else delete sec.dataset.fh;
      }
      stops(sec, ks);
    });
  }
  // a part much taller than a screen with several steps: a scroll stop at each further big picture
  function stops(sec, ks) {
    var V = innerHeight, H = sec.offsetHeight; if (H < V * 1.3) return;
    var SAFE = headerBottom() + Math.max(AIR, Math.round(V * 0.08));
    var sr = sec.getBoundingClientRect(), rel = function (e) { var r = e.getBoundingClientRect(); return [r.top - sr.top, r.bottom - sr.top]; };
    var solid = ks.filter(function (e) { return e.offsetWidth > 3 && e.offsetHeight > 3 && !(e.offsetHeight >= H - 2 && e.offsetWidth >= sec.offsetWidth - 2); });
    // each further big picture starts a new step
    var cuts = [];
    ks.filter(function (e) { return hasMedia(e) && e.offsetWidth >= sec.offsetWidth * 0.35 && e.offsetHeight >= V * 0.3; })
      .map(function (e) { return rel(e)[0]; }).sort(function (a, b) { return a - b; })
      .forEach(function (t) { if (t > (cuts.length ? cuts[cuts.length - 1] : 0) + V * 0.5) cuts.push(t); });
    if (!cuts.length) return;
    var edges = [-1e9].concat(cuts.map(function (t) { return t - 20; })).concat([1e9]);
    var groups = []; for (var g = 0; g < edges.length - 1; g++) groups.push([]);
    solid.forEach(function (e) { var t = rel(e)[0]; for (var g = 0; g < groups.length; g++) if (t >= edges[g] && t < edges[g + 1]) { groups[g].push(e); break; } });
    groups = groups.filter(function (x) { return x.length; }); if (groups.length < 2) return;
    // lay the steps out one after another: each starts the same distance below the header
    var cur = 0;
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    groups.forEach(function (grp, gi) {
      var top = Math.min.apply(null, grp.map(function (e) { return rel(e)[0]; })), bot = Math.max.apply(null, grp.map(function (e) { return rel(e)[1]; }));
      var D = Math.round(cur + SAFE - top);
      grp.forEach(function (e) { var t = (e.style.translate || '0 0').split(' '); e.style.translate = (parseFloat(t[0]) || 0) + 'px ' + ((parseFloat(t[1]) || 0) + D) + 'px'; });
      if (gi) { var m = document.createElement('div'); m.className = 'rl-stop'; m.style.cssText = 'position:absolute;left:0;width:1px;height:1px;pointer-events:none;scroll-snap-align:start;top:' + cur + 'px'; sec.appendChild(m); }
      cur += Math.max(V, Math.ceil(bot - top + SAFE + AIR));
    });
    if (sec.dataset.fh === undefined) sec.dataset.fh = '';
    setH(sec, cur); sec.style.setProperty('overflow', 'clip'); sec.dataset.fo = 1;
  }
  // 16 Dec (Doris): on the XL trade pages, photos run the full screen height, up behind the top bar (no gap at the top)
  var XL = ['/anchovy-trade/', '/boat-trade/', '/charcoal-trade/', '/boat-trade/'].indexOf(location.pathname) >= 0;
  function xl() {
    if (!XL || innerWidth <= 750 || document.readyState !== 'complete' || /noxl/.test(location.search)) return;   // wait until the pictures have their sizes
    var V = innerHeight;
    [].forEach.call(document.querySelectorAll('main section'), function (sec) {
      var H = sec.offsetHeight; if (H < V - 10 || H > V * 1.2) return;   // one-screen parts only
      var sr = sec.getBoundingClientRect(), done = 0, ks = kids(sec);
      if (ks.some(function (e) { return e.dataset.fs && !e.dataset.xl; })) return;   // the fitting above already made a picture fill this part
      ks.forEach(function (e) {
        if (!hasMedia(e) || e.querySelector('.wixui-rich-text') || e.dataset.fs) return;
        var r = e.getBoundingClientRect(), t = r.top - sr.top;
        if (t < 5 || t > 200 || r.height < V * 0.6 || r.width < sr.width * 0.2 || r.width > sr.width * 0.9) return;   // full-width pictures are left to the fitting above
        move(e, 0, -t);
        e.style.setProperty('width', Math.round(r.width) + 'px', 'important');   // keep its width: some pictures keep their shape and would shrink
        e.style.setProperty('height', H + 'px', 'important'); e.style.setProperty('margin-bottom', Math.round(r.height - H) + 'px', 'important'); e.dataset.fs = 1; e.dataset.fz = 1; e.dataset.xl = 1;   // the grid still sees the old size
        [].forEach.call(e.querySelectorAll('*'), function (x) { if (x.tagName === 'IMG' || x.tagName === 'VIDEO' || x.querySelector('img,video')) { x.style.setProperty('height', '100%', 'important'); if (x.tagName === 'IMG' || x.tagName === 'VIDEO') x.style.setProperty('object-fit', 'cover', 'important'); x.dataset.fs2 = 1; } });
        done = 1;
      });
      if (done) { if (sec.dataset.fh === undefined) sec.dataset.fh = ''; setH(sec, H); sec.style.setProperty('overflow', 'clip'); sec.dataset.fo = 1; }   // keep the part exactly one screen
    });
  }
  function fitAll() { fit(); xl(); }
  window.rlFit = fitAll;
  fitAll();
  addEventListener('load', function () { fitAll(); setTimeout(fitAll, 1300); });
  var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fitAll, 300); });
})();
