/* أسئلة المتابعة ما تأخّر «فتحت» — فحص ما قبل التسجيل المبكر (٥ ديسمبر ٢٠٢٦، وطلب محمد: «تاكد … من اللوجيك نفسه
   للمراقبة وتاكد انه افيشينت وسريع»).
   الدورة كانت تبدأ بأسئلة المتابعة («⏳ سجّلت …؟») **وتنتظرها**: ورا بعض (رسالة · ٠٫٤ ثانية · كتابة في القاعدة —
   قرابة ثانية للسؤال، لين ٥٠) قبل ما تسحب جدول الجامعة. والسؤال يجي بعد عشر دقائق من كل «فتحت»، فبعد موجة فتح كل
   دورة بعدها تتأخر قرابة دقيقة — وقت الذروة، والفاصل يبدأ بعد ما تخلص الدورة.
   ١) ٣٠ سؤال مستحق وشعبة تفتح بنفس الدورة ⇒ «فتحت» توصل قبل ما تخلص الأسئلة (كانت بعدها كلها).
   ٢) الأسئلة كلها توصل، كل واحد مرة، وتنعلّم منتهية في القاعدة.
   ٣) دورة ثانية والأسئلة لسا ترسل (القفل) ⇒ ولا سؤال مكرر.
   node tests/test-followup-fast.js [server.js] */
const path = require('path');
const http = require('http');
const { fork } = require('child_process');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const ADMIN = 'admin-token-for-followup-fast';
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ═══ نسخة سيرفر: عملية مستقلة، وكل طلب خارجي يروح لخادم «الخارج» في الأب ═══ */
if (process.argv.includes('--child')) {
  const [outPort, port] = process.argv.slice(-2).map(Number);
  /* ساعة السيرفر على يوم برّا نوافذ التسجيل — ترم التسجيل = ترم الدراسة (202710) في أي يوم ينشغّل فيه الاختبار */
  const at = process.argv.find(a => a.startsWith('--at='));
  /* الساعة كلها تنزاح: Date.now و new Date() بلا وسيط (sendFollowups تقارن بها). إزاحة Date.now وحدها كانت تخلّي
     سؤال متابعة «فتحت» هالاختبار يستحق بعد ثوانٍ — ساعة اليوم الحقيقي بعد ساعة الاختبار */
  if (at) {
    const R = Date, shift = Date.parse(at.slice(5)) - R.now(), now = R.now.bind(R);
    global.Date = class extends R {
      constructor(...a) { if (a.length) super(...a); else super(now() + shift) }
      static now() { return now() + shift }
    };
  }
  const https = require('https');
  https.request = (opts, cb) => http.request({ hostname: '127.0.0.1', port: outPort, path: opts.path,
    method: opts.method, headers: Object.assign({}, opts.headers, { 'x-host': opts.hostname }) }, cb);
  Object.assign(process.env, {
    PORT: String(port), ADMIN_TOKEN: ADMIN, SITE_ENV: 'prod', ACTIVE_TERM: '202710',
    SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_SERVICE_KEY: 'k',
    TELEGRAM_TOKEN: 'tg', ADMIN_CHAT_ID: '5555', FREE_BETA: 'false'
  });
  console.log = () => {};
  require(SRV);
  return;
}

let pass = 0, fail = 0;
const out = [];
const ok = (c, m) => { if (c) { pass++ } else { fail++; out.push('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);

/* ═══ قاعدة PostgREST-ية (نفس محاكي test-fresh-watch) ═══ */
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
  const or = /(?:^|&)or=\(([^)]*)\)/.exec(qs);
  if (or) {
    const conds = or[1].split(',').map(c => /^([a-z_]+)\.(eq|neq|is|lt|gt)\.(.*)$/.exec(c)).filter(Boolean);
    r = r.filter(x => conds.some(([, col, op, v]) => test(x, col, op, v)));
  }
  return r;
}
const table = rows => '<table><tbody>' + rows.map(r => '<tr>' + r.map(v => `<td>${v}</td>`).join('') + '</tr>').join('') +
  '</tbody></table>';
/* تيليغرام يرد بعد ٠٫٣ ثانية — مثل الشبكة الحقيقية من Render */
const TG_MS = 300;

function makeOutside(DB, pmu) {
  const st = { DB, pmu, TG: [], reqs: 0, nextId: 1000 };
  st.server = http.createServer((req, res) => {
    st.reqs++;
    const host = req.headers['x-host'];
    let body = '';
    req.setEncoding('utf8');
    req.on('data', c => body += c);
    req.on('end', () => {
      const json = (code, j, ms) => setTimeout(() => { if (res.destroyed) return;
        res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(j)) }, ms || 0);
      if (host === 'masterschedule.pmu.edu.sa') {
        if (req.url === '/') {
          res.writeHead(200, { 'Content-Type': 'text/html', 'Set-Cookie': ['s=1; path=/'] });
          return res.end('<input name="__RequestVerificationToken" type="hidden" value="tok">');
        }
        const g = new URLSearchParams(body).get('GenderList');
        res.writeHead(200, { 'Content-Type': 'text/html' });
        return res.end(table(g === 'F1' ? st.pmu.F1 : g === 'M1' ? st.pmu.M1 : st.pmu.M1.concat(st.pmu.F1)));
      }
      if (host === 'banreg.pmu.edu.sa') return req.socket.destroy();
      if (host === 'api.telegram.org') {
        let b = {}; try { b = JSON.parse(body) } catch (e) {}
        if (!/sendMessage$/.test(req.url)) return json(200, { ok: true, result: true });
        st.TG.push({ chat: String(b.chat_id), text: String(b.text || ''), at: Date.now() });
        return json(200, { ok: true, result: { message_id: 1 } }, TG_MS);
      }
      if (host === 'fake.supabase.co') {
        const [p, raw = ''] = req.url.split('?');
        let qs; try { qs = decodeURIComponent(raw) } catch (e) { qs = raw }
        const t = p.replace('/rest/v1/', '');
        const list = st.DB[t] || (st.DB[t] = []);
        const rep = /return=representation/.test(req.headers.prefer || '');
        let b = null; try { b = body ? JSON.parse(body) : null } catch (e) {}
        if (req.method === 'POST') {
          if (t === 'app_state') (Array.isArray(b) ? b : [b]).forEach(x => {
            const i = list.findIndex(y => y.key === x.key);
            if (i >= 0) list[i] = Object.assign({}, list[i], x); else list.push(x);
          });
          else (Array.isArray(b) ? b : [b]).forEach(x => list.push(Object.assign({ id: st.nextId++ }, x)));
          return json(201, []);
        }
        if (req.method === 'PATCH') {
          const hit = filt(list, qs);
          hit.forEach(x => Object.assign(x, b || {}));
          return json(200, rep ? hit.map(x => Object.assign({}, x)) : []);
        }
        if (req.method === 'DELETE') { const hit = filt(list, qs); st.DB[t] = list.filter(x => !hit.includes(x)); return json(200, []) }
        let r = filt(list, qs);
        const off = /(?:^|&)offset=(\d+)/.exec(qs), lim = /(?:^|&)limit=(\d+)/.exec(qs);
        if (off) r = r.slice(Number(off[1]));
        return json(200, r.slice(0, lim ? Number(lim[1]) : 1000));
      }
      json(200, { status: 1 });
    });
  });
  return new Promise(r => st.server.listen(0, '127.0.0.1', () => { st.port = st.server.address().port; r(st) }));
}

/* ═══ البيانات — بصيغة الجامعة حرفاً بحرف ═══ */
const row = (crn, st, sec) => [crn, 'MEEN 3311', 'Thermodynamics', sec || '101', 'UT', '0930 - 1045',
  'Smith, John', 'M-CORE - G034', st];
const AT = Date.parse('2026-11-15T07:00:00Z');      /* ١٠ الصبح بالرياض — برّا النوافذ */
const old = new Date(AT - 864e5).toISOString();
const due = new Date(AT - 60000).toISOString();
const DB = { monitored_courses: [], profiles: [], app_events: [], user_schedule: [], pending_changes: [],
  app_state: [{ key: 'runtime', value: { toggles: { monitorPaused: true } } }] };
const user = n => DB.profiles.push({ id: 'u' + n, telegram_chat_id: String(900 + n), is_pro: true,
  subscription_expires_at: null, pushover_key: null, pushover_until: null });
let MID = 1;
const watch = (n, crn, extra) => DB.monitored_courses.push(Object.assign({ id: MID++, user_id: 'u' + n, scope: 'section',
  course_code: 'MEEN 3311', section: '101', crn, term: '202710', last_status: 'CLOSE', followup_done: true,
  followup_at: null, expires_at: null, sections_state: null, notified_at: null, created_at: old }, extra || {}));
/* ٣٠ طالب سؤال متابعتهم مستحق (شعبتهم لسا مقفلة) · وطالب شعبته تفتح هالدورة */
for (let n = 1; n <= 30; n++) { user(n); watch(n, '30222', { section: '102', followup_done: false, followup_at: due }) }
user(99); watch(99, '30111');
const PMU = { M1: [row('30111', 'OPEN', '101'), row('30222', 'CLOSE', '102')], F1: [] };

(async () => {
  const st = await makeOutside(DB, PMU);
  const port = 24500 + (process.pid % 90);
  const c = fork(__filename, [SRV, '--child', '--at=' + new Date(AT).toISOString(), String(st.port), String(port)], { silent: true });
  const get = p => new Promise(resolve => {
    const r = http.request({ host: '127.0.0.1', port, path: p, method: 'GET', headers: { 'X-Admin-Token': ADMIN } }, res => {
      let b = ''; res.setEncoding('utf8'); res.on('data', x => b += x);
      res.on('end', () => { let j = null; try { j = JSON.parse(b) } catch (e) {} resolve(j) });
    });
    r.on('error', () => resolve(null)); r.end();
  });
  const health = () => get('/api/admin/health').then(j => j || {});
  for (let i = 0; i < 150; i++) { if ((await health()).booted) break; await wait(100) }
  /* دورة: نطلبها ونستنى لين تخلص فعلاً (lastCycle.gen في الصحة) */
  const cycle = async () => {
    const r = await get('/api/run-check');
    const t0 = Date.now();
    while (Date.now() - t0 < 90000 && (((await health()).lastCycle || {}).gen || 0) < ((r && r.gen) || 0)) await wait(100);
    return r;
  };
  const fups = () => st.TG.filter(m => /سجّلت/.test(m.text));
  const opens = () => st.TG.filter(m => m.chat === '999' && /فتحت/.test(m.text));

  /* ١) الدورة ما تنتظر الأسئلة */
  const t0 = Date.now();
  const r1 = await cycle();
  ok(r1 && r1.ran, 'الدورة اشتغلت — ' + JSON.stringify(r1));
  for (const t = Date.now(); Date.now() - t < 5000 && !opens().length;) await wait(50);
  const op = opens()[0];
  const before = op ? fups().filter(m => m.at <= op.at).length : -1;
  ok(!!op, '**إشعار «فتحت» وصل** لصاحب الشعبة');
  ok(op && before < 15,
    `**«فتحت» ما تنتظر أسئلة المتابعة**: وصلت بعد ${before} سؤال من 30 (كانت بعدها كلها — قرابة ثانية للسؤال)` +
    (op ? ` · بعد ${((op.at - t0) / 1000).toFixed(1)} ثانية من بداية الدورة` : ''));

  /* ٣) دورة ثانية والأسئلة لسا ترسل: القفل يمنع نسخة ثانية منها */
  const r2 = await cycle();
  ok(r2 && r2.ran, 'دورة ثانية اشتغلت والأسئلة لسا ترسل — ' + JSON.stringify(r2));

  /* ٢) الأسئلة كلها توصل، كل واحد مرة، وتنعلّم منتهية */
  for (const t = Date.now(); Date.now() - t < 60000 && fups().length < 30;) await wait(200);
  await wait(1500);
  const per = {};
  fups().forEach(m => { per[m.chat] = (per[m.chat] || 0) + 1 });
  eq(fups().length, 30, '**الأسئلة الثلاثين كلها وصلت**');
  eq(Object.values(per).filter(n => n > 1).length, 0, '**ولا سؤال مكرر** (القفل — حتى والدورة الثانية بدأت وهي ترسل)');
  eq(DB.monitored_courses.filter(m => m.user_id !== 'u99' && !(m.followup_done === true && m.followup_at == null)).length, 0,
    'وكلها انعلّمت منتهية في القاعدة');
  eq(opens().length, 1, 'و«فتحت» مرة وحدة');

  c.kill();
  st.server.close();
  if (out.length) console.log(out.join('\n'));
  console.log(`أسئلة المتابعة ما تأخّر «فتحت»: ${pass} نجحت · ${fail} فشلت`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('  ✗ انهار: ' + (e && e.stack || e)); process.exit(1) });
