/* «هذا ترم التسجيل القادم» تحت قائمة الترم — لقاها محمد (١ ديسمبر ٢٠٢٦، قبل التسجيل المبكر للربيع بخمسة أيام):
   صوّر البحث على «Spring Semester 2026/2027» وتحته «هذا الترم الحالي»، وقال «المفروض مكتوب هذا ترم التسجيل القادم».
   السبب: البحث يفتح على ترم الدراسة برّا النوافذ، والربيع ما له سطر أصلاً — فغيّر «الترم النشط» من اللوحة للربيع
   عشان يفتح البحث عليه. و«الترم النشط» هو **ترم الدراسة**: «اليوم» والغياب والمواعيد والنهائيات تتبعه، فصار غياب
   الخريف ما يطلع للطلاب قبل نهائياته بأيام.

   صار: ترم التسجيل الجاي (nextRegTerm من السيرفر — نفس «خطتي» والمساعد) له سطره: «📅 هذا ترم التسجيل القادم — التسجيل
   يبدأ 6 ديسمبر» (ووقت فترته «مفتوح لين …»)، و**البحث يفتح عليه قبل فترة تسجيله بأسبوع وطولها** — حتى لو المراقبة
   موقوفة (كان «وقت التسجيل» = الجرس مفتوح وبس). وترم الدراسة يبقى «هذا الترم الحالي»، و«تبديل الترم» في اللوحة يقول إنه
   ترم الدراسة.

   node tests/test-term-next.js [server.js] [pmu-schedule.html] [admin.html] */
const fs = require('fs');
const path = require('path');
const http = require('http');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const PAGE = path.resolve(process.argv[3] || path.join(path.dirname(SRV), 'pmu-schedule.html'));
const ADMIN = path.resolve(process.argv[4] || path.join(path.dirname(SRV), 'admin.html'));
const SHARED = path.join(path.dirname(SRV), 'shared', 'plans.js');

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++ } else { fail++; console.log('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const done = () => { console.log(`\nترم التسجيل القادم في البحث: ${pass} نجحت · ${fail} فشلت`); process.exit(fail ? 1 : 0) };

const src = fs.readFileSync(SRV, 'utf8');
const ci = src.indexOf('const ACAD_CAL = ['), cj = src.indexOf('\n];', ci);
const CAL = new Function(src.slice(ci, cj + 3) + '; return ACAD_CAL;')();
const calJs = 'window.ACAD_CAL=' + JSON.stringify(CAL) + ';';

/* اللوحة: «تبديل الترم» يقول إنه ترم الدراسة وش يتبعه — كان «الترم النشط (10 خريف · 20 ربيع · 30 صيف)» وبس */
{
  const adm = fs.readFileSync(ADMIN, 'utf8');
  const m = /async function setTerm\(\)\{[\s\S]*?\n\}/.exec(adm);
  const body = m ? m[0] : '';
  ok(/ترم الدراسة/.test(body) && /الغياب/.test(body) && /النهائيات/.test(body) && /التسجيل/.test(body),
    '**«تبديل الترم» في اللوحة يقول إنه ترم الدراسة** (اليوم · الغياب · النهائيات) وإن البحث يفتح على ترم التسجيل لحاله');
}

(async () => {
  let chromium;
  try { ({ chromium } = require('playwright')) } catch (e) { ok(false, 'Playwright مو مثبّت'); return done() }
  let STATUS = {};
  const server = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(PAGE)) }
    if (u === '/calendar.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(calJs) }
    if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(fs.readFileSync(SHARED)) }
    if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(u === '/api/monitor-status' ? STATUS : { success: true, courses: [] }));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await chromium.launch();
  const SUPA = 'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from:()=>({select(){return this},eq(){return this},order(){return this},limit(){return this},then:(f)=>f({data:[],error:null})}),channel:()=>({on(){return this},subscribe(){return this}}),storage:{from:()=>({list:async()=>({data:[],error:null})})}})};';
  const ERRS = [];
  /* حالة السيرفر كما يرجّعها /api/monitor-status في يوم بعينه (ترم الدراسة الخريف) */
  const st = (o) => Object.assign({ term: '202710', regTerm: '202710', nextRegTerm: '202720', canWatch: false,
    window: null, env: 'prod', build: '"x"' }, o || {});
  const openAt = async (iso, status, theme) => {
    STATUS = status;
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme || 'dark' });
    const p = await c.newPage();
    p.on('pageerror', e => ERRS.push(String(e).slice(0, 160)));
    await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await p.route('**/cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: SUPA }));
    await p.addInitScript(([t, th]) => {
      const F = Date.parse(t), RD = Date;
      window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [F])) } static now() { return F } };
      try { localStorage.setItem('theme', th); localStorage.setItem('pmu_seen_guide', 'true') } catch (e) {}
    }, [iso, theme || 'dark']);
    await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await p.waitForFunction(() => typeof syncTermSelect === 'function' && typeof MON_STATE !== 'undefined' && !!MON_STATE,
      null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(300);
    p.c = c;
    return p;
  };
  /* القائمة كما يشوفها الطالب: المختار وسطره، وسطر كل ترم لو اختاره */
  const read = p => p.evaluate(() => {
    const sel = document.getElementById('term'), h = document.getElementById('termHint');
    const def = sel.value, line = v => { sel.value = v; termHint(); return h.className.includes('hide') ? '' : h.textContent.trim() };
    const out = { def, defHint: line(def), fall: line('202710'), spring: line('202720'), summer: line('202730') };
    sel.value = def; termHint();
    return out;
  }).catch(e => ({ err: String(e).slice(0, 160) }));

  /* ── ١ ديسمبر: التسجيل المبكر بعد خمسة أيام ── */
  for (const theme of ['dark', 'light']) {
    const p = await openAt('2026-12-01T09:00:00+03:00', st(), theme);
    const v = await read(p);
    eq(v.def, '202720', `[${theme}] **قبل التسجيل المبكر بخمسة أيام: البحث يفتح على الربيع** (ترم التسجيل الجاي)`);
    ok(/هذا ترم التسجيل القادم/.test(v.spring || '') && /6 ديسمبر/.test(v.spring || '') && /يبدأ/.test(v.spring || ''),
      `[${theme}] **وتحته «📅 هذا ترم التسجيل القادم — التسجيل يبدأ 6 ديسمبر»** — «${v.spring}»`);
    ok(/هذا الترم الحالي/.test(v.fall || '') && !/قادم/.test(v.fall || ''), `[${theme}] والخريف «هذا الترم الحالي» كما كان — «${v.fall}»`);
    eq(v.summer, '', `[${theme}] والصيفي بلا سطر`);
    const fit = await p.evaluate(() => { const r = document.getElementById('termHint').getBoundingClientRect();
      return { w: Math.round(r.width), over: document.documentElement.scrollWidth - innerWidth } }).catch(() => ({ over: 99 }));
    ok(fit.over <= 1, `[${theme}] بلا تمرير أفقي على 390`);
    if (process.env.SHOT_DIR) {
      await p.evaluate(() => { try { switchTab('search') } catch (e) {}
        const s = document.querySelector('.search-card'); if (s) s.scrollIntoView({ block: 'start' }) }).catch(() => {});
      await p.waitForTimeout(500);
      await p.screenshot({ path: path.join(process.env.SHOT_DIR, `term-next-${theme}.png`) });
    }
    if (theme === 'dark') {
      await p.evaluate(() => { LANG = 'en'; applyLang() }).catch(() => {});
      const en = await read(p);
      ok(/upcoming registration term/i.test(en.spring || '') && /6 Dec/.test(en.spring || ''),
        '[en] «This is the upcoming registration term — registration starts 6 Dec» — ' + en.spring);
    }
    await p.c.close();
  }

  /* ── «ابحث عنها» من «خطتي» يروح لترم التسجيل الجاي كذلك (المقترح له) ── */
  {
    const p = await openAt('2026-12-01T09:00:00+03:00', st());
    const t = await p.evaluate(() => { searchIn('MEEN 3311'); return document.getElementById('term').value }).catch(() => 'err');
    eq(t, '202720', '«ابحث عنها» قبل التسجيل: على الربيع — المقترح في «خطتي» له');
    await p.c.close();
  }

  /* ── ٢٠ نوفمبر: التسجيل بعيد (١٦ يوم) — البحث على ترم الدراسة، والربيع بسطره لو اختاره ── */
  {
    const p = await openAt('2026-11-20T09:00:00+03:00', st());
    const v = await read(p);
    eq(v.def, '202710', '٢٠ نوفمبر: البحث يفتح على ترم الدراسة (التسجيل بعد ١٦ يوم)');
    ok(/هذا ترم التسجيل القادم/.test(v.spring || '') && /6 ديسمبر/.test(v.spring || ''),
      'والربيع لو اختاره: «هذا ترم التسجيل القادم — التسجيل يبدأ 6 ديسمبر» — ' + v.spring);
    await p.c.close();
  }

  /* ── ٨ ديسمبر وسط التسجيل المبكر: المراقبة موقوفة (الجرس مقفول) — البحث يفتح على الربيع برضه ── */
  {
    const win = { from: '2026-12-06', to: '2026-12-10', term: '202720' };
    let p = await openAt('2026-12-08T09:00:00+03:00', st({ regTerm: '202720', window: win, canWatch: false }));
    let v = await read(p);
    eq(v.def, '202720', '**وسط التسجيل المبكر والمراقبة موقوفة: البحث على الربيع** (كان ترم الدراسة — «وقت التسجيل» كان الجرس وبس)');
    ok(/هذا ترم التسجيل القادم/.test(v.spring || '') && /مفتوح/.test(v.spring || '') && /10 ديسمبر/.test(v.spring || ''),
      'وسطره «التسجيل مفتوح لين 10 ديسمبر» — ' + v.spring);
    await p.c.close();
    /* والمراقبة شغّالة: سطر «مفتوح للتسجيل» كما كان */
    p = await openAt('2026-12-08T09:00:00+03:00', st({ regTerm: '202720', window: win, canWatch: true }));
    v = await read(p);
    ok(v.def === '202720' && /المفتوح للتسجيل/.test(v.spring || ''), 'والجرس مفتوح: «✅ هذا الترم المفتوح للتسجيل» كما كان — ' + v.spring);
    await p.c.close();
  }

  /* ── ١٥ ديسمبر: التسجيل المبكر خلص وتسجيل يناير بعد ٢٦ يوم — ترم الدراسة، والربيع «فترة التسجيل الجاية 10 يناير» ── */
  {
    const p = await openAt('2026-12-15T09:00:00+03:00', st());
    const v = await read(p);
    eq(v.def, '202710', '١٥ ديسمبر (النهائيات قدّام): البحث على ترم الدراسة');
    ok(/هذا ترم التسجيل القادم/.test(v.spring || '') && /فترة التسجيل الجاية تبدأ 10 يناير/.test(v.spring || ''),
      'والربيع: «فترة التسجيل الجاية تبدأ 10 يناير» (التسجيل المبكر خلص — «التسجيل يبدأ» تلخبط اللي سجّل) — ' + v.spring);
    await p.evaluate(() => { LANG = 'en'; applyLang() }).catch(() => {});
    const en = await read(p);
    ok(/next registration period starts 10 Jan/.test(en.spring || ''), '[en] «the next registration period starts 10 Jan» — ' + en.spring);
    await p.c.close();
  }

  /* ── ٥ يناير: تسجيل يناير بعد خمسة أيام — الربيع ── */
  {
    const p = await openAt('2027-01-05T09:00:00+03:00', st());
    eq((await read(p)).def, '202720', '٥ يناير: البحث على الربيع (التسجيل بعد خمسة أيام)');
    await p.c.close();
  }

  /* ── الصيفي: الدراسة ربيع، والتسجيل المبكر للصيفي ١١ أبريل وتأكيده ١٥ يونيو ── */
  {
    const spring = st({ term: '202720', regTerm: '202720', nextRegTerm: '202730' });
    let p = await openAt('2027-04-05T09:00:00+03:00', spring);
    let v = await read(p);
    eq(v.def, '202730', '٥ أبريل: البحث على الصيفي (التسجيل المبكر بعد ستة أيام)');
    ok(/هذا ترم التسجيل القادم — التسجيل يبدأ 11 أبريل/.test(v.summer || '') && /هذا الترم الحالي/.test(v.spring || ''),
      'والصيفي «التسجيل يبدأ 11 أبريل»، والربيع «هذا الترم الحالي» — ' + JSON.stringify([v.summer, v.spring]));
    await p.c.close();
    /* بين الفترتين الربيع شغّال شهرين: البحث يرجع لترم الدراسة (لا الصيفي متواصلاً) */
    p = await openAt('2027-04-25T09:00:00+03:00', spring);
    v = await read(p);
    eq(v.def, '202720', '٢٥ أبريل (الربيع شغّال، تأكيد الصيفي بعد ٥١ يوم): البحث على ترم الدراسة');
    ok(/فترة التسجيل الجاية تبدأ 15 يونيو/.test(v.summer || ''), 'والصيفي «فترة التسجيل الجاية تبدأ 15 يونيو» — ' + v.summer);
    await p.c.close();
  }

  /* ── بلا التقويم (/calendar.js ما وصل): كما كان — ترم الدراسة ولا وعد بتاريخ ── */
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage();
    STATUS = st();
    await p.route('**/calendar.js', r => r.fulfill({ status: 503, body: '' }));
    await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await p.route('**/cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: SUPA }));
    await p.addInitScript(t => { const F = Date.parse(t), RD = Date;
      window.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [F])) } static now() { return F } } },
      '2026-12-01T09:00:00+03:00');
    await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await p.waitForFunction(() => typeof syncTermSelect === 'function' && typeof MON_STATE !== 'undefined' && !!MON_STATE,
      null, { timeout: 15000 }).catch(() => {});
    const v = await read(p);
    ok(v.def === '202710' && /هذا ترم التسجيل القادم/.test(v.spring || '') && !/يبدأ|مفتوح/.test(v.spring || ''),
      'بلا التقويم: البحث على ترم الدراسة، والربيع «هذا ترم التسجيل القادم» بلا تاريخ — ' + JSON.stringify(v));
    await c.close();
  }

  eq(ERRS, [], 'بلا أخطاء JS في الصفحة');
  await browser.close();
  server.close();
  done();
})().catch(e => { ok(false, 'انهار: ' + (e && e.message || e)); done() });
