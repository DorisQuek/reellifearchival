/* Reel-life Archival local copy, 16 Dec 2026: the three S "Hands" pages (Anchovy, Boatmaking, Charcoal), and the three S "Tools" pages (at the end).
   One rule for all three (computers and tablets, 751 px and wider):
   - each step (its title, words and drawings, as first laid out) stays whole: it is never cut by the edge of the screen;
   - each screen shows one or two steps, centred below the header; a step too tall for a screen shrinks (its words keep their size);
   - one thin line runs through the whole page, bending from step to step (the old short line pieces are hidden).
   Called by rl-fit.js for the parts listed in ids. */
(function () {
  var st = document.createElement('style');
  st.textContent = '@media (min-width:751px){html body [data-rl-ln]{visibility:hidden!important}html body .rl-path{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}html body .rl-path path{fill:none;stroke:#1a1a1a;stroke-width:1px}}';
  // the hand drawings: their near-white paper becomes clear (white turns pure white, then lets what is behind show through)
  st.textContent += ['comp-lwepbesx', 'comp-m450wnlf3', 'comp-muus22bv'].map(function (id) { return 'html body #' + id + ' [id^="comp-"]:has(img){mix-blend-mode:multiply}html body #' + id + ' img{filter:brightness(1.04)}'; }).join('');
  document.head.appendChild(st);
  // Doris's own adjustments (made in the page with ?edit, saved in /assets/edits/<page>.json): moves, sizes, the line
  var PAGE = location.pathname.replace(/^\/|\/$/g, '') || 'home';
  window.rlEdits = window.rlEdits || { items: {}, lines: {}, screens: {}, inserts: {} };
  fetch('/assets/edits/' + PAGE + '.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) { window.rlEdits = { items: j.items || {}, lines: j.lines || {}, screens: j.screens || {}, inserts: j.inserts || {}, drops: j.drops || {} }; if (window.rlFit) window.rlFit(); } }).catch(function () {});
  var LOCKED = ['boat-hands'];   // pages Doris has finished: their layout stays, the editor no longer opens (Boatmaking Hands, 16 Dec 2026)
  if (/[?&]edit\b/.test(location.search) && LOCKED.indexOf(PAGE) < 0) { var sc = document.createElement('script'); sc.src = '/assets/rl-edit.js?v=' + Date.now(); document.head.appendChild(sc); }
  // after the page lays a thing out, add her move (in screen widths / heights) and size
  function ed(e, sec) {
    var t = (e.style.translate || '0 0').split(' '), bx = parseFloat(t[0]) || 0, by = parseFloat(t[1]) || 0, bs = parseFloat(e.style.scale) || 1;
    e._base = [bx, by, bs]; e._sec = sec;
    var E = window.rlEdits.items[e.id];
    // deleted: cut away to nothing (not hidden: the layout still counts it, so nothing else moves)
    if (E && E.hide) { e.style.setProperty('clip-path', 'inset(50%)'); e.style.setProperty('pointer-events', 'none'); } else if (e.style.clipPath) { e.style.removeProperty('clip-path'); e.style.removeProperty('pointer-events'); }
    // text set flush to its side (left when it sits right of the line, right when left of it)
    var al = E && !E.hide && E.al; if (al || e.dataset.al) { [e].concat([].slice.call(e.querySelectorAll('p,h1,h2,h3,h4,h5,h6'))).forEach(function (x) { if (al) x.style.setProperty('text-align', al, 'important'); else x.style.removeProperty('text-align'); }); if (al) e.dataset.al = al; else delete e.dataset.al; }
    if (!E || E.hide) return;
    e.style.translate = Math.round(bx + (E.dx || 0) * sec._w0) + 'px ' + Math.round(by + (E.dy || 0) * sec._V) + 'px';
    if (E.s && E.s !== 1) { e.style.scale = String(bs * E.s); e.dataset.sc = 1; }
  }
  window.rlEditApply = function (e) { var b = e._base, sec = e._sec, E = window.rlEdits.items[e.id] || {}; if (!b) return; e.style.translate = Math.round(b[0] + (E.dx || 0) * sec._w0) + 'px ' + Math.round(b[1] + (E.dy || 0) * sec._V) + 'px'; var s = b[2] * (E.s || 1); if (s !== 1) { e.style.scale = String(s); e.dataset.sc = 1; } else e.style.removeProperty('scale'); };

  function steps(sec, o) {
    var V = o.V, SAFE = o.SAFE, AIR = o.AIR, room = V - SAFE - AIR;
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    if (sec.dataset.fh === undefined) sec.dataset.fh = '';
    sec._V = V; sec._w0 = o.w0; sec.setAttribute('data-rl-hands', '');
    var sr0 = sec.getBoundingClientRect(), H0 = sec.offsetHeight;
    // measure everything as first laid out
    // layout positions (not screen rectangles: the page's own entrance motions would shift those)
    var abs = function (n) { var x = 0, y = 0; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y]; };
    // (centre from the layout, size as drawn: some drawings and names are turned about their centre)
    var R = function (e) { var a = abs(e), s = abs(sec), r = e.getBoundingClientRect(), k = parseFloat(e.style.scale) || 1, w = r.width / k, h = r.height / k, x = a[0] - s[0] + e.offsetWidth / 2, y = a[1] - s[1] + e.offsetHeight / 2; return { l: x - w / 2, t: y - h / 2, r: x + w / 2, b: y + h / 2, w: w, h: h, x: x, y: y }; };
    var turned = function (e) { return [e].concat([].slice.call(e.querySelectorAll('*'))).some(function (x) { var t = getComputedStyle(x).transform; return t !== 'none' && !/^matrix\(1, 0, 0, 1,/.test(t); }); };
    var size = function (e) { var x = [].filter.call(e.querySelectorAll('h1,h2,h3,h4,h5,h6,p,span'), function (y) { return (y.innerText || '').trim(); })[0]; return x ? parseFloat(getComputedStyle(x).fontSize) : 0; };
    var ink = function (e) {   // where the letters really are (a right-aligned title sits at the right of its box)
      var lo = 1e9, hi = -1e9, tp = 1e9, s = sec.getBoundingClientRect();
      [].forEach.call(e.querySelectorAll('*'), function (x) { [].forEach.call(x.childNodes, function (n) { if (n.nodeType === 3 && n.textContent.trim()) { var g = document.createRange(); g.selectNodeContents(n); [].forEach.call(g.getClientRects(), function (q) { lo = Math.min(lo, q.left - s.left); hi = Math.max(hi, q.right - s.left); tp = Math.min(tp, q.top - s.top); }); } }); });
      return lo < hi ? { l: lo, r: hi, t: tp } : null;
    };
    var titles = [], stages = [], words = [], pics = [];
    o.kids.forEach(function (e) { e._own = null; });
    o.kids.forEach(function (e) {
      var r = R(e);
      if (r.w < 4 && r.h < 4) return;
      var thin = (r.w <= 3 && r.h > 6) || (r.h <= 3 && r.w > 6);
      if (thin && !o.hasMedia(e) && !(e.innerText || '').trim()) { e.setAttribute('data-rl-ln', ''); return; }
      if (o.isTxt(e)) {
        if (turned(e)) stages.push(e);
        else words.push(e);
        return;
      }
      var m = e.querySelector('img,video,svg');
      if (m && !o.unseen(m, sec) && getComputedStyle(e).opacity !== '0') pics.push(e);
    });
    // titles: clearly bigger than the page's smallest words (the site scales its type with the window)
    var base = Math.min.apply(null, words.map(size).filter(Boolean).concat([1e9]));
    words = words.filter(function (e) { if (size(e) >= base * 1.25 && e.offsetHeight <= 80) { titles.push(e); return false; } return true; });
    if (!titles.length) words = words.filter(function (e) { if ((e.innerText || '').trim().split(/\s+/).length <= 4 && e.offsetHeight <= 80) { titles.push(e); return false; } return true; });   // all one size: short lines are the titles
    if (!titles.length) return;
    titles.sort(function (a, b) { return R(a).t - R(b).t; });
    var gap = function (a, b) { var dx = Math.max(0, a.l - b.r, b.l - a.r), dy = Math.max(0, a.t - b.b, b.t - a.b); return Math.sqrt(dx * dx + dy * dy); };
    var U = titles.map(function (t) { return { title: t, items: [t], box: R(t) }; });
    var join = function (u, e) { var r = R(e); u.items.push(e); u.box = { l: Math.min(u.box.l, r.l), t: Math.min(u.box.t, r.t), r: Math.max(u.box.r, r.r), b: Math.max(u.box.b, r.b) }; };
    var nearest = function (e) { var r = R(e), best = U[0], bd = 1e9; U.forEach(function (u) { var d = gap(r, u.box); if (d < bd) { bd = d; best = u; } }); return best; };
    // words go with the nearest title, then each drawing with the nearest title and its words
    words.sort(function (a, b) { return R(a).t - R(b).t; }).forEach(function (e) { var r = R(e), best = null, bd = 1e9; U.forEach(function (u) { var q = R(u.title); var gq = gap(r, q), d = gq + (q.t > r.t + 4 && gq > 30 ? 400 : 0); if (d < bd) { bd = d; best = u; } }); e._own = best.title; join(best, e); });
    U.forEach(function (u) { u.label = u.box; });
    // one drawing with several titles around it (a labelled machine) is one step: keep them together
    pics.forEach(function (e) {
      var r = R(e), near = U.filter(function (u) { var b = u.label; return gap(r, b) <= 20 && b.b - b.t <= 100 && b.t >= r.t - 40 && b.b <= r.b + 40; });   // short labels beside one drawing
      if (near.length < 2) return;
      var a = near[0]; a.merged = true;
      near.slice(1).forEach(function (u) { u.items.forEach(function (x) { a.items.push(x); }); a.box = { l: Math.min(a.box.l, u.box.l), t: Math.min(a.box.t, u.box.t), r: Math.max(a.box.r, u.box.r), b: Math.max(a.box.b, u.box.b) }; a.label = a.box; U.splice(U.indexOf(u), 1); });
    });
    pics.forEach(function (e) {   // each drawing to the nearest title-and-words (then the nearest middle)
      var r = R(e), best = U[0], bd = 1e9;
      U.forEach(function (u) { var b = u.label, d = gap(r, b) * 4 + Math.hypot(r.x - (b.l + b.r) / 2, r.y - (b.t + b.b) / 2); if (d < bd) { bd = d; best = u; } });
      join(best, e);
    });
    // a turned stage name (Fishing, Drying…) belongs to the first step below it
    stages.forEach(function (e) { var t = R(e).t, u = U.filter(function (u) { return R(u.title).t >= t - 60; })[0] || U[U.length - 1]; join(u, e); });
    // one or two whole steps per screen
    var screens = [];
    U.forEach(function (u) {
      var s = screens[screens.length - 1];
      if (s && s.length < 2 && Math.max(s[0].box.b, u.box.b) - Math.min(s[0].box.t, u.box.t) <= room) s.push(u); else screens.push([u]);
    });
    U.forEach(function (u) { u.items.forEach(function (e) { e._q = R(e); e.setAttribute('data-rl-ed', pics.indexOf(e) >= 0 || stages.indexOf(e) >= 0 ? 'pic' : 'txt'); }); });
    window.__rlU = screens.map(function (s) { return s.map(function (u) { return [(u.title.innerText || '').trim(), Math.round(u.box.t), Math.round(u.box.b), u.items.map(function (e) { return e.id.slice(5); }).join(' ')]; }); });
    // Doris can add empty screens (after screen k of the automatic layout) and drop empty screens at the end
    var ins = ((window.rlEdits.inserts || {})[sec.id] || []).slice(), drp = ((window.rlEdits.drops || {})[sec.id] || []).slice();
    var off = function (i) { return V * (ins.filter(function (k) { return k < i; }).length - drp.filter(function (k) { return k < i; }).length); };   // (a removed screen: what follows moves up one screen)
    sec._ins = ins; sec._drops = drp; sec._nAuto = screens.length;
    var nS = Math.min(screens.length + ins.length - drp.length, (window.rlEdits.screens || {})[sec.id] || 1e9);
    o.setH(sec, nS * V); sec.style.setProperty('overflow', 'clip'); sec.dataset.fo = 1;
    // the part is shorter now: measure again before moving
    var pts = [];
    screens.forEach(function (s, i) {
      var top = Math.min.apply(null, s.map(function (u) { return u.box.t; })), bot = Math.max.apply(null, s.map(function (u) { return u.box.b; }));
      var cx = (Math.min.apply(null, s.map(function (u) { return u.box.l; })) + Math.max.apply(null, s.map(function (u) { return u.box.r; }))) / 2, CX = o.w0 / 2;   // each screen centred across
      var all = [].concat.apply([], s.map(function (u) { return u.items; }));
      var shrinks = function (e) { return stages.indexOf(e) >= 0 || o.hasMedia(e) || !!e.querySelector('svg'); };
      // where each thing goes for a given size k (drawings shrink; titles and words keep their size, words stay with their title)
      var place = function (e, k) {
        var q = e._q, nx = (q.x - cx) * k, ny = (q.y - top) * k;
        if (e._own && e._own !== e && k < 1) { var oq = e._own._q; nx = (oq.x - cx) * k + (q.x - oq.x); ny = (oq.y - top) * k + (q.y - oq.y); }
        var hh = (k < 1 && shrinks(e) ? k : 1) * q.h / 2;
        return [nx, ny, ny - hh, ny + hh];
      };
      var span = function (k) { var lo = 1e9, hi = -1e9; all.forEach(function (e) { var p = place(e, k); lo = Math.min(lo, p[2]); hi = Math.max(hi, p[3]); }); return [lo, hi]; };
      var k = Math.min(1, room / (bot - top)), sp = span(k);
      while (k > 0.3 && sp[1] - sp[0] > room) { k -= 0.03; sp = span(k); }   // nothing runs off the screen
      if (k < 0.6 && !s.some(function (u) { return u.merged; })) {
        // long words and a big drawing: the words stay as they are, the drawings sit beside them and fit the screen
        var tx = all.filter(function (e) { return !shrinks(e); }), dr = all.filter(shrinks);
        var bb = function (L) { return L.reduce(function (a, e) { var q = e._q; return [Math.min(a[0], q.l), Math.min(a[1], q.t), Math.max(a[2], q.r), Math.max(a[3], q.b)]; }, [1e9, 1e9, -1e9, -1e9]); };
        var tb = bb(tx), db = bb(dr), G = 48, tw = tb[2] - tb[0], th = tb[3] - tb[1], dw = db[2] - db[0], dh = db[3] - db[1];
        var k2 = Math.min(1, room / dh, (o.w0 - 2 * 64 - tw - G) / dw), left = (db[0] + db[2]) / 2 < (tb[0] + tb[2]) / 2;
        var X0 = Math.round((o.w0 - (tw + G + dw * k2)) / 2), tX = left ? X0 + dw * k2 + G : X0, dX = left ? X0 : X0 + tw + G;
        var lg = null, cut = 0;
        if (th > room) {   // words taller than the screen: the longest paragraph gets wider (no scroll box, Doris 16 Dec), up to 1.8x its width
          lg = tx.slice().sort(function (a, b) { return b._q.h - a._q.h; })[0];
          var want = Math.max(80, lg._q.h - (th - room)), f = Math.min(1.8, 1.08 * lg._q.h / want);
          lg.dataset.mh = 1; lg.dataset.mw = lg.style.getPropertyValue('width') || '';
          lg.style.setProperty('width', Math.round(lg._q.w * f) + 'px', 'important'); lg.style.setProperty('max-width', 'none', 'important');
          cut = Math.max(0, lg._q.h - lg.getBoundingClientRect().height / (parseFloat(lg.style.scale) || 1));
          tb[2] = Math.max(tb[2], lg._q.l + lg._q.w * f); tw = tb[2] - tb[0]; th -= cut;
          k2 = Math.min(1, room / dh, (o.w0 - 2 * 64 - tw - G) / dw); X0 = Math.round((o.w0 - (tw + G + dw * k2)) / 2); tX = left ? X0 + dw * k2 + G : X0; dX = left ? X0 : X0 + tw + G;
        }
        var tY = i * V + off(i) + SAFE + Math.round((room - th) / 2), dY = i * V + off(i) + SAFE + Math.round((room - dh * k2) / 2);
        tx.forEach(function (e) { var q = e._q, now = R(e); e.style.translate = Math.round(tX + (q.x - tb[0]) + (e === lg ? (now.w - q.w) / 2 : 0) - now.x) + 'px ' + Math.round(tY + (q.y - tb[1]) - (e === lg ? cut / 2 : 0) - now.y) + 'px'; ed(e, sec); });
        dr.forEach(function (e) { var q = e._q, now = R(e); if (k2 < 1) { e.style.scale = String(k2); e.dataset.sc = 1; } e.style.translate = Math.round(dX + (q.x - db[0]) * k2 - now.x) + 'px ' + Math.round(dY + (q.y - db[1]) * k2 - now.y) + 'px'; ed(e, sec); });
        s.forEach(function (u) { var ti = ink(u.title); if (ti) pts.push([Math.round(Math.min(ti.l, tX) - 18), ti.t + 2]); });
        return;
      }
      var Y = i * V + off(i) + SAFE + Math.round((room - (sp[1] - sp[0])) / 2) - sp[0];
      s.forEach(function (u) {
        u.items.forEach(function (e) {
          var now = R(e), p = place(e, k);
          if (k < 1 && shrinks(e)) { e.style.scale = String(k); e.dataset.sc = 1; }
          e.style.translate = Math.round(CX + p[0] - now.x) + 'px ' + Math.round(Y + p[1] - now.y) + 'px'; ed(e, sec);
        });
        var ti = ink(u.title); if (ti) { var wl = ti.l; u.items.forEach(function (x) { if (x._own === u.title) { var wi = ink(x); if (wi) wl = Math.min(wl, wi.l); } }); pts.push([Math.round(wl - 18), ti.t + 2]); }   // beside the title and its words, not through them
      });
    });
    // keep clear (other window sizes, Doris 16 Dec): her layout was saved at one window size, but the type keeps a 14 px floor
    // and the turned names shrink differently, so words can drift onto a turned name or past the window's edge. Pull them back.
    (function () {
      var sr = sec.getBoundingClientRect(), W = o.w0, M = 16, G = 24;
      var box = function (e) { var r = e.getBoundingClientRect(); return { l: r.left - sr.left, r: r.right - sr.left, t: r.top - sr.top, b: r.bottom - sr.top }; };
      var nudge = function (e, dx) { if (!dx) return; var t = (e.style.translate || '0px 0px').split(' '); e.style.translate = Math.round((parseFloat(t[0]) || 0) + dx) + 'px ' + (t[1] || '0px'); };
      var live = function (e) { return !e.style.clipPath; };
      var tx = [].filter.call(sec.querySelectorAll('[data-rl-ed=txt]'), live), st = stages.filter(live);
      tx.forEach(function (e) {
        var b = box(e);
        if (b.r > W - M) nudge(e, (W - M) - b.r); else if (b.l < M) nudge(e, M - b.l);   // inside the window
        b = box(e);
        st.forEach(function (n) {
          var c = box(n);
          if (b.b <= c.t || b.t >= c.b || b.l >= c.r + G || b.r <= c.l - G) return;   // clear already
          var right = (b.l + b.r) / 2 >= (c.l + c.r) / 2;
          var want = right ? c.r + G - b.l : c.l - G - b.r;
          var nb = { l: b.l + want, r: b.r + want };
          if (nb.l >= M && nb.r <= W - M) { nudge(e, want); b = box(e); return; }   // the words move
          if (right) {   // or the words get narrower (longer), if they still fit their screen
            var i = Math.floor((b.t + b.b) / 2 / V), w0 = e.style.getPropertyValue('width'), pr = e.style.getPropertyPriority('width'), mw = e.style.getPropertyValue('max-width');
            var L = c.r + G, avail = (W - M) - L;
            if (avail > 160) {
              var mk = !e.dataset.mh; if (mk) { e.dataset.mh = 1; e.dataset.mw = w0 || ''; }   // (the next fit puts the width back)
              e.style.setProperty('width', Math.round(avail / (b.r - b.l) * e.offsetWidth) + 'px', 'important'); e.style.setProperty('max-width', 'none', 'important');
              var nb2 = box(e); nudge(e, L - nb2.l); nb2 = box(e);
              if (nb2.b <= (i + 1) * V - 16 && nb2.r <= W - M + 1) { b = nb2; return; }
              if (w0) e.style.setProperty('width', w0, pr); else e.style.removeProperty('width'); if (mw) e.style.setProperty('max-width', mw); else e.style.removeProperty('max-width');
              if (mk) { delete e.dataset.mh; delete e.dataset.mw; }
              nudge(e, b.l - box(e).l);
            }
          }
          nudge(n, right ? b.l - G - c.r : b.r + G - c.l);   // no room for that: the turned name moves instead
        });
      });
    })();
    // one thin line through every step: down, across to the next title, down again
    var auto = [];
    pts.forEach(function (p, i) {
      if (!i) { auto.push([p[0], Math.max(0, p[1] - SAFE / 2)]); auto.push(p); return; }
      var q = auto[auto.length - 1], yb = Math.round(p[1] - Math.min(40, (p[1] - q[1]) / 3));
      auto.push([q[0], yb], [p[0], yb], p);
    });
    if (auto.length) auto.push([auto[auto.length - 1][0], nS * V]);
    sec._autoLine = auto; sec._screens = nS;
    var mine = window.rlEdits.lines[sec.id], lines = mine ? mine.map(function (L) { return L.map(function (p) { return [p[0] * o.w0, p[1] * V]; }); }) : [auto];
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'rl-path'); svg.setAttribute('width', sec.offsetWidth); svg.setAttribute('height', nS * V);
    lines.forEach(function (L) { if (L.length < 2) return; var path = document.createElementNS(ns, 'path'); path.setAttribute('d', L.map(function (p, i) { return (i ? 'L' : 'M') + Math.round(p[0]) + ' ' + Math.round(p[1]); }).join(' ')); svg.appendChild(path); });
    var bgl = [].filter.call(sec.children, function (c) { return !/^comp-/.test(c.id) && getComputedStyle(c).position === 'absolute'; })[0];   // above the part's white background, below its drawings
    sec.insertBefore(svg, bgl ? bgl.nextSibling : sec.firstChild);
    document.dispatchEvent(new CustomEvent('rl-steps-done', { detail: sec }));
    for (var i = 1; i < nS; i++) { var mk = document.createElement('div'); mk.className = 'rl-stop'; mk.style.cssText = 'position:absolute;left:0;width:1px;height:1px;pointer-events:none;scroll-snap-align:start;top:' + (i * V) + 'px'; sec.appendChild(mk); }
  }
  // the S "Tools" pages: a tall tool card (or a strip of cards) shrinks to fit its screen; the words beside it keep their size
  function cards(sec, o) {
    var V = o.V, SAFE = o.SAFE, AIR = o.AIR, room = V - SAFE - AIR;
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    if (sec.dataset.fh === undefined) sec.dataset.fh = '';
    var abs = function (n) { var x = 0, y = 0; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y]; };
    var R = function (e) { var a = abs(e), s = abs(sec), k = parseFloat(e.style.scale) || 1, h = e.getBoundingClientRect().height / k, y = a[1] - s[1] + e.offsetHeight / 2; return { t: y - h / 2, b: y + h / 2, h: h, x: a[0] - s[0] + e.offsetWidth / 2, y: y }; };   // (turned labels: their drawn height)
    var ks = o.kids.filter(function (e) { return e.offsetWidth > 3 && e.offsetHeight > 3 && !(R(e).t <= 2 && e.offsetHeight >= sec.offsetHeight - 2 && e.offsetWidth >= o.w0 - 2); });   // (not the background)
    var q = ks.map(R), n = 1, band = ks.map(function (e, j) { var b = Math.max(0, Math.floor((q[j].t + 40) / V)); n = Math.max(n, b + 1); return b; });
    o.setH(sec, n * V); sec.style.setProperty('overflow', 'clip'); sec.dataset.fo = 1;
    for (var b = 0; b < n; b++) {
      var g = ks.filter(function (e, j) { return band[j] === b; }), top = b * V + SAFE, bot = (b + 1) * V - AIR;
      var big = g.filter(function (e) { return o.hasMedia(e) || e.offsetHeight > V * 0.6; }).sort(function (x, y) { return y.offsetHeight - x.offsetHeight; })[0];
      g.forEach(function (e) {
        var r = q[ks.indexOf(e)], now = R(e), k = 1, ny = r.y;
        if (e === big) {
          // stay below any words that sat above it (its own label)
          var t0 = top; g.forEach(function (x) { var rx = q[ks.indexOf(x)]; if (x !== e && rx.b <= r.t + 10 && rx.h < V * 0.3) t0 = Math.max(t0, Math.min(Math.max(rx.y, top + rx.h / 2), bot - rx.h / 2) + rx.h / 2 + 8); });
          // size it by the picture you see (a slideshow box has blank space above its card), as large as the screen allows
          var er = e.getBoundingClientRect(), lo = 1e9, hi = -1e9;
          [].forEach.call(e.querySelectorAll('img'), function (im) { var m = im.getBoundingClientRect(); if (m.width > 20 && m.left >= er.left - 2 && m.left < er.right - 20 && getComputedStyle(im).opacity !== '0') { lo = Math.min(lo, m.top); hi = Math.max(hi, m.bottom); } });
          var vh = lo < hi ? hi - lo : r.h, dc = lo < hi ? (lo + hi) / 2 - (er.top + er.height / 2) : 0;
          k = Math.min(1, (bot - t0) / vh); ny = t0 + (bot - t0) / 2 - dc * k; if (k < 1) { e.style.scale = String(k); e.dataset.sc = 1; }
        }
        else { var hh = r.h / 2; ny = Math.min(Math.max(r.y, top + hh), bot - hh); }   // words stay put unless they would run off the screen
        e.style.translate = '0px ' + Math.round(ny - now.y) + 'px';
      });
      if (b) { var mk = document.createElement('div'); mk.className = 'rl-stop'; mk.style.cssText = 'position:absolute;left:0;width:1px;height:1px;pointer-events:none;scroll-snap-align:start;top:' + (b * V) + 'px'; sec.appendChild(mk); }
    }
  }
  var TOOLS = ['comp-lxjtbq5h', 'comp-m450x08w6', 'comp-muus3av7'];
  // parts of these pages (slideshows, drawings) appear late: when one changes size, fit again
  var seen = typeof ResizeObserver === 'function' && new ResizeObserver(function () { clearTimeout(run.t); run.t = setTimeout(function () { if (window.rlFit) window.rlFit(); }, 250); });
  function run(sec, o) {
    if (seen && !sec._ro) { sec._ro = 1; o.kids.forEach(function (e) { seen.observe(e); }); }
    return TOOLS.indexOf(sec.id) >= 0 ? cards(sec, o) : steps(sec, o);
  }
  run.ids = ['comp-lwepbesx', 'comp-m450wnlf3', 'comp-muus22bv'].concat(TOOLS);
  window.rlSteps = run;
})();
