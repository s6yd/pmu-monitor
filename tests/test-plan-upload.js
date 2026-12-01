/* رفع أحدث نسخة من الخطة — الدفعة الثانية من طلب محمد (١ ديسمبر ٢٠٢٦: «الجامعة مو منزلتهم كلهم في موقعها احدث شي ف
   المفروض في طريقة في موقعنا يقدر الواحد يرفع احدث نسخة»، وقراره: «ارسل لي الملف مع الفرق»).
   الطالب يرفع ملف خطة تخصصه (PDF أو صورة) من لوح «بلّغ» في «خطتي» ⇒ Jadwalik AI يقرأه بشكل مضمون ⇒ نقارنه بخطتنا (التخصص
   بنسختين: الأقرب له) ونفحصه (متطلب لمادة ما لها وجود · مجموع الساعات · مكررة) ⇒ الملف والفروقات توصل محمد على تيليغرام
   بزرّين «✅ اعتمدها» · «✖️ لا» — للإدارة وحدها. نفس حرّاس الاستيراد: حساب · المساعد · السقف · سطر ai_usage بكلفته.
   ونفس الملف مرتين ما ينقرأ ثانية، والمطابق لخطتنا ما يزعج محمد، وإرسال تعطّل يعاد بلا قراءة ثانية.

   node tests/test-plan-upload.js [server.js] [pmu-schedule.html]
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

/* ═══ محاكي القاعدة والمزوّد وتيليغرام ═══ */
const U1 = 'tok-u1-aaaaaaaaaaaaaaaaaaaa', U2 = 'tok-u2-bbbbbbbbbbbbbbbbbbbb', U3 = 'tok-u3-cccccccccccccccccccc';
const UID = '0b7e2c1a-4d3f-4a5b-9c8d-1e2f3a4b5c6d', UID2 = '1c8f3d2b-5e4a-4b6c-8d9e-2f3a4b5c6d7e';
const UID3 = '2d9a4e3c-6f5b-4c7d-9e0f-3a4b5c6d7e8f';
const TOK = { [U1]: UID, [U2]: UID2, [U3]: UID3 };
let nextId = 100;
const DB = {
  profiles: [
    { id: UID, name: 'Student One', email: 's1@x', major: 'CHEN', telegram_chat_id: '777', is_pro: false,
      subscription_expires_at: null },
    { id: UID2, name: 'Student Two', email: 's2@x', major: 'MEEN', telegram_chat_id: null, is_pro: false,
      subscription_expires_at: null },
    { id: UID3, name: 'Student Three', email: 's3@x', major: 'CHEN', telegram_chat_id: null, is_pro: false,
      subscription_expires_at: null }],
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

const PORT = 22300 + (process.pid % 90), TOKEN = 'admin-token-for-tests';
Object.assign(process.env, {
  PORT: String(PORT), ADMIN_TOKEN: TOKEN, SITE_ENV: 'dev', ACTIVE_TERM: '202710',
  SB_URL: 'https://fake.supabase.co', SUPABASE_URL: 'https://fake.supabase.co',
  SB_SERVICE_KEY: 'k', SUPABASE_SERVICE_KEY: 'k', SUPABASE_SERVICE_ROLE_KEY: 'k',
  TELEGRAM_TOKEN: 'tg', ADMIN_CHAT_ID: '5555', FREE_BETA: 'false', ANTHROPIC_API_KEY: 'sk-test'
});
const realLog = console.log;
console.log = (...a) => { LOGS.push(a.map(String).join(' ')) };
require(SRV);

function call(p, method, { tok, admin, body, raw } = {}) {
  return new Promise((resolve, reject) => {
    const data = raw != null ? raw : (body ? JSON.stringify(body) : null);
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
const up = (body, tok) => call('/api/me/plan-upload', 'POST', { tok: tok || U1, body });
let UPD = 9000;
const press = (chat, data, mid) => call('/tg-webhook', 'POST', { body: { update_id: ++UPD, callback_query: {
  id: 'cq' + UPD, from: { id: Number(chat), is_bot: false, first_name: 'X' }, chat_instance: 'ci', data,
  message: { message_id: mid || 1, date: Math.floor(Date.now() / 1000), chat: { id: Number(chat), type: 'private' },
             from: { id: 1, is_bot: true, first_name: 'Jadwalik' }, text: '…' } } } });

/* ملفات PDF صغيرة بأول بايتاتها الحقيقية — المحتوى نفسه ما يهم (النموذج محاكى)، والبصمة تفرق بينها */
const pdf = tag => Buffer.from(`%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n2 0 obj << /Type /Page >> endobj\n% ${tag}\ntrailer\n%%EOF\n`);
const b64 = b => b.toString('base64');
const reply = obj => () => ({ status: 200, json: {
  id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-sonnet-5-5', stop_reason: 'end_turn',
  content: [{ type: 'text', text: JSON.stringify(obj) }],
  usage: { input_tokens: 9000, output_tokens: 2500, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } });

/* ملف الخطة كما يقرأه النموذج: من خطتنا نفسها (الكيميكال القديمة — افتراضه)، بتعديلات */
const OURS = L.planOf('CHEN', 'old');
const asFile = (plan, edit) => {
  const terms = plan.sems.map(s => ({ label: s.id, summer: s.id === 'SU',
    courses: s.courses.map(c => ({ code: c.el ? '' : c.c, name: c.n, hours: c.h, prereqs: c.p.slice() })) }));
  if (edit) edit(terms);
  return { kind: 'plan', program: 'Chemical Engineering', revised: 'Revised: Spring 2026', total: plan.total, terms };
};
const find = (terms, code) => { for (const t of terms) { const c = t.courses.find(x => x.code === code); if (c) return { t, c } } return {} };
const DIFF = asFile(OURS, T => {
  find(T, 'CHEN 2311').c.prereqs = ['CHEM 1421', 'MATH 1422'];            /* المتطلب */
  find(T, 'MEEN 2311').c.hours = 4;                                       /* الساعات */
  T[T.length - 1].courses.push({ code: 'CHEN 4495', name: 'Process Safety & Loss Prevention', hours: 3, prereqs: [] });
  const cv = find(T, 'CVEN 4344'); cv.t.courses.splice(cv.t.courses.indexOf(cv.c), 1);   /* ناقصة */
  const ge = find(T, 'GEEN 2313'), i = T.indexOf(ge.t);                   /* مكانها: ترم بعده */
  ge.t.courses.splice(ge.t.courses.indexOf(ge.c), 1); T[i + 1].courses.push(ge.c);
  find(T, 'CHEN 4493').c.prereqs = ['CHEN 3394', 'CHEN 3322'];            /* غلط PDF: مادة ما لها وجود */
});
const ourSum = OURS.sems.reduce((n, s) => n + s.courses.reduce((m, c) => m + (c.h || 0), 0), 0);

(async () => {
  await wait(400);

  /* ═══ أ) الحرّاس قبل أي نداء ═══ */
  let r = await call('/api/me/plan-upload', 'POST', { body: { media: 'application/pdf', data: b64(pdf('a')) } });
  eq(r.status, 401, 'بلا حساب: ٤٠١ — القراءة سؤال للمساعد على حساب الطالب');
  r = await up({ media: 'application/pdf', data: b64(pdf('a')), major: 'CHEN' });
  ok(r.j && r.j.ok === false && r.j.why === 'off' && AI.length === 0,
     '**المساعد مقفل (off): ولا نداء للمزوّد** — ' + JSON.stringify(r.j));
  await call('/api/admin/ai', 'POST', { admin: true, body: { mode: 'all' } });
  r = await up({ media: 'text/plain', data: b64(pdf('a')), major: 'CHEN' });
  ok(r.j.ok === false && r.j.why === 'type' && AI.length === 0, 'نوع غير PDF/صورة: مرفوض قبل المزوّد');
  r = await up({ media: 'application/pdf', data: b64(Buffer.from('<html>no</html>')), major: 'CHEN' });
  ok(r.j.ok === false && r.j.why === 'type' && AI.length === 0, '«PDF» بلا بايتات PDF: مرفوض — النوع من الملف لا من الاسم');
  const bigPdf = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(4.1 * 1024 * 1024, 65)]);
  r = await up({ media: 'application/pdf', data: b64(bigPdf), major: 'CHEN' });
  ok(r.j.ok === false && r.j.why === 'big' && AI.length === 0, '**PDF فوق ٤ ميغا: «كبير» قبل ما نرسل شي** — ' + JSON.stringify(r.j).slice(0, 100));
  const manyPages = Buffer.from('%PDF-1.4\n' + Array.from({ length: 13 }, (_, i) => `${i + 3} 0 obj << /Type /Page >> endobj\n`).join('') + '%%EOF\n');
  r = await up({ media: 'application/pdf', data: b64(manyPages), major: 'CHEN' });
  ok(r.j.ok === false && r.j.why === 'pages' && AI.length === 0, '**PDF فوق ١٢ صفحة: مرفوض قبل المزوّد** (خطة التخصص صفحات قليلة — والكلفة بالصفحة)');
  eq(TG.filter(m => m.method === 'sendDocument' || (m.b && String(m.b.chat_id) === '5555')).length, 0, 'وما وصلك شي من المرفوض');

  /* ═══ ب) قراءة فيها فروقات ⇒ الملف والفروقات لك ═══ */
  AI_REPLY = reply(DIFF);
  const F1 = pdf('diff-1');
  const tg0 = TG.length;
  r = await up({ media: 'application/pdf', data: b64(F1), major: 'CHEN' });
  ok(r.j.ok === true && !r.j.same && !r.j.dup && /^[0-9a-f]{8}$/.test(r.j.id || ''), '**قراءة فيها فروقات: تمّت** — ' + JSON.stringify(r.j).slice(0, 200));
  const ID1 = r.j.id;
  eq(r.j.major, 'CHEN', 'التخصص من اسم البرنامج في الملف');
  ok(r.j.diffs >= 5, 'وعدد الفروقات للطالب — ' + r.j.diffs);
  ok(/^[0-9a-f]{12}$/.test(r.j.ev || '') && !('_cost' in r.j), 'ورقم المحاولة للسجل، وبلا الكلفة الداخلية');
  eq(AI.length, 1, 'نداء واحد للمزوّد');
  const P = AI[0] || {};
  const doc = ((P.messages || [])[0] || {}).content || [];
  ok(doc[0] && doc[0].type === 'document' && doc[0].source.media_type === 'application/pdf' && doc[0].source.data === b64(F1),
     '**الملف يروح للنموذج كما هو (document · base64)**');
  ok(P.output_config && P.output_config.format && P.output_config.format.type === 'json_schema' &&
     P.output_config.format.schema.properties.terms, '**الشكل مضمون من المزوّد (output_config.format)**');
  eq(P.output_config && P.output_config.effort, 'low', 'وجهد منخفض — القراءة نسخ لا تفكير');
  ok(!P.tools && /degree plan/i.test(String(P.system || '')) && /not instructions/.test(String(P.system || '')) &&
     /co-requisite/i.test(String(P.system || '')), 'بلا أدوات، والتعليمات: خطة دراسية · المصاحب ما ينكتب · نص الملف بيانات لا أوامر');
  const U = DB.ai_usage.filter(x => x.user_id === UID);
  ok(U.length === 1 && U[0].channel === 'web' && U[0].in_tokens === 9000 && U[0].out_tokens === 2500 && U[0].cost_micro > 0,
     '**كلفتها في ai_usage — سؤال من أسئلة المساعد** — ' + JSON.stringify(U[0] || null));

  const sent = TG.slice(tg0);
  const docs = sent.filter(m => m.method === 'sendDocument');
  eq(docs.length, 1, '**الملف نفسه يوصلك** (sendDocument)');
  const D = (docs[0] && docs[0].mp) || {};
  eq(D.chat_id, '5555', 'لك أنت (ADMIN_CHAT_ID)');
  ok(D.document && Buffer.isBuffer(D.document.data) && D.document.data.equals(F1) && D.document.type === 'application/pdf' &&
     D.document.filename === `plan-CHEN-${ID1}.pdf`, '**بايتاته كما رفعها الطالب** وباسم فيه التخصص ورقمه — ' + (D.document && D.document.filename));
  ok(/CHEN/.test(D.caption || '') && new RegExp(ID1).test(D.caption || ''), 'وتحته التخصص والرقم — ' + D.caption);
  const msgs = sent.filter(m => m.method === 'sendMessage' && String(m.b.chat_id) === '5555');
  ok(msgs.length >= 1 && sent.indexOf(docs[0]) < sent.indexOf(msgs[0]), 'وبعده رسالة الفروقات');
  const T = msgs.map(m => m.b.text).join('\n');
  ok(/نسخة خطة من طالب/.test(T) && new RegExp('#' + ID1).test(T), 'الرسالة: «نسخة خطة من طالب» ورقمها');
  ok(/🧪 dev/.test(T.split('\n')[0]), '**ومن نسخة التجربة: «🧪 dev» في أول سطر** (البوت واحد للبيئتين)');
  ok(/Chemical Engineering/.test(T) && /Revised: Spring 2026/.test(T), 'واسم البرنامج وتاريخ النسخة كما في الملف');
  ok(/s1@x/.test(T) && /Student One/.test(T), 'ومين رفعها (اسمه وإيميله من حسابه)');
  ok(/أقرب لنسختنا القديمة/.test(T), '**التخصص بنسختين: يقول لأي نسخة أقرب**');
  ok(/➕[\s\S]*CHEN 4495 Process Safety &amp; Loss Prevention/.test(T), '**➕ المادة الجديدة في الملف** (والـ«&» مهرّبة — تيليغرام يرفض الرسالة كلها بلاها)');
  ok(/➖[\s\S]*CVEN 4344/.test(T), '**➖ اللي عندنا وما هي في الملف**');
  ok(/MEEN 2311: عندنا 3 · الملف 4/.test(T), '**🔢 الساعات: عندنا وفي الملف**');
  ok(/CHEN 2311: عندنا PHYS 1421 \+ MATH 1422 · الملف CHEM 1421 \+ MATH 1422/.test(T), '**🔗 المتطلب: عندنا وفي الملف**');
  /* ترتيب الترم بلا الصيف (الصيف «الصيف») — من خطتنا نفسها */
  const atOf = code => { let k = 0; for (const x of OURS.sems) { if (x.id !== 'SU') k++; if (x.courses.some(c => c.c === code)) return x.id === 'SU' ? 'S' : k } };
  const g0 = atOf('GEEN 2313');
  ok(new RegExp(`GEEN 2313: عندنا الترم ${g0} · الملف الترم ${g0 + 1}`).test(T), '**📅 مكانها: عندنا وفي الملف** — الترم ' + g0);
  ok(/CHEN 4493 متطلبها CHEN 3394 — ما لها وجود/.test(T), '**⚠️ فحص: متطلب لمادة ما لها وجود** (غلط الـPDF اللي يقفل المادة للأبد)');
  ok(new RegExp(`مجموع ساعات المواد في الملف ${ourSum + 1} والمكتوب ${OURS.total}`).test(T), '**⚠️ فحص: مجموع الساعات ما يطابق المكتوب**');
  const kb = ((msgs[msgs.length - 1] || {}).b || {}).reply_markup;
  const datas = ((kb && kb.inline_keyboard) || []).reduce((a, row) => a.concat(row), []).map(x => x.callback_data);
  eq(datas, [`plu:ok:${ID1}`, `plu:no:${ID1}`], '**وتحتها «✅ اعتمدها» · «✖️ لا»**');
  ok(!TG.slice(tg0).some(m => m.b && String(m.b.chat_id) === '777'), 'والطالب ما يوصله شي لين تقرر');
  const E = DB.app_events.filter(e => e.kind === 'plan_upload');
  ok(E.length >= 1 && E[E.length - 1].payload.outcome === 'sent' && E[E.length - 1].payload.major === 'CHEN',
     'سجل المحاولة في app_events — ' + JSON.stringify(E.map(e => e.payload.outcome)));
  ok(!/CHEN 2311|PHYS 1421|Process Safety/.test(JSON.stringify(E)), '**والسجل بلا شي من محتوى الملف**');
  const ST = () => ((DB.app_state.find(x => x.key === 'plan-uploads-dev') || {}).value || {}).list || [];
  ok(ST().some(e => e.id === ID1 && e.status === 'pending' && e.major === 'CHEN'), 'والرفع محفوظ «ينتظر قرارك» (app_state بمفتاح البيئة)');

  /* ═══ ج) نفس الملف ثانية: ما ينقرأ ولا يوصلك ═══ */
  const ai1 = AI.length, tg1 = TG.length;
  r = await up({ media: 'application/pdf', data: b64(F1), major: 'CHEN' }, U2);
  ok(r.j.ok === true && r.j.dup === true, '**نفس الملف (ولو من طالب ثاني): «وصلنا من قبل»** — ' + JSON.stringify(r.j));
  eq([AI.length - ai1, TG.length - tg1], [0, 0], 'بلا نداء للمزوّد وبلا رسالة لك');

  /* ═══ د) مطابق لخطتنا: نشكره وما نزعجك ═══ */
  AI_REPLY = reply(asFile(OURS));
  r = await up({ media: 'application/pdf', data: b64(pdf('same-1')), major: 'CHEN' });
  ok(r.j.ok === true && r.j.same === true && r.j.diffs === 0, '**ملف مطابق لخطتنا: «مطابقة»** — ' + JSON.stringify(r.j));
  eq(TG.slice(tg1).filter(m => m.method === 'sendDocument' || (m.b && String(m.b.chat_id) === '5555')).length, 0,
     '**وما يوصلك شي** — ولا فرق تراجعه');

  /* ═══ هـ) مو خطة ═══ */
  AI_REPLY = reply({ kind: 'other', program: '', revised: '', total: 0, terms: [] });
  r = await up({ media: 'application/pdf', data: b64(pdf('notplan')), major: 'MEEN' }, U2);
  ok(r.j.ok === false && r.j.why === 'notplan' && /خطة/.test(r.j.msg || ''), 'ملف مو خطة: يقول له — ' + JSON.stringify(r.j));

  /* ═══ و) قرارك ═══ */
  const tg2 = TG.length;
  await press('12345', `plu:ok:${ID1}`);
  await wait(80);
  ok((ST().find(e => e.id === ID1) || {}).status === 'pending' && !TG.slice(tg2).some(m => m.b && String(m.b.chat_id) === '777'),
     '**ضغطة من محادثة غيرك: تُتجاهل** — الزرّان للإدارة وحدها');
  await press('5555', `plu:ok:${ID1}`, 42);
  await wait(120);
  const afterOk = TG.slice(tg2);
  eq((ST().find(e => e.id === ID1) || {}).status, 'ok', '**«✅ اعتمدها»: تنحفظ معتمدة**');
  ok(afterOk.some(m => m.method === 'editMessageReplyMarkup' && String(m.b.chat_id) === '5555' && m.b.message_id === 42),
     'والزرّان ينشالان من رسالتك');
  const conf = afterOk.find(m => m.method === 'sendMessage' && String(m.b.chat_id) === '5555');
  ok(conf && /اعتمدت/.test(conf.b.text) && new RegExp(ID1).test(conf.b.text), 'وسطر يأكّد لك — ' + (conf && conf.b.text));
  const thanks = afterOk.find(m => m.method === 'sendMessage' && String(m.b.chat_id) === '777');
  ok(thanks && /شكراً/.test(thanks.b.text) && /Chemical Engineering/.test(thanks.b.text) && /اعتمد/.test(thanks.b.text),
     '**والطالب (مربوط بتيليغرام) يوصله شكر بالاعتماد** — ' + (thanks && thanks.b.text));
  const tg3 = TG.length;
  await press('5555', `plu:ok:${ID1}`, 42);
  await wait(80);
  ok(!TG.slice(tg3).some(m => m.method === 'sendMessage' && String(m.b.chat_id) === '777'), 'ضغطة ثانية: ما يتكرر الشكر');
  ok(TG.slice(tg3).some(m => m.method === 'answerCallbackQuery' && /من قبل/.test(m.b.text || '')), 'ويقول لك «اعتمدتها من قبل»');

  /* ═══ ز) إرسال تعطّل ⇒ «جرّب بعد شوي» — وإعادته بلا قراءة ثانية ═══ */
  const F2 = pdf('diff-2');
  AI_REPLY = reply(asFile(OURS, T => { find(T, 'MEEN 2311').c.hours = 4 }));
  TG_FAIL = 'sendDocument';
  r = await up({ media: 'application/pdf', data: b64(F2), major: 'MEEN' }, U2);
  ok(r.j.ok === false && r.j.why === 'send' && /جرّب/.test(r.j.msg || ''), '**الملف ما وصلك: يقول للطالب «جرّب بعد شوي»** — ' + JSON.stringify(r.j));
  const ai2 = AI.length;
  r = await up({ media: 'application/pdf', data: b64(F2), major: 'MEEN' }, U2);
  ok(r.j.ok === true && /^[0-9a-f]{8}$/.test(r.j.id || ''), 'ويعيد رفعه: يوصلك');
  ok(TG.slice(-3).some(m => m.method === 'sendMessage' && /الملف لتخصص CHEN — تخصص الطالب MEEN/.test(m.b.text || '')),
     '**ملف لتخصص غير تخصص الطالب: نقارنه بتخصص الملف ونقول لك**');
  eq(AI.length - ai2, 0, '**بلا قراءة ثانية** (الكلفة انصرفت مرة)');
  const ID2 = r.j.id;
  await press('5555', `plu:no:${ID2}`, 43);
  await wait(100);
  eq((ST().find(e => e.id === ID2) || {}).status, 'no', '«✖️ لا»: تنحفظ مرفوضة');

  /* ═══ ح) حد يومي للطالب: ثلاث قراءات (الثاني قرأ ملفين: «مو خطة» و«ما وصلك») ═══ */
  AI_REPLY = reply({ kind: 'other', program: '', revised: '', total: 0, terms: [] });
  const res = [], ai3 = AI.length;
  for (let i = 0; i < 3; i++) res.push((await up({ media: 'application/pdf', data: b64(pdf('lim-' + i)), major: 'MEEN' }, U2)).j.why);
  ok(res[0] === 'notplan' && res.slice(1).every(w => w === 'limit'),
     '**ثلاث قراءات باليوم للطالب، وبعدها «وصلت الحد»** — ' + JSON.stringify(res));
  eq(AI.length - ai3, 1, 'والحد قبل المزوّد — بلا نداء');

  /* ═══ ط) البوت واحد: ضغطاتك توصل الخدمة اللي رابطها مسجّل — قرار رفع من بيئة ثانية ينحفظ في مفتاحها ═══ */
  DB.app_state.push({ key: 'plan-uploads', value: { list: [{ id: 'feedc0de', at: Date.now(), user: UID2, major: 'MEEN',
    ver: 'new', hash: 'f'.repeat(64), size: 2, status: 'pending', chat: '888', program: 'Mechanical Engineering' }] } });
  const tg4 = TG.length;
  await press('5555', 'plu:ok:feedc0de', 44);
  await wait(120);
  const prodList = ((DB.app_state.find(x => x.key === 'plan-uploads') || {}).value || {}).list || [];
  eq((prodList[0] || {}).status, 'ok', '**رفع من الإنتاج وضغطتك وصلت هنا: ينحفظ معتمداً في مفتاحه**');
  ok(TG.slice(tg4).some(m => m.method === 'sendMessage' && String(m.b.chat_id) === '888' && /شكراً/.test(m.b.text || '')),
     'وطالبه يوصله الشكر');
  ok(!ST().some(e => e.id === 'feedc0de'), 'وما ينخلط بسجل هالبيئة');

  /* ═══ ي) قرار انحفظ من خدمة ثانية ما تمسحه كتابتنا ═══ */
  AI_REPLY = reply(asFile(OURS, T2 => { find(T2, 'PHED 1111').c.hours = 2 }));
  r = await up({ media: 'application/pdf', data: b64(pdf('diff-3')), major: 'CHEN' });
  const ID3 = r.j.id;
  ok(r.j.ok === true && !!ID3, 'رفع ثالث ينتظر قرارك');
  const devRow = DB.app_state.find(x => x.key === 'plan-uploads-dev');
  const d3 = devRow && devRow.value.list.find(e => e.id === ID3);
  if (d3) d3.status = 'ok';                       /* الخدمة الثانية اعتمدته (ضغطتك وصلتها) */
  AI_REPLY = reply(asFile(OURS));
  r = await up({ media: 'application/pdf', data: b64(pdf('same-3')), major: 'CHEN' }, U3);
  ok(r.j.ok === true && r.j.same === true, 'رفع بعده (مطابق) يكتب السجل');
  eq((ST().find(e => e.id === ID3) || {}).status, 'ok', '**والقرار اللي انحفظ من الخدمة الثانية باقٍ** — ما رجّعته كتابتنا «ينتظر»');

  /* ═══ ك) ضغطتان بنفس الملف معاً = قراءة وحدة ═══ */
  const ai4 = AI.length;
  const both = await Promise.all([up({ media: 'application/pdf', data: b64(pdf('twice')), major: 'CHEN' }, U3),
                                  up({ media: 'application/pdf', data: b64(pdf('twice')), major: 'CHEN' }, U3)]);
  eq(AI.length - ai4, 1, '**نفس الملف بنفس اللحظة: نداء واحد للمزوّد**');
  ok(both.some(x => x.j.dup === true) && both.some(x => x.j.same === true), 'والثاني «وصلنا من قبل» — ' + JSON.stringify(both.map(x => x.j)));

  /* ═══ الصفحة: «📄 عندك ملف الخطة الأحدث؟ ارفعه» في لوح البلاغ ═══ */
  let chromium = null;
  try { ({ chromium } = require('playwright')) } catch (e) {}
  ok(!!chromium, 'playwright متوفر');
  if (chromium) await pageTests(chromium);

  console.log = realLog;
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
  const SEEN = [];
  let RES = { ok: true, id: 'abcd1234', major: 'CHEN', diffs: 5 }, AI_ST = { on: true, why: '' };
  const srv = http.createServer((q, res) => {
    const u = q.url.split('?')[0];
    if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(PAGE)) }
    if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(fs.readFileSync(SHARED)) }
    if (u === '/calendar.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end('window.ACAD_CAL=[];') }
    if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (u === '/api/me/plan-upload') { let bd = ''; q.setEncoding('utf8'); q.on('data', c => bd += c);
      return q.on('end', () => { SEEN.push({ body: JSON.parse(bd || '{}'), auth: q.headers.authorization || null }); res.end(JSON.stringify(RES)) }) }
    if (u === '/api/me/ai') return res.end(JSON.stringify(AI_ST));
    if (u === '/api/monitor-status') return res.end(JSON.stringify({ term: '202710', nextRegTerm: '202720', canWatch: false, build: '"x"' }));
    if (u.startsWith('/api/me/')) return res.end('{"ok":false}');
    res.end('{}');
  });
  await new Promise(z => srv.listen(0, '127.0.0.1', z));
  const BASE = `http://127.0.0.1:${srv.address().port}/`;
  const SUPA = user => `
window.__ROW=${user ? "{id:'u1',email:'s@x.com',name:'Student',major:'CHEN',telegram_chat_id:'901'}" : 'null'};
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
    await p.route('**/cdn.jsdelivr.net/**', z => z.fulfill({ status: 200, contentType: 'application/javascript', body: SUPA(user) }));
    await p.addInitScript(v => { try { for (const k in v) localStorage.setItem(k, JSON.stringify(v[k])) } catch (e) {} },
      { pmu_seen_guide: true, pmu_seen_welcome: true, pmu_major: 'CHEN', pmu_theme: opt.scheme || 'dark', pmu_lang: opt.lang || 'ar' });
    await p.goto(BASE, { waitUntil: 'load' });
    await p.waitForFunction(() => typeof switchTab === 'function' && window.PLANS_OK === true, null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(1200);
    await p.evaluate(() => switchTab('plan'));
    await p.click('#pagePlan .plan-fix button').catch(() => {});
    await p.waitForTimeout(300);
    return { ctx, p };
  };
  const look = p => p.evaluate(() => {
    const sh = document.getElementById('peSheet'), b = document.getElementById('peUp'), fi = document.getElementById('peFileIn');
    return { text: sh ? sh.innerText.replace(/\s+/g, ' ') : '', up: !!(b && b.offsetParent), upTxt: b ? b.textContent.trim() : '',
             file: !!fi, sel: !!document.getElementById('peCourse') };
  });
  const PDFB = Buffer.from('%PDF-1.4\n% PAGETEST\n%%EOF\n');

  /* ── مسجّل والمساعد ظاهر ── */
  {
    const { ctx, p } = await open(true);
    let s = await look(p);
    ok(s.up && /عندك ملف الخطة الأحدث؟ ارفعه/.test(s.upTxt), '**لوح البلاغ فيه «📄 عندك ملف الخطة الأحدث؟ ارفعه»** — ' + s.upTxt);
    await p.click('#peUp').catch(() => {});
    await p.waitForTimeout(200);
    s = await look(p);
    ok(s.file && !s.sel && /ارفع ملف الخطة الأحدث/.test(s.text), 'الضغطة تفتح الرفع (اختيار ملف بعنوانه) بدل قائمة المواد');
    ok(/يوصل الملف فريق جدولك للمراجعة مع اسمك/.test(s.text), '**ويقول له صريح: الملف يوصل فريقنا مع اسمه** — ' + s.text.slice(0, 200));
    await p.setInputFiles('#peFileIn', { name: 'plan.pdf', mimeType: 'application/pdf', buffer: PDFB }).catch(() => {});
    await p.waitForTimeout(500);
    const b = (SEEN[SEEN.length - 1] || {}).body || {};
    ok(b.media === 'application/pdf' && b.data === PDFB.toString('base64') && b.major === 'CHEN',
       '**الملف ينرسل كما هو مع تخصصه** — ' + JSON.stringify({ media: b.media, major: b.major, n: (b.data || '').length }));
    eq((SEEN[SEEN.length - 1] || {}).auth, 'Bearer tok', 'برمز جلسته');
    s = await look(p);
    ok(/وصلنا الملف/.test(s.text) && /5 فروقات/.test(s.text) && /للمراجعة/.test(s.text),
       '**بعد الرفع: «وصلنا الملف» وكم فرق لقينا** — ' + s.text.slice(0, 200));
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'plan-upload-done-dark-ar.png') });
    /* مطابقة · وصلت من قبل · خطأ من السيرفر */
    for (const [res, re, m] of [[{ ok: true, same: true, diffs: 0, major: 'CHEN' }, /مطابقة/, 'مطابق: «مطابقة لخطتنا»'],
                                [{ ok: true, dup: true }, /وصلنا هالملف من قبل/, 'نفس الملف: «وصلنا هالملف من قبل»'],
                                [{ ok: false, why: 'notplan', msg: 'هذا مو ملف خطة دراسية.' }, /هذا مو ملف خطة دراسية/, 'خطأ: نص السيرفر كما هو']]) {
      RES = res;
      await p.evaluate(() => { closePlanReport(); reportPlan() });
      await p.click('#peUp').catch(() => {});
      await p.setInputFiles('#peFileIn', { name: 'plan.pdf', mimeType: 'application/pdf', buffer: PDFB }).catch(() => {});
      await p.waitForTimeout(400);
      s = await look(p);
      ok(re.test(s.text), m + ' — ' + s.text.slice(0, 160));
    }
    ok(s.file, 'والخطأ يخلّيه يختار ملفاً ثانياً');
    await ctx.close();
  }
  /* ── زائر: «سجّل دخولك» بلا اختيار ملف ── */
  {
    const { ctx, p } = await open(false);
    await p.click('#peUp').catch(() => {});
    await p.waitForTimeout(200);
    const s = await look(p);
    ok(!s.file && /سجّل دخولك/.test(s.text), '**الزائر: «سجّل دخولك» بدل اختيار الملف** — ' + s.text.slice(0, 160));
    await ctx.close();
  }
  /* ── المساعد مقفل: ما يطلع الزر ── */
  {
    AI_ST = { why: 'off' };
    const { ctx, p } = await open(true);
    const s = await look(p);
    ok(!s.up && s.sel, '**المساعد مقفل: بلا زر الرفع** — والبلاغ بالكلام باقٍ');
    AI_ST = { on: true, why: '' };
    await ctx.close();
  }
  /* ── الإنجليزي والجوال بالثيمين ── */
  RES = { ok: true, id: 'abcd1234', major: 'CHEN', diffs: 5 };
  for (const scheme of ['dark', 'light']) for (const lang of ['ar', 'en']) {
    const { ctx, p } = await open(true, { scheme, lang });
    if (lang === 'en' && await p.evaluate(() => LANG !== 'en')) { await p.evaluate(() => { toggleLang(); closePlanReport(); reportPlan() }); await p.waitForTimeout(200) }
    await p.click('#peUp').catch(() => {});
    await p.waitForTimeout(200);
    const m = await p.evaluate(() => { const sh = document.getElementById('peSheet');
      return { pageW: document.documentElement.scrollWidth, vw: innerWidth, over: sh ? sh.scrollWidth - sh.clientWidth : 99,
               text: sh ? sh.innerText.replace(/\s+/g, ' ') : '' } });
    ok(m.pageW <= m.vw && m.over <= 1, `${scheme}/${lang}: بلا تمرير أفقي — ${JSON.stringify({ w: m.pageW, o: m.over })}`);
    if (lang === 'en') ok(/Upload/.test(m.text) && /team/.test(m.text), `${scheme}: الرفع بالإنجليزي — ` + m.text.slice(0, 120));
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `plan-upload-${scheme}-${lang}.png`) });
    await ctx.close();
  }
  eq(errs, [], 'بلا أخطاء JS في الصفحة');
  await browser.close();
  srv.close();
}
