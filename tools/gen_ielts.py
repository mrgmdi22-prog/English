# Generates ielts.html (IELTS preparation page of the English Club).
# Edit the data below, then run:  python3 tools/gen_ielts.py && python3 tools/build_app.py
import html, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

# Each section: id, icon, colour, tint, title, English sub-line, Arabic note, cards.
# Each card: (badge, English name, provider, Arabic description, url, tag)
# tag = '' or a short note such as 'مجاني' shown as a small chip.
SECTIONS = [
  ("start", "⭐", "#2563c9", "#e8f0fd", "ابدأ من هنا", "Official practice · الجهات المالكة للاختبار",
   "نماذج رسمية بشكل الاختبار الحقيقي. ابدأ بواحد منها لتعرف مستواك قبل أي دورة", [
    ("BC", "Free IELTS practice tests", "British Council · Take IELTS", "اختبارات تجريبية للمهارات الأربع بشكل الاختبار الحقيقي، مع الإجابات.", "https://takeielts.britishcouncil.org/prepare-test/practice-tests", "مجاني"),
    ("IELTS", "Official sample test questions", "ielts.org", "أسئلة نموذجية رسمية لكل قسم في النسختين الأكاديمية والعامة، مع ملفات الصوت ومفاتيح الإجابة.", "https://ielts.org/take-a-test/preparation-resources/sample-test-questions", "مجاني"),
    ("IDP", "IELTS Prepare", "IDP · IELTS", "أسئلة تدريبية ومقالات إرشادية وتجربة الاختبار على الحاسب.", "https://ielts.idp.com/prepare", "مجاني"),
    ("CAM", "IELTS sample paper", "Cambridge University Press & Assessment", "نموذج ورقي كامل للتحميل من الجهة التي تكتب أسئلة الاختبار.", "https://www.cambridgeenglish.org/exams-and-tests/ielts/preparation/", "مجاني"),
  ]),
  ("courses", "🎓", "#1e3a8a", "#e6ebf8", "دورات كاملة", "Coursera · FutureLearn · edX",
   "دورات جامعية منظمة بالفيديو والتمارين. اختر دورة واحدة فقط وأكملها", [
    ("FL", "Understanding IELTS: Techniques for English Language Tests", "British Council · FutureLearn", "دورة المجلس الثقافي البريطاني الشهيرة: تعرّفك بأجزاء الاختبار كلها وطرق الإجابة. تناسب مستوى B1 فما فوق.", "https://www.futurelearn.com/courses/understanding-ielts", "وصول مجاني محدود"),
    ("UQ", "IELTS Academic Test Preparation", "University of Queensland · edX", "ثمانية أسابيع تغطي المهارات الأربع مع اختبار تجريبي لكل مهارة. المشاهدة مجانية والشهادة اختيارية.", "https://www.edx.org/learn/test-prep/the-university-of-queensland-ielts-academic-test-preparation", "مجاني"),
    ("UCI", "IELTS Preparation Specialization", "UC Irvine · Coursera", "ثلاث دورات قصيرة: الكتابة، ثم الاستماع والمحادثة، ثم القراءة. ادخل كل دورة وحدها واختر المشاهدة المجانية (Audit) إن ظهرت.", "https://www.coursera.org/specializations/ielts-preparation", "مشاهدة مجانية"),
    ("RTI", "Road to IELTS · Test Drive", "British Council", "النسخة المجانية من دورة المجلس الثقافي الرسمية. ومن يحجز الاختبار مع المجلس يحصل على نسخة أكبر مجاناً.", "https://www.roadtoielts.com/", "مجاني"),
    ("UD", "IELTS free courses", "Udemy · دورات مجانية", "نتائج البحث مفلترة على الدورات المجانية. اختر الأعلى تقييماً.", "https://www.udemy.com/courses/search/?price=price-free&q=ielts", "مجاني"),
  ]),
  ("listening", "🎧", "#11826a", "#e3f6ef", "الاستماع", "Listening · 30 دقيقة · 40 سؤالاً",
   "اعتد على اللهجات البريطانية والأسترالية والأمريكية، والتقاط الأرقام والأسماء والتهجئة", [
    ("FL", "Understanding IELTS: Listening", "British Council · FutureLearn", "دورة ثلاثة أسابيع لقسم الاستماع: أنواع الأسئلة وطرق التقاط الإجابة.", "https://www.futurelearn.com/courses/understanding-ielts-listening", "وصول مجاني محدود"),
    ("UCI", "IELTS Listening and Speaking", "UC Irvine · Coursera", "دورة قصيرة لقسمي الاستماع والمحادثة مع تمارين ونصائح.", "https://www.coursera.org/learn/ielts-listening-speaking", "مشاهدة مجانية"),
    ("6M", "6 Minute English", "BBC Learning English", "حلقات من ست دقائق مع النص المكتوب والمفردات.", "https://www.bbc.co.uk/learningenglish/english/features/6-minute-english", "مجاني"),
    ("TED", "TED Talks", "محاضرات تشبه الجزء الرابع", "محاضرات قصيرة مع نص مكتوب وترجمة، للتدرّب على المحاضرات الأكاديمية.", "https://www.ted.com/talks", "مجاني"),
    ("YT", "IELTS listening practice tests", "يوتيوب · بحث جاهز", "اختبارات صوتية كاملة بالأسئلة. أوقف التسجيل وصحّح بعد كل جزء.", "https://www.youtube.com/results?search_query=IELTS+listening+practice+test+with+answers", ""),
  ]),
  ("reading", "📰", "#c4532f", "#fdece5", "القراءة", "Reading · 60 دقيقة · 40 سؤالاً",
   "السرعة وإدارة الوقت، وأصعب الأسئلة: True / False / Not Given ومطابقة العناوين", [
    ("FL", "Understanding IELTS: Reading", "British Council · FutureLearn", "دورة ثلاثة أسابيع لقسم القراءة: أنواع الأسئلة وإدارة الوقت.", "https://www.futurelearn.com/courses/understanding-ielts-reading", "وصول مجاني محدود"),
    ("UCI", "IELTS Reading Section Skills Mastery", "UC Irvine · Coursera", "استراتيجيات القراءة السريعة والبحث عن المعلومة في النص.", "https://www.coursera.org/learn/ielts-reading-section-skills-mastery", "مشاهدة مجانية"),
    ("LIZ", "IELTS Liz", "شرح أنواع الأسئلة", "شرح كل نوع من أسئلة القراءة مع تمارين ونصائح.", "https://ieltsliz.com/", "مجاني"),
    ("TC", "The Conversation", "قراءة أكاديمية يومية", "مقالات يكتبها أساتذة جامعات بأسلوب قريب من نصوص الاختبار.", "https://theconversation.com/global", "مجاني"),
    ("YT", "IELTS reading strategies", "يوتيوب · بحث جاهز", "شروحات مرئية لأصعب الأسئلة وكيف تتجنب الفخاخ.", "https://www.youtube.com/results?search_query=IELTS+reading+true+false+not+given+strategy", ""),
  ]),
  ("writing", "✍️", "#a26f00", "#fff4d6", "الكتابة", "Writing · 60 دقيقة · مهمتان",
   "المهمة الأولى: رسم بياني (الأكاديمي) أو رسالة (العام). المهمة الثانية: مقالة رأي أو نقاش", [
    ("FL", "Understanding IELTS: Writing", "British Council · FutureLearn", "معايير التصحيح وما يبحث عنه الممتحن، وكيف تكتب المهمتين.", "https://www.futurelearn.com/courses/understanding-ielts-writing", "وصول مجاني محدود"),
    ("UCI", "IELTS Writing Section Skills Mastery", "UC Irvine · Coursera", "دورة قصيرة لكل أنواع مهام الكتابة مع الأخطاء الشائعة.", "https://www.coursera.org/learn/ielts-writing", "مشاهدة مجانية"),
    ("SIM", "IELTS Simon", "إجابات نموذجية", "موقع ممتحن سابق: إجابات نموذجية للمهمتين مع تحليل الأسلوب.", "https://ielts-simon.com/", "مجاني"),
    ("E2", "E2 IELTS", "قناة يوتيوب", "بناء المقالة والفقرة ومعايير التصحيح.", "https://www.youtube.com/@E2IELTS", "مجاني"),
    ("T1", "IELTS writing task 1", "وصف الرسوم البيانية", "طريقة كتابة الملخص ووصف الاتجاهات والمقارنات.", "https://www.youtube.com/results?search_query=IELTS+academic+writing+task+1+band+9", ""),
    ("LET", "IELTS letter writing", "النسخة العامة", "الرسائل الرسمية وشبه الرسمية والودية.", "https://www.youtube.com/results?search_query=IELTS+general+training+letter+writing", ""),
  ]),
  ("speaking", "🗣️", "#0e7f94", "#e0f3f6", "المحادثة", "Speaking · 11 – 14 دقيقة · 3 أجزاء",
   "الطلاقة والنطق وتنوع المفردات. سجّل صوتك دائماً، فالممتحن يقيّم ما يسمعه فقط", [
    ("FL", "Understanding IELTS: Speaking", "British Council · FutureLearn", "شكل المقابلة ومعايير التقييم وبناء الثقة في الحديث.", "https://www.futurelearn.com/courses/understanding-ielts-speaking", "وصول مجاني محدود"),
    ("MT", "IELTS speaking mock test", "يوتيوب · بحث جاهز", "مقابلات كاملة بدرجات مختلفة لتسمع الفرق بين 6 و8.", "https://www.youtube.com/results?search_query=IELTS+speaking+mock+test+band+8", ""),
    ("YG", "YouGlish", "النطق الصحيح", "اكتب أي كلمة واسمعها في مقاطع حقيقية بلهجات مختلفة.", "https://youglish.com/", "مجاني"),
    ("P2", "IELTS cue card practice", "الجزء الثاني", "التحدث دقيقتين بعد دقيقة تحضير.", "https://www.youtube.com/results?search_query=IELTS+speaking+part+2+cue+card+practice", ""),
  ]),
  ("vocab", "📚", "#5e7a1e", "#edf3dd", "المفردات والقواعد", "أساس كل المهارات",
   "قائمة الكلمات الأكاديمية تظهر كثيراً في القراءة والاستماع، والقواعد الدقيقة ترفع درجة الكتابة والمحادثة", [
    ("KA", "Grammar", "Khan Academy", "دروس فيديو قصيرة وتمارين بتصحيح فوري: أقسام الكلام، وبناء الجملة، وعلامات الترقيم.", "https://www.khanacademy.org/humanities/grammar", "مجاني"),
    ("GR", "LearnEnglish Grammar", "British Council", "دروس قواعد بمستويات متدرجة مع تمارين تصحيح فوري.", "https://learnenglish.britishcouncil.org/grammar", "مجاني"),
    ("AWL", "The Academic Word List", "Victoria University of Wellington", "570 عائلة كلمات أكاديمية في قوائم فرعية. (وعندنا في النادي قائمة AWL بتمارينها).", "https://www.wgtn.ac.nz/lals/resources/academicwordlist", "مجاني"),
    ("CD", "Cambridge Dictionary", "إنجليزي – عربي", "المعنى والنطق البريطاني والأمريكي وأمثلة الاستعمال.", "https://dictionary.cambridge.org/dictionary/english-arabic/", "مجاني"),
  ]),
  ("arabic", "🌍", "#7d6338", "#f3ecdf", "شروحات بالعربي", "للبداية فقط",
   "شرح بالعربية يساعدك على فهم شكل الاختبار قبل الانتقال إلى المصادر الإنجليزية", [
    ("ع", "شرح آيلتس بالعربي", "يوتيوب · بحث جاهز", "شروحات عربية لأقسام الاختبار ونصائح من مختبرين سابقين.", "https://www.youtube.com/results?search_query=%D8%B4%D8%B1%D8%AD+%D8%A7%D8%AE%D8%AA%D8%A8%D8%A7%D8%B1+%D8%A7%D9%8A%D9%84%D8%AA%D8%B3+%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A", ""),
    ("ع", "شرح كتابة آيلتس بالعربي", "يوتيوب · بحث جاهز", "بناء المقالة والرسالة بشرح عربي خطوة بخطوة.", "https://www.youtube.com/results?search_query=%D8%B4%D8%B1%D8%AD+%D9%83%D8%AA%D8%A7%D8%A8%D8%A9+%D8%A7%D9%8A%D9%84%D8%AA%D8%B3+%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A", ""),
  ]),
]

JUMP = [("start", "⭐ ابدأ"), ("courses", "🎓 الدورات"), ("listening", "🎧 الاستماع"), ("reading", "📰 القراءة"),
        ("writing", "✍️ الكتابة"), ("speaking", "🗣️ المحادثة"), ("vocab", "📚 المفردات والقواعد"),
        ("arabic", "🌍 بالعربي"), ("plan", "🗓️ الخطة")]

e = html.escape
ar = lambda s: any('\u0600' <= ch <= '\u06ff' for ch in s)

def card(c, t, cd):
    badge, name, prov, desc, url, tag = cd
    nm = f'<b class="ar">{e(name)}</b>' if ar(name) else f'<b>{e(name)}</b>'
    tg = f'<span class="tag">{e(tag)}</span>' if tag else ''
    return (f'      <a class="site" style="--c:{c};--t:{t}" href="{e(url)}" target="_blank" rel="noopener">\n'
            f'        <div class="top"><span class="ic" aria-hidden="true">{e(badge)}</span><div>{nm}<small>{e(prov)}</small></div></div>\n'
            f'        <p>{e(desc)}</p><span class="foot"><span class="go">افتح الموقع ↗</span>{tg}</span></a>')

def section(s):
    sid, ic, c, t, title, sub, note, cards = s
    body = "\n".join(card(c, t, cd) for cd in cards)
    return (f'  <section id="{sid}" aria-labelledby="h-{sid}">\n'
            f'    <div class="sh"><span class="b" style="background:{t}" aria-hidden="true">{ic}</span><div><h2 id="h-{sid}" style="color:{c}">{e(title)}</h2>'
            f'<p class="sub"><bdi dir="ltr">{e(sub)}</bdi></p><p>{e(note)}</p></div></div>\n'
            f'    <div class="grid">\n{body}\n    </div>\n  </section>\n')

src = (ROOT / "ielts.html").read_text(encoding="utf-8")
head = src.split("<style>")[0]

STYLE = """<style>
/* IELTS preparation plan (generated by tools/gen_ielts.py): jump chips, skills strip, band ruler, shelves of free resources, 8-week plan, weekly table. */
:root{color-scheme:light;--paper:#f8f9fe;--card:#fff;--ink:#232c47;--muted:#5a6482;--line:#e4e8f3;--blue:#2563c9;--blue-soft:#e8f0fd;
  --ar:"Tajawal","Segoe UI",Tahoma,sans-serif;--en:"Lexend","Segoe UI",system-ui,sans-serif;--ease:cubic-bezier(.2,.7,.2,1)}
*{box-sizing:border-box}
html{background:var(--paper);scroll-behavior:smooth}
body{margin:0;background:radial-gradient(900px 380px at 50% -120px,#e3eeff,transparent 70%),var(--paper);color:var(--ink);font-family:var(--ar);font-size:19px;line-height:1.7;
  padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
a:focus-visible{outline:3px solid var(--blue);outline-offset:3px;border-radius:20px}
.wrap{max-width:1000px;margin:0 auto;padding:64px 16px 64px}
header{text-align:center}
.chip{display:inline-block;background:#fff;color:var(--blue);font-weight:800;font-size:.95rem;border-radius:999px;padding:5px 18px;border:1px solid #cfe0fb}
h1{font-size:clamp(2.1rem,7vw,3.1rem);font-weight:800;margin:12px 0 6px;line-height:1.2}
h1 bdi{font-family:var(--en);letter-spacing:.04em}
header p{margin:0 auto;color:var(--muted);font-size:1.1rem;max-width:34em;text-wrap:balance}
.tip{margin:22px auto 0;max-width:720px;background:#fff;border:1.5px solid var(--line);border-radius:20px;padding:12px 18px;font-size:1.02rem;color:var(--muted);text-align:start}
.tip b{color:var(--ink)}
.tip ol{margin:6px 0 0;padding-inline-start:1.3em}
.jump{margin:22px 0 0;display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.jump a{flex:none;text-decoration:none;color:var(--ink);background:#fff;border:1.5px solid var(--line);border-radius:999px;padding:6px 15px;font-weight:800;font-size:1rem;white-space:nowrap}
.jump a:hover{border-color:#9dbcf0;color:var(--blue)}
.skills{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:22px}
.sk{border-radius:20px;padding:14px 18px;background:var(--t);color:var(--c)}
.sk b{display:block;font-size:1.35rem;font-weight:800;line-height:1.3}
.sk i{display:block;font-style:normal;font-family:var(--en);font-weight:600;font-size:.82rem;letter-spacing:.08em}
.sk span{display:block;color:var(--ink);font-size:1.02rem;margin-top:4px}
.ruler{margin-top:22px;background:#fff;border:1.5px solid var(--line);border-radius:22px;padding:18px}
.ruler h2{margin:0 0 10px;font-size:1.4rem;font-weight:800}
.scale{display:grid;grid-template-columns:repeat(10,1fr);gap:6px;direction:ltr}
.scale span{border-radius:10px;background:var(--blue-soft);color:var(--blue);text-align:center;font-family:var(--en);font-weight:600;font-size:1.25rem;padding:8px 0}
.scale .g{background:var(--blue);color:#fff}
.ruler p{margin:10px 0 0;color:var(--muted);font-size:1.02rem}
section{margin-top:38px;scroll-margin-top:16px}
.sh{display:flex;align-items:center;gap:12px;margin-bottom:12px}
.sh .b{width:48px;height:48px;border-radius:15px;display:grid;place-items:center;font-size:1.5rem;flex:none}
.sh h2{margin:0;font-size:1.55rem;font-weight:800;line-height:1.25}
.sh p{margin:0;color:var(--muted);font-size:1rem}
.sh p.sub{font-weight:700}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px}
.site{--c:var(--blue);--t:var(--blue-soft);display:flex;flex-direction:column;gap:6px;text-decoration:none;color:inherit;background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:18px;
  transition:transform .22s var(--ease),box-shadow .22s var(--ease),border-color .22s}
.site:hover{transform:translateY(-4px);border-color:color-mix(in srgb,var(--c) 45%,white);box-shadow:0 18px 32px -24px color-mix(in srgb,var(--c) 70%,black)}
.site .top{display:flex;align-items:center;gap:12px}
.site .ic{width:50px;height:50px;border-radius:15px;background:var(--t);color:var(--c);display:grid;place-items:center;font-family:var(--en);font-weight:600;font-size:1.05rem;flex:none}
.site b{font-family:var(--en);font-weight:600;font-size:1.12rem;direction:ltr;text-align:right;line-height:1.3;display:block}
.site b.ar{font-family:var(--ar);font-weight:800;direction:rtl}
.site small{display:block;color:var(--c);font-size:.92rem;font-weight:700}
.site p{margin:0;color:var(--muted);font-size:1.02rem;line-height:1.65;flex:1}
.site .foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:4px}
.site .go{font-weight:800;font-size:.98rem;color:var(--c);background:var(--t);border-radius:999px;padding:5px 14px}
.site .tag{font-size:.88rem;font-weight:800;color:#2b7a4b;background:#e6f6ec;border-radius:999px;padding:3px 11px}
.phases{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}
.ph{background:#fff;border:1.5px solid var(--line);border-radius:22px;padding:18px}
.ph .n{width:44px;height:44px;border-radius:50%;background:var(--blue);color:#fff;display:grid;place-items:center;font-weight:800;font-size:1.2rem;margin-bottom:6px}
.ph small{display:block;color:var(--muted);font-weight:700;font-size:.95rem}
.ph b{display:block;font-size:1.3rem;font-weight:800;color:var(--blue)}
.ph p{margin:4px 0 0;font-size:1.02rem}
.week{display:flex;flex-direction:column;gap:10px;margin-top:14px}
.day{display:grid;grid-template-columns:84px 1fr auto;gap:12px;align-items:center;background:var(--t);border-radius:16px;padding:12px 16px}
.day .d{font-weight:800;color:var(--c);font-size:1.1rem}
.day .w{font-size:1.05rem;min-width:0}
.day .w small{display:block;color:var(--c);font-weight:800;font-size:.9rem}
.day .h{color:var(--muted);font-weight:700;font-size:.98rem;white-space:nowrap}
.note{margin-top:22px;background:#fff;border:1.5px dashed #c9d3e3;border-radius:18px;padding:12px 18px;color:var(--muted);font-size:1rem}
footer{margin-top:44px;text-align:center;color:var(--muted);font-size:.98rem;line-height:1.9}
footer a{color:var(--blue);font-weight:800}
@media (max-width:520px){.day{grid-template-columns:70px 1fr}.day .h{grid-column:2}.scale span{font-size:1rem;padding:6px 0}}
@media (prefers-reduced-motion:reduce){.site{transition:none}html{scroll-behavior:auto}}
</style>
<script src="https://ahmedchoices.com/assets/fx3d.js" defer></script>
</head>
<body>
<a class="club-home" href="index.html">🏠 الرئيسية</a>
<div class="wrap">
  <header>
    <span class="chip">نادي اللغة الإنجليزية · المكتبة الإثرائية</span>
    <h1>التحضير لاختبار <bdi dir="ltr">IELTS</bdi></h1>
    <p>مصادر مجانية مرتّبة: نماذج رسمية، ثم دورات من كورسيرا وفيوتشر ليرن وإدكس، ثم مصادر لكل مهارة، وخطة ثمانية أسابيع.</p>
    <div class="tip">💡 <b>كيف تستعمل هذه الصفحة؟</b>
      <ol><li>حلّ اختباراً تجريبياً رسمياً من «ابدأ من هنا» لتعرف مستواك.</li>
      <li>اختر <b>دورة واحدة</b> من «دورات كاملة» وأكملها.</li>
      <li>قوِّ مهارتك الأضعف من قسمها، واتبع الخطة والجدول في آخر الصفحة.</li></ol>
      المواقع تُفتح في صفحة جديدة وهي خارج موقع النادي، فلا تُحسب نقاطها.</div>
  </header>

  <nav class="jump" aria-label="أقسام الصفحة">
__JUMP__
  </nav>

  <div class="skills">
    <div class="sk" style="--c:#11826a;--t:#e3f6ef"><b>الاستماع</b><i>LISTENING</i><span>30 دقيقة · 4 أجزاء · 40 سؤالاً</span></div>
    <div class="sk" style="--c:#c4532f;--t:#fdece5"><b>القراءة</b><i>READING</i><span>60 دقيقة · 3 نصوص · 40 سؤالاً</span></div>
    <div class="sk" style="--c:#a26f00;--t:#fff4d6"><b>الكتابة</b><i>WRITING</i><span>60 دقيقة · 150 ثم 250 كلمة</span></div>
    <div class="sk" style="--c:#0e7f94;--t:#e0f3f6"><b>المحادثة</b><i>SPEAKING</i><span>11 – 14 دقيقة · 3 أجزاء</span></div>
  </div>

  <div class="ruler">
    <h2>سلّم الدرجات</h2>
    <div class="scale"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span class="g">6</span><span class="g">7</span><span>8</span><span>9</span></div>
    <p>تطلب أغلب الجامعات 6 أو 6.5 في الاختبار الأكاديمي، وبعض التخصصات 7. <b>الأكاديمي</b> للدراسة الجامعية، و<b>العام</b> للعمل والهجرة. الاستماع والمحادثة واحدان في النسختين.</p>
  </div>

__SECTIONS__
  <section id="plan" aria-labelledby="h-plan">
    <div class="sh"><span class="b" style="background:#e8f0fd" aria-hidden="true">🗓️</span><div><h2 id="h-plan" style="color:#2563c9">خطة ثمانية أسابيع</h2><p>ثلاث مراحل من معرفة الاختبار إلى التدرّب بالوقت الحقيقي</p></div></div>
    <div class="phases">
      <div class="ph"><div class="n">1</div><small>الأسبوعان 1 – 2</small><b>اعرف الاختبار</b><p>حلّ اختباراً تجريبياً رسمياً لتعرف مستواك، وابدأ دورة كاملة واحدة لتفهم شكل كل قسم وأنواع أسئلته.</p></div>
      <div class="ph"><div class="n">2</div><small>الأسابيع 3 – 6</small><b>ابنِ المهارات</b><p>مهارة واحدة كل يوم من أقسامها، وقائمة الكلمات الأكاديمية، ومقالة كاملة كل أسبوع.</p></div>
      <div class="ph"><div class="n">3</div><small>الأسبوعان 7 – 8</small><b>تدرّب بالوقت</b><p>اختباران كاملان كل أسبوع بالوقت الحقيقي، وراجع كل خطأ واكتب سببه.</p></div>
    </div>
    <div class="week" aria-label="جدول أسبوعي مقترح">
      <div class="day" style="--c:#11826a;--t:#e3f6ef"><span class="d">الأحد</span><span class="w"><small>الاستماع</small>قسم تجريبي ثم مراجعة النص المكتوب للتسجيل</span><span class="h">ساعة</span></div>
      <div class="day" style="--c:#c4532f;--t:#fdece5"><span class="d">الاثنين</span><span class="w"><small>القراءة</small>نص أكاديمي بوقت محدد: 20 دقيقة للنص</span><span class="h">ساعة</span></div>
      <div class="day" style="--c:#a26f00;--t:#fff4d6"><span class="d">الثلاثاء</span><span class="w"><small>الكتابة</small>المهمة الأولى: وصف رسم بياني أو رسالة</span><span class="h">ساعة</span></div>
      <div class="day" style="--c:#0e7f94;--t:#e0f3f6"><span class="d">الأربعاء</span><span class="w"><small>المحادثة</small>سجّل إجابتك عن أسئلة الأجزاء الثلاثة واستمع لنفسك</span><span class="h">ساعة</span></div>
      <div class="day" style="--c:#a26f00;--t:#fff4d6"><span class="d">الخميس</span><span class="w"><small>الكتابة</small>المهمة الثانية: مقالة 250 كلمة في 40 دقيقة</span><span class="h">ساعة</span></div>
      <div class="day" style="--c:#1e3a8a;--t:#e6ebf8"><span class="d">الجمعة</span><span class="w"><small>الدورة</small>درس أو درسان من الدورة التي اخترتها</span><span class="h">ساعة</span></div>
      <div class="day" style="--c:#5e7a1e;--t:#edf3dd"><span class="d">السبت</span><span class="w"><small>مفردات وقواعد</small>20 كلمة أكاديمية جديدة ومراجعة الأخطاء</span><span class="h">ساعة</span></div>
    </div>
  </section>

  <p class="note">«مجاني»: المحتوى مجاني كله. «مشاهدة مجانية»: الدروس مجانية والشهادة مدفوعة. «وصول مجاني محدود»: تدرس مجاناً مدة محددة ثم يصبح الوصول الكامل مدفوعاً. بعض المواقع تطلب تسجيلاً مجانياً بالبريد فقط. ومن يحجز الاختبار مع المجلس الثقافي البريطاني أو IDP يحصل غالباً على مواد تدريب إضافية مجاناً.</p>

  <footer>إعداد: أ. أحمد بن سالم — نادي اللغة الإنجليزية<br>المواقع المذكورة مستقلة عن النادي، ومحتواها مسؤولية أصحابها.<br><a href="links.html">← المكتبة الإثرائية</a></footer>
</div>
<script src="assets/club.js?v=36"></script>
</body>
</html>
"""

jump = "\n".join(f'    <a href="#{i}">{e(t)}</a>' for i, t in JUMP)
out = head + STYLE.replace("__JUMP__", jump).replace("__SECTIONS__", "".join(section(s) + "\n" for s in SECTIONS))
(ROOT / "ielts.html").write_text(out, encoding="utf-8")
print("ielts.html written:", sum(len(s[7]) for s in SECTIONS), "resources")
