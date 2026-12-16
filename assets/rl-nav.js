/* 16 Dec: hovering "R.Archival" in the top bar opens Anchovies / Boat / Charcoal */
(function () {
  // 16 Dec (Doris): the top bar stays on top on every page (the Reimagining Charcoal pages covered it); same rule as rl-fit.js
  if (!document.querySelector('script[src*="rl-fit"]')) {   // (pages with rl-fit.js already have it, and lay out their screens below the bar)
    var hs = document.createElement('style'); hs.textContent = '@media (min-width:751px){header{position:sticky!important;top:0!important;z-index:60!important;background:#fff;min-height:52px!important}}'; document.head.appendChild(hs);
  }
  var a = [].filter.call(document.querySelectorAll('a'), function (x) { return x.textContent.trim() === 'R.Archival'; })[0];
  if (!a) return;
  var c = a.closest('[id^="comp-"]') || a.parentNode; if (c.querySelector('.rl-drop')) return;
  c.classList.add('rl-home');
  var ul = document.createElement('ul'); ul.className = 'rl-drop';
  // 16 Dec (Doris): two levels. An empty href = page not made yet (shown grey, not clickable)
  var L = function (t, h) { return h ? '<a href="' + h + '">' + t + '</a>' : '<span class="rl-none" title="Page not made yet">' + t + '</span>'; };
  var G = [
    ['Anchovies', '/anchovy-trade/', [[['Archive', '/anchovy-trade/'], ['Gallery', '/anchovy-gallery/']], [['Pangkor Living Museum', '/pangkor-living-museum/']]]],
    ['Boat', '/boat-trade/', [[['Archive', '/boat-trade/'], ['Gallery', '/boat-gallery/']], [['Pangkor Living Museum', '/pangkor-living-museum/']]]],
    ['Charcoal', '/charcoal-trade/', [[['Archive', '/charcoal-trade/'], ['Gallery', '/charcoal-gallery/']], [['Reimagining Charcoal', '/reimaginingcharcoal/aboutus/']]]]
  ];
  ul.innerHTML = G.map(function (g) {
    return '<li class="rl-t"><span class="rl-sl">/</span>' + L(g[0], g[1]) + '</li>' + g[2].map(function (row) {
      return '<li class="rl-s"><span class="rl-sl">//</span>' + row.map(function (x) { return L(x[0], x[1]); }).join('<span class="rl-dot"> . </span>') + '</li>';
    }).join('');
  }).join('');
  var here = location.pathname;
  [].forEach.call(ul.querySelectorAll('a'), function (x) { if (x.getAttribute('href') === here) x.setAttribute('aria-current', 'page'); });
  // same size as the small words on the right of the top bar ("Teaching & Learning ..."), on every page
  var small = [].filter.call(document.querySelectorAll('header p, [id$="-pinned-layer"] p, .rl-bar p'), function (x) { return /Teaching/.test(x.textContent); })[0];
  var fs = small ? parseFloat(getComputedStyle(small).fontSize) : 0;
  ul.style.setProperty('font-size', (fs > 6 && fs < 20 ? fs : 10.7) + 'px', 'important');
  c.appendChild(ul);
  // a page that opens with a film: the top bar is see-through over it, white again once you scroll past
  var first = [].filter.call(document.querySelectorAll('main section'), function (x) { return x.offsetHeight; }).sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; })[0];
  var film = first && first.querySelector('video');
  if (film) {
    var set = function () { document.documentElement.classList.toggle('rl-clear', scrollY < first.offsetHeight - 60); };
    set(); addEventListener('scroll', set, { passive: true }); addEventListener('resize', set);
  }
})();

// 16 Dec (Doris): the XL . L . M . S . XS links under "This is why we have creative archival." always show
// (Wix faded them in only when scrolled right to the bottom, which the scroll stops often never reach)
(function () {
  function show() {
    [].forEach.call(document.querySelectorAll('main section a'), function (a) {
      if (!/^(XL|L|M|S|XS)\s*-\s*\S/.test((a.textContent || '').trim())) return;
      var sec = a.closest('section');
      for (var x = a; x && x !== sec; x = x.parentElement) {
        x.style.setProperty('opacity', '1', 'important'); x.style.setProperty('visibility', 'visible', 'important'); x.style.setProperty('transform', 'none', 'important'); x.style.setProperty('clip-path', 'none', 'important');
      }
    });
  }
  show(); setTimeout(show, 800); addEventListener('load', function () { setTimeout(show, 300); });
  var st; addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(show, 60); }, { passive: true });   // Wix hides them again when they come into view
})();

// 16 Dec (Doris): the Boat gallery was exported without the XL . L . M . S . XS links: draw them above the footer
(function () {
  var ROWS = { '/boat-gallery/': [[['XL - Trade', '/boat-trade/']], [['L - Space', '/boat-space/']], [['M - Process', '/boat-process/'], ['M - People', '/boat-people/']], [['S - Hands', '/boat-hands/'], ['S - Tools', '/boat-tools/']], [['XS - Boat and Components', '/boat-components/']]] };
  var R = ROWS[location.pathname];
  var w = [].filter.call(document.querySelectorAll('.wixui-rich-text'), function (e) { return /This is why we have/.test(e.textContent); })[0];
  var sec = w && w.closest('section');
  if (!R || !sec || document.querySelector('.rl-scale')) return;
  var d = document.createElement('nav'); d.className = 'rl-scale';
  d.innerHTML = R.map(function (col) { return '<div class="rl-scol">' + col.map(function (x) { return '<a href="' + x[1] + '">' + x[0] + '</a>'; }).join('') + '</div>'; }).join('<span class="rl-sgt">&gt;</span>');
  var st = document.createElement('style');
  st.textContent = '.rl-scale{position:absolute;left:0;right:0;bottom:8%;z-index:2;display:flex;justify-content:center;align-items:flex-start;gap:28px;padding:0 20px}' +
    '.rl-scol{display:flex;flex-direction:column;align-items:center;gap:14px}' +
    '.rl-scale a{font:400 11px/1.3 helvetica,arial,sans-serif;color:#555;text-decoration:none;padding:8px 18px;border:1px solid transparent;border-radius:20px;white-space:nowrap}' +
    '.rl-scale a:hover{border-color:#555}' +
    '.rl-sgt{font:400 14px/30px helvetica,arial,sans-serif;color:#555}';
  document.head.appendChild(st);
  if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
  sec.appendChild(d);   // inside the closing screen, at its foot
})();
