/* «🖨️ اطبع» في الآيفون — لقاها محمد (٢ ديسمبر ٢٠٢٦: «زر اطبع ما يشتغل اضغطه ما يصير شي» — من التطبيق المثبّت على الشاشة
   الرئيسية). التطبيق المثبّت (navigator.standalone) يتجاهل window.print(): لا لوح ولا حدث. Chromium على ٣٩٠، والآيفون مقلَّد:
   ١) سفاري والكمبيوتر: الطباعة من الضغطة نفسها (كانت بعد مؤقّت ٦٠ م.ث)، وما يطلع لوح.
   ٢) التطبيق المثبّت في الآيفون: ما ننادي الطباعة الميتة — يطلع لوح «🖨️ اطبع جدولك» بصورة الجدول (فاتحة، بالعربي من
      اليمين، وكل مادة بلون الورقة) و«📤 شارك أو اطبع» (الصورة وحدها — قائمة الآيفون فيها «طباعة») و«⬇️ احفظ الصورة».
   ٣) متصفح داخل تطبيق في الآيفون (تيليغرام) ما بدأ الطباعة خلال ثانيتين ⇒ نفس اللوح. وسفاري الآيفون (يرسل beforeprint) ⇒ لا.
   ٤) «🖨️ اطبعها» في لوح الاختبارات من التطبيق المثبّت: الصورة الفاتحة لقائمة المشاركة — لا طباعة ميتة تعلّق الصفحة.
   ٥) الصورة ترسم كل الحالات: تعارض · مادة بلا وقت · يوم سبت · الإنجليزي. والدليل يسمّي الزر.
   بيانات مخترعة بصيغة الجامعة.
   node tests/test-print-ios.js [مسار pmu-schedule.html] */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PAGE = path.resolve(process.argv[2] || path.join(__dirname, '..', 'pmu-schedule.html'));
const SHARED = path.join(path.dirname(PAGE), 'shared', 'plans.js');

let pass = 0, fail = 0;
const out = [];
const ok = (c, m) => { if (c) { pass++ } else { fail++; out.push('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const done = () => { out.forEach(l => console.log(l)); console.log(`\nالطباعة في الآيفون: ${pass} نجحت · ${fail} فشلت`); process.exit(fail ? 1 : 0) };

const C = (crn, code, title, sec, days, time, ins, room) => ({ crn, courseCode: code, courseTitle: title, section: sec,
  courseDate: days, courseTiming: time, instructor: ins, room, status: 'CLOSE', gender: 'M' });
const SCHED = [
  C('30011', 'MEEN 3311', 'Thermodynamics I', '101', 'MW', '0800 - 0915', 'Smith, John', 'M-CORE - G034'),
  C('30021', 'CHEM 1311', 'Chemistry for Engineers I', '101', 'UT', '0800 - 0915', 'Khan, Imran', 'M-SCI - 101'),
  C('30023', 'CHEM 1311', 'Chemistry for Engineers I LAB', '111', 'R', '1300 - 1550', 'Lee, Ann', 'M-SCI - L201'),
  C('30031', 'PHYS 1421', 'Physics for Engineers I', '101', 'MW', '0930 - 1045', 'Brown, Mark', 'M-SCI - 201'),
  C('30031', 'PHYS 1421', 'Physics for Engineers I', '101', 'R', '1000 - 1250', 'Lee, Ann', 'M-SCI - L105'),
  C('30061', 'UNIV 1311', 'Critical Think&#x27;g', '109', 'T', '1400 - 1515', 'Doe, Jane', 'M-CORE - F012'),
];
/* تعارض (نفس وقت الكيمياء) · مادة بلا وقت · محاضرة يوم السبت */
const SCHED_EDGE = SCHED.concat([
  C('30101', 'ENGL 1301', 'Technical & Professional Commun.', '101', 'UT', '0830 - 0945', 'Doe, Jane', 'M-CORE - F020'),
  C('30111', 'MEEN 4399', 'Senior Design Project', '101', '', 'TBA', '', ''),
  C('30121', 'UNIV 1211', 'Prof. Development and Competencies', '101', 'S', '0900 - 0950', 'Doe, Jane', 'M-CORE - F012'),
]);
const EXAMS = [
  { crn: '30011', code: 'MEEN 3311', title: 'Thermodynamics I', section: '101', instructor: 'Smith, John', building: 'M-CORE',
    room: 'F155', day: 'Sunday', date: 'Dec 20, 2026', hour: '12:00PM', gender: 'M' },
  { crn: '30021', code: 'CHEM 1311', title: 'Chemistry for Engineers I', section: '101', instructor: 'Khan, Imran', building: 'M-COE',
    room: 'F063', day: 'Monday', date: 'Dec 21, 2026', hour: '3:00PM', gender: 'M' },
];
const STATUS = { active: false, reason: 'offseason', env: 'prod', freeBeta: false, term: '202710', regTerm: '202710',
  nextRegTerm: '202720', canWatch: false, window: null, build: '"x"',
  plans: { termHalalas: 1900, pushoverHalalas: 1500, friendDiscountHalalas: 300, referrerCreditHalalas: 500, freeMonitors: 2, freeSchedules: 1 } };
const SUPA = 'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null}}),' +
  'onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},' +
  'from:()=>({select(){return this},eq(){return this},order(){return this},' +
  'limit(){return this},insert(){return this},delete(){return this},' +
  'update(){return {eq:async()=>({data:[],error:null})}},' +
  'then:(f)=>f({data:[],error:null})}),' +
  'channel:()=>({on(){return this},subscribe(){return this}}),' +
  'storage:{from:()=>({list:async()=>({data:[],error:null})})}})};';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1';

/* الطباعة كما تتصرّف في كل بيئة: dead = الآيفون المثبّت/متصفح داخل تطبيق (ولا شي) · safari = تبدأ وترسل beforeprint */
const PRINT_STUB = mode => {
  window.__PRINTS = [];
  window.print = () => {
    window.__PRINTS.push({ mode, sync: !!window.__IN_TAP });
    if (mode === 'safari') window.dispatchEvent(new Event('beforeprint'));
  };
};
const STANDALONE = () => { Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true }) };
const SHARE_STUB = () => {
  Object.defineProperty(navigator, 'canShare', { configurable: true, value: d => !!(d && d.files && d.files.length) });
  Object.defineProperty(navigator, 'share', { configurable: true, value: async d => {
    const f = d.files && d.files[0];
    window.__SHARED = { n: (d.files || []).length, type: f && f.type, name: f && f.name, size: f && f.size, text: d.text,
      png: f ? Array.from(new Uint8Array(await f.slice(0, 4).arrayBuffer())) : null };
  } });
};
const near = (a, b, d = 16) => Array.isArray(a) && Math.abs(a[0] - b[0]) <= d && Math.abs(a[1] - b[1]) <= d && Math.abs(a[2] - b[2]) <= d;

(async () => {
  let chromium = null;
  try { ({ chromium } = require('playwright')) } catch (e) {}
  if (!chromium) { ok(false, 'playwright متوفر'); return done() }
  const plansJs = fs.existsSync(SHARED) ? fs.readFileSync(SHARED) : Buffer.from('');
  const server = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    if (u === '/' || u === '/index.html') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(PAGE)) }
    if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(plansJs) }
    if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
    const send = j => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(j)) };
    if (u === '/api/monitor-status') return send(STATUS);
    if (u === '/api/finals') return send({ success: true, exams: EXAMS });
    if (u === '/api/courses') return send({ success: true, count: 0, courses: [] });
    send({});
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch();
  const BASE = `http://127.0.0.1:${server.address().port}/`;

  const open = async ({ ios = false, app = false, print = 'safari', share = false, sched = SCHED, lang = 'ar', theme = 'dark' } = {}) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, colorScheme: theme, acceptDownloads: true },
      ios ? { userAgent: IPHONE_UA, isMobile: true, hasTouch: true } : {}));
    if (app) await ctx.addInitScript(STANDALONE);
    if (share) await ctx.addInitScript(SHARE_STUB);
    await ctx.addInitScript(PRINT_STUB, print);
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await pg.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await pg.route('**/cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: SUPA }));
    await pg.addInitScript(([sch, lang]) => { try {
      if (localStorage.getItem('pmu_seen_guide')) return;
      localStorage.setItem('pmu_seen_guide', 'true'); localStorage.setItem('pmu_major', '"MEEN"');
      localStorage.setItem('pmu_schedules', JSON.stringify([sch, [], []])); localStorage.setItem('pmu_schedule', JSON.stringify(sch));
      localStorage.setItem('pmu_guestbar_off', String(Date.now())); localStorage.setItem('pmu_lang', JSON.stringify(lang));
    } catch (e) {} }, [sched, lang]);
    await pg.goto(BASE, { waitUntil: 'load' });
    await pg.waitForFunction(() => typeof window.switchTab === 'function', null, { timeout: 15000 }).catch(() => {});
    await pg.waitForTimeout(300);
    await pg.evaluate(l => { try { if (typeof setLang === 'function' && LANG !== l) setLang(l) } catch (e) {} switchTab('sched') }, lang).catch(() => {});
    await pg.waitForTimeout(200);
    return { ctx, pg, errs };
  };
  const run = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ err: String(e).slice(0, 160) }));
  /* ضغطة «🖨️ اطبع» نفسها — ونعرف هل الطباعة صارت داخلها (سفاري يرفضها بعد مؤقّت) */
  const pressPrint = pg => run(pg, () => {
    const b = [...document.querySelectorAll('button')].find(x => x.getAttribute('onclick') === 'printSchedule()');
    if (!b) return 'no-button';
    window.__IN_TAP = true; b.click(); window.__IN_TAP = false;
    return 'ok';
  });
  const sheet = pg => run(pg, () => {
    const ov = document.getElementById('piOv'), im = document.getElementById('piImg');
    return { open: !!(ov && ov.classList.contains('open')), img: im ? [im.naturalWidth, im.naturalHeight] : null,
      btns: ov ? [...ov.querySelectorAll('.fs-btns button')].map(b => b.textContent.trim()) : [],
      text: ov ? ov.innerText.replace(/\s+/g, ' ') : '' };
  });
  const waitImg = pg => pg.waitForFunction(() => { const im = document.getElementById('piImg'); return im && im.naturalWidth > 0 },
    null, { timeout: 8000 }).catch(() => {});
  /* بكسل من صورة اللوح بإحداثيات الرسم (قبل التكبير) */
  const PIX = (pg, pts) => run(pg, pts => {
    const im = document.getElementById('piImg');
    if (!im || !im.naturalWidth) return null;
    const k = im.naturalWidth / 1240, cv = document.createElement('canvas');
    cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
    return pts.map(([a, b]) => Array.from(x.getImageData(Math.round(a * k), Math.round(b * k), 1, 1).data));
  }, pts);

  /* ══ ١) سفاري والكمبيوتر: من الضغطة نفسها، وبلا لوح ══ */
  {
    const { ctx, pg, errs } = await open({ print: 'safari' });
    eq(await pressPrint(pg), 'ok', 'زر «🖨️ اطبع» في «جدولي»');
    const pr = await run(pg, () => window.__PRINTS);
    ok(Array.isArray(pr) && pr.length === 1 && pr[0].sync === true,
      '**الطباعة من الضغطة نفسها** (كانت بعد مؤقّت — سفاري يرفض الطباعة اللي ما طلعت من الضغطة) — ' + JSON.stringify(pr));
    await pg.waitForTimeout(2400);
    eq((await sheet(pg)).open, false, 'الكمبيوتر يطبع عادي — ما يطلع لوح الصورة');
    eq(errs, [], 'بلا أخطاء في الصفحة');
    await ctx.close();
  }

  /* ══ ٢) التطبيق المثبّت في الآيفون: صورة الجدول بدل طباعة ميتة ══ */
  for (const theme of ['dark', 'light']) {
    const { ctx, pg, errs } = await open({ ios: true, app: true, print: 'dead', share: true, theme });
    await pressPrint(pg);
    let S = await sheet(pg);
    ok(S.open, `[${theme}] **التطبيق المثبّت: يطلع لوح «🖨️ اطبع جدولك» على طول** (كان الزر ما يسوي شي)`);
    eq(await run(pg, () => window.__PRINTS.length), 0, `[${theme}] وما ننادي الطباعة الميتة`);
    await waitImg(pg);
    S = await sheet(pg);
    ok(S.img && S.img[0] === 1860 && S.img[1] > S.img[0], `[${theme}] **الصورة مرسومة** (عرض 1240 × 1.5، طولية مثل الورقة) — ` + JSON.stringify(S.img));
    ok(/التطبيق المثبّت على الآيفون ما يفتح الطباعة/.test(S.text) && /«طباعة»/.test(S.text) && /سفاري/.test(S.text),
      `[${theme}] اللوح يقول ليش ووش يسوي (اختر «طباعة» · أو سفاري) — ` + S.text.slice(0, 160));
    eq(S.btns, ['📤 شارك أو اطبع', '⬇️ احفظ الصورة'], `[${theme}] الأزرار: «📤 شارك أو اطبع» أولها`);
    /* الصورة: ورقة بيضاء · الشعار يمين (عربي) · مادة الإثنين بلون الورقة في مكانها */
    const px = await PIX(pg, [[8, 8], [1137, 74], [700, 415]]);     /* الشعار: مربّعه 1132–1184 وفي وسطه 🎓 — النقطة على الأزرق جنبه */
    ok(px && near(px[0], [255, 255, 255]), `[${theme}] **ورقة بيضاء دائماً** (للحبر) — ` + JSON.stringify(px && px[0]));
    ok(px && near(px[1], [47, 95, 232]), `[${theme}] الشعار في بداية السطر (اليمين بالعربي) — ` + JSON.stringify(px && px[1]));
    ok(px && near(px[2], [251, 238, 235], 10), `[${theme}] **ثرمو الإثنين ٨:٠٠ في عمودها ووقتها بلون الورقة** — ` + JSON.stringify(px && px[2]));
    const M = await run(pg, () => { const m = psModel(); return { cols: m.cols, crns: m.crns.map(c => c.crn), lo: m.lo, hi: m.hi } });
    eq(M, { cols: ['U', 'M', 'T', 'W', 'R'], crns: ['30011', '30021', '30023', '30031', '30061'], lo: 480, hi: 960 },
      `[${theme}] من حساب ورقة الطباعة نفسه: الأيام · كل CRN مرة (المحاضرة والمعمل بنفس الرقم) · الساعات`);
    /* المشاركة: الصورة وحدها */
    ok(await pg.click('#piShareBtn', { timeout: 4000 }).then(() => true, () => false), `[${theme}] «📤 شارك أو اطبع» ينضغط`);
    await pg.waitForFunction(() => window.__SHARED, null, { timeout: 4000 }).catch(() => {});
    const SH = await run(pg, () => window.__SHARED);
    ok(SH && SH.n === 1 && SH.type === 'image/png' && /^jadwalik-schedule-\d{6}\.png$/.test(SH.name || '') && SH.text === undefined &&
      JSON.stringify(SH.png) === '[137,80,78,71]',
      `[${theme}] **يشارك الصورة وحدها PNG** (بلا نص — قائمة الآيفون تطبعها) — ` + JSON.stringify(SH));
    ok(await pg.click('#piSheet .guide-close', { timeout: 3000 }).then(() => true, () => false) && !(await sheet(pg)).open,
      `[${theme}] ✕ يقفله`);
    eq(errs, [], `[${theme}] بلا أخطاء في الصفحة`);
    await ctx.close();
  }

  /* ══ بلا مشاركة في الجهاز: «⬇️ احفظ الصورة» أساسي وينزّل PNG ══ */
  {
    const { ctx, pg, errs } = await open({ ios: true, app: true, print: 'dead', share: false });
    await pressPrint(pg);
    await waitImg(pg);
    const S = await sheet(pg);
    eq(S.btns, ['⬇️ احفظ الصورة'], 'بلا مشاركة: «⬇️ احفظ الصورة» وحده');
    ok(/احفظها واطبعها/.test(S.text), 'ويقول احفظها واطبعها من «الصور»');
    const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 6000 }).catch(() => null),
      pg.click('#piSaveBtn', { timeout: 3000 }).catch(() => {})]);
    const p = dl ? await dl.path().catch(() => null) : null;
    const b = p ? fs.readFileSync(p) : Buffer.alloc(0);
    ok(!!dl && /^jadwalik-schedule-\d{6}\.png$/.test(dl.suggestedFilename()) && b.slice(0, 4).toString('hex') === '89504e47' && b.length > 30000,
      '**ينزّل الصورة PNG** — ' + (dl && dl.suggestedFilename()) + ' · ' + b.length);
    eq(errs, [], 'بلا أخطاء في الصفحة');
    await ctx.close();
  }

  /* ══ ٣) الآيفون بلا تثبيت: متصفح داخل تطبيق ما يطبع ⇒ اللوح · سفاري يطبع ⇒ لا ══ */
  {
    const { ctx, pg, errs } = await open({ ios: true, print: 'dead', share: true });
    await pressPrint(pg);
    const pr = await run(pg, () => window.__PRINTS);
    ok(pr.length === 1 && pr[0].sync, 'الآيفون بلا تثبيت: نجرّب الطباعة من الضغطة أول');
    eq((await sheet(pg)).open, false, 'وما يطلع اللوح على طول');
    await pg.waitForTimeout(2400);
    const S = await sheet(pg);
    ok(S.open && /الطباعة ما فتحت هنا/.test(S.text), '**ما بدأت الطباعة خلال ثانيتين (متصفح داخل تطبيق) ⇒ لوح الصورة** — ' + S.text.slice(0, 80));
    ok(!/سفاري وسجّل دخولك/.test(S.text), 'وجملة «افتحه في سفاري» للتطبيق المثبّت وحده');
    eq(errs, [], 'بلا أخطاء في الصفحة');
    await ctx.close();
  }
  {
    const { ctx, pg, errs } = await open({ ios: true, print: 'safari', share: true });
    await pressPrint(pg);
    await pg.waitForTimeout(2400);
    eq((await sheet(pg)).open, false, '**سفاري الآيفون بدأ الطباعة (beforeprint) ⇒ ما يطلع لوح فوقها**');
    eq(errs, [], 'بلا أخطاء في الصفحة');
    await ctx.close();
  }

  /* ══ ٤) «🖨️ اطبعها» في لوح الاختبارات من التطبيق المثبّت ══ */
  {
    const { ctx, pg, errs } = await open({ ios: true, app: true, print: 'dead', share: true });
    await pg.click('#finBtn', { timeout: 4000 }).catch(() => {});
    await pg.waitForSelector('#finBody .fin-row', { timeout: 6000 }).catch(() => {});
    await pg.click('#finShareBtn', { timeout: 4000 }).catch(() => {});
    await pg.waitForFunction(() => FS.printReady, null, { timeout: 8000 }).catch(() => {});
    ok(await pg.click('#fsSheet button[onclick="fsPrint()"]', { timeout: 4000 }).then(() => true, () => false), '«🖨️ اطبعها» ينضغط');
    await pg.waitForFunction(() => window.__SHARED, null, { timeout: 4000 }).catch(() => {});
    const R = await run(pg, () => ({ sh: window.__SHARED, prints: window.__PRINTS.length,
      stuck: document.documentElement.classList.contains('fin-printing') }));
    ok(R.sh && R.sh.type === 'image/png' && /^jadwalik-finals-\d{6}\.png$/.test(R.sh.name || '') && R.prints === 0 && R.stuck === false,
      '**التطبيق المثبّت: «🖨️ اطبعها» يرسل الصورة لقائمة المشاركة (فيها «طباعة») — لا طباعة ميتة تعلّق الصفحة** — ' + JSON.stringify(R));
    eq(errs, [], 'بلا أخطاء في الصفحة');
    await ctx.close();
  }

  /* ══ ٥) الصورة ترسم كل الحالات — والإنجليزي ══ */
  for (const lang of ['ar', 'en']) {
    const { ctx, pg, errs } = await open({ ios: true, app: true, print: 'dead', share: true, sched: SCHED_EDGE, lang });
    await pressPrint(pg);
    await waitImg(pg);
    const S = await sheet(pg);
    const M = await run(pg, () => { const m = psModel(); return { cols: m.cols, untimed: m.untimed.map(c => c.courseCode), clashes: m.clashes } });
    ok(S.img && S.img[0] === 1860 && M.cols.includes('S') && M.untimed.includes('MEEN 4399') && M.clashes !== '0',
      `[${lang}] **تعارض · مادة بلا وقت · السبت: الصورة ترسم** — ` + JSON.stringify({ img: S.img, M }));
    if (lang === 'en') {
      ok(/Print your schedule/.test(S.text) && JSON.stringify(S.btns) === JSON.stringify(['📤 Share or print', '⬇️ Save image']),
        '[en] اللوح بالإنجليزي — ' + JSON.stringify(S.btns));
      const px = await PIX(pg, [[60, 74]]);
      ok(px && near(px[0], [47, 95, 232]), '[en] والشعار يسار (من بداية السطر) — ' + JSON.stringify(px && px[0]));
    }
    eq(errs, [], `[${lang}] بلا أخطاء في الصفحة`);
    await ctx.close();
  }

  /* ══ ٦) الدليل يسمّي الزر باسمه ══ */
  {
    const src = fs.readFileSync(PAGE, 'utf8'), plans = plansJs.toString('utf8');
    ok(/📤 شارك أو اطبع/.test(src) && /<b>📤 شارك أو اطبع<\/b>/.test(plans) && /<b>📤 Share or print<\/b>/.test(plans),
      'الدليل (بالعربي والإنجليزي) يسمّي «📤 شارك أو اطبع» مثل الزر');
  }

  await browser.close(); server.close();
  done();
})().catch(e => { out.forEach(l => console.log(l)); console.log('انهار الاختبار: ' + (e && e.stack || e)); process.exit(1) });
