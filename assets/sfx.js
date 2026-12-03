// Soft sound effects for the whole site (synthesised with Web Audio, no files):
// a light tap on every button or link, a bright chime for a right answer, a gentle low tone for a wrong one,
// and one 🔊 switch (bottom-left) that turns all page sounds on or off. Spoken words are never muted.
// Typesetting for the whole site (23 Nov 2026, Ahmed: text broke badly inside frames on phones with large text):
// no single word or emoji left alone on the last line of a paragraph, and short titles/buttons split into even lines.
(function(){
  try { var s = document.createElement('style'); s.id = 'clubType';
    s.textContent = 'html{text-wrap:pretty}h1,h2,h3,h4,h5,figcaption,label,button,small{text-wrap:balance}';
    (document.head || document.documentElement).appendChild(s); } catch (e) {}
})();
// Pictures for new emoji that old devices cannot show (assets/emoji.js, 3 Dec 2026).
(function(){
  try { var me = document.currentScript && document.currentScript.src;
    if (me) { var e = document.createElement('script'); e.src = new URL('emoji.js?v=1', me).href; (document.head || document.documentElement).appendChild(e); } } catch (x) {}
})();
// Register the app's service worker (assets/../sw.js) so the site can be installed and opened offline.
(function(){
  try {
    var me = document.currentScript && document.currentScript.src;
    if (me && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register(new URL('../sw.js', me).href, { scope: new URL('../', me).pathname }).catch(function(){});
    }
  } catch (e) {}
})();
// On Android, voices and sounds work best in Google Chrome. In other Android browsers (Samsung Internet,
// in-app browsers, etc.) offer a one-tap "open in Chrome" link; it does nothing on iPhone or in Chrome itself.
(function(){
  try {
    var ua = navigator.userAgent;
    if (!/Android/i.test(ua)) return;
    var chrome = /Chrome\/\d+/.test(ua) && !/SamsungBrowser|; wv\)|EdgA|OPR|YaBrowser|MiuiBrowser|HuaweiBrowser|HeyTapBrowser|UCBrowser|FB_IAB|FBAN|FBAV|Instagram|Snapchat|Line\/|GSA\//.test(ua);
    if (chrome) return;
    try { if (sessionStorage.getItem('club-chrome-tip')) return; } catch (e) {}
    var app = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    var url = location.href.replace(/^https?:\/\//, '');
    var intent = 'intent://' + url + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent('https://play.google.com/store/apps/details?id=com.android.chrome') + ';end';
    var show = function(){
      if (!document.body || document.getElementById('chromeTip')) return;
      var d = document.createElement('div'); d.id = 'chromeTip'; d.setAttribute('role', 'note');
      d.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(68px + env(safe-area-inset-bottom,0px));z-index:1001;max-width:520px;margin:0 auto;background:#fff;color:#1E1B3A;border:2px solid #5B2EFF;border-radius:18px;padding:12px 14px;box-shadow:0 14px 30px -14px rgba(30,27,58,.55);font:600 16px/1.6 Tajawal,"Segoe UI",Tahoma,sans-serif;direction:rtl;text-align:right';
      d.innerHTML = '<b style="display:block;font-size:17px">🔊 لتعمل الأصوات والنطق جيداً</b>' +
        (app ? 'احذف هذا التطبيق، ثم ثبّته من جديد من متصفح <b>Google Chrome</b>.' : 'افتح الموقع في متصفح <b>Google Chrome</b>.') +
        '<div style="display:flex;gap:8px;margin-top:8px"><a href="' + intent + '" style="flex:1;text-align:center;background:#5B2EFF;color:#fff;border-radius:999px;padding:8px 12px;font-weight:800;text-decoration:none">افتح في Chrome</a>' +
        '<button type="button" style="font:inherit;font-weight:700;border:0;background:#eee;border-radius:999px;padding:8px 14px;cursor:pointer">لاحقاً</button></div>';
      d.querySelector('button').onclick = function(){ d.remove(); try { sessionStorage.setItem('club-chrome-tip', '1'); } catch (e) {} };
      document.body.appendChild(d);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
  } catch (e) {}
})();
(function(){
  if (window.clubSfx) return;
  var KEY = 'club-sfx', on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  // Word Quest pages have their own sound system and switch: leave them alone.
  function own(){ return !!document.getElementById('sfxBtn'); }
  if (/\/teacher\.html$/.test(location.pathname)) { window.clubSfx = function(){}; return; }

  // While switched off, sounds that a page makes with Web Audio are not connected to the speakers.
  try {
    var AD = window.AudioDestinationNode, conn = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function(t){
      if (!on && AD && t instanceof AD && !own()) return t;
      return conn.apply(this, arguments);
    };
  } catch (e) {}

  var ctx = null, armed = false, bus = null;
  function ac(){
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch (e) { return null; }
      // one soft output for every effect: a gentle low-pass and a limiter, so nothing ever sounds sharp or loud
      try { var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = .3;
        var cp = ctx.createDynamicsCompressor(); cp.threshold.value = -18; cp.knee.value = 12; cp.ratio.value = 6; cp.attack.value = .003; cp.release.value = .2;
        var mv = ctx.createGain(); mv.gain.value = .9; lp.connect(cp); cp.connect(mv); mv.connect(ctx.destination); bus = lp; } catch (e) { bus = null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function out(c){ return bus || c.destination; }
  // a plucked "marimba / kalimba" note: a warm body plus a short bright tine that dies away quickly
  function pluck(f, t0, v, d){
    var c = ac(); if (!c) return; var T = c.currentTime + t0; d = d || .45;
    [[1, 1, 'sine'], [4.01, .18, 'sine'], [2, .12, 'triangle']].forEach(function(p, i){
      var o = c.createOscillator(), g = c.createGain(); o.type = p[2]; o.frequency.setValueAtTime(f * p[0], T);
      var len = i ? d * .28 : d; g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(v * p[1], T + .006); g.gain.exponentialRampToValueAtTime(.0001, T + len);
      o.connect(g); g.connect(out(c)); o.start(T); o.stop(T + len + .03);
    });
  }
  // a short sweep: bubbles, pops and the soft "boop" for a wrong answer
  function sweep(f1, f2, t0, d, v, type){
    var c = ac(); if (!c) return; var T = c.currentTime + t0, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f1, T); o.frequency.exponentialRampToValueAtTime(f2, T + d * .8);
    g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(v, T + .01); g.gain.exponentialRampToValueAtTime(.0001, T + d);
    o.connect(g); g.connect(out(c)); o.start(T); o.stop(T + d + .03);
  }
  // a muffled low hum with a slight wobble, used only for wrong answers
  function hum(f1, f2, t0, d, v){
    var c = ac(); if (!c) return; var T = c.currentTime + t0, o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(f1, T); o.frequency.linearRampToValueAtTime(f2, T + d);
    lfo.frequency.value = 9; lg.gain.value = f1 * .025; lfo.connect(lg); lg.connect(o.frequency);
    lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 1.2;
    g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(v, T + .02); g.gain.setValueAtTime(v, T + d * .55); g.gain.exponentialRampToValueAtTime(.0001, T + d);
    o.connect(lp); lp.connect(g); g.connect(out(c)); o.start(T); lfo.start(T); o.stop(T + d + .03); lfo.stop(T + d + .03);
  }
  // tiny sparkle (high, very quiet) to decorate happy sounds
  function sparkle(t0, n, v){ for (var i = 0; i < n; i++) pluck(2093 * Math.pow(2, [0, 4, 7, 12, 16][i % 5] / 12), t0 + i * .045, v, .18); }
  var streak = 0, lastGood = 0;
  var rnd = function(a){ return 1 + (Math.random() * 2 - 1) * a; };
  var S = {
    // a soft water-drop "blip", a little different each time
    tap:  function(){ var f = 520 * rnd(.06); sweep(f, f * 1.9, 0, .07, .07); },
    // a happy two-note kalimba "ding-ding"; answering right several times in a row climbs the scale
    good: function(){ var now = Date.now(); streak = now - lastGood < 15000 ? Math.min(streak + 1, 5) : 0; lastGood = now;
      var k = Math.pow(2, [0, 2, 4, 5, 7, 9][streak] / 12), b = 659 * k;
      pluck(b, 0, .16, .5); pluck(b * 1.498, .085, .15, .6); if (streak >= 2) sparkle(.17, 3, .025); },
    // a gentle, rounded "bwoop" going down: clear that it is wrong, never harsh
    // a low, muffled "uh-oh" (two notes falling): clearly different from the bright right-answer chime, still soft
    bad:  function(){ streak = 0; hum(233, 220, 0, .16, .2); hum(175, 150, .17, .34, .2); },
    // a little kalimba fanfare with sparkles
    win:  function(){ [523, 659, 784, 1047].forEach(function(f, i){ pluck(f, i * .09, .15, .55); }); pluck(1319, .38, .12, .9); sparkle(.42, 5, .03); },
    on:   function(){ pluck(784, 0, .12, .35); pluck(1175, .07, .1, .45); }
  };
  // Several sounds in the same moment (a tap that is also a right answer) play only the most important one.
  var RANK = ['tap', 'on', 'good', 'bad', 'win'], pend = null;
  function play(n){
    if (!on || !armed || !S[n]) return;
    if (!pend) { pend = n; setTimeout(function(){ var p = pend; pend = null; try { S[p](); } catch (e) {} }, 0); }
    else if (RANK.indexOf(n) > RANK.indexOf(pend)) pend = n;
  }
  window.clubSfx = play;

  ['pointerdown', 'keydown'].forEach(function(ev){ document.addEventListener(ev, function(){ armed = true; }, true); });
  document.addEventListener('click', function(e){
    if (own()) return;
    var el = e.target.closest && e.target.closest('button,a[href],[role=button],[role=tab],select,summary,label,input[type=checkbox],input[type=radio],.chip');
    if (el && el.id !== 'clubSfxBtn' && !el.disabled) play('tap');
  }, true);

  // Right / wrong answers on pages that had no sounds of their own, recognised by the class each page adds.
  var P = location.pathname, MARK = null;
  if (/\/stories\//.test(P)) MARK = { good: ['ok'], bad: ['no'] };
  else if (/\/(breakfast|conversation-lab|dictionary|syntax-tree-lab|tenses|basics)\.html$/.test(P) || /\/idioms\//.test(P) || /\/kids\//.test(P)) MARK = { good: ['right', 'correct'], bad: ['wrong', 'incorrect'] };
  function watch(){
    if (!MARK || !document.body) return;
    new MutationObserver(function(ms){
      ms.forEach(function(m){
        var c = m.target.classList; if (!c) return;
        var old = ' ' + (m.oldValue || '') + ' ', add = function(k){ return c.contains(k) && old.indexOf(' ' + k + ' ') < 0; };
        if (MARK.bad.some(add)) play('bad'); else if (MARK.good.some(add)) play('good');
      });
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  }

  // The switch.
  function button(){
    if (own() || document.getElementById('clubSfxBtn') || !document.body) return;
    var st = document.createElement('style');
    st.textContent = '#clubSfxBtn{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:998;width:46px;height:46px;border-radius:50%;' +
      'border:1.5px solid #dfe5f1;background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font-size:21px;line-height:1;cursor:pointer;' +
      'box-shadow:0 8px 20px -12px rgba(40,50,90,.5);display:grid;place-items:center;padding:0;transition:transform .15s}' +
      '#clubSfxBtn:hover{transform:translateY(-2px)}#clubSfxBtn:focus-visible{outline:3px solid #6d4aff;outline-offset:3px}' +
      'body.reading #clubSfxBtn{display:none}@media print{#clubSfxBtn{display:none}}';
    document.head.appendChild(st);
    var b = document.createElement('button');
    b.id = 'clubSfxBtn'; b.type = 'button';
    var set = function(){ b.textContent = on ? '🔊' : '🔇'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'الأصوات تعمل — اضغط لإيقافها' : 'الأصوات متوقفة — اضغط لتشغيلها'); b.title = on ? 'إيقاف الأصوات' : 'تشغيل الأصوات'; };
    b.onclick = function(){ on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} set(); if (on) { armed = true; play('on'); } };
    set(); document.body.appendChild(b);
  }
  function ready(){ watch(); button(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();

// 🐢 Listening speed (18 Nov 2026): one choice for the whole club — طبيعي 100% · وسط 75% · بطيء 60% (19 Nov 2026) — kept in localStorage
// `club-rate` and applied to every spoken sentence (each page's own rate × the student's choice). A small button sits
// above the 🔊 switch on pages that speak; its panel also replays the last sentence slowly. Not on the level test
// (it would change the listening part of the test) or the teacher page.
(function(){
  if (window.clubSpeed || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
  var P = location.pathname;
  if (/\/teacher\.html$/.test(P) || /\/level\//.test(P)) return;
  var KEY = 'club-rate', STEPS = [1, .75, .6], NAMES = ['طبيعي', 'وسط', 'بطيء'], f = 1, last = null, shown = false;
  try { f = +localStorage.getItem(KEY) || 1; } catch (e) {}
  if (STEPS.indexOf(f) < 0) f = f >= .9 ? 1 : f >= .7 ? .75 : .6;   // old choices (90/80/70%) move to the nearest level
  window.clubSpeed = function(){ return f; };
  var proto = window.SpeechSynthesis && SpeechSynthesis.prototype, host = proto && proto.speak ? proto : speechSynthesis, orig = host.speak;
  host.speak = function(u){
    try {
      if (u && !u.__club) {
        u.__club = 1;
        var base = u.rate || 1;
        last = { t: u.text, lang: u.lang, voice: u.voice, base: base, pitch: u.pitch };
        if (f !== 1) u.rate = Math.max(.1, Math.min(10, base * f));
      }
      if (!shown) setTimeout(ui, 0);
    } catch (e) {}
    return orig.apply(this, arguments);
  };
  function pct(x){ return Math.round(x * 100) + '%'; }
  var btn, panel;
  function ui(){
    if (shown || !document.body) return; shown = true;
    var st = document.createElement('style');
    st.textContent =
      '#clubRate{position:fixed;left:12px;bottom:calc(66px + env(safe-area-inset-bottom,0px));z-index:999;height:46px;min-width:46px;padding:0 10px;border-radius:23px;' +
      'border:1.5px solid #dfe5f1;background:rgba(255,255,255,.95);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font:800 16px/1 system-ui,sans-serif;color:#1e3a8a;' +
      'box-shadow:0 8px 20px -12px rgba(40,50,90,.5);display:flex;align-items:center;gap:4px;cursor:pointer;direction:ltr}' +
      '#clubRate.slow{background:#e0f2fe;border-color:#7dd3fc}' +
      '#clubRateP{position:fixed;left:12px;bottom:calc(120px + env(safe-area-inset-bottom,0px));z-index:1000;background:#fff;border:1.5px solid #dfe5f1;border-radius:18px;padding:14px;' +
      'box-shadow:0 18px 40px -18px rgba(30,40,90,.55);width:min(330px,calc(100vw - 24px));font-family:Cairo,system-ui,sans-serif;direction:rtl}' +
      '#clubRateP[hidden]{display:none}#clubRateP h4{margin:0 0 4px;font-size:18px;color:#1e3a8a}#clubRateP p{margin:0 0 10px;font-size:15px;color:#5a6482}' +
      '#clubRateP .r{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;direction:rtl}' +
      '#clubRateP .r button{min-height:58px;border-radius:12px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#1e293b;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}' +
      '#clubRateP .r b{font:800 17px Cairo,system-ui,sans-serif}#clubRateP .r small{font:700 14px system-ui,sans-serif;direction:ltr;opacity:.8}' +
      '#clubRateP .r button[aria-pressed=true]{background:#1d6fd1;border-color:#1d6fd1;color:#fff}' +
      '#clubRateP .again{margin-top:10px;width:100%;height:46px;border-radius:12px;border:0;background:#fef3c7;color:#92400e;font:800 16px Cairo,system-ui,sans-serif;cursor:pointer}' +
      '#clubRateP .again[disabled]{opacity:.5;cursor:default}' +
      'body.reading #clubRate,body.reading #clubRateP{display:none}@media print{#clubRate,#clubRateP{display:none!important}}';
    document.head.appendChild(st);
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'clubRate';
    panel = document.createElement('div'); panel.id = 'clubRateP'; panel.hidden = true;
    panel.innerHTML = '<h4>🐢 سرعة الصوت</h4><p>اختر سرعة أبطأ إن كان الكلام سريعاً عليك. تبقى سرعتك في كل أقسام النادي.</p>' +
      '<div class="r">' + STEPS.map(function(x, i){ return '<button type="button" data-r="' + x + '"><b>' + NAMES[i] + '</b><small>' + pct(x) + '</small></button>'; }).join('') + '</div>' +
      '<button type="button" class="again">🔁 أعد آخر جملة ببطء <bdi dir="ltr">60%</bdi></button>';
    btn.onclick = function(e){ e.stopPropagation(); panel.hidden = !panel.hidden; paint(); };
    panel.onclick = function(e){ e.stopPropagation(); };
    panel.querySelectorAll('[data-r]').forEach(function(b){ b.onclick = function(){
      f = +b.dataset.r; try { localStorage.setItem(KEY, String(f)); } catch (e) {} paint();
      if (last) again(f);
    }; });
    panel.querySelector('.again').onclick = function(){ again(.6); };
    document.addEventListener('click', function(){ if (!panel.hidden) panel.hidden = true; });
    document.body.appendChild(btn); document.body.appendChild(panel); paint();
  }
  function again(x){
    if (!last) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(last.t); u.__club = 1;
      if (last.lang) u.lang = last.lang; if (last.voice) u.voice = last.voice; if (last.pitch) u.pitch = last.pitch;
      u.rate = Math.max(.1, last.base * x);
      orig.call(speechSynthesis, u);
    } catch (e) {}
  }
  function paint(){
    if (!btn) return;
    btn.innerHTML = '<span aria-hidden="true">🐢</span><span>' + pct(f) + '</span>';
    btn.classList.toggle('slow', f < 1);
    btn.setAttribute('aria-label', 'سرعة الصوت ' + pct(f) + ' — اضغط لتغييرها'); btn.title = 'سرعة الصوت';
    panel.querySelectorAll('[data-r]').forEach(function(b){ b.setAttribute('aria-pressed', +b.dataset.r === f); });
    panel.querySelector('.again').disabled = !last;
  }
  // pages that speak show the button from the start (inline scripts mention speech); others only after the first sentence
  function check(){
    if (/\/honor\.html$/.test(P)) return;   // registration/board: only after it actually speaks
    var s = document.scripts, i;
    for (i = 0; i < s.length; i++) if (!s[i].src && /SpeechSynthesisUtterance/.test(s[i].textContent)) { ui(); return; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
})();
