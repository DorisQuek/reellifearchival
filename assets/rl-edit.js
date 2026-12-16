/* Reel-life Archival local copy, 16 Dec 2026: an editor for the three S "Hands" pages.
   Open a page with ?edit (e.g. http://localhost:8770/anchovy-hands/?edit). Loaded by rl-steps.js.
   - drawings: drag to move; drag the blue corner square (or + / -) to size; never larger than the drawing's own pixels
   - words and titles: drag to move
   - the line: drag it to move; double-click it to add a bend, double-click a bend to remove it;
     click it and press Delete to remove; "Draw line" to draw a new one (same 1 px line)
   Save writes assets/edits/<page>.json (needs serve.py); everyone then sees the page that way. */
(function () {
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;   // the editor only opens on Doris's Mac, never on the public site
  var PAGE = location.pathname.replace(/^\/|\/$/g, '') || 'home';
  var NS = 'http://www.w3.org/2000/svg', BLUE = '#2f7cff';
  var mode = 'move', sel = null, selLine = null, drag = null, draft = null, dirty = false, hist = [];
  var E = function () { return window.rlEdits; };
  var secs = function () { return [].slice.call(document.querySelectorAll('[data-rl-hands]')); };

  var st = document.createElement('style');
  st.textContent = 'html{scroll-snap-type:none!important}' +
    '[data-rl-hands] [data-rl-ed]{cursor:move}' +
    '[data-rl-hands] [data-rl-ed]:hover{outline:1px dashed ' + BLUE + '}' +
    '[data-rl-hands] .rl-sel{outline:1.5px solid ' + BLUE + '!important}' +
    '.rl-ed-ov{position:absolute;left:0;top:0;z-index:9000;pointer-events:none;overflow:visible}' +
    '.rl-ed-ov .hit{fill:none;stroke:transparent;stroke-width:12px;pointer-events:stroke;cursor:move}' +
    '.rl-ed-ov .on{fill:none;stroke:' + BLUE + ';stroke-width:1.5px}' +
    '.rl-ed-ov circle{fill:#fff;stroke:' + BLUE + ';stroke-width:1.2px;pointer-events:all;cursor:crosshair}' +
    '.rl-ed-ov .gd{stroke:#e5484d;stroke-width:1px;stroke-dasharray:6 4}.rl-ed-ov .gd-bar{fill:rgba(229,72,77,.07)}.rl-ed-ov .gd-t{fill:#e5484d;font:12px -apple-system,Helvetica,sans-serif}' +
    '.rl-ed-ov .draft{fill:none;stroke:' + BLUE + ';stroke-width:1px;stroke-dasharray:4 3}' +
    '.rl-draw [data-rl-hands], .rl-draw [data-rl-hands] *{cursor:crosshair!important}' +
    '#rl-hd{position:fixed;width:12px;height:12px;background:' + BLUE + ';border:2px solid #fff;z-index:2147483001;cursor:nwse-resize;display:none;box-sizing:border-box}' +
    '#rl-bar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483002;background:#111;color:#fff;font:13px/1.3 -apple-system,Helvetica,sans-serif;border-radius:10px;padding:8px 10px;display:flex;gap:6px;align-items:center;box-shadow:0 4px 18px rgba(0,0,0,.25);max-width:96vw;flex-wrap:wrap}' +
    '#rl-bar button{font:inherit;background:#2a2a2a;color:#fff;border:0;border-radius:6px;padding:6px 10px;cursor:pointer}' +
    '#rl-bar button.on{background:' + BLUE + '}#rl-bar button:hover{background:#3a3a3a}#rl-bar button.on:hover{background:' + BLUE + '}' +
    '#rl-bar .msg{color:#bbb;padding:0 6px;max-width:520px}#rl-bar .sep{width:1px;height:22px;background:#444;margin:0 2px}';
  document.head.appendChild(st);

  // ---------- toolbar ----------
  var bar = document.createElement('div'); bar.id = 'rl-bar';
  bar.innerHTML = '<b style="padding:0 6px">Edit</b><button data-m="move" class="on">Move</button><button data-m="draw">Draw line</button><span class="sep"></span>' +
    '<button data-a="up" title="Previous screen">↑</button><button data-a="down" title="Next screen">↓</button><button data-a="add" title="Add an empty screen below the one you see">+ Add screen</button><button data-a="del" title="Remove the screen you see; what follows moves up">− Remove screen</button><span class="sep"></span><button data-a="undo">Undo</button><button data-a="reset">Reset page</button><span class="sep"></span><button data-a="save">Save</button><button data-a="exit">Exit</button><span class="msg"></span>';
  var msg = function (t) { bar.querySelector('.msg').textContent = t; };
  var HINT = { move: 'Red dashes = edge of each full screen (↑ ↓ to step) · Drag drawings or words · blue corner = size · line: drag to move, double-click to add or remove a bend, click + Delete to remove · click a drawing or frame + Delete to delete it', draw: 'Click to place points (straight lines; hold Shift for any angle) · double-click or Enter to finish · Esc to cancel' };
  var hd = document.createElement('div'); hd.id = 'rl-hd';
  function ready() { document.body.appendChild(bar); document.body.appendChild(hd); msg(HINT.move); drawAll(); }
  if (document.body) setTimeout(ready, 0); else addEventListener('DOMContentLoaded', ready);

  bar.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.m) setMode(b.dataset.m);
    if (b.dataset.a === 'undo') undo();
    if (b.dataset.a === 'add') addScreen();
    if (b.dataset.a === 'del' && confirm('Remove this screen? Everything below moves up one screen. (Undo brings it back.)')) delScreen();
    if (b.dataset.a === 'up' || b.dataset.a === 'down') go(b.dataset.a === 'down' ? 1 : -1);
    if (b.dataset.a === 'reset' && confirm('Undo all your changes on this page (back to the automatic layout)? Press Save afterwards to keep it that way.')) { snap(); window.rlEdits = { items: {}, lines: {}, screens: {}, inserts: {}, drops: {} }; changed(true); }
    if (b.dataset.a === 'save') save();
    if (b.dataset.a === 'exit') { if (!dirty || confirm('Leave without saving?')) { dirty = false; location.search = ''; } }
  });
  function go(n) {   // one full screen up or down (inside the steps: to the screen edges)
    var stops = [0];
    secs().forEach(function (sec) { var t = Math.round(sec.getBoundingClientRect().top + scrollY); for (var g = 0; g <= (sec._screens || 0); g++) stops.push(t + g * sec._V); });
    stops.push(document.documentElement.scrollHeight - innerHeight);
    stops = stops.sort(function (a, b) { return a - b; });
    var y = scrollY, to = n > 0 ? stops.filter(function (v) { return v > y + 2; })[0] : stops.filter(function (v) { return v < y - 2; }).pop();
    if (to !== undefined) scrollTo(0, to);
  }
  function seqOf(sec) {   // each screen on the page: { k: automatic screen, add: true if it is an added empty one }
    var ins = (sec._ins || []).slice(), dr = sec._drops || [], seq = [];
    for (var k = 0; k < (sec._nAuto || 0); k++) { if (dr.indexOf(k) < 0) seq.push({ k: k }); ins.filter(function (x) { return x === k; }).forEach(function () { seq.push({ k: k, add: true }); }); }
    return seq;
  }
  function delScreen() {
    var sec = secs()[0]; if (!sec || !sec._V) return;
    var V = sec._V, top = sec.getBoundingClientRect().top + scrollY, g = Math.max(0, Math.min((sec._screens || 1) - 1, Math.round((scrollY - top) / V))), it = seqOf(sec)[g];
    if (!it) return;
    snap(); var e = E();
    if (it.add) { var L0 = e.inserts[sec.id]; L0.splice(L0.indexOf(it.k), 1); }
    else { e.drops = e.drops || {}; (e.drops[sec.id] = e.drops[sec.id] || []).push(it.k); }
    if (e.lines[sec.id]) e.lines[sec.id] = e.lines[sec.id].map(function (L) { return L.map(function (p) { return p[1] > g + 1 ? [p[0], +(p[1] - 1).toFixed(5)] : p[1] > g ? [p[0], g] : p; }); });
    if (e.screens && e.screens[sec.id]) e.screens[sec.id] -= 1;
    changed(true); msg('Screen ' + (g + 1) + ' removed · Undo brings it back');
  }
  function addScreen() {   // an empty full screen below the one in view; everything after it moves down one screen
    var sec = secs()[0]; if (!sec || !sec._V) return;
    var V = sec._V, top = sec.getBoundingClientRect().top + scrollY, g = Math.max(0, Math.min((sec._screens || 1) - 1, Math.round((scrollY - top) / V)));
    var sq = seqOf(sec), k0 = sq[g] ? sq[g].k : (sec._nAuto || 1) - 1;
    snap(); var e = E(); e.inserts = e.inserts || {}; (e.inserts[sec.id] = e.inserts[sec.id] || []).push(k0); e.inserts[sec.id].sort(function (a, b) { return a - b; });
    if (e.lines[sec.id]) e.lines[sec.id] = e.lines[sec.id].map(function (L) { return L.map(function (p) { return p[1] > g + 1 ? [p[0], +(p[1] + 1).toFixed(5)] : p; }); });   // her own line: the part below moves down too
    if (e.screens && e.screens[sec.id]) e.screens[sec.id] += 1;
    changed(true); setTimeout(function () { scrollTo(0, top + (g + 1) * V); msg('Screen ' + (g + 2) + ' added (empty) · drag things into it · Undo removes it'); }, 600);
  }
  function setMode(m) {
    mode = m; draft = null; [].forEach.call(bar.querySelectorAll('[data-m]'), function (x) { x.classList.toggle('on', x.dataset.m === m); });
    document.documentElement.classList.toggle('rl-draw', m === 'draw'); select(null); msg(HINT[m]); drawAll();
  }
  addEventListener('beforeunload', function (ev) { if (dirty) { ev.preventDefault(); ev.returnValue = ''; } });

  // ---------- history and saving ----------
  function snap() { hist.push(JSON.stringify(E())); if (hist.length > 80) hist.shift(); dirty = true; }
  function undo() { if (!hist.length) return msg('Nothing to undo'); window.rlEdits = JSON.parse(hist.pop()); changed(true); msg('Undone'); }
  function changed(refit) { dirty = true; if (refit && window.rlFit) window.rlFit(); else drawAll(); place(); }
  function save() {
    var body = JSON.stringify({ page: PAGE, saved: new Date().toISOString(), items: E().items, lines: E().lines, screens: E().screens || {}, inserts: E().inserts || {}, drops: E().drops || {} });
    fetch('/assets/edits/' + PAGE + '.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: body }).then(function (r) {
      if (!r.ok) throw 0; dirty = false; msg('Saved ✓  (' + new Date().toLocaleTimeString() + ')');
    }).catch(function () {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'application/json' })); a.download = PAGE + '.json'; a.click();
      msg('Could not save here (server without saving): downloaded ' + PAGE + '.json instead');
    });
  }

  // ---------- lines ----------
  function lines(sec) {   // in px of the page as it is now
    var mine = E().lines[sec.id];
    return mine ? mine.map(function (L) { return L.map(function (p) { return [p[0] * sec._w0, p[1] * sec._V]; }); }) : (sec._autoLine && sec._autoLine.length ? [sec._autoLine.map(function (p) { return p.slice(); })] : []);
  }
  function setLines(sec, Ls) { E().lines[sec.id] = Ls.filter(function (L) { return L.length > 1; }).map(function (L) { return L.map(function (p) { return [+(p[0] / sec._w0).toFixed(5), +(p[1] / sec._V).toFixed(5)]; }); }); }
  var dOf = function (L) { return L.map(function (p, i) { return (i ? 'L' : 'M') + Math.round(p[0]) + ' ' + Math.round(p[1]); }).join(' '); };
  function drawAll() { secs().forEach(draw); }
  function draw(sec) {
    var Ls = lines(sec), svg = sec.querySelector('svg.rl-path');
    if (svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); Ls.forEach(function (L) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', dOf(L)); svg.appendChild(p); }); }
    var ov = sec.querySelector('svg.rl-ed-ov');
    if (!ov) { ov = document.createElementNS(NS, 'svg'); ov.setAttribute('class', 'rl-ed-ov'); sec.appendChild(ov); }
    ov.setAttribute('width', sec.offsetWidth); ov.setAttribute('height', sec.offsetHeight);
    while (ov.firstChild) ov.removeChild(ov.firstChild);
    // where each full screen starts and ends (the shaded strip is under the top bar)
    var hb = document.querySelector('header'), hh = hb ? Math.round(hb.getBoundingClientRect().height) : 0;
    for (var g = 0; g < (sec._screens || 0); g++) {
      var y = g * sec._V;
      if (hh) { var bnd = document.createElementNS(NS, 'rect'); bnd.setAttribute('class', 'gd-bar'); bnd.setAttribute('x', 0); bnd.setAttribute('y', y); bnd.setAttribute('width', sec.offsetWidth); bnd.setAttribute('height', hh); ov.appendChild(bnd); }
      var ln = document.createElementNS(NS, 'line'); ln.setAttribute('class', 'gd'); ln.setAttribute('x1', 0); ln.setAttribute('x2', sec.offsetWidth); ln.setAttribute('y1', y + 0.5); ln.setAttribute('y2', y + 0.5); ov.appendChild(ln);
      var tx = document.createElementNS(NS, 'text'); tx.setAttribute('class', 'gd-t'); tx.setAttribute('x', 8); tx.setAttribute('y', y + hh + 16); tx.textContent = 'Screen ' + (g + 1) + ' of ' + sec._screens; ov.appendChild(tx);
    }
    var endl = document.createElementNS(NS, 'line'); endl.setAttribute('class', 'gd'); endl.setAttribute('x1', 0); endl.setAttribute('x2', sec.offsetWidth); endl.setAttribute('y1', (sec._screens || 0) * sec._V - 0.5); endl.setAttribute('y2', (sec._screens || 0) * sec._V - 0.5); ov.appendChild(endl);
    Ls.forEach(function (L, i) {
      var on = selLine && selLine.sec === sec && selLine.i === i;
      if (on) { var v = document.createElementNS(NS, 'path'); v.setAttribute('class', 'on'); v.setAttribute('d', dOf(L)); ov.appendChild(v); }
      var h = document.createElementNS(NS, 'path'); h.setAttribute('class', 'hit'); h.setAttribute('d', dOf(L)); h._ln = i; ov.appendChild(h);
      if (mode === 'move') L.forEach(function (p, j) { var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('r', on ? 5 : 3.5); c._ln = i; c._pt = j; ov.appendChild(c); });
    });
    if (draft && draft.sec === sec) { var d = document.createElementNS(NS, 'path'); d.setAttribute('class', 'draft'); d.setAttribute('d', dOf(draft.pts.concat(draft.hover ? [draft.hover] : []))); ov.appendChild(d); }
  }
  document.addEventListener('rl-steps-done', function (ev) { setTimeout(function () { draw(ev.detail); place(); }, 0); });

  // ---------- selecting ----------
  function select(e) {
    if (sel) sel.classList.remove('rl-sel');
    sel = e; if (sel) { sel.classList.add('rl-sel'); selLine = null; drawAll(); }
    place();
  }
  function place() {   // the size handle sits on the selected drawing's corner
    if (!sel || sel.getAttribute('data-rl-ed') !== 'pic' || mode !== 'move') { hd.style.display = 'none'; return; }
    var r = sel.getBoundingClientRect(); hd.style.display = 'block'; hd.style.left = (r.right - 6) + 'px'; hd.style.top = (r.bottom - 6) + 'px';
  }
  addEventListener('scroll', place, { passive: true });
  function rec(e) { var it = E().items; return it[e.id] || (it[e.id] = { dx: 0, dy: 0, s: 1 }); }
  function maxS(e) {   // never larger than the drawing's own pixels
    var m = 1e9; [].forEach.call(e.querySelectorAll('img'), function (im) { var r = im.getBoundingClientRect(); if (im.naturalWidth && r.width > 20) m = Math.min(m, im.naturalWidth / r.width); });
    return m === 1e9 ? 4 : m * (rec(e).s || 1);
  }
  function setS(e, s) {
    var R = rec(e), mx = maxS(e), cap = s > mx; s = Math.max(0.1, Math.min(s, mx)); R.s = +s.toFixed(4); window.rlEditApply(e); place();
    msg(cap ? 'This is the largest size the drawing stays sharp' : 'Size ' + Math.round(s * 100) + '%');
  }
  function at(sec, ev) { var r = sec.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
  function secAt(ev) { return secs().filter(function (s) { var r = s.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; })[0]; }
  function itemAt(ev) {   // words before drawings when both are under the pointer
    var hits = document.elementsFromPoint(ev.clientX, ev.clientY).map(function (x) { return x.closest && x.closest('[data-rl-hands] [data-rl-ed]'); }).filter(Boolean);
    return hits.filter(function (x) { return x.getAttribute('data-rl-ed') === 'txt'; })[0] || hits[0] || null;
  }
  function straight(prev, p, free) { if (free || !prev) return p; return Math.abs(p[0] - prev[0]) > Math.abs(p[1] - prev[1]) ? [p[0], prev[1]] : [prev[0], p[1]]; }

  // ---------- pointer ----------
  var mine = function (ev) { return !ev.target.closest('#rl-bar') && (ev.target === hd || !!secAt(ev)); };
  ['mousedown', 'click', 'dragstart', 'touchstart'].forEach(function (t) { document.addEventListener(t, function (ev) { if (mine(ev)) { ev.preventDefault(); ev.stopPropagation(); } }, true); });
  document.addEventListener('pointerdown', function (ev) {
    if (!mine(ev) || ev.button) return;
    ev.preventDefault(); ev.stopPropagation();
    if (ev.target === hd) { var r = sel.getBoundingClientRect(), c = [r.left + r.width / 2, r.top + r.height / 2]; snap(); drag = { kind: 'size', e: sel, c: c, d0: Math.hypot(ev.clientX - c[0], ev.clientY - c[1]), s0: rec(sel).s || 1 }; return; }
    var sec = secAt(ev); if (!sec) return;
    var p = at(sec, ev);
    if (mode === 'draw') {
      if (!draft || draft.sec !== sec) draft = { sec: sec, pts: [] };
      var q = straight(draft.pts[draft.pts.length - 1], p, ev.shiftKey);
      var last = draft.pts[draft.pts.length - 1];
      if (ev.detail >= 2 || (last && Math.hypot(q[0] - last[0], q[1] - last[1]) < 3)) return finish();
      draft.pts.push(q); draw(sec); return;
    }
    var t = ev.target, e0 = itemAt(ev);
    if (t._ln !== undefined && t.closest('.rl-ed-ov') && (t._pt !== undefined || !e0 || e0.getAttribute('data-rl-ed') !== 'txt')) {   // the line (its bend points first; words before the line)
      select(null); selLine = { sec: sec, i: t._ln }; snap();
      var Ls = lines(sec);
      if (ev.detail >= 2) {   // double-click: remove a bend / add a bend
        if (t._pt !== undefined) { if (Ls[t._ln].length > 2) Ls[t._ln].splice(t._pt, 1); }
        else { var L = Ls[t._ln], bi = 0, bd = 1e9; for (var j = 1; j < L.length; j++) { var d = segD(p, L[j - 1], L[j]); if (d < bd) { bd = d; bi = j; } } L.splice(bi, 0, p); }
        setLines(sec, Ls); changed(); msg(HINT.move); return;
      }
      drag = { kind: t._pt !== undefined ? 'pt' : 'line', sec: sec, i: t._ln, j: t._pt, p0: p, L0: JSON.parse(JSON.stringify(Ls)) };
      drawAll(); msg(t._pt !== undefined ? 'Bend point: drag it (hold Shift for any position)' : 'Line selected: drag to move, Delete to remove'); return;
    }
    var e = e0;
    if (e) { select(e); snap(); var R = rec(e); drag = { kind: 'item', e: e, x: ev.clientX, y: ev.clientY, dx0: R.dx || 0, dy0: R.dy || 0, moved: false }; return; }
    select(null); selLine = null; drawAll();
  }, true);
  function segD(p, a, b) { var vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy); }
  document.addEventListener('pointermove', function (ev) {
    if (mode === 'draw' && draft) { var sec = draft.sec; draft.hover = straight(draft.pts[draft.pts.length - 1], at(sec, ev), ev.shiftKey); draw(sec); return; }
    if (!drag) return;
    ev.preventDefault();
    if (drag.kind === 'item') { var R = rec(drag.e), sc = drag.e._sec; R.dx = +(drag.dx0 + (ev.clientX - drag.x) / sc._w0).toFixed(5); R.dy = +(drag.dy0 + (ev.clientY - drag.y) / sc._V).toFixed(5); drag.moved = true; window.rlEditApply(drag.e); place(); return; }
    if (drag.kind === 'size') { setS(drag.e, drag.s0 * Math.hypot(ev.clientX - drag.c[0], ev.clientY - drag.c[1]) / Math.max(4, drag.d0)); return; }
    var p = at(drag.sec, ev), Ls = JSON.parse(JSON.stringify(drag.L0)), L = Ls[drag.i];
    if (drag.kind === 'pt') {
      var q = p;
      if (!ev.shiftKey) [L[drag.j - 1], L[drag.j + 1]].forEach(function (n) { if (!n) return; if (Math.abs(q[0] - n[0]) < 8) q = [n[0], q[1]]; if (Math.abs(q[1] - n[1]) < 8) q = [q[0], n[1]]; });   // keeps straight lines straight
      L[drag.j] = q;
    } else { var dx = p[0] - drag.p0[0], dy = p[1] - drag.p0[1]; Ls[drag.i] = L.map(function (a) { return [a[0] + dx, a[1] + dy]; }); }
    setLines(drag.sec, Ls); drawAll(); drag.moved = true;
  }, true);
  document.addEventListener('pointerup', function () {
    if (!drag) return;
    var d = drag; drag = null;
    if (!d.moved && d.kind !== 'size') { hist.pop(); return; }
    if (d.kind === 'item' && !E().lines[d.e._sec.id] && window.rlFit) window.rlFit();   // the automatic line follows moved titles
    dirty = true;
  }, true);
  function finish() {
    if (draft && draft.pts.length > 1) { snap(); var Ls = lines(draft.sec); Ls.push(draft.pts); setLines(draft.sec, Ls); msg('Line added · draw another, or press Move'); }
    var s = draft && draft.sec; draft = null; if (s) draw(s);
  }

  // ---------- keys ----------
  addEventListener('keydown', function (ev) {
    if ((ev.metaKey || ev.ctrlKey) && ev.key === 'z') { ev.preventDefault(); undo(); return; }
    if (ev.key === 'PageDown' || ev.key === 'PageUp') { ev.preventDefault(); go(ev.key === 'PageDown' ? 1 : -1); return; }
    if ((ev.metaKey || ev.ctrlKey) && ev.key === 's') { ev.preventDefault(); save(); return; }
    if (mode === 'draw') { if (ev.key === 'Enter') finish(); if (ev.key === 'Escape') { var s = draft && draft.sec; draft = null; if (s) draw(s); } return; }
    if (ev.key === 'Escape') { select(null); selLine = null; drawAll(); return; }
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && selLine) { ev.preventDefault(); snap(); var Ls = lines(selLine.sec); Ls.splice(selLine.i, 1); setLines(selLine.sec, Ls); selLine = null; changed(); msg('Line removed'); return; }
    if (!sel) return;
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); snap(); rec(sel).hide = true; sel.style.setProperty('clip-path', 'inset(50%)'); sel.style.setProperty('pointer-events', 'none'); select(null); msg('Deleted · Undo brings it back'); return; }
    if (ev.key === '+' || ev.key === '=' || ev.key === '-') { if (sel.getAttribute('data-rl-ed') !== 'pic') return; ev.preventDefault(); snap(); setS(sel, (rec(sel).s || 1) * (ev.key === '-' ? 0.95 : 1.05)); return; }
    var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (k) { ev.preventDefault(); snap(); var R = rec(sel), n = ev.shiftKey ? 10 : 1, sc = sel._sec; R.dx = +((R.dx || 0) + k[0] * n / sc._w0).toFixed(5); R.dy = +((R.dy || 0) + k[1] * n / sc._V).toFixed(5); window.rlEditApply(sel); place(); }
  });
})();
