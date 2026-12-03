/* خطة نظم المعلومات الإدارية الجديدة (للمقبولين من خريف 2025/2026) والقديمة — اختبار.
   محمد رفع PDF «B.S. in Management Information Systems (MIS) Applied to intake Fall 2025/2026»
   (Rev. 23rd Oct 2025 · 125 ساعة) وقال: «اعتقد هذي الخطة احدث من الي عندنا misy» (٣ ديسمبر ٢٠٢٦).
   مثل الكيميكال: الجديدة = MISY، والقديمة = MISY_OLD حرفاً بحرف، والطالب يختار من بطاقة «الجديدة/القديمة».
   **والافتراضي القديمة** — قاعدة محمد للخطة الجديدة: «نخليه عالقديمة افتراضي عشان ما ياثر على احد»
   (الكيميكال، ٢١ أكتوبر ٢٠٢٦) و«نسخة جديدة اختيارية» (الخطط المعتمدة، ٢ ديسمبر ٢٠٢٦).
   ١) البيانات = PDF: كل ترم بموادّه بالترتيب وساعاته وأسمائه، وكل متطلب، والمستويات (٣٠/٦٠/٩٠ والتدريب ٩٠)،
      وخانات الاختياري — منقولة هنا من PDF مرة ثانية: تعديل بالغلط في الخطة يطيح هنا.
   ٢) القديمة ما تغيّر فيها حرف (بصمة الخطة قبل التحديث) — طالبها ما يتأثر.
   ٣) السلوك: النسخة تختار الخطة الصح · المتطلبات تقفل وتفتح · التدريب بعد ٩٠ · توقّع التخرج يخلص ·
      خانات الاختياري بنفس الرمز ونفس المعنى في النسختين · الاختياريات من الكشف تعبّي خاناتها · النسخة المحفوظة.
   ٤) الصفحة: زائر ومسجّل (قاعدة مزيّفة) — الافتراضي القديمة، «الجديدة» تبدّل وتنحفظ مختومة (MISY:new)
      وترجع بعد إعادة التحميل ومن جهاز ثاني (وتصوير ٣٩٠ بالثيمين: SHOT_DIR).

   node tests/test-misy-plan.js [server.js] [pmu-schedule.html] */
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const PAGE = path.resolve(process.argv[3] || path.join(__dirname, '..', 'pmu-schedule.html'));
const SHARED = path.join(path.dirname(SRV), 'shared', 'plans.js');

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++ } else { fail++; console.log('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b),
  `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);

/* ═══ PDF الخطة — 125 ساعة · Rev. 23rd Oct 2025 ═══
   خانات الاختياري بنفس رموز القديمة ونفس معناها (مثل الكيميكال والميكانيكال): E1 اجتماعية · E2 علوم طبيعية ·
   E3 اختياري نظم المعلومات · E4 اختياري أعمال. والقديمة فيها خانة أعمال ثانية (E5) راحت من الجديدة. */
const PDF = {
  F1: [16, 'ALIS 1211:2', 'COMM 1311:3', 'UNIV 1211:2', 'ECON 1312:3', 'MATH 1311:3', 'MISY E1:3'],
  F2: [15, 'ALIS 1212:2', 'COMM 1312:3', 'UNIV 1212:2', 'PHED 1111:1', 'MATH 1312:3', 'MISY E2:4'],
  S1: [15, 'ALIS 2211:2', 'ACCT 2311:3', 'ASSE 2111:1', 'COMM 2311:3', 'UNIV 1213:2', 'MISY 2311:3', 'PHED 1112:1'],
  S2: [17, 'ALIS 2212:2', 'BUSI 2311:3', 'COMM 2312:3', 'MISY 2312:3', 'ECON 1311:3', 'MATH 1313:3'],
  J1: [14, 'ASSE 3211:2', 'MISY 2313:3', 'MISY 3311:3', 'BUSI 3311:3', 'ACCT 2321:3'],
  J2: [15, 'MKDM 3313:3', 'FINA 3311:3', 'MISY 3313:3', 'BUSI 3322:3', 'BUSI 3312:3'],
  SU: [3, 'BUSI 4351:3'],
  R1: [15, 'MISY 4322:3', 'MISY 4334:3', 'MISY 4335:3', 'BUSI 4361:3', 'MISY E4:3'],
  R2: [15, 'ASSE 4311:3', 'MISY 4340:3', 'BUSI 4343:3', 'BUSI 4362:3', 'MISY E3:3']
};
/* أسماء المواد كما في PDF (مثل الخطط الجديدة للميكانيكال والكيميكال) */
const NAMES = {
  'ALIS 1211': 'Introduction to Islamic Culture', 'COMM 1311': 'Written Communications',
  'UNIV 1211': 'Professional Development', 'ECON 1312': 'Introduction to Microeconomics',
  'MATH 1311': 'Finite Math for Business', 'MISY E1': 'Social Science Elective',
  'ALIS 1212': 'The Social System in Islam', 'COMM 1312': 'Writing & Research', 'UNIV 1212': 'Critical Thinking',
  'PHED 1111': 'Active Living Lifestyle', 'MATH 1312': 'Calculus for Business', 'MISY E2': 'Natural Science Elective',
  'ALIS 2211': 'Linguistic Communication Skills', 'ACCT 2311': 'Fundamentals of Financial Accounting',
  'ASSE 2111': 'Learning Outcome Assessment I', 'COMM 2311': 'Oral Communications',
  'UNIV 1213': 'Leadership & Teamwork', 'MISY 2311': 'Introduction to Management Information Systems',
  'PHED 1112': 'Healthy Behaviors and Management',
  'ALIS 2212': 'The Biography of Prophet Mohammad', 'BUSI 2311': 'Principles of Management',
  'COMM 2312': 'Technical Communications', 'MISY 2312': 'Introduction to Programming',
  'ECON 1311': 'Introduction to Macroeconomics', 'MATH 1313': 'Statistical Methods',
  'ASSE 3211': 'Learning Outcome Assessment II', 'MISY 2313': 'Programming for Business Analytics',
  'MISY 3311': 'Database Management', 'BUSI 3311': 'Legal Environment of Business',
  'ACCT 2321': 'Managerial Accounting',
  'MKDM 3313': 'Marketing Principles', 'FINA 3311': 'Financial Management Principles',
  'MISY 3313': 'Business Analytics', 'BUSI 3322': 'Operations & Supply Chain Management',
  'BUSI 3312': 'Organizational Behavior',
  'BUSI 4351': 'Internship',
  'MISY 4322': 'Systems Analysis and Design', 'MISY 4334': 'Managerial Analytics',
  'MISY 4335': 'Machine Learning for Business', 'BUSI 4361': 'Entrepreneurship & Innovation',
  'MISY E4': 'Business Elective',
  'ASSE 4311': 'Learning Outcome Assessment III', 'MISY 4340': 'Big Data and Mining',
  'BUSI 4343': 'Project Management', 'BUSI 4362': 'Strategy and Competitiveness', 'MISY E3': 'MIS Elective'
};
/* المتطلبات — عمود «Pre-requisite». التحضيري واللغة (PRPM 0012 · PRPC/PRPW/PREE 0061 or its equivalent) لها
   بوابتها (PREP_GATE_*) مثل باقي الخطط، و«Standing» مستوى لا مادة (تحت). */
const PRE = {
  'ALIS 1212': ['ALIS 1211'], 'COMM 1312': ['COMM 1311'], 'UNIV 1212': ['UNIV 1211'], 'MATH 1312': ['MATH 1311'],
  'ALIS 2211': ['ALIS 1212'], 'COMM 2311': ['COMM 1312'], 'UNIV 1213': ['UNIV 1212'], 'PHED 1112': ['PHED 1111'],
  'ALIS 2212': ['ALIS 2211'], 'BUSI 2311': ['COMM 1311', 'UNIV 1212'], 'COMM 2312': ['COMM 2311'],
  'MISY 2312': ['MISY 2311'],
  'ASSE 3211': ['ASSE 2111'], 'MISY 2313': ['MISY 2312'], 'MISY 3311': ['MISY 2311'], 'BUSI 3311': ['ECON 1311'],
  'ACCT 2321': ['ACCT 2311'],
  'MKDM 3313': ['BUSI 2311'], 'FINA 3311': ['ACCT 2321'], 'MISY 3313': ['BUSI 2311', 'MISY 2311', 'MATH 1313'],
  'BUSI 3322': ['MATH 1313', 'BUSI 2311'], 'BUSI 3312': ['BUSI 2311'],
  'MISY 4322': ['MISY 2313'], 'MISY 4334': ['MISY 3313'], 'MISY 4335': ['MISY 2313'],
  'BUSI 4361': ['MKDM 3313', 'BUSI 3322', 'FINA 3311'],
  'ASSE 4311': ['ASSE 3211'], 'MISY 4340': ['MISY 4335'], 'BUSI 4343': ['BUSI 3322'],
  'BUSI 4362': ['MKDM 3313', 'FINA 3311', 'BUSI 3322']
};
/* Sophomore Standing · Junior Standing · Senior Standing · «Minimum of 90 earned credit hours» */
const MIN = { 'ASSE 2111': 30, 'ASSE 3211': 60, 'BUSI 4351': 90, 'ASSE 4311': 90 };
/* مواد القديمة اللي راحت من الجديدة (ثمان مقابل ثمان، وكل وحدة ٣ ساعات) */
const GONE = ['MISY 3312', 'BUSI 3313', 'BUSI 3321', 'MISY 3322', 'MISY 4331', 'MISY 4333', 'MISY 4341', 'MISY E5'];
const ADDED = ['MKDM 3313', 'BUSI 3322', 'MISY 3313', 'MISY 4322', 'MISY 4334', 'MISY 4335', 'MISY 4340', 'BUSI 4343'];
/* بصمة خطة MISY قبل التحديث (dev عند d7db8fe) — MISY_OLD لازم تبقى هي نفسها حرفاً بحرف */
const OLD_SHA = 'a9b98bf0ea0d2f23f0d7f4c51ce2db2f33e1dc25f3607b514f9bd1256edfb04f';

let L = null;
try { L = require(SHARED) } catch (e) { console.log('  ✗ تعذّر require: ' + e.message) }
ok(!!L, 'shared/plans.js يُقرأ');
const P = (L && L.PLANS) || {};
const NEW = P.MISY || { sems: [] };
const codesOf = p => new Set(((p || {}).sems || []).flatMap(s => s.courses.map(c => c.c)));

/* ═══ ١. البيانات = PDF ═══ */
{
  eq(NEW.total, 125, '**المجموع ١٢٥ ساعة** مثل PDF');
  eq(NEW.sems.map(s => s.id), Object.keys(PDF), 'الترمات: ٨ ترمات والتدريب في الصيف (SU)');
  for (const [id, [hrs, ...list]] of Object.entries(PDF)) {
    const s = NEW.sems.find(x => x.id === id) || { courses: [] };
    eq(s.courses.map(c => `${c.c}:${c.h}`), list, `**${id}: نفس مواد PDF بالترتيب والساعات**`);
    eq(s.hrs, hrs, `${id}: ${hrs} ساعة`);
    eq(s.courses.reduce((a, c) => a + c.h, 0), hrs, `${id}: مجموع ساعات موادّه = ${hrs}`);
    ok(typeof s.label === 'string' && s.label.length > 3, `${id}: له عنوان (مثل الخطط الجديدة)`);
  }
  const all = NEW.sems.flatMap(s => s.courses);
  const badN = all.filter(c => c.n !== NAMES[c.c]).map(c => `${c.c}: ${c.n}`);
  eq(badN, [], '**أسماء المواد مثل PDF**');
  const badP = all.filter(c => JSON.stringify((c.p || []).slice().sort()) !== JSON.stringify((PRE[c.c] || []).slice().sort()))
    .map(c => `${c.c}: ${JSON.stringify(c.p)}`);
  eq(badP, [], '**كل متطلب سابق مثل PDF**');
  const badMin = all.filter(c => (c.min || 0) !== (MIN[c.c] || 0)).map(c => `${c.c}:${c.min || 0}`);
  eq(badMin, [], '**المستويات: سنة ثانية ٣٠ · ثالثة ٦٠ · رابعة ٩٠ · والتدريب ٩٠ ساعة**');
  eq(all.filter(c => c.el).map(c => c.c), ['MISY E1', 'MISY E2', 'MISY E4', 'MISY E3'],
    'أربع خانات اختياري: اجتماعية · علوم طبيعية · أعمال · نظم معلومات');
  eq(NEW.tech || null, {}, 'بلا «اختياري تقني» — اختياريات الأعمال ونظم المعلومات خانات (مثل باقي خطط الأعمال)');
  eq(GONE.filter(c => codesOf(NEW).has(c)), [], 'ولا مادة راحت من الخطة (Telecommunications · OOAD · BUSI 3313 …)');
  eq(ADDED.filter(c => !codesOf(NEW).has(c)), [], 'والجديدة كلها فيها (Business Analytics · Machine Learning · Big Data …)');
}

/* ═══ ٢. القديمة كما هي ═══ */
{
  eq((L && L.PLAN_ALT || {}).MISY, 'MISY_OLD', '**نظم المعلومات له خطة قديمة (PLAN_ALT) — مثل الكيميكال**');
  ok(!!P.MISY_OLD, 'MISY_OLD موجودة');
  const sha = P.MISY_OLD ? crypto.createHash('sha256').update(JSON.stringify(P.MISY_OLD)).digest('hex') : '';
  eq(sha, OLD_SHA, '**MISY_OLD = خطة نظم المعلومات قبل التحديث حرفاً بحرف** — طالب القديمة ما يتأثر');
  const o = codesOf(P.MISY_OLD), n = codesOf(NEW);
  eq([[...o].filter(c => !n.has(c)).sort(), [...n].filter(c => !o.has(c)).sort()], [GONE.slice().sort(), ADDED.slice().sort()],
    'الفرق بين النسختين: ثمان مواد مقابل ثمان');
}

/* ═══ ٣. السلوك ═══ */
if (L && typeof L.ctxOf === 'function') {
  const C = (v, completed, term) => L.ctxOf({ major: 'MISY', planVer: v, prep: false,
    completed: completed || [], grades: {}, term: term || '202710' });
  ok(L.hasAltPlan('MISY'), 'hasAltPlan(MISY) — بطاقة النسختين تطلع لطالب نظم المعلومات');
  ok(L.planOf('MISY', 'new') === P.MISY && L.planOf('MISY', 'old') === P.MISY_OLD,
    '**النسخة الجديدة ← MISY · القديمة ← MISY_OLD**');
  ok(!!L.findPlanCourse(C('new'), 'MISY 3313') && !L.findPlanCourse(C('new'), 'MISY 3312'),
    'الجديدة: Business Analytics (MISY 3313) — لا Telecommunications (MISY 3312)');
  ok(!!L.findPlanCourse(C('old'), 'MISY 3312') && !!L.findPlanCourse(C('old'), 'BUSI 3313')
    && !L.findPlanCourse(C('old'), 'MISY 3313'), 'القديمة: باقية بموادها (MISY 3312 · BUSI 3313)');

  let r = L.prereqCheck(C('new', ['BUSI 2311', 'MISY 2311']), 'MISY 3313');
  eq([r.ok, r.missing], [false, ['MATH 1313']], 'Business Analytics مقفلة وناقصها MATH 1313');
  r = L.prereqCheck(C('new', ['BUSI 2311', 'MISY 2311', 'MATH 1313']), 'MISY 3313');
  ok(r.ok, 'وتنفتح لما يخلص الثلاث');
  r = L.prereqCheck(C('new', ['MKDM 3313', 'FINA 3311']), 'BUSI 4361');
  eq([r.ok, r.missing], [false, ['BUSI 3322']],
    '**الجديدة: Entrepreneurship & Innovation بعد التسويق والعمليات والمالية** — ناقصها BUSI 3322');
  r = L.prereqCheck(C('old', ['BUSI 3313']), 'BUSI 4361');
  ok(r.ok, 'والقديمة كما كانت: BUSI 3313 وحدها');
  r = L.prereqCheck(C('new', ['MISY 2313']), 'MISY 4340');
  eq([r.ok, r.missing], [false, ['MISY 4335']], 'Big Data بعد Machine Learning for Business');
  r = L.prereqCheck(C('new', ['ASSE 2111']), 'ASSE 3211');
  eq([r.ok, r.needCr], [false, 60], 'ASSE 3211: Junior Standing (٦٠ ساعة)');
  r = L.prereqCheck(C('new'), 'BUSI 4351');
  eq([r.ok, r.needCr], [false, 90], 'التدريب يحتاج ٩٠ ساعة');

  /* طالب خلّص السنة الأولى (F1 · F2 — ٣١ ساعة) ويخطط من الخريف */
  const yr1 = NEW.sems.filter(s => s.id === 'F1' || s.id === 'F2').flatMap(s => s.courses).map(c => c.c);
  const g = L.gradPlan(C('new', yr1), {});
  ok(g.done && !g.stuck && !(g.phasedOut || []).length,
    `**توقّع التخرج يخلص الخطة الجديدة كلها بلا مادة مقفلة** — ${JSON.stringify(g.remaining)} · ${JSON.stringify(g.phasedOut)}`);
  eq(g.hoursPlanned, 125 - 31, 'وكل الساعات الباقية (٩٤) انحطّت في ترمات');
  ok(/30$/.test(String(g.internTerm || '')), 'والتدريب في ترم صيفي — ' + g.internTerm);
  /* الجديدة لسا فيها ALIS بسلسلتها (1211 ← 1212 ← 2211 ← 2212)، والجامعة أعلنت آخر طرح لها (LAST_OFFER):
     طالب يبدأها الحين ما يلحق ALIS 2212 — الموقع يقول «راجع مرشدك» مثل باقي خطط ALIS، ما يخترع بديلاً */
  const g0 = L.gradPlan(C('new'), {});
  ok(!g0.stuck, 'وطالب يبدأ الحين: التوقّع ما يوقف');
  eq([g0.remaining, (g0.phasedOut || []).map(x => `${x.code}:${x.last}`)], [['ALIS 2212'], ['ALIS 2212:202810']],
    '**والباقي عليه ALIS 2212 وحدها «انتهى طرحها» (آخر طرح خريف 2027/2028)** — كل الباقي انحط في ترمات');

  /* خانات الاختياري: نفس الرمز = نفس الخانة في النسختين — العلامة تنتقل مع التبديل صح */
  const el = k => Object.fromEntries((P[k] || { sems: [] }).sems.flatMap(s => s.courses.filter(c => c.el).map(c => [c.c, c.n])));
  const kind = n => /^Social Science/.test(n) ? 'soc' : /^Natural Science/.test(n) ? 'nat'
    : /^MIS Elective/.test(n) ? 'mis' : /^Business Elective/.test(n) ? 'bus' : n;
  const eo = el('MISY_OLD'), en = el('MISY');
  eq(Object.keys(en).filter(c => kind(en[c]) !== kind(eo[c] || '')), [],
    '**كل خانة في الجديدة بنفس رمز خانتها في القديمة ونفس نوعها** (اجتماعية · علوم · نظم معلومات · أعمال)');
  eq(Object.keys(eo).filter(c => !en[c]), ['MISY E5'], 'وخانة الأعمال الثانية (E5) في القديمة وحدها');

  /* الاختياريات من الكشف (Degree Works) تعبّي خانات الجديدة بأسمائها */
  if (typeof L.electiveFill === 'function') {
    const S = x => x === null ? null : x.slot === null ? `over:${x.over}:${x.kind}` : `${x.slot}:${x.kind}`;
    eq(L.electiveFill(C('new'), [{ code: 'MISY 4345', grade: 'A', req: 'MIS Elective' },
      { code: 'BUSI 4341', grade: 'B+', req: 'Business Elective' }, { code: 'PSYC 1311', grade: 'A', req: 'Social Science Elective' },
      { code: 'BIOL 1411', grade: 'B', req: 'Natural Science Elective' }]).map(S),
      ['MISY E3:named', 'MISY E4:named', 'MISY E1:named', 'MISY E2:named'],
      '**الكشف يعبّي خانات الجديدة**: Business Intelligence ⇐ MIS · ERP ⇐ أعمال · علم النفس · الأحياء');
  } else ok(false, 'electiveFill موجودة');
} else ok(false, 'منطق الخطة ما يُقرأ');

/* ═══ ٣-ب. النسخة المحفوظة — القديمة افتراضية لنظم المعلومات ═══
   الصفحة كانت تكتب 'new' لكل طالب ما اختار (مع تخصصه)، فـ'new' ما تعني «اختار الجديدة»:
   تبقى القديمة، والجديدة بختمها 'MISY:new' وحده. */
if (L && typeof L.planVerOf === 'function') {
  const V = (m, s) => L.planVerOf(m, s);
  eq(L.planVerDefault('MISY'), 'old', '**الافتراضي لنظم المعلومات: القديمة** — ما يتأثر أحد');
  eq([V('MISY', undefined), V('MISY', null), V('MISY', 'new'), V('MISY', 'old'), V('MISY', 'xyz')],
    ['old', 'old', 'old', 'old', 'old'], '**بلا اختيار مختوم ⇒ القديمة** (و«new» المكتوبة لكل طالب منها)');
  eq([V('MISY', 'MISY:new'), V('MISY', 'MISY:old'), V('MISY', 'CHEN:new')], ['new', 'old', 'old'],
    '**اختياره من البطاقة مختوم بتخصصه** — وختم تخصص ثاني ما يحسب له');
  eq([L.planVerStore('MISY', 'new'), L.planVerStore('MISY', 'old')], ['MISY:new', 'MISY:old'], 'والحفظ مختوم');
  eq([L.planVerDefault('CHEN'), L.planVerDefault('MEEN'), L.planVerDefault('BUSI')], ['old', 'new', 'new'],
    'والباقي ما تغيّر: الكيميكال القديمة · الميكانيكال الجديدة · إدارة الأعمال نسخة وحدة');
  ok(L.planOf('MISY', V('MISY', 'new')) === P.MISY_OLD, '**طالب نظم معلومات بـ«new» المحفوظة يشوف MISY_OLD**');
  ok(L.planOf('MISY', V('MISY', 'MISY:new')) === P.MISY, 'واللي اختار الجديدة يشوف MISY');
} else ok(false, '**planVerOf موجودة**');

/* ═══ ٤. الصفحة ═══ */
const SUPA = 'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null}}),' +
  'onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},' +
  'from:()=>({select(){return this},eq(){return this},order(){return this},' +
  'limit(){return this},insert(){return this},delete(){return this},' +
  'update(){return {eq:async()=>({data:[],error:null})}},' +
  'then:(f)=>f({data:[],error:null})}),' +
  'channel:()=>({on(){return this},subscribe(){return this}}),' +
  'storage:{from:()=>({list:async()=>({data:[],error:null})})}})};';
/* مسجّل: صف ملفه في window.__ROW، وكل update يُسجَّل في window.__WRITES (نفس محاكي test-chen-plan) */
const SUPA_USER = row => `
window.__ROW=${JSON.stringify(row)};
window.__WRITES=[];
function q(rows){ const o={
  select(){return o}, eq(){return o}, order(){return o}, limit(){return o},
  in(){return o}, gte(){return o}, lte(){return o}, neq(){return o}, is(){return o},
  single(){ return Promise.resolve({data:Array.isArray(rows)?rows[0]:rows,error:null}) },
  update(v){ window.__WRITES.push(v); Object.assign(window.__ROW,v);
             return {eq:async()=>({data:[],error:null})} },
  insert(){ return {select:async()=>({data:[],error:null})} },
  upsert(){ return Promise.resolve({data:[],error:null}) },
  delete(){ return {eq:async()=>({data:[],error:null}),in:async()=>({data:[],error:null})} },
  then(f,r){ return Promise.resolve({data:rows,error:null}).then(f,r) }
}; return o }
window.supabase={createClient:()=>({
  auth:{ getSession:async()=>({data:{session:{user:{id:'u1',email:'m@x.com'}}}}),
         onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),
         signOut:async()=>({}) },
  from:(t)=> t==='profiles' ? q([window.__ROW]) : q([]),
  channel:()=>({on(){return this},subscribe(){return this}}),
  storage:{from:()=>({list:async()=>({data:[],error:null})})}
})};`;

/* حالة خطتي: النسخة · المواد المعروضة · البطاقة · المحفوظ في المتصفح · وش انرفع */
const SNAP = () => {
  switchTab('plan'); renderPlan(); renderPlanVer();
  const box = document.getElementById('planVerBox');
  const txt = (document.getElementById('planSemesters') || {}).textContent || '';
  const on = box && box.querySelector('.pv-b.on');
  return { ver: PLAN_VER, ls: localStorage.getItem('pmu_plan_ver'),
           card: !!(box && box.classList.contains('visible') && box.offsetParent !== null),
           btns: box ? [...box.querySelectorAll('.pv-b')].map(b => b.textContent.trim()) : [],
           on: on ? on.textContent.trim() : '',
           head: ((box && box.querySelector('.pv-t')) || {}).textContent || '',
           newC: ['MISY 3313', 'MKDM 3313', 'MISY 4335', 'BUSI 4343', 'Machine Learning for Business'].every(c => txt.includes(c)),
           oldC: ['MISY 3312', 'BUSI 3313', 'MISY 4341'].every(c => txt.includes(c)),
           anyOld: ['MISY 3312', 'MISY 4331', 'BUSI 3321'].some(c => txt.includes(c)),
           anyNew: ['MISY 3313', 'MISY 4340', 'BUSI 3322'].some(c => txt.includes(c)),
           row: window.__ROW || null, writes: window.__WRITES || null };
};

(async () => {
  let chromium = null;
  try { ({ chromium } = require('playwright')) } catch (e) {}
  if (!chromium) { ok(false, 'playwright متوفر'); return done() }
  const plansJs = fs.existsSync(SHARED) ? fs.readFileSync(SHARED) : Buffer.from('');
  const server = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    if (u === '/' || u === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(fs.readFileSync(PAGE));
    }
    if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(plansJs) }
    if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(u === '/api/monitor-status' ? { term: '202710', canWatch: false, build: '"x"' } : {}));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch();
  const shots = process.env.SHOT_DIR;
  const BASE = `http://127.0.0.1:${server.address().port}/`;

  const open = async ({ theme = 'dark', major = 'MISY', local, row } = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await pg.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await pg.route('**/cdn.jsdelivr.net/**', r => r.fulfill({ status: 200,
      contentType: 'application/javascript', body: row ? SUPA_USER(row) : SUPA }));
    await pg.addInitScript(([t, m, l]) => { try {
      if (localStorage.getItem('pmu_major')) return;
      localStorage.setItem('theme', t); localStorage.setItem('pmu_seen_guide', 'true');   /* دليل أول زيارة ما يغطّي الضغطات */
      localStorage.setItem('pmu_major', JSON.stringify(m));
      if (l !== null) localStorage.setItem('pmu_plan_ver', JSON.stringify(l));
    } catch (e) {} }, [theme, major, local === undefined ? null : local]);
    await pg.goto(BASE, { waitUntil: 'load' });
    await ready(pg, !!row);
    return { ctx, pg, errs };
  };
  /* جاهزة: الخطط وصلت، والمسجّل قرأ ملفه (PROFILE) — بلا وقت ثابت */
  const ready = (pg, user) => pg.waitForFunction(u => typeof window.renderPlan === 'function'
      && window.PLANS && window.PLANS.MISY
      && (!u || (typeof PROFILE !== 'undefined' && !!PROFILE && !!PROFILE.id)),
    user, { timeout: 15000 }).catch(() => {});
  const click = (pg, n) => pg.click(`#planVerBox .pv-b:nth-child(${n})`, { timeout: 3000 }).then(() => true, () => false);
  const shot = async (pg, name) => {
    if (!shots) return;
    await pg.evaluate(() => { const b = document.getElementById('planVerBox');
      if (b) { b.scrollIntoView({ block: 'start' }); window.scrollBy(0, -140) } });
    await pg.waitForTimeout(250);
    await pg.screenshot({ path: path.join(shots, name) });
  };
  const STAMP = '"MISY:new"';

  /* ── (أ) زائر بلا حساب — بالثيمين ── */
  for (const theme of ['dark', 'light']) {
    /* الفاتح: متصفح فيه «new» من قبل (الصفحة كانت تكتبها لكل طالب) — نفس الحكم */
    const { ctx, pg, errs } = await open({ theme, local: theme === 'light' ? 'new' : undefined });
    let v = await pg.evaluate(SNAP);
    ok(v.card && v.btns.length === 2,
      `[${theme}] **طالب نظم المعلومات يشوف بطاقة «الجديدة/القديمة» في خطتي** — ${JSON.stringify(v.btns)}`);
    ok(v.ver === 'old' && v.oldC && !v.anyNew,
      `[${theme}] **الافتراضي الخطة القديمة** (MISY 3312 · BUSI 3313 · MISY 4341)${theme === 'light' ? ' — حتى لو المتصفح فيه «new»' : ''} — ${JSON.stringify({ ver: v.ver, ls: v.ls })}`);
    eq(v.on, 'القديمة', `[${theme}] والزر المختار «القديمة»`);
    ok(/لو كنت على الخطة الجديدة/.test(v.head), `[${theme}] **والبطاقة تقول «لو كنت على الخطة الجديدة بدّلها من هنا»** — «${v.head}»`);
    await shot(pg, `misy-plan-old-${theme}.png`);
    const c1 = await click(pg, 1);
    v = await pg.evaluate(SNAP);
    ok(c1 && v.ver === 'new' && v.newC && !v.anyOld,
      `[${theme}] **«الجديدة» تبدّل للخطة الجديدة** (Business Analytics · MKDM 3313 · Machine Learning · Project Management) — ${JSON.stringify({ ver: v.ver })}`);
    eq(v.ls, STAMP, `[${theme}] **وتنحفظ مختومة (MISY:new)** — مو «new» اللي انكتبت لكل طالب`);
    const over = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(over <= 1, `[${theme}] على ٣٩٠ ما فيه تمرير أفقي — ${over}`);
    await shot(pg, `misy-plan-new-${theme}.png`);
    await pg.reload({ waitUntil: 'load' });
    await ready(pg, false);
    v = await pg.evaluate(SNAP);
    ok(v.ver === 'new' && v.newC && !v.anyOld, `[${theme}] **وبعد إعادة التحميل يبقى على الجديدة** — ${JSON.stringify({ ver: v.ver, ls: v.ls })}`);
    const c2 = await click(pg, 2);
    v = await pg.evaluate(SNAP);
    ok(c2 && v.ver === 'old' && v.oldC && !v.anyNew, `[${theme}] و«القديمة» ترجّعه — ${JSON.stringify({ ver: v.ver })}`);
    eq(v.ls, '"MISY:old"', `[${theme}] ومحفوظة مختومة كذلك`);
    ok(errs.length === 0, `[${theme}] بلا أخطاء JS: ` + errs.slice(0, 2).join(' | '));
    await ctx.close();
  }

  /* ── (ب) مسجّل: صف ملفه في القاعدة ── */
  {
    /* ١) «new» في ملفه = اللي كانت الصفحة تكتبها لكل طالب ⇒ يبقى على القديمة */
    let o = await open({ row: { id: 'u1', major: 'MISY', plan_ver: 'new', prep: false } });
    let v = await o.pg.evaluate(SNAP);
    ok(v.ver === 'old' && v.oldC && !v.anyNew,
      `**مسجّل نظم معلومات وملفه فيه «new» (المكتوبة لكل طالب) ⇒ القديمة** — ${JSON.stringify({ ver: v.ver, ls: v.ls })}`);
    ok(!(v.writes || []).some(w => /:/.test(String(w.plan_ver || ''))) && v.row.plan_ver === 'new',
      'وما ينكتب له اختيار ما اختاره — ' + JSON.stringify(v.writes));
    /* ٢) يضغط «الجديدة» ⇒ ترتفع لحسابه مختومة، بطلب لحالها */
    await click(o.pg, 1);
    await o.pg.waitForFunction(() => window.__ROW.plan_ver !== 'new', null, { timeout: 5000 }).catch(() => {});
    v = await o.pg.evaluate(SNAP);
    ok(v.ver === 'new' && v.newC, 'ضغط «الجديدة» ⇒ الجديدة');
    eq(v.row.plan_ver, 'MISY:new', '**واختياره انحفظ في حسابه مختوماً** (المساعد يقرأه منه)');
    ok(v.writes.some(w => JSON.stringify(w) === JSON.stringify({ plan_ver: 'MISY:new' })),
      '**بطلب لحاله** — ' + JSON.stringify(v.writes));
    const row = v.row;
    ok(o.errs.length === 0, 'بلا أخطاء JS: ' + o.errs.slice(0, 2).join(' | '));
    await o.ctx.close();

    /* ٣) جهاز ثاني (تخزين فاضي) ⇒ يجيه اختياره من حسابه */
    o = await open({ row });
    v = await o.pg.evaluate(SNAP);
    ok(v.ver === 'new' && v.newC && !v.anyOld, `**من جهاز ثاني: اختياره (MISY:new) يجيه من حسابه** — ${JSON.stringify({ ver: v.ver, ls: v.ls })}`);
    eq(v.ls, STAMP, 'وينحفظ في متصفحه');
    await o.ctx.close();
  }
  await browser.close();
  server.close();
  done();
})().catch(e => { ok(false, 'انهار اختبار الصفحة: ' + (e && e.message)); done() });

function done() {
  console.log(`خطة نظم المعلومات: ${pass} نجحت · ${fail} فشلت`);
  process.exit(fail ? 1 : 0);
}
