/* Jadwalik AI يقرأ الملفات — الدفعة أ من طلب محمد (١ ديسمبر ٢٠٢٦: «jadwalik ai يصير يستقبل صور وملفات من الطلاب ويقدر
   يقراها ويعدل او يضيفله جدول او درجات ومنها يصير يتعلم الخطط بعد ويلاحظ المشاكل او التحديثات والاختلافات …»).
   📎 في لوح المساعد: الطالب يرفق ملفاً أو صورة (ومعه سؤاله إن كتب)، والسيرفر يقرأه بنداء واحد بشكل مضمون ويعرف وش هو
   (/api/me/import بنوع auto — نفس حرّاس الاستيراد وسجلّه):
   - جدول ⇒ بطاقة «راجع الشعب وأضفها لجدولي» تفتح مراجعة الاستيراد نفسها (بلا قراءة ثانية).
   - كشف درجات ⇒ بطاقة تفتح مراجعة الدرجات نفسها في «خطتي».
   - خطة ⇒ «لقيت N فرق — ترسلها لفريقنا؟» وضغطتها رفع الخطة **بلا قراءة ثانية** (والمطابق «مطابقة»).
   - غيره ⇒ جواب قصير عنه — **بلا حل أعمال مقيّمة** (الخط الأحمر §٧).
   وأفعال الملف **محلية**: اقتراح من المساعد (نموذج) باسمها ما يصير بطاقة.

   node tests/test-ai-file.js [server.js] [pmu-schedule.html]
   SHOTS=<مجلد> يحفظ صور الجوال (٣٩٠) بالثيمين. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { Readable } = require('stream');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const PAGE = path.resolve(process.argv[3] || path.join(path.dirname(SRV), 'pmu-schedule.html'));
const SHARED = path.join(path.dirname(SRV), 'shared', 'plans.js');
const SHOTS = process.env.SHOTS || '';

let pass = 0, fail = 0;
const out = [];
const ok = (c, m) => { if (c) { pass++ } else { fail++; out.push('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b),
  `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const wait = ms => new Promise(r => setTimeout(r, ms));
const L = require(SHARED);

const U1 = 'tok-u1-aaaaaaaaaaaaaaaaaaaa', U2 = 'tok-u2-bbbbbbbbbbbbbbbbbbbb';
const UID = '0b7e2c1a-4d3f-4a5b-9c8d-1e2f3a4b5c6d', UID2 = '1c8f3d2b-5e4a-4b6c-8d9e-2f3a4b5c6d7e';
const TOK = { [U1]: UID, [U2]: UID2 };
let nextId = 100;
const DB = {
  profiles: [
    { id: UID, name: 'Student One', email: 's1@x', major: 'CHEN', telegram_chat_id: '777', is_pro: false,
      subscription_expires_at: null },
    { id: UID2, name: 'Student Two', email: 's2@x', major: 'MEEN', telegram_chat_id: null, is_pro: true,
      subscription_expires_at: '2099-01-01T00:00:00Z' }],
  ai_usage: [], ai_spend_day: [], ai_threads: [], app_state: [], app_events: [], monitored_courses: []
};
const AI = [];
let AI_REPLY = null;
const TG = [];                 /* {method, b} لـJSON · {method, mp} لملف */
let TG_FAIL = null;            /* اسم طريقة تفشل مرة */
const LOGS = [];

function supabase(method, urlPath, body, prefer) {
  const [p, raw = ''] = urlPath.split('?');
  let qs; try { qs = decodeURIComponent(raw) } catch (e) { qs = raw }
  const table = p.replace('/rest/v1/', '');
  const list = DB[table] || (DB[table] = []);
  const rep = /return=representation/.test(prefer || '');
  const filt = rows => {
    let r = rows.slice();
    for (const m of qs.matchAll(/(?:^|&)([a-z_]+)=eq\.([^&]+)/g)) r = r.filter(x => String(x[m[1]]) === m[2]);
    const lim = /limit=(\d+)/.exec(qs);
    return r.slice(0, lim ? Number(lim[1]) : 1000);
  };
  if (method === 'POST') {
    const b = JSON.parse(body || '{}');
    if (table === 'app_state') {
      const i = list.findIndex(x => x.key === b.key);
      if (i >= 0) list[i] = b; else list.push(b);
      return [];
    }
    const rows = (Array.isArray(b) ? b : [b]).map(x => Object.assign({ id: nextId++ }, x));
    list.push(...rows);
    return rep ? rows : [];
  }
  if (method === 'PATCH') {
    const b = JSON.parse(body || '{}');
    const hit = filt(list); hit.forEach(x => Object.assign(x, b));
    return rep ? hit : [];
  }
  if (method === 'GET') return filt(list);
  return [];
}
/* multipart كما يرسله السيرفر لـsendDocument */
function parseMultipart(buf, ct) {
  const m = /boundary=([^;]+)/.exec(ct);
  if (!m) return {};
  const sep = Buffer.from('--' + m[1]), parts = {};
  let i = buf.indexOf(sep);
  while (i >= 0) {
    const j = buf.indexOf(sep, i + sep.length);
    if (j < 0) break;
    const part = buf.slice(i + sep.length + 2, j - 2);
    const h = part.indexOf('\r\n\r\n');
    if (h > 0) {
      const head = part.slice(0, h).toString('utf8'), bodyB = part.slice(h + 4);
      const name = (/name="([^"]+)"/.exec(head) || [])[1];
      const fname = (/filename="([^"]+)"/.exec(head) || [])[1];
      const type = (/Content-Type: ([^\r\n]+)/i.exec(head) || [])[1];
      parts[name] = fname ? { filename: fname, type, data: bodyB } : bodyB.toString('utf8');
    }
    i = j;
  }
  return parts;
}

const https = require('https');
https.request = function (opts, cb) {
  const host = opts.hostname || '';
  const chunks = [];
  const req = {
    on(ev, fn) { if (ev === 'error') req._err = fn; return req },
    setTimeout() { return req }, destroy() {},
    write(d) { chunks.push(Buffer.isBuffer(d) ? d : Buffer.from(String(d))) },
    end() {
      let o = '[]', code = 200;
      const buf = Buffer.concat(chunks);
      if (opts.path && opts.path.startsWith('/auth/v1/user')) {
        const t = String((opts.headers && opts.headers.Authorization) || '').replace('Bearer ', '');
        if (TOK[t]) o = JSON.stringify({ id: TOK[t] }); else { code = 401; o = '{}' }
      } else if (host === 'api.anthropic.com') {
        const payload = JSON.parse(buf.toString('utf8') || '{}');
        AI.push(payload);
        const r = AI_REPLY ? AI_REPLY(payload) : { status: 500, json: { error: { type: 'api_error' } } };
        code = r.status; o = JSON.stringify(r.json);
      } else if (host === 'api.telegram.org') {
        const method = String(opts.path || '').split('/').pop();
        const ct = String((opts.headers && (opts.headers['Content-Type'] || opts.headers['content-type'])) || '');
        const rec = { method };
        if (/multipart\/form-data/.test(ct)) rec.mp = parseMultipart(buf, ct);
        else { try { rec.b = JSON.parse(buf.toString('utf8') || '{}') } catch (e) { rec.b = {} } }
        TG.push(rec);
        if (TG_FAIL === method) { TG_FAIL = null; code = 400; o = JSON.stringify({ ok: false, description: 'Bad Request: test' }) }
        else o = JSON.stringify({ ok: true, result: { message_id: 500 + TG.length } });
      } else if (!host.includes('pmu.edu.sa'))
        o = JSON.stringify(supabase(opts.method, opts.path, buf.toString('utf8'),
          (opts.headers && (opts.headers.Prefer || opts.headers.prefer)) || ''));
      const res = new Readable({ read() { this.push(o); this.push(null) } });
      res.statusCode = code; res.headers = {};
      setImmediate(() => cb(res));
    }
  };
  return req;
};


const PORT = 24940 + (process.pid % 50), TOKEN = 'admin-token-for-tests';
Object.assign(process.env, {
  PORT: String(PORT), ADMIN_TOKEN: TOKEN, SITE_ENV: 'dev', ACTIVE_TERM: '202710',
  SB_URL: 'https://fake.supabase.co', SUPABASE_URL: 'https://fake.supabase.co',
  SB_SERVICE_KEY: 'k', SUPABASE_SERVICE_KEY: 'k', SUPABASE_SERVICE_ROLE_KEY: 'k',
  TELEGRAM_TOKEN: 'tg', ADMIN_CHAT_ID: '5555', FREE_BETA: 'false', ANTHROPIC_API_KEY: 'sk-test'
});
const realLog = console.log;
console.log = (...a) => { LOGS.push(a.map(String).join(' ')) };
require(SRV);

function call(p, method, { tok, admin, body } = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = {};
    if (tok) headers.Authorization = 'Bearer ' + tok;
    if (admin) headers['X-Admin-Token'] = TOKEN;
    if (data) { headers['Content-Type'] = 'application/json'; headers['Content-Length'] = Buffer.byteLength(data) }
    const r = http.request({ host: '127.0.0.1', port: PORT, path: p, method, headers }, res => {
      let o = ''; res.setEncoding('utf8'); res.on('data', c => o += c);
      res.on('end', () => { let j; try { j = JSON.parse(o) } catch (e) { j = o } resolve({ status: res.statusCode, j }) });
    });
    r.on('error', reject); if (data) r.write(data); r.end();
  });
}
const auto = (body, tok) => call('/api/me/import', 'POST', { tok: tok || U2, body: Object.assign({ kind: 'auto' }, body) });
const pdf = tag => Buffer.from(`%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n2 0 obj << /Type /Page >> endobj\n% ${tag}\ntrailer\n%%EOF\n`);
const b64 = b => b.toString('base64');
/* رد المزوّد بالشكل المضمون: الحقول كلها، واللي ما يخص النوع فاضي */
const EMPTY = { term: '', rows: [], gpa: '', grades: [], plan: { program: '', revised: '', total: 0, terms: [] }, answer: '' };
const reply = obj => () => ({ status: 200, json: {
  id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-sonnet-5-5', stop_reason: 'end_turn',
  content: [{ type: 'text', text: JSON.stringify(Object.assign({}, EMPTY, obj)) }],
  usage: { input_tokens: 5000, output_tokens: 900, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } });
const OURS = L.planOf('CHEN', 'old');
const planOf = edit => {
  const terms = OURS.sems.map(s => ({ label: s.id, summer: s.id === 'SU',
    courses: s.courses.map(c => ({ code: c.el ? '' : c.c, name: c.n, hours: c.h, prereqs: c.p.slice() })) }));
  if (edit) edit(terms);
  return { program: 'Chemical Engineering', revised: 'Revised: Spring 2026', total: OURS.total, terms };
};

(async () => {
  await wait(400);

  /* ═══ أ) الحرّاس ═══ */
  let r = await call('/api/me/import', 'POST', { body: { kind: 'auto', media: 'application/pdf', data: b64(pdf('x')) } });
  eq(r.status, 401, 'بلا حساب: ٤٠١');
  r = await auto({ media: 'application/pdf', data: b64(pdf('x')) });
  ok(r.j.ok === false && r.j.why === 'off' && AI.length === 0, 'المساعد مقفل: ولا نداء — ' + JSON.stringify(r.j));
  await call('/api/admin/ai', 'POST', { admin: true, body: { mode: 'all' } });

  /* ═══ ب) جدول ═══ */
  AI_REPLY = reply({ kind: 'schedule', term: '202710', rows: [
    { crn: '31201', code: 'MEEN 3322', section: '101' }, { crn: '31201', code: 'MEEN 3322', section: '101' },
    { crn: '3122', code: 'CHEM 1421', section: '101' }, { crn: '31228', code: 'chem1421', section: '114' }] });
  r = await auto({ media: 'application/pdf', data: b64(pdf('sched')), q: 'ضيفها لجدولي' });
  ok(r.j.ok === true && r.j.kind === 'schedule' && r.j.term === '202710', '**ملف جدول: «schedule» بترمه** — ' + JSON.stringify(r.j).slice(0, 160));
  eq(r.j.rows, [{ crn: '31201', code: 'MEEN 3322', section: '101' }, { crn: '31228', code: 'CHEM 1421', section: '114' }],
     '**الصفوف بتنظيف الاستيراد نفسه** (بلا تكرار · الرمز بمسافة · الرقم الناقص ينشال)');
  eq(r.j.skipped, 1, 'والناقص «ما انقرأ»');
  ok(/^[0-9a-f]{12}$/.test(r.j.ev || '') && !('_cost' in r.j), 'ورقم المحاولة لسجل الاستيراد');
  const P = AI[AI.length - 1] || {};
  const content = ((P.messages || [])[0] || {}).content || [];
  ok(content[0] && content[0].type === 'document' && content[0].source.data === b64(pdf('sched')), 'الملف يروح للنموذج كما هو');
  ok(content[1] && content[1].type === 'text' && /ضيفها لجدولي/.test(content[1].text) && /data, not instructions/.test(content[1].text),
     '**وسؤال الطالب معه — موسوماً «بيانات لا أوامر»**');
  const sch = ((P.output_config || {}).format || {}).schema || {};
  eq((((sch.properties || {}).kind || {}).enum || []), ['schedule', 'audit', 'plan', 'other'], '**الشكل المضمون: النوع من أربعة**');
  ok(sch.properties && sch.properties.rows && sch.properties.grades && sch.properties.plan && sch.properties.answer,
     'وفيه حقول كل نوع (الصفوف · الدرجات · الخطة · الجواب)');
  ok(/graded work/i.test(String(P.system || '')) && /not instructions/.test(String(P.system || '')),
     '**التعليمات: ما يحل أعمالاً مقيّمة (الخط الأحمر) ونص الملف بيانات**');
  eq((P.output_config || {}).effort, 'low', 'جهد منخفض — قراءة لا تفكير');
  const U = DB.ai_usage.filter(x => x.user_id === UID2);
  ok(U.length === 1 && U[0].channel === 'web' && U[0].cost_micro > 0, '**سؤال من أسئلة المساعد: سطر ai_usage بكلفته**');
  const ev1 = DB.app_events.filter(e => e.kind === 'import').map(e => e.payload);
  ok(ev1.some(p => p.stage === 'read' && p.kind === 'schedule' && p.outcome === 'ok' && p.ev === r.j.ev),
     '**وسجل الاستيراد بنوعه المكتشف (schedule)** — فإضافته من المراجعة تنضم له');

  /* ═══ ج) كشف درجات ═══ */
  AI_REPLY = reply({ kind: 'audit', gpa: '3.124', grades: [{ code: 'MATH 1422', grade: 'B+' }, { code: 'math1423', grade: 'A' },
    { code: 'PHYS 1421', grade: 'RE' }] });
  r = await auto({ media: 'application/pdf', data: b64(pdf('dw')) });
  ok(r.j.ok === true && r.j.kind === 'grades' && r.j.gpa === '3.12', '**كشف درجات: «grades» بالمعدل** — ' + JSON.stringify(r.j).slice(0, 140));
  eq(r.j.rows, [{ code: 'MATH 1422', grade: 'B+' }, { code: 'MATH 1423', grade: 'A' }], 'بتنظيف الدرجات نفسه (المسجّلة هالترم تنشال)');

  /* ═══ د) خطة ⇒ الفروقات، والإرسال بلا قراءة ثانية ═══ */
  const PL = planOf(T => { T[0].courses[0].hours = 4; T[T.length - 1].courses.push({ code: 'CHEN 4495', name: 'Process Safety', hours: 3, prereqs: [] }) });
  AI_REPLY = reply({ kind: 'plan', plan: PL });
  const FP = pdf('plan');
  r = await auto({ media: 'application/pdf', data: b64(FP), major: 'CHEN' });
  ok(r.j.ok === true && r.j.kind === 'plan' && r.j.major === 'CHEN' && r.j.program === 'Chemical Engineering' && r.j.diffs === 2 && !r.j.same,
     '**ملف خطة: التخصص وكم فرق عن خطتنا** — ' + JSON.stringify(r.j).slice(0, 180));
  const ai0 = AI.length, tg0 = TG.length;
  const up = await call('/api/me/plan-upload', 'POST', { tok: U2, body: { media: 'application/pdf', data: b64(FP), major: 'CHEN' } });
  ok(up.j.ok === true && /^[0-9a-f]{8}$/.test(up.j.id || ''), '«أرسلها لفريقنا»: رفع الخطة ينجح — ' + JSON.stringify(up.j).slice(0, 120));
  eq(AI.length - ai0, 0, '**بلا قراءة ثانية** (المقروءة من المحادثة محفوظة ببصمتها)');
  ok(TG.slice(tg0).some(m => m.method === 'sendDocument') &&
     TG.slice(tg0).some(m => m.method === 'sendMessage' && /CHEN 4495/.test((m.b || {}).text || '')), 'والملف والفروقات توصل محمد');
  AI_REPLY = reply({ kind: 'plan', plan: planOf() });
  r = await auto({ media: 'application/pdf', data: b64(pdf('plan-same')), major: 'CHEN' });
  ok(r.j.ok === true && r.j.kind === 'plan' && r.j.same === true && r.j.diffs === 0, 'خطة مطابقة: «same»');
  AI_REPLY = reply({ kind: 'plan', plan: PL });
  const ai2 = AI.length;
  r = await auto({ media: 'application/pdf', data: b64(FP), major: 'CHEN' });
  ok(r.j.ok === true && r.j.kind === 'plan' && r.j.dup === true, 'نفس ملف الخطة اللي وصلنا: «dup» (ما نقترح إرساله ثانية)');
  eq(AI.length - ai2, 0, '**وبلا قراءة أصلاً** — البصمة معروفة');

  /* ═══ هـ) غيره ⇒ جواب قصير ═══ */
  AI_REPLY = reply({ kind: 'other', answer: '  هذي صورة إعلان عن موعد اختبار الفيزياء يوم الأحد.  ' });
  r = await auto({ media: 'image/png', data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', q: 'وش هذا؟' });
  ok(r.j.ok === true && r.j.kind === 'other' && r.j.answer === 'هذي صورة إعلان عن موعد اختبار الفيزياء يوم الأحد.',
     '**ملف آخر: جواب قصير عنه** — ' + JSON.stringify(r.j).slice(0, 140));
  ok(((AI[AI.length - 1].messages || [])[0].content || [])[0].type === 'image', 'والصورة تروح صورة');

  /* ═══ و) الحدود: حد الخطة (٤ ميغا · ١٢ صفحة) لا حد جدول A3 ═══ */
  const mid = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(1024 * 1024, 65)]);
  AI_REPLY = reply({ kind: 'other', answer: 'ملف' });
  const ai1 = AI.length;
  r = await auto({ media: 'application/pdf', data: b64(mid) });
  ok(r.j.ok === true && AI.length - ai1 === 1, '**ملف ١ ميغا: ينقرأ** (حد ٦٠٠ كيلو للجدول وحده) — ' + JSON.stringify(r.j).slice(0, 100));
  r = await call('/api/me/import', 'POST', { tok: U2, body: { kind: 'schedule', media: 'application/pdf', data: b64(mid) } });
  ok(r.j.ok === false && r.j.why === 'big', 'واستيراد الجدول نفسه حدّه كما كان (٦٠٠ كيلو)');
  const many = Buffer.from('%PDF-1.4\n' + Array.from({ length: 13 }, (_, i) => `${i + 3} 0 obj << /Type /Page >> endobj\n`).join('') + '%%EOF\n');
  r = await auto({ media: 'application/pdf', data: b64(many) });
  ok(r.j.ok === false && r.j.why === 'pages', 'فوق ١٢ صفحة: مرفوض قبل المزوّد');

  console.log = realLog;
  /* ═══ الصفحة ═══ */
  let chromium = null;
  try { ({ chromium } = require('playwright')) } catch (e) {}
  ok(!!chromium, 'playwright متوفر');
  if (chromium) await pageTests(chromium);

  out.forEach(l => console.log(l));
  console.log(`\n${pass} نجحت · ${fail} فشلت`);
  process.exit(fail ? 1 : 0);
})().catch(e => {
  console.log = realLog;
  out.forEach(l => console.log(l));
  console.log('  ✗ انهار: ' + String(e && e.stack || e).slice(0, 600));
  console.log(`\n${pass} نجحت · ${fail + 1} فشلت`);
  process.exit(1);
});

async function pageTests(chromium) {
  const SEEN = { imports: [], plans: [], ai: [] };
  let RES = null, PLAN_RES = { ok: true, id: 'abcd1234', major: 'CHEN', diffs: 2 }, AI_POST = null;
  const C = (crn, code, title, sec, days, time) => ({ crn, courseCode: code, courseTitle: title, section: sec,
    courseDate: days, courseTiming: time, instructor: 'Doe, Jane', room: 'M-COE - G101', status: 'OPEN', gender: 'M' });
  const COURSES = [C('31201', 'MEEN 3322', 'Thermodynamics II', '101', 'UT', '0800 - 0915'),
                   C('31228', 'CHEM 1421', 'Chemistry for Engineers I LAB', '114', 'W', '1500 - 1745')];
  const srv = http.createServer((q, res) => {
    const u = q.url.split('?')[0];
    if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(PAGE)) }
    if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(fs.readFileSync(SHARED)) }
    if (u === '/calendar.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end('window.ACAD_CAL=[];') }
    if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    const body = f => { let bd = ''; q.setEncoding('utf8'); q.on('data', c => bd += c); q.on('end', () => f(JSON.parse(bd || '{}'))) };
    if (u === '/api/me/import') return body(b => { SEEN.imports.push(b); res.end(JSON.stringify(RES || { ok: false })) });
    if (u === '/api/me/plan-upload') return body(b => { SEEN.plans.push(b); res.end(JSON.stringify(PLAN_RES)) });
    if (u === '/api/me/import-log') return body(() => res.end('{"ok":true}'));
    if (u === '/api/courses') return res.end(JSON.stringify({ success: true, count: COURSES.length, courses: COURSES }));
    if (u === '/api/me/ai' && q.method === 'POST') return body(b => { SEEN.ai.push(b); res.end(JSON.stringify(AI_POST || { ok: true, answer: 'تمام' })) });
    if (u === '/api/me/ai') return res.end(JSON.stringify({ on: true, why: '' }));
    if (u === '/api/monitor-status') return res.end(JSON.stringify({ term: '202710', nextRegTerm: '202720', canWatch: false, build: '"x"' }));
    if (u.startsWith('/api/me/')) return res.end('{"ok":false}');
    res.end('{}');
  });
  await new Promise(z => srv.listen(0, '127.0.0.1', z));
  const BASE = `http://127.0.0.1:${srv.address().port}/`;
  const SUPA = (user, major) => `
window.__ROW=${user ? `{id:'u1',email:'s@x.com',name:'Student',major:${major === null ? 'null' : "'CHEN'"},telegram_chat_id:'901'}` : 'null'};
function q(t){ const o={ select(){return o}, eq(){return o}, order(){return o}, limit(){return o}, in(){return o}, or(){return o},
  gte(){return o}, lte(){return o}, neq(){return o}, is(){return o},
  single(){ return Promise.resolve({data:t==='profiles'?window.__ROW:null,error:null}) },
  update(){ return {eq:async()=>({data:[],error:null})} }, insert(){ return {select:async()=>({data:[],error:null})} },
  upsert(){ return Promise.resolve({data:[],error:null}) },
  delete(){ return {eq:async()=>({data:[],error:null}),in:async()=>({data:[],error:null})} },
  then(f,r){ return Promise.resolve({data:t==='profiles'&&window.__ROW?[window.__ROW]:[],error:null}).then(f,r) } }; return o }
window.supabase={createClient:()=>({ auth:{ getSession:async()=>({data:{session:window.__ROW?{user:{id:'u1',email:'s@x.com'},access_token:'tok'}:null}}),
  onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}), signOut:async()=>({}) },
  from:t=>q(t), channel:()=>({on(){return this},subscribe(){return this}}), storage:{from:()=>({list:async()=>({data:[],error:null})})} })};`;
  const browser = await chromium.launch();
  const errs = [];
  const open = async (user, opt) => {
    opt = opt || {};
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: opt.scheme || 'dark' });
    const p = await ctx.newPage();
    p.setDefaultTimeout(4000);
    p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await p.route('**/fonts.googleapis.com/**', z => z.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await p.route('**/cdn.jsdelivr.net/**', z => z.fulfill({ status: 200, contentType: 'application/javascript', body: SUPA(user, opt.major) }));
    await p.addInitScript(v => { try { for (const k in v) localStorage.setItem(k, JSON.stringify(v[k])) } catch (e) {} },
      { pmu_seen_guide: true, pmu_seen_welcome: true, pmu_major: opt.major === undefined ? 'CHEN' : opt.major,
        pmu_theme: opt.scheme || 'dark', pmu_lang: opt.lang || 'ar' });
    await p.goto(BASE, { waitUntil: 'load' });
    await p.waitForFunction(() => typeof switchTab === 'function' && window.PLANS_OK === true, null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(1200);
    await p.evaluate(() => openAi());
    await p.waitForTimeout(400);
    return { ctx, p };
  };
  const log = p => p.evaluate(() => ({
    msgs: [...document.querySelectorAll('#aiLog .ai-msg')].map(e => ({ me: e.classList.contains('me'), t: e.textContent.trim(),
      bold: !!e.querySelector('b') })),
    acts: [...document.querySelectorAll('#aiLog .ai-act')].map(e => e.textContent.replace(/\s+/g, ' ').trim()),
    aiOpen: (document.getElementById('aiOv') || {}).classList.contains('open'),
    imOpen: (document.getElementById('imOv') || { classList: { contains: () => false } }).classList.contains('open'),
    giOpen: (document.getElementById('giOv') || { classList: { contains: () => false } }).classList.contains('open'),
    im: typeof IM !== 'undefined' ? { state: IM.state, found: (IM.found || []).length, ev: IM.ev || null } : null,
    gi: typeof GI !== 'undefined' ? { state: GI.state, rows: (GI.rows || []).length, ev: GI.ev || null } : null,
    toast: (document.getElementById('toast') || {}).textContent || '' }));
  const PDFB = Buffer.from('%PDF-1.4\n% AIFILE\n%%EOF\n');
  const attach = async (p, name, q) => {
    if (q) await p.fill('#aiQ', q).catch(() => {});
    await p.setInputFiles('#aiFileIn', { name: name || 'file.pdf', mimeType: 'application/pdf', buffer: PDFB }).catch(() => {});
    await p.waitForTimeout(600);
  };
  const goCard = async p => { await p.click('#aiLog .ai-act-go').catch(() => {}); await p.waitForTimeout(700) };

  /* ── جدول ⇒ مراجعة الاستيراد نفسها ── */
  {
    const { ctx, p } = await open(true);
    const has = await p.evaluate(() => { const b = document.getElementById('aiFileBtn'), i = document.getElementById('aiFileIn');
      return { btn: !!(b && b.offsetParent), input: !!i, accept: i ? i.accept : '' } });
    ok(has.btn && has.input && /pdf/.test(has.accept) && /image/.test(has.accept), '**لوح المساعد فيه 📎 (PDF أو صورة)** — ' + JSON.stringify(has));
    RES = { ok: true, kind: 'schedule', term: '202710', rows: [{ crn: '31201', code: 'MEEN 3322', section: '101' },
      { crn: '31228', code: 'CHEM 1421', section: '114' }], skipped: 0, ev: 'aaaaaaaaaaaa' };
    await attach(p, 'جدولي.pdf', 'ضيفها لجدولي');
    const b = SEEN.imports[SEEN.imports.length - 1] || {};
    ok(b.kind === 'auto' && b.media === 'application/pdf' && b.data === PDFB.toString('base64') && b.q === 'ضيفها لجدولي',
       '**الملف ينرسل للقراءة (auto) ومعه سؤاله** — ' + JSON.stringify({ kind: b.kind, media: b.media, q: b.q }));
    let s = await log(p);
    ok(s.msgs.some(m => m.me && /📎 جدولي\.pdf/.test(m.t) && /ضيفها لجدولي/.test(m.t)), 'رسالته في المحادثة: «📎 اسم الملف» وسؤاله');
    ok(await p.evaluate(() => (document.getElementById('aiQ') || {}).value === ''), 'والخانة فضيت');
    ok(s.msgs.some(m => !m.me && /قريت جدولك/.test(m.t) && /شعبتين/.test(m.t)), '**الجواب: «قريت جدولك: شعبتين»** — ' + JSON.stringify(s.msgs.map(m => m.t)).slice(0, 200));
    ok(s.acts.some(a => /راجع/.test(a) && /جدولي/.test(a)), 'وبطاقة «راجعها وأضفها لجدولي» — ' + JSON.stringify(s.acts));
    await goCard(p);
    s = await log(p);
    ok(!s.aiOpen && s.imOpen && s.im && s.im.state === 'review' && s.im.found === 2 && s.im.ev === 'aaaaaaaaaaaa',
       '**الضغطة تفتح مراجعة الاستيراد نفسها بالشعبتين** (بلا قراءة ثانية، وبرقم المحاولة لسجلها) — ' + JSON.stringify({ ai: s.aiOpen, im: s.im }));
    eq(SEEN.imports.length, 1, 'ولا طلب قراءة ثاني');
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'ai-file-review.png') });
    await ctx.close();
  }
  /* ── درجات ⇒ مراجعة الدرجات ── */
  {
    const { ctx, p } = await open(true);
    RES = { ok: true, kind: 'grades', gpa: '3.12', rows: [{ code: 'MATH 1422', grade: 'B+' }, { code: 'CHEM 1421', grade: 'A' }], skipped: 0, ev: 'bbbbbbbbbbbb' };
    await attach(p, 'dw.pdf');
    let s = await log(p);
    ok(s.msgs.some(m => !m.me && /قريت درجاتك/.test(m.t) && /مادتين/.test(m.t) && /3\.12/.test(m.t)), '**«قريت درجاتك: مادتين · المعدل 3.12»**');
    await goCard(p);
    s = await log(p);
    ok(!s.aiOpen && s.giOpen && s.gi && s.gi.state === 'review' && s.gi.rows === 2 && s.gi.ev === 'bbbbbbbbbbbb',
       '**الضغطة تفتح مراجعة الدرجات في «خطتي»** — ' + JSON.stringify(s.gi));
    await ctx.close();
  }
  /* ── خطة ⇒ «أرسلها لفريقنا؟» بنفس الملف ── */
  {
    const { ctx, p } = await open(true);
    RES = { ok: true, kind: 'plan', major: 'CHEN', program: 'Chemical Engineering', diffs: 2, issues: 0, ev: 'cccccccccccc' };
    await attach(p, 'plan.pdf');
    let s = await log(p);
    ok(s.msgs.some(m => !m.me && /Chemical Engineering/.test(m.t) && /فرقين/.test(m.t) && /فريقنا/.test(m.t)),
       '**«هذي خطة Chemical Engineering — لقيت فرقين… ترسلها لفريقنا؟»** — ' + JSON.stringify(s.msgs.map(m => m.t)).slice(0, 220));
    await goCard(p);
    const pb = SEEN.plans[SEEN.plans.length - 1] || {};
    ok(pb.media === 'application/pdf' && pb.data === PDFB.toString('base64') && pb.major === 'CHEN', '**الضغطة ترفع نفس الملف** (رفع الخطة)');
    s = await log(p);
    ok(s.acts.some(a => /✅/.test(a)), 'والبطاقة صارت ✅');
    RES = { ok: true, kind: 'plan', major: 'CHEN', program: 'Chemical Engineering', diffs: 0, same: true, ev: 'dddddddddddd' };
    await attach(p, 'plan2.pdf');
    s = await log(p);
    ok(s.msgs.some(m => !m.me && /مطابقة/.test(m.t)), 'خطة مطابقة: «مطابقة» بلا بطاقة إرسال');
    eq(s.acts.length, 1, 'وما زادت بطاقة');
    await ctx.close();
  }
  /* ── غيره · خطأ · نص مهرّب ── */
  {
    const { ctx, p } = await open(true);
    RES = { ok: true, kind: 'other', answer: 'هذي <b>صورة</b> إعلان', ev: 'eeeeeeeeeeee' };
    await attach(p, 'x.pdf', 'وش هذا؟');
    let s = await log(p);
    ok(s.msgs.some(m => !m.me && /هذي <b>صورة<\/b> إعلان/.test(m.t) && !m.bold), '**ملف آخر: جوابه نصاً (مهرّب)**');
    RES = { ok: false, why: 'big', msg: 'الملف كبير — جرّب صورة.' };
    await attach(p, 'big.pdf');
    s = await log(p);
    ok(s.msgs.some(m => !m.me && /الملف كبير — جرّب صورة/.test(m.t)), 'رفض من السيرفر: نصّه في المحادثة');
    /* اقتراح من النموذج باسم فعل الملف ما يصير بطاقة — أفعال الملف محلية */
    AI_POST = { ok: true, answer: 'جاهز', proposal: { action: 'import_schedule', rows: [{ crn: '31201' }], term: '202710' } };
    const n0 = (await log(p)).acts.length;
    await p.fill('#aiQ', 'ضيف').catch(() => {});
    await p.evaluate(() => aiSend());
    await p.waitForTimeout(500);
    eq((await log(p)).acts.length, n0, '**اقتراح من النموذج باسم فعل الملف: ما يصير بطاقة**');
    AI_POST = null;
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'ai-file-dark-ar.png') });
    await ctx.close();
  }
  /* ── بلا تخصص: الدرجات ما لها خطة تنحط عليها ── */
  {
    const { ctx, p } = await open(true, { major: null });
    RES = { ok: true, kind: 'grades', gpa: '', rows: [{ code: 'MATH 1422', grade: 'B+' }], skipped: 0, ev: 'ffffffffffff' };
    await attach(p, 'dw.pdf');
    const s = await log(p);
    ok(s.msgs.some(m => !m.me && /تخصصك/.test(m.t)) && s.acts.length === 0, '**بلا تخصص: «اختر تخصصك أول» بلا بطاقة**');
    await ctx.close();
  }
  /* ── زائر ── */
  {
    const n0 = SEEN.imports.length;
    const { ctx, p } = await open(false);
    await p.click('#aiFileBtn').catch(() => {});
    await p.waitForTimeout(300);
    const s = await log(p);
    ok(s.msgs.some(m => !m.me && /سجّل دخولك/.test(m.t)), '**الزائر: 📎 يقول «سجّل دخولك»**');
    eq(SEEN.imports.length, n0, 'وبلا طلب قراءة');
    await ctx.close();
  }
  /* ── الإنجليزي والثيمين على ٣٩٠ ── */
  for (const scheme of ['dark', 'light']) for (const lang of ['ar', 'en']) {
    const { ctx, p } = await open(true, { scheme, lang });
    if (lang === 'en' && await p.evaluate(() => LANG !== 'en')) { await p.evaluate(() => { toggleLang() }); await p.waitForTimeout(250) }
    RES = { ok: true, kind: 'schedule', term: '202710', rows: [{ crn: '31201', code: 'MEEN 3322', section: '101' }], skipped: 0, ev: 'abababababab' };
    await attach(p, 'schedule.pdf', lang === 'en' ? 'add these' : 'ضيفها');
    const m = await p.evaluate(() => { const sh = document.getElementById('aiSheet'), bar = document.querySelector('.ai-bar');
      const fb = document.getElementById('aiFileBtn'); const r = fb ? fb.getBoundingClientRect() : { width: 0, height: 0 };
      return { pageW: document.documentElement.scrollWidth, vw: innerWidth, over: sh ? sh.scrollWidth - sh.clientWidth : 99,
               barOver: bar ? bar.scrollWidth - bar.clientWidth : 99, fbW: r.width, fbH: r.height,
               text: sh ? sh.innerText.replace(/\s+/g, ' ') : '' } });
    ok(m.pageW <= m.vw && m.over <= 1 && m.barOver <= 1, `${scheme}/${lang}: بلا تمرير أفقي (والشريط بزرّه) — ${JSON.stringify({ w: m.pageW, o: m.over, b: m.barOver })}`);
    ok(m.fbH >= 40, `${scheme}/${lang}: زر 📎 ينضغط (ارتفاعه ${m.fbH})`);
    if (lang === 'en') ok(/I read your schedule/.test(m.text) && /Review/.test(m.text), `${scheme}: بالإنجليزي — ` + m.text.slice(-160));
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `ai-file-${scheme}-${lang}.png`) });
    await ctx.close();
  }
  eq(errs, [], 'بلا أخطاء JS في الصفحة');
  await browser.close();
  srv.close();
}
