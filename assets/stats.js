// Visitor statistics (3 Dec 2026, Ahmed: «كيف أعرف إحصائيات الدخول على نادي اللغة الإنجليزية»).
// Cloudflare Web Analytics: free, no cookies, no personal data, no consent banner needed.
// Token set 3 Dec 2026 (site ahmedchoices.com in Ahmed's Cloudflare account).
// Loaded by assets/gate.js (every main-club page), kids/index.html and welcome.html. NOT in the Android app build
// (build_app.py writes its own gate.js) and NOT on the teacher pages.
(function(){
  var TOKEN = 'fdc99239f63541cc8dfadaf2b90ffcef'; // Cloudflare Web Analytics site token (public by design)
  if (!TOKEN || window.__clubStats) return;
  try {
    var h = location.hostname;
    // count only the real site, not local tests or previews
    if (h !== 'ahmedchoices.com' && h !== 'www.ahmedchoices.com' && h !== 'mrgmdi22-prog.github.io') return;
    window.__clubStats = 1;
    var s = document.createElement('script');
    s.type = 'module';
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN, spa: false }));
    document.head.appendChild(s);
  } catch (e) {}
})();
