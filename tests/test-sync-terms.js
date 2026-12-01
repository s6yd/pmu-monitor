/* «تحديث جداول الطلاب» ينتقل لترم التسجيل الجاي قرب تسجيله — لقاها محمد (١ ديسمبر ٢٠٢٦، قبل التسجيل المبكر للربيع بخمسة
   أيام: «الي يشيك التغير في جداول الطلاب للحين على الترم الحالي المفروض خلاص يصير على ترم التسجيل»، ثم «احس خلاص الحين مو
   مهم نتابع تغير الفصل الحالي ماله داعي مرح يتغير فيه شي المهم الحين الترم الجديد دامنا قريب فترة التسجيل»). المزامنة كانت
   لترم الدراسة وحده دائماً، فتغيّر قاعة أو وقت أو دكتور في شعبة ربيع حطّها الطالب في جدوله ما يوصله، وزر «شغّلها الآن» في
   اللوحة على 202710 مكتوب ثابت. ولما انغيّر ترم الدراسة للربيع بالغلط اشتغلت على الربيع: صحّحت ٢٣ صفاً صدق، وعلّمت ٢٢ صفاً
   «مو موجودة في الجامعة» — وهي صفوف خريف انحفظت بوسم الربيع (الصفحة تكتب ترم الصف من قائمة البحث وقت الحفظ)، والمساعد
   يقول عنها «اختفت من جدول الجامعة».

   صار: ترم واحد (schedSyncTerms) — ترم التسجيل الجاي من أسبوع قبل أول فترة تسجيل له، وغير كذا ترم الدراسة · الصف ما
   يتصحّح إلا لو رمز مادته نفس رمز الشعبة في القائمة (CRN لمادة ثانية = مو له) · صف انحفظ بترم غلط (رقمه ورمزه في قائمة
   الترم الثاني) يرجع لترمه بلا «مفقودة» · رسالة «تغيّر في جدولك» تسمّي الترم لو مو ترم الدراسة · «شغّلها الآن» لترم المزامنة.

   اختبار سلوكي بنسخة سيرفر حقيقية (عملية مستقلة) و«خارج» (الجامعة · القاعدة · تيليغرام)، وساعة السيرفر على أيام بعينها:
   ١ ديسمبر (الدراسة الخريف 202710 والتسجيل المبكر للربيع 202720 بعد خمسة أيام) · ٢٠ نوفمبر · ١٥ ديسمبر · ٢٥ يناير · ٥ أبريل.

   node tests/test-sync-terms.js [server.js] [admin.html] */
const path = require('path');
const http = require('http');
const { fork } = require('child_process');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const ADMIN_HTML = path.resolve(process.argv[3] || path.join(path.dirname(SRV), 'admin.html'));
const ADMIN = 'admin-token-for-sync-terms';
const AT = '2026-12-01T07:00:00Z';
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ═══ نسخة سيرفر: عملية مستقلة، وكل طلب خارجي يروح لخادم «الخارج» في الأب ═══ */
if (process.argv.includes('--child')) {
  const [outPort, port] = process.argv.slice(-2).map(Number);
  const at = process.argv.find(a => a.startsWith('--at='));
  const termArg = process.argv.find(a => a.startsWith('--term='));
  let shift = at ? Date.parse(at.slice(5)) - Date.now() : 0;
  const now = Date.now.bind(Date);
  Date.now = () => now() + shift;
  process.on('message', m => { if (m && m.warp) shift += m.warp });
  const https = require('https');
  https.request = (opts, cb) => http.request({ hostname: '127.0.0.1', port: outPort, path: opts.path,
    method: opts.method, headers: Object.assign({}, opts.headers, { 'x-host': opts.hostname }) }, cb);
  Object.assign(process.env, {
    PORT: String(port), ADMIN_TOKEN: ADMIN, SITE_ENV: 'prod', ACTIVE_TERM: '202710',
    SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_SERVICE_KEY: 'k',
    TELEGRAM_TOKEN: 'tg', ADMIN_CHAT_ID: '5555', FREE_BETA: 'false'
  }, termArg ? { ACTIVE_TERM: termArg.slice(7) } : {});
  console.log = () => {};
  require(SRV);
  return;
}

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++ } else { fail++; console.log('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const done = () => { console.log(`\nمزامنة الجداول لترم الدراسة وترم التسجيل الجاي: ${pass} نجحت · ${fail} فشلت`); process.exit(fail ? 1 : 0) };

/* ═══ قاعدة PostgREST-ية (نفس محاكي test-snap-search) ═══ */
function filt(rows, qs) {
  let r = rows.slice();
  const test = (x, col, op, v) => {
    const a = x[col];
    if (op === 'eq') return a != null && String(a) === v;
    if (op === 'neq') return a != null && String(a) !== v;
    if (op === 'is') return v === 'null' ? a == null : String(a) === v;
    if (op === 'not.is') return v === 'null' ? a != null : String(a) !== v;
    if (op === 'in') return new Set(v.replace(/^\(|\)$/g, '').split(',').map(s => s.replace(/"/g, ''))).has(String(a));
    if (a == null) return false;
    const A = Date.parse(a), V = Date.parse(v);
    const c = Number.isFinite(A) && Number.isFinite(V) ? A - V : (String(a) < v ? -1 : String(a) > v ? 1 : 0);
    return op === 'lt' ? c < 0 : op === 'lte' ? c <= 0 : op === 'gt' ? c > 0 : c >= 0;
  };
  for (const m of qs.matchAll(/(?:^|&)([a-z_]+)=(eq|neq|lt|lte|gt|gte|in|is|not\.is)\.([^&]*)/g)) {
    const [, col, op, v] = m;
    if (['select', 'order', 'limit', 'offset'].includes(col)) continue;
    r = r.filter(x => test(x, col, op, v));
  }
  return r;
}
const table = rows => '<table><tbody>' + rows.map(r => '<tr>' + r.map(v => `<td>${v}</td>`).join('') + '</tr>').join('') +
  '</tbody></table>';

function makeOutside(o) {
  const st = { DB: o.DB, pmu: o.pmu, hits: [], TG: [], nextId: 1000, shift: 0 };
  st.clock = () => Date.now() + st.shift;          /* ساعة السيرفر — لافتراضات القاعدة (first_seen = now()) */
  st.server = http.createServer((req, res) => {
    st.reqs = (st.reqs || 0) + 1;
    const host = req.headers['x-host'];
    let body = '';
    req.setEncoding('utf8');
    req.on('data', c => body += c);
    req.on('end', () => {
      const json = (code, j) => { if (res.destroyed) return; res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(j)) };
      if (host === 'masterschedule.pmu.edu.sa') {
        if (req.url === '/') {
          res.writeHead(200, { 'Content-Type': 'text/html', 'Set-Cookie': ['s=1; path=/'] });
          return res.end('<input name="__RequestVerificationToken" type="hidden" value="tok">');
        }
        const q = new URLSearchParams(body), term = q.get('TermList'), g = q.get('GenderList');
        st.hits.push({ term, g });
        const P = st.pmu[term] || { M1: [], F1: [] };
        res.writeHead(200, { 'Content-Type': 'text/html' });
        return res.end(table(g === 'F1' ? P.F1 : g === 'M1' ? P.M1 : P.M1.concat(P.F1)));
      }
      if (host === 'api.telegram.org') {
        let b = {}; try { b = JSON.parse(body) } catch (e) {}
        if (/sendMessage$/.test(req.url)) st.TG.push({ chat: String(b.chat_id), text: String(b.text || '') });
        return json(200, { ok: true, result: { message_id: 1 } });
      }
      if (host === 'fake.supabase.co') {
        const [p, raw = ''] = req.url.split('?');
        let qs; try { qs = decodeURIComponent(raw) } catch (e) { qs = raw }
        const t = p.replace('/rest/v1/', '');
        const list = st.DB[t] || (st.DB[t] = []);
        const rep = /return=representation/.test(req.headers.prefer || '');
        if (req.method === 'POST') {
          const b = JSON.parse(body || '{}');
          if (t === 'app_state') (Array.isArray(b) ? b : [b]).forEach(x => {
            const i = list.findIndex(y => y.key === x.key);
            if (i >= 0) list[i] = Object.assign({}, list[i], x); else list.push(x);
          });
          else (Array.isArray(b) ? b : [b]).forEach(x => {
            const r = Object.assign({ id: st.nextId++ }, x);
            /* افتراضات الجدول في القاعدة: الطابور يبدأ برصدة وحدة ووقت الإدخال */
            if (t === 'pending_changes') {
              const now = new Date(st.clock()).toISOString();
              if (r.first_seen == null) r.first_seen = now;
              if (r.last_seen == null) r.last_seen = now;
              if (r.seen_count == null) r.seen_count = 1;
            }
            list.push(r);
          });
          return json(201, []);
        }
        if (req.method === 'PATCH') {
          const b = JSON.parse(body || '{}'), hit = filt(list, qs);
          hit.forEach(x => Object.assign(x, b));
          return json(200, rep ? hit.map(x => Object.assign({}, x)) : []);
        }
        if (req.method === 'DELETE') { const hit = filt(list, qs); st.DB[t] = list.filter(x => !hit.includes(x)); return json(200, []) }
        const lim = /(?:^|&)limit=(\d+)/.exec(qs);
        return json(200, filt(list, qs).slice(0, lim ? Number(lim[1]) : 1000));
      }
      json(200, { status: 1 });
    });
  });
  return new Promise(r => st.server.listen(0, '127.0.0.1', () => { st.port = st.server.address().port; r(st) }));
}

let PORTN = 23700 + (process.pid % 90) * 2;
function instance(st, extra) {
  const port = PORTN++;
  const c = fork(__filename, [SRV, '--child'].concat(extra || [], [String(st.port), String(port)]), { silent: true });
  const call = (p, method, h, body) => new Promise(resolve => {
    const r = http.request({ host: '127.0.0.1', port, path: p, method, headers: Object.assign({ 'Content-Type': 'application/json' }, h || {}) }, res => {
      let b = ''; res.setEncoding('utf8'); res.on('data', x => b += x);
      res.on('end', () => { let j = null; try { j = JSON.parse(b) } catch (e) {} resolve({ status: res.statusCode, j }) });
    });
    r.on('error', () => resolve({ status: 0, j: null }));
    if (body) r.write(JSON.stringify(body));
    r.end();
  });
  c.health = () => call('/api/admin/health', 'GET', { 'X-Admin-Token': ADMIN }).then(r => r.j || {});
  c.syncNow = body => call('/api/admin/sync-schedules', 'POST', { 'X-Admin-Token': ADMIN }, body || {});
  c.search = term => call(`/api/courses?term=${term}&college=ALL&gender=ALL`, 'GET');
  c.warp = ms => { st.shift += ms; c.send({ warp: ms }) };
  c.stop = () => new Promise(r => { c.on('exit', r); c.kill('SIGKILL') });
  /* ساعة القاعدة المحاكاة = ساعة هالنسخة (--at حقها) */
  const atArg = (extra || []).find(x => String(x).startsWith('--at='));
  st.shift = Date.parse(atArg ? atArg.slice(5) : AT) - Date.now();
  return c;
}
const ready = async c => {
  for (let i = 0; i < 150; i++) {
    const h = await c.health();
    if (h.booted || (h.uptimeHours !== undefined && !('booted' in h))) return true;
    await wait(100);
  }
  return false;
};
const until = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (fn()) return true; await wait(100) } return fn() };
/* «الخارج» هدأ: ولا طلب جديد ٦٠٠ م.ث — المزامنة تنطلق بلا await بعد ما يرجع البحث */
const settle = async st => { let n = -1; for (const t0 = Date.now(); Date.now() - t0 < 8000 && st.reqs !== n;) { n = st.reqs; await wait(600) } };

/* ═══ البيانات — بصيغة الجامعة حرفاً بحرف (الوقت «0930 - 1045» · الأيام «UT» · الحالة OPEN/CLOSE) ═══ */
const R = (crn, code, title, sec, days, time, ins, room, status) => [crn, code, title, sec, days, time, ins, room, status || 'CLOSE'];
const filler = (from, n, g) => Array.from({ length: n }, (_, i) => R(String(from + i), 'GEEN ' + (2300 + i), 'Engineering Topic ' + i,
  String((g === 'F1' ? 201 : 101) + (i % 9)), i % 2 ? 'MW' : 'UT', '1300 - 1415', 'Ali, Sami', (g === 'F1' ? 'F' : 'M') + '-CORE - 1' + (10 + (i % 50)),
  i % 2 ? 'OPEN' : 'CLOSE'));
/* الخريف والربيع بأرقام CRN ما تتقاطع (مثل الجامعة: ٠ من ١٨٧١ و١٧٠٧) */
const FALL = {
  M1: [R('10001', 'MEEN 3311', 'Thermodynamics I', '101', 'UT', '0930 - 1045', 'Smith, John', 'M-CORE - G034'),
       R('10010', 'MEEN 3312', 'Heat Transfer', '101', 'MW', '0800 - 0915', 'Brown, Adam', 'M-CORE - G040')]
    .concat(filler(11000, 110, 'M1')),
  F1: filler(15000, 10, 'F1')
};
const SPRING = {
  M1: [R('20005', 'MEEN 4311', 'HVAC', '101', 'MW', '1100 - 1215', 'Khan, Omar', 'M-CORE - G050'),
       R('20007', 'MEEN 3311', 'Thermodynamics I', '102', 'UT', '1100 - 1215', 'Smith, John', 'M-CORE - G034')]
    .concat(filler(21000, 110, 'M1')),
  F1: filler(25000, 10, 'F1')
};
const U = n => '00000000-0000-4000-8000-00000000000' + n;
const srow = (id, user, term, crn, code, title, sec, days, time, ins, room, extra) => Object.assign({ id, user_id: user, slot: 1,
  term, crn, course_code: code, course_title: title, section: sec, course_date: days, course_timing: time,
  instructor: ins, room, missing_since: null, changed_at: null, change_note: null }, extra || {});
const DB = () => ({
  monitored_courses: [], app_events: [], notif_sent: [], notif_approvals: [], pending_changes: [],
  profiles: [1, 2, 3, 4, 5].map(n => ({ id: U(n), name: 'Student ' + n, telegram_chat_id: '700' + n })),
  user_schedule: [
    /* u1 — خريف: الجامعة غيّرت الدكتور (ترم الدراسة كما كان) */
    srow(1, U(1), '202710', '10001', 'MEEN 3311', 'Thermodynamics I', '101', 'UT', '0930 - 1045', 'Old, Name', 'M-CORE - G034'),
    /* u2 — ربيع (حطّها لتسجيل الربيع): الجامعة غيّرت القاعة */
    srow(2, U(2), '202720', '20005', 'MEEN 4311', 'HVAC', '101', 'MW', '1100 - 1215', 'Khan, Omar', 'M-OLD - 101'),
    /* u3 — صف خريف انحفظ بوسم الربيع (الصفحة كتبت ترم قائمة البحث)، ومعلّم «مفقودة» من جولة ربيع قبل */
    srow(3, U(3), '202720', '10010', 'MEEN 3312', 'Heat Transfer', '101', 'MW', '0800 - 0915', 'Brown, Adam', 'M-CORE - G040',
      { missing_since: '2026-12-01T01:07:45.639Z' }),
    /* u4 — ربيع وشعبته مو في أي قائمة: «مفقودة» كما كان */
    srow(4, U(4), '202720', '29999', 'MEEN 4312', 'Refrigeration', '101', 'UT', '0800 - 0915', 'Khan, Omar', 'M-CORE - G051'),
    /* u5 — ربيع ورقم الشعبة في القائمة لمادة ثانية (CRN يتكرر): ما نكتب عليه مادة غيرها */
    srow(5, U(5), '202720', '20007', 'CHEN 4411', 'Process Design', '101', 'MW', '0800 - 0915', 'Saleh, Huda', 'M-CORE - G060')
  ],
  /* ذروة التغذية محفوظة للترمين (الإنتاج: ٢٠٤٨ · ١٧٩١) — بلاها أول جولة لكل ترم تسجّل المرجع بس */
  app_state: [{ key: 'runtime', value: { feedPeak: [['202710', 122], ['202720', 122]], toggles: { monitorPaused: true } } }]
});
const rowOf = (st, id) => (st.DB.user_schedule || []).find(r => r.id === id) || {};
const pendOf = (st, term, crn) => (st.DB.pending_changes || []).filter(p => p.term === term && String(p.crn) === crn);

(async () => {
  /* ═══ ١) ١ ديسمبر: التسجيل المبكر للربيع بعد خمسة أيام — نتابع الربيع، والخريف لا (قرار محمد) ═══ */
  const st = await makeOutside({ DB: DB(), pmu: { '202710': FALL, '202720': SPRING } });
  const a = instance(st, ['--at=' + AT]);
  ok(await ready(a), 'السيرفر قلع');

  let h = await a.health();
  eq((h.schedSync || {}).terms, ['202720'],
    '**ترم المزامنة الحين الربيع (ترم التسجيل الجاي — تسجيله بعد خمسة أيام)** — كان ترم الدراسة (الخريف) دائماً');

  let s = await a.search('202710');
  ok(s.status === 200, 'بحث الخريف يشتغل');
  await settle(st);
  eq(pendOf(st, '202710', '10001').length, 0,
    '**الخريف ما نتابعه الحين** (قرار محمد: «مو مهم نتابع تغير الفصل الحالي») — كان تغيّر الدكتور يدخل الطابور');
  s = await a.search('202720');
  ok(s.status === 200, 'بحث الربيع يشتغل');
  await settle(st);

  const p2 = pendOf(st, '202720', '20005');
  ok(p2.length === 1 && JSON.stringify(p2[0].fields || []).includes('M-CORE - G050'),
    '**جدول الربيع يتابَع: تغيّر قاعة شعبة الربيع دخل طابور التأكيد** (كانت المزامنة تتجاهل الربيع) — ' + JSON.stringify(p2));
  const r3 = rowOf(st, 3);
  eq([r3.term, r3.missing_since], ['202710', null],
    '**صف الخريف اللي انحفظ بوسم الربيع رجع لترمه وانشال عنه «مفقودة»** (رقمه ورمزه في قائمة الخريف — ما تتقاطع مع الربيع)');
  ok(!r3.changed_at && r3.course_title === 'Heat Transfer' && r3.room === 'M-CORE - G040', 'وبياناته ما انلمست');
  ok(!!rowOf(st, 4).missing_since, 'شعبة ربيع مو في أي قائمة: «مفقودة» كما كان');
  const r5 = rowOf(st, 5);
  ok(r5.course_title === 'Process Design' && r5.room === 'M-CORE - G060' && !r5.changed_at && !pendOf(st, '202720', '20007').length,
    '**رقم شعبة الربيع لمادة ثانية (CRN يتكرر): ما يدخل الطابور ولا ينكتب عليه** — ' + JSON.stringify(pendOf(st, '202720', '20007')));
  ok(!!r5.missing_since, 'وهو «مفقودة» — مادته (CHEN 4411) مو في الربيع بهالرقم');

  h = await a.health();
  const L = ((h.schedSync || {}).lastBy || {})['202720'];
  ok(L && L.rows === 4 && L.retagged === 1,
    'اللوحة: آخر جولة الربيع — ٤ صفوف وصف رجع لترمه — ' + JSON.stringify(L || null));

  /* ── بعد ربع ساعة (التأكيد): «شغّلها الآن» من اللوحة ── */
  a.warp(16 * 60 * 1000);
  await wait(150);
  const r = await a.syncNow();
  await settle(st);
  eq(r.status === 200 && r.j && Object.keys(r.j.stats || {}), ['202720'],
    '**«شغّلها الآن» تشغّل ترم المزامنة (الربيع)** — كانت 202710 مكتوب ثابت');
  const r2 = rowOf(st, 2);
  ok(r2.room === 'M-CORE - G050' && !!r2.changed_at, '**قاعة شعبة الربيع انصحّحت في جدوله بعد التأكيد** — ' + r2.room);
  const tg2 = st.TG.filter(m => m.chat === '7002');
  ok(tg2.length === 1 && /تغيّر في جدولك/.test(tg2[0].text) && /ربيع 2026\/2027/.test(tg2[0].text) && /M-CORE - G050/.test(tg2[0].text),
    '**وصلته «تغيّر في جدولك — ربيع 2026/2027»** (الترم باسمه: مو جدول الخريف اللي يدرسه) — ' + JSON.stringify(tg2.map(m => m.text.slice(0, 60))));
  ok(rowOf(st, 1).instructor === 'Old, Name' && !st.TG.some(m => m.chat === '7001'),
    'والخريف ما انلمس ولا وصل صاحبه شي (ما نتابعه الحين)');
  eq(st.TG.filter(m => ['7003', '7004', '7005'].includes(m.chat)).length, 0, 'وما وصل غيرهم شي');
  const r3b = rowOf(st, 3);
  ok(r3b.term === '202710' && !r3b.changed_at && !r3b.missing_since, 'وصف الخريف اللي رجع لترمه ما تغيّر عليه شي');
  await a.stop();
  st.server.close();

  /* ═══ ٢) ٢٠ نوفمبر: التسجيل بعد ١٦ يوم — ترم الدراسة كما كان، ورسالته بلا اسم ترم ═══ */
  {
    const st2 = await makeOutside({ DB: DB(), pmu: { '202710': FALL, '202720': SPRING } });
    const b = instance(st2, ['--at=2026-11-20T07:00:00Z']);
    ok(await ready(b), '٢٠ نوفمبر: السيرفر قلع');
    eq(((await b.health()).schedSync || {}).terms, ['202710'], '٢٠ نوفمبر: ترم المزامنة ترم الدراسة (الخريف) — التسجيل بعد ١٦ يوم');
    await b.search('202710'); await settle(st2);
    await b.search('202720'); await settle(st2);
    ok(pendOf(st2, '202710', '10001').length === 1 && !pendOf(st2, '202720', '20005').length,
      'الخريف في الطابور، والربيع ما يتابَع لين يقرب تسجيله');
    b.warp(16 * 60 * 1000);
    await wait(150);
    await b.syncNow();
    await settle(st2);
    const tg1 = st2.TG.filter(m => m.chat === '7001');
    ok(rowOf(st2, 1).instructor === 'Smith, John' && tg1.length === 1 && /تغيّر في جدولك/.test(tg1[0].text) &&
      !/خريف|ربيع/.test(tg1[0].text.split('\n')[0]),
      'وتصحيح الخريف ورسالته كما كانت (بلا اسم ترم — ترم الدراسة) — ' + JSON.stringify(tg1.map(m => m.text.slice(0, 50))));
    await b.stop();
    st2.server.close();
  }

  /* ═══ ٣) أيام ثانية: ١٥ ديسمبر يبقى الربيع (بين التسجيل المبكر وتسجيل يناير) · ٢٥ يناير الربيع ترم الدراسة · ٥ أبريل الصيفي ═══ */
  for (const [at, term, want, why] of [
    ['2026-12-15T07:00:00Z', '202710', ['202720'], '١٥ ديسمبر (التسجيل المبكر خلص وتسجيل يناير بعد ٢٦ يوم): يبقى الربيع'],
    ['2027-01-25T07:00:00Z', '202720', ['202720'], '٢٥ يناير (الربيع صار ترم الدراسة، والمبكر للصيفي بعد ٧٦ يوم): الربيع'],
    ['2027-04-05T07:00:00Z', '202720', ['202730'], '٥ أبريل (التسجيل المبكر للصيفي بعد ستة أيام): الصيفي']]) {
    const st3 = await makeOutside({ DB: DB(), pmu: {} });
    const c = instance(st3, ['--at=' + at, '--term=' + term]);
    ok(await ready(c), at.slice(0, 10) + ': السيرفر قلع');
    eq(((await c.health()).schedSync || {}).terms, want, why);
    await c.stop();
    st3.server.close();
  }

  /* ═══ ٤) ترم التسجيل الجاي بلا مرجع وقائمته صغيرة (الصيفي صغير، والجدول ينزل على دفعات): ما ننذر ولا نكتب ═══ */
  {
    const db = DB();
    db.app_state[0].value.feedPeak = [['202710', 122]];
    const small = { M1: SPRING.M1.slice(0, 30), F1: [] };
    const st2 = await makeOutside({ DB: db, pmu: { '202710': FALL, '202720': small } });
    const b = instance(st2, ['--at=' + AT]);
    ok(await ready(b), 'نسخة ثانية قلعت');
    const adminBefore = st2.TG.filter(m => m.chat === '5555').length;
    s = await b.search('202720');
    await settle(st2);
    const feedMsgs = st2.TG.filter(m => m.chat === '5555').slice(adminBefore).filter(m => /تغذية/.test(m.text));
    eq(feedMsgs.length, 0, '**قائمة الربيع صغيرة وبلا مرجع: ولا إنذار «تغذية الجامعة ناقصة»** (بلاه كل بحث للترم الجاي ينذرك)');
    ok(!pendOf(st2, '202720', '20005').length && rowOf(st2, 2).room === 'M-OLD - 101' && !rowOf(st2, 4).missing_since,
      'وما كتبنا شي على جداول الربيع');
    const x = (((await b.health()).schedSync || {}).lastBy || {})['202720'] || {};
    ok(/صغيرة/.test(x.error || ''), 'واللوحة تقول ليش — ' + JSON.stringify(x.error || null));
    await b.stop();
    st2.server.close();
  }

  /* ═══ ٥) اللوحة: «ترم المزامنة: ربيع 2026/2027 · ترم التسجيل الجاي» و«صفوف رجعت لترمها» ═══ */
  {
    let chromium = null;
    try { ({ chromium } = require('playwright')) } catch (e) {}
    if (!chromium) ok(false, 'Playwright مو مثبّت');
    else {
      const fs = require('fs');
      const NOW = Date.now();
      const HEALTH = { telegramOk: true, warnings: [], cache: [], uptimeHours: 1, memMB: 90, memPct: 19, cycles: [], lastCycle: {},
        monitorInfo: { state: { active: false, reason: 'paused', ar: 'موقوفة' }, paused: true, enabled: true, hoursFrom: 7, hoursTo: 24,
          activeTerm: '202710', regTerm: '202710', riyadhHour: 10, riyadhTime: '10:00', riyadhDate: '2026-12-01', window: null,
          nextWindow: { from: '2026-12-06', to: '2026-12-10', term: '202720' }, intervalMin: 5, intervalHotMin: 2, source: 'pmu' },
        schedSync: { last: { at: NOW - 25 * 60000, term: '202720', rows: 185, updated: 0, missing: 0, retagged: 22 },
          lastChange: null, runs: 4, totalUpdated: 110, markedMissing: 0, log: [], missingList: [], gapMin: 10,
          confirmAfterMin: 15, minSightings: 2, feedN: 1790, feedPeak: 1791, feedFloor: 100, activeTerm: '202710',
          terms: ['202720'], termNames: { '202710': 'خريف 2026/2027', '202720': 'ربيع 2026/2027' },
          lastBy: { '202720': { at: NOW - 25 * 60000, term: '202720', rows: 185, updated: 0, missing: 0, retagged: 22 } },
          skippedTerms: 3, pendingNew: 0, pendingWaiting: 0, confirmed: 0, discarded: 0, notified: 0, notifySuppressed: 0,
          notifyCap: 25, notifyRatio: 0.6, notifyFloor: 25, activeStudents: 0, stormApproved: 0, stormAbort: 0, pending: [] } };
      const server = http.createServer((req, res) => {
        const u = req.url.split('?')[0];
        if (u === '/' || u === '/admin.html') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(ADMIN_HTML)) }
        let body = ''; req.setEncoding('utf8'); req.on('data', c => body += c);
        req.on('end', () => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          if (u.endsWith('/health')) return res.end(JSON.stringify(HEALTH));
          if (u.endsWith('/monitors')) return res.end(JSON.stringify({ monitors: [] }));
          if (u.endsWith('/users')) return res.end(JSON.stringify({ users: [] }));
          if (u.endsWith('/reviews')) return res.end(JSON.stringify({ reviews: [] }));
          res.end(JSON.stringify({ ok: true }));
        });
      });
      await new Promise(r => server.listen(0, '127.0.0.1', r));
      const browser = await chromium.launch();
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      const errs = [];
      page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
      page.on('dialog', d => d.accept());
      await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
      await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' });
      await page.evaluate(() => { sessionStorage.setItem('jdw_admin', 'x'.repeat(16)) });
      await page.reload({ waitUntil: 'load' });
      await page.waitForFunction(() => typeof window.renderSys === 'function' && window.HEALTH, null, { timeout: 15000 }).catch(() => {});
      const kv = await page.evaluate(() => { go('sys'); renderSys();
        return [...document.querySelectorAll('#sysBody .kv')].map(x => x.innerText.replace(/\s+/g, ' ').trim()) }).catch(() => []);
      const line = re => kv.find(x => re.test(x)) || '';
      ok(/^ترم المزامنة ربيع 2026\/2027 · ترم التسجيل الجاي/.test(line(/^ترم المزامنة/)),
        '**اللوحة: «ترم المزامنة: ربيع 2026/2027 · ترم التسجيل الجاي»** (كان رقم ترم الدراسة دائماً) — ' + line(/^ترم المزامنة/));
      ok(/^صفوف رجعت لترمها 22$/.test(line(/^صفوف رجعت/)), '**و«صفوف رجعت لترمها 22»** (صفوف خريف انحفظت بوسم الربيع) — ' + line(/^صفوف رجعت/));
      ok(/^آخر جولة · ربيع 2026\/2027/.test(line(/^آخر جولة/)), 'و«آخر جولة» تقول لأي ترم — ' + line(/^آخر جولة/));
      const fit = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth).catch(() => 99);
      ok(fit <= 1, 'بلا تمرير أفقي على 390');
      if (process.env.SHOT_DIR) {
        await page.evaluate(() => { const t = [...document.querySelectorAll('#sysBody .sec-title')].find(x => /تحديث جداول الطلاب/.test(x.textContent));
          if (t) t.scrollIntoView({ block: 'start' }) }).catch(() => {});
        await page.waitForTimeout(200);
        await page.screenshot({ path: path.join(process.env.SHOT_DIR, 'sync-terms-admin.png') });
      }
      eq(errs, [], 'بلا أخطاء JS في اللوحة');
      await browser.close();
      server.close();
    }
  }
  done();
})().catch(e => { ok(false, 'انهار: ' + (e && e.stack || e)); done() });
