/* شبكة أمان الطلبات — لقيناها في فحص ما قبل التسجيل المبكر (٥ ديسمبر ٢٠٢٦، وطلب محمد: «تتاكد ان السيرفر … كلهم
   تمام … ومرح نواجه مشاكل او ثغرات بكرا»).
   سجل Render: السيرفر في الإنتاج **انهار** ٤ ديسمبر 09:44 UTC (exit 1) بـERR_HTTP_HEADERS_SENT من /api/me/ai: الصفحة
   تسأل حالة المساعد مع كل فتح، والنقطة كانت ترسل 200 **قبل** ما تقرأ من القاعدة، فقراءة تتعثّر ⇒ 500 فوق رد انرسل ⇒ خطأ
   ما انمسك في معالج async ⇒ Node يخرج. Render رجّعه بعد ثوانٍ — بس الانهيار وسط دورة المراقبة يترك شعبة «مفتوحة»
   محجوزة بلا إشعار، ويوم التسجيل القاعدة أبطأ.
   ١) الحارس نفسه (reqGuard · reqFault — مقتطع من السيرفر بين علامتيه): خطأ قبل الرد ⇒ 500 · بعد الرد ⇒ يقفله ولا
      يرمي · رمي مباشر · صفحة لا API ⇒ نص · السجل والإنذار بلا الاستعلام (فيه رموز) ومهرّب.
   ٢) السيرفر الحقيقي: /api/me/ai والقاعدة تنقطع ⇒ 500 مرتّب لا انهيار ولا تعليق، والسيرفر يكمل · والمعالج كله ملفوف
      بالحارس (خطأ في أي نقطة ما يطيّح العملية).
   node tests/test-req-guard.js [server.js] */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { Readable } = require('stream');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));

let pass = 0, fail = 0;
const out = [];
const ok = (c, m) => { if (c) { pass++ } else { fail++; out.push('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b),
  `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const wait = ms => new Promise(r => setTimeout(r, ms));

/* الانهيار ما يطيّح الاختبار نفسه: نسجّله ونحكم عليه */
const REJ = [], EXC = [];
process.on('unhandledRejection', e => REJ.push(e));
process.on('uncaughtException', e => EXC.push(e));
const crashes = () => REJ.concat(EXC).map(e => String((e && (e.code || e.message)) || e));

/* رد مزيّف يتصرّف مثل ServerResponse: writeHead مرة وحدة وبعدها ERR_HTTP_HEADERS_SENT */
const fakeRes = (opt = {}) => {
  let setCalls = 0;
  const r = {
    headersSent: false, writableEnded: false, status: 0, headers: null, body: null, destroyed: false, ends: 0,
    writeHead(c, h) {
      if (r.headersSent) {
        const e = new Error('Cannot write headers after they are sent to the client'); e.code = 'ERR_HTTP_HEADERS_SENT'; throw e;
      }
      r.headersSent = true; r.status = c; r.headers = h || {}; return r;
    },
    end(x) { r.ends++; r.writableEnded = true; if (x !== undefined) r.body = x; if (!r.headersSent) { r.headersSent = true; r.status = r.status || 200 } return r },
    setHeader() { setCalls++; if (opt.throwOnSet && setCalls === 1) throw new Error('boom-setheader') },
    getHeader() { return undefined },
    destroy() { r.destroyed = true }
  };
  return r;
};
const fakeReq = url => ({ method: 'GET', url, headers: { host: '127.0.0.1' }, socket: { remoteAddress: '127.0.0.1' },
  connection: { remoteAddress: '127.0.0.1' }, on() { return this }, setEncoding() {} });

/* ═══ ١) الحارس نفسه — مقتطع من السيرفر ═══ */
const src = fs.readFileSync(SRV, 'utf8');
const A = src.indexOf('/* ═══ شبكة أمان الطلبات ═══'), B = src.indexOf('/* ═══ نهاية شبكة أمان الطلبات ═══ */');
ok(A >= 0 && B > A, '**شبكة أمان الطلبات موجودة في السيرفر** (بين العلامتين)');
ok(/const server = http\.createServer\(reqGuard\(async \(req, res\) => \{/.test(src) && /\n  res\.end\(notFoundPage\(\)\);\n\}\)\);\n/.test(src),
  '**المعالج كله ملفوف بالحارس** — http.createServer(reqGuard(async (req, res) => {…}))');
let G = null;
const GA = [], GL = [], GOPS = {};
if (A >= 0 && B > A) {
  try {
    G = new Function('OPS', 'alert', 'esc', 'console', src.slice(A, B) + '\nreturn { reqGuard, reqFault };')(
      GOPS, async (k, t, d) => { GA.push({ k, t, d }) },
      s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
      { log: m => GL.push(String(m)) });
  } catch (e) { ok(false, 'الحارس ينقرأ: ' + e.message) }
}

(async () => {
  if (G) {
    /* (أ) خطأ قبل أي رد ⇒ 500 مرتّب — والسجل والإنذار بلا الاستعلام */
    let r = fakeRes();
    G.reqGuard(async () => { const e = new Error('socket hang up'); e.code = 'ECONNRESET'; throw e })(
      fakeReq('/api/me/ai?t=SECRET-TOKEN'), r);
    await wait(20);
    ok(r.status === 500 && r.writableEnded && JSON.stringify(JSON.parse(r.body || '{}')) === '{"error":"تعذّر"}'
      && /application\/json/.test((r.headers || {})['Content-Type'] || ''),
      '**خطأ قبل الرد ⇒ 500 بـ{"error":"تعذّر"}** — ' + JSON.stringify({ s: r.status, b: r.body }));
    ok(GL.some(l => /^request fault: GET \/api\/me\/ai — ECONNRESET$/.test(l)) && !GL.join('|').includes('SECRET'),
      '**سطر في السجل بالطريقة والمسار ورمز الخطأ — بلا الاستعلام** — ' + JSON.stringify(GL));
    ok(GOPS.lastError && GOPS.lastError.where === 'request GET /api/me/ai' && GOPS.lastError.msg === 'ECONNRESET',
      '«آخر خطأ» في اللوحة — ' + JSON.stringify(GOPS.lastError));
    ok(GA.length === 1 && GA[0].k === 'req-fault' && /\/api\/me\/ai/.test(GA[0].d) && !GA[0].d.includes('SECRET'),
      '**إنذار لمحمد (مرة بالساعة — alert) بلا الاستعلام** — ' + JSON.stringify(GA));

    /* (ب) الرد انرسل ثم خطأ (حالة ٤ ديسمبر): ما نكتب فوقه ولا نرمي — نقفله */
    r = fakeRes();
    G.reqGuard(async (q, s) => { s.writeHead(200); throw new Error('late') })(fakeReq('/api/me/ai'), r);
    await wait(20);
    ok(r.status === 200 && r.writableEnded && r.ends === 1,
      '**الرد انرسل ثم خطأ ⇒ نقفل الرد بلا ما نكتب 500 فوقه** — ' + JSON.stringify({ s: r.status, ends: r.ends }));

    /* (ج) رمي مباشر (دالة مو async) · (د) صفحة لا API ⇒ نص · (هـ) رد مقفول ثم خطأ ⇒ ولا شي */
    r = fakeRes();
    G.reqGuard(() => { throw new Error('sync') })(fakeReq('/'), r);
    await wait(20);
    ok(r.status === 500 && /text\/plain/.test((r.headers || {})['Content-Type'] || '') && /تعذّر/.test(r.body || ''),
      'رمي مباشر في صفحة ⇒ 500 نصاً (لا JSON) — ' + JSON.stringify({ s: r.status, b: r.body }));
    r = fakeRes();
    G.reqGuard(async (q, s) => { s.writeHead(200); s.end('{}'); throw new Error('after-end') })(fakeReq('/api/x'), r);
    await wait(20);
    ok(r.ends === 1 && r.status === 200 && r.body === '{}', 'رد خلص ثم خطأ ⇒ ما نلمسه');
    /* (و) نجاح ⇒ ولا شي من الحارس */
    const before = GL.length;
    r = fakeRes();
    G.reqGuard(async (q, s) => { s.writeHead(204); s.end() })(fakeReq('/api/x'), r);
    await wait(20);
    ok(r.status === 204 && GL.length === before, 'الطلب السليم ما يلمسه الحارس');
    /* (ز) المسار في الإنذار مهرّب (رسائل تيليغرام HTML) */
    r = fakeRes();
    G.reqGuard(async () => { throw new Error('<b>x</b>') })(fakeReq('/api/<i>'), r);
    await wait(20);
    const last = GA[GA.length - 1] || { d: '' };
    ok(/&lt;i&gt;/.test(last.d) && /&lt;b&gt;x&lt;\/b&gt;/.test(last.d) && !/<i>|<b>/.test(last.d),
      'المسار ونص الخطأ في الإنذار مهرّبان — ' + last.d);
    eq(crashes().filter(c => /ECONNRESET|late|sync|after-end|<b>/.test(c)), [], '**ولا خطأ من الحارس طلع «بلا معالج»**');
  }

  /* ═══ ٢) السيرفر الحقيقي ═══ */
  const U1 = 'tok-u1-aaaaaaaaaaaaaaaaaaaa', UID = '0b7e2c1a-4d3f-4a5b-9c8d-1e2f3a4b5c6d';
  const DB = {
    profiles: [{ id: UID, name: 'Student', email: 's@x', telegram_chat_id: null, is_pro: false, subscription_expires_at: null }],
    ai_usage: [], ai_spend_day: [], ai_threads: [], app_state: [], app_events: [], monitored_courses: []
  };
  let FAIL_PROFILES = false;
  const TG = [];
  const sel = (rows, qs) => {
    const q = Object.fromEntries(qs.split('&').filter(Boolean).map(s => { const i = s.indexOf('='); return [s.slice(0, i), s.slice(i + 1)] }));
    let r = rows.slice();
    for (const [k, v] of Object.entries(q)) {
      const m = /^eq\.(.*)$/.exec(v || ''); if (m && !['select', 'order', 'limit', 'offset'].includes(k)) r = r.filter(x => String(x[k]) === m[1]);
    }
    return r.slice(0, q.limit ? Number(q.limit) : 1000);
  };
  const https = require('https');
  https.request = function (opts, cb) {
    const host = opts.hostname || '', p = String(opts.path || '');
    const chunks = [];
    const req = {
      on(ev, fn) { if (ev === 'error') req._err = fn; return req },
      setTimeout() { return req }, destroy() {}, write(d) { chunks.push(d) },
      end() {
        /* انقطاع شبكة على قراءة ملف الطالب: sb() ترمي (outGuard ⇒ reject) — مثل تعثّر القاعدة الحقيقي */
        if (FAIL_PROFILES && /\/rest\/v1\/profiles/.test(p)) {
          setImmediate(() => req._err && req._err(Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' })));
          return;
        }
        let o = '[]', code = 200;
        if (p.startsWith('/auth/v1/user')) {
          const t = String((opts.headers && opts.headers.Authorization) || '').replace('Bearer ', '');
          if (t === U1) o = JSON.stringify({ id: UID, email: 's@x' }); else { code = 401; o = '{}' }
        } else if (host === 'api.telegram.org') { TG.push(chunks.join('')); o = JSON.stringify({ ok: true, result: {} }) }
        else if (host === 'api.anthropic.com' || host.includes('pushover')) { code = 500; o = '{}' }
        else if (!host.includes('pmu.edu.sa') && p.startsWith('/rest/v1/')) {
          const [pp, raw = ''] = p.split('?'); let qs; try { qs = decodeURIComponent(raw) } catch (e) { qs = raw }
          const table = pp.replace('/rest/v1/', '');
          if (opts.method === 'GET') o = JSON.stringify(sel(DB[table] || [], qs));
          else if (opts.method === 'POST' && table === 'app_state') {
            const b = JSON.parse(chunks.join('') || '{}'); const i = DB.app_state.findIndex(x => x.key === b.key);
            if (i >= 0) DB.app_state[i] = b; else DB.app_state.push(b);
          }
        }
        const res = new Readable({ read() { this.push(o); this.push(null) } });
        res.statusCode = code; res.headers = {};
        setImmediate(() => cb(res));
      }
    };
    return req;
  };
  /* نلتقط معالج الطلبات كما سلّمه السيرفر لـhttp.createServer — نفس اللي يشتغل في الإنتاج */
  let HANDLER = null;
  const realCreate = http.createServer;
  http.createServer = function (...a) { HANDLER = a.find(x => typeof x === 'function') || null; return realCreate.apply(http, a) };

  const PORT = 24200 + (process.pid % 100), TOKEN = 'admin-token-for-tests';
  Object.assign(process.env, {
    PORT: String(PORT), ADMIN_TOKEN: TOKEN, SITE_ENV: 'dev', ACTIVE_TERM: '202710',
    SB_URL: 'https://fake.supabase.co', SUPABASE_URL: 'https://fake.supabase.co',
    SB_SERVICE_KEY: 'k', SUPABASE_SERVICE_KEY: 'k', SUPABASE_SERVICE_ROLE_KEY: 'k',
    TELEGRAM_TOKEN: 'tg', ADMIN_CHAT_ID: '5555', FREE_BETA: 'false', ANTHROPIC_API_KEY: 'sk-test', MONITOR_ENABLED: 'false'
  });
  const realLog = console.log;
  const LOGS = [];
  console.log = (...a) => { LOGS.push(a.map(String).join(' ')) };
  require(SRV);
  http.createServer = realCreate;

  const call = (p, method, { tok, admin, body } = {}) => new Promise(resolve => {
    const data = body ? JSON.stringify(body) : null;
    const headers = {};
    if (tok) headers.Authorization = 'Bearer ' + tok;
    if (admin) headers['X-Admin-Token'] = TOKEN;
    if (data) { headers['Content-Type'] = 'application/json'; headers['Content-Length'] = Buffer.byteLength(data) }
    const r = http.request({ host: '127.0.0.1', port: PORT, path: p, method, headers }, res => {
      let o = ''; res.setEncoding('utf8'); res.on('data', c => o += c);
      res.on('end', () => { let j; try { j = JSON.parse(o) } catch (e) { j = o } resolve({ status: res.statusCode, j }) });
      res.on('error', () => resolve({ status: res.statusCode, j: null, cut: true }));
    });
    /* رد ما يخلص = معلّق (هذا اللي يصير لما ينكتب 500 فوق 200 وينهار المعالج) */
    r.setTimeout(4000, () => { r.destroy(); resolve({ status: 'hang', j: null }) });
    r.on('error', e => resolve({ status: 'error', j: String(e && e.code) }));
    if (data) r.write(data); r.end();
  });

  await wait(500);
  let r = await call('/api/admin/ai', 'POST', { admin: true, body: { mode: 'all' } });
  ok(r.status === 200, 'المساعد «للكل» من اللوحة (عشان الحالة تقرأ من القاعدة) — ' + JSON.stringify(r).slice(0, 120));

  /* سليم: حالة المساعد للطالب المسجّل */
  r = await call('/api/me/ai', 'GET', { tok: U1 });
  ok(r.status === 200 && r.j && typeof r.j.on === 'boolean', 'حالة المساعد للمسجّل (والقاعدة سليمة) — ' + JSON.stringify(r).slice(0, 120));

  /* **حالة ٤ ديسمبر**: القاعدة تنقطع وقت قراءة ملفه */
  const before = crashes().length;
  FAIL_PROFILES = true;
  r = await call('/api/me/ai', 'GET', { tok: U1 });
  FAIL_PROFILES = false;
  await wait(100);
  ok(r.status === 500 && r.j && r.j.error === 'تعذّر',
    '**القاعدة تنقطع وقت فتح الصفحة ⇒ /api/me/ai يرجّع 500 مرتّباً** (كان 200 ثم تعليق وانهيار) — ' + JSON.stringify(r).slice(0, 120));
  eq(crashes().slice(before), [], '**ولا خطأ «بلا معالج» — السيرفر ما ينهار** (كان ERR_HTTP_HEADERS_SENT ⇒ exit 1)');
  r = await call('/api/me/ai', 'GET', { tok: U1 });
  ok(r.status === 200 && r.j && typeof r.j.on === 'boolean', 'ورجعت القاعدة ⇒ الحالة طبيعية والسيرفر يكمل — ' + JSON.stringify(r).slice(0, 100));

  /* المعالج الحقيقي ملفوف: خطأ من أول سطر فيه (أي نقطة) ⇒ 500 من الحارس لا انهيار */
  ok(typeof HANDLER === 'function', 'التقطنا معالج الطلبات');
  if (HANDLER) {
    const b2 = crashes().length, tg0 = TG.length;
    const fr = fakeRes({ throwOnSet: true });
    HANDLER(fakeReq('/api/monitor-status?k=SECRET-TOKEN'), fr);
    await wait(150);
    eq(crashes().slice(b2), [], '**خطأ داخل المعالج الحقيقي ما يطلع «بلا معالج»** — العملية ما تخرج');
    ok(fr.status === 500 && fr.writableEnded, '**ويرجع 500 من الحارس** — ' + JSON.stringify({ s: fr.status, b: fr.body }));
    ok(LOGS.some(l => /^request fault: GET \/api\/monitor-status — boom-setheader$/.test(l)) && !LOGS.join('|').includes('SECRET'),
      'وسطر في سجل السيرفر بلا الاستعلام — ' + JSON.stringify(LOGS.filter(l => /request fault/.test(l))));
    await wait(150);
    const msgs = TG.slice(tg0).join('|');
    ok(msgs.includes('خطأ في طلب') && msgs.includes('/api/monitor-status') && !msgs.includes('SECRET'),
      'وإنذار لمحمد على تلقرام بالمسار بلا الاستعلام — ' + msgs.slice(0, 160));
  }
  r = await call('/api/monitor-status', 'GET');
  ok(r.status === 200, 'والسيرفر شغّال بعدها — /api/monitor-status ' + r.status);

  console.log = realLog;
  done();
})().catch(e => { ok(false, 'انهار الاختبار: ' + (e && e.stack || e)); done() });

function done() {
  if (out.length) console.log(out.join('\n'));
  console.log(`شبكة أمان الطلبات: ${pass} نجحت · ${fail} فشلت`);
  process.exit(fail ? 1 : 0);
}
