// First-visit gate (3 Dec 2026, public club without registration): a new visitor is sent once to welcome.html,
// which asks only the name we call him by (localStorage `club-name`), then back to the page he wanted.
// Visitors who registered under the old honor board (club-reg / club-player) are never asked again.
(function(){
  // Load the site-wide sound effects on every page (assets/sfx.js).
  try { var me0 = document.currentScript && document.currentScript.src;
    if (me0) { var sx = document.createElement('script'); sx.src = new URL('sfx.js?v=12', me0).href; document.head.appendChild(sx); } } catch (e) {}
  var ok = true;
  // Since 3 Dec 2026 the visitor also says شاب / فتاة (`club-g` 'm'|'f'); visitors without it are asked once.
  try { ok = !!(localStorage.getItem('club-g') && (localStorage.getItem('club-name') || localStorage.getItem('club-reg') || localStorage.getItem('club-player'))); } catch (e) { ok = true; }
  if (ok || /[?&]demo\b/.test(location.search)) return;
  var me = document.currentScript && document.currentScript.src;
  if (!me) return;
  document.documentElement.style.visibility = 'hidden';
  var next = location.pathname + location.search + location.hash;
  location.replace(new URL('../welcome.html?next=' + encodeURIComponent(next), me).href);
})();
