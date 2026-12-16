/* Home: "the team" credits as horizontal lines, names A–Z, "name . name . name" */
(function () {
  var LISTS = [['Anchovy', 'comp-m4gmsneu', 'comp-m7ecvoqh'],
               ['Boat-making', 'comp-m7ecwfmk', 'comp-m4grrikb'],
               ['Charcoal', 'comp-mkxl8vzn', 'comp-mkxl8vwd']];
  function run() {
    var title = document.getElementById('comp-m4gmxxjx');
    if (!title || document.querySelector('.rl-team')) return;
    var sec = title.closest('section');
    var rows = LISTS.map(function (L) {
      var box = document.getElementById(L[1]);
      if (!box) return '';
      var seen = {}, names = box.innerText.split('\n').map(function (s) {
        return s.replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();
      }).filter(function (s) { if (!s || seen[s.toLowerCase()]) return false; seen[s.toLowerCase()] = 1; return true; });
      names.sort(function (a, b) { return a.localeCompare(b, 'en', { sensitivity: 'base' }); });
      box.style.setProperty('display', 'none', 'important');
      var lab = document.getElementById(L[2]); if (lab) lab.style.setProperty('display', 'none', 'important');
      var txt = names.length === 1 && /to be filled/i.test(names[0]) ? names[0]
        : names.map(function (n) { return '<span class="rl-nm">' + n + '</span>'; }).join('<span class="rl-dot"> . </span>');
      return '<div class="rl-trow"><h4>' + L[0] + '</h4><p>' + txt + '</p></div>';
    }).join('');
    var d = document.createElement('div');
    d.className = 'rl-team';
    d.innerHTML = '<div class="rl-thead"><small>Full credit to</small><span>Our Creative Archivist</span></div>' + rows;
    ['comp-m4gmxxjx', 'comp-m4gmsnek'].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.setProperty('visibility', 'hidden', 'important'); });
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    sec.appendChild(d);
    function place() {
      var sr = sec.getBoundingClientRect(), tr = title.getBoundingClientRect();
      var top = Math.round(tr.top - sr.top);
      var lx = Math.round(Math.max(24, Math.min(tr.left - sr.left, sr.width * 0.08)));
      d.style.top = top + 'px';
      d.style.left = lx + 'px';
      d.style.width = Math.min(sr.width - 2 * lx, 1100) + 'px';
      var h = top + d.offsetHeight + 96;
      sec.style.setProperty('height', h + 'px', 'important');
      sec.style.setProperty('min-height', h + 'px', 'important');
      [].forEach.call(sec.children, function (k) { if (k !== d) k.style.setProperty('min-height', '0', 'important'); });
    }
    place();
    addEventListener('resize', place);
    addEventListener('load', place);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
