// First-visit gate (3 Dec 2026, public club without registration): a new visitor is sent once to welcome.html,
// which asks only the name we call him by (localStorage `club-name`), then back to the page he wanted.
// Visitors who registered under the old honor board (club-reg / club-player) are never asked again.
(function(){
  // Load the site-wide sound effects on every page (assets/sfx.js).
  try { var me0 = document.currentScript && document.currentScript.src;
    if (me0) { var sx = document.createElement('script'); sx.src = new URL('sfx.js?v=12', me0).href; document.head.appendChild(sx); } } catch (e) {}
  // Kids Club way back (3 Dec 2026, Ahmed: a child who left نادي البراعم by mistake must find his page again):
  // on a device that has Kids Club progress (kd-me / kd-jr), every main-club page shows a pill «🦁 ارجع إلى نادي البراعم».
  try {
    var kid = localStorage.getItem('kd-me') || localStorage.getItem('kd-jr'), me1 = document.currentScript && document.currentScript.src;
    if (kid && me1 && !sessionStorage.getItem('kd-pill-x')) {
      var kurl = new URL('../kids/index.html', me1).href;
      var put = function(){
        if (document.getElementById('kdBack')) return;
        var st = document.createElement('style');
        st.textContent = '#kdBack{position:fixed;top:calc(8px + env(safe-area-inset-top,0px));left:8px;z-index:9990;display:flex;align-items:center;gap:2px;background:#FFD23F;border:3px solid #1c2b4a;border-radius:999px;box-shadow:2px 3px 0 #1c2b4a;font:800 1.05rem "Tajawal","Segoe UI",Tahoma,sans-serif;direction:rtl}'
          + '#kdBack a{color:#1c2b4a;text-decoration:none;padding:6px 6px 6px 12px;white-space:nowrap}#kdBack button{all:unset;cursor:pointer;color:#1c2b4a;font-size:.95rem;padding:6px 10px 6px 6px;opacity:.7}'
          + '@media print{#kdBack{display:none}}';
        document.head.appendChild(st);
        var d = document.createElement('div'); d.id = 'kdBack';
        d.innerHTML = '<a href="' + kurl + '">🦁 ارجع إلى نادي البراعم</a><button type="button" aria-label="إخفاء">✕</button>';
        d.querySelector('button').onclick = function(){ try { sessionStorage.setItem('kd-pill-x', '1'); } catch (e) {} d.remove(); };
        document.body.appendChild(d);
      };
      if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
    }
  } catch (e) {}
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
