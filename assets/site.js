/* Reel-life Archival — local copy of the Wix site.
   Replays what Wix's own scripts did: hover / focus / click states,
   entrance animations, background films, film players, menus. */
(function () {
  var C = window.__RL || { hover: [], focus: [], click: [], enter: [] };
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hover / focus / click states ---------- */
  function bind(list, on, off) {
    list.forEach(function (r) {
      var src = $(r[0]), tgt = $(r[1]) || src, cls = r[2];
      if (!src || !tgt) return;
      src.addEventListener(on, function () { tgt.classList.add(cls); });
      if (off) src.addEventListener(off, function () { tgt.classList.remove(cls); });
    });
  }
  bind(C.hover, 'mouseenter', 'mouseleave');
  bind(C.focus, 'focusin', 'focusout');
  C.click.forEach(function (r) {
    var src = $(r[0]), tgt = $(r[1]) || src;
    if (src && tgt) src.addEventListener('click', function () { tgt.classList.toggle(r[2]); });
  });

  /* ---------- entrance animations ---------- */
  var EASE = {
    backOut: 'cubic-bezier(0.175,0.885,0.32,1.275)',
    sineInOut: 'cubic-bezier(0.445,0.05,0.55,0.95)',
    linear: 'linear'
  };
  function frames(type, dir) {
    if (type === 'TurnIn') {
      var o = { 'bottom-left': ['0% 100%', -90], 'bottom-right': ['100% 100%', 90], 'top-left': ['0% 0%', 90], 'top-right': ['100% 0%', -90] }[dir] || ['0% 100%', -90];
      return [{ opacity: 0, transformOrigin: o[0], transform: 'rotate(' + o[1] + 'deg)' }, { opacity: 1, transformOrigin: o[0], transform: 'rotate(0deg)' }];
    }
    if (type === 'BounceIn') {
      var y = dir === 'bottom' ? '60%' : '-60%';
      return [{ opacity: 0, transform: 'translateY(' + y + ')' }, { opacity: 1, transform: 'translateY(0)', offset: 0.6 }, { transform: 'translateY(' + (dir === 'bottom' ? '-6%' : '6%') + ')', offset: 0.8 }, { opacity: 1, transform: 'translateY(0)' }];
    }
    return [{ opacity: 0 }, { opacity: 1 }];
  }
  var pending = [];
  C.enter.forEach(function (r) {
    var src = $(r[0]), el = $(r[1]) || src;
    if (!src || !el || reduce) return;
    el.style.opacity = '0';
    pending.push({ src: src, el: el, type: r[2], dir: r[3], dur: r[4], delay: r[5], ease: r[6], thr: r[7] });
  });
  if ('IntersectionObserver' in window) {
    pending.forEach(function (p) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.disconnect();
          p.el.style.opacity = '';
          p.el.setAttribute('data-motion-enter', 'done'); // Wix's own paused fade waits for this
          p.el.animate(frames(p.type, p.dir), { duration: p.dur, delay: p.delay, easing: EASE[p.ease] || EASE.sineInOut, fill: 'backwards' });
        });
      }, { threshold: p.thr || 0.15 });
      io.observe(p.src);
    });
  } else pending.forEach(function (p) { p.el.style.opacity = ''; });

  /* ---------- background films (Wix bgVideo) ---------- */
  document.querySelectorAll('[data-video-info]').forEach(function (box) {
    var info = {}; try { info = JSON.parse(box.getAttribute('data-video-info')); } catch (e) {}
    var v = box.querySelector('video'); if (!v) return;
    v.muted = true; v.loop = true; v.playsInline = true;
    var show = function () { v.style.opacity = 1; box.classList.add('rl-playing'); };
    v.addEventListener('playing', show);
    if (info.autoPlay !== false) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) v.play().catch(function () {}); else v.pause(); });
      }, { threshold: 0.05 });
      io.observe(box);
    }
    // the play / pause button Wix draws over a film
    var sec = document.getElementById(info.containerId) || box.closest('section,[id^="comp-"]');
    if (sec) sec.querySelectorAll('[data-testid="play-button"],[data-testid="playButton"],button[aria-label*="Play"],[data-hook="playButton"]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); if (v.paused) v.play(); else v.pause(); });
    });
  });

  /* ---------- Wix galleries that scroll sideways (e.g. Tools Card): next / previous arrows ---------- */
  document.querySelectorAll('.gallery-horizontal-scroll').forEach(function (sc) {
    var gal = sc.closest('[id^="comp-"]'); if (!gal) return;
    var items = [].slice.call(sc.querySelectorAll('.gallery-item-container'));
    if (items.length < 2) return;
    var next = gal.querySelector('.nav-arrows-container[aria-label*="Next"], [data-hook="nav-arrow-next"]');
    var prev = gal.querySelector('.nav-arrows-container[aria-label*="Prev"], [data-hook="nav-arrow-prev"]');
    if (next && !prev) {           // Wix only drew the "next" arrow: add a mirrored "previous" one
      prev = next.cloneNode(true); prev.setAttribute('aria-label', 'Previous Item');
      prev.style.transform = 'scaleX(-1)'; prev.style.left = next.style.right || '23px'; prev.style.right = 'auto'; prev.style.zIndex = 5;
      next.parentElement.insertBefore(prev, next);
    }
    var pos = function (it) { return it.getBoundingClientRect().left - sc.getBoundingClientRect().left + sc.scrollLeft; };
    var at = function () {         // index of the item now in view
      var x = sc.scrollLeft, best = 0;
      items.forEach(function (it, i) { if (Math.abs(pos(it) - x) < Math.abs(pos(items[best]) - x)) best = i; });
      return best;
    };
    var go = function (d) {
      var i = (at() + d + items.length) % items.length;
      sc.scrollTo({ left: pos(items[i]), behavior: 'smooth' });
    };
    var show = function () { if (prev) prev.style.visibility = at() === 0 ? 'hidden' : 'visible'; };
    [[next, 1], [prev, -1]].forEach(function (p) {
      if (p[0]) p[0].addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); go(p[1]); });
    });
    sc.addEventListener('scroll', function () { clearTimeout(sc._t); sc._t = setTimeout(show, 80); });
    show();
  });

  /* ---------- Wix video boxes (interviews): play by themselves when scrolled into view, silent; speaker button for sound ---------- */
  var SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>'
    + '<path class="on" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
    + '<path class="off" d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var allSnd = [];
  document.querySelectorAll('.wixui-video-box').forEach(function (box) {
    var v = box.querySelector('video'); if (!v) return;
    var info = {}; try { info = JSON.parse(box.querySelector('[data-video-info]').getAttribute('data-video-info')); } catch (e) {}
    if (info.autoPlay !== false) return;            // looping background films are handled above
    v._rlAuto = 1; v.loop = false; v.controls = false; v.muted = true; v.playsInline = true; v.preload = 'metadata';   // streams once scrolled to, not all at page open
    var sync = function () { var on = !v.paused; box.setAttribute('data-playing', on ? 'true' : ''); box.classList.toggle('rl-playing', on); if (on) v.style.opacity = 1; };
    v.addEventListener('play', sync); v.addEventListener('pause', sync); v.addEventListener('ended', sync);
    // Wix's own play symbols and sound button: not needed any more
    box.querySelectorAll('[data-testid="play-icon"],[data-testid="vb-audio"]').forEach(function (b) { var c = b.closest('[id^="comp-"]'); (c && c !== box && box.contains(c) ? c : b).style.display = 'none'; });
    var k = document.createElement('button'); k.type = 'button'; k.className = 'rl-snd'; k.setAttribute('aria-label', 'Turn sound on'); k.setAttribute('aria-pressed', 'false'); k.innerHTML = SPK;
    (v.parentElement || box).appendChild(k); allSnd.push([k, v]);
    k.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation(); var on = v.muted;
      allSnd.forEach(function (p) { p[1].muted = true; p[0].setAttribute('aria-pressed', 'false'); p[0].setAttribute('aria-label', 'Turn sound on'); });
      if (on) { v.muted = false; v.play().catch(function () {}); k.setAttribute('aria-pressed', 'true'); k.setAttribute('aria-label', 'Turn sound off'); }
    }, true);
    // a click on the film itself pauses / plays it
    box.addEventListener('click', function (e) { if (e.target.closest('.rl-snd')) return; e.preventDefault(); if (v.paused) v.play().catch(function () {}); else v.pause(); });
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { if (v.ended) v.currentTime = 0; v.play().catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.4 }).observe(box);
  });
  // any other film on the page that is still waiting for a click
  document.querySelectorAll('video').forEach(function (v) {
    if (v._rlAuto || v.autoplay || v.closest('.rlb,.rlg,[data-video-info],[data-rl-player]')) return;
    v._rlAuto = 1; v.muted = true; v.playsInline = true;
    new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) v.play().catch(function () {}); else v.pause(); }); }, { threshold: 0.4 }).observe(v);
  });
  // Wix play symbols drawn as separate layers over a film
  document.querySelectorAll('[data-testid="play-icon"]').forEach(function (b) { var c = b.closest('[id^="comp-"]'); if (c && !c.querySelector('video')) c.style.display = 'none'; });

  /* ---------- film players ---------- */
  document.querySelectorAll('[data-rl-player]').forEach(function (box) {
    box.innerHTML = '';
    var v = document.createElement('video');
    v.src = box.getAttribute('data-rl-player');
    v.controls = true; v.playsInline = true; v.preload = 'metadata';
    if (box.getAttribute('data-rl-poster')) v.poster = box.getAttribute('data-rl-poster');
    if (box.getAttribute('data-rl-autoplay') === '1') { v.muted = true; v.autoplay = true; v.loop = box.getAttribute('data-rl-loop') === '1'; }
    v.style.cssText = 'width:100%;height:100%;object-fit:' + (box.getAttribute('data-rl-fit') || 'contain') + ';background:#000;display:block';
    box.appendChild(v);
  });

  /* ---------- menus: hamburger / expandable / accordion ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-rl-toggle]');
    if (t) { var m = $(t.getAttribute('data-rl-toggle')); if (m) m.classList.toggle('rl-open'); return; }
    // Wix Studio accordion (e.g. Chuah's Transcript): the header button opens its own answer
    var ab = e.target.closest('button[aria-expanded][aria-controls]');
    var li = ab && ab.closest('li[class*="AccordionContainer"]');
    if (li) {
      var base = [].slice.call(li.querySelectorAll('[class*="__accordionContent"]'))[0];
      var tag = base && ([].slice.call(base.classList).filter(function (c) { return /__accordionContent$/.test(c); })[0] || '').replace('__accordionContent', '--isContentHidden');
      var open = ab.getAttribute('aria-expanded') !== 'true';
      var ul = li.parentElement;
      if (!ul._icons) {           // keep Wix's own "−" (open) and "+" (closed) drawings
        ul._icons = {};
        [].slice.call(ul.children).forEach(function (o) {
          var b = o.querySelector('button[aria-expanded]'), ic = b && b.querySelector('[class*="accordionIcon"]');
          if (ic) ul._icons[b.getAttribute('aria-expanded') === 'true' ? 'on' : 'off'] = ic.innerHTML;
        });
      }
      [].slice.call(li.parentElement.children).forEach(function (o) {
        var b = o.querySelector('button[aria-expanded]'), c = o.querySelector('[class*="__accordionContent"]');
        var on = o === li ? open : false;
        if (b) {
          b.setAttribute('aria-expanded', on ? 'true' : 'false');
          var ic = b.querySelector('[class*="accordionIcon"]'), svg = ul._icons[on ? 'on' : 'off'];
          if (ic && svg) ic.innerHTML = svg;
        }
        if (c && tag) c.classList.toggle(tag, !on);
      });
      return;
    }
    var acc = e.target.closest('[data-hook="header"], .wixui-accordion__item-header');
    if (acc) { var item = acc.closest('[id^="comp-"]'); if (item) item.classList.toggle('rl-acc-open'); }
  });
})();
