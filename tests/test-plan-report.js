/* بلاغ «غلط في الخطة» — اختبار (طلب محمد، ١ ديسمبر ٢٠٢٦: «الجامعة مو منزلتهم كلهم في موقعها احدث شي
   … لو قال في غلط في الخطة … يكون سهل»).
   كان «بلّغ» في «خطتي» يودّي الطالب للإعدادات بسطر «غلط في الخطة (CHEN):» في نموذج الملاحظات وهو يكتب
   الباقي — فيوصلنا «المتطلب غلط» بلا مادة ولا نسخة خطة ولا اللي عندنا عنها، ونرجع نسأله. صار لوحاً في
   «خطتي»: المادة من خطته نفسها (بترمها) · وش الغلط (أزرار) · وش الصح، والرسالة توصل محمد فيها التخصص
   والنسخة والتحضيري واللي عندنا عن المادة (ترمها · ساعاتها · متطلبها)، بنوع «plan» على نفس مسار الملاحظات.
   (وجزء السيرفر — النوع ينقبل ورسالتك عنوانها «📚 غلط في الخطة» — في test-feedback.)
   واللوحة: «ملاحظات الموقع» تعرض البلاغ «📚 غلط في الخطة» لا «💬 ملاحظة».

   node tests/test-plan-report.js [pmu-schedule.html] [admin.html]
   SHOTS=<مجلد> يحفظ صور الجوال (٣٩٠) بالثيمين للمراجعة بالعين. */
const fs = require('fs');
const path = require('path');
const http = require('http');

const PAGE = path.resolve(process.argv[2] || path.join(__dirname, '..', 'pmu-schedule.html'));
const ROOT = path.dirname(PAGE);
const SHARED = path.join(ROOT, 'shared', 'plans.js');
const ADMIN = path.resolve(process.argv[3] || path.join(ROOT, 'admin.html'));
const PORT = 20950 + (process.pid % 45);
const SHOTS = process.env.SHOTS || '';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++ } else { fail++; console.log('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b),
  `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const done = () => { console.log(`\n${pass} نجحت · ${fail} فشلت`); process.exit(fail ? 1 : 0) };

let L = null;
try { L = require(SHARED) } catch (e) { console.log('  ✗ تعذّر require: ' + e.message) }
ok(!!L, 'shared/plans.js يُقرأ');
let chromium = null;
try { ({ chromium } = require('playwright')) } catch (e) {}
ok(!!chromium, 'playwright متوفر');
if (!L || !chromium) done();

/* المادة اللي نبلّغ عنها: من خطة الكيميكال القديمة (افتراض الكيميكال — قرار محمد) بمتطلبين */
const CHEN = L.semesters('CHEN', 'old', true, 'PP4');
const C1 = CHEN.flatMap(s => s.courses).find(c => c.c === 'CHEN 2311');
const C1SEM = CHEN.find(s => s.courses.includes(C1));
ok(!!C1 && C1.p.length === 2 && C1SEM && C1SEM.id === 'S1',
   'بيانات الاختبار: CHEN 2311 في الخطة القديمة بمتطلبين وفي السنة الثانية — ' + JSON.stringify(C1));

/* ═══ الخادم: الصفحة + الخطط + /api/feedback يُسجَّل ═══ */
const src = fs.readFileSync(PAGE, 'utf8');
const plansJs = fs.readFileSync(SHARED);
const POSTS = [];
let FAIL_NEXT = 0;
const server = http.createServer((req, res) => {
  const u = req.url.split('?')[0];
  if (u === '/calendar.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end('window.ACAD_CAL=[];') }
  if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(plansJs) }
  if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
  if (u === '/api/feedback' && req.method === 'POST') {
    let b = ''; req.setEncoding('utf8');
    req.on('data', c => b += c);
    req.on('end', () => {
      let j = null; try { j = JSON.parse(b) } catch (e) {}
      POSTS.push({ body: j, auth: req.headers.authorization || null });
      res.writeHead(FAIL_NEXT ? 500 : 200, { 'Content-Type': 'application/json' });
      if (FAIL_NEXT) { FAIL_NEXT--; return res.end(JSON.stringify({ ok: false, error: 'تعطّل' })) }
      res.end(JSON.stringify({ ok: true }));
    });
    return;
  }
  if (u.startsWith('/api/')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(u === '/api/monitor-status'
      ? { term: '202710', nextRegTerm: '202720', canWatch: false, build: '"x"' }
      : { success: true, courses: [], cached: false, age: 0 }));
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(src);
});

/* محاكي Supabase في المتصفح: row = null زائر، وإلا جلسة برمز */
const SB = row => `
window.__ROW=${JSON.stringify(row)};
function q(rows){ const o={
  select(){return o}, eq(){return o}, order(){return o}, limit(){return o},
  in(){return o}, gte(){return o}, lte(){return o}, neq(){return o}, is(){return o},
  single(){ return Promise.resolve({data:Array.isArray(rows)?rows[0]:rows,error:null}) },
  update(v){ return {eq:async()=>({data:[],error:null})} },
  insert(){ return {select:async()=>({data:[],error:null})} },
  upsert(){ return Promise.resolve({data:[],error:null}) },
  delete(){ return {eq:async()=>({data:[],error:null}),in:async()=>({data:[],error:null})} },
  then(f,r){ return Promise.resolve({data:rows,error:null}).then(f,r) }
}; return o }
window.supabase={createClient:()=>({
  auth:{ getSession:async()=>({data:{session:window.__ROW?{user:{id:'u1',email:'m@x.com',user_metadata:{name:'Student'}},access_token:'tok-u1'}:null}}),
         onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),
         signOut:async()=>({}) },
  from:(t)=> t==='profiles' ? q(window.__ROW?[window.__ROW]:[]) : q([]),
  channel:()=>({on(){return this},subscribe(){return this}}),
  storage:{from:()=>({list:async()=>({data:[],error:null})})}
})};`;

(async () => {
  await new Promise((r, j) => { server.once('error', j); server.listen(PORT, '127.0.0.1', r) });
  const browser = await chromium.launch();
  const ERRS = [];

  const open = async (local, opt) => {
    opt = opt || {};
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: opt.scheme || 'dark' });
    const pg = await ctx.newPage();
    pg.setDefaultTimeout(5000);          /* عنصر ناقص (كود قديم) يفشل بسرعة بدل ٣٠ ثانية */
    pg.on('pageerror', e => ERRS.push(String(e).slice(0, 160)));
    await pg.addInitScript(SB(opt.row || null));
    const seen = { pmu_seen_guide: true, pmu_seen_welcome: true, pmu_theme: opt.scheme || 'dark' };
    await pg.addInitScript(v => {
      try { for (const k in v) localStorage.setItem(k, JSON.stringify(v[k])) } catch (e) {}
    }, Object.assign(seen, local || {}));
    await pg.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await pg.route('**/cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: SB(opt.row || null) }));
    await pg.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load' });
    await pg.waitForFunction(() => typeof window.switchTab === 'function' && window.PLANS_OK === true,
      null, { timeout: 15000 }).catch(() => {});
    await pg.waitForTimeout(900);
    await pg.evaluate(() => switchTab('plan'));
    await pg.waitForTimeout(250);
    return { pg, ctx };
  };
  /* يضغط «بلّغ» في «خطتي» كما يضغطه الطالب */
  const press = async pg => {
    await pg.click('#pagePlan .plan-fix button');
    await pg.waitForTimeout(350);
  };
  const look = pg => pg.evaluate(() => {
    const ov = document.getElementById('peOv'), sh = document.getElementById('peSheet');
    const sel = document.getElementById('peCourse'), send = document.getElementById('peSend');
    const have = document.getElementById('peHave'), ta = document.getElementById('peText');
    const chips = [...document.querySelectorAll('#peSheet .pe-chip')];
    const vis = el => !!el && el.offsetParent !== null && el.getBoundingClientRect().height > 0;
    return {
      open: !!ov && ov.classList.contains('open') && vis(sh),
      inBody: !!ov && ov.parentElement === document.body,
      tab: typeof CUR_TAB !== 'undefined' ? CUR_TAB : null,
      text: sh ? sh.textContent.replace(/\s+/g, ' ') : '',
      ctx: (document.getElementById('peCtx') || {}).textContent || '',
      opts: sel ? [...sel.options].map(o => o.value) : [],
      groups: sel ? [...sel.querySelectorAll('optgroup')].map(g => g.label) : [],
      val: sel ? sel.value : null,
      chips: chips.filter(vis).map(b => b.dataset.k),
      on: chips.filter(b => b.classList.contains('on')).map(b => b.dataset.k),
      have: vis(have) ? have.textContent.replace(/\s+/g, ' ') : '',
      haveCodes: vis(have) ? [...have.querySelectorAll('bdi')].map(b => b.textContent) : [],
      ta: vis(ta) ? ta.value : null, taPh: ta ? ta.placeholder : '',
      sendOff: send ? send.disabled : null, sendTxt: send ? send.textContent.trim() : '',
      toast: (document.getElementById('toast') || {}).textContent || '',
      fbText: (document.getElementById('fbText') || {}).value || '',
    };
  });
  const pickCourse = async (pg, code) => { await pg.selectOption('#peCourse', code); await pg.waitForTimeout(150) };
  const pickType = async (pg, k) => { await pg.click(`#peSheet .pe-chip[data-k="${k}"]`); await pg.waitForTimeout(150) };
  const type = async (pg, s) => { await pg.fill('#peText', s); await pg.waitForTimeout(100) };
  const sendIt = async pg => {
    const n = POSTS.length;
    await pg.click('#peSend');
    for (let i = 0; i < 40 && POSTS.length === n; i++) await pg.waitForTimeout(50);
    await pg.waitForTimeout(250);
    return POSTS.length > n ? POSTS[POSTS.length - 1] : null;
  };
  const lines = p => String((p && p.body && p.body.text) || '').split('\n');

  /* ── أ) الكيميكال (افتراضه القديمة) وتحضيري من المتقدم — زائر ── */
  {
    const { pg, ctx } = await open({ pmu_major: 'CHEN', pmu_prep: true, pmu_prep_from: 'PP4' });
    await press(pg);
    let s = await look(pg);
    ok(s.open, '**«بلّغ» يفتح لوح البلاغ في «خطتي»** — كان يودّيه للإعدادات بنص فاضي تقريباً');
    eq(s.tab, 'plan', 'والطالب يبقى في «خطتي» (كان switchTab للإعدادات)');
    ok(s.inBody, 'اللوح في body لا داخل .page (حركة التبويب تحبس position:fixed)');
    ok(/الهندسة الكيميائية/.test(s.ctx) && /الخطة القديمة/.test(s.ctx) && /تحضيري من المتقدم/.test(s.ctx),
       'اللوح يقول على أي خطة يبلّغ: التخصص والنسخة والتحضيري — ' + s.ctx);
    ok(/نسختين/.test(s.text), 'وتخصص له نسختان: ينبّهه يتأكد من نسخته قبل ما يبلّغ');

    /* المواد من خطته المرسومة نفسها — بترتيبها، مجمّعة بترماتها */
    const plan = await pg.evaluate(() => ({
      codes: PLAN.flatMap(x => x.courses.map(c => c.c)),
      sems: PLAN.map(x => t('sem')[x.id] || x.label) }));
    eq(s.opts.slice(0, 3), ['', '__missing', '__whole'], 'أول القائمة: «اختر المادة» ثم «مادة ناقصة» و«الخطة كلها»');
    eq(s.opts.slice(3), plan.codes, '**وبعدها كل مواد خطته بترتيبها** (التحضيري معها)');
    eq(s.groups.slice(1), plan.sems, 'مجمّعة بأسماء ترماتها كما في «خطتي»');
    eq(s.chips, [], 'قبل ما يختار مادة: ما فيه أزرار نوع الغلط');
    eq(s.sendOff, true, 'و«أرسل» مقفول');

    await pickCourse(pg, 'CHEN 2311');
    s = await look(pg);
    ok(/السنة الثانية — الترم الأول/.test(s.have) && /PHYS 1421/.test(s.have) && /MATH 1422/.test(s.have),
       '**يشوف اللي عندنا عن المادة قبل ما يبلّغ** (ترمها ومتطلبها) — ' + s.have);
    ok(!/[<>]|class=/.test(s.have), '«عندنا» نص لا وسوم ظاهرة — ' + s.have);
    eq(s.haveCodes, ['PHYS 1421', 'MATH 1422'], 'وكل رمز معزول اتجاهه لحاله (<bdi>) فما ينقلب ولا ينكسر');
    eq(s.chips, ['sem', 'pre', 'hrs', 'name', 'extra', 'other'], 'وأزرار نوع الغلط تطلع');
    eq(s.sendOff, true, 'و«أرسل» مقفول لين يختار وش الغلط');
    await pickType(pg, 'pre');
    s = await look(pg);
    eq(s.on, ['pre'], 'الزر المختار يتعلّم');
    eq(s.sendOff, false, '**«المتطلب غلط» يكفي — الصح اختياري** (أسهل)');
    ok(/المتطلب/.test(s.taPh), 'والخانة تسأله عن المتطلب الصح — ' + s.taPh);
    await type(pg, 'المتطلب الصح CHEM 1421 مو PHYS 1421');
    const p = await sendIt(pg);
    ok(!!p, '**البلاغ ينرسل لـ/api/feedback** (نفس مسار الملاحظات)');
    const b = (p && p.body) || {};
    eq(b.category, 'plan', '**بنوع «plan»** — يوصلك «📚 غلط في الخطة» لا «🐞 مشكلة»');
    eq(b.major, 'CHEN', 'والتخصص معه');
    const ls = lines(p);
    eq(ls[0], 'غلط في الخطة (CHEN + تحضيري من المتقدم) — الخطة القديمة',
       '**أول سطر: التخصص والتحضيري ومن وين بدأ، والنسخة**');
    ok(ls.includes('المادة: CHEN 2311 · Principles of Chemical Engineering'), '**والمادة برمزها واسمها** — ' + ls[1]);
    ok(ls.includes('عندنا: السنة الثانية — الترم الأول · الساعات: 3 · المتطلب: PHYS 1421 + MATH 1422'),
       '**واللي عندنا عنها: ترمها وساعاتها ومتطلبها** — ' + ls[2]);
    ok(ls.includes('الغلط: 🔗 المتطلب غلط'), 'ونوع الغلط');
    ok(ls.includes('الصح: المتطلب الصح CHEM 1421 مو PHYS 1421'), 'واللي كتبه — ' + ls.join(' | '));
    s = await look(pg);
    ok(!s.open, 'بعد الإرسال اللوح يتقفل');
    ok(/وصلنا بلاغك/.test(s.toast), 'وتطلع «وصلنا بلاغك» — ' + s.toast);
    eq(s.tab, 'plan', 'وهو في «خطتي» كما كان');

    /* فتح ثاني يبدأ من جديد */
    await press(pg);
    s = await look(pg);
    eq([s.open, s.val, s.chips.length, s.sendOff], [true, '', 0, true], 'فتح ثاني: يبدأ من جديد');

    /* «شي ثاني» يحتاج كلامه */
    await pickCourse(pg, 'CHEN 2311');
    await pickType(pg, 'other');
    s = await look(pg);
    eq(s.sendOff, true, '**«شي ثاني» بلا كلام: «أرسل» مقفول**');
    await type(pg, 'ab');
    eq((await look(pg)).sendOff, true, 'وحرفان ما يكفون');
    await type(pg, 'ترتيبها غلط في الخطة الجديدة');
    eq((await look(pg)).sendOff, false, 'وكلام فعلي يفتحه');
    const p2 = await sendIt(pg);
    const l2 = lines(p2);
    ok(l2.includes('الغلط: ترتيبها غلط في الخطة الجديدة'), '«شي ثاني»: كلامه هو الغلط — ' + l2.join(' | '));
    ok(!l2.some(x => /^الصح:/.test(x)), 'وبلا سطر «الصح» فاضي');
    await ctx.close();
  }

  /* ── ب) مادة ناقصة · الخطة كلها · تعطّل الإرسال ── */
  {
    const { pg, ctx } = await open({ pmu_major: 'CHEN', pmu_prep: true, pmu_prep_from: 'PP4' });
    await press(pg);
    await pickCourse(pg, '__missing');
    let s = await look(pg);
    eq([s.chips, s.have], [[], ''], '«مادة ناقصة»: بلا أزرار نوع وبلا «عندنا»');
    eq(s.sendOff, true, 'و«أرسل» مقفول لين يكتب وش المادة');
    await type(pg, 'CHEN 4495 Process Safety ناقصة من السنة الرابعة');
    eq((await look(pg)).sendOff, false, 'ويفتح لما يكتب');
    /* تعطّل مرة: اللوح يبقى بكلامه */
    FAIL_NEXT = 1;
    const pf = await sendIt(pg);
    ok(!!pf, 'المحاولة وصلت السيرفر');
    s = await look(pg);
    ok(s.open && s.val === '__missing' && s.ta === 'CHEN 4495 Process Safety ناقصة من السنة الرابعة',
       '**الإرسال تعطّل: اللوح يبقى مفتوحاً بكلامه** — ما يضيع اللي كتبه');
    ok(/ما انرسلت/.test(s.toast), 'ويقول له ما انرسلت — ' + s.toast);
    eq(s.sendOff, false, 'و«أرسل» يرجع يشتغل');
    const p = await sendIt(pg);
    const ls = lines(p);
    ok(ls.includes('المادة: ناقصة من الخطة') && ls.includes('التفاصيل: CHEN 4495 Process Safety ناقصة من السنة الرابعة'),
       '**«مادة ناقصة» توصلك بكلامه** — ' + ls.join(' | '));
    ok(!ls.some(x => /^عندنا:/.test(x)), 'وبلا «عندنا» (ما عندنا شي عنها)');

    await press(pg);
    await pickCourse(pg, '__whole');
    await type(pg, 'فيه نسخة أحدث من الخطة نزلت هالترم');
    const pw = await sendIt(pg);
    const lw = lines(pw);
    ok(lw.includes('المادة: الخطة كلها') && lw.includes('التفاصيل: فيه نسخة أحدث من الخطة نزلت هالترم'),
       '«الخطة كلها» توصلك بكلامه — ' + lw.join(' | '));
    await ctx.close();
  }

  /* ── ج) الإنجليزي: اللوح بلغته، والرسالة لمحمد بالعربي ── */
  {
    const { pg, ctx } = await open({ pmu_major: 'CHEN', pmu_prep: true, pmu_prep_from: 'PP4' });
    await press(pg);
    await pickCourse(pg, 'CHEN 2311');
    await pickType(pg, 'hrs');
    await pg.evaluate(() => toggleLang());
    await pg.waitForTimeout(300);
    const s = await look(pg);
    ok(s.open && /Report a plan mistake/.test(s.text), '**تبديل اللغة واللوح مفتوح: ينرسم بالإنجليزي** — ' + s.text.slice(0, 80));
    eq([s.val, s.on], ['CHEN 2311', ['hrs']], 'واختياره باقٍ');
    ok(/Chemical Engineering/.test(s.ctx) && /old plan/i.test(s.ctx), 'والسياق بالإنجليزي — ' + s.ctx);
    ok(/Sophomore — 1st Term/.test(s.have), '«عندنا» بالإنجليزي — ' + s.have);
    await type(pg, '4 credit hours');
    const p = await sendIt(pg);
    const ls = lines(p);
    eq(p && p.body && p.body.lang, 'en', 'لغته تنرسل');
    eq(ls[0], 'غلط في الخطة (CHEN + تحضيري من المتقدم) — الخطة القديمة', '**والرسالة لمحمد بالعربي** (هو اللي يقرأها)');
    ok(ls.includes('الغلط: 🔢 الساعات غلط') && ls.includes('الصح: 4 credit hours'), 'نوع الغلط بالعربي وكلامه كما كتبه');
    ok(/received|thank/i.test((await look(pg)).toast), 'والشكر بالإنجليزي');
    await ctx.close();
  }

  /* ── د) تخصص بلا نسختين، والميكانيكال واختيارياته التقنية ── */
  {
    const { pg, ctx } = await open({ pmu_major: 'COSC' });
    await press(pg);
    let s = await look(pg);
    ok(!/نسختين/.test(s.text), 'تخصص بنسخة وحدة: بلا تنبيه النسخة');
    const code = s.opts[3];
    await pickCourse(pg, code);
    await pickType(pg, 'sem');
    const p = await sendIt(pg);
    eq(lines(p)[0], 'غلط في الخطة (COSC)', '**بلا نسختين: بلا «— الخطة …» في أول سطر**');
    await ctx.close();
  }
  {
    const { pg, ctx } = await open({ pmu_major: 'MEEN' });
    await press(pg);
    const s = await look(pg);
    const tech = Object.keys(L.planOf('MEEN', 'new').tech);
    ok(tech.length > 0 && tech.every(c => s.opts.includes(c)), 'اختيارياته التقنية في القائمة كذلك');
    ok(s.groups.some(g => /الاختياري التقني/.test(g)), 'تحت «الاختياري التقني»');
    await pickCourse(pg, tech[0]);
    const s2 = await look(pg);
    ok(/اختياري تقني/.test(s2.have), 'و«عندنا» يقول إنها اختياري تقني — ' + s2.have);
    await pickType(pg, 'pre');
    const p = await sendIt(pg);
    const ls = lines(p);
    eq(ls[0], 'غلط في الخطة (MEEN) — الخطة الجديدة', 'الميكانيكال: افتراضه الجديدة');
    ok(ls.includes(`المادة: ${tech[0]}`) && ls.some(x => /^عندنا: اختياري تقني · المتطلب: /.test(x)),
       'والرسالة تقول إنها اختياري تقني ومتطلبها — ' + ls.join(' | '));
    await ctx.close();
  }

  /* ── هـ) المسجّل: البلاغ برمز جلسته (الحد بحسابه، والتذكرة على تلقرامه) ── */
  {
    const { pg, ctx } = await open({ pmu_major: 'CHEN' }, { row: { id: 'u1', major: 'CHEN' } });
    await press(pg);
    await pickCourse(pg, 'CHEN 2311');
    await pickType(pg, 'name');
    const p = await sendIt(pg);
    eq(p && p.auth, 'Bearer tok-u1', '**المسجّل: البلاغ برمز جلسته**');
    await ctx.close();
  }

  /* ── و) الجوال (٣٩٠) بالثيمين: ما يطلع برّا الشاشة، والحقول ١٦px (سفاري يزوّم على الأصغر) ── */
  for (const scheme of ['dark', 'light']) {
    for (const lang of ['ar', 'en']) {
      const { pg, ctx } = await open({ pmu_major: 'CHEN', pmu_prep: true, pmu_prep_from: 'PP4', pmu_lang: lang }, { scheme });
      if (lang === 'en' && await pg.evaluate(() => LANG !== 'en')) { await pg.evaluate(() => toggleLang()); await pg.waitForTimeout(250) }
      await press(pg);
      await pickCourse(pg, 'CHEN 2311');
      await pickType(pg, 'pre');
      const m = await pg.evaluate(() => {
        const sh = document.getElementById('peSheet');
        const r = sh ? sh.getBoundingClientRect() : { left: 0, right: 0 };
        const inside = [...document.querySelectorAll('#peSheet button, #peSheet select, #peSheet textarea')]
          .filter(e => e.offsetParent !== null)
          .every(e => { const q = e.getBoundingClientRect(); return q.left >= r.left - 1 && q.right <= r.right + 1 });
        const fs = id => { const e = document.getElementById(id); return e ? getComputedStyle(e).fontSize : '' };
        return { pageW: document.documentElement.scrollWidth, vw: innerWidth,
                 sheetOver: sh ? sh.scrollWidth - sh.clientWidth : 99, inside,
                 sel: fs('peCourse'), ta: fs('peText') };
      });
      ok(m.pageW <= m.vw && m.sheetOver <= 1, `${scheme}/${lang}: ما فيه تمرير أفقي على ٣٩٠ — ${JSON.stringify(m)}`);
      ok(m.inside, `${scheme}/${lang}: الأزرار والحقول داخل اللوح`);
      eq([m.sel, m.ta], ['16px', '16px'], `${scheme}/${lang}: القائمة والخانة ١٦px`);
      if (SHOTS) {
        await pg.fill('#peText', lang === 'ar' ? 'المتطلب الصح CHEM 1421' : 'Should be CHEM 1421');
        await pg.screenshot({ path: path.join(SHOTS, `plan-report-${scheme}-${lang}.png`) });
      }
      await ctx.close();
    }
  }

  /* الصفحة ما انهارت في أي حالة */
  eq(ERRS, [], 'بلا أخطاء JS في الصفحة');

  /* ── ز) اللوحة: «ملاحظات الموقع» تفرز بلاغ الخطة ── */
  {
    const adm = http.createServer((req, res) => {
      const u = req.url.split('?')[0];
      if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(ADMIN)) }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (u.endsWith('/feedback')) return res.end(JSON.stringify({ feedback: [] }));
      if (u.endsWith('/tickets')) return res.end(JSON.stringify({ tickets: [] }));
      res.end(JSON.stringify({ ok: true }));
    });
    await new Promise(r => adm.listen(0, '127.0.0.1', r));
    const ap = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const aerrs = [];
    ap.on('pageerror', e => aerrs.push(String(e).slice(0, 160)));
    await ap.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await ap.goto(`http://127.0.0.1:${adm.address().port}/`, { waitUntil: 'load' });
    await ap.evaluate(() => { sessionStorage.setItem('jdw_admin', 'x'.repeat(16)) });
    await ap.reload({ waitUntil: 'load' });
    await ap.waitForFunction(() => typeof window.renderFb === 'function', null, { timeout: 15000 }).catch(() => {});
    await ap.waitForTimeout(400);
    const items = await ap.evaluate(() => {
      FB = [{ category: 'plan', text: 'غلط في الخطة (CHEN)\nالمادة: CHEN 2311', major: 'CHEN', at: Date.now() },
            { category: 'bug', text: 'مشكلة في البحث', at: Date.now() - 1000 },
            { category: 'other', text: 'ملاحظة عامة', at: Date.now() - 2000 }];
      TICKETS = [];
      go('fb');
      document.getElementById('fbFilter').value = 'notes';
      renderFb();
      return [...document.querySelectorAll('#fbBody .fb-item')].map(e => ({
        cls: e.className, kind: ((e.querySelector('.fb-meta span') || {}).textContent || '').trim(),
        edge: getComputedStyle(e).borderInlineStartColor }));
    });
    eq(items.map(x => x.kind), ['📚 غلط في الخطة', '🐞 مشكلة', '💬 ملاحظة'], '**اللوحة: بلاغ الخطة «📚 غلط في الخطة»** — كان «💬 ملاحظة»');
    ok(items.length === 3 && /\bplan\b/.test(items[0].cls) && items[0].edge !== items[1].edge && items[0].edge !== items[2].edge,
       'وحافته بلون له (لا لون المشكلة ولا الملاحظة) — ' + JSON.stringify(items.map(x => x.edge)));
    eq(aerrs, [], 'بلا أخطاء JS في اللوحة');
    await ap.close();
    adm.close();
  }

  await browser.close();
  server.close();
  done();
})().catch(e => { console.log('  ✗ انهار: ' + (e && e.stack || e).toString().slice(0, 600)); fail++; done() });
