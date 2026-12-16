/* 16 Dec (Doris): the gallery pages have no Wix top bar: draw the same one (R.Archival + drop-down, UCSI lines) */
(function () {
  if (document.querySelector('.rl-bar')) return;
  var h = document.createElement('header'); h.className = 'rl-bar wixui-header';
  h.innerHTML = '<div class="rl-bar-l"><p class="font_7"><a href="/">R.Archival</a></p></div>' +
    '<div class="rl-bar-r"><p class="font_9">Teaching &amp; Learning Engagement in <b>Architecture &amp; Interior Architecture Programs</b></p>' +
    '<p class="font_9">School of Architecture &amp; Built Environment, UCSI University</p></div>';
  document.body.insertBefore(h, document.body.firstChild);
})();
