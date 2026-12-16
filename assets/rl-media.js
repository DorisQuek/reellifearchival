/* Reel-life Archival — lighter media.
   1. Big animated drawings as small looping films.
   Each former GIF is now <img src="media/gifv/NAME.jpg" data-gifv="media/gifv/NAME.mp4">:
   the <img> keeps the drawing's first frame, so every box, crop and page script stays as before.
   When the drawing comes near the screen, its film plays in a sealed layer (shadow DOM, so
   rl-fit / rl-steps never mistake it for a page film) laid exactly over the <img>, and loops.
   2. Films marked <video data-rl-inview>: they load and play only near the screen, and pause away from it. */
(function () {
  var vids = [].slice.call(document.querySelectorAll('video[data-rl-inview]'));
  if (vids.length && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { v.muted = true; v.playsInline = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { rootMargin: '400px 0px 400px 0px' });
    vids.forEach(function (v) { vio.observe(v); });
  } else vids.forEach(function (v) { v.muted = true; v.play(); });
})();
(function () {
  var imgs = [].slice.call(document.querySelectorAll('img[data-gifv]'));
  if (!imgs.length || !document.head.attachShadow) return;
  var CSS = ':host{all:initial;position:absolute;display:block;pointer-events:none;overflow:hidden}' +
    'video{display:block;width:100%;height:100%;opacity:0;transition:opacity .2s}video.on{opacity:1}';
  var list = imgs.map(function (img) {
    var host = document.createElement('span');
    host.className = 'rl-gifv-layer'; host.setAttribute('aria-hidden', 'true');
    var root = host.attachShadow({ mode: 'open' });
    var st = document.createElement('style'); st.textContent = CSS; root.appendChild(st);
    var v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('loop', '');
    v.disablePictureInPicture = true;
    v.addEventListener('playing', function () { v.classList.add('on'); });
    root.appendChild(v);
    img.parentNode.insertBefore(host, img.nextSibling);
    return { img: img, host: host, v: v, near: false };
  });
  function px(n) { return n + 'px'; }
  function sync(s) {
    var i = s.img, h = s.host.style;
    if (!i.isConnected) { h.display = 'none'; return; }
    if (s.host.previousSibling !== i) i.parentNode.insertBefore(s.host, i.nextSibling);   // a script moved the picture
    if (!i.offsetParent && getComputedStyle(i).position !== 'fixed') { h.display = 'none'; return; }
    var cs = getComputedStyle(i), pl = parseFloat(cs.paddingLeft) || 0, pt = parseFloat(cs.paddingTop) || 0;
    var w = i.clientWidth - pl - (parseFloat(cs.paddingRight) || 0), ht = i.clientHeight - pt - (parseFloat(cs.paddingBottom) || 0);
    h.display = 'block';
    h.left = px(i.offsetLeft + i.clientLeft + pl); h.top = px(i.offsetTop + i.clientTop + pt);
    h.width = px(w); h.height = px(ht);
    h.borderRadius = cs.borderRadius; h.opacity = cs.opacity; h.filter = cs.filter; h.visibility = cs.visibility;
    h.mixBlendMode = cs.mixBlendMode; h.zIndex = cs.zIndex === 'auto' ? '' : cs.zIndex;
    s.v.style.objectFit = cs.objectFit; s.v.style.objectPosition = cs.objectPosition;
  }
  function syncAll() { list.forEach(function (s) { if (s.near) sync(s); }); }
  // films come in a few sizes (data-gifv-w: long sides in px, the last = NAME.mp4). Browsers shrink films
  // more roughly than pictures, so thin lines need a film close to the size it is shown at on this screen.
  function pick(s) {
    var i = s.img, ws = (i.getAttribute('data-gifv-w') || '').split(' ').map(Number).filter(Boolean);
    var base = i.getAttribute('data-gifv');
    if (ws.length < 2) return base;
    var w = i.clientWidth, h = i.clientHeight, nw = i.naturalWidth || w, nh = i.naturalHeight || h;
    if (!w || !h) return base;
    var fit = getComputedStyle(i).objectFit, k = fit === 'cover' ? Math.max(w / nw, h / nh) : Math.min(w / nw, h / nh);
    var long = fit === 'fill' ? Math.max(w, h) : Math.max(nw, nh) * k;
    var r = i.getBoundingClientRect(), sc = Math.max(r.width, r.height) / Math.max(i.offsetWidth, i.offsetHeight) || 1;   // scaled / turned by the page
    var need = long * sc * (window.devicePixelRatio || 1);
    // the largest film not more than 10% bigger than shown: browsers enlarge films smoothly,
    // but shrinking one more than that makes thin lines break up
    var pickW = ws[0];
    for (var j = 0; j < ws.length; j++) if (ws[j] <= need * 1.1) pickW = ws[j];
    return pickW === ws[ws.length - 1] ? base : base.replace(/\.mp4$/, '-' + pickW + '.mp4');
  }
  function load(s) {
    var src = pick(s), want = src.split('/').pop(), now = (s.v.getAttribute('src') || '').split('/').pop();
    if (want === now) return;
    var big = function (n) { var m = /-(\d+)\.mp4$/.exec(n); return m ? +m[1] : 1e9; };
    if (now && big(want) < big(now)) return;   // never step down to a smaller film while it plays
    var t = s.v.currentTime || 0;
    s.v.src = src; s.v.preload = 'auto';
    if (t) s.v.addEventListener('loadedmetadata', function () { try { s.v.currentTime = t; } catch (e) {} }, { once: true });
  }
  function wake(s) {
    if (!s.img.complete) { s.img.addEventListener('load', function () { if (s.near) wake(s); }, { once: true }); return; }   // its shape first
    sync(s); load(s);
    var p = s.v.play(); if (p && p.catch) p.catch(function () {});   // phone in low-power mode: the still frame stays
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var s = list.filter(function (x) { return x.img === e.target; })[0]; if (!s) return;
        s.near = e.isIntersecting;
        if (s.near) wake(s); else s.v.pause();
      });
    }, { rootMargin: '600px 0px 600px 0px' });
    list.forEach(function (s) { io.observe(s.img); });
  } else list.forEach(function (s) { s.near = true; wake(s); });
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(syncAll);
    list.forEach(function (s) { ro.observe(s.img); });
  }
  var rt; addEventListener('resize', function () { syncAll(); clearTimeout(rt); rt = setTimeout(function () { list.forEach(function (s) { if (s.near && s.v.getAttribute('src')) { load(s); s.v.play().catch(function () {}); } }); }, 400); });
  addEventListener('load', syncAll);
  setInterval(syncAll, 500);   // page scripts move pictures about (full-screen fitting, step layouts)
})();
