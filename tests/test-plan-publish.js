/* «الخطة الجديدة» من ملف اعتمده محمد — الدفعة د (قرار محمد، ٢ ديسمبر ٢٠٢٦: «نسخة جديدة اختيارية»).
   ملف خطة رفعه طالب ⇒ محمد يضغط «✅ اعتمدها» ⇒ قراءته تصير «الخطة الجديدة» للتخصص **بلا نشر كود**: الحالية «القديمة»
   وتبقى الافتراضية (مثل الكيميكال)، والطالب اللي على الجديدة يختارها من بطاقة النسخة، ومحمد يخليها الافتراضية أو يشيلها
   من اللوحة. وما ننشر إلا قراءة سليمة لتخصص بنسخة وحدة في الكود.
   - المشترك: PlanLogic.publishOk · publishApply (تطبيق ورجوع).
   - السيرفر: الاعتماد ينشر · /plans.js يحملها · السيرفر نفسه يطبّقها · اللوحة (الافتراضية · الشيل) · الرفض بسببه.
   - الصفحة: بطاقة النسخة تطلع للتخصص، والقديمة افتراضية، والجديدة بموادها.
   البيانات مخترعة — الخطة من خطتنا نفسها بتعديلات.
   node tests/test-plan-publish.js [server.js] [pmu-schedule.html] [admin.html] [shared/plans.js] */
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');
const crypto = require('crypto');
const { Readable } = require('stream');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const PAGE = path.resolve(process.argv[3] || path.join(path.dirname(SRV), 'pmu-schedule.html'));
const ADMIN_HTML = path.resolve(process.argv[4] || path.join(path.dirname(SRV), 'admin.html'));
const SHARED = path.resolve(process.argv[5] || path.join(__dirname, '..', 'shared', 'plans.js'));

let pass = 0, fail = 0;
const out = [];
const ok = (c, m) => { if (c) { pass++ } else { fail++; out.push('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b),
  `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const wait = ms => new Promise(r => setTimeout(r, ms));
const codesOf = p => p ? p.sems.flatMap(s => s.courses.map(c => c.c)) : [];

/* ═══ ١) المشترك — publishOk · publishApply ═══ */
const L = require(SHARED);
const has = typeof L.publishApply === 'function' && typeof L.publishOk === 'function';
ok(has, '**PlanLogic.publishApply و publishOk موجودتان**');
const ORIG = L.PLANS.ACCT;
/* الخطة الجديدة كما يبنيها السيرفر: مواد ALIS ⇒ ISLM/UNIV، وخانات الاختياري برموز N */
const SWAP = { 'ALIS 1211': ['ISLM 1221', 'Islamic Cultures, Values & Society'], 'ALIS 1212': ['UNIV 1221', 'Generative AI & Prompt Engineering'],
  'ALIS 2211': ['UNIV 2221', 'Leadership and Teamwork'], 'ALIS 2212': ['UNIV 2222', 'Systems Thinking for Innovations'] };
let elN = 0;
const NEWP = { name: ORIG.name, ar: ORIG.ar, total: ORIG.total, tech: {}, sems: ORIG.sems.map(s => ({ id: s.id, label: s.label, hrs: s.hrs,
  courses: s.courses.map(c => c.el ? { c: 'ACCT N' + (++elN), n: c.n, h: c.h, p: [], el: 1 }
    : SWAP[c.c] ? { c: SWAP[c.c][0], n: SWAP[c.c][1], h: c.h, p: [] } : { c: c.c, n: c.n, h: c.h, p: c.p.slice() }) })) };
if (has) {
  ok(L.publishOk(NEWP, 'ACCT'), 'خطة سليمة تنقبل');
  const bad = JSON.parse(JSON.stringify(NEWP)); bad.sems[1].courses[0].p = ['ACCT 9999'];
  const dup = JSON.parse(JSON.stringify(NEWP)); dup.sems[1].courses.push(dup.sems[0].courses[0]);
  const elBad = JSON.parse(JSON.stringify(NEWP)); elBad.sems.find(s => s.courses.some(c => c.el)).courses.find(c => c.el).c = 'ACCT E1';
  const idBad = JSON.parse(JSON.stringify(NEWP)); idBad.sems[0].id = 'Y1';
  const hBad = JSON.parse(JSON.stringify(NEWP)); hBad.sems[0].courses[0].h = null;
  eq([bad, dup, elBad, idBad, hBad].map(x => L.publishOk(x, 'ACCT')), [false, false, false, false, false],
     '**publishOk يرفض: متطلب لمادة مو فيها (يقفلها للأبد) · مكررة · رمز خانة قديم (E — يلخبط علامات النسختين) · ترم ما نعرفه · ساعات ناقصة**');
  /* الاسم من ملف رفعه طالب وقرأه النموذج، و«خطتي» ترسم الأسماء HTML — وسم في الاسم = سكربت عند كل طلاب التخصص */
  const nmBad = JSON.parse(JSON.stringify(NEWP)); nmBad.sems[0].courses[1].n = 'Written <img src=x onerror=alert(1)> Communication';
  eq([L.publishOk(nmBad, 'ACCT'), L.publishOk(NEWP, 'AC.T'),
      typeof L.pubName === 'function' ? L.pubName(nmBad.sems[0].courses[1].n) : null],
     [false, false, 'Written img src x onerror alert(1) Communication'],
     '**اسم مادة فيه وسم ما ينقبل (الصفحة ترسم الأسماء HTML) · ولا رمز تخصص غريب · وpubName ينظّفه لحروف أسماء خططنا**');
  eq(L.publishApply([{ major: 'ACCT', def: 'old', plan: NEWP }]), ['ACCT'], 'publishApply تطبّقها');
  ok(L.PLANS.ACCT === NEWP && L.PLANS.ACCT_OLD === ORIG && L.hasAltPlan('ACCT'),
     '**الجديدة مكان التخصص والأصلية «_OLD» — ونسختان للتخصص**');
  eq([L.planVerDefault('ACCT'), L.planVerOf('ACCT', 'new'), L.planVerOf('ACCT', 'ACCT:new'), L.planVerStore('ACCT', 'new')],
     ['old', 'old', 'new', 'ACCT:new'], '**القديمة الافتراضية: «new» بلا ختم ما تعني اختارها (مثل الكيميكال) · المختومة تُحترم**');
  ok(L.planOf('ACCT', 'old') === ORIG && codesOf(L.planOf('ACCT', 'new')).includes('ISLM 1221'), 'planOf: القديمة الأصلية · الجديدة بموادها');
  eq(L.publishApply([{ major: 'ACCT', def: 'new', plan: NEWP }]), ['ACCT'], 'وتنطبق ثانية (تبديل الافتراضي)');
  eq(L.planVerDefault('ACCT'), 'new', 'def:new ⇒ الجديدة الافتراضية');
  eq(L.publishApply([{ major: 'MEEN', plan: NEWP }, { major: 'ACCT', plan: Object.assign({}, NEWP, { total: 0 }) }]), [],
     '**تخصص له نسختان في الكود (الميكانيكال) ما ينطبق · وخطة ناقصة ما تنطبق**');
  ok(L.PLANS.ACCT === ORIG && !L.PLANS.ACCT_OLD && !L.hasAltPlan('ACCT') && L.planVerDefault('ACCT') === 'new' &&
     L.PLANS.MEEN_OLD && L.hasAltPlan('MEEN') && L.planVerDefault('CHEN') === 'old',
     '**وكل نداء يرجّع اللي قبله: التخصص رجع لأصله، والميكانيكال والكيميكال ما انلمسوا**');
}

/* ═══ ٢) السيرفر ═══ */
const U1 = 'tok-acct-aaaaaaaaaaaaaaaaaaa', U2 = 'tok-meen-bbbbbbbbbbbbbbbbbbb';
const ID1 = '6b4d8e5f-0a7c-4b9d-8e2f-3a4b5c6d7e8f', ID2 = '7c5e9f6a-1b8d-4c0e-9f3a-4b5c6d7e8f9a';
const U3 = 'tok-acct-ccccccccccccccccccc', ID3 = '8d6fa07b-2c9e-4d1f-8a4b-5c6d7e8f9a0b';
const TOK = { [U1]: ID1, [U2]: ID2, [U3]: ID3 };
let nextId = 100;
const DB = {
  profiles: [
    { id: ID1, name: 'Acct Student', email: 'a@x', major: 'ACCT', plan_ver: 'new', telegram_chat_id: '7301', is_pro: true,
      subscription_expires_at: new Date(Date.now() + 90 * 864e5).toISOString() },
    { id: ID2, name: 'Meen Student', email: 'm@x', major: 'MEEN', plan_ver: 'new', telegram_chat_id: null, is_pro: true,
      subscription_expires_at: new Date(Date.now() + 90 * 864e5).toISOString() },
    { id: ID3, name: 'Acct Student Two', email: 'c@x', major: 'ACCT', plan_ver: 'new', telegram_chat_id: null, is_pro: true,
      subscription_expires_at: new Date(Date.now() + 90 * 864e5).toISOString() }],
  ai_usage: [], ai_spend_day: [], ai_threads: [], app_state: [], app_events: [], monitored_courses: []
};
const AI = [];
let AI_REPLY = null;
const TG = [];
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
        let b = {}; try { b = JSON.parse(buf.toString('utf8') || '{}') } catch (e) {}
        TG.push({ method, b });
        o = JSON.stringify({ ok: true, result: { message_id: 600 + TG.length } });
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
const PORT = 20345 + (process.pid % 50), TOKEN = 'admin-token-for-tests';
Object.assign(process.env, {
  PORT: String(PORT), ADMIN_TOKEN: TOKEN, SITE_ENV: 'dev', ACTIVE_TERM: '202710',
  SB_URL: 'https://fake.supabase.co', SUPABASE_URL: 'https://fake.supabase.co',
  SB_SERVICE_KEY: 'k', SUPABASE_SERVICE_KEY: 'k', SUPABASE_SERVICE_ROLE_KEY: 'k',
  TELEGRAM_TOKEN: 'tg', ADMIN_CHAT_ID: '5555', FREE_BETA: 'false', ANTHROPIC_API_KEY: 'sk-test'
});
const realLog = console.log;
console.log = (...a) => { LOGS.push(a.map(String).join(' ')) };
delete require.cache[require.resolve(SHARED)];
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
      res.on('end', () => { let j; try { j = JSON.parse(o) } catch (e) { j = o } resolve({ status: res.statusCode, j, h: res.headers }) });
    });
    r.on('error', reject); if (data) r.write(data); r.end();
  });
}
let UPD = 70000;
const press = (chat, data) => call('/tg-webhook', 'POST', { body: { update_id: ++UPD, callback_query: {
  id: 'cq' + UPD, from: { id: Number(chat), is_bot: false, first_name: 'M' }, chat_instance: 'ci', data,
  message: { message_id: 40 + UPD % 50, date: Math.floor(Date.now() / 1000), chat: { id: Number(chat), type: 'private' },
             from: { id: 1, is_bot: true, first_name: 'Jadwalik' }, text: '…' } } } });
const reply = obj => () => ({ status: 200, json: {
  id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-sonnet-5-5', stop_reason: 'end_turn',
  content: [{ type: 'text', text: JSON.stringify(obj) }],
  usage: { input_tokens: 9000, output_tokens: 2500, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } });
const pdf = tag => Buffer.from(`%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n2 0 obj << /Type /Page >> endobj\n% ${tag}\ntrailer\n%%EOF\n`).toString('base64');
/* ملف الخطة كما يقرأه النموذج — من الخطة الأصلية بتعديلات */
const asFile = (plan, program, edit) => {
  const terms = plan.sems.map(s => ({ label: s.label, summer: s.id === 'SU',
    courses: s.courses.map(c => ({ code: c.el ? '' : c.c, name: c.n, hours: c.h, prereqs: c.p.slice() })) }));
  if (edit) edit(terms);
  const total = terms.reduce((n, t) => n + t.courses.reduce((m, c) => m + c.hours, 0), 0);
  return { kind: 'plan', program, revised: 'Revised: Fall 2026', total, terms };
};
const HOSTILE = 'Written <img src=x onerror=alert(1)> Communication';
const NEWFILE = asFile(ORIG, 'Accounting', T => { T.forEach(t => t.courses.forEach(c => {
  if (SWAP[c.code]) { c.name = SWAP[c.code][1]; c.code = SWAP[c.code][0] } }));
  T[0].courses.find(c => c.code === 'COMM 1311').name = HOSTILE });
const upload = async (file, tok, tag) => { AI_REPLY = reply(file);
  return call('/api/me/plan-upload', 'POST', { tok, body: { media: 'application/pdf', data: pdf(tag) } }) };
const lastId = () => { const m = TG.filter(x => x.method === 'sendMessage' && String(x.b.chat_id) === '5555' && x.b.reply_markup).pop();
  const d = m && m.b.reply_markup.inline_keyboard[0][0].callback_data; return d ? d.split(':')[2] : null };
const adminSays = () => TG.filter(x => x.method === 'sendMessage' && String(x.b.chat_id) === '5555').map(x => x.b.text).pop() || '';
/* رسالة الفروقات (آخر قطعة — عليها الزرّان) */
const prePress = () => (TG.filter(x => x.method === 'sendMessage' && String(x.b.chat_id) === '5555' && x.b.reply_markup).pop() || { b: {} }).b.text || '';
const plansJs = async () => { const r = await new Promise(res => http.get({ host: '127.0.0.1', port: PORT, path: '/plans.js' }, rs => {
  const parts = []; rs.on('data', c => parts.push(c)); rs.on('end', () => res({ etag: rs.headers.etag, body: Buffer.concat(parts) })) })); return r };
const inVm = body => { const ctx = { console: { log() {} } }; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(body.toString('utf8'), ctx); return ctx };
const FILE_ETAG = '"' + crypto.createHash('sha1').update(fs.readFileSync(SHARED)).digest('hex').slice(0, 16) + '"';

(async () => {
  await wait(500);
  await call('/api/admin/ai', 'POST', { admin: true, body: { mode: 'all' } });
  const js0 = await plansJs();
  ok(js0.etag === FILE_ETAG && js0.body.equals(fs.readFileSync(SHARED)), 'بلا منشور: /plans.js الملف نفسه بايت ببايت');

  /* ── الرفع والاعتماد ── */
  let r = await upload(NEWFILE, U1, 'acct-new');
  ok(r.j && r.j.ok && r.j.diffs > 0, 'رفع خطة المحاسبة الأحدث — ' + JSON.stringify(r.j).slice(0, 100));
  const id = lastId();
  ok(/تنزل على طول «الخطة الجديدة» لطلاب التخصص — اختيارية/.test(prePress()),
     '**رسالة الفروقات تقول قبل الضغط وش يسوي «✅»: تنزل «الخطة الجديدة» اختيارية** — ' + prePress().split('\n').pop().slice(0, 110));
  const rec = () => ((DB.app_state.find(x => x.key === 'plan-uploads-dev') || {}).value || { list: [] }).list.find(e => e.id === id) || {};
  ok(id && rec().status === 'pending' && rec().plan && Array.isArray(rec().plan.terms),
     '**الرفع المعلّق محفوظ ومعه قراءته — «✅ اعتمدها» ينشرها ولو بعد نشر كود**');
  await press('5555', `plu:ok:${id}`);
  await wait(200);
  const pub = (DB.app_state.find(x => x.key === 'plans-published') || {}).value || {};
  const E = (pub.list || [])[0] || {};
  ok(E.major === 'ACCT' && E.def === 'old' && E.upload === id && E.plan && codesOf(E.plan).includes('ISLM 1221') &&
     !codesOf(E.plan).includes('ALIS 1211'), '**«✅ اعتمدها»: «الخطة الجديدة» للمحاسبة محفوظة (app_state — للبيئتين)، والقديمة الافتراضية**');
  ok(E.plan && E.plan.sems.map(s => s.id).join(',') === ORIG.sems.map(s => s.id).join(',') && E.plan.ar === ORIG.ar &&
     E.plan.sems.find(s => s.id === 'F1').label === ORIG.sems.find(s => s.id === 'F1').label,
     'وبترمات خطتنا وأسمائها (F1 … SU …)');
  ok(E.plan && E.plan.sems.flatMap(s => s.courses).filter(c => c.el).every(c => /^ACCT N\d+$/.test(c.c)),
     '**خانات الاختياري برموز N — غير رموز القديمة (ACCT E1)**');
  const comm = E.plan ? E.plan.sems.flatMap(s => s.courses).find(c => c.c === 'COMM 1311') || {} : {};
  ok(comm.n === 'Written img src x onerror alert(1) Communication' &&
     !!E.plan && E.plan.sems.every(s => s.courses.every(c => !/[<>"`]/.test(c.n))),
     '**اسم فيه وسم من الملف ينحفظ منظّفاً — ولا «<» في الخطة المنشورة** — ' + JSON.stringify(comm.n));
  ok(/ونزلت «الخطة الجديدة» لتخصص <b>المحاسبة<\/b>/.test(adminSays()) && /اختيارية/.test(adminSays()) && /الخطط المنشورة/.test(adminSays()),
     '**رسالة محمد: نزلت «الخطة الجديدة» اختيارية — وتقدر تخليها الافتراضية أو تشيلها من اللوحة** — ' + adminSays().slice(0, 120));
  const toStudent = TG.filter(x => x.method === 'sendMessage' && String(x.b.chat_id) === '7301').map(x => x.b.text).pop() || '';
  ok(/نزلت «الخطة الجديدة» لتخصص <b>المحاسبة<\/b>/.test(toStudent) && /بطاقة النسخة/.test(toStudent),
     '**والطالب: «نزلت الخطة الجديدة لتخصص المحاسبة — اختارها من بطاقة النسخة»** — ' + toStudent.slice(0, 120));
  ok(rec().status === 'ok' && !('plan' in rec()), 'والرفع صار «معتمد» وقراءته انشالت من السجل');

  /* ── /plans.js يحملها ── */
  const js1 = await plansJs();
  ok(js1.etag !== FILE_ETAG && /publishApply\(/.test(js1.body.toString('utf8')), '**/plans.js تغيّر (بصمة جديدة — المثبَّت يتحدّث) ويحملها**');
  const V = inVm(js1.body);
  ok(V.PlanLogic && V.PlanLogic.hasAltPlan('ACCT') && V.PlanLogic.planVerDefault('ACCT') === 'old' &&
     codesOf(V.PlanLogic.planOf('ACCT', 'new')).includes('ISLM 1221') && codesOf(V.PlanLogic.planOf('ACCT', 'old')).includes('ALIS 1211'),
     '**الصفحة (الملف المخدوم في متصفح): نسختان للمحاسبة، القديمة افتراضية، والجديدة بموادها**');
  /* ── السيرفر نفسه طبّقها (المساعد واللوحة) ── */
  r = await call('/api/admin/users', 'GET', { admin: true });
  const us = ((r.j || {}).users || []).find(u => u.id === ID1) || {};
  ok(us.planAlt === true && us.planDef === 'old' && us.planVer === 'old', '**السيرفر طبّقها: شارة النسخة في اللوحة للطالب (القديمة)** — ' + JSON.stringify({ a: us.planAlt, d: us.planDef }));
  r = await call('/api/admin/health', 'GET', { admin: true });
  const hp = ((r.j || {}).plansPub || [])[0] || {};
  ok(hp.major === 'ACCT' && hp.applied && hp.def === 'old' && hp.courses > 40 && hp.total === NEWFILE.total,
     'اللوحة: بطاقة «📚 الخطط المنشورة» تعرفها — ' + JSON.stringify(hp));

  /* ── اللوحة: الافتراضية والشيل ── */
  r = await call('/api/admin/plans-pub', 'POST', { admin: true, body: { major: 'ACCT', def: 'new' } });
  const js2 = await plansJs();
  ok(r.status === 200 && inVm(js2.body).PlanLogic.planVerDefault('ACCT') === 'new' && js2.etag !== js1.etag,
     '**«⭐ اجعلها الافتراضية»: الجديدة افتراضية في /plans.js**');
  r = await call('/api/admin/plans-pub', 'POST', { admin: true, body: { major: 'ACCT', remove: true } });
  const js3 = await plansJs();
  ok(r.status === 200 && js3.etag === FILE_ETAG && js3.body.equals(fs.readFileSync(SHARED)),
     '**«🗑️ شيلها»: /plans.js رجع الملف نفسه بايت ببايت**');
  r = await call('/api/admin/users', 'GET', { admin: true });
  ok(((((r.j || {}).users || []).find(u => u.id === ID1)) || {}).planAlt === false, 'والسيرفر رجع لخطته الأصلية');

  /* ── البيئة الثانية نشرت: تلقطها (اللوحة تقرأ من القاعدة) ── */
  DB.app_state.push({ key: 'plans-published', value: { list: [{ major: 'ACCT', def: 'old', at: Date.now(), upload: 'x', plan: E.plan }] } });
  DB.app_state = DB.app_state.filter((x, i, a) => x.key !== 'plans-published' || i === a.map(y => y.key).lastIndexOf('plans-published'));
  r = await call('/api/admin/plans-pub', 'GET', { admin: true });
  ok(r.status === 200 && ((r.j.plans || [])[0] || {}).applied && /publishApply\(/.test((await plansJs()).body.toString('utf8')),
     '**المنشور من البيئة الثانية ينطبق هنا (القراءة من القاعدة)**');
  await call('/api/admin/plans-pub', 'POST', { admin: true, body: { major: 'ACCT', remove: true } });

  /* ── الرفض بسببه — ولا شي ينشر ── */
  const OURS_M = L.planOf('MEEN', 'new');
  r = await upload(asFile(OURS_M, 'Mechanical Engineering', T => { T[0].courses[0].hours = 4 }), U2, 'meen');
  ok(/ما تنزل للطلاب لحالها \(تخصصه له نسختان في الكود\)/.test(prePress()),
     '**وقبل الضغط: «ما تنزل للطلاب لحالها» وليش (الميكانيكال)** — ' + prePress().split('\n').pop().slice(0, 110));
  await press('5555', `plu:ok:${lastId()}`);
  await wait(150);
  ok(/نسختان في الكود/.test(adminSays()) && !((DB.app_state.find(x => x.key === 'plans-published') || {}).value || { list: [] }).list.length,
     '**تخصص له نسختان في الكود (الميكانيكال): «ما تنزل نسخة ثالثة بلا جلسة تطوير» — وما نشرنا شي** — ' + adminSays().slice(0, 90));
  r = await upload(asFile(ORIG, 'Accounting', T => { T[2].courses[0].prereqs = ['ACCT 9999'] }), U1, 'acct-ghost');
  ok(/ما تنزل للطلاب لحالها \(في قراءة الملف أخطاء\)/.test(prePress()), '**وقبل الضغط: «في قراءة الملف أخطاء»**');
  await press('5555', `plu:ok:${lastId()}`);
  await wait(150);
  ok(/أخطاء/.test(adminSays()) && !((DB.app_state.find(x => x.key === 'plans-published') || {}).value || { list: [] }).list.length,
     '**قراءة فيها متطلب لمادة مو في الملف: «ما ننشرها كذا» — أخطاء PDF تُبلَّغ ولا تُنقل**');
  /* اسم البرنامج في الملف ما طابق تخصصاً — قارنّاه بتخصص الطالب، فما ينشر خطة ملف ما ندري لأي برنامج */
  r = await upload(asFile(ORIG, 'Degree Plan', T => T.forEach(t => t.courses.forEach(c => {
    if (SWAP[c.code]) { c.name = SWAP[c.code][1]; c.code = SWAP[c.code][0] } }))), U3, 'acct-guess');
  ok(r.j && r.j.ok && /ما تنزل للطلاب لحالها \(ما عرفنا التخصص من اسم البرنامج في الملف\)/.test(prePress()),
     '**تخصص مخمّن من الطالب: «ما تنزل لحالها» قبل الضغط** — ' + prePress().split('\n').pop().slice(0, 110));
  await press('5555', `plu:ok:${lastId()}`);
  await wait(150);
  ok(/ما عرفنا التخصص/.test(adminSays()) && !((DB.app_state.find(x => x.key === 'plans-published') || {}).value || { list: [] }).list.length,
     '**وبعد «✅» ما نشرنا شي** — ' + adminSays().slice(0, 90));

  /* ── الصفحة: بطاقة النسخة للمحاسبة، والقديمة افتراضية ── */
  await upload(asFile(ORIG, 'Accounting', T => T.forEach(t => t.courses.forEach(c => {
    if (SWAP[c.code]) { c.name = SWAP[c.code][1]; c.code = SWAP[c.code][0] } }))).valueOf(), U1, 'acct-again');
  await press('5555', `plu:ok:${lastId()}`);
  await wait(150);
  const served = (await plansJs()).body;
  ok(/publishApply\(/.test(served.toString('utf8')), 'منشورة ثانية للصفحة');
  const { chromium } = require('playwright');
  const srv = http.createServer((q2, res) => {
    const u = q2.url.split('?')[0];
    if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(PAGE)) }
    if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(served) }
    if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (u === '/api/courses') return res.end(JSON.stringify({ success: true, count: 0, courses: [] }));
    if (u === '/api/monitor-status') return res.end(JSON.stringify({ freeBeta: false, plans: {} }));
    res.end(u.startsWith('/api/me/') ? '{"ok":false}' : '{}');
  });
  await new Promise(z => srv.listen(0, z));
  const browser = await chromium.launch();
  const errs = [];
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await page.route('**/fonts.googleapis.com/**', z => z.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.route('**/cdn.jsdelivr.net/**', z => z.fulfill({ status: 200, contentType: 'application/javascript',
    body: 'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from:()=>({select(){return this},eq(){return this},order(){return this},limit(){return this},then:(f)=>f({data:[],error:null})}),channel:()=>({on(){return this},subscribe(){return this}})})};' }));
  await page.addInitScript(() => { try { localStorage.setItem('pmu_seen_guide', 'true'); localStorage.setItem('pmu_seen_welcome', 'true');
    localStorage.setItem('pmu_major', '"ACCT"'); localStorage.setItem('pmu_plan_ver', '"new"') } catch (e) {} });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof switchTab === 'function', null, { timeout: 15000 });
  await page.evaluate(() => switchTab('plan'));
  await page.waitForTimeout(500);
  const pv = await page.evaluate(() => ({ ver: PLAN_VER, card: (document.getElementById('planVerBox') || {}).innerText || '',
    old: PLAN.some(s => s.courses.some(c => c.c === 'ALIS 1211')) }));
  ok(/لو كنت على الخطة الجديدة/.test(pv.card) && pv.ver === 'old' && pv.old,
     '**الصفحة: بطاقة النسخة للمحاسبة «لو كنت على الخطة الجديدة بدّلها» — والقديمة افتراضية ولو المتصفح يقول new بلا ختم** — ' + JSON.stringify(pv).slice(0, 120));
  const nv = await page.evaluate(() => { setPlanVer('new'); return { ver: PLAN_VER, raw: PLAN_VER_RAW,
    isl: PLAN.some(s => s.courses.some(c => c.c === 'ISLM 1221')), el: PLAN.some(s => s.courses.some(c => c.c === 'ACCT N1')) } });
  ok(nv.ver === 'new' && nv.raw === 'ACCT:new' && nv.isl && nv.el, '**«الجديدة»: موادها (ISLM 1221 · خانات N) واختياره مختوم «ACCT:new»** — ' + JSON.stringify(nv));
  /* دفاع ثانٍ في الصفحة: اسم المادة يتهرّب في «خطتي» والمقترح ولو وصل بوسم */
  const xs = await page.evaluate(() => {
    const c = window.PLANS.ACCT.sems[0].courses.find(x => x.c === 'COMM 1311');
    c.n = '<img id="xss1" src="x">'; renderPlan();
    return { inj: document.querySelectorAll('img#xss1').length,
      pc: [...document.querySelectorAll('.pc-name')].some(e => e.textContent.includes('<img id="xss1"')),
      sug: [...document.querySelectorAll('.sug-name')].some(e => e.textContent.includes('<img id="xss1"')) } });
  ok(xs.inj === 0 && xs.pc && xs.sug, '**«خطتي» والمقترح يهرّبان اسم المادة: ما ينحقن عنصر، والاسم يطلع نصاً** — ' + JSON.stringify(xs));
  ok(errs.length === 0, 'الصفحة بلا أخطاء: ' + errs.slice(0, 2).join(' | '));

  /* ── اللوحة: البطاقة بزرّيها ── */
  const ap = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const aerrs = [];
  ap.on('pageerror', e => aerrs.push(String(e).slice(0, 160)));
  const html = fs.readFileSync(ADMIN_HTML, 'utf8');
  const hasCard = /function plansPubHTML\(/.test(html);
  ok(hasCard, '**اللوحة فيها بطاقة «📚 الخطط المنشورة»**');
  if (hasCard) {
    await ap.setContent('<div id="x"></div><script>const esc = s => String(s==null?"":s).replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",\'"\':"&quot;"}[c]));</script>');
    const fn = html.slice(html.indexOf('function plansPubHTML('), html.indexOf('async function pubDef('));
    const t = await ap.evaluate(f => { eval(f + ';window.__f=plansPubHTML'); document.getElementById('x').innerHTML = window.__f({ plansPub: [
      { major: 'ACCT', ar: 'المحاسبة', def: 'old', at: Date.now(), applied: true, courses: 47, total: 128 }] });
      return document.getElementById('x').innerText }, fn);
    ok(/الخطط المنشورة/.test(t) && /المحاسبة/.test(t) && /اجعلها الافتراضية/.test(t) && /شيلها/.test(t) && /اختيارية/.test(t),
       'البطاقة: التخصص · اختيارية · «⭐ اجعلها الافتراضية» · «🗑️ شيلها» — ' + t.replace(/\n/g, ' ').slice(0, 120));
  }
  ok(aerrs.length === 0, 'اللوحة بلا أخطاء: ' + aerrs.slice(0, 2).join(' | '));
  await browser.close(); srv.close();

  out.forEach(l => realLog(l));
  realLog(`\n${pass} نجحت · ${fail} فشلت`);
  process.exit(fail ? 1 : 0);
})().catch(e => { out.forEach(l => realLog(l)); realLog('انهار الاختبار: ' + (e && e.stack || e)); process.exit(1) });
