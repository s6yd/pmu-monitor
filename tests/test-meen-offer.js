/* جدول طرح الميكانيكال — تحديث القسم (إيميل «Semester-aligned Offering Plan» من كلية الهندسة،
   ٣٠ نوفمبر ٢٠٢٦ — رفعه محمد). الإيميل يقول «the table has been updated»، والفرق عن نسختنا:
     • Thermodynamics II (MEEN 3322) ما تُطرح ربيع 2026/2027 — **الترم اللي يسجّل له الطلاب في يناير**:
       كان الموقع يقترحها لمقترح الربيع ويبني عليها توقّع التخرج، وهي ما لها شعب فيه.
     • Principles of HVAC (MEEN 4311) والاختياري التقني ٢ ما يُطرحان خريف 2028/2029.
   وباقي الجدول ما تغيّر. والإيميل لسا يكتب «MEEN 2313» للمادتين (Materials Engineering وSolid
   Mechanics) — خطأ مطبعي، والخطتان فيهما Materials Engineering = MEEN 2311 (التصحيح من قبل، باقٍ).

   الاختبار ينقل جدول الإيميل كما هو، ويثبت المنطق (المقترح · تحذير البطاقة · توقّع التخرج) بالخطتين،
   والصفحة في متصفح حقيقي.

   node tests/test-meen-offer.js [pmu-schedule.html] */
const fs = require('fs');
const path = require('path');
const http = require('http');

const PAGE = path.resolve(process.argv[2] || path.join(__dirname, '..', 'pmu-schedule.html'));
const ROOT = path.dirname(PAGE);
const SHARED = path.join(ROOT, 'shared', 'plans.js');
const PORT = 20800 + (process.pid % 70);

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++ } else { fail++; console.log('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b),
  `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const done = () => { console.log(`\n${pass} نجحت · ${fail} فشلت`); process.exit(fail ? 1 : 0) };

let L = null;
try { L = require(SHARED) } catch (e) { console.log('  ✗ تعذّر require: ' + e.message) }
ok(!!L, 'shared/plans.js يُقرأ');
if (!L) done();

/* ═══ ١. الجدول = الإيميل ═══
   «MEEN Elective n» = خانة «ME Technical Elective n» في الخطة (ELEC n) — نفس ما كان لـElective 1. */
const EMAIL = {
  '202620': ['MEEN 2312'],                                                              /* ربيع 2025/2026 */
  '202710': ['MEEN 2311', 'MEEN 2313'],                                                 /* خريف 2026/2027 */
  '202720': ['MEEN 2312', 'MEEN 3394', 'MEEN 3311', 'MEEN 3322', 'MEEN 3391', 'MEEN 3101'],  /* ربيع 2026/2027 */
  '202810': ['MEEN 2311', 'MEEN 2313', 'MEEN 3432', 'MEEN 3333', 'MEEN 3395', 'MEEN 3111'],  /* خريف 2027/2028 */
  '202820': ['MEEN 2312', 'MEEN 3394', 'MEEN 3311', 'MEEN 3391', 'MEEN 3101',
             'MEEN 4393', 'MEEN 4392', 'MEEN 4322', 'ELEC 1'],                          /* ربيع 2027/2028 */
  '202910': ['MEEN 2311', 'MEEN 2313', 'MEEN 3432', 'MEEN 3333', 'MEEN 3395', 'MEEN 3111',
             'ELEC 2', 'MEEN 4311']                                                     /* خريف 2028/2029 */
};
const srt = o => Object.keys(o).sort().reduce((a, k) => (a[k] = o[k].slice().sort(), a), {});
const T = L.NOT_OFFERED || {};
eq(Object.keys(T).sort(), Object.keys(EMAIL).sort(), 'نفس الترمات الست في الإيميل');
for (const t of Object.keys(EMAIL)) eq((T[t] || []).slice().sort(), EMAIL[t].slice().sort(), `ترم ${t}: نفس مواد الإيميل`);
ok(JSON.stringify(srt(T)) === JSON.stringify(srt(EMAIL)), '**جدول الطرح كله = جدول الإيميل المحدّث**');
ok((T['202720'] || []).includes('MEEN 3322'), '**Thermodynamics II ما تُطرح ربيع 2026/2027** (الجديد في الإيميل)');
ok(['MEEN 4311', 'ELEC 2'].every(c => (T['202910'] || []).includes(c)),
  '**وHVAC والاختياري التقني ٢ ما يُطرحان خريف 2028/2029** (الجديد في الإيميل)');

/* كل رمز في الجدول مادة في الخطتين باسم الإيميل — رمز غلط (MEEN 3332 مثلاً) ما يطابق شي ويمر بصمت */
const NAME = {
  'MEEN 2312': /Dynamics/, 'MEEN 2311': /Materials Engineering/, 'MEEN 2313': /Solid Mechanics/,
  'MEEN 3394': /Computer Aided Design/, 'MEEN 3311': /Manufacturing Processes/, 'MEEN 3322': /Thermodynamics II/,
  'MEEN 3391': /Design of Mechanisms/i, 'MEEN 3101': /Machine Shop Practice/, 'MEEN 3432': /Computational Methods/,
  'MEEN 3333': /Heat Transfer/, 'MEEN 3395': /Mechanical Vibration/, 'MEEN 3111': /Thermofluids & Energy Lab/,
  'MEEN 4393': /Machine Design/, 'MEEN 4392': /Feedback Control/, 'MEEN 4322': /Power Generation/,
  'ELEC 1': /Technical Elective 1/, 'ELEC 2': /Technical Elective 2/, 'MEEN 4311': /HVAC/
};
for (const k of ['MEEN', 'MEEN_OLD']) {
  const all = (L.PLANS[k] || { sems: [] }).sems.flatMap(s => s.courses);
  const bad = [...new Set(Object.values(EMAIL).flat())].filter(c => {
    const pc = all.find(x => x.c === c);
    return !pc || !NAME[c] || !NAME[c].test(pc.n);
  });
  eq(bad, [], `${k}: كل مادة في الجدول موجودة في الخطة وباسمها في الإيميل`);
}

/* «Fall-for-Fall»: مادة ما تُطرح في الربيع مكانها في الخطة ترم أول (خريف)، ومادة ما تُطرح في الخريف
   مكانها ترم ثاني — الجدول ينقل خطة الطرح، فرمز في الصف الغلط يبان هنا */
for (const k of ['MEEN', 'MEEN_OLD']) {
  const semOf = c => ((L.PLANS[k].sems.find(s => s.courses.some(x => x.c === c)) || {}).id || '');
  const off = [];
  for (const [t, list] of Object.entries(T)) for (const c of list) {
    const want = t.slice(4) === '20' ? '1' : '2';   /* ما تُطرح في الربيع ⇒ ترمها الأول */
    if (semOf(c).slice(-1) !== want) off.push(`${t}:${c}@${semOf(c)}`);
  }
  eq(off, [], `${k}: كل مادة في صف الترم اللي مو ترمها في الخطة`);
}

/* ═══ ٢. المنطق — طالب خلّص السنتين الأولى والثانية، يخطّط للربيع (ترم التسجيل الجاي) ═══ */
const yr12 = k => L.PLANS[k].sems.filter(s => ['F1', 'F2', 'S1', 'S2'].includes(s.id)).flatMap(s => s.courses.map(c => c.c));
const ctxFor = (k, term, more) => {
  const done = yr12(k), g = {};
  done.forEach(c => { g[c] = 'A' });
  return L.ctxOf(Object.assign({ major: 'MEEN', planVer: k === 'MEEN' ? 'new' : 'old', prep: false,
    completed: done, grades: g, term }, more || {}));
};
for (const k of ['MEEN', 'MEEN_OLD']) {
  const ver = k === 'MEEN' ? 'الجديدة' : 'القديمة';
  /* مقترح «خطتي» (offeredOnly — قرار محمد ٢٢ أكتوبر): ما يحط ما لا يُطرح، ويذكره تحت */
  const r = L.suggestNext(ctxFor(k, '202720', { offeredOnly: true }));
  const codes = r.crit.concat(r.opt).map(c => c.c);
  ok(!codes.includes('MEEN 3322'), `[${ver}] **مقترح ربيع 2026/2027 بلا Thermodynamics II** — ${codes.join(', ')}`);
  ok((r.notOffered || []).includes('MEEN 3322'), `[${ver}] وتُذكر في «ما تُطرح هالترم» — ${JSON.stringify(r.notOffered)}`);
  ok(codes.includes('GEEN 3311') && codes.includes('MEEN 3432'), `[${ver}] وباقي المقترح كما هو (Fluid Mechanics · Computational Methods)`);
  eq(L.nextOffered(ctxFor(k, '202720'), 'MEEN 3322'), '202810', `[${ver}] وترجع خريف 2027/2028`);

  /* تحذير البطاقة: في الربيع «ما تُطرح — ترجع خريف 2027/2028»، ولو كان الترم المخطَّط الخريف الحالي
     فهو آخر فرصة لين الخريف الجاي (الربيع ما فيه، والصيف ما نعدّه) */
  eq(L.offerWarn(ctxFor(k, '202720'), 'MEEN 3322'), { kind: 'none', next: '202810' },
    `[${ver}] **بطاقة Thermo II للربيع: «ما تُطرح — ترجع خريف 2027/2028»**`);
  eq(L.offerWarn(ctxFor(k, '202710'), 'MEEN 3322'), { kind: 'last', n: 1, next: '202810' },
    `[${ver}] وللخريف: «آخر فرصة» — بعده خريف 2027/2028`);

  /* توقّع التخرج (المحاكاة — offeredOnly فيها من نفسها): Thermo II تنحط في الخريف لا الربيع */
  const gp = L.gradPlan(ctxFor(k, '202720'), {});
  const where = (gp.terms || []).find(t => (t.courses || []).some(c => (c.code || c.c) === 'MEEN 3322'));
  eq(where && where.term, '202810', `[${ver}] **توقّع التخرج يحط Thermo II خريف 2027/2028** — مو ربيع 2026/2027`);
  ok(!((gp.terms || [])[0] || { courses: [] }).courses.some(c => (c.code || c.c) === 'MEEN 3322'),
    `[${ver}] وأول ترم في التوقّع (الربيع) بلاها`);

  /* HVAC والاختياري ٢ — خريف 2028/2029 */
  for (const c of ['MEEN 4311', 'ELEC 2']) {
    ok(L.notOfferedIn('202910', c), `[${ver}] ${c} ما تُطرح خريف 2028/2029`);
    ok(!L.notOfferedIn('202820', c), `[${ver}] وتُطرح ربيع 2027/2028`);
  }
}

/* الإيميل ما يذكر Thermo II في ربيع 2027/2028 — ننقله كما هو (ما نخترع؛ بلّغنا محمد) */
ok(!L.notOfferedIn('202820', 'MEEN 3322'), 'ربيع 2027/2028: Thermo II مو في صف الإيميل — ما نضيفها من عندنا');

/* ═══ ٣. الصفحة في متصفح حقيقي ═══ */
let chromium = null;
try { ({ chromium } = require('playwright')) } catch (e) {}
ok(!!chromium, 'playwright متوفر');
if (!chromium) done();

const pageHtml = fs.readFileSync(PAGE, 'utf8');
const plansJs = fs.readFileSync(SHARED);
const NEXT = '202720';               /* ترم التسجيل الجاي اللي يرجّعه السيرفر (planTermCode) */
const server = http.createServer((req, res) => {
  const u = req.url.split('?')[0];
  if (u === '/calendar.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end('window.ACAD_CAL=[];') }
  if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(plansJs) }
  if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
  if (u.startsWith('/api/')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(u === '/api/monitor-status'
      ? { term: '202710', nextRegTerm: NEXT, canWatch: false, build: '"x"' }
      : { success: true, courses: [], cached: false, age: 0 }));
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(pageHtml);
});
const STUB = 'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null}}),'
  + 'onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from:()=>{const o={select(){return o},'
  + 'eq(){return o},order(){return o},limit(){return o},then(f){return Promise.resolve({data:[],error:null}).then(f)}};'
  + 'return o}})};';

(async () => {
  await new Promise((r, j) => { server.once('error', j); server.listen(PORT, '127.0.0.1', r) });
  const browser = await chromium.launch();
  const ERRS = [];
  const shots = process.env.SHOT_DIR;
  const open = async (local, scheme) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => ERRS.push(String(e).slice(0, 160)));
    await pg.addInitScript(v => {
      try { for (const k in v) localStorage.setItem(k, JSON.stringify(v[k])) } catch (e) {}
    }, Object.assign({ pmu_seen_guide: true, pmu_seen_welcome: true, pmu_theme: scheme }, local));
    await pg.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await pg.route('**/cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: STUB }));
    await pg.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load' });
    await pg.waitForFunction(() => typeof window.switchTab === 'function' && window.PLANS_OK === true,
      null, { timeout: 15000 }).catch(() => {});
    /* «خطتي» تنتظر ترم التسجيل الجاي من حالة الموقع */
    await pg.waitForFunction(n => typeof MON_STATE !== 'undefined' && MON_STATE && MON_STATE.nextRegTerm === n,
      NEXT, { timeout: 8000 }).catch(() => {});
    await pg.evaluate(() => { switchTab('plan'); renderPlan() }).catch(() => {});
    await pg.waitForTimeout(500);
    return { pg, ctx };
  };
  const read = pg => pg.evaluate(() => {
    const T = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
    const card = [...document.querySelectorAll('#planSemesters .pc')]
      .find(el => T(el.querySelector('.pc-code')).startsWith('MEEN 3322'));
    const off = card ? card.querySelector('.pc-off') : null;
    return {
      term: typeof planTermCode === 'function' ? planTermCode() : null,
      card: !!card, off: off ? off.className + '|' + T(off) : '',
      codes: [...document.querySelectorAll('#sugList .sug-item .sug-code')].map(T),
      note: T(document.querySelector('#sugList .sug-note.off'))
    };
  }).catch(e => ({ err: String(e) }));

  for (const [k, scheme] of [['MEEN', 'dark'], ['MEEN_OLD', 'light']]) {
    const ver = k === 'MEEN' ? 'الجديدة' : 'القديمة';
    const done = yr12(k), g = {};
    done.forEach(c => { g[c] = 'A' });
    const { pg, ctx } = await open({ pmu_major: 'MEEN', pmu_plan_ver: k === 'MEEN' ? 'new' : 'old',
      pmu_completed: done, pmu_grades: g }, scheme);
    const r = await read(pg);
    ok(r.term === NEXT, `[${ver}·${scheme}] «خطتي» تخطّط لربيع 2026/2027 — ${r.term}`);
    ok(r.card && /^pc-off none\|/.test(r.off) && /ما تُطرح في ربيع 2026\/2027/.test(r.off) && /ترجع خريف 2027\/2028/.test(r.off),
      `[${ver}·${scheme}] **بطاقة Thermodynamics II: «🚫 ما تُطرح في ربيع 2026/2027 — ترجع خريف 2027/2028»** — «${r.off}»`);
    ok(Array.isArray(r.codes) && r.codes.length > 0 && !r.codes.includes('MEEN 3322'),
      `[${ver}·${scheme}] **وما تنقترح للربيع** — ${(r.codes || []).join(', ')}`);
    ok(/MEEN 3322 Thermodynamics II/.test(r.note || '') && /ترجع خريف 2027\/2028/.test(r.note || ''),
      `[${ver}·${scheme}] **وسطر «تقدر تاخذها، بس ما تُطرح» يسمّيها ومتى ترجع** — «${(r.note || '').slice(0, 220)}»`);
    if (shots) {
      await pg.evaluate(() => { const n = document.querySelector('#sugList .sug-note.off');
        if (n) { n.scrollIntoView({ block: 'center' }) } }).catch(() => {});
      await pg.waitForTimeout(250);
      await pg.screenshot({ path: path.join(shots, `meen-offer-sug-${scheme}.png`) });
      await pg.evaluate(() => { const c = [...document.querySelectorAll('#planSemesters .pc')]
        .find(el => ((el.querySelector('.pc-code') || {}).textContent || '').trim().startsWith('MEEN 3322'));
        if (c) { const b = c.closest('.sem-block'); if (b) b.classList.add('open');   /* الترم مطوي افتراضياً */
          c.scrollIntoView({ block: 'center' }) } }).catch(() => {});
      await pg.waitForTimeout(250);
      await pg.screenshot({ path: path.join(shots, `meen-offer-card-${scheme}.png`) });
    }
    await ctx.close();
  }

  eq(ERRS, [], 'بلا أخطاء JS في الصفحة');
  await browser.close();
  server.close();
  done();
})().catch(e => {
  console.log('  ✗ انهار: ' + (e && e.message || e));
  fail++;
  done();
});
