// Visitor statistics (3 Dec 2026, Ahmed: «كيف أعرف إحصائيات الدخول على نادي اللغة الإنجليزية»).
// Cloudflare Web Analytics: free, no cookies, no personal data, no consent banner needed.
// It stays OFF until the site token is pasted below (Cloudflare → Web Analytics → Add a site → ahmedchoices.com → token).
// Loaded by assets/gate.js (every main-club page), kids/index.html and welcome.html. NOT in the Android app build
// (build_app.py writes its own gate.js) and NOT on the teacher pages.
(function(){
  var TOKEN = ''; // ← paste the Cloudflare Web Analytics token here (a 32-character code)
  if (!TOKEN || window.__clubStats) return;
  try {
    var h = location.hostname;
    // count only the real site, not local tests or previews
    if (h !== 'ahmedchoices.com' && h !== 'www.ahmedchoices.com' && h !== 'mrgmdi22-prog.github.io') return;
    window.__clubStats = 1;
    var s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN, spa: false }));
    document.head.appendChild(s);
  } catch (e) {}
})();
