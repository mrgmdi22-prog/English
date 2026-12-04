// 🇬🇧/🇺🇸 English accent switch (4 Dec 2026): one choice for the whole club, kept in localStorage `club-eng` ('us' | 'uk').
// - Voice: every English sentence the site speaks is read with a British (en-GB) or American (en-US) voice.
// - Spelling: story texts (stories/ page) switch between colour/color, neighbour/neighbor ...
// - Button: ClubAccent.mount(el) draws the two-part switch (used at the top of the club home and the Kids Club home).
(function () {
  if (window.ClubAccent) return;
  var KEY = 'club-eng';
  function get() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === 'uk' || v === 'us') return v;
      var old = localStorage.getItem('kd-accent') || localStorage.getItem('tb-accent') || '';   // older per-page choices
      if (/gb|uk/i.test(old)) return 'uk';
    } catch (e) {}
    return 'us';
  }
  var cur = get(), voices = [];
  function lang() { return cur === 'uk' ? 'en-GB' : 'en-US'; }
  function lg(v) { return (v.lang || '').replace('_', '-').toLowerCase(); }
  function loadVoices() { try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; } try { paintAll(); } catch (e) {} }
  var GKEY = 'club-vg';
  function getG() { try { var g = localStorage.getItem(GKEY); return g === 'm' || g === 'f' ? g : ''; } catch (e) { return ''; } }
  var vg = getG();
  var FEM = /female|woman|zira|hazel|susan|samantha|karen|moira|tessa|serena|fiona|victoria|libby|sonia|aria|jenny|michelle|emma|amy|joanna|salli|kimberly|kendra|ivy|nicole|olivia|allison|ava|catherine|heather|linda|eva|jane|natasha|clara|mia|kate|tracy|veena|ellen|zoe/i;
  var MAL = /(^|[^a-z])male|man\b|david|mark|george|daniel|alex|fred|oliver|rishi|guy|ryan|thomas|arthur|brian|matthew|joey|justin|eric|james|richard|ravi|aaron|gordon|lee|liam|christopher|steffan|roger|russell|jorge/i;
  function genderOf(v) {
    var n = (v.name || '') + ' ' + (v.voiceURI || '');
    if (/female/i.test(n) || /#female/i.test(n)) return 'f';
    if (/(^|[^a-z])male/i.test(n) || /#male/i.test(n)) return 'm';
    if (FEM.test(n)) return 'f';
    if (MAL.test(n)) return 'm';
    return '';
  }
  function english() { return voices.filter(function (v) { return lg(v).indexOf('en') === 0; }); }
  function hasBoth(list) { var m = 0, f = 0; list.forEach(function (v) { var g = genderOf(v); if (g === 'm') m = 1; if (g === 'f') f = 1; }); return !!(m && f); }
  function best(list) {
    var good = function (v) { return /google|natural|enhanced|premium|online/i.test(v.name); };
    return list.find(good) || list.find(function (v) { return v.localService; }) || list[0] || null;
  }
  var lastWarn = '';
  function pick() {
    var want = lang().toLowerCase(), en = english(), same = en.filter(function (v) { return lg(v) === want; });
    lastWarn = '';
    if (!vg) return best(same);
    var g1 = same.filter(function (v) { return genderOf(v) === vg; });
    if (g1.length) return best(g1);
    var g2 = en.filter(function (v) { return genderOf(v) === vg; });
    if (g2.length) { lastWarn = 'accent'; return best(g2); }
    lastWarn = 'gender';
    return best(same);
  }

  // Voice: wrap speak() so English utterances get the chosen accent (other languages are left alone).
  if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
    loadVoices();
    setTimeout(loadVoices, 600); setTimeout(loadVoices, 2000);
    try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { speechSynthesis.onvoiceschanged = loadVoices; }
    var proto = window.SpeechSynthesis && SpeechSynthesis.prototype, host = proto && proto.speak ? proto : speechSynthesis, orig = host.speak;
    host.speak = function (u) {
      try {
        if (u && (!u.lang || /^en/i.test(u.lang) || (u.voice && /^en/i.test(u.voice.lang || '')))) {
          var v = pick();
          u.lang = lang();
          if (v) u.voice = v; else if (u.voice && lg(u.voice) !== lang().toLowerCase()) u.voice = null;
        }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
  }

  // Spelling pairs (US → UK). Applied only to reading texts, never to quiz answers.
  var PAIRS = 'color:colour,colors:colours,colored:coloured,colorful:colourful,favorite:favourite,favorites:favourites,neighbor:neighbour,neighbors:neighbours,neighborhood:neighbourhood,' +
    'honor:honour,humor:humour,labor:labour,flavor:flavour,harbor:harbour,rumor:rumour,behavior:behaviour,savior:saviour,vapor:vapour,' +
    'center:centre,centers:centres,theater:theatre,meter:metre,liter:litre,fiber:fibre,' +
    'realize:realise,realized:realised,realizes:realises,recognize:recognise,recognized:recognised,organize:organise,organized:organised,apologize:apologise,apologized:apologised,' +
    'imagine:imagine,traveled:travelled,traveling:travelling,traveler:traveller,canceled:cancelled,modeling:modelling,labeled:labelled,' +
    'gray:grey,mom:mum,moms:mums,cookie:biscuit,cookies:biscuits,candy:sweets,vacation:holiday,vacations:holidays,truck:lorry,trucks:lorries,' +
    'sidewalk:pavement,apartment:flat,apartments:flats,elevator:lift,elevators:lifts,soccer:football,fall:autumn,garbage:rubbish,trash:rubbish,' +
    'gas:petrol,subway:underground,movie:film,movies:films,store:shop,stores:shops,pants:trousers,sneakers:trainers,diaper:nappy,cell:mobile,' +
    'defense:defence,offense:offence,license:licence,gotten:got,program:programme,programs:programmes,pajamas:pyjamas,tire:tyre,tires:tyres,' +
    'jewelry:jewellery,mold:mould,plow:plough,skeptical:sceptical,aluminum:aluminium,curb:kerb,check:cheque,donut:doughnut,' +
    'enrolled:enrolled,fulfill:fulfil,skillful:skilful,sulfur:sulphur,artifact:artefact,catalog:catalogue,dialog:dialogue,analyze:analyse,analyzed:analysed,paralyze:paralyse';
  var US2UK = {}, UK2US = {};
  PAIRS.split(',').forEach(function (p) { var a = p.split(':'); if (a[0] !== a[1]) { US2UK[a[0]] = a[1]; if (!(a[1] in UK2US)) UK2US[a[1]] = a[0]; } });
  // words that exist in both varieties with different meaning/spelling roles are not converted back and forth blindly
  ['check', 'fall', 'store', 'cell', 'gas', 'program', 'programs', 'license', 'trash', 'center', 'centers'].forEach(function (w) { delete US2UK[w]; });
  var RX = /[A-Za-z]+/g;
  function swapWord(w, map) {
    var l = w.toLowerCase(), t = map[l]; if (!t) return w;
    if (w === w.toUpperCase() && w.length > 1) return t.toUpperCase();
    if (w[0] === w[0].toUpperCase()) return t[0].toUpperCase() + t.slice(1);
    return t;
  }
  var store = new WeakMap();     // text node → its original (US) text
  function convertNode(n) {
    var orig = store.has(n) ? store.get(n) : n.nodeValue;
    if (!/[A-Za-z]/.test(orig)) return;
    if (cur === 'uk') {
      var out = orig.replace(RX, function (w) { return swapWord(w, US2UK); });
      if (out !== orig) { store.set(n, orig); n.nodeValue = out; } else if (store.has(n)) { n.nodeValue = orig; store.delete(n); }
    } else if (store.has(n)) { n.nodeValue = store.get(n); store.delete(n); }
  }
  var SELECTORS = ['.story'];   // reading texts only; quizzes, spelling games and word lists keep the original spelling
  function spell(root) {
    (root || document).querySelectorAll(SELECTORS.join(',')).forEach(function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) list.push(n);
      list.forEach(convertNode);
    });
  }
  function watch() {
    if (!document.body || watch.on || !document.querySelector) return;
    if (!/\/stories\//.test(location.pathname)) return;
    watch.on = true;
    var busy = false, mo = new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { busy = false; try { spell(); } catch (e) {} }, 30); });
    mo.observe(document.body, { childList: true, subtree: true });
    spell();
  }

  function set(v) {
    if (v !== 'uk' && v !== 'us') return;
    cur = v;
    try { localStorage.setItem(KEY, v); localStorage.setItem('kd-accent', lang()); localStorage.setItem('tb-accent', lang()); } catch (e) {}
    try { spell(); } catch (e) {}
    paintAll();
    try { window.dispatchEvent(new CustomEvent('club-accent', { detail: { code: v, lang: lang() } })); } catch (e) {}
  }

  function setG(g) {
    vg = g === 'm' || g === 'f' ? g : '';
    try { if (vg) localStorage.setItem(GKEY, vg); else localStorage.removeItem(GKEY); } catch (e) {}
    paintAll();
    try { window.dispatchEvent(new CustomEvent('club-accent', { detail: { code: cur, lang: lang(), gender: vg } })); } catch (e) {}
  }
  function sample() {
    try { var u = new SpeechSynthesisUtterance(cur === 'uk' ? 'Hello! This is British English.' : 'Hello! This is American English.'); u.lang = lang(); u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  }

  // The two-part switch.
  var css = false;
  function addCss() {
    if (css) return; css = true;
    var st = document.createElement('style');
    st.textContent =
      '.accSw{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin:0;font-family:Cairo,Tajawal,system-ui,sans-serif}' +
      '.accSw .accLb{font-weight:800;font-size:1.05rem;color:#1e3a8a}' +
      '.accSw .accBt{display:inline-flex;background:#fff;border:2px solid #cfe0ff;border-radius:999px;padding:4px;direction:ltr;box-shadow:0 6px 16px -10px rgba(30,60,140,.5)}' +
      '.accSw button{border:0;background:transparent;color:#1e3a8a;font:800 1.05rem/1 Cairo,Tajawal,system-ui,sans-serif;min-height:44px;padding:0 18px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}' +
      '.accSw button[aria-pressed=true]{background:#1d6fd1;color:#fff}' +
      '.accSw button:focus-visible{outline:3px solid #ffc21a;outline-offset:2px}' +
      '.accSw .accGv{display:inline-flex;align-items:center;gap:8px}.accSw .accGv[hidden]{display:none}.accSw .accNote{flex-basis:100%;text-align:center;font-weight:700;font-size:.95rem;color:#1e3a8a;direction:rtl}.accSw .accNote.warn{color:#b45309}';
    document.head.appendChild(st);
  }
  function paint(el) {
    el.querySelectorAll('button[data-acc]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.acc === cur)); });
    var n = el.querySelector('.accNote'); if (!n) return;
    var v = pick(), name = cur === 'uk' ? 'البريطانية' : 'الأمريكية';
    if (!('speechSynthesis' in window)) { n.className = 'accNote warn'; n.textContent = 'متصفحك لا يدعم الصوت.'; }
    else if (!voices.length) { n.className = 'accNote'; n.textContent = 'جارٍ تحميل أصوات الجهاز…'; }
    else if (!v) { n.className = 'accNote warn'; n.textContent = 'لا يوجد في جهازك صوت باللكنة ' + name + ' — ستُقرأ الجمل بأقرب صوت إنجليزي متوفر.'; }
    else if (lastWarn === 'accent') { n.className = 'accNote warn'; n.textContent = 'لا يوجد صوت ' + (vg === 'm' ? 'رجل' : 'امرأة') + ' باللكنة ' + name + ' — استُخدم: ' + v.name; }
    else if (lastWarn === 'gender') { n.className = 'accNote warn'; n.textContent = 'لا يوجد في جهازك صوت ' + (vg === 'm' ? 'رجل' : 'امرأة') + ' — استُخدم: ' + v.name; }
    else { n.className = 'accNote'; n.textContent = 'يُقرأ بصوت: ' + v.name; }
    var gv = el.querySelector('.accGv'); if (gv) { gv.hidden = !hasBoth(english()); gv.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.g === vg)); }); }
  }
  function paintAll() { document.querySelectorAll('.accSw').forEach(paint); }
  function mount(el, opts) {
    if (!el) return null; addCss();
    opts = opts || {};
    var box = document.createElement('div'); box.className = 'accSw'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'English accent');
    box.innerHTML = '<span class="accLb">' + (opts.label || 'اللغة الإنجليزية') + '</span><span class="accBt">' +
      '<button type="button" data-acc="uk" title="British English"><span aria-hidden="true">🇬🇧</span> British</button>' +
      '<button type="button" data-acc="us" title="American English"><span aria-hidden="true">🇺🇸</span> American</button></span><span class="accGv" hidden><span class="accLb">الصوت</span><span class="accBt"><button type="button" data-g="m" title="Male voice"><span aria-hidden="true">👨</span> رجل</button><button type="button" data-g="f" title="Female voice"><span aria-hidden="true">👩</span> امرأة</button></span></span><span class="accNote" aria-live="polite"></span>';
    box.querySelectorAll('button[data-g]').forEach(function (b) {
      b.onclick = function () { setG(vg === b.dataset.g ? '' : b.dataset.g); sample(); };
    });
    box.querySelectorAll('button[data-acc]').forEach(function (b) {
      b.onclick = function () {
        set(b.dataset.acc);
        try { var u = new SpeechSynthesisUtterance(cur === 'uk' ? 'Hello! This is British English.' : 'Hello! This is American English.'); u.lang = lang(); u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
      };
    });
    el.appendChild(box); paint(box);
    return box;
  }

  window.ClubAccent = { get: get, set: set, gender: function () { return vg; }, setGender: setG, lang: function () { return lang(); }, mount: mount, spell: spell };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
