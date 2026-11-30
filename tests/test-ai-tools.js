/* أدوات المساعد — القراءة. اختبار (CLAUDE.md §٩-أ-٢).
   نموذج مزيّف يستدعي الأدوات بأسمائها ووسائطها JSON — كما يستدعيها
   الحقيقي — فيثبت الأدوات والخصوصية والحصة و«ما أعرف».

   ثلاثة أخطار يمسكها:
   ١) أداة ترجع بيانات طالب غيره، أو تقبل معرّفاً من الوسائط.
   ٢) أداة تخترع: تخمّن ساعات مادة أو متطلبها بدل «ما لقيتها».
   ٣) أداة للمشتركين تشتغل لمجاني.

   node tests/test-ai-tools.js [server.js] */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const ROOT = path.dirname(SRV);
const SHARED = path.join(ROOT, 'shared', 'plans.js');

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++ } else { fail++; console.log('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b),
  `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);

const src = fs.readFileSync(SRV, 'utf8');

/* ═══ اقتطاع منطقة الأدوات وتشغيلها معزولة ═══ */
const START = '/* ═══════════ أدوات المساعد — القراءة';
const END = '/* ═══ نهاية أدوات المساعد ═══';
const i = src.indexOf(START), j = src.indexOf(END);
ok(i >= 0 && j > i, 'منطقة الأدوات موجودة بعلامتيها');
if (i < 0 || j <= i) { console.log(`\n${pass} نجحت · ${fail} فشلت`); process.exit(1) }
const REGION = src.slice(i, j);

let PLANS_DATA = null;
try { PLANS_DATA = require(SHARED) } catch (e) {}
ok(!!PLANS_DATA, 'shared/plans.js يُقرأ');
if (!PLANS_DATA) { console.log(`\n${pass} نجحت · ${fail} فشلت`); process.exit(1) }

/* التقويم من السيرفر نفسه */
const ci = src.indexOf('const ACAD_CAL = [');
const cj = src.indexOf('\n];', ci);
const ACAD_CAL = new Function(src.slice(ci, cj + 3) + '; return ACAD_CAL;')();

/* قاعدة مزيّفة: صفوف طالبين، حتى نثبت إن الأداة ما تخلط بينهما */
const DB = {
  profiles: {
    'u-pro':  { id: 'u-pro',  major: 'COSC', plan_ver: 'new', is_pro: true,  name: 'صاحب السؤال' },
    'u-free': { id: 'u-free', major: 'COSC', plan_ver: 'new', is_pro: false, name: 'مجاني' },
    'u-other':{ id: 'u-other',major: 'MEEN', plan_ver: 'old', is_pro: true,  name: 'طالب ثانٍ' },
    /* التحضيري: محفوظة true · محفوظة false · بلا قيمة (NULL) */
    'u-prep-on':  { id: 'u-prep-on',  major: 'COSC', plan_ver: 'new', is_pro: true, prep: true },
    'u-prep-off': { id: 'u-prep-off', major: 'COSC', plan_ver: 'new', is_pro: true, prep: false },
    'u-prep-null':{ id: 'u-prep-null',major: 'COSC', plan_ver: 'new', is_pro: true },
    /* نفس منجزات u-pro (فيها MATH 1422 راسب) لكن **بلا جدول** —
       لعزل أثر الجدول الحالي على المقترح */
    'u-nosched':{ id: 'u-nosched', major: 'COSC', plan_ver: 'new', is_pro: true },
    /* جدوله فيه محاضرة ومعمل بنفس كود المادة — لفحص جمع الساعات */
    'u-lab':{ id: 'u-lab', major: 'COSC', plan_ver: 'new', is_pro: true },
    'u-meen':{ id: 'u-meen', major: 'MEEN', plan_ver: 'new', is_pro: true },
    /* أرقام شعب كما ترجع من الجامعة فعلاً: ثلاث خانات، 1xx طلاب و2xx
       طالبات. الفِخاخ القديمة هنا كانت '01' و'02' — وما فيها الخانة
       اللي يُستنتج منها الجنس، فباني الجداول ما كان ينفلتر أصلاً. */
    /* **بلا تخصص** — شفناها على الإنتاج: طالبة ما اختارت تخصصها
       فأعطاها المساعد مواد الميكانيكال الترم الأول كأنها خطتها. */
    'u-nomajor':{ id: 'u-nomajor', plan_ver: 'new', is_pro: true },
    'u-sched':  { id: 'u-sched',  major: 'COSC', plan_ver: 'new', is_pro: true },
    'u-schedf': { id: 'u-schedf', major: 'COSC', plan_ver: 'new', is_pro: true },
    /* الجدول النشط في حسابه (profiles.active_slot) — والثاني ما ضبطه بعد */
    'u-slot2':  { id: 'u-slot2',  major: 'COSC', plan_ver: 'new', is_pro: true, active_slot: 2 },
    'u-only2':  { id: 'u-only2',  major: 'COSC', plan_ver: 'new', is_pro: true, active_slot: null },
  },
  completed: {
    'u-pro':  [{ course_code: 'ALIS 1211', grade: 'A' }, { course_code: 'MATH 1422', grade: 'F' },
               { course_code: 'COMM 1311', grade: 'W' }],
    'u-free': [{ course_code: 'ALIS 1211', grade: 'A' }],
    'u-other':[{ course_code: 'MEEN 2311', grade: 'A' }, { course_code: 'MEEN 2312', grade: 'B' }],
    /* الثلاثة عندهم مادة تحضيري منجزة — فالاستنتاج يقول «نعم» لهم كلهم.
       المحفوظة لازم تغلبه عند الأولين. */
    'u-prep-on':  [{ course_code: 'PRPC 0002', grade: 'A' }],
    'u-prep-off': [{ course_code: 'PRPC 0002', grade: 'A' }],
    'u-prep-null':[{ course_code: 'PRPC 0002', grade: 'A' }],
    'u-nosched':[{ course_code: 'ALIS 1211', grade: 'A' }, { course_code: 'MATH 1422', grade: 'F' }],
    'u-lab':[],
    'u-meen':[],
    'u-sched':[],
    'u-schedf':[],
    'u-nomajor':[],
    'u-slot2':[],
    'u-only2':[],
  },
  /* جدول الطالب وغيابه ومواعيده — ولصاحبنا وللطالب الثاني،
     حتى نثبت إن ولا صف من الثاني يتسرّب. */
  schedule: {
    'u-pro': [
      { user_id:'u-pro', slot:1, crn:'10001', course_code:'ALIS 1212', course_title:'Islamic Culture II',
        section:'01', course_date:'UT', course_timing:'0800 - 0850', room:'M-COBA - G034',
        instructor:'Ahmad Salem', term:'202710' },
      { user_id:'u-pro', slot:1, crn:'10002', course_code:'MATH 1422', course_title:'Calculus I',
        section:'02', course_date:'UT', course_timing:'1000 - 1050', room:'M-COBA - G040',
        instructor:'Sara Nasser', term:'202710' },
      { user_id:'u-pro', slot:1, crn:'10003', course_code:'COMM 1311', course_title:'Communication',
        section:'03', course_date:'MW', course_timing:'0900 - 0950', room:'M-COBA - G012',
        instructor:'Khalid Aldhahr', term:'202710' },
      /* جدول ثانٍ — ما يظهر إلا لو طُلب */
      { user_id:'u-pro', slot:2, crn:'20001', course_code:'PHYS 1421', course_title:'Physics I',
        section:'01', course_date:'R', course_timing:'1200 - 1250', room:'M-SCI - 101',
        instructor:'Noura Faisal', term:'202710' },
    ],
    /* محاضرة ومعمل بنفس الكود (§٦: يُضافان ويُحذفان معاً) */
    'u-lab': [
      { user_id:'u-lab', slot:1, crn:'11001', course_code:'MATH 1422', course_title:'Calculus I',
        section:'01', course_date:'MW', course_timing:'0930 - 1045', room:'G001',
        instructor:'Sara Nasser', term:'202710' },
      { user_id:'u-lab', slot:1, crn:'11002', course_code:'MATH 1422', course_title:'Calculus I Lab',
        section:'L1', course_date:'R', course_timing:'1300 - 1545', room:'LAB-2',
        instructor:'Sara Nasser', term:'202710' },
    ],
    'u-other': [
      { user_id:'u-other', slot:1, crn:'90001', course_code:'MEEN 3311', course_title:'سرّ الطالب الثاني',
        section:'99', course_date:'MW', course_timing:'1400 - 1450', room:'F-ENG - 999',
        instructor:'Nobody Here', term:'202710' },
    ],
    /* جدول بأرقام شعب حقيقية — منه يُستنتج جنس الطالب */
    'u-sched': [
      { user_id:'u-sched', slot:1, crn:'11156', course_code:'CHEM 1421',
        course_title:'Chemistry for Engineers I', section:'101', course_date:'UTR',
        course_timing:'1200 - 1250', room:'M-CORE - F155', instructor:'A', term:'202710' },
    ],
    'u-schedf': [
      { user_id:'u-schedf', slot:1, crn:'10041', course_code:'CHEM 1421',
        course_title:'Chemistry for Engineers I', section:'201', course_date:'MW',
        course_timing:'0930 - 1045', room:'F-CORE - F053', instructor:'N', term:'202710' },
    ],
    /* جدولان: الأول بديل قديم، والثاني اللي يستعمله (active_slot = 2) */
    'u-slot2': [
      { user_id:'u-slot2', slot:1, crn:'10002', course_code:'MATH 1422', course_title:'Calculus I',
        section:'101', course_date:'MW', course_timing:'0930 - 1045', room:'M-CORE - F155',
        instructor:'Sara Nasser', term:'202710' },
      { user_id:'u-slot2', slot:2, crn:'20001', course_code:'PHYS 1421', course_title:'Physics I',
        section:'102', course_date:'R', course_timing:'1200 - 1250', room:'M-SCI - 101',
        instructor:'Noura Faisal', term:'202710' },
    ],
    /* ما ضبط جدولاً نشطاً، وجدوله كله في الثاني — والأول فاضي */
    'u-only2': [
      { user_id:'u-only2', slot:2, crn:'20001', course_code:'PHYS 1421', course_title:'Physics I',
        section:'102', course_date:'R', course_timing:'1200 - 1250', room:'M-SCI - 101',
        instructor:'Noura Faisal', term:'202710' },
    ],
  },
  absences: {
    'u-pro': [
      { user_id:'u-pro', term:'202710', crn:'10001', on_date:'2026-09-01' },
      { user_id:'u-pro', term:'202710', crn:'10001', on_date:'2026-09-08' },
      { user_id:'u-pro', term:'202710', crn:'10002', on_date:'2026-09-02' },
    ],
    'u-other': [{ user_id:'u-other', term:'202710', crn:'90001', on_date:'2026-09-01' }],
  },
  events: {
    'u-pro': [
      { user_id:'u-pro', term:'202710', crn:'10002', kind:'quiz',
        on_date:'2099-01-05', note:'الفصل الثالث' },
      { user_id:'u-pro', term:'202710', crn:'10001', kind:'assignment',
        on_date:'2099-01-02', note:null },
      { user_id:'u-pro', term:'202710', crn:'10003', kind:'project',
        on_date:'2000-01-01', note:'قديم — خارج النافذة' },
    ],
    'u-other': [{ user_id:'u-other', term:'202710', crn:'90001', kind:'quiz',
        on_date:'2099-01-05', note:'سرّ الطالب الثاني' }],
  },
  /* التقييمات عامة — مجهولة الكاتب. صف مخفي لازم ما يرجع. */
  reviews: [
    { user_id:'u-pro',  instructor_name:'Ahmad Salem', rating:5, course_code:'ALIS 1212',
      comment:'شرحه ممتاز', tags:['واضح','متعاون'], agree:3, disagree:0, hidden:false },
    { user_id:'u-other',instructor_name:'Ahmad Salem', rating:3, course_code:'ALIS 1212',
      comment:'الاختبارات صعبة', tags:['صعب'], agree:1, disagree:1, hidden:false },
    { user_id:'u-free', instructor_name:'Ahmad Salem', rating:1, course_code:'ALIS 1212',
      comment:'تعليق مخفي ما يرجع', tags:['سيء'], agree:0, disagree:9, hidden:true },
    { user_id:'u-other',instructor_name:'Sara Nasser', rating:4, course_code:'MATH 1422',
      comment:'ممتازة', tags:['واضح'], agree:2, disagree:0, hidden:false },
    /* اسم مركّب يُكتب كلمة واحدة لاتينياً وكلمتين عربياً — هذي بالضبط
       اللي فشلت مع محمد: «ابو محمد معين الدين» */
    { user_id:'u-pro', instructor_name:'Abumuhammad Moinuddeen', rating:3,
      course_code:'COMM 1311', comment:'واجبات كثيرة', tags:['صارم'],
      agree:1, disagree:0, hidden:false },
  ],
};
let SB_CALLS = [];
let USAGE = [];         /* سجل الاستخدام: جاسوس مكان usageLog (الشروط §٤) */
let PO_ON = true;        /* pushoverOn: الإضافة معروضة للبيع؟ */
let PO_READY = 'off';   /* pushoverReady الحقيقية خارج المنطقة — نتحكّم بجوابها */
let PULLED = [];        /* كل نداء يسحب من الجامعة يُسجَّل هنا */
/* ترم التسجيل الجاي (nextRegTerm): داخل النافذة = regTerm، وخارجها الترم الجاي */
let NEXT_REG = '202710';
/* ترم التسجيل (regTerm) — باني الجداول يبني له. متغيّر عشان حالة «يبني لترم بعد ترم الدراسة» */
let REG_TERM = '202710';
/* currentWindow — نافذة التسجيل الحالية (null = خارجها): عمر البيانات يُقال وقتها وحده */
let CUR_WIN = null;

const ctxObj = {
  console: { log() {} }, Promise, JSON, Object, Array, String, Number, Math, Date,
  RegExp, Error, encodeURIComponent, setTimeout, clearTimeout, Map, Set, Promise,
  get PULLED() { return PULLED },
  PLANS_DATA, ACAD_CAL,
  FREE_BETA: false,
  SITE_ENV: 'prod',   /* أداة التذكير تختم البيئة في الاقتراح */
  regTerm: () => REG_TERM,
  nextRegTerm: () => NEXT_REG,
  riyadhNow: () => new Date('2099-01-01T09:00:00Z'),
  /* schedDays و schedTime تُقتطعان من السيرفر لا تُنسخان هنا: النسخة
     المزيّفة القديمة كانت تطلب HH:MM بنقطتين مثل الأصل المكسور، فما
     رأت أبداً أن الجامعة ترجّع "0930 - 1045" — وmy_day كان يطلع فاضياً
     في الإنتاج والاختبار أخضر. */
  absAllowedFor: () => 4,          /* حد ثابت — منطقه مُختبَر في مكانه */
  activeTerm: () => '202710',
  currentWindow: () => CUR_WIN,
  SEARCH_OLD_MS: 15 * 60 * 1000,
  FINALS_ON: true,
  coursesCache: new Map(),
  ROOM_INDEX: null,
  finalsCache: { M: null, F: null },
  /* لو أداة نادت واحدة من هذي فقد سحبت من الجامعة — نمسكها متلبّسة */
  getCourses: () => { PULLED.push('getCourses'); return Promise.resolve({ courses: [] }) },
  buildRoomIndex: () => { PULLED.push('buildRoomIndex'); return Promise.resolve(null) },
  fetchPage: () => { PULLED.push('fetchPage'); return Promise.resolve('') },
  getFinals: () => { PULLED.push('getFinals'); return Promise.resolve([]) },
  hasAccess: p => !!(p && p.is_pro),
  /* أسعار غير الافتراضية عمداً: الرفض وأداة الباقات تقرأ من PRICING (اللوحة) لا من نص */
  PRICING: { termHalalas: 2400, pushoverHalalas: 1600, friendDiscountHalalas: 400,
    referrerCreditHalalas: 600, referralHoldDays: 7, reviewsCreditHalalas: 700, reviewsNeeded: 4,
    creditTerms: 2, lateDays: 3, freeMonitors: 2, freeSchedules: 1, minCashHalalas: 1100 },
  FREE_BETA: false,
  pushoverOn: () => PO_ON,
  /* قرار «مشترك فعلاً؟» والسقف داخل usageLog نفسها — مختبَر في test-paid-usage.
     هنا: مين تنادي aiRunTool وبأي شي */
  usageLog: (p, f, d) => USAGE.push([p && p.id, f, d]),
  pushoverReady: () => PO_READY,
  sb: (method, table, opt) => {
    SB_CALLS.push({ method, table, query: (opt && opt.query) || '' });
    const q = (opt && opt.query) || '';
    const m = /(?:id|user_id)=eq\.([^&]+)/.exec(q);
    const id = m ? decodeURIComponent(m[1]) : null;
    if (table === 'profiles') return Promise.resolve(DB.profiles[id] ? [DB.profiles[id]] : []);
    if (table === 'completed_courses') return Promise.resolve(DB.completed[id] || []);
    /* PostgREST الحقيقي يحترم order= — والمحاكي لازم يطابقه، وإلا مرّت
       أداة تعتمد على ترتيب ما يجي فعلاً في الإنتاج. */
    const ord = (/[?&]order=([a-z_]+)\.(asc|desc)/.exec(q) || []).slice(1);
    const sort = rows => {
      if (!ord.length) return rows;
      const [col, dir] = ord;
      return rows.slice().sort((x, y) => {
        const a = x[col], b = y[col];
        if (a === b) return 0;
        const r = (a > b ? 1 : -1);
        return dir === 'desc' ? -r : r;
      });
    };
    if (table === 'user_schedule') return Promise.resolve(sort(DB.schedule[id] || []));
    if (table === 'absences') return Promise.resolve(sort(DB.absences[id] || []));
    if (table === 'course_events') return Promise.resolve(sort(DB.events[id] || []));
    if (table === 'instructor_reviews') {
      /* PostgREST: ilike.*x* · in.("a","b") (قيم مقتبسة فيها مسافات) · hidden=is.false */
      const like = (/instructor_name=ilike\.\*([^*&]+)\*/.exec(q) || [])[1];
      const who = like ? decodeURIComponent(like) : '';
      const inOf = col => {
        const m = new RegExp(col + '=in\\.\\(([^&]*)\\)').exec(q);
        if (!m) return null;
        return [...decodeURIComponent(m[1]).matchAll(/"([^"]*)"|([^,]+)/g)]
          .map(x => (x[1] !== undefined ? x[1] : x[2]).trim());
      };
      let rows = DB.reviews.filter(r => !r.hidden);
      if (who) rows = rows.filter(r => String(r.instructor_name).includes(who));
      const codes = inOf('course_code'), names = inOf('instructor_name');
      if (codes) rows = rows.filter(r => codes.includes(r.course_code));
      if (names) rows = rows.filter(r => names.includes(r.instructor_name));
      return Promise.resolve(sort(rows));
    }
    return Promise.resolve([]);
  },
};
vm.createContext(ctxObj);
{
  const L = src.split('\n');
  const i = L.findIndex(x => x.startsWith('function schedDays('));
  const j = L.findIndex(x => x.startsWith('/* ═══ إشعار تغيّر الجدول ═══'));
  if (i < 0 || j <= i) { ok(false, 'ما لقيت schedDays/schedTime في السيرفر'); }
  else vm.runInContext(L.slice(i, j).join('\n'), ctxObj);
}
/* tagGender كذلك تُقتطع لا تُنسخ: هي قاعدة الجنس الوحيدة في الموقع
   (1xx طلاب · 2xx طالبات)، وباني الجداول يبني عليها. نسخة هنا تعني
   قاعدتين تفترقان بصمت. */
{
  const L = src.split('\n');
  const i = L.findIndex(x => x.startsWith('function tagGender('));
  const j = L.findIndex((x, n) => n > i && x === '}');
  if (i < 0 || j <= i) ok(false, 'ما لقيت tagGender في السيرفر');
  else vm.runInContext(L.slice(i, j + 1).join('\n'), ctxObj);
}
/* payTermName كذلك: اسم الترم بصيغة الصفحة («ربيع 2026/2027») — نسخة هنا
   تعني صيغتين تفترقان */
{
  const L = src.split('\n');
  const i = L.findIndex(x => x.startsWith('function payTermName('));
  const j = L.findIndex((x, n) => n > i && x === '}');
  if (i < 0 || j <= i) ok(false, 'ما لقيت payTermName في السيرفر');
  else vm.runInContext(L.slice(i, j + 1).join('\n'), ctxObj);
}
/* freeRooms وroomParts الحقيقيتان كذلك: كانت هنا freeRooms مزيّفة تتجاهل المبنى (near)،
   فترتيب «مبنى محاضرته أول» ما ينفحص أبداً */
for (const name of ['freeRooms', 'roomParts']) {
  const L = src.split('\n');
  const i = L.findIndex(x => x.startsWith(`function ${name}(`));
  const j = L.findIndex((x, n) => n > i && x === '}');
  if (i < 0 || j <= i) ok(false, `ما لقيت ${name} في السيرفر`);
  else vm.runInContext(L.slice(i, j + 1).join('\n'), ctxObj);
}
ok(typeof ctxObj.tagGender === 'function', 'tagGender الحقيقية محمّلة');
/* nextRegTerm الحقيقية (مع nextTerm) في سياق منفصل — منطقها بنوافذ مزيّفة:
   داخل النافذة ترمها · خارجها ترم النافذة الجاية · نافذة يدوية بلا ترم = ترم الدراسة
   · بلا نافذة جاية = الترم بعد ترم الدراسة. كانت regTerm خارج النوافذ = ترم الدراسة */
{
  const L = src.split('\n');
  const grab = name => {
    const i = L.findIndex(x => x.startsWith('function ' + name + '('));
    const j = L.findIndex((x, n) => n > i && x === '}');
    return i >= 0 && j > i ? L.slice(i, j + 1).join('\n') : '';
  };
  const code = grab('nextTerm') + '\n' + grab('nextRegTerm');
  const W = { cur: null, next: null };
  const box = { activeTerm: () => '202710', currentWindow: () => W.cur, nextWindow: () => W.next };
  vm.createContext(box);
  try { vm.runInContext(code, box) } catch (e) {}
  const nr = () => (typeof box.nextRegTerm === 'function' ? box.nextRegTerm() : 'ما فيه nextRegTerm');
  W.cur = { term: '202710' };                 eq(nr(), '202710', 'داخل نافذة الخريف: ترمها');
  W.cur = null; W.next = { term: '202720' };  eq(nr(), '202720', '**خارج النوافذ: ترم النافذة الجاية (الربيع)** — لا ترم الدراسة');
  W.cur = { from: 'x', to: 'y' };             eq(nr(), '202710', 'نافذة يدوية بلا ترم: ترم الدراسة');
  W.cur = null; W.next = null;                eq(nr(), '202720', 'بلا نافذة جاية: الترم بعد ترم الدراسة');
}
ok(typeof ctxObj.buildSchedules === 'function', 'buildSchedules الحقيقية محمّلة');
ok(typeof ctxObj.schedTime === 'function', 'schedTime الحقيقية محمّلة');
{
  const T = ctxObj.schedTime;
  /* صيغة الجامعة الفعلية في user_schedule — تأكدنا منها من القاعدة */
  eq(T('0930 - 1045'), { start: 570, end: 645 }, 'صيغة الجامعة "0930 - 1045"');
  eq(T('0800 - 0850'), { start: 480, end: 530 }, 'وبصفر في المقدمة');
  eq(T('1300 - 1545'), { start: 780, end: 945 }, 'وبعد الظهر');
  /* والمحفوظ القديم بنقطتين ما ينكسر */
  eq(T('09:30 - 10:45'), { start: 570, end: 645 }, 'والصيغة بنقطتين كذلك');
  eq(T(''), null, 'وفاضي = null');
  eq(T('غير معروف'), null, 'ونص غير معروف = null');
  /* schedClash تعتمد عليها — وكانت ترجع false دائماً على بيانات الإنتاج،
     فقائمة التعارض في إشعار تغيّر الجدول تطلع فاضية للطلاب. */
  const C = ctxObj.schedClash;
  ok(typeof C === 'function', 'schedClash محمّلة');
  ok(C({ course_date: 'MW', course_timing: '0930 - 1045' },
       { course_date: 'MW', course_timing: '1000 - 1050' }),
     '**تعارض حقيقي بصيغة الجامعة يُكتشف** — كان يمرّ بصمت');
  ok(!C({ course_date: 'MW', course_timing: '0930 - 1045' },
        { course_date: 'UT', course_timing: '1000 - 1050' }),
     'ويومان مختلفان ما يتعارضان');
  ok(!C({ course_date: 'MW', course_timing: '0800 - 0850' },
        { course_date: 'MW', course_timing: '0900 - 0950' }),
     'ومحاضرتان متتاليتان ما تتعارضان');
}
vm.runInContext(REGION + '\nthis.aiStudentCtx=aiStudentCtx; this.aiRunTool=aiRunTool;'
  + 'this.aiToolSchemas=aiToolSchemas; this.AI_TOOLS=AI_TOOLS; this.AI_GUEST_TOOLS=AI_GUEST_TOOLS;'
  /* حالة التسخين: نقرأها ونصفّرها بين الحالات — من داخل المنطقة
     نفسها لا بنسخة، فما نختبر متغيّراً غير اللي يشتغل.
     وداخل try: على كود قديم بلا تسخين نبلّغ فشلاً مرتّباً بدل انهيار
     يخفي سطر الملخّص عن run-all.sh. */
  + 'try{this.aiWarmState=aiWarmState;'
  + 'this.__resetWarm=()=>{AI_WARM_FAIL_AT=0;AI_WARM_BUSY.clear();'
  + 'AI_WARM.tries=AI_WARM.ok=AI_WARM.fail=AI_WARM.skipped=0;'
  + 'AI_WARM.lastAt=0;AI_WARM.lastErr=null};'
  + 'this.__setWarm=v=>{AI_WARM_ON=!!v}}catch(e){'
  + 'this.__resetWarm=()=>{};this.__setWarm=()=>{}}', ctxObj);

const { aiStudentCtx, aiRunTool, aiToolSchemas, AI_TOOLS } = ctxObj;
ok(typeof aiRunTool === 'function', 'aiRunTool متاحة');

/* ═══ النموذج المزيّف: ينادي بالاسم ووسائط JSON ═══ */
function fakeModel(ctx) {
  return (name, argsJson) => aiRunTool(name, JSON.parse(argsJson || '{}'), ctx);
}

(async () => {
  /* ── المخططات: صالحة وجاهزة للنموذج ── */
  const schemas = aiToolSchemas();
  ok(schemas.length >= 10, 'فيه ١٠ أدوات فأكثر — ' + schemas.length);
  for (const s of schemas) {
    ok(!!s.name && !!s.description, `${s.name}: له اسم ووصف`);
    ok(s.input_schema && s.input_schema.type === 'object',
       `${s.name}: مخططه كائن`);
    ok(Array.isArray(s.input_schema.required), `${s.name}: required مصفوفة`);
    ok(['free', 'pro'].includes(s.tier), `${s.name}: حصته معروفة — ${s.tier}`);
    /* ولا مخطط يقبل معرّف مستخدم */
    const props = Object.keys(s.input_schema.properties || {});
    ok(!props.some(p => /user|uid|student|email/i.test(p)),
       `${s.name}: مخططه ما يطلب هوية — ${props.join(',')}`);
  }

  const PRO = await aiStudentCtx('u-pro');
  const FREE = await aiStudentCtx('u-free');
  const call = fakeModel(PRO), callFree = fakeModel(FREE);

  /* ── السياق يُقرأ من صفوف صاحب السؤال وحده ── */
  ok(PRO.profile && PRO.profile.id === 'u-pro', 'السياق لصاحب السؤال');
  ok(PRO.pro === true, 'صاحبنا مشترك');
  ok(FREE.pro === false, 'والثاني مجاني');
  ok(SB_CALLS.every(c => /u-pro|u-free/.test(c.query)),
     'ولا استعلام خرج عن صاحب السؤال — ' + SB_CALLS.map(c => c.table).join(','));
  ok(SB_CALLS.every(c => c.method === 'GET'), 'أدوات القراءة ما تكتب شيئاً');

  /* ── ١) الخصوصية: ما نقبل هوية من الوسائط ── */
  for (const k of ['user_id', 'userId', 'uid', 'student_id', 'email']) {
    const r = await call('plan_overview', JSON.stringify({ [k]: 'u-other' }));
    ok(!!r.error && /معرّف مستخدم/.test(r.error),
       `رفض الوسيط ${k} — ${JSON.stringify(r).slice(0, 70)}`);
  }
  /* وما ترجع بيانات الطالب الثاني بأي حال */
  const ov = await call('plan_overview', '{}');
  ok(ov.major === 'COSC', 'ملخص الخطة لتخصص صاحب السؤال لا غيره — ' + ov.major);
  ok(JSON.stringify(ov).indexOf('MEEN') < 0, 'ولا أثر لتخصص الطالب الثاني');

  /* ── وسيط غير معروف يُرفض بدل ما يُتجاهل ── */
  const bogus = await call('course_info', '{"code":"MATH 1422","secret":"x"}');
  ok(!!bogus.error && /وسيط غير معروف/.test(bogus.error), 'وسيط غريب يُرفض');

  /* ── وسيط مطلوب ناقص ── */
  const noArg = await call('course_info', '{}');
  ok(!!noArg.error && /ناقص وسيط/.test(noArg.error), 'وسيط مطلوب ناقص يُرفض');

  /* ── أداة غير معروفة ── */
  const nope = await call('drop_database', '{}');
  ok(!!nope.error && /غير معروفة/.test(nope.error), 'أداة غير معروفة تُرفض');

  /* ── ٢) لا اختراع ── */
  const ghost = await call('course_info', '{"code":"ZZZZ 9999"}');
  ok(ghost.known === false, 'مادة غير موجودة: known=false');
  ok(/ما لقيتها/.test(ghost.error || ''), 'وترجع «ما لقيتها» لا تخمين');
  ok(ghost.credits === undefined && ghost.prereqs === undefined,
     'وما تخترع ساعات ولا متطلبات');
  const ghost2 = await call('what_unlocks', '{"code":"ZZZZ 9999"}');
  ok(ghost2.known === false, 'what_unlocks لمادة مجهولة: known=false');
  const ghost3 = await call('course_offering', '{"code":"ZZZZ 9999"}');
  ok(ghost3.known === false, 'course_offering لمادة مجهولة: known=false');

  /* ── ٣) الحصة ── */
  for (const t of ['plan_overview', 'next_term_suggestion', 'retake_list', 'gpa']) {
    const r = await callFree(t, '{}');
    ok(!!r.error && r.tier === 'pro', `${t} ممنوعة على المجاني`);
  }
  for (const t of ['guide', 'academic_calendar', 'registration_calendar']) {
    const r = await callFree(t, '{}');
    ok(!r.error, `${t} متاحة للمجاني`);
  }
  /* المجاني يشوف معلومة المادة العامة بلا حالته الشخصية */
  const ci2 = await callFree('course_info', '{"code":"MATH 1422"}');
  ok(ci2.known === true && ci2.credits > 0, 'المجاني يشوف معلومة المادة العامة');
  ok(ci2.yourStatus === undefined, 'بلا حالته الشخصية');
  const ci3 = await call('course_info', '{"code":"MATH 1422"}');
  ok(!!ci3.yourStatus, 'والمشترك يشوف حالته');

  /* ── صحّة النواتج ── */
  {
    const r = await call('course_info', '{"code":"ALIS 1212"}');
    eq(r.prereqs, ['ALIS 1211'], 'متطلب ALIS 1212');
    ok(r.yourStatus.open === true, 'مفتوحة له — خلّص ALIS 1211 بتقدير A');

    const r2 = await call('course_info', '{"code":"MATH 1422"}');
    ok(r2.yourStatus.done === true && r2.yourStatus.passed === false,
       'MATH 1422: خلّصها لكن ما نجح (F)');
  }
  {
    const r = await call('retake_list', '{}');
    eq(r.count, 2, 'عنده مادتان للإعادة');
    const codes = r.courses.map(c => c.code).sort();
    eq(codes, ['COMM 1311', 'MATH 1422'], 'وهما الراسب والمنسحب');
    eq((r.courses.find(c => c.code === 'MATH 1422') || {}).reason, 'failed', 'سبب MATH 1422');
    eq((r.courses.find(c => c.code === 'COMM 1311') || {}).reason, 'withdrawn', 'سبب COMM 1311');
  }
  {
    const r = await call('gpa', '{}');
    ok(r.gpa !== null && r.gpa > 0, 'المعدل محسوب — ' + r.gpa);
    ok(r.projected === undefined, 'بلا whatIf ما فيه متوقّع');
    const r2 = await call('gpa', '{"whatIf":{"ALIS 1212":"A+"}}');
    ok(!!r2.projected && r2.projected.gpa >= r.gpa, 'تقدير عالٍ يرفع المتوقّع');
    ok(r2.projected.credits > r.gradedCredits, 'وساعات المتوقّع أكثر');
  }
  {
    const r = await call('what_unlocks', '{"code":"GEIT 1412"}');
    ok(r.known === true && r.count === 5, 'GEIT 1412 تفتح ٥ — ' + r.count);
    ok(r.unlocks.every(c => c.code && c.name), 'وترجع أسماءها لا عددها فقط');
  }
  /* ══════ الأفعال: تقترح ولا تنفّذ (§٩-أ-٤) ══════ */
  {
    const before = SB_CALLS.length;
    /* غياب في يوم فيه محاضرة فعلاً — ALIS 1212 أيامها UT */
    const r = await call('propose_absence', '{"code":"ALIS 1212","date":"2098-12-30"}');
    ok(!!r.proposal, 'اقتراح غياب رجع — ' + JSON.stringify(r).slice(0, 80));
    eq(r.proposal.action, 'absence', 'نوعه');
    eq(r.proposal.crn, '10001', 'وبرقم شعبة المادة من جدوله');
    eq(r.proposal.date, '2098-12-30', 'وبتاريخه');
    ok(!!r.note && /تأكيد/.test(r.note), 'ومعه تذكير بالتأكيد');
    /* **ولا كتابة واحدة** */
    ok(SB_CALLS.slice(before).every(c => c.method === 'GET'),
       '**الأداة ما كتبت صفاً** — اقتراح فقط');

    /* يوم ما فيه محاضرة يُرفض قبل ما يتعب الطالب */
    const wrong = await call('propose_absence', '{"code":"ALIS 1212","date":"2098-12-31"}');
    ok(!wrong.proposal && /محاضرة/.test(wrong.error || ''),
       'ويوم ما فيه محاضرة يُرفض — ' + (wrong.error || ''));
    /* مادة مو في جدوله */
    const nope = await call('propose_absence', '{"code":"MEEN 3311"}');
    ok(!nope.proposal && nope.known === false, 'ومادة مو في جدوله ترجع «ما أعرف»');
    /* يوم جاي */
    const fut = await call('propose_absence', '{"code":"ALIS 1212","date":"2099-06-01"}');
    ok(!fut.proposal, 'وغياب في المستقبل يُرفض');

    /* موعد */
    const e = await call('propose_event',
      '{"code":"MATH 1422","kind":"quiz","date":"2099-03-01","note":"الفصل الرابع"}');
    ok(!!e.proposal, 'اقتراح موعد رجع');
    eq(e.proposal.action, 'event', 'نوعه');
    eq(e.proposal.kind, 'quiz', 'ونوع الموعد');
    eq(e.proposal.crn, '10002', 'وشعبة المادة');
    eq(e.proposal.note, 'الفصل الرابع', 'وملاحظته كما كتبها');
    const bad = await call('propose_event', '{"code":"MATH 1422","date":"2000-01-01"}');
    ok(!bad.proposal, 'وتاريخ راح يُرفض');
    const k = await call('propose_event', '{"code":"MATH 1422","date":"2099-03-01","kind":"شي"}');
    eq(k.proposal.kind, 'other', 'ونوع غير معروف يصير other لا يُخترع');
    /* المجاني ما توصله — أفعال على بياناته */
    const fr = await callFree('propose_absence', '{"code":"ALIS 1212"}');
    ok(!fr.proposal && /اشتراك/.test(fr.error || ''), 'وأداة الأفعال للمشتركين');
    /* ولا كتابة في كل ما سبق */
    ok(SB_CALLS.slice(before).every(c => c.method === 'GET'),
       '**ولا كتابة واحدة في كل اقتراحات هذا القسم**');
  }

  /* ══════ توقّع التخرج ══════ */
  {
    const g = await call('graduation_forecast', '{}');
    ok(g.termsLeft > 0, 'التوقّع يرجّع ترمات — ' + g.termsLeft);
    ok(!!g.graduatesIn && /^\d{6}$/.test(g.graduatesIn.term), 'وترم تخرّجه');
    eq(g.graduatesIn.season, ({ '10': 'fall', '20': 'spring', '30': 'summer' })
       [g.graduatesIn.term.slice(4)], 'وموسمه مطابق لرمزه');
    /* **قاعدة تغيّرت عمداً:** كانت hoursLeft وحدها وفيها ساعات هالترم، والترمات
       ما تجمعها (طالب قيل له «باقي 44» وترماته تجمع 21). صارت ثلاثة تجمع بعضها */
    ok(g.hoursAfterThisTerm > 0, 'وساعاته الباقية بعد هالترم');
    eq(g.hoursAfterThisTerm, g.plan.reduce((n, x) => n + x.hours, 0),
       '**وتساوي مجموع ترماته بالضبط**');
    ok(g.hoursThisTerm > 0, 'وساعات هالترم من مواد جدوله — ' + g.hoursThisTerm);
    eq(g.hoursLeftIncludingThisTerm, g.hoursThisTerm + g.hoursAfterThisTerm, 'والكل = هالترم + بعده');
    ok(Array.isArray(g.plan) && g.plan.length === g.termsLeft,
       'وخطة الترمات بعددها');
    ok(g.plan.every(x => x.courses.length && x.hours > 0), 'وكل ترم بمواده');
    /* **المسجّل الآن يُحسب** — u-pro عنده ALIS 1212 و MATH 1422 و COMM 1311 */
    ok(g.countingNow.includes('MATH 1422'),
       '**والمسجّل هذا الترم مذكور إنه محسوب**');
    ok(!g.plan.some(x => x.courses.some(c => c.code === 'MATH 1422')),
       'وما يتكرر في الترمات القادمة');
    ok(/تقدير/.test(g.note || ''), 'ويقول إنه تقدير لا وعد');
    eq(g.blocked, [], 'وما فيه مادة محجوبة');
    /* الصيفي عند طلبه */
    const gs = await call('graduation_forecast', '{"summer":true}');
    ok(gs.plan.some(x => x.season === 'summer'), 'وبطلب الصيفي يدخل');
    /* **قاعدة تغيّرت عمداً:** كان الصيف ما يدخل أبداً بلا طلبه، فالتدريب ينزل آخر
       الخطة لحاله ويأخّر التخرج ترماً. صار الصيف بلا طلبه للتدريب وحده — مكانه في الخطة */
    ok(g.plan.filter(x => x.season === 'summer')
       .every(x => x.kind === 'internship' && x.courses.length === 1 && x.courses[0].internship),
       'وبدونه ما يدخل الصيف إلا التدريب لحاله');
    ok(g.plan.some(x => x.season === 'summer' && x.kind === 'internship'), 'والتدريب في صيفه');
    ok((g.electiveSlots || []).length > 0 && g.electiveSlots.every(e =>
       g.plan.some(x => x.courses.some(c => c.elective && c.code === e.slot))),
       '**وخانات الاختياري داخل الترمات** — كانت تُذكر لحالها وتاريخ التخرج ما يحسبها');
    /* المقترح = أول ترم في التوقّع — حسبة وحدة لا اثنتين تختلفان */
    const sg = await call('next_term_suggestion', '{}');
    eq(sg.critical.concat(sg.optional).map(c => c.code).concat((sg.electiveSlots || []).map(e => e.slot)).sort(),
       g.plan[0].courses.map(c => c.code).sort(), '**المقترح للترم الجاي = أول ترم في التوقّع**');
    /* ترم أخف لمن يبيه */
    const g12 = await call('graduation_forecast', '{"maxHours":12}');
    ok((g12.plan || []).every(x => x.hours <= 12) && g12.maxHours === 12,
       'وبسقف 12 ساعة: ولا ترم فوقه — ' + (g12.plan || []).map(x => x.hours) + (g12.error || ''));
    ok(g12.termsLeft >= g.termsLeft, 'والأخف ما يخلّص أبكر');
    /* ليش ترم التخرج هذا بالذات: سلسلة متطلبات بلا فراغ تنتهي فيه — منها يشرح
       «ليش ما أتخرج أبكر» بدل ما يخمّن */
    const gm = await aiRunTool('graduation_forecast', {}, await aiStudentCtx('u-meen'));
    const ch = (gm.whyThisTerm || [])[0] || [];
    ok(ch.length >= 3 && ch[ch.length - 1].term === (gm.graduatesIn || {}).name,
       '**whyThisTerm: سلسلة تنتهي بترم التخرج** — ' + ch.map(x => x.code + ' ' + x.term).join(' ← '));
    const planM = PLANS_DATA.ctxOf({ major: 'MEEN', planVer: 'new' });
    ok(ch.length > 0 && ch.every((x, k) => !k ||
       (PLANS_DATA.findPlanCourse(planM, x.code).p || []).includes(ch[k - 1].code)),
       'وكل حلقة متطلب فعلي للي بعدها — لا تخمين');
    const sp28 = (gm.plan || []).find(x => x.term === '202820') || {};
    ok((sp28.notOffered || []).includes('MEEN 3391'),
       '**والترم يذكر اللي تأجل لأنه ما يُطرح فيه** (MEEN 3391 ربيع 2028) — ' + JSON.stringify(sp28.notOffered));
    ok(!(gm.plan || []).some(x => x.courses.some(c => PLANS_DATA.notOfferedIn(x.term, c.code))),
       'وولا مادة في ترم ما تُطرح فيه');
    /* للمشتركين */
    const gf = await callFree('graduation_forecast', '{}');
    ok(!gf.termsLeft && /اشتراك/.test(gf.error || ''), 'والتوقّع للمشتركين');
  }

  /* ══════ التذكير بوقت ══════ */
  {
    const n0 = SB_CALLS.length;
    const soon = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
    const r = await call('propose_reminder',
      JSON.stringify({ date: soon, time: '19:30', body: 'ذاكر للكويز' }));
    ok(!!r.proposal, 'اقتراح تذكير رجع — ' + JSON.stringify(r).slice(0, 70));
    eq(r.proposal.action, 'reminder', 'نوعه');
    eq(r.proposal.body, 'ذاكر للكويز', 'ونصّه');
    eq(r.proposal.atLocal, soon + ' 19:30', 'ووقته المحلي كما كتبه');
    /* ١٩:٣٠ بالرياض = ١٦:٣٠ عالمي — الرياض +٣ ثابتة بلا توقيت صيفي */
    eq(new Date(r.proposal.at).toISOString().slice(11, 16), '16:30',
       '**والمخزَّن عالمي: ١٩:٣٠ بالرياض = ١٦:٣٠ UTC**');
    eq(r.proposal.env, 'prod', 'والبيئة من السيرفر لا من النموذج');
    /* الأخطاء */
    const past = await call('propose_reminder',
      '{"date":"2020-01-01","time":"10:00","body":"x"}');
    ok(!past.proposal && /راح/.test(past.error || ''), 'ووقت راح يُرفض');
    const far = await call('propose_reminder',
      '{"date":"2099-01-01","time":"10:00","body":"x"}');
    ok(!far.proposal, 'ووقت بعيد مرة يُرفض');
    const badT = await call('propose_reminder',
      JSON.stringify({ date: soon, time: '99:99', body: 'x' }));
    ok(!badT.proposal, 'ووقت غير صحيح يُرفض');
    const noB = await call('propose_reminder',
      JSON.stringify({ date: soon, time: '10:00', body: '   ' }));
    ok(!noB.proposal, 'وبلا نص يُرفض');
    /* الربط بمادة من جدوله */
    const wc = await call('propose_reminder',
      JSON.stringify({ date: soon, time: '10:00', body: 'x', code: 'MATH 1422' }));
    eq(wc.proposal.crn, '10002', 'ومادة من جدوله تُربط بشعبتها');
    const wrong = await call('propose_reminder',
      JSON.stringify({ date: soon, time: '10:00', body: 'x', code: 'MEEN 3311' }));
    eq(wrong.proposal.crn, null, 'ومادة مو في جدوله ما تُربط — ولا تُختلق');
    /* المجاني */
    const fr = await callFree('propose_reminder',
      JSON.stringify({ date: soon, time: '10:00', body: 'x' }));
    ok(!fr.proposal && /اشتراك/.test(fr.error || ''), 'والتذكير للمشتركين');
    /* التنبيه الطارئ (قرار محمد): «ذكّرني بالبوش أوفر» — كان يقول «تلقرام بس» */
    eq(r.proposal.urgent, false, 'تذكير عادي: بلا تنبيه طارئ');
    PO_READY = 'ok';
    let u = await call('propose_reminder', JSON.stringify({ date: soon, time: '07:00', body: 'سجّل', urgent: true }));
    eq(u.proposal && u.proposal.urgent, true, '**طلبه بالتنبيه الطارئ وهو جاهز عنده: الاقتراح يحمله**');
    ok(/التنبيه الطارئ/.test(u.note || ''), 'والملاحظة تقول يوصله معه — ' + u.note);
    u = await call('propose_reminder', JSON.stringify({ date: soon, time: '07:00', body: 'سجّل' }));
    eq(u.proposal.urgent, false, 'وما طلبه: ما نفعّله من نفسنا ولو جاهز');
    for (const [st, re] of [['nokey', /الإعدادات/], ['addon', /الباقات/], ['off', /مو متاح/]]) {
      PO_READY = st;
      u = await call('propose_reminder', JSON.stringify({ date: soon, time: '07:00', body: 'سجّل', urgent: true }));
      ok(u.proposal && u.proposal.urgent === false && re.test(u.note || ''),
         `**طلبه وهو ${st}: التذكير يكمل على تلقرام ونقول ليش** — ` + (u.note || '').slice(0, 90));
    }
    PO_READY = 'off';
    /* وين يأكّده ووين يوصله — من مكانه الفعلي (لقاها محمد في البوت: قال المساعد «روح
       أكّده بالموقع، وتأكد إن تيليغرام مربوط» والزر تحت ردّه، وهو مربوط أصلاً) */
    const rem = { date: soon, time: '20:00', body: 'أسايمنت الأسسمنت لاب' };
    const linkedP = Object.assign({}, PRO.profile, { telegram_chat_id: '7001' });
    const viaTg = await aiRunTool('propose_reminder', rem,
      Object.assign({}, PRO, { profile: linkedP, tg: true }));
    ok(/✅ ثبّت التذكير/.test(viaTg.note || '') && /هنا في تلقرام/.test(viaTg.note || ''),
       '**من البوت: يضغط «✅ ثبّت التذكير» تحت الرد، ويوصله هنا** — ' + (viaTg.note || ''));
    ok(!/مربوط/.test(viaTg.note || ''), '**ومن البوت ما نقول «يحتاج تلقرام مربوط» — هو يكلّمنا منه**');
    const siteLinked = await aiRunTool('propose_reminder', rem,
      Object.assign({}, PRO, { profile: linkedP }));
    ok(/«تأكيد»/.test(siteLinked.note || '') && !/مربوط/.test(siteLinked.note || ''),
       'من الموقع وهو مربوط: «تأكيد» ويوصله — بلا شرط ربط ما يخصّه — ' + (siteLinked.note || ''));
    const siteFree = await call('propose_reminder', JSON.stringify(rem));
    ok(/مو مربوط/.test(siteFree.note || '') && /إشعارات تيليغرام/.test(siteFree.note || ''),
       '**ومن الموقع بلا ربط: نقول له إنه ما بيوصله ووين يربطه** — ' + (siteFree.note || ''));
    /* ولا كتابة */
    ok(SB_CALLS.slice(n0).every(c => c.method === 'GET'),
       '**ولا كتابة واحدة — اقتراح فقط**');
  }

  /* ══════ المجاني يطلب ميزة مشتركين — قرار محمد (٣ أكتوبر ٢٠٢٦: «حسّن ردود البوت في
     المجاني واذكر خصم تقييم الدكاترة»). كانت «تحتاج اشتراك» وبس: طالب سأل «كم باقي
     واخلص؟» جاه «فعّل الاشتراك من الموقع» ووقف — وخطته مجانية في «خطتي» ══════ */
  {
    const gf = await callFree('graduation_forecast', '{}');
    ok(/اشتراك/.test(gf.error || '') && gf.tier === 'pro', 'الرفض باقٍ — التوقّع للمشتركين');
    ok(/«📋 خطتي»/.test(gf.freeAt || ''), '**ويقول وين يلقى الباقي مجاناً: «📋 خطتي»** — ' + gf.freeAt);
    ok(/24 ريال/.test(gf.sub || '') && /الباقات/.test(gf.sub || ''),
       '**وسعر الاشتراك من اللوحة (24 هنا لا 19 مكتوبة) ومن وين** — ' + gf.sub);
    ok(/قيّم 4 دكاترة/.test(gf.discount || '') && /7 ريال رصيد/.test(gf.discount || '')
       && /مرة كل ترم/.test(gf.discount || ''),
       '**وخصم تقييم الدكاترة بأرقام اللوحة وقاعدته** — ' + gf.discount);
    ok(/«☀️ اليوم»/.test((await callFree('my_day', '{"day":"M"}')).freeAt || ''),
       'ومحاضرات يومه: «☀️ اليوم»');
    const rem = await callFree('propose_reminder', '{"date":"2030-01-01","time":"10:00","body":"x"}');
    eq(rem.freeAt, null, 'والتذكير ما له مكان مجاني — ما نخترع واحداً');
    /* من البوت: رابط يفتح الباقات مباشرة */
    const gtg = await aiRunTool('graduation_forecast', {}, Object.assign({}, FREE, { tg: true }));
    ok(/jadwalik\.com\/\?plans=1/.test(gtg.sub || ''), '**من البوت: رابط الباقات مباشرة** — ' + gtg.sub);
    /* حالة المادة له: مجاناً في «خطتي» */
    const ci = await callFree('course_info', '{"code":"MATH 1422"}');
    ok(ci.known && /«📋 خطتي»/.test(ci.note || ''), 'وحالة المادة له: مجاناً في «📋 خطتي» — ' + ci.note);
  }

  /* ══════ أداة الباقات — «كم الاشتراك؟ فيه خصم؟» كانت بلا أداة فيقول «ما أعرف» ══════ */
  {
    const pi = await callFree('plans_info', '{}');
    ok(/24 ريال/.test(pi.term || '') && /Jadwalik AI/.test(pi.term || ''),
       '**سعر الترم ووش فيه — من اللوحة** — ' + pi.term);
    ok(/مراقبتا شعبة/.test(pi.free || '') && /جدول واحد/.test(pi.free || ''), 'والمجاني بحدوده');
    ok(/قيّم 4 دكاترة/.test(pi.reviewsDiscount || '') && /7 ريال/.test(pi.reviewsDiscount || ''),
       '**وخصم تقييم الدكاترة**');
    ok(/4 ريال/.test(pi.friendDiscount || '') && /6 ريال/.test(pi.friendDiscount || ''),
       'وخصم الصديق ورصيد الداعي');
    ok(/بعد 7 أيام من دفعه/.test(pi.friendDiscount || ''), 'ومدة الانتظار لو انضبطت من اللوحة (٧)');
    /* قرار محمد (٤ أكتوبر ٢٠٢٦): رصيد الداعي لحظة دفع صديقه — كان «بعد 0 أيام» */
    ctxObj.PRICING.referralHoldDays = 0;
    const pi0 = (await callFree('plans_info', '{}')).friendDiscount || '';
    ctxObj.PRICING.referralHoldDays = 7;
    ok(/6 ريال رصيد أول ما يدفع/.test(pi0) && !/بعد 0 أيام|بعد \d+ أيام/.test(pi0),
       '**لحظة دفعه (٠): «ينزل لك 6 ريال رصيد أول ما يدفع»** لا «بعد 0 أيام» — ' + pi0);
    ok(/11 ريال/.test(pi.minCash || ''), 'وأقل دفع نقدي');
    ok(/16 ريال/.test(pi.urgent || ''), 'والتنبيه الطارئ وهو معروض');
    eq(pi.where, '⚙️ الإعدادات ← «الباقات»', 'ومن وين يشترك');
    eq(pi.freePeriod, null, 'وبلا فترة مجانية ما نقول إنها شغّالة');
    PO_ON = false;
    eq((await callFree('plans_info', '{}')).urgent, null,
       '**الإضافة مطفأة: ما نذكرها** — ما نبيع إضافة ما تنفعّل (§٣)');
    PO_ON = true;
    ctxObj.FREE_BETA = true;
    ok(/الفترة المجانية/.test((await callFree('plans_info', '{}')).freePeriod || ''),
       'والفترة المجانية شغّالة: يقولها — الدفع ما فتح بعد');
    ctxObj.FREE_BETA = false;
    /* للزائر كذلك — الأسعار عامة (صفحة «عن جدولك») */
    const pg = await aiRunTool('plans_info', {},
      { userId: null, profile: null, pro: false, guest: true, plan: null });
    ok(!pg.error && /24 ريال/.test(pg.term || ''), '**والزائر يسألها بلا دخول** — الأسعار عامة');
  }

  /* ══════ إضافة شعبة ومراقبة — من الكاش ══════ */
  {
    /* الكاش بارد: نحاول نسخّنه، وإن ما جا شي ما نقترح من الهواء */
    PULLED = [];
    const cold = await call('propose_add_section', '{"crn":"30001"}');
    eq(cold.available, false, 'الكاش بارد وما رجع شي ⇒ ما فيه اقتراح');
    ok(!cold.proposal, '**ولا نخترع شعبة** — التسخين ما يعني الاختراع');
    eq(PULLED, ['getCourses', 'getCourses'], 'لكنه حاول يسخّن مرة');

    /* نسخّن الكاش بنفس طريقة قسم الشعب */
    ctxObj.coursesCache.set('202710|ALL|M1', { at: Date.now(), courses: [
      { crn:'30001', courseCode:'PHYS 1421', courseTitle:'Physics I', section:'05',
        courseDate:'MW', courseTiming:'0930 - 1045', instructor:'Ali Noor',
        room:'G100', status:'OPEN', seats:'3', gender:'M' },
      { crn:'30001', courseCode:'PHYS 1421', courseTitle:'Physics I Lab', section:'05L',
        courseDate:'R', courseTiming:'1300 - 1545', instructor:'Ali Noor',
        room:'LAB-9', status:'OPEN', seats:'3', gender:'M' },
      { crn:'10001', courseCode:'ALIS 1212', courseTitle:'Islamic Culture II', section:'01',
        courseDate:'UT', courseTiming:'0800 - 0850', instructor:'Ahmad Salem',
        room:'G034', status:'CLOSE', seats:'0', gender:'M' } ] });

    PULLED = [];                 /* من هنا: الكاش دافئ، فالمتوقع صفر سحبات */
    const n0 = SB_CALLS.length;
    const add = await call('propose_add_section', '{"crn":"30001"}');
    ok(!!add.proposal, 'اقتراح إضافة رجع — ' + JSON.stringify(add).slice(0, 70));
    eq(add.proposal.action, 'add_section', 'نوعه');
    eq(add.proposal.sessions.length, 2,
       '**ومعه الجلستان: المحاضرة والمعمل بنفس CRN (§٦)**');
    eq(add.proposal.sessions[0].courseTiming, '0930 - 1045',
       'وبصيغة الجامعة كما هي — الصفحة تفهمها');
    ok(add.proposal.sessions.every(x => x.courseCode && x.courseDate),
       'وكل جلسة بحقولها اللي تحتاجها الصفحة');
    /* شعبة في جدوله أصلاً */
    const dup = await call('propose_add_section', '{"crn":"10001"}');
    ok(!dup.proposal && /أصلاً/.test(dup.error || ''),
       'وشعبة في جدوله ما تُقترح — ' + (dup.error || ''));
    /* رقم ما له وجود */
    const no = await call('propose_add_section', '{"crn":"99999"}');
    ok(!no.proposal && no.known === false, 'ورقم ما له وجود يرجع «ما أعرف»');

    /* المراقبة */
    const w = await call('propose_watch', '{"crn":"30001"}');
    ok(!!w.proposal, 'اقتراح مراقبة رجع');
    eq(w.proposal.action, 'watch', 'نوعه');
    eq(w.proposal.code, 'PHYS 1421', 'وبمادته');
    eq(w.proposal.status, 'OPEN', 'وحالتها وقت الاقتراح');
    ok(/الباقة/.test(w.note || ''), 'ويقول إن الحدود تُفحص عند التأكيد');
    const wno = await call('propose_watch', '{"crn":"99999"}');
    ok(!wno.proposal, 'ورقم ما له وجود ما يُقترح');


    /* ── تذكرة الدعم بالسياق (§٩-أ-٥) ── */
    {
      const n1 = SB_CALLS.length;
      const sup = await call('propose_support_ticket',
        '{"text":"تبويب خطتي ما يفتح من الجوال","category":"bug"}');
      ok(!!sup.proposal, 'اقتراح تذكرة رجع');
      const SP = sup.proposal || {};
      eq(SP.action, 'support', 'نوعه');
      eq(SP.category, 'bug', 'وتصنيفه كما حدّده');
      ok(/خطتي/.test(SP.text || ''), 'وبنص الشكوى');
      /* **السياق من الجلسة لا من النموذج** */
      const cx = SP.context || {};
      eq(cx.major, 'COSC', '**التخصص من حسابه لا من كلام النموذج**');
      eq(cx.planVer, 'new', 'ونسخة خطته');
      eq(cx.pro, true, 'وحالة اشتراكه');
      eq(cx.term, '202710', 'وترمه');
      eq(cx.env, 'prod', 'والبيئة — dev وprod يتشاركان القاعدة');
      ok(/تخصصك/.test(SP.note || ''),
         'ويقول للطالب وش يروح معها قبل ما يضغط');
      /* والزر باسمه في مكانه: الموقع «تأكيد» · البوت «📩 أرسلها لفريق جدولك» */
      ok(/«تأكيد»/.test(sup.note || ''), 'من الموقع: يضغط «تأكيد»');
      const supTg = await aiRunTool('propose_support_ticket', { text: 'تبويب خطتي ما يفتح من الجوال' },
        Object.assign({}, PRO, { tg: true }));
      ok(/أرسلها لفريق جدولك/.test(supTg.note || '') && !/«تأكيد»/.test(supTg.note || ''),
         '**من البوت: الزر باسمه «📩 أرسلها لفريق جدولك»** — ' + (supTg.note || ''));
      /* **ولا كتابة**: الصفحة ترسلها بعد التأكيد */
      ok(SB_CALLS.slice(n1).every(c => c.method === 'GET'),
         '**ولا كتابة — اقتراح فقط**');
      /* تصنيف غير معروف يصير other لا يمرّ كما هو */
      const bad = await call('propose_support_ticket',
        '{"text":"نص كافٍ هنا","category":"other"}');
      eq((bad.proposal || {}).category, 'other', 'والتصنيف المعروف يمر');
      /* نص قصير يُرفض */
      const shrt = await call('propose_support_ticket', '{"text":"اي"}');
      ok(!shrt.proposal && !!shrt.error, 'ونص قصير يُرفض بلا اقتراح');
      /* **متاحة للمجاني**: الدعم ما ينحجب خلف اشتراك */
      const fr = await callFree('propose_support_ticket', '{"text":"عندي مشكلة في الدخول"}');
      ok(!!fr.proposal, '**والمجاني يقدر يوصل الدعم** — ما ينحجب');
      eq(((fr.proposal || {}).context || {}).pro, false, 'وسياقه يقول إنه مجاني');
      eq(((fr.proposal || {}).context || {}).major, 'COSC', 'وتخصصه كذلك');
      /* ولا هوية من الوسائط */
      const idArg = await call('propose_support_ticket',
        '{"text":"نص كافٍ هنا","user_id":"u-other"}');
      ok(/معرّف مستخدم/.test(idArg.error || ''), 'وما تقبل هوية من الوسائط');
      /* ولا تسريب لبيانات طالب ثانٍ */
      ok(JSON.stringify(sup).indexOf('u-other') < 0, 'ولا أثر لطالب ثانٍ');
    }

    /* **ولا كتابة**، و**ولا سحبة والكاش دافئ** */
    ok(SB_CALLS.slice(n0).every(c => c.method === 'GET'),
       '**ولا كتابة واحدة — اقتراح فقط**');
    eq(PULLED, [], '**ولا سحبة والكاش دافئ** — التسخين للبارد وحده');
    ctxObj.coursesCache.clear();
  }


  /* ══════ بلا تخصص: ما نجاوب من خطة افتراضية ══════
     على الإنتاج: طالبة ما اختارت تخصصها، والمساعد أعطاها «مواد ترمك
     الجاي» — وهي مواد الميكانيكال الترم الأول، خطة طالب ثانٍ.
     السبب: `major` الافتراضي MEEN موجود عشان الحسابات ما تنهار،
     لكن **الرد به اختراع** (§٩-أ: لا يخترع). */
  {
    const NM = await aiStudentCtx('u-nomajor');
    eq(NM.majorSet, false, 'السياق يعرف إنه ما اختار تخصصه');
    const callNM = fakeModel(NM);
    for (const t of ['plan_overview', 'next_term_suggestion', 'graduation_forecast',
                     'retake_list', 'course_info', 'find_course', 'gpa',
                     'what_unlocks', 'course_offering', 'build_schedule']) {
      const r = await callNM(t, '{}');
      ok(/اختر تخصصك|ما اخترت تخصصك/.test(r.error || ''),
         `**${t}: ترفض بلا تخصص وتقول له يختاره** — ${JSON.stringify(r).slice(0, 60)}`);
      ok(r.needMajor === true, `${t}: بعلامة صريحة للنموذج`);
    }
    /* وما يخصّ التخصص يشتغل عادي — ما نقفل عليه كل شي */
    for (const t of ['guide', 'academic_calendar', 'registration_calendar']) {
      const r = await callNM(t, '{}');
      ok(!r.needMajor, `${t}: تشتغل بلا تخصص — عامة`);
    }
    /* ومن اختار تخصصه ما يتأثر */
    const okMajor = await call('plan_overview', '{}');
    ok(!okMajor.needMajor && okMajor.major === 'COSC',
       '**ومن اختار تخصصه يُجاب عادي**');
    /* والتعليمات تقول للنموذج وش يسوي */
    ok(/ما اختار تخصصه/.test(src), 'والتعليمات تشرح الحالة للنموذج');
  }

  /* ══════ حرّاس التسخين (قرار محمد) ══════
     التسخين بلا حرّاس = سؤال كل طالب ضغطة على موقع الجامعة.
     أربعة أخطار هنا، وكل واحد منها وحده يكفي ليحجبونا. */
  {
    const W = typeof ctxObj.aiWarmState === 'function'
      ? ctxObj.aiWarmState : () => ({});
    ok(typeof ctxObj.aiWarmState === 'function', 'حالة التسخين متاحة للوحة');

    /* ١) خمسون سؤالاً في نفس اللحظة = محاولة واحدة */
    ctxObj.coursesCache.clear();
    ctxObj.__resetWarm();
    PULLED = [];
    let slow = null;
    ctxObj.getCourses = () => { PULLED.push('getCourses');
      return new Promise(r => { slow = () => r({ courses: [] }) }) };
    const many = Array.from({ length: 12 }, () => callFree('sections', '{"code":"X 1"}'));
    await new Promise(r => setTimeout(r, 30));
    eq(PULLED.length, 2,
       '**اثنا عشر سؤالاً معاً = سحبة لكل جنس لا أكثر** — ' + PULLED.length);
    if (slow) slow();
    await Promise.all(many);

    /* ٢) فشل ⇒ صمت: ما نضرب موقعاً متعثّراً مع كل سؤال */
    ctxObj.coursesCache.clear();
    ctxObj.__resetWarm();
    PULLED = [];
    ctxObj.getCourses = () => { PULLED.push('getCourses');
      return Promise.reject(new Error('الجامعة ما ردّت')) };
    const f1 = await callFree('sections', '{"code":"X 1"}');
    ok(f1.available === false, 'الجامعة ما ردّت ⇒ نرد بالرسالة الهادئة');
    const after = PULLED.length;
    ok(after >= 1, 'وحاولنا فعلاً — ' + after);
    await callFree('sections', '{"code":"X 2"}');
    await callFree('sections', '{"code":"X 3"}');
    eq(PULLED.length, after,
       '**وبعد الفشل ما حاولنا ثانية** — فترة صمت لا محاولة كل سؤال');
    ok(W().coolMin > 0, 'واللوحة تشوف مدة الصمت — ' + W().coolMin);
    ok(W().fail > 0, 'وتعدّ الفشل');

    /* ٣) المفتاح مطفأ ⇒ ولا سحبة إطلاقاً */
    ctxObj.__resetWarm();
    ctxObj.__setWarm(false);
    PULLED = [];
    const off = await callFree('sections', '{"code":"X 1"}');
    ok(off.available === false, 'والمفتاح مطفأ: نرد بالرسالة الهادئة');
    eq(PULLED, [], '**ولا سحبة والمفتاح مطفأ** — مفتاح الأمان يشتغل');
    ok(W().on === false, 'واللوحة تشوفه مطفأ');
    ctxObj.__setWarm(true);

    /* ٤) نجح التسخين ⇒ الجواب يجي من المسخَّن لا من الهواء */
    ctxObj.coursesCache.clear();
    ctxObj.__resetWarm();
    PULLED = [];
    ctxObj.getCourses = (term, college, gender) => {
      PULLED.push('getCourses');
      const rows = [{ crn:'77001', courseCode:'CHEM 1421',
        courseTitle:'Chemistry for Engineers I', section: gender === 'F1' ? '201' : '101',
        courseDate:'MW', courseTiming:'0930 - 1045', instructor:'Ali',
        room:'G1', status:'OPEN' }];
      ctxObj.coursesCache.set(`${term}|${college}|${gender}`,
        { at: Date.now(), courses: rows });
      return Promise.resolve({ courses: rows });
    };
    const got = await callFree('sections', '{"code":"CHEM 1421"}');
    eq(got.found, 2, '**بعد التسخين الجواب يجي** — شعبة لكل جنس');
    eq(PULLED, ['getCourses', 'getCourses'], 'بسحبة لكل جنس');
    ok(W().ok > 0, 'واللوحة تعدّ النجاح');
    /* والسؤال الثاني يقرأ من الكاش بلا سحبة */
    PULLED = [];
    const again = await callFree('sections', '{"code":"CHEM 1421"}');
    eq(again.found, 2, 'والسؤال الثاني يجاوب');
    eq(PULLED, [], '**بلا سحبة — صار الكاش دافئاً**');

    /* رجّعنا المحاكي الأصلي */
    ctxObj.getCourses = () => { PULLED.push('getCourses'); return Promise.resolve({ courses: [] }) };
    ctxObj.coursesCache.clear();
    ctxObj.__resetWarm();
  }

  /* ══════ جسر العربي: الطالب ما يكتب كأسماء الجامعة ══════ */
  {
    /* ── المواد بلغة الطالب ── */
    const one = async q => {
      const r = await call('find_course', JSON.stringify({ query: q }));
      return (r.matches && r.matches[0]) ? r.matches[0].code : ('— ' + (r.error || ''));
    };
    eq(await one('تفاضل ١'), 'MATH 1422', '«تفاضل ١» ⇒ Calculus I');
    eq(await one('تفاضل ٢'), 'MATH 1423', '«تفاضل ٢» ⇒ Calculus II — لا III');
    eq(await one('تفاضل 3'), 'MATH 1324', 'والرقم اللاتيني مثل الهندي');
    eq(await one('فيزياء ٢'), 'PHYS 1422', '«فيزياء ٢» ⇒ Physics II');
    /* كيمياء وثيرمو في خطة الميكانيكال لا الحاسب — كل طالب وخطته */
    const MEEN = await aiStudentCtx('u-meen');
    const oneM = async q => {
      const r = await aiRunTool('find_course', { query: q }, MEEN);
      return (r.matches && r.matches[0]) ? r.matches[0].code : ('— ' + (r.error || ''));
    };
    eq(await oneM('كيمياء'), 'CHEM 1421', '«كيمياء» ⇒ Chemistry');
    eq(await oneM('thermo'), 'GEEN 2313', 'والإنجليزي المختصر كذلك');
    eq(await oneM('دوائر'), 'GEEN 3314', 'و«دوائر» ⇒ Electric Circuits');
    eq(await oneM('موائع'), 'GEEN 3311', 'و«موائع» ⇒ Fluid Mechanics');
    eq(await oneM('مشروع التخرج'), 'MEEN 4396', 'و«مشروع التخرج» ⇒ Senior Design');
    /* **قاعدة تغيّرت عمداً (مراجعة المساعد ١٩ نوفمبر ٢٠٢٦ — مادة برّا خطته):** كانت «ما لقيتها» لمادة مو في خطته،
       فطالب حاسب يسأل عن الكيمياء يوقف والمادة عندنا. صارت من خطط التخصصات الثانية **موسومة إنها برّا خطته** —
       والقصد الأصلي باقٍ: ما تنعرض كأنها من خطته (test-ai-outside) */
    const chem = await call('find_course', JSON.stringify({ query: 'كيمياء' }));
    ok(chem.inYourPlan === false && (chem.matches || []).some(x => x.code === 'CHEM 1421') &&
       (chem.matches || []).every(x => !!x.fromPlan) && chem.confident === false,
       'كيمياء لطالب حاسب: مواد الكيمياء من خطط ثانية **موسومة «مو في خطته»** وبلا ثقة (يسأله أيها) — خطة الحاسب ما فيها كيمياء');
    eq(await one('MATH 1422'), 'MATH 1422', 'والكود نفسه يبقى أدق مطابقة');
    /* الهمزة: arNorm يحذفها، فمفاتيح الخريطة تُطبَّع برمجياً لا بيدي */
    ok((await one('مبادئ')).startsWith('—') === false, '«مبادئ» بهمزة تُطابق');
    const no = await call('find_course', '{"query":"مادة ما لها وجود"}');
    eq(no.found, 0, 'وما نخترع: نص غير معروف يرجع صفر');
    ok(/ما لقيت|كود/.test(no.error || ''), 'ومعه رسالة «ما أعرف»');
    const many = await call('find_course', '{"query":"تفاضل"}');
    ok(many.found >= 2, 'و«تفاضل» وحدها ترجع أكثر من مرشّح');
    eq(many.confident, false, 'وتقول إنها مو واثقة فيسأل الطالب');

    /* ── الدكاترة بلغة الطالب ── */
    const who = async q => {
      const r = await call('instructor_reviews', JSON.stringify({ instructor: q }));
      return r.matchedName || (r.instructors && r.instructors[0] && r.instructors[0].name)
             || ('— ' + (r.error || ''));
    };
    eq(await who('ابو محمد معين الدين'), 'Abumuhammad Moinuddeen',
       '**«ابو محمد معين الدين» ⇒ Abumuhammad Moinuddeen** — الحالة اللي فشلت');
    eq(await who('معين الدين'), 'Abumuhammad Moinuddeen',
       'وجزء الاسم يكفي — الاسم كلمتان عربياً وكلمة لاتينياً');
    eq(await who('احمد سالم'), 'Ahmad Salem', 'و«احمد سالم» ⇒ Ahmad Salem');
    eq(await who('سارة ناصر'), 'Sara Nasser', 'و«سارة ناصر» ⇒ Sara Nasser');
    eq(await who('Moinuddeen'), 'Abumuhammad Moinuddeen',
       'واللاتيني يشتغل كما كان — ما كسرنا القديم');
    const bad = await call('instructor_reviews', '{"instructor":"فلان الفلاني"}');
    eq(bad.found, 0, 'واسم ما له وجود يرجع صفر لا أقرب شبيه عشوائي');

  }

  /* ── جمع الساعات: المعمل ما يُحسب مرتين ── */
  {
    const LAB = await aiStudentCtx('u-lab');
    const r = await aiRunTool('my_schedule', {}, LAB);
    eq(r.count, 2, 'صفّان في جدوله: محاضرة ومعمل');
    eq(r.distinctCourses, 1, 'لكنها مادة واحدة');
    const h = PLANS_DATA.creditsOf(LAB.plan, 'MATH 1422');
    eq(r.totalCredits, h,
       'وساعاتها تُحسب **مرة واحدة** — المعمل صف ثانٍ بنفس الكود لا مادة ثانية');
    ok(r.totalCredits !== h * 2, 'وما تنضاعف — هذا اللي كان يطلع ٢٥ لطالب عنده ٢٠');
    /* وبعدها my_day ما يخلط: كل صف بيومه */
    const mw = await aiRunTool('my_day', { day: 'M' }, LAB);
    eq(mw.count, 1, 'الاثنين: المحاضرة وحدها');
    const th = await aiRunTool('my_day', { day: 'R' }, LAB);
    eq(th.count, 1, 'والخميس: المعمل وحده');
    eq(th.lectures[0].startsAt, '13:00', 'بوقته الصحيح من صيغة الجامعة');
  }

  {
    const r = await call('next_term_suggestion', '{}');
    ok(Array.isArray(r.critical), 'المقترح يرجع أساسية');
    ok(r.hours <= 20, 'بسقف ٢٠ ساعة — ' + r.hours);
    /* **قاعدة تغيّرت عمداً:** المقترح ما يقترح مادة الطالب مسجّلها الحين.
       المسجّل مو «منجزاً» في الخطة (الدرجة ما طلعت)، فكان يرجع كأنه ناقص
       ونقترح على الطالب مواد هو قاعد ياخذها. MATH 1422 إعادة **وفي
       جدول u-pro**، فمكانها alreadyTaking لا critical. */
    ok(!r.critical.some(c => c.code === 'MATH 1422'),
       'المادة اللي في جدوله الحين ما تُقترح له — ولو كانت إعادة');
    ok((r.alreadyTaking || []).includes('MATH 1422'),
       'وتُسمّى له صريحاً في alreadyTaking');
    ok(r.critical.every(c => !['ALIS 1212', 'MATH 1422', 'COMM 1311']
       .includes(c.code)), 'ولا واحدة من مواد جدوله في المقترح');
    ok(r.hours === r.critical.concat(r.optional)
       .reduce((n, c) => n + (Number(c.credits) || 0), 0),
       'والساعات محسوبة من المقترح بعد الاستبعاد لا قبله');
    /* **قاعدة تغيّرت عمداً:** planHours كانت ساعات المقترح **قبل** شيل مواد جدوله.
       صار المقترح يحسبها ناجحة (أول ترم في محاكاة التوقّع) فما فيه «قبل» — والأهم: */
    ok(r.critical.concat(r.optional).some(c => c.code === 'MATH 1423'),
       '**اللي تفتحه مواد جدوله يُقترح**: MATH 1423 بعد MATH 1422 اللي يعيدها الحين — كان ناقصاً');
    ok(r.critical.concat(r.optional).some(c => c.code === 'COMM 1312'),
       'و COMM 1312 بعد COMM 1311 اللي يدرسها');
    ok(/ينجح في مواد جدوله/.test(r.basis || ''), 'ويقول على أي افتراض بنى المقترح');
    /* والاتجاه الثاني: نفس المنجزات بلا جدول ⇒ الإعادة تظهر */
    const NO = await aiStudentCtx('u-nosched');
    const r2 = await aiRunTool('next_term_suggestion', {}, NO);
    ok(r2.critical.some(c => c.retake), 'وبلا جدول ترجع الإعادة للمقترح');
    ok(r2.critical.some(c => c.code === 'MATH 1422'), 'وهي MATH 1422 بعينها');
    ok((r2.alreadyTaking || []).length === 0, 'وما فيه مسجّل يُستبعد');

    /* مادة في جدوله مو في خطته: ما نحسبها ولا نسكت عنها — المرشد البشري يمسكها
       (اختياري؟ نسخة خطة غلط؟). CHEM 1421 مو في خطة علوم الحاسب */
    const SC = await aiStudentCtx('u-sched');
    const ns = await aiRunTool('next_term_suggestion', {}, SC);
    eq(ns.notInPlan, ['CHEM 1421'], 'مادة جدوله اللي مو في خطته تُسمّى');
    ok(!(ns.alreadyTaking || []).includes('CHEM 1421') && /اختياري/.test(ns.notInPlanNote || ''),
       'وما تنحسب، والملاحظة تقول وش يسأله');
    const f0 = await aiRunTool('graduation_forecast', {}, SC);
    const f1 = await aiRunTool('graduation_forecast', { electivesNow: ['chem 1421', 'COSC 9999'] }, SC);
    eq((f1.electivesNow || []).map(e => e.code), ['CHEM 1421'],
       'قال إنها اختياري ⇒ تملأ خانة — ومادة مو في جدوله ما تُصدَّق');
    eq((f1.electiveSlots || []).length, (f0.electiveSlots || []).length - 1, 'وخانات الاختياري الباقية تنقص وحدة');
    eq(f1.hoursThisTerm, f0.hoursThisTerm + 3, 'وساعاتها تنحسب لهالترم');
  }
  {
    const r = await call('plan_overview', '{}');
    ok(r.totalCredits > 0 && r.doneCredits >= 0, 'الساعات معقولة');
    eq(r.remainingCredits, r.totalCredits - r.doneCredits, 'المتبقي = الكل ناقص المنجز');
    ok(['Freshman', 'Sophomore', 'Junior', 'Senior'].includes(r.level), 'المستوى معروف');
    ok(typeof r.prepInferred === 'boolean', 'حالة التحضيري معلنة كاستنتاج');
  }
  {
    const r = await call('academic_calendar', '{"term":"202710"}');
    ok(Array.isArray(r.events) && r.events.length > 0, 'التقويم يرجع أحداثاً');
    ok(r.events.every(e => e.start && e.kind), 'لكل حدث تاريخ ونوع');
    const bad = await call('academic_calendar', '{"term":"209910"}');
    ok(!!bad.error, 'ترم غير موجود: «ما لقيتها» لا اختراع');
  }
  {
    /* **قاعدة تغيّرت عمداً — لقاها محمد (١٩ نوفمبر ٢٠٢٦):** كانت الأداة ترجّع REG_CAL كما هو (`rows`: أيام
       مستويات الخريف) لأي سؤال، فـ«متى يبدأ التسجيل؟» في نوفمبر طلع «ما عندي تواريخ الربيع». صارت المواعيد من
       ACAD_CAL لترم التسجيل الجاي، وأيام المستويات (`levels`) لو هي لنفس الترم وحده (test-ai-dates). هنا ترم
       التسجيل الجاي الخريف (NEXT_REG) — فنفس الفحص: مستويات بتاريخ واسم.
       **وترم التسجيل الجاي هنا ترم REG_CAL نفسه** (كان الخريف ثابتاً): REG_CAL صار للتسجيل المبكر للربيع (إيميل
       ٣٠ نوفمبر ٢٠٢٦ — test-early-reg)، والفحص نفسه: مستويات بتاريخ واسم لترمها */
    const prevNR = NEXT_REG; NEXT_REG = PLANS_DATA.REG_CAL.term;
    const r = await call('registration_calendar', '{}');
    NEXT_REG = prevNR;
    ok(Array.isArray(r.levels) && r.levels.length > 0, 'تقويم التسجيل يرجع مستويات');
    ok(Array.isArray(r.levels) && r.levels.every(x => x.date && x.ar), 'لكل مستوى تاريخ واسم');
  }
  {
    const r = await callFree('guide', '{"lang":"ar"}');
    ok(!!r.title && Array.isArray(r.sections) && r.sections.length > 0, 'الدليل يرجع أقسامه');
    const en = await callFree('guide', '{"lang":"en"}');
    ok(en.title !== r.title, 'والإنجليزي مختلف عن العربي');
  }
  {
    /* مواد تنتهي من الخطة القديمة — إعلان التسجيل (٩ نوفمبر ٢٠٢٦): ALIS 1211/1212 آخر طرح ربيع
       2026/2027، و2211/2212 خريف 2027/2028. كان المساعد يقول «ما فيه تحذير طرح» لطالب حاسب — وهي آخر فرصة */
    const prevNext = NEXT_REG;
    DB.profiles['u-alis'] = { id: 'u-alis', major: 'COSC', plan_ver: 'new', is_pro: true };
    DB.completed['u-alis'] = [{ course_code: 'ALIS 1211', grade: 'A' }];
    NEXT_REG = '202720';
    const AL = await aiStudentCtx('u-alis');
    const runA = (n, j) => fakeModel(AL)(n, j || '{}');
    let co = await runA('course_offering', '{"code":"ALIS 1212"}');
    eq([co.status, co.lastOfferedTerm, co.lastOfferedTermName, co.returnsTerm],
       ['final_offering', '202720', 'ربيع 2026/2027', null],
       '**ALIS 1212 في الربيع: آخر طرح لها** — كان «ما فيه تحذير طرح»');
    ok(/راجع مرشده/.test(co.note || '') && /لا تخترع بديلاً/.test(co.note || ''), 'ومعها «راجع مرشده» ولا بديل مخترع');
    co = await runA('course_offering', '{"code":"ALIS 2211"}');
    eq([co.status, co.lastOfferedTermName], ['offered_until', 'خريف 2027/2028'], 'ALIS 2211: تُطرح لين خريف 2027/2028');
    const sugA = await runA('next_term_suggestion');
    ok(sugA.critical.some(c => c.code === 'ALIS 1212' && c.lastChance), 'مقترح الربيع: ALIS 1212 أساسية «آخر فرصة»');
    const gfA = await runA('graduation_forecast');
    eq(gfA.phasedOut, [{ code: 'ALIS 2212', name: 'The Biography of Prophet Mohammad',
      lastOfferedTerm: '202810', lastOfferedTermName: 'خريف 2027/2028' }],
       '**التوقّع: ALIS 2212 ما يلحق عليها (متطلبها ALIS 2211 بنفس الترم الأخير) — phasedOut باسمها وآخر طرح**');
    ok(!!gfA.phasedOutNote && (gfA.blocked || []).length === 0, 'وملاحظتها — لا «وقف الحساب»');
    NEXT_REG = '202810';                /* السياق يقرأ الترم وقت بنائه — نبنيه من جديد */
    co = await fakeModel(await aiStudentCtx('u-alis'))('course_offering', '{"code":"ALIS 1212"}');
    eq([co.status, co.lastOfferedTermName], ['phased_out', 'ربيع 2026/2027'], 'خريف 2027/2028: ALIS 1212 انتهى طرحها');
    NEXT_REG = prevNext;
  }
  {
    /* الطرح: الميكانيكال له جدول، وغيره لا */
    const OTHER = await aiStudentCtx('u-other');
    const co = await fakeModel(OTHER)('course_offering', '{"code":"MEEN 2311"}');
    ok(co.known === true, 'مادة ميكانيكال معروفة لطالب ميكانيكال');
    const mine = await call('course_offering', '{"code":"ALIS 1211"}');
    /* **قاعدة تغيّرت عمداً (مراجعة المساعد ١٩ نوفمبر ٢٠٢٦):** بلا جدول طرح لتخصصه كان «ok · ما فيه تحذير» فيفهمها
       النموذج «تُطرح». صار من جدول الجامعة للترم: offered · no_sections · أو unknown لو الجدول مو عندنا */
    ok(mine.known === true && ['offered', 'no_sections', 'unknown'].includes(mine.status),
       'تخصص بلا جدول طرح: من جدول الجامعة لا «ما فيه تحذير» — ' + mine.status);
  }

  /* ══════ «الترم الجاي» خارج التسجيل = ترم التسجيل الجاي (لقاها محمد) ══════
     طالب سأل عن ثيرمو الترم الجاي فجاوبه المساعد «مطروحة الترم الجاي 202710» —
     وهذا الخريف الشغّال. سياق الخطة كان regTerm()، وخارج النوافذ = ترم الدراسة.
     MEEN 3311 تُطرح الخريف وما تُطرح الربيع: القديم قال «آخر فرصة» عن الخريف،
     والطالب يسأل عن الربيع وهي ما تنطرح فيه أصلاً. */
  {
    NEXT_REG = '202720';                 /* أكتوبر: الخريف شغّال، والتسجيل الجاي ربيع */
    const OTHER = await aiStudentCtx('u-other'), ME = await aiStudentCtx('u-pro');
    const co = await fakeModel(OTHER)('course_offering', '{"code":"MEEN 3311"}');
    eq([co.term, co.status], ['202720', 'not_offered_now'],
       '**الطرح للترم الجاي فعلاً: MEEN 3311 ما تنطرح الربيع** — لا «آخر فرصة» عن الخريف الشغّال');
    eq([co.termName, co.returnsTerm, co.returnsTermName], ['ربيع 2026/2027', '202810', 'خريف 2027/2028'],
       'وبالاسم لا الرمز: ترجع خريف 2027/2028');
    const sug = await fakeModel(ME)('next_term_suggestion', '{}');
    eq([sug.term, sug.termName], ['202720', 'ربيع 2026/2027'],
       '**المقترح يقول لأي ترم** — الربيع الجاي لا الخريف الشغّال');
    const g = await fakeModel(ME)('graduation_forecast', '{}');
    eq(g.plan && g.plan[0] && g.plan[0].term, '202720',
       '**توقّع التخرج يبدأ من الترم الجاي** — كان يبدأ من الخريف الشغّال فيطلع أبكر بترم');
    ok(g.graduatesIn && /^(خريف|ربيع|صيف) \d{4}\/\d{4}$/.test(g.graduatesIn.name || ''),
       'وترم التخرج باسمه — ' + (g.graduatesIn && g.graduatesIn.name));
    NEXT_REG = '202710';
  }

  /* ── ولا أداة تكتب في القاعدة ── */
  ok(SB_CALLS.every(c => c.method === 'GET'),
     'بعد كل الاستدعاءات: ولا كتابة — ' + [...new Set(SB_CALLS.map(c => c.method))].join(','));

  /* ── ولا أداة تسحب من الجامعة ── */
  ok(!/masterschedule|getData/.test(REGION), 'ولا أداة تسحب من موقع الجامعة');

  /* ── ٤) التحضيري: المحفوظة تغلب الاستنتاج ── */
  {
    const ON = await aiStudentCtx('u-prep-on');
    const OFF = await aiStudentCtx('u-prep-off');
    const NUL = await aiStudentCtx('u-prep-null');

    /* الثلاثة عندهم PRPC 0002 منجزة، فالاستنتاج وحده يقول «نعم» لهم كلهم */
    ok(ON.prep === true, 'محفوظة true ⇒ التحضيري شغّال');
    ok(ON.prepInferred === false, 'وprepInferred خاطئة — القيمة محفوظة لا مستنتَجة');

    ok(OFF.prep === false, 'محفوظة false ⇒ مطفأ، رغم إن عنده مادة تحضيري منجزة');
    ok(OFF.prepInferred === false, 'وprepInferred خاطئة كذلك');

    ok(NUL.prep === true, 'بلا قيمة ⇒ نستنتج من المواد المنجزة');
    ok(NUL.prepInferred === true, 'وprepInferred صادقة هنا وحدها');

    /* الأثر الحقيقي: التحضيري يغيّر عدد فصول الخطة */
    ok(ON.plan.sems.length > OFF.plan.sems.length,
       `التحضيري يزيد الفصول — شغّال ${ON.plan.sems.length} · مطفأ ${OFF.plan.sems.length}`);
    ok(NUL.plan.sems.length === ON.plan.sems.length,
       'والمستنتَج «نعم» يعطي نفس فصول المحفوظة «نعم»');

    /* وتظهر في الأداة */
    const povOn = await fakeModel(ON)('plan_overview', '{}');
    eq([povOn.prep, povOn.prepInferred], [true, false], 'plan_overview للمحفوظة');
    const povNul = await fakeModel(NUL)('plan_overview', '{}');
    eq([povNul.prep, povNul.prepInferred], [true, true], 'plan_overview للمستنتَجة');

    /* طالب بلا مواد تحضيري وبلا قيمة ⇒ مستنتَج «لا» */
    DB.profiles['u-fresh'] = { id: 'u-fresh', major: 'COSC', plan_ver: 'new', is_pro: true };
    DB.completed['u-fresh'] = [{ course_code: 'ALIS 1211', grade: 'A' }];
    const FRESH = await aiStudentCtx('u-fresh');
    ok(FRESH.prep === false && FRESH.prepInferred === true,
       'طالب بلا مواد تحضيري وبلا قيمة: مستنتَج «لا»');

    /* من وين بدأ التحضيري (تذكرة #81): المساعد يبني نفس خطة الصفحة من الحساب (prep_from).
       بدأ من المتقدم ⇒ مستواه وحده، ورياضيات تخصصه الثانية أول مادة في أول ترم بتخصصه.
       كان يعرض المسار المثالي كله، فمقترحه «مستوى تنزّله الإدارة» (التأسيسي) لطالب في المتقدم */
    DB.profiles['u-prep-adv'] = { id: 'u-prep-adv', major: 'CHEN', plan_ver: 'new', is_pro: true,
                                  prep: true, prep_from: 'PP4' };
    DB.completed['u-prep-adv'] = [];
    const ADV = await aiStudentCtx('u-prep-adv');
    eq(ADV.plan.sems.slice(0, 2).map(s => s.id), ['PP4', 'F1'],
       '**بدأ من المتقدم: خطته من المتقدم ثم أول ترم بتخصصه**');
    eq((ADV.plan.sems[1].courses[0] || {}).c, PLANS_DATA.PREP_MATH.CHEN,
       'وأول مادة في أول ترم بتخصصه رياضيات التحضيري الثانية (Pre-Calculus)');
    const povAdv = await fakeModel(ADV)('plan_overview', '{}');
    eq(povAdv.prepFrom, 'PP4', 'plan_overview تقول من وين بدأ');
    const nxAdv = await fakeModel(ADV)('next_term_suggestion', '{}');
    const nxCodes = (nxAdv.critical || []).concat(nxAdv.optional || []).map(c => c.code);
    ok(nxCodes.includes('PRPM 0011') && nxCodes.includes('PRPL 0012'),
       'مقترحه مواد المتقدم: Introductory Algebra وStudy Skills II — ' + nxCodes.join(','));
    ok(!nxCodes.includes(PLANS_DATA.PREP_MATH.CHEN),
       'وPre-Calculus ما تنزل قبل Introductory Algebra — ' + nxCodes.join(','));
    /* وبلا قيمة (NULL أو قبل الـSQL) = التأسيسي كما كان */
    eq(ON.plan.sems.slice(0, 4).map(s => s.id), ['PP1', 'PP2', 'PP3', 'PP4'],
       'بلا prep_from: المسار المثالي كما كان');
  }

  /* ── ٥) أدوات بيانات الطالب ── */
  /* لو الأدوات مو موجودة بعد (كود قديم) نبلّغ فشلاً مرتّباً بدل انهيار */
  if (!AI_TOOLS.my_schedule) {
    for (const t of ['my_schedule', 'my_day', 'my_absences', 'my_appointments'])
      ok(false, `${t} موجودة في السجل`);
  } else {
    /* الجدول */
    const sc = await call('my_schedule', '{}');
    eq(sc.count, 3, 'الجدول الأول فيه ٣ مواد');
    ok(sc.courses.every(c => c.code && c.time), 'لكل مادة كود ووقت');
    ok(JSON.stringify(sc).indexOf('سرّ الطالب الثاني') < 0,
       'ولا أثر لجدول الطالب الثاني');
    ok(JSON.stringify(sc).indexOf('90001') < 0, 'ولا CRN من الثاني');

    const sc2 = await call('my_schedule', '{"slot":2}');
    eq(sc2.count, 1, 'الجدول الثاني فيه مادة وحدة');
    eq(sc2.courses[0].code, 'PHYS 1421', 'وهي مادة الجدول الثاني');

    /* **الجدول النشط من الحساب**: كان في متصفح الطالب وحده فنفترض الأول،
       و«وش عندي بكرة» من البوت يطلع من جدول ما يستعمله. */
    {
      const S2 = await aiStudentCtx('u-slot2'), O2 = await aiStudentCtx('u-only2');
      const a = await aiRunTool('my_schedule', {}, S2);
      eq((a.courses || []).map(c => c.code), ['PHYS 1421'],
         '**بلا رقم: الجدول النشط من حسابه (٢)** — لا الأول');
      eq(a.slot, 2, 'والأداة تقول أي جدول قرأت');
      const a1 = await aiRunTool('my_schedule', { slot: 1 }, S2);
      eq((a1.courses || []).map(c => c.code), ['MATH 1422'], 'ورقم صريح من الطالب يغلب المحفوظ');
      const d2 = await aiRunTool('my_day', { day: 'R' }, S2);
      eq((d2.lectures || []).map(x => x.code), ['PHYS 1421'],
         '**واليوم من نفس الجدول** — هذا اللي يجاوب /today في البوت');
      const b = await aiRunTool('my_schedule', {}, O2);
      eq(b.count, 1, '**ما ضبطه بعد: أول جدول فيه مواد** — كان الأول ولو فاضياً فيقول «جدولك فاضي»');
      eq(b.slot, 2, 'وهو الثاني');
    }

    /* اليوم والفراغات — الأحد فيه محاضرتان بينهما فراغ */
    const d = await call('my_day', '{"day":"U"}');
    eq(d.count, 2, 'الأحد فيه محاضرتان');
    eq(d.lectures.map(x => x.code), ['ALIS 1212', 'MATH 1422'], 'بالترتيب الزمني');
    eq(d.firstAt, '08:00', 'أول محاضرة ٨:٠٠');
    eq(d.lastEndsAt, '10:50', 'وآخرها تنتهي ١٠:٥٠');
    eq(d.gaps.length, 1, 'بينهما فراغ واحد');
    eq(d.gaps[0].minutes, 70, 'طوله ٧٠ دقيقة — من ٨:٥٠ إلى ١٠:٠٠');
    eq([d.gaps[0].from, d.gaps[0].to], ['08:50', '10:00'], 'بحدوده');
    eq(d.onCampusMinutes, 170, 'ومدة بقائه في الحرم ١٧٠ دقيقة');

    const d2 = await call('my_day', '{"day":"M"}');
    eq(d2.count, 1, 'الاثنين محاضرة وحدة');
    eq(d2.gaps.length, 0, 'بلا فراغات');

    const d3 = await call('my_day', '{"day":"S"}');
    eq(d3.count, 0, 'السبت فاضي');
    ok(/ما فيه محاضرات/.test(d3.note || ''), 'ويقولها صراحة');

    const dBad = await call('my_day', '{"day":"Z"}');
    ok(!!dBad.error, 'يوم غير معروف يُرفض');

    /* الغياب */
    const ab = await call('my_absences', '{}');
    eq(ab.count, 3, 'الغياب يغطي مواد الجدول الثلاث');
    const a1 = ab.courses.find(c => c.code === 'ALIS 1212');
    eq([a1.absences, a1.allowed, a1.remaining], [2, 4, 2], 'ALIS 1212: غابَ ٢ من ٤');
    ok(a1.atRisk === false, 'وما وصل الحرمان');
    const a3 = ab.courses.find(c => c.code === 'COMM 1311');
    eq(a3.absences, 0, 'COMM 1311: ولا غياب');
    ok(/إرشادي/.test(ab.note || ''), 'ومعها تنبيه إن الحساب إرشادي');
    ok(JSON.stringify(ab).indexOf('90001') < 0, 'ولا غياب من الطالب الثاني');

    const abOne = await call('my_absences', '{"code":"ALIS 1212"}');
    eq(abOne.count, 1, 'الفلترة بمادة تشتغل');
    const abGhost = await call('my_absences', '{"code":"ZZZZ 9999"}');
    ok(abGhost.known === false, 'مادة مو في جدوله: «ما لقيتها»');

    /* المواعيد */
    const ap = await call('my_appointments', '{"days":400}');
    ok(ap.count >= 2, 'المواعيد القادمة ترجع — ' + ap.count);
    ok(ap.appointments.every(x => x.date >= ap.from), 'كلها في المستقبل');
    ok(!ap.appointments.some(x => x.date === '2000-01-01'), 'والقديم ما يرجع');
    eq(ap.appointments[0].kind, 'assignment', 'أقربها أولاً');
    ok(ap.appointments.every(x => x.code), 'ولكل موعد كود مادته من جدوله');
    ok(JSON.stringify(ap).indexOf('سرّ الطالب الثاني') < 0,
       'ولا موعد من الطالب الثاني');

    const apOne = await call('my_appointments', '{"days":400,"code":"MATH 1422"}');
    ok(apOne.appointments.every(x => x.code === 'MATH 1422'), 'الفلترة بمادة تشتغل');

    /* الحصة: كلها للمشتركين */
    for (const t of ['my_schedule', 'my_day', 'my_absences', 'my_appointments']) {
      const args = t === 'my_day' ? '{"day":"U"}' : '{}';
      const r = await callFree(t, args);
      ok(!!r.error && r.tier === 'pro', `${t} ممنوعة على المجاني`);
    }

    /* الطالب الثاني يشوف صفوفه هو */
    const OTHER = await aiStudentCtx('u-other');
    const osc = await fakeModel(OTHER)('my_schedule', '{}');
    eq(osc.count, 1, 'الطالب الثاني يشوف جدوله هو');
    ok(JSON.stringify(osc).indexOf('ALIS 1212') < 0, 'وما يشوف جدول صاحبنا');
  }

  /* ── ٦) أدوات الكاش: بارد ⇒ نسخّن، دافئ ⇒ ما نلمس الجامعة ── */
  if (!AI_TOOLS.sections) {
    for (const t of ['sections', 'instructor_reviews', 'free_rooms', 'finals', 'schedule_changes'])
      ok(false, `${t} موجودة في السجل`);
  } else {
    /* **قاعدة تغيّرت بقرار محمد:** كانت «سؤال طالب ما يسحب أبداً»،
       فيجيه «البيانات مو جاهزة» ويوقف — طريق مسدود، وعلى dev دائم
       (ما فيه مراقبة فكاشه بارد أبداً). صرنا نسخّن **بنفس `getCourses`**
       اللي يستعملها بحث الطالب — لا مسار سحب ثانٍ. والحرّاس هي اللي
       تُختبر هنا: مرة واحدة · فشل يسكت · دافئ ما يسحب · ومفتاح يطفي. */
    PULLED = [];
    const cold = await callFree('sections', '{"code":"MATH 1422"}');
    ok(cold.available === false, 'الكاش بارد وما رجع شي ⇒ available:false');
    ok(/مو جاهزة/.test(cold.error || ''), 'وترجع رسالة واضحة');
    eq(PULLED, ['getCourses', 'getCourses'],
       '**لكنه حاول يسخّن** — سحبة لكل جنس، بـgetCourses نفسها');

    const coldRooms = await callFree('free_rooms', '{"day":"U","from":500,"to":600}');
    ok(coldRooms.available === false, 'القاعات ما بُنيت ⇒ غير متاحة');
    const coldFinals = await callFree('finals', '{"code":"MATH 1422"}');
    ok(coldFinals.available === false, 'والنهائيات كذلك');
    eq(PULLED, ['getCourses', 'getCourses', 'buildRoomIndex', 'getFinals'],
       '**وكل نوع حاول مرة واحدة لا أكثر**');

    /* ٦ب) نسخّن الكاش بأيدينا — كما تسخّنه الدورة */
    ctxObj.coursesCache.set('202710|ALL|M1', { at: Date.now(), courses: [
      { crn:'10002', courseCode:'MATH 1422', courseTitle:'Calculus I', section:'02',
        instructor:'Sara Nasser', courseDate:'UT', courseTiming:'10:00 - 10:50',
        room:'M-COBA - G040', status:'OPEN', seats:5 },
      { crn:'10009', courseCode:'MATH 1422', courseTitle:'Calculus I', section:'09',
        instructor:'Sara Nasser', courseDate:'MW', courseTiming:'08:00 - 08:50',
        room:'M-COBA - G041', status:'CLOSE', seats:0 },
      { crn:'10001', courseCode:'ALIS 1212', courseTitle:'Islamic Culture II', section:'01',
        instructor:'Ahmad Salem', courseDate:'UT', courseTiming:'08:00 - 08:50',
        room:'M-COBA - G034', status:'OPEN', seats:12 },
    ] });

    PULLED = [];
    const sec = await callFree('sections', '{"code":"MATH 1422"}');
    eq(sec.found, 2, 'شعبتان لـMATH 1422');
    eq(sec.sections.map(x => x.crn).sort(), ['10002', '10009'], 'بالأرقام الصحيحة');
    /* **قاعدة تغيّرت بقرار محمد (٥ نوفمبر ٢٠٢٦: «ما يحتاج ذكر الكاش»)**: كانت «ومعها عمر الكاش»،
       فيختم النموذج كل رد بـ«البيانات من كاش عمره 104 دقائق» */
    ok(!('cacheAgeMin' in sec) && !('statusOld' in sec),
       '**وبلا عمر الكاش** — خارج التسجيل ولا كلمة عن عمر البيانات — ' + JSON.stringify(sec).slice(0, 80));
    eq(PULLED, [], 'ولا سحبة رغم إن الكاش دافئ');

    const open = await callFree('sections', '{"code":"MATH 1422","openOnly":true}');
    eq(open.found, 1, 'المفتوحة فقط: وحدة');
    eq(open.sections[0].crn, '10002', 'وهي المفتوحة');

    /* وبدل العمر قاعدة البحث نفسها (§٧ · X-Old): وقت التسجيل وفوق ربع ساعة ⇒ statusOld وحده */
    {
      const hit = ctxObj.coursesCache.get('202710|ALL|M1');
      const at0 = hit.at;
      const ask = async (ageMin, win) => { hit.at = Date.now() - ageMin * 60000; CUR_WIN = win;
        return callFree('sections', '{"code":"MATH 1422"}') };
      let r = await ask(20, { term: '202720' });
      ok(r.found === 2 && r.statusOld === true && !('cacheAgeMin' in r),
         '**وقت التسجيل وعمرها ٢٠ دقيقة: statusOld وحده — بلا رقم عمر** — ' + JSON.stringify(r).slice(0, 90));
      r = await ask(10, { term: '202720' });
      ok(r.found === 2 && !('statusOld' in r), 'وقت التسجيل وعمرها ١٠ دقائق: ولا كلمة');
      r = await ask(300, null);
      ok(r.found === 2 && !('statusOld' in r), 'خارج التسجيل وعمرها ٥ ساعات: ولا كلمة (الجدول ما يتغيّر)');
      hit.at = at0; CUR_WIN = null;
    }

    /* «المواد اللي باقية لي، مين أفضل الدكاترة اللي يدرّسونها؟» — لقاها محمد: الجواب
       كان «ما قدرت أطلع لك جواب». يحتاج شعب كل مادة ثم تقييم كل دكتور (٢٠ نداء وأكثر)
       فتخلص نداءات السؤال قبل الجواب — صار نداءً واحداً لكل المواد */
    {
      const n0 = SB_CALLS.length;
      PULLED = [];
      const ci = await callFree('course_instructors',
        JSON.stringify({ codes: ['math 1422', 'ALIS 1212', 'COMM 1311', 'MEEN 9999'] }));
      const by = k => ((ci.courses || []).find(x => x.code === k)) || {};
      eq((by('ALIS 1212').teaching || []).map(x => x.name), ['Ahmad Salem'],
         '**نداء واحد لكل المواد**: مين يدرّس ALIS 1212 في جدول الترم — ' + JSON.stringify(ci).slice(0, 90));
      eq(((by('ALIS 1212').teaching || [])[0] || {}).inCourse, { reviews: 2, average: 4 },
         'وتقييم الطلاب له فيها: ٥ و٣ — والمخفي ما ينحسب');
      eq((by('MATH 1422').teaching || []).map(x => x.name), ['Sara Nasser'],
         'و MATH 1422 بكودها ولو كتبه الطالب بحروف صغيرة');
      eq((by('COMM 1311').teaching || []).length, 0, 'COMM 1311 ما لها شعب في جدول الترم');
      eq((by('COMM 1311').taughtBefore || []).map(x => x.name), ['Abumuhammad Moinuddeen'],
         'لكن قيّم الطلاب دكتورها فيها من قبل');
      eq([(by('MEEN 9999').teaching || []).length, (by('MEEN 9999').taughtBefore || []).length], [0, 0],
         'ومادة بلا شي ترجع فاضية — ما نخترع');
      eq(ci.termName, 'خريف 2026/2027', 'والترم باسمه');
      ok(/عدد التقييمات/.test(ci.note || ''), 'والملاحظة: ترتيب الطلاب بعدد تقييماتهم لا رأينا');
      ok(!/u-pro|u-other|u-free|user_id/.test(JSON.stringify(ci)), '**ولا هوية مقيّم في الناتج**');
      ok(SB_CALLS.slice(n0).every(c => c.method === 'GET'), 'قراءة فقط');
      ok(SB_CALLS.slice(n0).filter(c => c.table === 'instructor_reviews').length <= 2,
         'بنداءين للقاعدة على الأكثر — لا نداء لكل مادة');
      eq(PULLED, [], 'ولا سحبة من الجامعة والكاش دافئ');
      ok(ctxObj.AI_GUEST_TOOLS.has('course_instructors'), 'وللزائر مثل أخواتها (الشعب والدكاترة)');
      ok(!!(await callFree('course_instructors', '{"codes":[]}')).error, 'وبلا أكواد: خطأ واضح');
    }

    const byWho = await callFree('sections', '{"instructor":"Sara"}');
    eq(byWho.found, 2, 'البحث بالدكتور يرجع شعبه');
    /* والاسم عربياً كذلك — الكاش لاتيني والطالب يكتب «سارة» */
    const byAr = await callFree('sections', '{"instructor":"سارة"}');
    eq(byAr.found, 2, 'والبحث باسم الدكتور عربياً يرجع نفس شعبه');
    ok((byAr.sections || []).every(x => x.instructor === 'Sara Nasser'),
       'وشعبه هو لا غيره');
    const arNo = await callFree('sections', '{"instructor":"فلان الفلاني"}');
    eq(arNo.found, 0, 'واسم عربي ما له وجود يرجع صفر لا أقرب شبيه');

    const ghostSec = await callFree('sections', '{"code":"ZZZZ 9999"}');
    eq(ghostSec.found, 0, 'مادة مجهولة: صفر');
    ok(/ما لقيتها/.test(ghostSec.note || ''), 'وتقولها صراحة لا تخترع');
    ok(!!(await callFree('sections', '{}')).error, 'بلا كود ولا دكتور: يُرفض');

    /* ٦ج) كاش قديم جداً = غير متاح */
    ctxObj.coursesCache.set('202710|ALL|M1',
      { at: Date.now() - 20 * 60 * 60 * 1000, courses: [{ crn:'1', courseCode:'X 1111' }] });
    PULLED = [];
    const stale = await callFree('sections', '{"code":"X 1111"}');
    ok(stale.available === false, 'كاش عمره ٢٠ ساعة ⇒ غير متاح');
    /* قاعدة تغيّرت بقرار محمد: كانت «ويقول كم عمره» (staleMin) — العمر ما يطلع للنموذج */
    ok(!('staleMin' in stale) && /مو جاهزة/.test(stale.error || ''),
       '**وما يقول كم عمره** — «مو جاهزة، جرّب بعد شوي» وبس');
    eq(PULLED, ['getCourses', 'getCourses'],
       '**وحاول يجدّده** — كاش نصف يوم في موسم التسجيل يضلّل');

    /* ٦د) التقييمات — ملخّص مجهول الكاتب */
    const rv = await callFree('instructor_reviews', '{"instructor":"أحمد"}');
    eq(rv.found, 2, 'تقييمان ظاهران لـAhmad Salem (المخفي ما رجع)');
    const A = rv.instructors[0];
    eq(A.average, 4, 'المتوسط ٤ — (٥+٣)÷٢');
    eq(A.reviews, 2, 'وعددها ٢');
    ok(A.comments.length === 2, 'ومعها التعليقات');
    ok(!/تعليق مخفي/.test(JSON.stringify(rv)), 'التقييم المخفي ما يرجع إطلاقاً');
    ok(!/u-pro|u-other|u-free|user_id/.test(JSON.stringify(rv)),
       'ولا هوية كاتب — التقييم مجهول');
    ok(/رأيهم لا رأينا/.test(rv.note || ''), 'ومعها إنها ملخّص لا حكم جديد');
    ok(A.topTags.length > 0 && A.topTags[0].tag, 'والوسوم معدودة');
    const rvGhost = await callFree('instructor_reviews', '{"instructor":"لا أحد أبداً"}');
    eq(rvGhost.found, 0, 'دكتور بلا تقييمات: «ما لقيتها»');
    ok(!!(await callFree('instructor_reviews', '{"instructor":"ا"}')).error,
       'اسم قصير جداً يُرفض');

    /* ٦هـ) القاعات الفاضية — من فهرس مبني مسبقاً */
    ctxObj.ROOM_INDEX = { at: Date.now(), rooms: new Map([
      ['M-COBA - G034', { gender:'M', building:'COBA', zone:'M-COBA',
        slots:[{ day:'U', start:480, end:530 }] }],
      ['M-COBA - G099', { gender:'M', building:'COBA', zone:'M-COBA',
        slots:[{ day:'M', start:480, end:530 }] }],
    ]) };
    PULLED = [];
    /* نافذة ٩:٠٠–١٠:٠٠ الأحد: محاضرة G034 خلصت ٨:٥٠، فالقاعتان فاضيتان.
       gender لأن جدول u-free فاضي: بلاها ما نعرف جنسه فنسأله (تحت، ٦هـ-٢) */
    const fr = await callFree('free_rooms', '{"day":"U","from":540,"to":600,"gender":"M"}');
    eq(fr.total, 2, 'بعد ٨:٥٠ القاعتان فاضيتان');
    ok(fr.rooms.some(r => r.room === 'M-COBA - G034'),
       'وG034 منها — محاضرتها خلصت، والتقاطع بالدقيقة لا بالساعة');

    /* نافذة ٨:٢٠–٩:٠٠ تتداخل مع محاضرة G034 فتُستبعد */
    const fr2 = await callFree('free_rooms', '{"day":"U","from":500,"to":540,"gender":"M"}');
    ok(!fr2.rooms.some(r => r.room === 'M-COBA - G034'), 'وأثناء محاضرتها تُستبعد');
    ok(fr2.rooms.some(r => r.room === 'M-COBA - G099'), 'وG099 فاضية — محاضرتها الاثنين');
    eq(PULLED, [], 'ولا سحبة — ما نادينا buildRoomIndex');
    ok(!!(await callFree('free_rooms', '{"day":"Z","from":1,"to":2}')).error, 'يوم غلط يُرفض');
    ok(!!(await callFree('free_rooms', '{"day":"U","from":600,"to":500}')).error,
       'نافذة مقلوبة تُرفض');

    /* ٦هـ-٢) القاعات بجنس الطالب ومبناه — لقاها محمد في محادثات الإنتاج (٥ نوفمبر ٢٠٢٦):
       «وين قاعة فاضية الحين؟» ⇒ خمس قاعات عشوائية (F-CORE · GZONE · M-CCES لطالب واحد) و«البيانات
       من كاش عمره 104 دقائق». الحين: الجنس من جدوله · مبنى محاضرته أول · ما نعرف؟ نسأل */
    {
      ctxObj.ROOM_INDEX = { at: Date.now() - 104 * 60000, rooms: new Map([
        ['M-COBA - G034', { gender:'M', building:'COBA', zone:'M-COBA', slots:[{ day:'U', start:480, end:530 }] }],
        ['M-COBA - G099', { gender:'M', building:'COBA', zone:'M-COBA', slots:[{ day:'U', start:900, end:950 }] }],
        ['M-CORE - F160', { gender:'M', building:'CORE', zone:'M-CORE', slots:[{ day:'U', start:840, end:890 }] }],
        ['M-CORE - F155', { gender:'M', building:'CORE', zone:'M-CORE', slots:[{ day:'U', start:720, end:770 }] }],
        ['M-CCES - F055', { gender:'M', building:'CCES', zone:'M-CCES', slots:[{ day:'M', start:600, end:650 }] }],
        ['F-CORE - F061', { gender:'F', building:'CORE', zone:'F-CORE', slots:[{ day:'U', start:480, end:530 }] }],
        ['F-LRC - 101', { gender:'F', building:'LRC', zone:'F-LRC', slots:[{ day:'U', start:480, end:530 }] }],
        ['GZONE - F143', { gender:null, building:'GZONE', zone:'GZONE', slots:[{ day:'U', start:480, end:530 }] }],
      ]) };
      const RS = fakeModel(await aiStudentCtx('u-sched')), RF = fakeModel(await aiStudentCtx('u-schedf'));
      const RG = (n, a) => aiRunTool(n, JSON.parse(a), { userId: null, profile: null, pro: false, guest: true, plan: null });
      const W = '"day":"U","from":600,"to":700';      /* الأحد ١٠:٠٠–١١:٤٠ */
      const names = r => (r.rooms || []).map(x => x.room);

      /* جدوله فاضي ولا قال: ما نعرف جنسه ⇒ نسأله بلا قائمة */
      const q0 = await callFree('free_rooms', `{${W}}`);
      ok(q0.needGender === true && names(q0).length === 0,
         '**ما نعرف جنسه: needGender وبلا ولا قاعة** (قاعات الطلاب غير الطالبات) — ' + JSON.stringify(q0).slice(0, 120));
      ok(/طلاب ولا طالبات/.test(q0.ask || '') && /مبنى/.test(q0.ask || ''),
         'ويقول للنموذج يسأله «طلاب ولا طالبات؟ ووش أقرب مبنى لك؟»');
      ok(q0.scheduleEmpty === true && /استورد جدولك من بانر/.test(q0.note || ''),
         '**وجدوله فاضي: نحثّه يضيفه — «📥 استورد جدولك من بانر»** — ' + (q0.note || ''));

      /* قال «طلاب» وما نعرف مبناه: قاعة لكل مبنى من مباني الطلاب، ونسأله وش أقربها */
      const q1 = await callFree('free_rooms', `{${W},"gender":"M"}`);
      ok(names(q1).length === 3 && names(q1).every(r => /^M-/.test(r)),
         '**قال «طلاب»: قاعات الطلاب وحدها — لا F- ولا GZONE** — ' + names(q1).join(' · '));
      eq(new Set((q1.rooms || []).map(r => r.building)).size, names(q1).length,
         '**وما نعرف مبناه: قاعة لكل مبنى** — لا خمس من مبنى واحد ما يدري وينه');
      ok(q1.askBuilding === true && ['CCES', 'COBA', 'CORE'].every(b => (q1.buildings || []).includes(b)) &&
         !(q1.buildings || []).some(b => b === 'LRC' || b === 'GZONE'),
         'و«وش أقرب مبنى لك؟» بأسماء مباني الطلاب وحدها — ' + (q1.buildings || []).join(','));
      ok((q1.rooms || []).every(r => r.freeUntil === null || /^\d\d:\d\d$/.test(r.freeUntil)) &&
         (q1.rooms || []).some(r => r.freeUntil === '14:00'),
         '«فاضية لين» ساعة مكتوبة (14:00) لا دقائق من منتصف الليل — ' + JSON.stringify(q1.rooms));
      ok(q1.scheduleEmpty === true && /استورد/.test(q1.note || ''), 'وجدوله فاضي: نفس الحث');

      /* جدوله فيه شعبة 101 ومحاضرته الجاية الأحد ١٢:٠٠ في M-CORE: يعرف كل شي بلا سؤال */
      const q2 = await RS('free_rooms', `{${W}}`);
      ok(q2.gender === 'M' && names(q2).length > 0 && names(q2).every(r => /^M-/.test(r)),
         '**جنسه من جدوله (شعبة 101 = طلاب)** بلا ما يسأله — ' + names(q2).join(' · '));
      ok(q2.near === 'CORE' && q2.nearFrom === 'schedule' &&
         ((q2.rooms || [])[0] || {}).building === 'CORE' && q2.rooms[0].sameBuilding === true,
         '**وأولها في مبنى محاضرته الجاية (CORE ١٢:٠٠)** — ' + JSON.stringify((q2.rooms || [])[0]));
      ok(!q2.needGender && !q2.askBuilding && !q2.scheduleEmpty && !q2.note, 'وما يسأله شي ولا يحثّه — يعرف من جدوله');
      /* مبنى محاضرته مليان في النافذة: ما ترجع قاعات من مبنى ثاني عشوائي — قاعة لكل مبنى */
      const q2b = await RS('free_rooms', '{"day":"U","from":700,"to":900}');
      ok(q2b.near === 'CORE' && names(q2b).length >= 2 && !names(q2b).some(r => /CORE/.test(r)) &&
         new Set((q2b.rooms || []).map(r => r.building)).size === names(q2b).length,
         '**ومبنى محاضرته ما فيه فاضي: قاعة لكل مبنى ثاني** — ' + names(q2b).join(' · '));

      /* طالبة (شعبة 201) وما عندها محاضرة الأحد: قاعات الطالبات، ونسألها عن المبنى */
      const q3 = await RF('free_rooms', `{${W}}`);
      ok(q3.gender === 'F' && names(q3).length === 2 && names(q3).every(r => /^F-/.test(r)),
         '**طالبة (شعبة 201): قاعات الطالبات وحدها** — ' + names(q3).join(' · '));
      ok(q3.askBuilding === true && !q3.near, 'وما عندها محاضرة ذاك اليوم: نسألها وش أقرب مبنى');

      /* قال المبنى */
      const q4 = await callFree('free_rooms', `{${W},"gender":"M","building":"coba"}`);
      ok(q4.near === 'COBA' && q4.nearFrom === 'asked' && ((q4.rooms || [])[0] || {}).building === 'COBA' && !q4.askBuilding,
         '**قال المبنى (coba): أولها فيه** — ' + names(q4).join(' · '));
      const q5 = await callFree('free_rooms', `{${W},"gender":"M","building":"مبنى الهندسة"}`);
      ok(q5.unknownBuilding && names(q5).length === 0 && (q5.buildings || []).includes('CORE'),
         'ومبنى ما نعرفه: نعرض الأسماء ونسأل — لا قاعات من مبنى ثاني');

      /* الزائر: ما نعرف جدوله — نسأله، ونقول له يسجّل ويضيف جدوله */
      const q6 = await RG('free_rooms', `{${W}}`);
      ok(q6.needGender === true && names(q6).length === 0 && /سجّل دخوله/.test(q6.note || '') && !q6.scheduleEmpty,
         '**الزائر: نسأله، ونقول «سجّل وأضف جدولك»** — ' + JSON.stringify(q6).slice(0, 100));

      /* ولا كلمة «كاش» للنموذج: في وصف أي أداة ولا في نتيجة */
      const facing = JSON.stringify(Object.values(AI_TOOLS).map(t => [t.description, t.input_schema]));
      ok(!/كاش|cache/i.test(facing), '**ولا كلمة «كاش» في وصف أي أداة** — النموذج يكرّرها للطالب');
      ok(!/cacheAgeMin|staleMin|كاش/.test(JSON.stringify([q0, q1, q2, q3, q4, q5, q6])),
         'ولا عمر الكاش ولا كلمته في نتائج القاعات (الفهرس عمره 104 دقائق)');
      ctxObj.ROOM_INDEX = null;
    }

    /* ٦و) النهائيات */
    ctxObj.finalsCache.M = { at: Date.now(), exams: [
      { crn:'10002', code:'MATH 1422', title:'Calculus I', section:'02',
        instructor:'Sara Nasser', building:'COBA', room:'G040',
        day:'Sunday', date:'2099-01-20', hour:'08:00', gender:'M' },
      { crn:'10001', code:'ALIS 1212', title:'Islamic Culture II', section:'01',
        instructor:'Ahmad Salem', building:'COBA', room:'G034',
        day:'Monday', date:'2099-01-21', hour:'10:00', gender:'M' },
    ] };
    PULLED = [];
    const fin = await callFree('finals', '{"code":"MATH 1422"}');
    eq(fin.count, 1, 'نهائي MATH 1422 موجود');
    eq(fin.exams[0].date, '2099-01-20', 'بتاريخه');
    ok(!('cacheAgeMin' in fin), 'وبلا عمر الكاش (قرار محمد)');
    eq(PULLED, [], 'ولا سحبة — ما نادينا fetchPage');
    const finCrn = await callFree('finals', '{"crn":"10001"}');
    eq(finCrn.count, 1, 'والبحث بالشعبة يشتغل');
    const finGhost = await callFree('finals', '{"code":"ZZZZ 9999"}');
    eq(finGhost.count, 0, 'مادة بلا نهائي: صفر لا اختراع');

    /* mine: نهائيات جدوله — للمشتركين */
    const finMineFree = await callFree('finals', '{"mine":true}');
    ok(finMineFree.tier === 'pro', 'finals mine ممنوعة على المجاني');
    const finMine = await call('finals', '{"mine":true}');
    eq(finMine.scope, 'mine', 'نهائيات جدوله');
    eq(finMine.count, 2, 'مادتان من جدوله لهما نهائي');
    ok(finMine.missing.includes('COMM 1311'), 'والثالثة بلا نهائي معروف — تُذكر صراحة');

    /* ٦ز) تغيّرات الجامعة على جدوله */
    DB.schedule['u-pro'][0].changed_at = '2026-09-10T10:00:00Z';
    DB.schedule['u-pro'][0].change_note = { at: 1, fields: ['room', 'instructor'] };
    DB.schedule['u-pro'][2].missing_since = '2026-09-11T10:00:00Z';
    const ch = await call('schedule_changes', '{}');
    eq(ch.count, 2, 'تغيّران على جدوله');
    const c1 = ch.changes.find(x => x.code === 'ALIS 1212');
    eq(c1.fields, ['room', 'instructor'], 'وش تغيّر بالضبط');
    ok(c1.gone === false, 'وهي ما اختفت');
    const c2 = ch.changes.find(x => x.code === 'COMM 1311');
    ok(c2.gone === true, 'والثانية اختفت من جدول الجامعة');
    ok(JSON.stringify(ch).indexOf('90001') < 0, 'ولا تغيّر من الطالب الثاني');
    ok(!!(await callFree('schedule_changes', '{}')).tier, 'وممنوعة على المجاني');

    /* ٦ح) الخلاصة: ولا أداة سحبت من الجامعة في كل الجولة */
    eq(PULLED, [], 'بعد كل أدوات الكاش: ولا سحبة — ' + PULLED.join(','));
  }


  /* ══════ ٧) باني الجداول — أداة (§٩-أ-٥) ══════
     الحساب نفسه مُختبَر في tests/test-sched-builder.js. هنا نثبت
     الوصلة: الحصة · الكاش وحده · الجنس من جدول الطالب · ولا سحبة. */
  {
    ctxObj.coursesCache.clear();
    ctxObj.ROOM_INDEX = null;
    PULLED = [];

    const SCHED = await aiStudentCtx('u-sched');
    const SCHEDF = await aiStudentCtx('u-schedf');
    const callS = fakeModel(SCHED), callF = fakeModel(SCHEDF);

    /* كاش بارد: نحاول نسخّنه، وإن ما جا شي ما نبني من الهواء */
    const cold = await callS('build_schedule', '{"codes":["CHEM 1421"]}');
    eq(cold.available, false, 'الكاش بارد وما رجع شي ⇒ ما نبني جدولاً');
    ok(!cold.options, '**ولا نخترع خيارات**');
    eq(PULLED, ['getCourses', 'getCourses'], 'لكنه حاول يسخّن مرة');

    /* نسخّنه بصفوف الجامعة كما ترجع فعلاً */
    const SEC = (crn, code, title, section, d, t, room, ins, st) => ({
      crn, courseCode: code, courseTitle: title, section, courseDate: d,
      courseTiming: t, room, instructor: ins, status: st || 'OPEN' });
    ctxObj.coursesCache.set('202710|ALL|M1', { at: Date.now(), courses: [
      SEC('11156','CHEM 1421','Chemistry for Engineers I','101','UTR','1200 - 1250','M-CORE - F155','A'),
      SEC('11157','CHEM 1421','Chemistry for Engineers I','102','MW','1100 - 1215','M-CCES - F051','A'),
      SEC('11163','CHEM 1421','Chemistry for Engineers I LAB','112','T','1300 - 1550','M-CORE - G039','A'),
      SEC('11165','CHEM 1421','Chemistry for Engineers I LAB','114','U','1300 - 1550','M-CORE - G039','A'),
      SEC('11181','PHYS 1421','Physics for Engineers I','102','UTR','1400 - 1450','M-COBA - G026','S'),
      SEC('11185','PHYS 1421','Physics for Engineers I','106','MW','1600 - 1715','M-CORE - G051','S'),
      SEC('11192','PHYS 1421','Physics for Engineers I LAB','116','W','1300 - 1550','M-CORE - G041','S'),
      SEC('11130','MATH 1422','Calculus I','109','UT','1000 - 1115','M-CORE - S3','O'),
    ] });
    ctxObj.coursesCache.set('202710|ALL|F1', { at: Date.now(), courses: [
      SEC('10041','CHEM 1421','Chemistry for Engineers I','201','MW','0930 - 1045','F-CORE - F053','N'),
      SEC('10055','CHEM 1421','Chemistry for Engineers I LAB','211','U','1400 - 1650','F-CORE - G023','N'),
    ] });

    PULLED = [];                 /* من هنا: الكاش دافئ، فالمتوقع صفر سحبات */
    const n0 = SB_CALLS.length;
    const b = await callS('build_schedule', '{"codes":["CHEM 1421","PHYS 1421","MATH 1422"]}');
    ok(b.ok && b.options.length === 3, 'ركّب ثلاثة خيارات — ' + JSON.stringify({o:b.options.length,m:b.missing,c:b.conflicts}));
    eq(b.term, '202710', 'ومن ترم التسجيل');
    /* قاعدة تغيّرت بقرار محمد (٥ نوفمبر ٢٠٢٦): كانت «ومعها عمر الكاش» */
    ok(!('cacheAgeMin' in b) && !('statusOld' in b), 'وبلا عمر الكاش — خارج التسجيل ولا كلمة');
    ok(!/الكاش/.test(b.note || ''), 'والملاحظة بلا «آخر تحديث للكاش»');
    ok(/الشعب المطروحة/.test(b.note || ''), 'ومعها إن المقاعد تتغيّر');
    ok(b.options.every(o => o.picks.length === 5),
       '**وكل خيار خمس شعب** — الكيمياء بمعملها والفيزياء بمعملها والرياضيات');
    ok(b.options.every(o => o.picks.filter(p => p.part === 'lab').length === 2),
       'ومعملان في كل خيار');

    /* **الجنس من جدوله هو** — الشعبة 101 في جدوله ⇒ طالب */
    ok(!/1004|1005|F-CORE/.test(JSON.stringify(b)),
       '**ولا شعبة طالبات في جدول طالب**');
    const f = await callF('build_schedule', '{"codes":["CHEM 1421"]}');
    ok(f.ok, 'والطالبة يُبنى لها');
    eq(f.options[0].crns.slice().sort(), ['10041', '10055'],
       '**وشعبها هي لا شعب الطلاب**');
    ok(!/M-CORE|M-CCES|1115[67]/.test(JSON.stringify(f)),
       'ولا شعبة طلاب في جدول طالبة');

    /* تفضيلات: تُمرَّر كما هي، والساعة نصاً */
    const av = await callS('build_schedule',
      '{"codes":["CHEM 1421"],"avoidDays":["R"],"labs":false}');
    ok(av.ok && av.options.every(o => !o.days.includes('R')),
       'يوم يبغاه فاضياً: تفاديناه');
    const hr = await callS('build_schedule',
      '{"codes":["CHEM 1421"],"noEarlier":"1100","labs":false}');
    ok(hr.ok && hr.options.every(o => o.firstStart >= '11:00'),
       'والساعة نصاً "1100" تُفهم — ' + JSON.stringify(hr.options.map(o => o.firstStart)));
    const hr2 = await callS('build_schedule',
      '{"codes":["CHEM 1421"],"noEarlier":"11:00","labs":false}');
    eq(hr2.options.map(o => o.firstStart), hr.options.map(o => o.firstStart),
       'و"11:00" مثل "1100"');

    /* المثبّت: يبني حول جدوله الحالي */
    const kc = await callS('build_schedule', '{"codes":["MATH 1422"],"keepCurrent":true}');
    eq(kc.kept, 1, 'جدوله الحالي مثبّت — صف واحد');
    ok(kc.ok, 'ومع ذلك بنى');
    /* CHEM 101 عنده UTR 1200-1250، فالرياضيات UT 1000-1115 ما تصادمه */
    ok(kc.options[0].crns.includes('11130'), 'والشعبة اللي ما تصادمه مرشحة');

    /* بلا مواد: من مقترح خطته لا من الهواء */
    const auto = await callS('build_schedule', '{}');
    ok(/مقترح/.test(auto.source || ''), 'بلا مواد: يبني من المقترح — ' + auto.source);
    ok(Array.isArray(auto.requested) && auto.requested.length > 0,
       'وسمّى المواد اللي اختارها — ' + (auto.requested || []).join(','));

    /* الحصة والخصوصية */
    const free = await callFree('build_schedule', '{"codes":["CHEM 1421"]}');
    ok(!!free.error && free.tier === 'pro', 'ممنوعة على المجاني');
    const idArg = await callS('build_schedule',
      '{"codes":["CHEM 1421"],"user_id":"u-other"}');
    ok(/معرّف مستخدم/.test(idArg.error || ''), 'وما تقبل هوية من الوسائط');

    /* ولا كتابة، ولا سحبة والكاش دافئ */
    ok(SB_CALLS.slice(n0).every(c => c.method === 'GET'),
       '**ولا كتابة واحدة — قراءة فقط**');
    eq(PULLED, [], '**ولا سحبة والكاش دافئ** — التسخين للبارد وحده');
    ctxObj.coursesCache.clear();
  }

  /* ══════ ٨) البيانات من اللي عبّاه الطالب — ملاحظة محمد ══════
     الجدول والخطة يعبّيها الطالب بنفسه. طالب ما أضاف جدوله يسأل
     «وش عندي بكرة؟» فيجيه «ما عندك محاضرات» — ويظن الموقع غلطان.
     الأداة لازم تفرّق: جدول فاضي ≠ يوم فاضي ≠ جدول ثانٍ فاضي. */
  {
    const EMPTY = await aiStudentCtx('u-meen');          /* بلا جدول وبلا منجزات */
    const callE = fakeModel(EMPTY);
    const sc = await callE('my_schedule', '{}');
    eq(sc.scheduleEmpty, true, '**جدول فاضي كله: الأداة تقولها صريحة** (scheduleEmpty)');
    ok(/عبّي|يعبّي|أضاف/.test(sc.note || '') && /jadwalik/.test(sc.note || ''),
       'وتقول إنه من اللي يعبّيه في موقعنا — ' + sc.note);
    const dy = await callE('my_day', '{"day":"U"}');
    eq(dy.scheduleEmpty, true, '**«وش عندي بكرة؟» بجدول فاضي: جدول فاضي لا يوم فاضي**');
    ok(!/ما فيه محاضرات هذا اليوم/.test(dy.note || ''),
       'وما تقول «ما فيه محاضرات» كأنها حقيقة — ' + dy.note);
    ok(/محاضرات/.test(dy.note || '') && /حقيقة/.test(dy.note || ''),
       'وتنبّه النموذج ما يقولها');
    const ab = await callE('my_absences', '{}');
    eq(ab.scheduleEmpty, true, 'والغياب كذلك');

    /* يوم فاضي فعلاً في جدول فيه مواد: الملاحظة العادية بلا scheduleEmpty */
    const pr = await call('my_day', '{"day":"R"}');
    eq([pr.count, !!pr.scheduleEmpty], [0, false], 'يوم فاضي في جدول فيه مواد ما يصير «جدول فاضي»');
    /* جدول ثالث فاضي وعنده مواد في الأول: غير «ما عبّا جدوله» */
    const s3 = await call('my_schedule', '{"slot":3}');
    eq(s3.scheduleEmpty, false, 'جدول ثانٍ فاضي وعنده مواد في غيره: مو «ما عبّا جدوله»');
    ok(/جدول ثانٍ/.test(s3.note || ''), 'ويقول إن عنده مواد في جدول ثانٍ — ' + s3.note);

    /* الخطة: صفر منجزات = ما علّمها، لا «ما خلّص شي» */
    const ov0 = await callE('plan_overview', '{}');
    eq(ov0.completedRecorded, 0, 'ملخص الخطة يقول كم مادة علّمها منجزة');
    ok(/خطتي/.test(ov0.note || ''), '**وبلا منجزات: يقول إن الحساب من اللي علّمه في «خطتي»**');
    ok(/استورد درجاتك من Degree Works/.test(ov0.note || ''), '**وبلا منجزات: يحثّه يستورد درجاته — «📥 استورد درجاتك من Degree Works»** — ' + (ov0.note || ''));
    const ov1 = await call('plan_overview', '{}');
    eq([ov1.completedRecorded, ov1.note], [3, undefined], 'وطالب علّم منجزاته: بلا الملاحظة');
    for (const t of ['next_term_suggestion', 'graduation_forecast', 'retake_list']) {
      const r = await callE(t, '{}');
      ok(/خطتي/.test(r.note || ''), `${t}: بلا منجزات يقولها — ${String(r.note).slice(0, 50)}`);
    }
    const g0 = await callE('gpa', '{}');
    ok(/خطتي/.test(g0.note || ''), 'والمعدل بلا درجات: يعلّمها في «خطتي»');
  }

  /* ── سجل الاستخدام (الشروط §٤ — الاسترجاع «بشرط ما تكون استخدمت أي ميزة مدفوعة») ──
     أداة شخصية اشتغلت = ميزة مدفوعة استُعملت. كانت ما تنسجّل أبداً: نعرف إنه
     سأل المساعد، وما نعرف هل سأل عن جدوله وخطته (المدفوع) ولا سؤالاً عاماً. */
  {
    USAGE.length = 0;
    await call('my_schedule', '{}');
    eq(USAGE, [['u-pro', 'ai', 'my_schedule']], '**أداة شخصية اشتغلت لمشترك: تنسجّل باسمها**');
    USAGE.length = 0;
    await call('course_info', '{"code":"MATH 1422"}');
    eq(USAGE, [], 'والأداة العامة ما تنسجّل');
    await callFree('my_schedule', '{}');
    eq(USAGE, [], 'والمحجوبة عن المجاني ما تنسجّل');
    const bad = await call('propose_absence', '{"code":"ZZZZ 9999"}');
    ok(!!bad.error, 'أداة شخصية رجعت خطأ — ' + JSON.stringify(bad).slice(0, 60));
    eq(USAGE, [], 'وما تنسجّل: ما اشتغلت له');
    await call('plan_overview', '{"user_id":"u-other"}');
    eq(USAGE, [], 'ووسيط هوية مرفوض ما ينسجّل');
    await call('gpa', '{}');
    eq(USAGE, [['u-pro', 'ai', 'gpa']], 'وأداة الخطة الشخصية تنسجّل كذلك');
  }

  /* ── نسخة خطة الكيميكال: القديمة افتراضية — قرار محمد (٢١ أكتوبر ٢٠٢٦) ──
     «نخليه عالقديمة افتراضي عشان ما ياثر على احد». و'new' المحفوظة ما تعني إنه
     اختار الجديدة: الصفحة كانت تكتبها لكل طالب مع تخصصه. الجديدة بختمها 'CHEN:new'
     وحده (يضغط «الجديدة» في خطتي). والميكانيكال كما كان: 'old' قديمة وغيرها جديدة. */
  {
    const cases = [
      ['u-chen-def', { major: 'CHEN', plan_ver: 'new' }, 'old',
        '**طالب كيميكال و«new» المكتوبة لكل طالب ⇒ الخطة القديمة**'],
      ['u-chen-nul', { major: 'CHEN' }, 'old', 'وبلا قيمة ⇒ القديمة'],
      ['u-chen-old', { major: 'CHEN', plan_ver: 'old' }, 'old', 'و«old» ⇒ القديمة'],
      ['u-chen-new', { major: 'CHEN', plan_ver: 'CHEN:new' }, 'new',
        '**واللي اختار الجديدة من البطاقة (CHEN:new) ⇒ الجديدة**'],
      ['u-chen-bak', { major: 'CHEN', plan_ver: 'CHEN:old' }, 'old', 'ورجع للقديمة (CHEN:old) ⇒ القديمة'],
      ['u-meen-def', { major: 'MEEN', plan_ver: 'new' }, 'new', 'والميكانيكال كما كان: «new» ⇒ الجديدة'],
      ['u-meen-old', { major: 'MEEN', plan_ver: 'old' }, 'old', 'و«old» ⇒ القديمة'],
      ['u-meen-chn', { major: 'MEEN', plan_ver: 'CHEN:new' }, 'new',
        'وختم الكيميكال ما يغيّر خطة الميكانيكال (بدّل تخصصه بعده)'],
    ];
    for (const [id, p, want, msg] of cases) {
      DB.profiles[id] = Object.assign({ id, is_pro: true, prep: false }, p);
      const cx = await aiStudentCtx(id);
      eq(cx.plan && cx.plan.planVer, want, msg);
    }
    /* والأداة تقرأ الخطة نفسها: القديمة فيها ALIS 1211، والجديدة ISLM 1221 مكانها */
    const run = async (id, t, a) => fakeModel(await aiStudentCtx(id))(t, a);
    eq((await run('u-chen-def', 'plan_overview', '{}')).planVersion, 'old',
      'plan_overview لطالب الكيميكال الافتراضي: القديمة');
    /* «في خطته» = معروفة وما هي من خطة ثانية — course_info صارت تعرف مواد الخطط الثانية (inYourPlan: false) */
    const inPlan = r => r.known === true && r.inYourPlan !== false;
    eq([inPlan(await run('u-chen-def', 'course_info', '{"code":"ALIS 1211"}')),
        inPlan(await run('u-chen-def', 'course_info', '{"code":"ISLM 1221"}'))], [true, false],
      '**المساعد يجاوب الكيميكال الافتراضي من القديمة** (ALIS 1211 فيها · ISLM 1221 لا)');
    eq([inPlan(await run('u-chen-new', 'course_info', '{"code":"ISLM 1221"}')),
        inPlan(await run('u-chen-new', 'course_info', '{"code":"ALIS 1211"}'))], [true, false],
      'واللي اختار الجديدة من الجديدة');
    eq((await run('u-chen-def', 'course_info', '{"code":"CHEN 4396"}')).prereqs, ['CHEN 3301', 'CHEN 3494'],
      'متطلبات Senior Design I للقديمة: التدريب وCHEN 3494');
  }

  /* ── جدول طرح الكيميكال: مادة CHEN تُطرح في ترمها من الخطة وحده ──
     طالب كيميكال لمحمد: «أورقانك كمستري بالخطة موجودة بالترم الأول، ما تقدر تنزلها إلا
     بالترم الأول». طالب خلّص السنة الأولى (القديمة — افتراضه) فـCHEN 2391 وCHEN 2311
     مفتوحة له، والاثنتين خريف وحده. */
  {
    const yr1 = PLANS_DATA.PLANS.CHEN_OLD.sems.filter(s => s.id === 'F1' || s.id === 'F2')
      .flatMap(s => s.courses).map(c => ({ course_code: c.c, grade: 'B' }));
    DB.profiles['u-chen-off'] = { id: 'u-chen-off', major: 'CHEN', plan_ver: 'new', is_pro: true, prep: false };
    DB.completed['u-chen-off'] = yr1;
    const run = async (t, a) => fakeModel(await aiStudentCtx('u-chen-off'))(t, a);

    NEXT_REG = '202720';                 /* التسجيل الجاي ربيع */
    let co = await run('course_offering', '{"code":"CHEN 2391"}');
    eq([co.status, co.returnsTerm, co.returnsTermName], ['not_offered_now', '202810', 'خريف 2027/2028'],
      '**Organic Chemistry (CHEN 2391) ما تُطرح الربيع — ترجع الخريف** — ' + JSON.stringify(co));
    const sug = await run('next_term_suggestion', '{}');
    const picks = (sug.critical || []).concat(sug.optional || []).map(c => c.code);
    ok(!picks.includes('CHEN 2391') && !picks.includes('CHEN 2311'),
      '**ومقترح الربيع ما فيه مواد الخريف** — ' + picks.join(' · '));
    ok(['CHEN 2391', 'CHEN 2311'].every(c => (sug.notOfferedThatTerm || []).includes(c)),
      'ويقول إنها ما تُطرح ذاك الترم — ' + JSON.stringify(sug.notOfferedThatTerm));
    const g = await run('graduation_forecast', '{}');
    const wrong = (g.plan || []).flatMap(t => (t.courses || [])
      .filter(c => PLANS_DATA.notOfferedIn(t.term, c.code)).map(c => t.term + ':' + c.code));
    eq(wrong, [], '**وتوقّع التخرج ما يحط مادة في غير ترمها** (ومواد MEEN في القديمة بجدول الميكانيكال)');

    NEXT_REG = '202710';                 /* التسجيل الجاي خريف */
    co = await run('course_offering', '{"code":"CHEN 2391"}');
    eq([co.status, co.skipsTerms, co.returnsTerm], ['last_chance', 1, '202810'],
      '**وفي الخريف: آخر فرصة — ما تُطرح الترم الجاي** — ' + JSON.stringify(co));
    co = await run('course_offering', '{"code":"MATH 1324"}');
    eq(co.status, 'ok', 'ومادة غير CHEN ما ندّعي عنها شي (الطالب قال مواد CHEN)');
    co = await run('course_offering', '{"code":"CHEN 3301"}');
    eq(co.status, 'ok', 'والتدريب له قاعدته (مكانه الصيف) — بلا تحذير طرح');

    /* ── باني الجداول بلا مواد — طلب محمد «اي صلحه» (٢٢ أكتوبر ٢٠٢٦) ──
       كان يبني من suggestNext(ctx.plan): بلا جدول الطرح وبترم «الجاي» لا ترم البناء، فمادة
       ما لها شعب في الترم تاخذ خانة وتطلع «ما لها شعب». صار مقترح ترم البناء نفسه بالطرح —
       مثل «خطتي» — ومواد جدوله منجزة لو يبني لترم بعد ترم دراسته. */
    const SEC = (crn, code, title, section, d, t) => ({ crn, courseCode: code, courseTitle: title,
      section, courseDate: d, courseTiming: t, room: 'M-CORE - F155', instructor: 'A', status: 'OPEN' });
    ctxObj.coursesCache.set('202710|ALL|M1', { at: Date.now(), courses: [
      SEC('31001', 'CHEN 2391', 'Organic Chemistry', '101', 'MW', '0800 - 0915'),
      SEC('31002', 'MATH 1324', 'Calculus III', '101', 'UT', '1000 - 1115') ] });
    ctxObj.coursesCache.set('202720|ALL|M1', { at: Date.now(), courses: [
      SEC('32001', 'MATH 2332', 'Differential Equations', '101', 'MW', '0800 - 0915'),
      SEC('32002', 'GEEN 2313', 'Statics', '101', 'UT', '1000 - 1115') ] });
    const fall = PLANS_DATA.suggestNext(PLANS_DATA.ctxOf({ major: 'CHEN', planVer: 'old',
      completed: yr1.map(r => r.course_code), term: '202710', offeredOnly: true }));
    NEXT_REG = '202710'; REG_TERM = '202710';     /* أغسطس: تسجيل الخريف جاي — يبني له */
    let b = await run('build_schedule', '{}');
    eq(b.term, '202710', 'يبني لترم التسجيل الجاي (الخريف هنا)');
    ok(!(b.requested || []).includes('MEEN 2311'),
      '**Materials Engineering (MEEN 2311) ما تُطرح الخريف (وثيقة الميكانيكال) — ما ياخذ خانة** — '
      + (b.requested || []).join(' · '));
    eq(b.requested, fall.crit.concat(fall.opt).map(c => c.c).slice(0, 8),
      '**والمواد = مقترح ترم البناء بجدول الطرح، بترتيبه**');
    /* **قاعدة تغيّرت عمداً (مراجعة المساعد ١٩ نوفمبر ٢٠٢٦ — قرار محمد ٢٢ أكتوبر على الباني كذلك):** في أكتوبر
       تسجيل الخريف انقفل (ترم التسجيل خارج النافذة = ترم الدراسة)، وكان يبني للخريف. صار لترم التسجيل الجاي */
    NEXT_REG = '202720';
    b = await run('build_schedule', '{}');
    eq(b.term, '202720', '**أكتوبر: يبني للربيع (ترم التسجيل الجاي) — لا للخريف اللي انقفل تسجيله**');

    /* يبني لترم بعد ترم دراسته (التسجيل المبكر للصيفي، أو الربيع قبل ما يتبدّل ترم الدراسة):
       اللي يدرسه الحين بيخلّصه قبله — ما نبني عليه ثانية، ونفتح اللي بعده */
    DB.schedule['u-chen-off'] = ['CHEN 2391', 'CHEN 2311', 'MATH 1324', 'COMM 2311', 'ASSE 2111']
      .map((c, i) => ({ user_id: 'u-chen-off', slot: 1, crn: String(40001 + i), course_code: c,
        course_title: c, section: '101', course_date: 'MW', course_timing: '0800 - 0915',
        room: 'M-CORE - F155', instructor: 'A', term: '202710' }));
    REG_TERM = '202720';
    b = await run('build_schedule', '{}');
    eq(b.term, '202720', 'يبني للربيع');
    const req = b.requested || [];
    ok(!['CHEN 2391', 'CHEN 2311', 'MATH 1324', 'COMM 2311', 'ASSE 2111'].some(c => req.includes(c)),
      '**مواد جدوله الحالي ما تنبني ثانية** — ' + req.join(' · '));
    ok(req.includes('MATH 2332') && req.includes('GEEN 2313'),
      '**واللي يفتحها Calculus III (MATH 2332 · GEEN 2313) داخلة** — ' + req.join(' · '));
    ok(req.every(c => !PLANS_DATA.notOfferedIn('202720', c)), 'وكلها تُطرح في الربيع');
    REG_TERM = '202710'; NEXT_REG = '202710';
    DB.schedule['u-chen-off'] = [];
    ctxObj.coursesCache.clear();
  }

  console.log(`\n${pass} نجحت · ${fail} فشلت`);
  process.exit(fail ? 1 : 0);
})().catch(e => {
  console.log('  ✗ انهار: ' + e.message);
  console.log(`\n${pass} نجحت · ${fail + 1} فشلت`);
  process.exit(1);
});
