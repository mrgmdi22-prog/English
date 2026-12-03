// لوحة الشرف — shared module: computes a student's points from what each tool saved on this device,
// and talks to Firebase (anonymous sign-in for students, Google sign-in for the teacher).
import CONFIG from './firebase-config.js';

const V = '10.12.2';
const BASE = `https://www.gstatic.com/firebasejs/${V}/`;

/* Fair rates (since 4 Nov 2026): one right answer is worth the same in every section of the same level —
   5 for foundation practice, 7 for academic words, reading, conversation, grammar and STEP, 10 in the elite track.
   Each unit/stage/set counts its BEST attempt only, and item lists count each item once, so replaying never farms points.
   On top: مضاعف التسلسل 🔥 (assets/combo.js) — right answers in a row are worth ×1.5 (3rd–4th) and ×2 (5th on). */
export const RULES = [
  { key: 'wq',   label: 'إجابة صحيحة في Word Quest (أفضل محاولة لكل وحدة)', icon: '🗺️', per: 5, max: 500 },
  { key: 'ng',   label: 'إجابة صحيحة في الكلمات العامة', icon: '🌍', per: 5, max: 500 },
  { key: 'mg',   label: 'كلمة أتقنتها في ميدان المفردات', icon: '🏟️', per: 5, max: 900 },
  // 🔗 سلسلة الوحدة (18 Nov 2026): learn → practice → read the unit story in Word Quest / NGSL / AWL = 20 once per unit (wq-chain, ng-chain, aw-chain).
  { key: 'ch',   label: 'سلسلة وحدة مكتملة في الكلمات: تعرّف ← تدرّب ← اقرأ القصة', icon: '🔗', per: 20, max: 129, note: '20 لكل وحدة' },
  { key: 'cq',   label: 'مجموعة كلمات أنهيتها في Core Quest (10 كلمات)', icon: '🧭', per: 50, max: 170, note: '50 نقطة' },
  { key: 'caps', label: 'مرحلة في الكبسولات: ⭐ 6 · ⭐⭐ 10 · ⭐⭐⭐ 14 (7 أسئلة)', icon: '🌟', per: 2, max: 1183, note: 'حتى 14 للمرحلة' },
  // Points of capsule stages earned before 7 Nov 2026 (rate was 5 per right answer, now 2): kept at the old rate, never lost.
  { key: 'capsg', label: 'مراحل الكبسولات قبل تعديل المعدل', icon: '🌟', per: 3, max: 1183, hide: true },
  { key: 'tb',   label: 'إجابة صحيحة في محادثات التأسيس', icon: '🗣️', per: 5, max: 40 },
  { key: 'bf',   label: 'إجابة صحيحة في Breakfast Challenge', icon: '🍳', per: 5, max: 10 },
  { key: 'aw',   label: 'إجابة صحيحة في الكلمات الأكاديمية', icon: '🎓', per: 7, max: 290 },
  { key: 'st',   label: 'إجابة صحيحة في ركن القصص', icon: '📖', per: 7, max: 54 },
  { key: 'lab',  label: 'إجابة صحيحة في مختبر المحادثة', icon: '💬', per: 7, max: 100 },
  { key: 'tn',   label: 'سؤال جديد أجبته صحيحاً في خارطة الأزمنة', icon: '⏳', per: 7, max: 42 },
  { key: 'pv',   label: 'سؤال جديد أجبته صحيحاً في المبني للمجهول', icon: '🔄', per: 7, max: 60 },
  { key: 'im',   label: 'سؤال جديد أجبته صحيحاً في ركن التعبيرات', icon: '🎨', per: 7, max: 52 },
  { key: 'sp',   label: 'سؤال ستيب أجبته صحيحاً (مرة واحدة لكل سؤال)', icon: '📝', per: 7, max: 2600 },
  { key: 'ek',   label: 'إجابة صحيحة في مسار النخبة (B1 فأعلى)', icon: '💎', per: 10, max: 400 },
  { key: 'et',   label: 'إجابة صحيحة في «في المدينة» بمسار النخبة (أفضل محاولة)', icon: '🏙️', per: 10, max: 125 },
  { key: 'ep',   label: 'سؤال جديد حللته في النخبة+ (لوحة النخبة+ المستقلة فقط)', icon: '🚀', per: 15, max: 2000 },
  { key: 'ep2',  label: 'سؤال جديد حللته في قمة C2 بالنخبة+ (لوحة النخبة+ فقط)', icon: '🏔️', per: 25, max: 1000 },
  { key: 'epb',  label: 'إجابة صحيحة ضد زعيم الأسبوع في النخبة+ (لوحة النخبة+ فقط)', icon: '👹', per: 25, max: 2000 },
  { key: 'epx',  label: 'مكافأة السلسلة في النخبة+: +5 من الإجابة الخامسة المتتالية (لوحة النخبة+ فقط)', icon: '🔥', per: 1, max: 1000000, unit: 'نقطة' },
  { key: 'ed',   label: 'إجابة صحيحة في تحدي النخبة اليومي (أول محاولة)', icon: '⚡', per: 10, max: 1500 },
  { key: 'xb',   label: 'مكافأة التسلسل: 3 صحيحة متتالية ×1.5، و5 فأكثر ×2', icon: '🔥', per: 1, max: 1000000, note: 'حتى ضعف النقاط', unit: 'نقطة' },
  { key: 'mb',   label: 'Surprise Me — ثلاثة صناديق في اليوم', icon: '🎁', per: 1, max: 1000000, note: 'حتى 150 للصندوق', unit: 'نقطة' },
  { key: 'lv',   label: 'كل مستوى تتقدّمه بين الاختبار القبلي وأفضل اختبار بعدي', icon: '📈', per: 500, max: 4, note: '500 نقطة' },
  { key: 'lvs',  label: 'كل إجابة صحيحة تزيدها في الاختبار البعدي عن القبلي', icon: '📊', per: 10, max: 32 },
  // عوالم النادي (worlds/): a themed journey through the sections; the world challenge counts its best attempt,
  // and a world's stamp (all its stations + the challenge passed) is worth 50.
  { key: 'wd',   label: 'إجابة صحيحة في تحدي العالم بعوالم النادي (أفضل محاولة لكل عالم)', icon: '🌍', per: 5, max: 100 },
  { key: 'ws',   label: 'ختم عالم في جواز السفر (أنهيت محطاته ونجحت في تحديه)', icon: '🛂', per: 50, max: 10, note: '50 نقطة' },
  // سلسلة الحماس 🔥 (18 Nov 2026): a reward once for each streak title reached (best streak ever): 3, 7, 14, 30, 60 days.
  { key: 'fs',   label: 'ألقاب سلسلة الحماس: 3 أيام 20 · 7 أيام 50 · 14 يوماً 100 · 30 يوماً 200 · 60 يوماً 300', icon: '🔥', per: 1, max: 670, note: 'مرة لكل لقب', unit: 'نقطة' },
  // 🏅 تحدي الأسبوع (18 Nov 2026): 100 once for each week whose 5 tasks were all done (wk-ch). Outside the daily cap.
  { key: 'wc',   label: 'تحدي الأسبوع: 5 مهام من 5 أقسام في عالم الأسبوع', icon: '🏅', per: 100, max: 60, note: '100 لكل أسبوع', unit: 'أسبوع' },
  { key: 'rt',   label: 'كلمة ثبتت في ذاكرتك بالمراجعة المتباعدة (Word Quest والكلمات العامة والأكاديمية)', icon: '🧠', per: 3, max: 1500 }
];
const RATES_V = 2;   // rates version: when it changes, points already earned stay as they were and the new rates apply from then on
export const DAILY_CAP = 900;   // 750 until 4 Nov 2026 (raised with the streak multiplier); 500 until 3 Nov
export const DAILY_CAP_EL = 1200;   // elite students (B1 and above) get a higher daily cap
/* Weekly seasons: a new season starts every Tuesday at 6 am Saudi time; the board shows this season's points.
   Each player's weekly scores are kept in players.wk {week: points}; the top STARS_N of every finished week
   are that week's stars, and the stars list is kept for the whole year (the teacher honours repeat stars). */
export const FOUND_WEEK = 2964;   // the founding season: every point earned before Tuesday 3 Nov 2026 (old accounts count here)
export const FIRST_WEEK = FOUND_WEEK;   // first week with stars: the founding season's top ten are the first stars
export const STARS_N = 10;
export const dayNo = t => Math.floor(((t || Date.now()) + 3 * 3600e3 - 6 * 3600e3) / 864e5);   // a day starts at 6 am Saudi time
export const weekNo = t => Math.floor((dayNo(t) - 5) / 7);                              // day 5 (mod 7) is a Tuesday
/** The Tuesday a season starts, as d/m (Gregorian). */
export function weekLabel(w) { const d = new Date((w * 7 + 5) * 864e5); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1); }
const FREE = new Set(['wc', 'fs', 'mb', 'lv', 'lvs', 'rt', 'ep', 'ep2', 'epb', 'epx']);   // النخبة+ (elite/plus) has no daily cap
/* النخبة+ has its own, separate evaluation (12 Nov 2026): its points (parts.epp) rank students only on the Elite+ board
   and its own weekly stars, and are NOT added to the club's main score, so students at lower levels are not discouraged. */
const EPK = new Set(['ep', 'ep2', 'epb', 'epx']);
export const EP_FIRST_WEEK = 2966;   // Elite+ weekly points are recorded from the season that started Tue 10 Nov 2026
export const EP_STARS_N = 5;
const CAPS = ['space', 'flavor', 'life', 'adventure', 'emotion', 'career', 'nature', 'health', 'sports', 'tech'];

function J(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function N(k) { try { return +(localStorage.getItem(k) || 0) || 0; } catch (e) { return 0; } }

/** Word Quest progress the teacher sees: units with a badge, units tried, streak, words mastered and learnt, last active day. */
function wqStats() {
  const d = new Date(), today = Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5);
  let u = 0, t = 0; for (let n = 1; n <= 50; n++) { const b = N('wq-best-' + n); if (b >= 8) u++; if (b > 0) t++; }
  const srs = J('wq-srs') || {}, ws = Object.keys(srs), m = ws.filter(w => (srs[w] || [])[0] >= 4).length;
  const sk = J('wq-streak') || {}, s = sk.last >= today - 1 ? (sk.n || 0) : 0;
  const day = J('wq-day') || {}, la = Math.max(+day.d || 0, +sk.last || 0);
  return { d: la, g: day.d === today ? (day.n || 0) : 0, k: ws.length, m, s, t, u };
}
/** The student's activity for the teacher: points earned per section today (t) and this week (w), and the points of
 *  each of the last 14 days (h). Raw points (before the daily cap), so the teacher sees the real effort.
 *  Kept on this device only ('act' is not backed up), starting from zero the first time it runs. */
function activity(sec, day, week) {
  let A = J('act'); if (!A || typeof A !== 'object' || !A.ds) A = { day, week, ds: sec, ws: sec, h: {} };
  if (A.day !== day) { A.day = day; A.ds = sec; }
  if (A.week !== week) { A.week = week; A.ws = sec; }
  const diff = base => { const o = {}; Object.keys(sec).forEach(k => { const v = Math.round(sec[k] - (base[k] || 0)); if (v > 0) o[k] = v; }); return o; };
  const t = diff(A.ds), w = diff(A.ws), sum = o => Object.keys(o).reduce((a, k) => a + o[k], 0);
  A.h = A.h || {}; A.h[day] = sum(t); Object.keys(A.h).forEach(d => { if (+d < day - 13 || !A.h[d]) delete A.h[d]; });
  try { localStorage.setItem('act', JSON.stringify(A)); } catch (e) {}
  return { day, week, t, w, h: A.h };
}
/* ---------- سلسلة الحماس 🔥 (18 Nov 2026): one streak for the whole club, kept by DATE ----------
   A day counts («يوم حماس») when the student earns FIRE_MIN points that day (any section, before the daily cap),
   opens a Surprise Me box, or finishes the daily mission of هندسة مساري. The day starts at 6 am like the rest of the site.
   Stored in localStorage `fire` = {d: {day: points}, s: 1} (backed up; merged max-wise, so devices add up).
   No harsh reset: every 7 days in a row earn a shield 🛡️ (2 at most) that covers one missed day by itself. */
export const FIRE_MIN = 30;
export const FIRE_LV = [30, 150, 400];   // light / medium / strong day
export const FIRE_TITLES = [
  { n: 3,  t: 'شرارة', ic: '✨', p: 20 },
  { n: 7,  t: 'شعلة', ic: '🔥', p: 50 },
  { n: 14, t: 'لهب', ic: '☄️', p: 100 },
  { n: 30, t: 'بركان', ic: '🌋', p: 200 },
  { n: 60, t: 'أسطورة الحماس', ic: '👑', p: 300 }
];
function fireLog(day, todayPts) {
  let F = J('fire'); if (!F || typeof F !== 'object' || !F.d) F = { d: {} };
  if (!F.s) {   // first run: the days we already know about (this device's last 14 days, Surprise Me boxes, daily missions)
    F.s = 1;
    const A = J('act'); if (A && A.h) Object.keys(A.h).forEach(k => { F.d[k] = Math.max(+F.d[k] || 0, +A.h[k] || 0); });
  }
  const mbd = J('mb-days') || {}, mbp = J('mb-pts') || {}, mp = J('my-path') || {}, pd = (mp && mp.days) || {};
  const mark = (k, v) => { if (+k > day || +k < day - 400) return; F.d[k] = Math.max(+F.d[k] || 0, v); };
  Object.keys(mbd).forEach(k => mark(k, Math.max(FIRE_MIN, +mbp[k] || 0)));
  Object.keys(pd).forEach(k => { if (pd[k]) mark(k, FIRE_MIN); });
  if (todayPts > 0) mark(day, todayPts);
  Object.keys(F.d).forEach(k => { if (+k < day - 400 || !(+F.d[k] > 0)) delete F.d[k]; });
  try { localStorage.setItem('fire', JSON.stringify(F)); } catch (e) {}
  return F.d;
}
/** The streak from the dated log: current run, best run, shields, shielded days, today done or not. */
export function fireState(d, day) {
  d = d || (J('fire') || {}).d || {}; day = day == null ? dayNo() : day;
  const ks = Object.keys(d).map(Number).filter(k => k <= day && d[k] >= FIRE_MIN);
  const out = { cur: 0, best: 0, sh: 0, shielded: {}, today: !!(d[day] >= FIRE_MIN), d, day };
  if (!ks.length) return out;
  let run = 0, sh = 0, best = 0;
  for (let x = Math.min(...ks); x <= day; x++) {
    if (d[x] >= FIRE_MIN) { run++; if (run % 7 === 0 && sh < 2) sh++; best = Math.max(best, run); }
    else if (x === day) { /* today is still open */ }
    else if (sh > 0 && run > 0) { sh--; out.shielded[x] = 1; }
    else run = 0;
  }
  out.cur = run; out.best = best; out.sh = sh;
  return out;
}
export function fireTitle(n) { let t = null; FIRE_TITLES.forEach(x => { if (n >= x.n) t = x; }); return t; }
export function fireNext(n) { return FIRE_TITLES.find(x => n < x.n) || null; }

/* ---------- 🏅 تحدي الأسبوع (18 Nov 2026) ----------
   Every season (Tuesday 6 am → next Tuesday) has a theme world: WEEK_WORLDS[week % 10] (the order of WORLDS in worlds/index.html).
   5 tasks from 5 sections, counted from this week's points per section (the `act` ledger, `w`): capsules, vocabulary, a story,
   the conversation lab and Surprise Me. All 5 done → `wk-ch` {week: 1} (backed up) → honor rule `wc` (+100) and parts.wcw = week (🏅 on the board). */
export const WEEK_WORLDS = ['space', 'nature', 'life', 'flavor', 'sports', 'health', 'adventure', 'emotion', 'tech', 'career'];
export const WEEK_TASKS = [
  { k: 'caps', keys: ['caps'], need: 20, ic: '🌟', ar: 'كبسولة العالم', how: 'اجمع 20 نقطة في الكبسولات' },
  { k: 'voc', keys: ['wq', 'ng', 'aw', 'cq', 'mg', 'ch'], need: 50, ic: '📘', ar: 'كلمات العالم', how: 'اجمع 50 نقطة في المفردات' },
  { k: 'st', keys: ['st'], need: 14, ic: '📖', ar: 'قصة', how: 'أجب عن سؤالين صحيحين في ركن القصص' },
  { k: 'lab', keys: ['lab'], need: 21, ic: '🎧', ar: 'محادثة', how: 'أجب عن 3 أسئلة صحيحة في مختبر المحادثة' },
  { k: 'mb', keys: ['mb'], need: 70, ic: '🎁', ar: 'صندوق مفاجأة', how: 'افتح صندوقاً واحصل على جائزة (70 نقطة فأكثر)' }
];
export function weekChallenge(w, week) {
  w = w || {}; week = week == null ? weekNo() : week;
  const tasks = WEEK_TASKS.map(t => { const v = t.keys.reduce((a, k) => a + (w[k] || 0), 0); return Object.assign({}, t, { v, done: v >= t.need }); });
  const C = J('wk-ch') || {}, done = tasks.every(t => t.done) || !!C[week];
  return { week, world: WEEK_WORLDS[((week % 10) + 10) % 10], tasks, done, n: tasks.filter(t => t.done).length };
}

/** Points earned on this device, with the breakdown. */
export function computeScore() {
  // Capsules: a stage has 7 questions; its best stars count as right answers: ⭐ 3, ⭐⭐ 5, ⭐⭐⭐ 7 (= 15 / 25 / 35 points).
  let caps = 0; const CAP_EQ = [0, 3, 5, 7];
  CAPS.forEach(c => { const s = J('cap2-' + c + '-stars') || {}; Object.keys(s).forEach(k => { caps += CAP_EQ[Math.max(0, Math.min(3, +s[k] || 0))]; }); });
  // Capsules rate: 2 points per right answer since 7 Nov 2026 (was 5). `caps-g` = the stage total the student had at that moment:
  // those stages keep 5 per answer (2 in `caps` + 3 in `capsg`), new stages count 2.
  let capsg = 0;
  try { let g = localStorage.getItem('caps-g'); if (g === null && caps > 0) { localStorage.setItem('caps-g', String(caps)); g = caps; } capsg = Math.max(0, Math.min(caps, +g || 0)); } catch (e) {}
  let wq = 0; for (let n = 1; n <= 50; n++) wq += Math.max(0, Math.min(10, N('wq-best-' + n)));
  let lab = 0; for (let w = 1; w <= 20; w++) lab += Math.max(0, Math.min(5, N('cl-q-' + w)));
  const mg = Math.min(300, (J('mg1-known') || []).length) + Math.min(300, (J('mg2-known') || []).length) + Math.min(300, (J('mg3-known') || []).length);
  const bf = Math.max(0, Math.min(10, N('bf-best')));
  let ng = 0; for (let n = 1; n <= 50; n++) ng += Math.max(0, Math.min(10, N('ng-best-' + n)));
  let aw = 0; for (let n = 1; n <= 29; n++) aw += Math.max(0, Math.min(10, N('aw-best-' + n)));
  let st = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf('st-best-') === 0) st += Math.max(0, Math.min(3, N(k))); } } catch (e) {}
  const cq = Math.max(0, Math.min(170, Object.keys(J('cq-done') || {}).length));   // Core Quest: finished sets of 10 words
  // Tenses / passive / idioms quizzes: every question answered right counts once (lists tn-known, pv-known, im-known);
  // the old single best score (out of 10) still counts if it is larger, so nobody loses points.
  const known = k => { const a = J(k); return Array.isArray(a) ? a.length : 0; };
  const tn = Math.max(0, Math.min(42, Math.max(N('tn-best'), known('tn-known'))));
  const pv = Math.max(0, Math.min(60, Math.max(N('pv-best'), known('pv-known'))));
  const im = Math.max(0, Math.min(52, Math.max(N('im-best'), known('im-known'))));
  // STEP practice: each question answered right counts once (step.ok = {question key: 1}).
  const sp = Math.max(0, Math.min(2600, Object.keys(J('step.ok') || {}).length));
  let tb = 0; ['greet','bye','ask','yesno','sorry','thanks','invite','meet'].forEach(u => { tb += Math.max(0, Math.min(5, N('tb-best-' + u))); });
  // Surprise Me: marks of the first box of each day (mb-pts = {day: marks out of 100});
  // days saved before mb-pts existed (mb-days = {day: right answers}) count 5 per right answer.
  let mb = 0; const mbd = J('mb-days') || {}, mbp = J('mb-pts') || {};
  const mbx = J('mb-x') || {}; Object.keys(mbx).forEach(k => { mb += Math.max(0, Math.min(150, +mbx[k] || 0)); });   // boxes 2 and 3 of a day
  Object.keys(mbd).forEach(k => { mb += mbp[k] !== undefined ? Math.max(0, Math.min(180, +mbp[k] || 0)) : Math.max(0, Math.min(12, +mbd[k] || 0)) * 5; });
  // Improvement from the before test to the BEST after test so far (current version of the test only; never goes down):
  // lv = levels gained, lvs = extra right answers.
  const LV = ['Pre-A1', 'A1', 'A2', 'B1', 'B2'], LV_NEW = 1793547780000, lr = J('lv-results') || {};
  const lvOk = r => r && +r.at >= LV_NEW && LV.indexOf(r.level) >= 0;
  const posts = [lr.post].concat(Array.isArray(lr.prev) ? lr.prev : []).filter(lvOk);
  let lv = 0, lvs = 0;
  if (lvOk(lr.pre) && posts.length) {
    lv = Math.max(0, Math.min(4, Math.max(...posts.map(p => LV.indexOf(p.level))) - LV.indexOf(lr.pre.level)));
    // since 18 Nov 2026 the test has 20 questions: same length = raw difference; mixed (old 32 / new 20) = percentage gain on a 20-question scale
    const pm = +lr.pre.max || 32, gain = p => (+p.max || 32) === pm ? (p.score | 0) - (lr.pre.score | 0) : Math.round(((p.score | 0) / (+p.max || 32) - (lr.pre.score | 0) / pm) * 20);
    lvs = Math.max(0, Math.min(32, Math.max(...posts.map(gain))));
  }
  // Retention: words that reached box 3+ in spaced review (remembered after 1 day and again after 3 days)
  let rt = 0; ['wq-srs', 'ng-srs', 'aw-srs'].forEach(k => { const o = J(k) || {}; Object.keys(o).forEach(w => { if (((o[w] || [])[0] || 0) >= 3) rt++; }); });
  // Elite track (مسار النخبة): best score of each unit (0–10) summed; elite = reached B1 or above in a current-version level test.
  // «في المدينة · Around Town» (elite/town): best quiz score of each of the 25 stations (0–5).
  let et = 0; for (let n = 1; n <= 25; n++) et += Math.max(0, Math.min(5, N('et-q-' + n)));
  let ek = 0; for (let n = 1; n <= 20; n++) ek += Math.max(0, Math.min(10, N('el-best-' + n)));
  const elite = [lr.pre].concat(posts).some(r => lvOk(r) && LV.indexOf(r.level) >= 3) ? 1 : 0;
  // Elite daily challenge: right answers of the first try each day (el-daily = {day: right, max 5}).
  let ed = 0; const eld = J('el-daily') || {}; Object.keys(eld).forEach(k => { ed += Math.max(0, Math.min(5, +eld[k] || 0)); });
  // النخبة+ (elite/plus): elite students who passed its entry test. Each question answered right counts once (ep-ok),
  // the weekly boss counts its first try (ep-boss = {week: right, max 10}), streak bonus ep-xb (+5 per new right answer from the 5th in a row).
  // Ids starting with "c" belong to قمة C2 (the top tier): 25 each.
  let ep = 0, ep2 = 0, epb = 0, epx = 0;
  if (elite && J('ep-pass')) {
    const eo = Object.keys(J('ep-ok') || {});
    ep = Math.max(0, Math.min(2000, eo.filter(k => k[0] !== 'c').length));
    ep2 = Math.max(0, Math.min(1000, eo.filter(k => k[0] === 'c').length));
    const eb = J('ep-boss') || {}; Object.keys(eb).forEach(k => { epb += Math.max(0, Math.min(10, +eb[k] || 0)); });
    epx = Math.max(0, Math.min((ep + ep2) * 5, +J('ep-xb') || 0));
  }
  // Elite+ points per season (for its own weekly stars): questions solved in that week (ep-okw = {id: week}),
  // the boss of that week, and the streak bonus earned that week (ep-xbw = {week: points}). Last 12 weeks.
  const epw = {};
  if (elite && J('ep-pass')) {
    const ow = J('ep-okw') || {}, eo = J('ep-ok') || {}, eb = J('ep-boss') || {}, xw = J('ep-xbw') || {};
    Object.keys(ow).forEach(id => { if (!eo[id]) return; const w = +ow[id] | 0; epw[w] = (epw[w] || 0) + (id[0] === 'c' ? 25 : 15); });
    Object.keys(eb).forEach(w => { if (+w >= EP_FIRST_WEEK) epw[w] = (epw[w] || 0) + Math.max(0, Math.min(10, +eb[w] || 0)) * 25; });
    Object.keys(xw).forEach(w => { epw[w] = (epw[w] || 0) + Math.max(0, Math.min(5000, +xw[w] || 0)); });
    Object.keys(epw).map(Number).sort((a, b) => b - a).forEach((w, i) => { if (i >= 12 || w < EP_FIRST_WEEK) delete epw[w]; });
  }
  // عوالم النادي: best right answers of each world's challenge (wd-best = {world: 0..10}) and the stamps (wd-stamp = {world: 1}).
  let wd = 0; const wdb = J('wd-best') || {}; Object.keys(wdb).forEach(k => { wd += Math.max(0, Math.min(10, +wdb[k] || 0)); });
  const ws = Math.max(0, Math.min(10, Object.keys(J('wd-stamp') || {}).length));
  let ch = 0; ['wq', 'ng', 'aw'].forEach(p => { const C = J(p + '-chain') || {}; Object.keys(C).forEach(u => { if (C[u] && C[u].d) ch++; }); }); ch = Math.min(129, ch);
  // Streak bonus (combo.js): xb = {section: {unit: half-answers}}; each half-answer is worth half that section's rate.
  const PER = {}; RULES.forEach(r => { PER[r.key] = r.per; }); PER.cq = 5;
  let xb = 0; const xbo = J('xb') || {};
  Object.keys(xbo).forEach(sec => { if ((sec === 'ek' || sec === 'ed' || sec === 'et') && !elite) return; const u = xbo[sec] || {};
    Object.keys(u).forEach(k => { xb += Math.max(0, Math.min(k === '*' ? 100000 : 14, +u[k] || 0)) * (PER[sec] || 5) / 2; }); });
  xb = Math.round(xb);
  // سلسلة الحماس: titles reached by the best streak so far (from the dated log; today's points are added below).
  const fst = fireState(null, dayNo());
  const fs = FIRE_TITLES.filter(x => fst.best >= x.n).reduce((t, x) => t + x.p, 0);
  const WC = J('wk-ch') || {}, wcw = Object.keys(WC).filter(k => WC[k]).map(Number);
  const parts = { ch, wc: wcw.length, wcw: wcw.length ? Math.max(...wcw) : 0, fs, caps, capsg, wq, lab, mg, bf, ng, aw, st, cq, tn, pv, im, tb, sp, xb, mb, lv, lvs, rt, ek: elite ? ek : 0, ed: elite ? ed : 0, et: elite ? et : 0, ep, ep2, epb, epx, epp: ep * 15 + ep2 * 25 + epb * 25 + epx, epw, wd, ws, el: elite, wqx: wqStats() };
  // Practice points count at most DAILY_CAP a day (Saudi day). Practice after that is for learning only:
  // the extra points are not counted, then or later. Surprise Me and the level/retention rewards are outside the cap.
  const pts = r => Math.min(parts[r.key], r.max) * r.per;
  const raw = RULES.filter(r => !FREE.has(r.key)).reduce((t, r) => t + pts(r), 0);
  const free = RULES.filter(r => FREE.has(r.key) && !EPK.has(r.key)).reduce((t, r) => t + pts(r), 0);   // Elite+ is not in the main score
  const epAll = RULES.filter(r => EPK.has(r.key)).reduce((t, r) => t + pts(r), 0);
  const day = dayNo(), week = weekNo();   // the points day starts at 6 am Saudi time, like Surprise Me
  let L = J('pts-day');
  if (!L || typeof L !== 'object' || !(L.seen >= 0)) L = { d: day, seen: raw, got: raw, t: 0 }; // existing points are kept
  L.d = day;
  if (L.rv !== RATES_V) { L.rv = RATES_V; if (raw > L.seen) L.seen = raw; }   // new rates apply from now on, not to past work
  const cap = parts.el ? DAILY_CAP_EL : DAILY_CAP;
  // Points counted today live in L.tt = {d, v}. (The old field L.t was merged max-wise by the cloud backup across DAYS:
  // yesterday's full counter came back every morning and pinned students at the cap — fixed 6 Nov 2026; L.t is only a mirror now.)
  if (!L.tt || L.tt.d !== day) {
    let v = 0;
    if (!L.tt) {   // first run after the fix: estimate today's counted points from this device's activity record
      const A = J('act');
      if (A && A.day === day && A.ds) { const ds = RULES.filter(r => !FREE.has(r.key)).reduce((t, r) => t + (+A.ds[r.key] || 0), 0); v = Math.min(cap, Math.max(0, Math.round(raw - ds))); }
    }
    L.tt = { d: day, v };
  }
  L.t = L.tt.v;
  if (raw > L.seen) { const add = Math.min(raw - L.seen, Math.max(0, cap - L.t)); L.got += add; L.t += add; L.tt.v = L.t; L.seen = raw; }
  L.got = Math.min(L.got, raw);
  // One-time compensation (6 Nov 2026) for points lost to the pinned-counter bug: practice points that were not counted
  // are given back once, at most 3 daily caps (the bug hit the days since the cap was introduced).
  if (!L.comp) { L.comp = 1; L.got += Math.min(Math.max(0, raw - L.got), 3 * cap); }
  try { localStorage.setItem('pts-day', JSON.stringify(L)); } catch (e) {}
  parts.dl = { t: L.t, cap };
  const sec = {}; RULES.forEach(r => { const v = Math.min(parts[r.key] || 0, r.max) * r.per; if (v > 0) sec[r.key] = v; });
  if (sec.capsg) { sec.caps = (sec.caps || 0) + sec.capsg; delete sec.capsg; }   // one 'capsules' section for the activity report
  parts.act = activity(sec, day, week);
  { const ch = weekChallenge(parts.act.w, week); if (ch.done && !WC[week]) { WC[week] = 1; try { localStorage.setItem('wk-ch', JSON.stringify(WC)); } catch (e) {} parts.wc = Object.keys(WC).length; parts.wcw = week; } }
  { const fd = fireLog(day, (parts.act.h || {})[day] || 0), f = fireState(fd, day); parts.fire = { c: f.cur, b: f.best, t: f.today ? 1 : 0, sh: f.sh }; }
  // total = all points since the start; score = this season's points (since Tuesday 6 am).
  const total = L.got + free;
  // One-time switch (12 Nov 2026): Elite+ points leave the main score. The season baseline drops by the same amount,
  // so this season's score of other sections is unchanged; from next Tuesday the main board has no Elite+ points at all.
  if (!L.eps) { L.eps = 1; if (L.w0 >= 0) L.w0 = Math.max(0, L.w0 - epAll); if (L.last >= 0) L.last = Math.max(0, L.last - epAll); }
  if (!(L.w0 >= 0)) { L.w = week; L.w0 = total; }                 // the first season starts from zero for everyone
  if (L.w !== week) { L.w = week; L.w0 = Math.min(total, L.last >= 0 ? L.last : total); }
  L.last = total;
  try { localStorage.setItem('pts-day', JSON.stringify(L)); } catch (e) {}
  // In the founding season the score is everything earned so far, so nobody's old points disappear.
  const score = week <= FOUND_WEEK ? Math.min(10000, total) : Math.max(0, Math.min(10000, total - L.w0));
  return { score, total, week, parts };
}

// 3 Dec 2026 (Ahmed: «فقط اسم للمخاطبة ونقاط كل شخص له»): the public club has no server any more — every learner's
// points stay on his own device. Only the teacher pages still open the database (to read the old records).
const TEACHER_PAGE = typeof location !== 'undefined' && /\/teacher(-classic)?\.html$/.test(location.pathname);
export const ready = !!(CONFIG && CONFIG.apiKey) && TEACHER_PAGE;
export const TEACHERS = (CONFIG && CONFIG.teachers) || [];

let fb = null;
async function load() {
  if (fb) return fb;
  if (!ready) throw new Error('not-configured');
  const [app, auth, fs] = await Promise.all([
    import(BASE + 'firebase-app.js'), import(BASE + 'firebase-auth.js'), import(BASE + 'firebase-firestore.js')
  ]);
  // Two separate sign-ins in the same browser: the student's anonymous account and the teacher's Google account.
  // Keeping them apart means the teacher signing in on a phone never replaces (and loses) a student's account there.
  const a = app.initializeApp(CONFIG);
  const t = app.initializeApp(CONFIG, 'teacher');
  fb = { auth, fs, A: auth.getAuth(a), D: fs.getFirestore(a), TA: auth.getAuth(t), TD: fs.getFirestore(t) };
  return fb;
}

function currentUser(A) {
  if (A.currentUser) return Promise.resolve(A.currentUser);
  return new Promise(res => { const stop = fb.auth.onAuthStateChanged(A, x => { stop(); res(x); }); });
}

/** Signs the student in anonymously (once per device) and returns the uid. */
export async function studentUid() {
  const { auth, A } = await load();
  let u = await currentUser(A);
  // Older versions signed the teacher in here too; a Google account is never used as a student.
  // (A student whose account has a recovery code is no longer anonymous: their provider is 'password'.)
  if (u && (u.providerData || []).some(p => p.providerId === 'google.com')) { await auth.signOut(A); u = null; }
  if (!u) u = (await auth.signInAnonymously(A)).user;
  return u.uid;
}

export function cleanNick(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 30); }
/** A nickname compared without case or spaces ("Sky Hunter" = "skyhunter"). */
export const nickKey = s => cleanNick(s).toLowerCase().replace(/\s+/g, '');
/** Is this nickname already used by another approved player? Looks at EVERY approved player, not only this season's rows
 *  (a student who has not played since Tuesday is not on the season board but still owns their name). Network errors say "free". */
export async function nickTaken(nick, exceptId) {
  try {
    const k = nickKey(nick), all = await boardAll();
    return all.some(r => r.id !== exceptId && nickKey(r.nick) === k);
  } catch (e) { return false; }
}

/** My entry in the board, or null if I have not joined. */
export async function myEntry() {
  const { fs, D } = await load();
  const uid = await studentUid();
  const snap = await fs.getDoc(fs.doc(D, 'players', uid));
  return snap.exists() ? { id: uid, ...snap.data() } : null;
}


/* ---------- private identity (real name, grade, section): readable only by the student and the teacher ---------- */
export const GRADES = ['أول ثانوي', 'ثاني ثانوي', 'ثالث ثانوي'];
export const EXTERNAL = 'من خارج المدرسة';
export const HOME_REGION = 'العقيق';
export const REGIONS = ['العقيق', 'الباحة', 'بلجرشي', 'المخواة', 'المندق', 'القرى', 'مكة المكرمة', 'جدة', 'الطائف', 'أبها', 'النماص', 'عسير', 'الرياض', 'المدينة المنورة', 'القصيم', 'المنطقة الشرقية', 'تبوك', 'حائل', 'الحدود الشمالية', 'جازان', 'نجران', 'الجوف', 'خارج المملكة'];
/** Ready-made nicknames. One of these is shown on the board at once, without the teacher's approval
 *  (the teacher page copies this list to config/nicks, where firestore.rules reads it). */
export const SUGGESTED = ["نسر العقيق", "صقر الباحة", "ذئب الجبال", "فهد الصحراء", "شبح الليل", "برق الشمال", "إعصار الجنوب", "ملك الكلمات", "سيد المفردات", "قناص النقاط", "صياد النجوم", "محارب الحروف", "فارس اللغة", "عاصفة رملية", "نجم الثانوية", "الرقم الصعب", "بطل التحدي", "الأسطورة", "الظل الصامت", "الذئب الأبيض", "النمر الأسود", "الصقر الذهبي", "الشهاب", "المذنّب", "الكوكب الأزرق", "نيزك", "بركان", "زلزال", "إعصار", "الرعد", "سهم النار", "درع الفولاذ", "القائد", "الجنرال", "الكابتن", "المحترف", "الخبير", "العبقري", "المخطط", "الداهية", "المستكشف", "الرحّالة", "البحّار", "الطيار", "رائد الفضاء", "حارس المجرة", "سيد الوقت", "صانع الأرقام", "الماسة", "الياقوتة السوداء", "الورقة الرابحة", "اللاعب رقم 1", "الهداف", "صانع الألعاب", "حارس المرمى", "الجناح الطائر", "المهاجم", "الفريق الأخضر", "السرعة القصوى", "التوربو", "النيترو", "محرك V8", "صقر الشفا", "سيد الطريق", "المستوى الأخير", "الزعيم الأخير", "ضربة قاضية", "كومبو", "الفوز الكبير", "أبو النقاط", "جبل السودة", "غيمة الباحة", "ضباب الجبال", "شلال العقيق", "نخلة الوادي", "ورد الطائف", "سدر الوادي", "عرعر الجبل", "قمة الشفا", "ريح الشمال", "ليل البادية", "سهيل", "الثريا", "الجوزاء", "نجم القطب", "القمر المكتمل", "شمس الظهيرة", "موج البحر", "المرجان", "اللؤلؤ", "العنقاء", "التنين", "الغريفين", "الأسد الجبلي", "الوشق", "الصقر الحر", "الشاهين", "العقاب", "الحصان الأصيل", "الخيل العربية", "Sky Hunter", "Night Falcon", "Desert Wolf", "Storm Rider", "Ghost Ninja", "Shadow Fox", "Iron Eagle", "Thunder Bolt", "Fire Hawk", "Ice Tiger", "Star Chaser", "Word Master", "Vocab King", "Grammar Boss", "Brain Storm", "Smart Shark", "Speedy Falcon", "Turbo Ace", "Nitro Boost", "Pixel Hero", "Code Breaker", "Level Up", "Final Boss", "Combo King", "Pro Player", "Top Scorer", "MVP Player", "Rocket Boy", "Space Ranger", "Galaxy Rider", "Moon Walker", "Comet Blaze", "Meteor Strike", "Solar Flare", "Night Rider", "Silver Arrow", "Red Dragon", "Blue Phoenix", "Black Jaguar", "White Wolf", "Alpha Leader", "Captain Alpha", "The Legend", "The Champion", "Victory Ace", "Quiz Ninja", "Lucky Star", "Quick Mind", "Sharp Eye", "Iron Will", "Steel Heart", "Brave Lion", "Wild Falcon", "Mountain Eagle", "Baha Falcon", "Aqiq Eagle", "Desert Storm", "Sand Tiger", "Palm Warrior", "Oasis King", "Falcon Pro", "Hawk Eye", "Eagle One", "Wolf Pack", "Lion Heart", "Early Bird", "Sun Rise", "Star Light", "Snow Storm", "Rain Maker", "Wind Runner", "Wave Rider", "Fast Track", "High Score", "Max Power", "Super Nova", "Mega Mind", "Ultra Brain", "Light Speed", "صقر السروات", "نجم العقيق", "فارس الباحة", "سفير الإنجليزية", "فارس المعرفة", "رحّال المعرفة", "صانع الأمجاد", "حامل الراية", "فخر الثانوية", "بطل الكلمات", "ملك القواعد", "سيد الأزمنة", "مهندس الجمل", "ربّان السفينة", "شعلة الأمل", "نجم الصباح", "ضوء الفجر", "سهم المعرفة", "صقر نجد", "نسر الحجاز", "رعد الجبال", "برق العقيق", "ليث الوادي", "القلم الذهبي", "العقل المبدع", "رائد التحدي", "الطموح", "المثابر", "الواثق", "قمة الطموح", "Word Wizard", "Grammar Guru", "Brave Falcon", "Golden Falcon", "Royal Falcon", "Star Pilot", "Sky Captain", "Mountain Lion", "Bright Mind", "Fast Learner", "Top Speaker", "Quiz Master", "Spelling Star", "Story Hero", "Peak Climber", "Future Leader", "True Champion", "Silver Hawk", "Swift Arrow", "Brave Heart", "Noble Knight", "Ocean Explorer", "Space Pilot", "Thunder Hawk", "Blue Falcon", "Victory Star", "Gold Medal", "Bright Star", "Desert Falcon", "Fluent Hero", "Zero Gravity", "Big Brain", "Mr Genius", "Shark Bite", "القرش", "الأخطبوط"];
/* Composed nicknames (3 Dec 2026, Ahmed: the club is public now — a ready-made name = first word + second word + ordinal,
   90 × 90 × 10 for boys and 90 × 90 × 10 for girls). Written once to config/nicks (a, af, b, c, cf) by the teacher page:
   the rules approve such a name at once, like the old suggested list. */
export const NICK_A = ["صقر", "نسر", "شاهين", "باز", "عقاب", "أسد", "ليث", "فهد", "نمر", "جواد", "مهر", "فارس", "بطل", "قائد", "رائد", "حارس", "رحّال", "مستكشف", "ملّاح", "قبطان", "نجم", "شهاب", "قمر", "بدر", "هلال", "كوكب", "مذنّب", "سهيل", "برق", "رعد", "غيث", "سحاب", "ضباب", "نسيم", "إعصار", "موج", "بحر", "نهر", "جبل", "طود", "صخر", "وادي", "سهم", "سيف", "رمح", "درع", "حصن", "برج", "قنديل", "مصباح", "فجر", "صباح", "ضياء", "نور", "شعاع", "ألماس", "ياقوت", "مرجان", "لؤلؤ", "ذهب", "كنز", "مفتاح", "كتاب", "قلم", "حكيم", "مبدع", "مخترع", "راصد", "سفير", "دليل", "مرشد", "ربّان", "طيّار", "فلكي", "عدّاء", "سبّاح", "متسلق", "بحّار", "غوّاص", "سنديان", "صنوبر", "نخل", "عرعر", "أرز", "مطر", "وميض", "مدار", "أفق", "سراج", "جناح"];
export const NICK_AF = ["نجمة", "غزالة", "مهرة", "فرس", "ظبية", "مهاة", "حمامة", "يمامة", "قطاة", "نحلة", "فراشة", "عصفورة", "لبؤة", "زهرة", "فلّة", "نرجسة", "زنبقة", "سوسنة", "خزامى", "أقحوانة", "نخلة", "أرزة", "سروة", "رمّانة", "شجرة", "ياقوتة", "زمرّدة", "فيروزة", "مرجانة", "لؤلؤة", "ماسة", "جوهرة", "درّة", "عقيقة", "سحابة", "مزنة", "ديمة", "نسمة", "قطرة", "ومضة", "بارقة", "إشراقة", "منارة", "مشكاة", "بوصلة", "سفينة", "راية", "ريشة", "روضة", "ربوة", "تلّة", "صخرة", "حديقة", "كوكبة", "قمرية", "رحّالة", "مستكشفة", "رائدة", "قائدة", "فارسة", "بطلة", "حارسة", "ملّاحة", "سفيرة", "مرشدة", "راصدة", "فلكية", "مخترعة", "عدّاءة", "سبّاحة", "متسلقة", "غوّاصة", "بحّارة", "أميرة", "ملكة", "بسمة", "أمنية", "فكرة", "حكاية", "قصيدة", "لوحة", "موهبة", "عبقرية", "نابغة", "قافلة", "عنقاء", "سارية", "دانة", "هالة", "أيكة"];
export const NICK_B = ["السراة", "الجنوب", "الشمال", "المشرق", "المغرب", "الحجاز", "نجد", "تهامة", "الباحة", "الطائف", "أبها", "العُلا", "الصحراء", "البادية", "الواحة", "الشواهق", "القمم", "الهضاب", "الوديان", "السهول", "الغابة", "المرافئ", "المحيط", "الخليج", "الساحل", "الجزيرة", "الشاطئ", "الأمواج", "السماء", "المدى", "السَّحَر", "الأقاصي", "الضحى", "الأصيل", "الليل", "النجوم", "المجرّة", "الفضاء", "الأنواء", "الثريا", "الشمس", "الشروق", "الغروب", "الغيم", "السيول", "الربيع", "الشتاء", "الخريف", "الصيف", "الرياح", "العاصفة", "الندى", "الأعالي", "البراري", "الثلج", "السنابل", "المرتفعات", "الكثبان", "البساتين", "السدر", "الزيتون", "الورد", "الريحان", "الياسمين", "الكادي", "الحكمة", "المعرفة", "العلم", "الإبداع", "الأمل", "العزم", "الهمّة", "المجد", "الشجاعة", "الوفاء", "النصر", "الفوز", "التحدي", "المغامرة", "الرحلة", "الطريق", "الدروب", "الكلمات", "الحروف", "القصص", "المكتبات", "اللغات", "الأسوار", "القلاع", "الأبطال"];
export const NICK_C = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر"];
export const NICK_CF = ["الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة", "التاسعة", "العاشرة"];
const k3 = w => w.replace(/^ال/, '').replace(/[\u064B-\u0652\u0651]/g, '').replace(/[ةى]$/, '').slice(0, 3);
/** A random composed nickname; fem = for a girl. Pairs whose two words share a root («قمر القمر») are skipped. */
export function composeNick(fem) {
  const a = fem ? NICK_AF : NICK_A, c = fem ? NICK_CF : NICK_C, r = l => l[Math.floor(Math.random() * l.length)];
  for (let i = 0; i < 20; i++) { const x = r(a), y = r(NICK_B); if (k3(x) !== k3(y)) return x + ' ' + y + ' ' + r(c); }
  return r(a) + ' ' + NICK_B[0] + ' ' + r(c);
}
/** Is n a composed nickname (right word in each place, ordinal agreeing with the first word)? */
export function isComposed(n) {
  const p = String(n || '').split(' ');
  return p.length === 3 && NICK_B.includes(p[1]) && ((NICK_A.includes(p[0]) && NICK_C.includes(p[2])) || (NICK_AF.includes(p[0]) && NICK_CF.includes(p[2])));
}
const isSuggested = n => SUGGESTED.includes(n) || isComposed(n);
export function cleanText(s, max) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, max); }

/** My private record, or null. */
export async function myPrivate() {
  const { fs, D } = await load();
  const uid = await studentUid();
  const snap = await fs.getDoc(fs.doc(D, 'private', uid));
  return snap.exists() ? snap.data() : null;
}

/** Saves my real name, grade and section (allowed until the teacher approves me). */
export async function savePrivate(p) {
  const { fs, D } = await load();
  const uid = await studentUid();
  await fs.setDoc(fs.doc(D, 'private', uid), {
    name: cleanText(p.name, 60), grade: cleanText(p.grade, 20), section: cleanText(p.section, 10),
    ...(p.school ? { school: cleanText(p.school, 60) } : {}), updatedAt: fs.serverTimestamp()
  });
}

/** Teacher: every private record, keyed by uid. */
export async function allPrivate() {
  const { fs, TD: D } = await load();
  const snap = await fs.getDocs(fs.collection(D, 'private'));
  const out = {}; snap.forEach(d => { out[d.id] = d.data(); });
  return out;
}

/* 🔒 Reserved nicknames (2 Dec 2026, Ahmed: «لماذا لا يزال بإمكان المستخدم اختيار اسم سبق اختياره… مثل ورد الطائف»).
   Collection `nicks`: one document per nickname, id = nickId(nick), data {uid, nick}. The database itself refuses a player
   whose new nickname is not reserved for him (firestore.rules: claimed()), so a weak connection or two students choosing
   the same name at the same moment can no longer give one name to two accounts. Must match nk() in firestore.rules. */
export const nickId = s => cleanNick(s).toLowerCase().replace(/ /g, '').replace(/\//g, '_');
/** Who holds this nickname: {on: rules published and readable, uid: owner or null}. */
async function nickOwner(fs, D, nick) {
  try { const s = await fs.getDoc(fs.doc(D, 'nicks', nickId(nick))); return { on: true, uid: s.exists() ? s.data().uid : null }; }
  catch (e) { return { on: false, uid: null }; }
}
const takenErr = () => { const e = new Error('nick-taken'); e.code = 'nick-taken'; return e; };

/** Join (or change nickname). A new or changed nickname waits for the teacher's approval. */
export async function join(nick, region) {
  const { fs, D } = await load();
  const uid = await studentUid();
  const local = computeScore(), parts = local.parts;
  nick = cleanNick(nick);
  const reg = region ? { region: cleanText(region, 30) } : {};
  const ref = fs.doc(D, 'players', uid);
  const snap = await fs.getDoc(ref);
  const base = snap.exists() ? (snap.data().base | 0) : 0;
  // A name another student already uses is refused (new registration or a name change); keeping my own name is fine.
  const changing = !snap.exists() || snap.data().nick !== nick;
  let own = { on: false, uid: null };
  if (changing) {
    own = await nickOwner(fs, D, nick);
    if (own.uid && own.uid !== uid) throw takenErr();
    if (await nickTaken(nick, uid)) throw takenErr();
  }
  // reserve the name in the same write as the player record (only when the rules are published and it is not mine yet)
  const claim = changing && own.on && own.uid !== uid;
  const score = local.week <= FOUND_WEEK ? Math.min(10000, local.score + base) : local.score;
  const season = seasonFields(snap.exists() ? snap.data() : {}, local, base);
  const write1 = async (ok, extra) => {
    const b = fs.writeBatch(D);
    if (claim) b.set(fs.doc(D, 'nicks', nickId(nick)), { uid, nick });
    if (snap.exists()) {
      const same = snap.data().nick === nick;
      b.update(ref, same ? { score, parts, ...extra, ...reg, updatedAt: fs.serverTimestamp() }
                         : { nick, approved: ok, score, parts, ...extra, ...reg, updatedAt: fs.serverTimestamp() });
    } else {
      b.set(ref, { nick, approved: ok, score, parts, ...extra, ...reg, updatedAt: fs.serverTimestamp() });
    }
    await b.commit();
  };
  // Until the new database rules are published, the season fields are refused: then write without them.
  const write = async ok => { try { await write1(ok, season); } catch (e) { if (!/permission/i.test(e && (e.code || e.message) || '')) throw e; await write1(ok, {}); } };
  let auto = isSuggested(nick);
  // If the board's rules do not allow instant approval yet, fall back to waiting for the teacher.
  try {
    try { await write(auto); } catch (e) { if (!auto || !/permission/i.test(e && (e.code || e.message) || '')) throw e; auto = false; await write(false); }
  } catch (e) {
    // refused: someone may have reserved the same name a moment ago
    if (claim && /permission/i.test(e && (e.code || e.message) || '')) { const o = await nickOwner(fs, D, nick); if (o.uid && o.uid !== uid) throw takenErr(); }
    throw e;
  }
  // free my old name for other students
  if (changing && snap.exists() && nickId(snap.data().nick) !== nickId(nick)) {
    const old = fs.doc(D, 'nicks', nickId(snap.data().nick));
    fs.getDoc(old).then(o => { if (o.exists() && o.data().uid === uid) return fs.deleteDoc(old); }).catch(() => {});
  }
  try { localStorage.setItem('club-player', '1'); localStorage.setItem('club-sync', JSON.stringify({ t: Date.now(), s: score })); } catch (e) {}
  const approved = snap.exists() && snap.data().nick === nick ? snap.data().approved : auto;
  // Back up this device's progress and give the student a recovery code (quietly; never blocks joining).
  pushProgress(uid, true).catch(() => {});
  ensureAccount().catch(() => {});
  return { id: uid, nick, score, parts, approved, base };
}

/** Sets my region shown on the board. */
export async function setRegion(region) {
  const { fs, D } = await load();
  const uid = await studentUid();
  await fs.updateDoc(fs.doc(D, 'players', uid), { region: cleanText(region, 30) });
}

/** Pushes my latest points if I have joined. Quiet; throttled unless forced.
 *  It also keeps this device and the cloud backup of the student's progress in step:
 *  the cloud copy is merged in first (so a second device or a restored account never loses anything),
 *  then the merged progress is backed up again. */
export async function sync(force) {
  if (!ready) return null;
  pushLevels().catch(() => {});
  let joined = false; try { joined = !!localStorage.getItem('club-player'); } catch (e) {}
  if (!joined) return null;
  let { score, parts } = computeScore();
  const last = J('club-sync') || {};
  const sig = JSON.stringify([parts.wqx, parts.act]);
  const pullDue = Date.now() - N('club-pull') > 15 * 60e3;
  if (!force && !pullDue && last.s === score && last.w === sig && last.p === progressSig() && Date.now() - (last.t || 0) < 6 * 3600e3) return null;
  const { fs, D } = await load();
  const uid = await studentUid();
  const ref = fs.doc(D, 'players', uid);
  const snap = await fs.getDoc(ref);
  if (!snap.exists()) { try { localStorage.removeItem('club-player'); } catch (e) {} return null; }
  if (force || pullDue) { await pullProgress(uid).catch(e => console.warn('progress pull', e)); ({ score, parts } = computeScore()); }
  const was = snap.data();
  const loc = computeScore(), season = seasonFields(was, loc, was.base | 0);
  if (loc.week <= FOUND_WEEK) score = Math.min(10000, score + (was.base | 0));
  const wsig = JSON.stringify([parts.wqx, parts.act]);
  if (was.score !== score || was.week !== season.week || was.total !== season.total || JSON.stringify([(was.parts || {}).wqx || null, (was.parts || {}).act || null]) !== wsig
      || !!(was.parts || {}).el !== !!parts.el || ((was.parts || {}).ek | 0) !== (parts.ek | 0) || ((was.parts || {}).ed | 0) !== (parts.ed | 0) || ((was.parts || {}).et | 0) !== (parts.et | 0) || ((was.parts || {}).epp | 0) !== (parts.epp | 0)
      || JSON.stringify((was.parts || {}).epw || {}) !== JSON.stringify(parts.epw || {}) || ((was.parts || {}).ws | 0) !== (parts.ws | 0)) {
    try { await fs.updateDoc(ref, { score, parts, ...season, updatedAt: fs.serverTimestamp() }); }
    catch (e) { if (!/permission/i.test(e && (e.code || e.message) || '')) throw e; await fs.updateDoc(ref, { score, parts, updatedAt: fs.serverTimestamp() }); }
  }
  await pushProgress(uid, force).catch(e => console.warn('progress backup', e));
  try { localStorage.setItem('club-sync', JSON.stringify({ t: Date.now(), s: score, w: wsig, p: progressSig() })); } catch (e) {}
  ensureAccount().catch(e => console.warn('recovery code', e));
  return score;
}

/* ---------- progress backup & recovery code: the same account (and the same points) on any device ---------- */
// Everything the tools save in this browser is backed up, except the site's own bookkeeping
// and the Kids Club (which has no registration).
const SKIP = /^(club-(sync|player|reg|code|code-seen|code-off|pull|last)|lv-synced|firebase|kd-|act$)/;
function collectProgress() {
  const out = {}; let size = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); if (!k || SKIP.test(k)) continue;
      const v = localStorage.getItem(k); if (v == null || v.length > 100000) continue;
      size += k.length + v.length; if (size > 300000) break;
      out[k] = v;
    }
  } catch (e) {}
  return out;
}
function hash(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = (h * 33 + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + ':' + str.length; }
function progressSig() { const o = collectProgress(); return hash(JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]))); }

/** Merges two saved values so that nothing learnt is ever lost: highest score, union of word lists, per-item best. */
function mergeVal(a, b) {
  if (a === undefined || a === null) return b;
  if (b === undefined || b === null) return a;
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (Array.isArray(a) && Array.isArray(b)) {
    const prim = x => x.every(v => v === null || typeof v !== 'object');
    if (prim(a) && prim(b) && (a.some(v => typeof v === 'string') || b.some(v => typeof v === 'string'))) return Array.from(new Set(a.concat(b)));
    for (let i = 0; i < Math.max(a.length, b.length); i++) { // e.g. [box, due day]: keep the further one
      const x = a[i], y = b[i];
      if (typeof x === 'number' && typeof y === 'number') { if (x !== y) return x > y ? a : b; continue; }
      if (x === undefined) return b; if (y === undefined) return a;
      break;
    }
    return a.length >= b.length ? a : b;
  }
  if (typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const o = { ...b }; Object.keys(a).forEach(k => { o[k] = mergeVal(a[k], b[k]); }); return o;
  }
  return a; // text settings: this device's choice wins
}
/** The points ledger is merged by DAY: counters of an older day never leak into a newer day (see computeScore). */
function mergePtsDay(local, cloud) {
  if (local == null) return cloud; if (cloud == null || local === cloud) return local;
  let a, b; try { a = JSON.parse(local); b = JSON.parse(cloud); } catch (e) { return local; }
  if (!a || typeof a !== 'object') return cloud; if (!b || typeof b !== 'object') return local;
  const o = { ...b, ...a }, mx = k => { if (a[k] != null || b[k] != null) o[k] = Math.max(+a[k] || 0, +b[k] || 0); };
  ['d', 'seen', 'got', 'rv', 'last', 'comp'].forEach(mx);
  const wa = +a.w || 0, wb = +b.w || 0;                      // season baseline: from the later season, the larger one within it
  if (wa !== wb) { const n = wa > wb ? a : b; o.w = n.w; o.w0 = n.w0; } else { o.w = a.w != null ? a.w : b.w; mx('w0'); }
  if (!!a.eps !== !!b.eps) { const n = a.eps ? a : b; o.eps = 1; if (wa === wb) o.w0 = n.w0; if (n.last != null) o.last = n.last; }   // Elite+ switch: the switched copy wins
  const ta = a.tt, tb = b.tt;                                // counted today: only from the same (or the later) day
  if (ta && tb) o.tt = ta.d === tb.d ? { d: ta.d, v: Math.max(+ta.v || 0, +tb.v || 0) } : (ta.d > tb.d ? ta : tb); else o.tt = ta || tb;
  delete o.t;
  return JSON.stringify(o);
}
function mergeRaw(local, cloud) {
  if (local == null) return cloud;
  if (cloud == null || local === cloud) return local;
  let a, b;
  try { a = JSON.parse(local); b = JSON.parse(cloud); } catch (e) { return local; }
  const m = mergeVal(a, b);
  return m === a ? local : m === b ? cloud : JSON.stringify(m);
}

/** Brings the cloud copy of my progress into this browser (merging, never replacing). */
async function pullProgress(uid) {
  const { fs, D } = await load();
  const snap = await fs.getDoc(fs.doc(D, 'progress', uid));
  try { localStorage.setItem('club-pull', String(Date.now())); } catch (e) {}
  if (!snap.exists()) return false;
  let cloud = {}; try { cloud = JSON.parse(snap.data().d || '{}') || {}; } catch (e) { return false; }
  Object.keys(cloud).forEach(k => {
    if (SKIP.test(k)) return;
    try { const cur = localStorage.getItem(k), m = (k === 'pts-day' ? mergePtsDay : mergeRaw)(cur, cloud[k]); if (m !== cur && m != null) localStorage.setItem(k, m); } catch (e) {}
  });
  return true;
}
/** Saves this browser's progress to the cloud (only when it changed). */
async function pushProgress(uid, force) {
  const sig = progressSig(), last = J('club-sync') || {};
  if (!force && last.p === sig) return false;
  const { fs, D } = await load();
  await fs.setDoc(fs.doc(D, 'progress', uid), { d: JSON.stringify(collectProgress()), updatedAt: fs.serverTimestamp() });
  return true;
}

// Recovery code: 8 characters without look-alikes (no 0/O, 1/I/L), shown as ABCD-2345.
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function cleanCode(s) { const c = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); return c.length === 8 ? c.slice(0, 4) + '-' + c.slice(4) : ''; }
const codeEmail = c => c.replace('-', '').toLowerCase() + '@students.english-club-score.firebaseapp.com';
const codePass = c => 'EH!' + c + '#club';
function newCode() { const r = crypto.getRandomValues(new Uint32Array(8)); let c = ''; for (let i = 0; i < 8; i++) c += ABC[r[i] % ABC.length]; return c.slice(0, 4) + '-' + c.slice(4); }

/** My recovery code, if this browser knows it. */
export function myCode() { try { return localStorage.getItem('club-code') || ''; } catch (e) { return ''; } }

/** Gives a registered student a recovery code: the anonymous account is linked to it, so the uid
 *  (and with it the name, points and everything else) stays exactly the same. Quiet and safe to repeat. */
export async function ensureAccount() {
  let joined = false; try { joined = !!localStorage.getItem('club-player'); } catch (e) {}
  if (!ready || !joined) return '';
  if (Date.now() - N('club-code-off') < 24 * 3600e3) return myCode();
  const { auth, fs, A, D } = await load();
  const u = await currentUser(A);
  if (!u) return '';
  let code = myCode();
  if (u.isAnonymous) {
    code = newCode();
    try { await auth.linkWithCredential(u, auth.EmailAuthProvider.credential(codeEmail(code), codePass(code))); }
    catch (e) {
      // 'operation-not-allowed': the teacher has not switched on Email/Password sign-in in Firebase yet.
      if (/operation-not-allowed|admin-restricted/i.test(e && e.code || '')) { try { localStorage.setItem('club-code-off', String(Date.now())); } catch (x) {} }
      throw e;
    }
    try { localStorage.setItem('club-code', code); localStorage.removeItem('club-code-seen'); localStorage.removeItem('club-code-off'); } catch (e) {}
  }
  if (!code) return '';
  // The teacher keeps a copy of every code, to help a student who forgets it.
  let saved = ''; try { saved = localStorage.getItem('club-code-saved') || ''; } catch (e) {}
  if (saved !== u.uid) {
    try { await fs.setDoc(fs.doc(D, 'recovery', u.uid), { code, at: fs.serverTimestamp() }); localStorage.setItem('club-code-saved', u.uid); } catch (e) { console.warn('recovery copy', e); }
  }
  return code;
}

/** Opens my account on this device with my recovery code. Progress already on this device is kept and merged in;
 *  if this device had made a new (temporary) account, it is removed so it does not appear twice on the board. */
export async function restore(raw) {
  const code = cleanCode(raw);
  if (!code) { const e = new Error('bad-format'); e.code = 'bad-format'; throw e; }
  const { auth, fs, A, D } = await load();
  // 1) Check the code on a separate sign-in first, so a wrong code changes nothing here.
  const appMod = await import(BASE + 'firebase-app.js');
  const probeApp = appMod.getApps().find(x => x.name === 'probe') || appMod.initializeApp(CONFIG, 'probe');
  const PA = auth.getAuth(probeApp);
  let target;
  try { target = (await auth.signInWithEmailAndPassword(PA, codeEmail(code), codePass(code))).user.uid; }
  catch (e) { const er = new Error('bad-code'); er.code = /network/i.test(e && e.code || '') ? 'network' : 'bad-code'; throw er; }
  finally { auth.signOut(PA).catch(() => {}); }
  // 2) Remove this device's temporary account (only if it is a different, code-less one).
  const cur = await currentUser(A);
  if (cur && cur.uid !== target && cur.isAnonymous) {
    try { const p = await fs.getDoc(fs.doc(D, 'players', cur.uid)); if (p.exists()) { const n = fs.doc(D, 'nicks', nickId(p.data().nick)), o = await fs.getDoc(n); if (o.exists() && o.data().uid === cur.uid) await fs.deleteDoc(n); } } catch (e) {}
    for (const c of ['players', 'private']) { try { await fs.deleteDoc(fs.doc(D, c, cur.uid)); } catch (e) {} }
  }
  // 3) Sign in to the real account and bring its progress here.
  await auth.signInWithEmailAndPassword(A, codeEmail(code), codePass(code));
  try {
    ['club-sync', 'club-pull', 'club-code-saved', 'lv-synced'].forEach(k => localStorage.removeItem(k));
    localStorage.setItem('club-code', code); localStorage.setItem('club-code-seen', '1');
    localStorage.setItem('club-player', '1'); localStorage.setItem('club-reg', '1');
  } catch (e) {}
  await pullProgress(target);
  await sync(true);
  return myEntry();
}

/** Shows the recovery code once, on any page, right after it is created. */
export function showCodeOnce() {
  const code = myCode();
  let seen = true; try { seen = !!localStorage.getItem('club-code-seen'); } catch (e) {}
  if (!code || seen || document.getElementById('codeCard') || /\/(honor|teacher)\.html$/.test(location.pathname)) return;
  const d = document.createElement('div');
  d.id = 'codeCard'; d.dir = 'rtl'; d.setAttribute('role', 'dialog');
  d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:rgba(255,252,244,.82);padding:16px;font-family:Tajawal,"Segoe UI",Tahoma,sans-serif';
  d.innerHTML = `<div style="max-width:440px;width:100%;background:#fff;border:2px solid #f0d58a;border-radius:24px;padding:22px 20px;box-shadow:0 18px 50px rgba(120,90,0,.18);text-align:center;color:#2a2a3d;font-size:19px;line-height:1.7">
    <div style="font-size:2.4rem">🔑</div>
    <b style="font-size:1.3rem;display:block">هذا رمز حسابك</b>
    <p style="margin:8px 0">به تفتح حسابك ونقاطك من أي جهاز أو متصفح آخر.</p>
    <div dir="ltr" style="font-family:Lexend,monospace;font-size:2.1rem;font-weight:700;letter-spacing:3px;background:#fff6dc;border:2px dashed #e0b84a;border-radius:16px;padding:10px;margin:10px 0">${code}</div>
    <p style="margin:6px 0;color:#a35a00;font-weight:700">📸 صوّر هذه الشاشة أو اكتب الرمز في دفترك الآن.</p>
    <button type="button" style="font:inherit;font-weight:800;font-size:1.1rem;border:0;border-radius:999px;background:#16825d;color:#fff;padding:10px 26px;margin-top:8px;cursor:pointer">حفظته ✓</button></div>`;
  d.querySelector('button').onclick = () => { try { localStorage.setItem('club-code-seen', '1'); } catch (e) {} d.remove(); };
  document.body.appendChild(d);
}

/** Fields that keep a player's seasons: this week, all-time total (plus points merged in by the teacher), and every week's points. */
function seasonFields(was, loc, base) {
  const wk = { ...(was.wk || {}) };
  // a season that was still on the board when it ended keeps its last score
  if (was.week >= FIRST_WEEK - 1 && was.week !== loc.week && !(String(was.week) in wk)) wk[was.week] = was.score | 0;
  wk[loc.week] = loc.week <= FOUND_WEEK ? Math.min(10000, loc.score + base) : loc.score;
  const ks = Object.keys(wk).map(Number).sort((a, b) => b - a); ks.slice(60).forEach(k => { delete wk[k]; });
  return { week: loc.week, total: Math.min(10000000, Math.round(loc.total + base)), wk };
}
const wkOf = r => r.week === undefined ? FOUND_WEEK : r.week;   // accounts from before the seasons belong to the founding season
const thisWeek = rows => { const w = weekNo(); return rows.filter(r => wkOf(r) === w).sort((a, b) => (b.score || 0) - (a.score || 0)); };
/** A week's points for a player (the score itself while that week was still their latest). */
export const weekPts = (r, w) => {
  let p = (r.wk && r.wk[w] !== undefined) ? (r.wk[w] | 0) : (wkOf(r) === w ? (r.score | 0) : 0);
  if (w === FOUND_WEEK && wkOf(r) <= FOUND_WEEK) p = Math.max(p, Math.min(10000, r.total | 0), r.score | 0);
  return p;
};
/** The stars of every finished week, newest first: [{w, top: [rows with .s]}], and how many times each player was a star. */
export function stars(rows) {
  const now = weekNo(), weeks = [], count = {};
  for (let w = now - 1; w >= FIRST_WEEK; w--) {
    const top = rows.map(r => ({ ...r, s: weekPts(r, w) })).filter(r => r.s > 0).sort((a, b) => b.s - a.s).slice(0, STARS_N);
    top.forEach(r => { count[r.id] = (count[r.id] || 0) + 1; });
    weeks.push({ w, top });
  }
  return { weeks, count };
}

/** Approved players with points this season, highest first. */
export async function board(limit) {
  const all = await boardAll();
  const rows = thisWeek(all);
  return limit ? rows.slice(0, limit) : rows;
}
/** The elite board (مسار النخبة): approved players who reached B1 or above, same weekly points. */
export async function eliteBoard() {
  const rows = await board();
  return rows.filter(r => r.parts && r.parts.el === 1);
}
/** Elite+ weekly stars: the top EP_STARS_N of every finished week (by parts.epw), newest first, and how often each was a star. */
export function plusStars(rows) {
  const cur = weekNo(), weeks = [], count = {};
  for (let w = cur - 1; w >= EP_FIRST_WEEK; w--) {
    const top = (rows || []).map(r => ({ ...r, s: ((r.parts || {}).epw || {})[w] | 0 })).filter(r => r.s > 0).sort((a, b) => b.s - a.s).slice(0, EP_STARS_N);
    top.forEach(r => { count[r.id] = (count[r.id] || 0) + 1; });
    weeks.push({ w, top });
  }
  return { weeks, count };
}
/** This week's Elite+ points of a player. */
export const plusWeek = r => (((r || {}).parts || {}).epw || {})[weekNo()] | 0;
/** The Elite+ board (النخبة+): approved players ranked by all their Elite+ points (parts.epp). */
export async function plusBoard() {
  const all = await boardAll();
  return (all || []).filter(r => r.parts && (r.parts.epp | 0) > 0).sort((a, b) => (b.parts.epp | 0) - (a.parts.epp | 0));
}
/** Every approved player (for the stars list). */
export async function boardAll() {
  const { fs, D } = await load();
  const q = fs.query(fs.collection(D, 'players'), fs.where('approved', '==', true));
  const snap = await fs.getDocs(q);
  const rows = []; snap.forEach(d => rows.push({ id: d.id, ...d.data() }));
  return rows;
}

/** Live board: calls cb(rows) now and again whenever any approved player's points change. Returns a stop function. */
export async function watchBoard(cb, limit) {
  const { fs, D } = await load();
  const q = fs.query(fs.collection(D, 'players'), fs.where('approved', '==', true));
  return fs.onSnapshot(q, snap => {
    const all = []; snap.forEach(d => all.push({ id: d.id, ...d.data() }));
    const rows = thisWeek(all);
    cb(limit ? rows.slice(0, limit) : rows, all);
  }, err => console.warn(err));
}

/* ---------- teacher ---------- */
export async function teacherSignIn() {
  const { auth, TA: A } = await load();
  const r = await auth.signInWithPopup(A, new auth.GoogleAuthProvider());
  return r.user;
}
export async function teacherUser() {
  const { TA: A } = await load();
  const u = await currentUser(A);
  return u && !u.isAnonymous ? u : null;
}
export async function teacherSignOut() { const { auth, TA: A } = await load(); await auth.signOut(A); }
export async function allPlayers() {
  const { fs, TD: D } = await load();
  const snap = await fs.getDocs(fs.collection(D, 'players'));
  const rows = []; snap.forEach(d => rows.push({ id: d.id, ...d.data() }));
  return rows;
}
/** Teacher: makes sure the database holds the current suggested-nickname list (the rules read it from there). */
export async function syncSuggested() {
  const { fs, TD: D } = await load();
  const ref = fs.doc(D, 'config', 'nicks'), snap = await fs.getDoc(ref);
  const cur = snap.exists() ? snap.data().list || [] : [];
  const d = snap.exists() ? snap.data() : {}, same = (x, y) => (x || []).length === y.length && y.every((v, i) => v === x[i]);
  if (same(cur, SUGGESTED) && same(d.a, NICK_A) && same(d.af, NICK_AF) && same(d.b, NICK_B) && same(d.c, NICK_C) && same(d.cf, NICK_CF)) return false;
  await fs.setDoc(ref, { list: SUGGESTED, a: NICK_A, af: NICK_AF, b: NICK_B, c: NICK_C, cf: NICK_CF });
  return true;
}
/** Teacher: every student's recovery code, keyed by uid. */
export async function allCodes() {
  const { fs, TD: D } = await load();
  const snap = await fs.getDocs(fs.collection(D, 'recovery'));
  const out = {}; snap.forEach(d => { out[d.id] = d.data().code; });
  return out;
}
/** Teacher: one student's progress backup (everything the tools saved on the student's devices), as an object of parsed values. */
export async function teacherProgress(uid) {
  const { fs, TD: D } = await load();
  const snap = await fs.getDoc(fs.doc(D, 'progress', uid));
  if (!snap.exists()) return null;
  let raw = {}; try { raw = JSON.parse(snap.data().d || '{}'); } catch (e) {}
  const out = {}; Object.keys(raw).forEach(k => { try { out[k] = JSON.parse(raw[k]); } catch (e) { out[k] = raw[k]; } });
  const t = snap.data().updatedAt; out.__at = t && t.toMillis ? t.toMillis() : 0;
  return out;
}
/** Teacher: moves the points of an old account (made on a lost device) into the student's current account, then removes the old one. */
export async function mergeInto(targetId, fromId) {
  const { fs, TD: D } = await load();
  const [t, f] = await Promise.all([fs.getDoc(fs.doc(D, 'players', targetId)), fs.getDoc(fs.doc(D, 'players', fromId))]);
  if (!t.exists() || !f.exists()) throw new Error('not-found');
  const add = (f.data().total | 0) || (f.data().score | 0), base = (t.data().base | 0) + add;
  await fs.updateDoc(fs.doc(D, 'players', targetId), { base, total: (t.data().total | 0) + add });
  await remove(fromId);
  return add;
}
export async function setApproved(id, v) { const { fs, TD: D } = await load(); await fs.updateDoc(fs.doc(D, 'players', id), { approved: !!v }); }
export async function setRegionFor(id, region) { const { fs, TD: D } = await load(); await fs.updateDoc(fs.doc(D, 'players', id), { region: cleanText(region, 30) }); }
/** Teacher: renames a student. Refused (nick-taken) when another account uses or holds the name; moves the reservation. */
export async function rename(id, nick) {
  const { fs, TD: D } = await load(); nick = cleanNick(nick);
  const ref = fs.doc(D, 'players', id), cur = await fs.getDoc(ref), oldNick = cur.exists() ? cur.data().nick : '';
  const all = await allPlayers();
  if (all.some(r => r.id !== id && nickId(r.nick) === nickId(nick))) throw takenErr();
  const own = await nickOwner(fs, D, nick);
  if (own.uid && own.uid !== id && all.some(r => r.id === own.uid)) throw takenErr();
  if (!own.on) { await fs.updateDoc(ref, { nick }); return; }   // rules not published yet
  const b = fs.writeBatch(D);
  b.set(fs.doc(D, 'nicks', nickId(nick)), { uid: id, nick });
  b.update(ref, { nick });
  if (oldNick && nickId(oldNick) !== nickId(nick)) { const o = await fs.getDoc(fs.doc(D, 'nicks', nickId(oldNick))); if (o.exists() && o.data().uid === id) b.delete(o.ref); }
  await b.commit();
}
export async function remove(id) {
  const { fs, TD: D } = await load();
  try { const p = await fs.getDoc(fs.doc(D, 'players', id)); if (p.exists()) { const n = fs.doc(D, 'nicks', nickId(p.data().nick)), o = await fs.getDoc(n); if (o.exists() && o.data().uid === id) await fs.deleteDoc(n); } } catch (e) {}
  await fs.deleteDoc(fs.doc(D, 'players', id)); try { await fs.deleteDoc(fs.doc(D, 'private', id)); } catch (e) {}
}
/** Teacher: reserves every current nickname for its account (first: approved, then most points) and frees names whose
 *  account is gone. Returns {added, freed, clash: [{id, owner}]} — clash = an account whose name is held by another account.
 *  Throws (permission) while the new rules are not published. */
export async function syncNicks(rows) {
  const { fs, TD: D } = await load();
  const snap = await fs.getDocs(fs.collection(D, 'nicks'));
  const held = {}; snap.forEach(d => { held[d.id] = d.data().uid; });
  const ids = new Set(rows.map(r => r.id)), order = [...rows].sort((a, b) => (b.approved === true) - (a.approved === true) || ((b.total || b.score || 0) - (a.total || a.score || 0)));
  let added = 0, freed = 0; const clash = [], ops = [];
  Object.keys(held).forEach(k => { if (!ids.has(held[k])) { ops.push(['del', k]); delete held[k]; freed++; } });
  order.forEach(r => { const k = nickId(r.nick); if (!k || k === '.' || k === '..') return;
    if (!held[k]) { held[k] = r.id; ops.push(['set', k, { uid: r.id, nick: cleanNick(r.nick) }]); added++; }
    else if (held[k] !== r.id) clash.push({ id: r.id, owner: held[k] }); });
  for (let i = 0; i < ops.length; i += 400) {
    const b = fs.writeBatch(D);
    ops.slice(i, i + 400).forEach(o => o[0] === 'del' ? b.delete(fs.doc(D, 'nicks', o[1])) : b.set(fs.doc(D, 'nicks', o[1]), o[2]));
    await b.commit();
  }
  return { added, freed, clash };
}

/* ---------- level check (a before test and an after test): readable only by the student and the teacher ---------- */
const cleanResult = r => ({ score: r.score | 0, max: r.max | 0, level: cleanText(r.level, 10), v: r.v | 0, g: r.g | 0, r: r.r | 0, l: r.l | 0, at: Math.round(+r.at || Date.now()) });
export async function myLevels() {
  const { fs, D } = await load();
  const uid = await studentUid();
  const snap = await fs.getDoc(fs.doc(D, 'levels', uid));
  return snap.exists() ? snap.data() : {};
}
/** Saves the before ('pre') or after ('post') result. The before test is saved once; a new after test can follow every 4 weeks. */
export async function saveLevel(kind, r) {
  const { fs, D } = await load();
  const uid = await studentUid();
  // A new after test (every 4 weeks): the previous after result moves to `prev`, so nothing is lost.
  if (kind === 'post') {
    const snap = await fs.getDoc(fs.doc(D, 'levels', uid)), cur = snap.exists() ? snap.data() : {};
    if (cur.post) {
      if (+cur.post.at >= +r.at) return;   // already saved
      await fs.setDoc(fs.doc(D, 'levels', uid), { post: cleanResult(r), prev: (cur.prev || []).concat([cur.post]), updatedAt: fs.serverTimestamp() }, { merge: true });
      return;
    }
  }
  await fs.setDoc(fs.doc(D, 'levels', uid), { [kind]: cleanResult(r), updatedAt: fs.serverTimestamp() }, { merge: true });
}
/** Whether the teacher has opened the after test. */
export async function levelsConfig() {
  const { fs, D } = await load();
  const snap = await fs.getDoc(fs.doc(D, 'config', 'levels'));
  return snap.exists() ? snap.data() : {};
}
export async function teacherLevelsConfig() {
  const { fs, TD: D } = await load();
  const snap = await fs.getDoc(fs.doc(D, 'config', 'levels'));
  return snap.exists() ? snap.data() : {};
}
export async function setPostOpen(v) { const { fs, TD: D } = await load(); await fs.setDoc(fs.doc(D, 'config', 'levels'), { postOpen: !!v }, { merge: true }); }
/** Teacher: every student's results, keyed by uid. */
export async function allLevels() {
  const { fs, TD: D } = await load();
  const snap = await fs.getDocs(fs.collection(D, 'levels'));
  const out = {}; snap.forEach(d => { out[d.id] = d.data(); });
  return out;
}
/** Teacher: lets a student take a test again ('pre', 'post' or 'all'). */
export async function resetLevel(id, kind) {
  const { fs, TD: D } = await load();
  const ref = fs.doc(D, 'levels', id);
  if (kind === 'all') return fs.deleteDoc(ref);
  await fs.updateDoc(ref, kind === 'pre' ? { pre: fs.deleteField(), post: fs.deleteField() } : { post: fs.deleteField() });
}

/** Sends level-check results kept only on this device (taken while the database did not accept them yet). */
let pushing = false;
export async function pushLevels() {
  if (!ready || pushing) return;
  let res = {}, done = {};
  try { res = JSON.parse(localStorage.getItem('lv-results') || '{}') || {}; done = JSON.parse(localStorage.getItem('lv-synced') || '{}') || {}; } catch (e) { return; }
  const todo = ['pre', 'post'].filter(k => res[k] && !done[k]);
  if (!todo.length) return;
  pushing = true;
  try {
    const cloud = await myLevels();
    for (const k of ['pre', 'post']) {
      if (!res[k] || done[k]) continue;
      if (!cloud[k]) { if (k === 'post' && !cloud.pre) break; await saveLevel(k, res[k]); cloud[k] = res[k]; }
      done[k] = true;
    }
  } finally {
    pushing = false;
    try { localStorage.setItem('lv-synced', JSON.stringify(done)); } catch (e) {}
  }
}
