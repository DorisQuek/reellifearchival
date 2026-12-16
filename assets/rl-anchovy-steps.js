/* Anchovy M, 16 Dec: show every sub-step at once beside the drawing (photo, title, text), like Boat, instead of revealing them on hover */
(function () {
  if (window.innerWidth < 751) return;
  // which sub-step and photo each figure in the drawing used to reveal (from the page's own hover links)
  var html = document.documentElement.innerHTML, re = /\["comp-(\w+)", "comp-(\w+)", "variants-\w+", "AddState"\]/g, m, link = {};
  while ((m = re.exec(html))) { if (m[1] === m[2]) continue; (link[m[1]] = link[m[1]] || {})[m[2]] = 1; }
  var secs = [];
  [].forEach.call(document.querySelectorAll('main section'), function (sec) {
    var steps = [], hots = [];
    Object.keys(link).forEach(function (h) {
      var he = document.getElementById('comp-' + h); if (!he || !sec.contains(he)) return;
      var box = null, photo = null;
      Object.keys(link[h]).forEach(function (t) {
        var te = document.getElementById('comp-' + t); if (!te) return;
        if (te.querySelector('.wixui-rich-text') || te.classList.contains('wixui-rich-text')) { if (!box && te.querySelectorAll('.wixui-rich-text').length >= 2) box = te; }
        else if (te.querySelector('img') && !photo) {
          var shared = Object.keys(link).some(function (o) { return o !== h && link[o][t]; });
          if (!shared) photo = te;
        }
      });
      if (box) { steps.push({ box: box, photo: photo }); hots.push(he); }
    });
    if (steps.length < 2) return;
    steps.sort(function (a, b) { return a.box.compareDocumentPosition(b.box) & 4 ? -1 : 1; });   // page order = process order
    secs.push({ sec: sec, steps: steps, hots: hots });
  });
  if (!secs.length) return;
  var st = document.createElement('style');
  st.textContent = '@media (min-width:751px){.rl-subs{position:absolute;z-index:3;display:flex;flex-direction:column;gap:16px;color:#323232}' +
    '.rl-sub{display:grid;grid-template-columns:62px minmax(0,1fr);gap:14px;align-items:start}' +
    '.rl-sub .ph{width:62px;aspect-ratio:2/3;overflow:hidden;background:#f3f3f3}.rl-sub .ph img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.rl-sub h4{margin:0 0 4px;font:400 17px/1.25 "times new roman",times,serif;color:#323232}' +
    '.rl-sub{transition:opacity .35s,color .35s}.rl-sub .ph img{transition:filter .35s,opacity .35s}.rl-subs.play .rl-sub:not(.on){color:#9b9b9b}.rl-subs.play .rl-sub:not(.on) h4,.rl-subs.play .rl-sub:not(.on) p{color:#9b9b9b}.rl-subs.play .rl-sub:not(.on) .ph img{filter:grayscale(1);opacity:.45}' +
    '.rl-sub p{margin:0;font:400 12.5px/1.5 helvetica-w01-roman,"Helvetica Neue",Helvetica,Arial,sans-serif;text-align:justify;color:#323232}}' +
    '@media (min-width:751px){' + secs.map(function (s) { return s.steps.map(function (x) { return '#' + x.box.id + (x.photo ? ',#' + x.photo.id : ''); }).concat(s.hots.map(function (h) { return '#' + h.id; })).join(','); }).join(',') +
    '{opacity:0!important;visibility:hidden!important;pointer-events:none!important}}';
  document.head.appendChild(st);
  secs.forEach(function (s) {
    var col = document.createElement('div'); col.className = 'rl-subs';
    s.steps.forEach(function (x) {
      var t = x.box.querySelectorAll('.wixui-rich-text'), d = document.createElement('div'); d.className = 'rl-sub';
      var img = x.photo && x.photo.querySelector('img');
      d.innerHTML = '<div class="ph">' + (img ? '<img alt="" src="' + img.getAttribute('src') + '" style="object-position:' + (img.style.objectPosition || 'center') + '">' : '') + '</div><div><h4></h4><p></p></div>';
      d.querySelector('h4').textContent = t[0].textContent.trim();
      d.querySelector('p').textContent = t[1] ? t[1].textContent.trim() : '';
      col.appendChild(d);
    });
    if (getComputedStyle(s.sec).position === 'static') s.sec.style.position = 'relative';
    s.sec.appendChild(col); s.col = col;
  });
  // light up the sub-step the drawing is showing; the others go grey. FR: for each step, the sub-step shown in each 1-second frame (-1 = none)
  var FR = { 'comp-lxj3r7k3': [1, 0, 2], 'comp-lxq5wuys': [0, 1, 2], 'comp-lxq6tmt0': [2, 1, 0], 'comp-lxqbeni9': [-1, 2, 3, 1, 0],
    'comp-lxrf1xcj': [2, 3, 0, 1], 'comp-lxqdcvkc': [1, 3, 0, 2], 'comp-lxrddc4c': [0, 1, 2], 'comp-lxre9yo9': [1, 0, 2] };
  secs.forEach(function (s) {
    var fr = FR[s.sec.id]; if (!fr) return;
    var gif = [].filter.call(s.sec.querySelectorAll('img'), function (i) { return /\.gif/.test(i.getAttribute('src') || '') && i.getBoundingClientRect().width > 300; })[0];
    if (!gif) return;
    var base = gif.getAttribute('src').split('?')[0], rows = s.col.children, tick = null, n = 0;
    function show(k) { var w = fr[k % fr.length]; [].forEach.call(rows, function (r, j) { r.classList.toggle('on', w === j); }); s.col.classList.toggle('play', w >= 0); }
    var frames = null, cv = null, k = 0, live = false;
    function draw() { var f = frames[k % frames.length]; var g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(f.b, 0, 0); show(k); }
    function loop() { if (!live) return; draw(); tick = setTimeout(function () { k++; loop(); }, frames[k % frames.length].d); }
    function start() {
      clearTimeout(tick); clearInterval(tick); live = true; k = 0;
      if (window.ImageDecoder) {   // play the drawing's frames here, so the words change at exactly the same moment
        if (frames) { loop(); return; }
        fetch(base).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
          var dec = new ImageDecoder({ data: buf, type: 'image/gif' });
          return dec.tracks.ready.then(function () {
            var n = dec.tracks.selectedTrack.frameCount, out = [], i = 0;
            function next() { if (i >= n) return out; return dec.decode({ frameIndex: i }).then(function (r) { var im = r.image, d = (im.duration || 1e6) / 1000; return createImageBitmap(im).then(function (b) { im.close(); out.push({ b: b, d: d }); i++; return next(); }); }); }
            return next();
          });
        }).then(function (fs) {
          frames = fs; cv = document.createElement('canvas'); cv.width = fs[0].b.width; cv.height = fs[0].b.height;
          var cs = getComputedStyle(gif); cv.style.cssText = 'display:block;width:100%;height:100%;object-fit:' + cs.objectFit + ';object-position:' + cs.objectPosition;
          gif.style.visibility = 'hidden'; gif.style.position = 'absolute'; gif.parentNode.insertBefore(cv, gif);
          if (live) loop();
        }).catch(function () { frames = null; gifStart(); });
      } else gifStart();
    }
    function gifStart() {   // older browsers: restart the drawing and keep time with it
      clearInterval(tick); gif.removeAttribute('srcset');
      gif.onload = function () { gif.onload = null; var j = 0; show(0); clearInterval(tick); tick = setInterval(function () { show(++j); }, 1000); };
      gif.src = base + '?p=' + (++n);
    }
    function stop() { live = false; clearTimeout(tick); clearInterval(tick); s.col.classList.remove('play'); }
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.intersectionRatio >= 0.5) start(); else if (e.intersectionRatio < 0.2) stop(); }); }, { threshold: [0, 0.2, 0.5] }).observe(s.sec);
  });
  // keep the column beside the step title, below its number, wherever the page has moved things
  function place() {
    secs.forEach(function (s) {
      var sr = s.sec.getBoundingClientRect(), b = s.steps[0].box.getBoundingClientRect();
      var title = [].filter.call(s.sec.querySelectorAll('.wixui-rich-text'), function (e) { var r = e.getBoundingClientRect(); return r.width < 60 && r.height > 60; })[0];
      var top = title ? title.getBoundingClientRect().top - sr.top + 40 : b.top - sr.top;
      s.col.style.left = (b.left - sr.left) + 'px'; s.col.style.top = top + 'px';
      s.col.style.width = Math.min(440, sr.right - b.left - 40) + 'px';
    });
  }
  place(); addEventListener('load', function () { place(); setTimeout(place, 800); setTimeout(place, 2000); });
  var tm; addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(place, 500); });
})();
