/* التسجيل المبكر للربيع — إيميل القبول والتسجيل «Online Early Registration for Spring Semester 2026/2027»
   (٣٠ نوفمبر ٢٠٢٦، صوّره محمد): يبدأ 6 ديسمبر 2026، **أونلاين من بانر وحده**، بأيام المستويات:
     المسائي (دوام جزئي — كل المستويات) والدراسات العليا 6 ديسمبر · فريشمان 7 · سوفومور 8 · جونيور 9 · سينيور 10
   ومعه: ساعاتك المسجّلة هالترم **تنحسب مكتسبة** في تحديد مستواك · override/overload ما تنفع في المبكر (في تأكيد
   التسجيل) · معدل تحت 2.0 يحتاج ALT PIN من المرشد · جدول التحضيري ينزل في بانر 14 يناير 2027.

   كان الموقع يحسب تسجيل الربيع في يناير وبس:
   ١) لا نافذة مراقبة في ديسمبر — «راقب» مقفلة والدورة ما تفحص، والطلاب يسجّلون فعلاً.
   ٢) بطاقة «تواريخ التسجيل» بأيام الخريف (مخفية من أغسطس)، وتفاصيلها تقول «ما فيه تسجيل مبكر هذا الترم».
   ٣) مستواك من المكتسبة وحدها — والجامعة تحسب المسجّلة هالترم، فطالب 53 + 17 مسجّلة يطلع سوفومور (8 ديسمبر)
      وهو جونيور (9 ديسمبر). ومستوى ثبّته بيده في الخريف يبقى للأبد.
   ٤) الشراء في آخر أيام نافذة (lateDays) يروح للترم اللي بعده — في نافذة ديسمبر كان بيبيع **الصيفي** والتسجيل
      الأساسي (يناير) قدّام. ونفسها كامنة في التسجيل المبكر للصيفي (أبريل يبيع الخريف).
   ٥) أول شاشة (defaultTab) «البحث» من أول يوم مستوى لآخر إضافة متصلة — مع ديسمبر صارت البحث وقت النهائيات كلها.

   node tests/test-early-reg.js [server.js] [pmu-schedule.html] */
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const PAGE = path.resolve(process.argv[3] || path.join(path.dirname(SRV), 'pmu-schedule.html'));
const SHARED = path.join(path.dirname(SRV), 'shared', 'plans.js');

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++ } else { fail++; console.log('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const done = () => { console.log(`\nالتسجيل المبكر للربيع: ${pass} نجحت · ${fail} فشلت`); process.exit(fail ? 1 : 0) };

const src = fs.readFileSync(SRV, 'utf8');
const SL = src.split('\n');
const grab = name => { const i = SL.findIndex(x => x.startsWith('function ' + name + '('));
  const j = SL.findIndex((x, n) => n > i && x === '}'); return i >= 0 && j > i ? SL.slice(i, j + 1).join('\n') : '' };
const ci = src.indexOf('const ACAD_CAL = ['), cj = src.indexOf('\n];', ci);
const CAL = new Function(src.slice(ci, cj + 3) + '; return ACAD_CAL;')();
const wm = /const MONITOR_WINDOWS = (\[[\s\S]*?\n\]);/.exec(src);
const WINDOWS = wm ? vm.runInNewContext('(' + wm[1] + ')') : [];
delete require.cache[require.resolve(SHARED)];
const P = require(SHARED);
const R = P.REG_CAL || {};

/* ═══ ١) البيانات = الإيميل ═══ */
ok(CAL.some(x => x.term === '202720' && x.t === 'reg' && x.s === '2026-12-06' && x.e === '2026-12-10' && x.ar && x.en),
  '**التقويم: التسجيل المبكر للربيع 6–10 ديسمبر** (فترة تسجيل بترمها) — «مواعيد تهمك» والمساعد منه');
ok(CAL.some(x => x.term === '202720' && x.t === 'reg' && x.s === '2027-01-10' && x.e === '2027-01-14'),
  'وفترة تسجيل يناير باقية كما في التقويم الرسمي');
ok(WINDOWS.some(w => w.from === '2026-12-06' && w.to === '2026-12-10' && w.term === '202720'),
  '**نافذة مراقبة 6–10 ديسمبر لترم الربيع** — «راقب» تنفتح والدورة تفحص وقت التسجيل المبكر');
ok(WINDOWS.every((w, i) => i === 0 || w.from > WINDOWS[i - 1].to), 'والنوافذ مرتّبة وما تتداخل (nextWindow يقرأ أولها)');

eq(R.term, '202720', '**بطاقة «تواريخ التسجيل» صارت للربيع** (REG_CAL.term)');
eq(R.hideAfter, '2026-12-10', 'وتختفي بعد آخر يوم في جدول المستويات (سينيور 10 ديسمبر)');
eq((R.rows || []).map(r => [r.k, r.d]),
  [['eve', '2026-12-06'], ['fr', '2026-12-07'], ['so', '2026-12-08'], ['jr', '2026-12-09'], ['sr', '2026-12-10']],
  '**أيام المستويات كما في الإيميل وبترتيبها** — الفريشمان أول (الخريف كان السينيور أول)');
const K = Object.fromEntries((R.rows || []).map(r => [r.k, r]));
eq(['fr', 'so', 'jr', 'sr'].map(k => (K[k] || {}).min), [0, 30, 60, 90], 'وحدود الساعات 0 · 30 · 60 · 90');
ok(K.eve && /مسائي/.test(K.eve.ar) && /عليا/.test(K.eve.ar) && /Evening/.test(K.eve.en) && /Graduate/.test(K.eve.en)
  && !/تحضيري|Prep/.test(K.eve.ar + K.eve.en) && !K.eve.prep,
  '**صف 6 ديسمبر: المسائي والدراسات العليا — والتحضيري مو منهم** (جدولهم ينزل في بانر) — ' + (K.eve && K.eve.ar));
ok(R.prep && R.prep.d === '2027-01-14' && /بانر/.test(R.prep.ar || '') && /Banner/.test(R.prep.en || ''),
  '**التحضيري: جدولك ينزل في بانر 14 يناير 2027** — ' + JSON.stringify(R.prep));
const nAr = (R.notes || []).map(n => n.ar).join(' | '), nEn = (R.notes || []).map(n => n.en).join(' | ');
ok(/بانر/.test(nAr) && /override/i.test(nAr) && /ALT PIN/.test(nAr) && /مسجّل/.test(nAr),
  '**ملاحظات الإعلان في البيانات**: بانر وحده · override في التأكيد · ALT PIN · المسجّلة تنحسب — ' + nAr.slice(0, 160));
ok((R.notes || []).length >= 4 && (R.notes || []).every(n => n.ar && n.en) && /Banner/.test(nEn), 'وكل ملاحظة بالعربي والإنجليزي');
ok(!/[٠-٩]/.test(JSON.stringify(R)), 'وبلا أرقام هندية');
ok(!/2026-08/.test(JSON.stringify(R)), 'ولا أثر لأيام الخريف');

/* ═══ ٢) منطق السيرفر: النافذة · فاصل يوم التسجيل · ترم الشراء ═══ */
let D = '2026-11-30';
const ctx = { Date, Math, Number, String, JSON, Object, Array, Set, Map, console: { log() {} },
  MONITOR_WINDOWS: WINDOWS, ACAD_CAL: CAL, WINDOW_OVERRIDE: null, HOT_ADD: null,
  PRICING: { lateDays: 3 }, riyadhDate: () => D, activeTerm: () => (D < '2026-12-31' ? '202710' : D < '2027-06-10' ? '202720' : '202730'),
  termEndApprox: () => '2099-01-01T00:00:00Z' };
vm.createContext(ctx);
let fnOk = true;
for (const f of ['nextTerm', 'windowList', 'currentWindow', 'nextWindow', 'payTermNow', 'windowGaps', 'hotDay']) {
  const c = grab(f);
  if (!c) { fnOk = false; ok(false, `الدالة ${f} موجودة`); continue }
  try { vm.runInContext(c, ctx) } catch (e) { fnOk = false; ok(false, `${f} تنقرأ — ${e.message}`) }
}
const at = (d, fn) => { D = d; try { return fn() } catch (e) { return { err: String(e).slice(0, 120) } } };
if (fnOk) {
  const nw = at('2026-11-30', () => ctx.nextWindow());
  ok(nw && nw.from === '2026-12-06' && nw.term === '202720',
    '**30 نوفمبر: النافذة الجاية 6 ديسمبر** (تذكير «المراقبة موقوفة» يبدأ قبلها بثلاثة أيام) — ' + JSON.stringify(nw));
  const cw = at('2026-12-07', () => ctx.currentWindow());
  ok(cw && cw.from === '2026-12-06' && cw.term === '202720', '**7 ديسمبر: داخل نافذة الربيع** — ' + JSON.stringify(cw));
  ok(at('2026-12-11', () => !ctx.currentWindow() && (ctx.nextWindow() || {}).from === '2027-01-10'),
    '11 ديسمبر: برّا النوافذ، والجاية يناير');
  eq(at('2026-11-30', () => ctx.windowGaps('2026-11-30')), [], 'وكل فترة تسجيل في التقويم تغطيها نافذة (لا إنذار «نوافذ ناقصة»)');
  eq(['2026-12-05', '2026-12-06', '2026-12-08', '2026-12-10', '2026-12-11'].map(d => !!ctx.hotDay(d)),
    [false, true, true, true, false], '**أيام التسجيل المبكر فاصلها دقيقتان** (قرار محمد: أيام التسجيل نفسها)');

  const pt = d => at(d, () => { const r = ctx.payTermNow(); return [r.term, r.late] });
  eq(pt('2026-12-09'), ['202720', false],
    '**الشراء آخر نافذة ديسمبر للربيع** — كان بيروح للصيفي (lateDays) والتسجيل الأساسي يناير قدّام');
  eq(pt('2026-12-07'), ['202720', false], 'وأول النافذة كذلك');
  eq(pt('2027-01-20'), ['202730', true], 'وآخر نافذة يناير (آخر نافذة لترمه) للترم الجاي كما كان');
  eq(pt('2027-04-14'), ['202730', false], '**والتسجيل المبكر للصيفي (أبريل) للصيفي** — كان بيبيع الخريف والتأكيد يونيو قدّام');
  eq(pt('2027-06-21'), ['202810', true], 'وآخر تأكيد الصيفي للترم الجاي كما كان');
  eq(pt('2026-12-15'), ['202720', true], 'وبرّا النوافذ: ترم النافذة الجاية كما كان');
}

/* ═══ ٣) الصفحة ═══ */
(async () => {
  let chromium;
  try { ({ chromium } = require('playwright')) } catch (e) { ok(false, 'Playwright مو مثبّت'); return done() }
  const calJs = 'window.ACAD_CAL=' + JSON.stringify(CAL) + ';';
  const server = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(PAGE)) }
    if (u === '/calendar.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(calJs) }
    if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(fs.readFileSync(SHARED)) }
    if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(u === '/api/monitor-status'
      ? { term: '202710', regTerm: '202710', nextRegTerm: '202720', canWatch: false, env: 'prod', build: '"x"' }
      : { success: true, courses: [] }));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await chromium.launch();
  const SUPA = 'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from:()=>({select(){return this},eq(){return this},order(){return this},limit(){return this},then:(f)=>f({data:[],error:null})}),channel:()=>({on(){return this},subscribe(){return this}}),storage:{from:()=>({list:async()=>({data:[],error:null})})}})};';
  const ERRS = [];
  /* طالب ميكانيكال: خلّص السنة الأولى والترم الأول من الثانية (53 ساعة) ومسجّل الترم الثاني منها هالترم (17) */
  const sems = id => (P.PLANS.MEEN.sems.find(s => s.id === id) || { courses: [] }).courses;
  const doneCodes = ['F1', 'F2', 'S1'].flatMap(id => sems(id).map(c => c.c));
  const grades = Object.fromEntries(doneCodes.map(c => [c, 'B']));
  const taking = sems('S2').map((c, i) => ({ crn: String(20100 + i), courseCode: c.c, courseTitle: c.n, section: '101',
    courseDate: 'UTR', courseTiming: '0800 - 0850', instructor: 'Doe, John', room: 'M-A101', status: 'OPEN' }));
  const STUDENT = { pmu_major: 'MEEN', pmu_plan_ver: 'new', pmu_completed: doneCodes, pmu_grades: grades,
    pmu_schedules: [taking, [], []], pmu_slot: '0' };
  const openAt = async (iso, local, theme) => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme || 'dark' });
    const p = await c.newPage();
    p.on('pageerror', e => ERRS.push(String(e).slice(0, 160)));
    await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await p.route('**/cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: SUPA }));
    await p.addInitScript(([t, th, loc]) => {
      const F = Date.parse(t), RD = Date;
      window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [F])) } static now() { return F } };
      try {
        if (sessionStorage.getItem('seeded')) return;
        sessionStorage.setItem('seeded', '1');
        localStorage.setItem('theme', th); localStorage.setItem('pmu_seen_guide', 'true');
        for (const k in loc) localStorage.setItem(k, JSON.stringify(loc[k]));
      } catch (e) {}
    }, [iso, theme || 'dark', local || {}]);
    await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await p.waitForFunction(() => typeof renderRegCal === 'function' && window.PLANS_OK === true, null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(400);
    p.c = c;
    return p;
  };
  const readReg = p => p.evaluate(() => {
    switchTab('sched'); renderRegCal();
    const card = document.getElementById('regCard');
    const T = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
    const more = document.getElementById('regMore');
    return { on: !!card && card.classList.contains('on'), sub: T(document.getElementById('regSub')),
      rows: [...document.querySelectorAll('#regBody .reg-row')].map(r => ({ name: T(r.querySelector('.reg-name')),
        date: T(r.querySelector('.reg-date')), me: r.classList.contains('me') })),
      why: T(document.querySelector('#regBody .reg-why')), more: T(more),
      pin: localStorage.getItem('pmu_reg_level') };
  }).catch(e => ({ err: String(e).slice(0, 160) }));

  /* ── أ) 30 نوفمبر: البطاقة للربيع ومستواه بالمسجّلة ── */
  for (const theme of ['dark', 'light']) {
    const p = await openAt('2026-11-30T09:00:00+03:00', STUDENT, theme);
    const v = await readReg(p);
    ok(v.on, `[${theme}] **بطاقة «تواريخ التسجيل» ظاهرة في «جدولي» قبل التسجيل المبكر**`);
    ok(/التسجيل المبكر/.test(v.sub || '') && /الترم الثاني 2026–2027/.test(v.sub || ''), `[${theme}] وعنوانها للربيع — «${v.sub}»`);
    const rows = v.rows || [];
    ok(rows.length === 5 && /^6 /.test(rows[0].date) && /^7 /.test(rows[1].date) && /^10 /.test(rows[4].date)
      && rows.every(r => /ديسمبر/.test(r.date)) && /فريشمان/.test(rows[1].name) && /سينيور/.test(rows[4].name),
      `[${theme}] **الصفوف: 6 مسائي وعليا · 7 فريشمان … 10 سينيور** — ${rows.map(r => r.date + ' ' + r.name.slice(0, 18)).join(' | ')}`);
    const me = rows.filter(r => r.me);
    ok(me.length === 1 && /جونيور/.test(me[0].name) && /^9 ديسمبر/.test(me[0].date) && /بعد 9 أيام/.test(me[0].date),
      `[${theme}] **مستواه جونيور (53 مكتسبة + 17 مسجّلة = 70) — 9 ديسمبر بعد 9 أيام** (كان سوفومور 8 ديسمبر) — ${JSON.stringify(me)}`);
    ok(/70/.test(v.why || '') && /53/.test(v.why || '') && /17/.test(v.why || '') && /مسجّلة/.test(v.why || ''),
      `[${theme}] وسطر الحساب يقول من وين: المكتسبة والمسجّلة هالترم — «${v.why}»`);
    ok(/بانر/.test(v.more || '') && /ALT PIN/.test(v.more || '') && /14 يناير/.test(v.more || '') && /override/i.test(v.more || ''),
      `[${theme}] **التفاصيل من الإعلان**: بانر وحده · ALT PIN · override · التحضيري 14 يناير — «${(v.more || '').slice(0, 200)}»`);
    ok(!/ما فيه تسجيل مبكر/.test(v.more || '') && !/أغسطس/.test(v.more || ''),
      `[${theme}] **ولا «ما فيه تسجيل مبكر هذا الترم» ولا أغسطس** (كانت مكتوبة في الصفحة للخريف)`);
    ok(/17 يناير/.test(v.more || ''), `[${theme}] والحذف والإضافة 17 يناير`);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth).catch(() => 99);
    ok(over <= 1, `[${theme}] بلا تمرير أفقي على 390 — ${over}`);
    if (process.env.SHOT_DIR) {
      await p.evaluate(() => { toggleRegMore(); const c = document.getElementById('regCard');
        if (c) { c.scrollIntoView({ block: 'start' }); window.scrollBy(0, -120) } }).catch(() => {});
      await p.waitForTimeout(250);
      await p.screenshot({ path: path.join(process.env.SHOT_DIR, `early-reg-${theme}.png`) });
    }
    if (theme === 'dark') {
      /* «مواعيد تهمك» فيها التسجيل المبكر بعد 6 أيام */
      const cal = await p.evaluate(() => { renderCalendar();
        return [...document.querySelectorAll('#calBody .cal-row')].map(r => r.textContent.replace(/\s+/g, ' ').trim()) }).catch(() => []);
      ok(cal.some(t => /التسجيل المبكر/.test(t) && /بعد 6 أيام/.test(t)),
        '**«مواعيد تهمك»: التسجيل المبكر بعد 6 أيام** — ' + (cal.find(t => /تسجيل/.test(t)) || ''));
      /* الإنجليزي */
      await p.evaluate(() => { LANG = 'en'; applyLang() }).catch(() => {});
      const en = await readReg(p);
      ok(/Early registration/i.test(en.sub || '') && (en.rows || []).some(r => r.me && /Junior/.test(r.name))
        && /Banner/.test(en.more || ''), '[en] بالإنجليزي: العنوان والمستوى والتفاصيل — ' + en.sub);
    }
    await p.c.close();
  }

  /* ── ب) مستوى ثبّته بيده في الخريف ما يغلب الربيع، والجديد يثبت لترمه ── */
  {
    const p = await openAt('2026-11-30T09:00:00+03:00', Object.assign({ pmu_reg_level: 'so' }, STUDENT));
    let v = await readReg(p);
    ok((v.rows || []).some(r => r.me && /جونيور/.test(r.name)),
      '**مستوى مثبّت من قبل (الخريف) ما ينطبق على الربيع** — يرجع للحساب: جونيور — ' + JSON.stringify((v.rows || []).filter(r => r.me)));
    await p.evaluate(() => pickRegLevel('sr')).catch(() => {});
    v = await readReg(p);
    ok((v.rows || []).some(r => r.me && /سينيور/.test(r.name)) && /202720/.test(v.pin || ''),
      'وتثبيته الحين ينحفظ لترم الربيع — ' + v.pin);
    await p.reload({ waitUntil: 'load' });
    await p.waitForFunction(() => typeof renderRegCal === 'function' && window.PLANS_OK === true, null, { timeout: 15000 }).catch(() => {});
    v = await readReg(p);
    ok((v.rows || []).some(r => r.me && /سينيور/.test(r.name)), 'وبعد إعادة التحميل يبقى');
    await p.c.close();
  }

  /* ── ج) بعد آخر يوم: البطاقة تختفي ── */
  {
    const p = await openAt('2026-12-11T09:00:00+03:00', STUDENT);
    ok((await readReg(p)).on === false, '11 ديسمبر: بطاقة أيام المستويات اختفت (التسجيل مفتوح للكل)');
    await p.c.close();
  }

  /* ── د) أول شاشة: البحث وقت التسجيل وحده — لا من 6 ديسمبر لين 21 يناير متصلة ── */
  {
    const want = [['2026-11-30', 'today'], ['2026-12-07', 'search'], ['2026-12-10', 'search'], ['2026-12-15', 'today'],
      ['2026-12-25', 'today'], ['2027-01-12', 'search'], ['2027-01-19', 'search'], ['2027-01-25', 'today']];
    const got = [];
    for (const [d] of want) {
      const p = await openAt(d + 'T09:00:00+03:00', {});
      got.push([d, await p.evaluate(() => defaultTab()).catch(() => 'err')]);
      await p.c.close();
    }
    eq(got, want, '**أول شاشة: «البحث» أيام التسجيل المبكر وتسجيل يناير والإضافة — و«اليوم» وقت الدراسة والنهائيات بينها**');
  }

  eq(ERRS, [], 'بلا أخطاء JS في الصفحة');
  await browser.close();
  server.close();
  done();
})().catch(e => { ok(false, 'انهار: ' + (e && e.message || e)); done() });
