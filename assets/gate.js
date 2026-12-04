// First-visit gate (3 Dec 2026, public club without registration): a new visitor is sent once to welcome.html,
// which asks only the name we call him by (localStorage `club-name`), then back to the page he wanted.
// Visitors who registered under the old honor board (club-reg / club-player) are never asked again.
(function(){
  // English accent switch (assets/accent.js): British / American voice for every spoken sentence.
  try { var meA = document.currentScript && document.currentScript.src;
    if (meA && !window.ClubAccent) { var sa = document.createElement('script'); sa.src = new URL('accent.js?v=2', meA).href; document.head.appendChild(sa); } } catch (e) {}
  // Load the site-wide sound effects on every page (assets/sfx.js).
  try { var me0 = document.currentScript && document.currentScript.src;
    if (me0) { var sx = document.createElement('script'); sx.src = new URL('sfx.js?v=14', me0).href; document.head.appendChild(sx); } } catch (e) {}
  // Visitor statistics (assets/stats.js: inactive until the Cloudflare token is set).
  try { var me00 = document.currentScript && document.currentScript.src;
    if (me00) { var sy = document.createElement('script'); sy.src = new URL('stats.js?v=2', me00).href; document.head.appendChild(sy); } } catch (e) {}
  // Kids Club way back (3 Dec 2026, Ahmed: «ضع أيقونة شبل صغيرة في موقع الكبار لتساعد الطفل للعودة إلى نادي البراعم»):
  // a round lion-cub icon (the Kids Club app icon) floating on the left edge → kids/.
  // ONLY on the club home page (3 Dec 2026, Ahmed: «فقط في الصفحة الرئيسية… بمجرد ما يدخل الشاب إلى صفحات الكبار تختفي»).
  try {
    var me1 = document.currentScript && document.currentScript.src;
    var home1 = me1 && new URL('../', me1).pathname, here1 = location.pathname.replace(/index\.html$/, '');
    if (me1 && here1 === home1) {
      var kurl = new URL('../kids/index.html', me1).href, kimg = new URL('icons/kids-192.png?v=2', me1).href;
      var put = function(){
        if (document.getElementById('kdBack')) return;
        var st = document.createElement('style');
        st.textContent = '#kdBack{position:fixed;top:44%;animation:kdBob 3s ease-in-out infinite;left:max(4px,env(safe-area-inset-left,0px));z-index:9990;display:flex;flex-direction:column;align-items:center;text-decoration:none;-webkit-tap-highlight-color:transparent}'
          + '#kdBack img{width:52px;height:52px;border-radius:50%;border:3px solid #fff;box-shadow:0 3px 10px rgba(28,43,74,.28);background:#ffd23f;display:block}'
          + '#kdBack span{margin-top:-7px;background:#FFD23F;border:2px solid #1c2b4a;border-radius:999px;padding:0 7px;font:800 .78rem/1.35 "Tajawal","Segoe UI",Tahoma,sans-serif;color:#1c2b4a;white-space:nowrap}'
          + '@keyframes kdBob{50%{transform:translateY(-6px)}}@media (prefers-reduced-motion:reduce){#kdBack{animation:none}}#kdBack:active img{transform:scale(.92)}@media print{#kdBack{display:none}}';
        document.head.appendChild(st);
        var d = document.createElement('a'); d.id = 'kdBack'; d.href = kurl;
        d.setAttribute('aria-label', 'نادي البراعم: ارجع إلى صفحة الأطفال'); d.title = 'نادي البراعم';
        d.innerHTML = '<img src="' + kimg + '" alt=""><span>البراعم</span>';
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
