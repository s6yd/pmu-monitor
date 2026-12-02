/* البوت يقرأ الصور والملفات — الدفعة ج (قرار محمد، ٢ ديسمبر ٢٠٢٦: «يقرأها ويضيف من البوت»).
   الطالب يرسل صورة أو PDF لـ@JadwalikBot ⇒ «✨ اقرأها» ولا «📩 للفريق» ⇒ Jadwalik AI يقرأها (importAuto نفسها — القناة tg) ⇒
   جدول: الأرقام على جدول الجامعة و«✅ أضفها لـ«جدول N»» يكتب في user_schedule · كشف: مراجعة الصفحة نفسها (gradesReview) و«✅
   أضفها لـ«خطتي»» يكتب في completed_courses (gradesApply) — والتخمين ما ينضاف · خطة: «📩 أرسلها لفريقنا» = رفع الخطة · غيره:
   جواب. والصفحة المفتوحة من قبل تسحب من حسابه لما يرجع لها (/api/me/sync) — وإلا كتابتها الجاية تمسح اللي أضافه البوت.
   البيانات مخترعة كلها — بصيغة الجامعة لا من بيانات أحد.
   node tests/test-tg-file.js [server.js] [pmu-schedule.html] [shared/plans.js] */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { Readable } = require('stream');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const PAGE = path.resolve(process.argv[3] || path.join(path.dirname(SRV), 'pmu-schedule.html'));
const SHARED = path.resolve(process.argv[4] || path.join(__dirname, '..', 'shared', 'plans.js'));

let pass = 0, fail = 0;
const out = [];
const ok = (c, m) => { if (c) { pass++ } else { fail++; out.push('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b),
  `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ═══ الطلاب ═══ */
const UP = 'tok-pro-aaaaaaaaaaaaaaaaaaaa', UF = 'tok-free-bbbbbbbbbbbbbbbbbbb';
const ID_PRO = '3e1a5b2c-7d4f-4e6a-8b9c-0d1e2f3a4b5c', ID_FREE = '4f2b6c3d-8e5a-4f7b-9c0d-1e2f3a4b5c6d';
const ID_NOMAJ = '5a3c7d4e-9f6b-4a8c-8d1e-2f3a4b5c6d7e';
const TOK = { [UP]: ID_PRO, [UF]: ID_FREE };
const CH_PRO = 8101, CH_FREE = 8102, CH_NOMAJ = 8103, CH_NONE = 8109, ADMIN = 5555;
const future = new Date(Date.now() + 90 * 864e5).toISOString();
let nextId = 1000;
const DB = {
  profiles: [
    { id: ID_PRO, name: 'Pro Student', email: 'pro@x', major: 'MEEN', plan_ver: 'new', prep: false,
      telegram_chat_id: String(CH_PRO), is_pro: true, subscription_expires_at: future, active_slot: 2 },
    { id: ID_FREE, name: 'Free Student', email: 'free@x', major: 'MEEN', plan_ver: 'new', prep: false,
      telegram_chat_id: String(CH_FREE), is_pro: false, subscription_expires_at: null, active_slot: 2 },
    { id: ID_NOMAJ, name: 'No Major', email: 'nm@x', major: null, plan_ver: null, prep: false,
      telegram_chat_id: String(CH_NOMAJ), is_pro: true, subscription_expires_at: future, active_slot: null }],
  user_schedule: [
    /* موجودة في جدوله الثاني من قبل */
    { id: 1, user_id: ID_PRO, slot: 2, crn: '10103', course_code: 'COMM 1312', course_title: 'Writing and Research',
      section: '101', course_date: 'UT', course_timing: '1100 - 1215', instructor: 'Writer, Wendy', room: 'M-CORE - G010', term: '202710' }],
  completed_courses: [
    { id: 2, user_id: ID_PRO, course_code: 'CHEM 1421', grade: 'B' },
    { id: 3, user_id: ID_PRO, course_code: 'MEEN 4312', grade: 'A' }],      /* تقني انضاف برمزه في الاستيراد القديم */
  ai_usage: [], ai_spend_day: [], ai_threads: [], app_events: [], monitored_courses: [],
  app_state: []
};
/* جدول الجامعة للترم — آخر جدول محفوظ يرجع للكاش عند الإقلاع (snapRestore) بصيغة الجامعة حرفاً بحرف */
const ROW = (crn, code, title, sec, d, t, ins, room, st) => [crn, code, title, sec, d, t, ins, room, st || 'OPEN'];
DB.app_state.push({ key: 'snapshot-202710', value: { at: Date.now() - 60e3,
  M1: [ROW('10101', 'MATH 1422', 'Calculus I', '101', 'UT', '0800 - 0915', 'Teacher, Tom', 'M-CORE - G034'),
       ROW('10102', 'CHEM 1421', 'Chemistry for Engineers I', '101', 'MW', '0930 - 1045', 'Chemist, Carl', 'M-SCI - 101'),
       ROW('10102', 'CHEM 1421', 'Chemistry for Engineers I', '101', 'R', '1300 - 1550', 'Chemist, Carl', 'M-SCI - 120'),
       ROW('10103', 'COMM 1312', 'Writing and Research', '101', 'UT', '1100 - 1215', 'Writer, Wendy', 'M-CORE - G010'),
       ROW('10104', 'PHYS 1421', 'Physics for Engineers I', '102', 'MW', '1100 - 1215', 'Physicist, Pam', 'M-SCI - 201', 'CLOSE')],
  F1: [ROW('20101', 'MATH 1422', 'Calculus I', '201', 'UT', '0800 - 0915', 'Teacher, Tina', 'F-CORE - G034')] } });

const AI = [];
let AI_REPLY = null;
const TG = [];
const FILES = {};                     /* file_id → { path, buf } */
const GETFILE = [];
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
    for (const m of qs.matchAll(/(?:^|&)([a-z_]+)=in\.\(([^)]*)\)/g)) {
      const vals = m[2].split(',').map(v => v.replace(/^"|"$/g, ''));
      r = r.filter(x => vals.includes(String(x[m[1]])));
    }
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
  if (method === 'DELETE') {
    const hit = filt(list);
    DB[table] = list.filter(x => !hit.includes(x));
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
      } else if (host === 'api.telegram.org' && String(opts.path || '').startsWith('/file/bot')) {
        /* تنزيل الملف نفسه — بايتات */
        const f = Object.values(FILES).find(x => opts.path.endsWith('/' + x.path));
        const res = new Readable({ read() { if (f) this.push(f.buf); this.push(null) } });
        res.statusCode = f ? 200 : 404; res.headers = {};
        setImmediate(() => cb(res));
        return;
      } else if (host === 'api.telegram.org') {
        const method = String(opts.path || '').split('/').pop();
        let b = {}; try { b = JSON.parse(buf.toString('utf8') || '{}') } catch (e) {}
        TG.push({ method, b });
        if (method === 'getFile') {
          GETFILE.push(b.file_id);
          const f = FILES[b.file_id];
          o = JSON.stringify(f ? { ok: true, result: { file_id: b.file_id, file_size: f.buf.length, file_path: f.path } }
                                : { ok: false, description: 'Bad Request: invalid file_id' });
        } else o = JSON.stringify({ ok: true, result: { message_id: 700 + TG.length } });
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

const PORT = 20250 + (process.pid % 45), TOKEN = 'admin-token-for-tests';
Object.assign(process.env, {
  PORT: String(PORT), ADMIN_TOKEN: TOKEN, SITE_ENV: 'dev', ACTIVE_TERM: '202710',
  SB_URL: 'https://fake.supabase.co', SUPABASE_URL: 'https://fake.supabase.co',
  SB_SERVICE_KEY: 'k', SUPABASE_SERVICE_KEY: 'k', SUPABASE_SERVICE_ROLE_KEY: 'k',
  TELEGRAM_TOKEN: 'tg', ADMIN_CHAT_ID: String(ADMIN), FREE_BETA: 'false', ANTHROPIC_API_KEY: 'sk-test'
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
let UPD = 50000, MID = 300;
const now = () => Math.floor(Date.now() / 1000);
const send = (chat, m) => call('/tg-webhook', 'POST', { body: { update_id: ++UPD, message: Object.assign({
  message_id: ++MID, date: now(), chat: { id: chat, type: 'private' }, from: { id: chat, is_bot: false, first_name: 'S' } }, m) } });
const press = (chat, data, extra) => call('/tg-webhook', 'POST', { body: { update_id: ++UPD, callback_query: {
  id: 'cq' + UPD, from: { id: chat, is_bot: false, first_name: 'S' }, chat_instance: 'ci', data,
  message: Object.assign({ message_id: 900 + UPD % 50, date: now(), chat: { id: chat, type: 'private' },
    from: { id: 1, is_bot: true, first_name: 'Jadwalik' }, text: '…' }, extra || {}) } } });
const reply = obj => () => ({ status: 200, json: {
  id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-sonnet-5-5', stop_reason: 'end_turn',
  content: [{ type: 'text', text: JSON.stringify(obj) }],
  usage: { input_tokens: 6000, output_tokens: 700, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } });
const AUTO = o => reply(Object.assign({ kind: 'other', term: '', rows: [], gpa: '', grades: [],
  plan: { program: '', revised: '', total: 0, terms: [] }, answer: '' }, o));
/* ملفات بأول بايتاتها الحقيقية — المحتوى ما يهم (النموذج محاكى) */
const JPEG = tag => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from(' JFIF ' + tag)]);
const PDF = tag => Buffer.from(`%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n2 0 obj << /Type /Page >> endobj\n% ${tag}\ntrailer\n%%EOF\n`);
let FN = 0;
const file = (buf, ext) => { const id = 'F' + (++FN) + '-' + 'x'.repeat(20); FILES[id] = { path: `docs/f${FN}.${ext}`, buf }; return id };
const tgTo = chat => TG.filter(x => x.b && String(x.b.chat_id) === String(chat));
const lastTo = chat => { const l = tgTo(chat).filter(x => /^(sendMessage|editMessageText)$/.test(x.method)); return l[l.length - 1] || { b: {} } };
const btnsOf = r => [].concat(...(((r.b || {}).reply_markup || {}).inline_keyboard || [])).map(b => b.callback_data);
const evs = () => DB.app_events.filter(x => x.kind === 'import').map(x => x.payload || {});

(async () => {
  await wait(700);
  await call('/api/admin/ai', 'POST', { admin: true, body: { mode: 'all' } });

  /* ═══ ١) صورة جدول من طالب مربوط ═══ */
  const small = file(JPEG('small'), 'jpg'), mid = file(Buffer.concat([JPEG('mid'), Buffer.alloc(300 * 1024, 7)]), 'jpg');
  const big = file(Buffer.concat([JPEG('big'), Buffer.alloc(2 * 1024 * 1024, 7)]), 'jpg');
  let a0 = AI.length;
  await send(CH_PRO, { photo: [{ file_id: small, file_size: FILES[small].buf.length, width: 90, height: 60 },
    { file_id: mid, file_size: FILES[mid].buf.length, width: 1280, height: 853 },
    { file_id: big, file_size: FILES[big].buf.length, width: 2560, height: 1706 }] });
  const photoMsg = MID;
  let q = lastTo(CH_PRO);
  ok(q.method === 'sendMessage' && /وش أسوي فيها/.test(q.b.text || '') && /✨/.test(q.b.text || ''),
     '**صورة من طالب مربوط: «وصلت الصورة — وش أسوي فيها؟» بزرّين** — ' + String(q.b.text || '').slice(0, 80));
  eq(btnsOf(q), [`fil:ai:${photoMsg}`, `fil:team:${photoMsg}`], 'الزرّان: «✨ اقرأها» · «📩 أرسلها لفريق جدولك»');
  ok(q.b.reply_parameters && Number(q.b.reply_parameters.message_id) === photoMsg, 'ورد على صورته نفسها');
  ok(AI.length === a0 && !GETFILE.length && !tgTo(ADMIN).some(x => x.method === 'sendPhoto'),
     '**قبل ما يختار: ولا قراءة ولا تنزيل ولا تذكرة** — الصورة ممكن تكون شكوى');

  AI_REPLY = AUTO({ kind: 'schedule', term: '202710', rows: [
    { crn: '10101', code: 'MATH 1422', section: '101' },
    { crn: '10102', code: 'CHEM 1421', section: '101' },          /* محاضرة ومعمل بنفس الرقم */
    { crn: '10103', code: 'COMM 1312', section: '101' },          /* موجودة في جدوله */
    { crn: '10104', code: 'PHYS 1421', section: '101' },          /* الرقم لشعبة ثانية (102) */
    { crn: '19999', code: 'ENGL 1311', section: '101' }] });      /* ما هي في جدول الترم */
  await press(CH_PRO, `fil:ai:${photoMsg}`);
  await wait(200);
  ok(GETFILE.length === 1 && GETFILE[0] === mid, '**نزّلنا أكبر مقاس تحت حد الصورة (1280 لا 2560)** — ' + GETFILE.join(','));
  const P1 = AI[AI.length - 1] || {};
  const img = (((P1.messages || [])[0] || {}).content || [])[0] || {};
  ok(AI.length === a0 + 1 && img.type === 'image' && img.source && img.source.media_type === 'image/jpeg' &&
     img.source.data === FILES[mid].buf.toString('base64'), '**الصورة للنموذج كما هي — قراءة وحدة (importAuto نفسها)**');
  const U = DB.ai_usage.filter(x => x.user_id === ID_PRO);
  ok(U.length === 1 && U[0].channel === 'tg' && U[0].cost_micro > 0, '**كلفتها في ai_usage بقناة تيليغرام** — ' + JSON.stringify(U[0] || null));
  let m = lastTo(CH_PRO);
  const T = String(m.b.text || '');
  ok(/قريت جدولك/.test(T) && /خريف 2026\/2027/.test(T) && /جدول 2/.test(T), '**«قريت جدولك — خريف 2026/2027 … بضيف لـ«جدول 2»»** (جدوله النشط)');
  ok(/MATH 1422/.test(T) && /CHEM 1421/.test(T) && /مادتين/.test(T), 'وبيضيف مادتين بأسمائهما — ' + T.slice(0, 200));
  ok(/10104/.test(T) && /PHYS 1421 101/.test(T) && /لشعبة غير/.test(T), '**الرقم لشعبة ثانية: يقولها وما يضيفها**');
  ok(/موجودة في جدولك: 1/.test(T) && /19999/.test(T), 'والموجودة تنعدّ، واللي ما لقيناها تنذكر');
  const fia = btnsOf(m)[0] || '';
  ok(/^fia:[0-9a-f]{8}$/.test(fia) && /^fix:/.test(btnsOf(m)[1] || ''), '**زر «✅ أضفها لـ«جدول 2»» · «✖️ لا»**');
  ok(!DB.user_schedule.some(r => r.crn === '10101'), '**ولا شي انضاف قبل الضغطة**');
  await wait(150);
  const r1 = evs().find(e => e.stage === 'read' && e.user === ID_PRO) || {};
  ok(r1.kind === 'schedule' && r1.ch === 'tg' && r1.src === 'image' && r1.outcome === 'ok', 'سجل الاستيراد: قراءة جدول من تيليغرام — ' + JSON.stringify(r1));

  /* ضغطة من محادثة ثانية على نفس الزر: ولا شي */
  await press(CH_FREE, fia);
  ok(!DB.user_schedule.some(r => r.crn === '10101'), '**زر طالب ثاني من محادثة ثانية: ما يكتب شي**');
  await press(CH_PRO, fia);
  await wait(150);
  const mine = DB.user_schedule.filter(r => r.user_id === ID_PRO);
  eq(mine.map(r => `${r.slot}|${r.crn}|${r.course_date}|${r.term}`).sort(),
     ['2|10101|UT|202710', '2|10102|MW|202710', '2|10102|R|202710', '2|10103|UT|202710'],
     '**«أضفها»: الشعبتان في «جدول 2» بجلساتهما (المحاضرة والمعمل) وترمها — والموجودة ما تتكرر والغلط ما ينضاف**');
  const c1 = mine.find(r => r.crn === '10101') || {};
  ok(c1.course_code === 'MATH 1422' && c1.course_title === 'Calculus I' && c1.course_timing === '0800 - 0915' &&
     c1.instructor === 'Teacher, Tom' && c1.room === 'M-CORE - G034' && c1.section === '101',
     'وبصيغة صفوف الصفحة نفسها (writeSchedule) — ' + JSON.stringify(c1));
  m = lastTo(CH_PRO);
  ok(m.method === 'editMessageText' && /انضافت مادتين لـ«جدول 2»/.test(m.b.text || ''), '**«✅ انضافت مادتين لـ«جدول 2»»** — ' + (m.b.text || ''));
  await press(CH_PRO, fia);
  eq(DB.user_schedule.filter(r => r.user_id === ID_PRO).length, 4, 'ضغطة ثانية: ما تكرر');
  ok(/انضافت مادتين/.test(lastTo(CH_PRO).b.text || ''), '**والضغطة الثانية ما تغيّر رسالة «✅ انضافت» لـ«انتهت»** — ' + (lastTo(CH_PRO).b.text || ''));
  await wait(150);
  const d1 = evs().find(e => e.stage === 'done' && e.user === ID_PRO && e.kind === 'schedule') || {};
  ok(d1.outcome === 'added' && d1.added === 2 && d1.ch === 'tg', 'وسجل «أضاف 2» — ' + JSON.stringify(d1));
  let sv = await call('/api/me/sync', 'GET', { tok: UP });
  ok(sv.status === 200 && sv.j.v === 1, '**/api/me/sync: رقم كتابات البوت صار 1 — الصفحة المفتوحة تسحب** — ' + JSON.stringify(sv.j));
  ok((await call('/api/me/sync', 'GET')).status === 401, 'وبلا جلسة: ٤٠١');
  ok(((await call('/api/me/sync', 'GET', { tok: UF })).j || {}).v === 0, 'وطالب ثاني: صفر');

  /* ═══ ٢) طالب مجاني جدوله النشط ٢: يكتب في الأول (الثاني للمشترك) — وملف PDF ═══ */
  const pdf1 = file(PDF('free-sched'), 'pdf');
  await send(CH_FREE, { document: { file_id: pdf1, file_name: 'schedule.pdf', mime_type: 'application/pdf', file_size: FILES[pdf1].buf.length } });
  q = lastTo(CH_FREE);
  ok(/وصل الملف — وش أسوي فيه؟/.test(q.b.text || '') && /Jadwalik AI يقرأه</.test(q.b.text || ''),
     '**ملف PDF: «وصل الملف — وش أسوي فيه؟ … يقرأه»** (كان الملف يضيع)');
  AI_REPLY = AUTO({ kind: 'schedule', term: '', rows: [{ crn: '10101', code: 'MATH 1422', section: '101' }] });
  await press(CH_FREE, btnsOf(q)[0]);
  await wait(150);
  m = lastTo(CH_FREE);
  const doc = ((((AI[AI.length - 1] || {}).messages || [])[0] || {}).content || [])[0] || {};
  ok(doc.type === 'document' && doc.source && doc.source.media_type === 'application/pdf', 'الملف للنموذج document');
  ok(/جدول 1/.test(m.b.text || '') && !/جدول 2/.test(m.b.text || ''), '**المجاني: «جدول 1» ولو حسابه يقول الثاني** — ' + String(m.b.text || '').slice(0, 90));
  await press(CH_FREE, btnsOf(m)[0]);
  await wait(100);
  ok(DB.user_schedule.some(r => r.user_id === ID_FREE && r.slot === 1 && r.crn === '10101'), 'وانكتبت في جدوله الأول');

  /* ═══ ٣) داخل وضع المساعد: الملف له — نقرأ على طول ═══ */
  await send(CH_PRO, { text: '/ai' });
  const before = AI.length;
  AI_REPLY = AUTO({ kind: 'audit', gpa: '3.10', grades: [
    { code: 'MATH 1422', grade: 'B+', req: '' },                            /* من خطته — جديدة */
    { code: 'CHEM 1421', grade: 'A', req: '' },                             /* عنده B */
    { code: 'MEEN 4312', grade: 'A', req: '' },                             /* تقني محفوظ برمزه ⇒ خانته */
    { code: 'PSYC 1311', grade: 'A', req: 'Social Science Elective' },      /* تسمية الكشف ⇒ خانته */
    { code: 'MEEN 3999', grade: 'B', req: '' },                             /* تخمين (اختياري تخصص) — ما ينضاف */
    { code: 'ARTS 2301', grade: 'A', req: 'Free Electives' }] });           /* برّا خطته */
  const pdf2 = file(PDF('audit'), 'pdf');
  await send(CH_PRO, { document: { file_id: pdf2, file_name: 'audit.pdf', mime_type: 'application/pdf', file_size: FILES[pdf2].buf.length } });
  await wait(150);
  m = lastTo(CH_PRO);
  const G = String(m.b.text || '');
  ok(AI.length === before + 1 && /قريت درجاتك/.test(G), '**داخل وضع المساعد: يقرأ على طول بلا سؤال** — ' + G.slice(0, 60));
  ok(/بضيف لـ«خطتي» 4 مواد/.test(G), '**بيضيف 4: جديدة · درجة تتغيّر · خانتين** — ' + G.slice(0, 160));
  ok(/MATH 1422 — <b>B\+<\/b> \(جديدة\)/.test(G) && /CHEM 1421 — <b>A<\/b> \(درجتك B ← A\)/.test(G),
     'كل مادة بوش بيصير لها');
  ok(/PSYC 1311 — <b>A<\/b> \(تعبّي خانة «Social Science Elective»\)/.test(G) && /MEEN 4312 — <b>A<\/b> \(تعبّي خانة «ME Technical Elective 1»\)/.test(G),
     '**الاختياريات تعبّي خاناتها (gradesReview نفسها)**');
  ok(/يمكن تكون اختياري/.test(G) && /MEEN 3999 ← «ME Technical Elective 2»/.test(G) && /مادة وحدة مو في خطتك/.test(G) && /3\.10/.test(G),
     '**التخمين يتقال وما ينضاف · واللي برّا خطته · ومعدل Degree Works**');
  const fg = btnsOf(m)[0] || '';
  ok(/^fia:/.test(fg), 'وزر «✅ أضفها لـ«خطتي»»');
  await press(CH_PRO, fg);
  await wait(150);
  const cc = Object.fromEntries(DB.completed_courses.filter(r => r.user_id === ID_PRO).map(r => [r.course_code, r.grade]));
  eq(cc, { 'CHEM 1421': 'A', 'MATH 1422': 'B+', 'ELEC 1': 'A', 'ELEC 3': 'A' },
     '**«أضفها»: الجديدة · الدرجة تغيّرت · الخانتان بدرجاتهما — والتقني انتقل لخانته (رمزه انشال) والتخمين ما انضاف**');
  m = lastTo(CH_PRO);
  ok(/انضافت 4 مواد لـ«📋 خطتي» بدرجاتها/.test(m.b.text || ''), '«✅ انضافت 4 مواد لـ«📋 خطتي» بدرجاتها» — ' + (m.b.text || ''));
  sv = await call('/api/me/sync', 'GET', { tok: UP });
  eq(sv.j.v, 2, 'ورقم كتابات البوت صار 2');

  /* بلا تخصص: «اختر تخصصك» وبلا زر */
  AI_REPLY = AUTO({ kind: 'audit', gpa: '', grades: [{ code: 'MATH 1422', grade: 'A', req: '' }] });
  const pdf3 = file(PDF('nomajor'), 'pdf');
  await send(CH_NOMAJ, { document: { file_id: pdf3, mime_type: 'application/pdf', file_size: FILES[pdf3].buf.length } });
  q = lastTo(CH_NOMAJ);
  await press(CH_NOMAJ, btnsOf(q)[0]);
  await wait(100);
  m = lastTo(CH_NOMAJ);
  ok(/اختر تخصصك/.test(m.b.text || '') && !btnsOf(m).length, '**بلا تخصص: «اختر تخصصك في الموقع أول» وبلا زر**');

  /* ═══ ٤) ملف خطة: «📩 أرسلها لفريقنا» = رفع الخطة ═══ */
  const L = require(SHARED);
  const OURS = L.planOf('MEEN', 'new');
  const terms = OURS.sems.map(s => ({ label: s.id, summer: s.id === 'SU',
    courses: s.courses.map(c => ({ code: c.el ? '' : c.c, name: c.n, hours: c.h, prereqs: (c.p || []).slice() })) }));
  terms[0].courses[0].hours = 4;
  AI_REPLY = AUTO({ kind: 'plan', plan: { program: 'Mechanical Engineering', revised: '', total: OURS.total, terms } });
  const pdf4 = file(PDF('plan'), 'pdf');
  await send(CH_FREE, { document: { file_id: pdf4, mime_type: 'application/pdf', file_size: FILES[pdf4].buf.length } });
  q = lastTo(CH_FREE);
  await press(CH_FREE, btnsOf(q)[0]);
  await wait(150);
  m = lastTo(CH_FREE);
  ok(/خطة <b>الهندسة الميكانيكية<\/b>/.test(m.b.text || '') && /فرق واحد/.test(m.b.text || '') && /^fip:/.test(btnsOf(m)[0] || ''),
     '**ملف خطة: «لقيت فرق واحد — ترسلها لفريقنا؟» بزر «📩 أرسلها»** — ' + String(m.b.text || '').slice(0, 90));
  const nAi = AI.length;
  await press(CH_FREE, btnsOf(m)[0]);
  await wait(250);
  const toAdmin = tgTo(ADMIN);
  ok(toAdmin.some(x => /نسخة خطة/.test((x.b || {}).text || '')), '**وصلت محمد رسالة الفروقات (رفع الخطة نفسه)**');
  ok(AI.length === nAi, '**بلا قراءة ثانية** (بصمة الملف)');
  ok(/وصل الملف لفريقنا/.test(lastTo(CH_FREE).b.text || ''), 'والطالب: «📩 وصل الملف لفريقنا»');

  /* ═══ ٥) صورة ثانية: جواب قصير ═══ */
  AI_REPLY = AUTO({ kind: 'other', answer: 'هذي صورة إعلان عن فعالية في الجامعة.' });
  const ph2 = file(JPEG('poster'), 'jpg');
  await send(CH_FREE, { photo: [{ file_id: ph2, file_size: FILES[ph2].buf.length }], caption: 'وش هذا؟' });
  q = lastTo(CH_FREE);
  await press(CH_FREE, btnsOf(q)[0]);
  await wait(100);
  m = lastTo(CH_FREE);
  ok(/إعلان عن فعالية/.test(m.b.text || '') && !btnsOf(m).length, 'أي صورة ثانية: جواب قصير بلا أزرار');
  const PQ = AI[AI.length - 1] || {};
  ok(/وش هذا؟/.test(JSON.stringify(PQ.messages || [])), 'ومعها تعليقه على الصورة');

  /* ═══ ٦) «📩 للفريق»: الصورة والملف يوصلون محمد كتذكرة ═══ */
  const ph3 = file(JPEG('bug'), 'jpg');
  await send(CH_PRO, { text: '/خروج' });
  await send(CH_PRO, { photo: [{ file_id: ph3, file_size: 900 }], caption: 'البحث ما يشتغل' });
  q = lastTo(CH_PRO);
  const nRead = AI.length;
  await press(CH_PRO, btnsOf(q)[1]);
  await wait(150);
  ok(tgTo(ADMIN).some(x => x.method === 'sendPhoto' && x.b.photo === ph3 && /البحث ما يشتغل/.test(x.b.caption || '')),
     '**«📩 أرسلها لفريق جدولك»: الصورة لمحمد بتعليقها**');
  ok(AI.length === nRead && !GETFILE.includes(ph3), 'وبلا قراءة');
  /* محادثة جارية مع الفريق: الجاية للفريق على طول */
  const pdf5 = file(PDF('team'), 'pdf');
  await send(CH_PRO, { document: { file_id: pdf5, mime_type: 'application/pdf', file_size: 100 } });
  ok(tgTo(ADMIN).some(x => x.method === 'sendDocument' && x.b.document === pdf5),
     '**محادثة جارية مع الفريق: الملف لمحمد على طول (sendDocument)** — بلا سؤال');

  /* ═══ ٧) غير المربوط: كما كان — الصورة للفريق، والملف للفريق (كان يضيع) ═══ */
  const ph4 = file(JPEG('anon'), 'jpg');
  await send(CH_NONE, { photo: [{ file_id: ph4, file_size: 900 }] });
  ok(tgTo(ADMIN).some(x => x.method === 'sendPhoto' && x.b.photo === ph4) && !btnsOf(lastTo(CH_NONE)).length,
     'غير المربوط: الصورة للفريق كما كانت (بلا سؤال)');
  const pdf6 = file(PDF('anon'), 'pdf');
  await send(CH_NONE, { document: { file_id: pdf6, mime_type: 'application/pdf', file_size: 100 } });
  ok(tgTo(ADMIN).some(x => x.method === 'sendDocument' && x.b.document === pdf6), '**وملفه يوصل الفريق — كان يضيع**');

  /* ═══ ٨) نوع غلط · كبير: قبل أي تنزيل ═══ */
  const g0 = GETFILE.length;
  const zip = file(Buffer.from('PK\x03\x04zip'), 'zip');
  await send(CH_FREE, { document: { file_id: zip, mime_type: 'application/zip', file_size: 10 } });
  q = lastTo(CH_FREE);
  await press(CH_FREE, btnsOf(q)[0]);
  ok(/صورة أو ملف PDF بس/.test(lastTo(CH_FREE).b.text || '') && GETFILE.length === g0, '**ملف مو PDF ولا صورة: يقولها بلا تنزيل**');
  const huge = file(PDF('huge'), 'pdf');
  await send(CH_FREE, { document: { file_id: huge, mime_type: 'application/pdf', file_size: 9 * 1024 * 1024 } });
  q = lastTo(CH_FREE);
  await press(CH_FREE, btnsOf(q)[0]);
  ok(/كبير/.test(lastTo(CH_FREE).b.text || '') && GETFILE.length === g0, '**ملف كبير: يقولها بلا تنزيل ولا قراءة**');

  /* ═══ ٩) الذاكرة ضاعت بنشر: نقرأ الملف من رسالته اللي رددنا عليها ═══ */
  const ph5 = file(JPEG('after-deploy'), 'jpg');
  AI_REPLY = AUTO({ kind: 'other', answer: 'صورة جدول دراسي فاضي.' });
  await press(CH_FREE, 'fil:ai:4242', { reply_to_message: { message_id: 4242, date: now(), chat: { id: CH_FREE, type: 'private' },
    photo: [{ file_id: ph5, file_size: 900 }] } });
  await wait(100);
  ok(GETFILE.includes(ph5) && /جدول دراسي فاضي/.test(lastTo(CH_FREE).b.text || ''), '**بعد نشر: الصورة من رسالته اللي رددنا عليها**');
  await press(CH_FREE, 'fil:ai:4243');
  ok(/انتهت/.test(lastTo(CH_FREE).b.text || ''), 'وبلاها: «⌛ انتهت — أرسله مرة ثانية»');

  /* ═══ ١٠) الصفحة: مفتوحة من قبل وتسحب لما يرجع لها لو البوت كتب ═══ */
  const { chromium } = require('playwright');
  let SV = 0, ROWS = [{ user_id: 'u1', slot: 1, crn: '10101', course_code: 'MATH 1422', course_title: 'Calculus I', section: '101',
    course_date: 'UT', course_timing: '0800 - 0915', instructor: 'Teacher, Tom', room: 'M-CORE - G034', term: '202710' }];
  const SYNCS = [];
  const srv = http.createServer((q2, res) => {
    const u = q2.url.split('?')[0];
    if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(PAGE)) }
    if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(fs.readFileSync(SHARED)) }
    if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (u === '/api/me/sync') { SYNCS.push(SV); return res.end(JSON.stringify({ ok: true, v: SV })) }
    if (u === '/api/courses') return res.end(JSON.stringify({ success: true, count: 0, courses: [] }));
    if (u === '/api/me/ai') return res.end(JSON.stringify({ on: true, why: '' }));
    if (u === '/api/monitor-status') return res.end(JSON.stringify({ freeBeta: false, plans: {} }));
    if (u.startsWith('/api/me/')) return res.end('{"ok":false}');
    res.end('{}');
  });
  await new Promise(z => srv.listen(0, z));
  const BASE = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.exposeFunction('__rows', () => ROWS);
  await p.route('**/fonts.googleapis.com/**', z => z.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await p.route('**/cdn.jsdelivr.net/**', z => z.fulfill({ status: 200, contentType: 'application/javascript', body: `
window.__ROW={id:'u1',email:'s@x.com',name:'S',major:'MEEN',plan_ver:'new',prep:false,telegram_chat_id:'901',active_slot:1};
function q(t){ let rowsP=null; const data=()=>t==='user_schedule'?window.__rows():Promise.resolve(t==='profiles'?[window.__ROW]:[]);
  const o={ select(){return o}, eq(){return o}, order(){return o}, limit(){return o}, in(){return o}, or(){return o},
  gte(){return o}, lte(){return o}, neq(){return o}, is(){return o},
  single(){ return Promise.resolve({data:t==='profiles'?window.__ROW:null,error:null}) },
  update(){ return {eq:async()=>({data:[],error:null})} }, insert(){ return Promise.resolve({data:[],error:null}) },
  upsert(){ return Promise.resolve({data:[],error:null}) },
  delete(){ return {eq:async()=>({data:[],error:null}),in:async()=>({data:[],error:null})} },
  then(f,r){ return data().then(d=>({data:d,error:null})).then(f,r) } }; return o }
window.supabase={createClient:()=>({ auth:{ getSession:async()=>({data:{session:{user:{id:'u1',email:'s@x.com'},access_token:'tok'}}}),
  onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}), signOut:async()=>({}) },
  from:t=>q(t), channel:()=>({on(){return this},subscribe(){return this}}), storage:{from:()=>({list:async()=>({data:[],error:null})})} })};` }));
  await p.addInitScript(() => { try { localStorage.setItem('pmu_seen_guide', 'true'); localStorage.setItem('pmu_seen_welcome', 'true');
    localStorage.setItem('pmu_major', '"MEEN"') } catch (e) {} });
  await p.goto(BASE, { waitUntil: 'load' });
  await p.waitForFunction(() => typeof switchTab === 'function', null, { timeout: 15000 });
  await p.waitForTimeout(1500);
  const crns = () => p.evaluate(() => (SCHEDULES[0] || []).map(c => c.crn).sort());
  eq(await crns(), ['10101'], 'الصفحة فتحت بجدوله من حسابه');
  ok(SYNCS.length >= 1, '**وسألت عن رقم كتابات البوت بعد ما سحبت حسابها**');
  /* البوت أضاف شعبة وهي مفتوحة — بلا تغيّر الرقم: ما نسحب (الرجوع العادي ما يغيّر شي) */
  ROWS = ROWS.concat([{ user_id: 'u1', slot: 1, crn: '10102', course_code: 'CHEM 1421', course_title: 'Chemistry for Engineers I',
    section: '101', course_date: 'MW', course_timing: '0930 - 1045', instructor: 'Chemist, Carl', room: 'M-SCI - 101', term: '202710' }]);
  const resume = () => p.evaluate(async () => { RESUME_AT = 0; RESUMING = false; await resumeSync() });
  await resume();
  eq(await crns(), ['10101'], 'رجوع للصفحة والرقم ما تغيّر: ما تسحب (سلوك الرجوع كما كان)');
  SV = 1;
  await resume();
  await p.waitForTimeout(200);
  eq(await crns(), ['10101', '10102'], '**البوت كتب (الرقم صار 1): الرجوع للصفحة يسحب جدوله — وكتابتها الجاية ما تمسح اللي أضافه**');
  ok(errs.length === 0, 'الصفحة بلا أخطاء: ' + errs.slice(0, 2).join(' | '));
  await browser.close(); srv.close();

  ok(!LOGS.some(l => /tg-file:/.test(l)), 'بلا أخطاء في السجل: ' + LOGS.filter(l => /tg-file:/.test(l)).slice(0, 2).join(' | '));
  /* DUMP=1: نصوص البوت كما وصلت الطالب — للمراجعة بالعين */
  if (process.env.DUMP) TG.filter(x => x.b && x.b.text && String(x.b.chat_id) !== String(ADMIN))
    .forEach(x => realLog(`── ${x.method} → ${x.b.chat_id}\n${x.b.text}\n   [${btnsOf(x).join(' · ')}]`));
  out.forEach(l => realLog(l));
  realLog(`\n${pass} نجحت · ${fail} فشلت`);
  process.exit(fail ? 1 : 0);
})().catch(e => { out.forEach(l => realLog(l)); realLog('انهار الاختبار: ' + (e && e.stack || e)); process.exit(1) });
