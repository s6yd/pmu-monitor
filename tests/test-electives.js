/* الاختياريات من Degree Works — الدفعة ب من طلب محمد (١ ديسمبر ٢٠٢٦: «jadwalik ai يصير يستقبل صور وملفات … ويضيف
   النواقص مثل الالكتفز»). خانة الاختياري في «خطتي» ما لها رمز مادة، والكشف يقول وش أخذ فيها: المادة تحت متطلبها.
   - التوزيع (PlanLogic.electiveFill): اسم المتطلب في الكشف ⇒ خانته مختارة · الاختياري التقني من خطتنا ⇒ مختار ·
     التخمين من الرمز ⇒ بلا اختيار (قرار محمد: «اللي يسمّيها Degree Works مختارة، والتخمين لا») · إعادة الاستيراد
     (ولو من جهاز ثاني) «موجودة» لا خانة ثانية بنفس المادة.
   - السيرفر: النموذج يقرأ اسم المتطلب (req) والسيرفر ينظّفه.
   - الصفحة: المراجعة تقول أي خانة تعبّي، والإضافة تعبّي الخانة بدرجتها، و«خطتي» تقول بأي مادة.
   البيانات هنا مخترعة كلها — بصيغة الكشف لا من كشف أحد.
   node tests/test-electives.js [server.js] [pmu-schedule.html] [shared/plans.js] */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { Readable } = require('stream');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const PAGE = path.resolve(process.argv[3] || path.join(__dirname, '..', 'pmu-schedule.html'));
const SHARED = path.resolve(process.argv[4] || path.join(__dirname, '..', 'shared', 'plans.js'));

let pass = 0, fail = 0;
const out = [];
const ok = (c, m) => { if (c) { pass++ } else { fail++; out.push('  ✗ ' + m) } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b),
  `${m} — توقّعنا ${JSON.stringify(b)} وجانا ${JSON.stringify(a)}`);
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ═══ ١) التوزيع — PlanLogic.electiveFill (دالة صافية في المشترك) ═══ */
const PD = require(SHARED);
const hasFill = typeof PD.electiveFill === 'function';
ok(hasFill, '**PlanLogic.electiveFill موجودة** — توزيع مواد الكشف على خانات الاختياري');
const C = (major, ver, completed, grades) => PD.ctxOf({ major, planVer: ver, completed: completed || [], grades: grades || {} });
const F = (c, rows, pin) => hasFill ? PD.electiveFill(c, rows, pin) : rows.map(() => undefined);
const S = r => r === null ? null : r === undefined ? 'undefined' : r.slot === null ? `over:${r.over}:${r.kind}` : `${r.slot}:${r.kind}`;
const FS = (c, rows, pin) => F(c, rows, pin).map(S);
const planCodes = (m, v) => new Set(PD.planOf(m, v).sems.flatMap(s => s.courses.map(c => c.c)));
const outOf = (m, v, codes) => codes.every(c => !planCodes(m, v).has(c));
/* بيانات الاختبار: المواد مو في الخطط اللي نجرّب عليها — وإلا التوزيع يتخطّاها صح ونحسبه غلط */
ok(outOf('MEEN', 'new', ['MEEN 4312', 'MEEN 4394', 'MEEN 4315', 'MEEN 4331', 'PSYC 1311', 'HIST 1311', 'ECON 1311', 'ECON 1312', 'SPAN 1311']) &&
   outOf('FINA', 'new', ['FINA 4399', 'ACCT 4314', 'MISY 3313', 'BUSI 4321', 'PHYS 1411', 'PSYC 1311', 'SPAN 1311', 'FINA 4316']) &&
   outOf('SOEN', 'new', ['COEN 4397', 'SOEN 4463', 'COEN 4361']) && outOf('IDES', 'new', ['BIOL 1411', 'CHEM 1411', 'IDES 4399']) &&
   outOf('ACCT', 'new', ['MISY 3313']) && outOf('CVEN', 'new', ['CVEN 4334']) && outOf('COEN', 'new', ['COEN 4397']) &&
   outOf('LAWB', 'new', ['LAWE 4212', 'LAWB 4399', 'LAWE 4217']) && outOf('COSC', 'new', ['HIST 1311']),
   'بيانات الاختبار: المواد كلها برّا خططها');
ok(!!(PD.PLANS.MEEN.tech || {})['MEEN 4312'] && !!(PD.PLANS.MEEN.tech || {})['MEEN 4394'], 'و MEEN 4312 · 4394 اختياري تقني في خطة الميكانيكال');

const MEEN_ROWS = [
  { code: 'MEEN 4312', grade: 'A' },                                       /* اختياري تقني بلا تسمية */
  { code: 'MEEN 4394', grade: 'B+', req: 'ME Technical Elective 2' },      /* بالاسم — ورقمه */
  { code: 'PSYC 1311', grade: 'A', req: 'Social Science Elective' },
  { code: 'HIST 1311', grade: 'B' },                                       /* تخمين — وما بقى له خانة */
  { code: 'ECON 1311', grade: 'F', req: 'Social Science Elective' },       /* راسب */
  { code: 'ECON 1312', grade: 'C', req: 'Social Science Elective' }];      /* بالاسم وخانته راحت */
eq(FS(C('MEEN', 'new'), MEEN_ROWS), ['ELEC 1:tech', 'ELEC 2:named', 'ELEC 3:named', null, null, 'over:ELEC 3:named'],
   '**الميكانيكال: التقني لخانته · «ME Technical Elective 2» لخانة ٢ بالاسم · الاجتماعية بالاسم · الراسبة لا · والزايدة «معبّاة»**');
/* إعادة الاستيراد بعد الإضافة: كل وحدة لخانتها بنفس الدرجة — ولو ترتيب الكشف تغيّر، وبلا ذاكرة الجهاز */
const DONE = ['ELEC 1', 'ELEC 2', 'ELEC 3'], DG = { 'ELEC 1': 'A', 'ELEC 2': 'B+', 'ELEC 3': 'A' };
eq(FS(C('MEEN', 'new', DONE, DG), MEEN_ROWS.slice(0, 3).reverse()), ['ELEC 3:named', 'ELEC 2:named', 'ELEC 1:tech'],
   '**إعادة الاستيراد (ترتيب ثاني · جهاز ثاني): كل مادة لخانتها اللي فيها درجتها — لا خانة ثانية**');
eq(FS(C('MEEN', 'new'), MEEN_ROWS.slice(0, 2), { 'ELEC 2': 'MEEN 4312' }), ['ELEC 2:tech', 'ELEC 1:named'],
   'المحفوظ من استيراد قبل (نفس الجهاز) يغلب: MEEN 4312 تبقى في خانة ٢');
eq(FS(C('MEEN', 'new', ['ELEC 3'], { 'ELEC 3': 'C' }), [{ code: 'PSYC 1311', grade: 'A', req: 'Social Science Elective' }]),
   ['ELEC 3:named'], '**خانة معلّمة بيده بدرجة ثانية: الكشف يصحّحها (الكشف فيه كل اللي خلصه)**');
eq(FS(C('COSC', 'new', ['COSC E4'], { 'COSC E4': 'B' }), [{ code: 'HIST 1311', grade: 'B+' }]), ['COSC E6:guess'],
   '**التخمين للخانة الفاضية** — المعلّمة غالباً لمادة ثانية');
eq(FS(C('MEEN', 'new', ['ELEC 3'], { 'ELEC 3': 'C' }), [{ code: 'HIST 1311', grade: 'B' }]), [null],
   '**وخانته الوحيدة معلّمة بيده بدرجة ثانية: التخمين ما يغيّرها** (الكشف لو سمّاها يغيّر)');
eq(FS(C('MEEN', 'new', ['ELEC 3'], { 'ELEC 3': 'B' }), [{ code: 'HIST 1311', grade: 'B' }]), ['ELEC 3:guess'],
   'وبنفس درجتها: «موجودة» — ما نقترحها لخانة ثانية');
eq(FS(C('MEEN', 'new'), [{ code: 'PRPM 0012', grade: 'P' }, { code: 'MATH 1422', grade: 'A', req: 'Social Science Elective' },
  { code: 'PSYC 1311', grade: 'W', req: 'Social Science Elective' }, { code: 'HIST 1311', grade: 'D', req: 'Social Science Elective' },
  { code: 'ECON 1311', grade: 'D+', req: 'Social Science Elective' }]), [null, null, null, null, 'ELEC 3:named'],
   'التحضيري · مادة من خطته · المنسحبة · D (رسوب في «خطتي») ما تعبّي خانة — D+ تعبّي');
eq(FS(C('MEEN', 'new'), [{ code: 'ECON 1311', grade: 'TR', req: 'Social Science Elective' }]), ['ELEC 3:named'], 'والمعادلة (TR) تعبّي');
eq(FS(C('MEEN', 'new'), [{ code: 'MEEN 4312', grade: 'A', req: 'Free Electives' }]), ['ELEC 1:tech'],
   'اختياري تقني تحت «Free Electives»: خطتنا تقول تقني ⇒ خانته');
eq(FS(C('MEEN', 'new'), [{ code: 'MEEN 3999', grade: 'A' }, { code: 'MEEN 2999', grade: 'A' }]), ['ELEC 1:guess', null],
   'تخمين اختياري التخصص من رمزه: 3000 وفوق بس');
/* أسماء المتطلبات في تخصصات ثانية */
eq(FS(C('FINA', 'new'), [{ code: 'FINA 4399', grade: 'A', req: 'Finance Elective' },
  { code: 'ACCT 4314', grade: 'B', req: 'Accounting or Finance Elective' }, { code: 'MISY 3313', grade: 'B+', req: 'MIS Elective' },
  { code: 'BUSI 4321', grade: 'A', req: 'Business Electives' }, { code: 'PHYS 1411', grade: 'C', req: 'Natural Sciences Elective' },
  { code: 'PSYC 1311', grade: 'B', req: 'Social & Behavioral Sciences' }, { code: 'SPAN 1311', grade: 'A', req: 'Free Electives' },
  { code: 'FINA 4316', grade: 'A' }]),
   ['FINA E5:named', 'FINA E6:named', 'FINA E3:named', 'FINA E4:named', 'FINA E2:named', 'FINA E1:named', null, null],
   '**التمويل: «Finance Elective» غير «Accounting or Finance» · MIS · Business · الجمع (Sciences) · Social & Behavioral — و«Free Electives» لا خانة**');
eq(FS(C('SOEN', 'new'), [{ code: 'COEN 4397', grade: 'A', req: 'CS/CE/IT Elective' },
  { code: 'SOEN 4463', grade: 'A', req: 'SE Elective II' }, { code: 'COEN 4361', grade: 'B' }]),
   ['SOEN E4:named', 'SOEN E5:named', null], 'البرمجيات: «CS / CE / IT» · «SE Elective II» لخانة II بالاسم');
eq(FS(C('IDES', 'new'), [{ code: 'BIOL 1411', grade: 'A', req: 'Natural Science Elective' }, { code: 'CHEM 1411', grade: 'B' },
  { code: 'IDES 4399', grade: 'A', req: 'Technical Elective' }]), ['IDES E2:named', 'IDES E3:guess', 'IDES E5:named'],
   'التصميم الداخلي: «Natural Science» ⇐ «Natural & Physical Science» · الكيمياء تخمين علوم · «Technical Elective»');
eq(FS(C('ACCT', 'new'), [{ code: 'MISY 3313', grade: 'A', req: 'Finance or MIS Elective II' }]), ['ACCT E7:named'],
   'المحاسبة: «Finance or MIS Elective II» لخانة II من ثلاث');
eq(FS(C('CVEN', 'new'), [{ code: 'CVEN 4334', grade: 'A', req: 'Civil Engineering Technical Elective' }]), ['CVEN E1:named'],
   '**المدنية: «CE» = مدني** — «Civil Engineering Technical Elective» ⇒ «CE Technical Elective I»');
eq(FS(C('COEN', 'new'), [{ code: 'COEN 4397', grade: 'B+', req: 'Computer Engineering Elective' }]), ['COEN E1:named'],
   '**هندسة الحاسب: «CE» = حاسب** — «Computer Engineering Elective» ⇒ «CE Elective I»');
eq(FS(C('LAWB', 'new'), [{ code: 'LAWE 4212', grade: 'A', req: 'Law Elective (English)' },
  { code: 'LAWB 4399', grade: 'B', req: 'Law Elective (Arabic)' }, { code: 'LAWE 4217', grade: 'A', req: 'Law Elective' }]),
   ['LAWB E2:named', 'LAWB E4:named', null], 'القانون: الإنجليزي والعربي — و«Law Elective» بلا لغة ما نخمّن');
/* الكيميكال القديمة (الافتراضي): مادة من النسخة الجديدة ما نخمّنها — غالباً نسخته غلط — والكشف لو سمّاها نصدّقه */
const nw = planCodes('CHEN', 'new'), od = planCodes('CHEN', 'old');
const newOnly = [...nw].filter(c => !od.has(c) && /^CHEN [34]/.test(c));
ok(newOnly.length >= 2, 'بيانات: مواد CHEN 3000+ في الجديدة وحدها — ' + newOnly.join(','));
eq(FS(C('CHEN', 'old'), [{ code: newOnly[0], grade: 'A' }, { code: 'CHEN 4399', grade: 'B' },
  { code: newOnly[1], grade: 'A', req: 'Chem Technical Elective I' }]), [null, 'CHEN E3:guess', 'CHEN E2:named'],
   '**الكيميكال القديمة: مادة الجديدة ما تنخمّن · غيرها تنخمّن · واللي سمّاها الكشف تعبّي**');
if (hasFill) {
  const c0 = C('MEEN', 'new', ['ELEC 3'], { 'ELEC 3': 'C' }), snap = JSON.stringify(c0), rows0 = JSON.stringify(MEEN_ROWS);
  PD.electiveFill(c0, MEEN_ROWS, { 'ELEC 1': 'X' });
  ok(JSON.stringify(c0) === snap && JSON.stringify(MEEN_ROWS) === rows0, 'دالة صافية: ما تغيّر السياق ولا الصفوف');
}

/* ═══ ٢) السيرفر — النموذج يقرأ اسم المتطلب (req) والسيرفر ينظّفه ═══ */
const U1 = 'tok-u1-eeeeeeeeeeeeeeeeeeee';
const UID = '7c1e9b20-4d5a-4f6b-9c8d-1e2f3a4b5c6d';
const TOK = { [U1]: UID };
let nextId = 100;
const DB = {
  profiles: [{ id: UID, name: 'Student', email: 'e@x', telegram_chat_id: null, major: 'MEEN', is_pro: true,
               subscription_expires_at: new Date(Date.now() + 90 * 864e5).toISOString() }],
  ai_usage: [], ai_spend_day: [], ai_threads: [], app_state: [], app_events: [], monitored_courses: []
};
const AI = [];
let AI_REPLY = null;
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
    if (lim) r = r.slice(0, Number(lim[1]));
    return r;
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
    write(d) { chunks.push(d) },
    end() {
      let o = '[]', code = 200;
      if (opts.path && opts.path.startsWith('/auth/v1/user')) {
        const t = String((opts.headers && opts.headers.Authorization) || '').replace('Bearer ', '');
        if (TOK[t]) o = JSON.stringify({ id: TOK[t] }); else { code = 401; o = '{}' }
      } else if (host === 'api.anthropic.com') {
        const payload = JSON.parse(chunks.join('') || '{}');
        AI.push(payload);
        const r = AI_REPLY ? AI_REPLY(payload) : { status: 500, json: { error: { type: 'api_error' } } };
        code = r.status; o = JSON.stringify(r.json);
      } else if (host === 'api.telegram.org') {
        o = JSON.stringify({ ok: true, result: {} });
      } else if (!host.includes('pmu.edu.sa'))
        o = JSON.stringify(supabase(opts.method, opts.path, chunks.join(''),
          (opts.headers && (opts.headers.Prefer || opts.headers.prefer)) || ''));
      const res = new Readable({ read() { this.push(o); this.push(null) } });
      res.statusCode = code; res.headers = {};
      setImmediate(() => cb(res));
    }
  };
  return req;
};
const PORT = 20150 + (process.pid % 100), TOKEN = 'admin-token-for-tests';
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
const imp = body => call('/api/me/import', 'POST', { tok: U1, body });
const PDF = Buffer.from('%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n% ELECTIVESMARKER\ntrailer\n%%EOF\n');
const PDF64 = PDF.toString('base64');
const reply = obj => () => ({ status: 200, json: {
  id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-sonnet-5-5', stop_reason: 'end_turn',
  content: [{ type: 'text', text: JSON.stringify(obj) }],
  usage: { input_tokens: 5200, output_tokens: 900, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } });
const RLO = String.fromCharCode(0x202e);

(async () => {
  await wait(400);
  await call('/api/admin/ai', 'POST', { admin: true, body: { mode: 'all' } });

  AI_REPLY = reply({ kind: 'audit', gpa: '3.10', rows: [
    { code: 'PSYC 1311', grade: 'A', req: '  Social   Science Elective ' },
    { code: 'MATH 1422', grade: 'B', req: '' },
    { code: 'HIST 1311', grade: 'F', req: 'Insufficient' },
    { code: 'HIST 1311', grade: 'B', req: 'Social Science Elective II' },     /* المحسوبة: متطلبها هي */
    { code: 'MEEN 4312', grade: 'A', req: 'ME Technical Elective 1 <img src=x onerror=alert(1)>' + RLO },
    { code: 'ECON 1311', grade: 'B+', req: 'Free Electives ' + 'x'.repeat(90) },
    { code: 'ECON 1312', grade: 'B' }] });                                    /* بلا حقل أصلاً */
  let r = await imp({ kind: 'grades', media: 'application/pdf', data: PDF64 });
  const rows = (r.j && r.j.rows) || [];
  const R = c => rows.find(x => x.code === c) || {};
  ok(r.j.ok === true && rows.length === 6, 'قراءة الكشف تمّت — ' + JSON.stringify(r.j).slice(0, 120));
  eq([R('PSYC 1311').req, R('HIST 1311').req, R('HIST 1311').grade], ['Social Science Elective', 'Social Science Elective II', 'B'],
     '**اسم المتطلب يرجع للصفحة كما انطبع (بمسافاته مرتّبة) — ومع المحاولة المحسوبة**');
  ok(!('req' in R('MATH 1422')) && !('req' in R('ECON 1312')), 'وبلا متطلب مطبوع: ما فيه req أصلاً (كشف درجات بانر)');
  ok(rows.every(x => !('req' in x) || /^[A-Za-z0-9&()\/,.:' -]{1,60}$/.test(x.req)),
     '**المتطلب منظّف: حروف لاتينية وأرقام وعلامات بسيطة بس، وبطول سطر** — ' + JSON.stringify(rows.map(x => x.req)));
  ok(/^ME Technical Elective 1\b/.test(R('MEEN 4312').req || '') && !/[<>]/.test(R('MEEN 4312').req || '') &&
     !(R('MEEN 4312').req || '').includes(RLO), 'وسم HTML وحرف قلب الاتجاه ينشالون — ' + R('MEEN 4312').req);
  ok((R('ECON 1311').req || '').length <= 60 && /^Free Electives x+$/.test(R('ECON 1311').req || ''), 'والطويل ينقصّ');
  const P = AI[AI.length - 1] || {};
  const it = ((((P.output_config || {}).format || {}).schema || {}).properties || {}).rows || {};
  ok(it.items && it.items.properties && it.items.properties.req && (it.items.required || []).includes('req'),
     '**شكل الرد فيه req لكل مادة** — ' + JSON.stringify((it.items || {}).required));
  ok(/\breq\b/.test(String(P.system || '')) && /Social Science Elective/.test(String(P.system || '')) && /Free Electives/.test(String(P.system || '')),
     '**والتعليمات تشرحه: اسم المتطلب على يسار سطرها أو عنوان قسمها، وفاضي لو ما انطبع**');

  /* 📎 في المساعد: الكشف من نفس القراءة — والمتطلب معه */
  AI_REPLY = reply({ kind: 'audit', term: '', rows: [], gpa: '3.10', answer: '',
    grades: [{ code: 'PSYC 1311', grade: 'A', req: 'Social Science Elective' }, { code: 'MATH 1422', grade: 'B', req: '' }],
    plan: { program: '', revised: '', total: 0, terms: [] } });
  r = await imp({ kind: 'auto', media: 'application/pdf', data: PDF64, q: '' });
  const P2 = AI[AI.length - 1] || {};
  const g2 = ((((P2.output_config || {}).format || {}).schema || {}).properties || {}).grades || {};
  ok(r.j.ok === true && r.j.kind === 'grades' && ((r.j.rows || [])[0] || {}).req === 'Social Science Elective' && !('req' in ((r.j.rows || [])[1] || {})),
     '**📎 في Jadwalik AI: الكشف يرجع بمتطلباته** — ' + JSON.stringify(r.j.rows));
  ok(g2.items && g2.items.properties && g2.items.properties.req && /\breq\b/.test(String(P2.system || '')),
     'وشكل 📎 وتعليماته فيها req');
  await wait(150);
  ok(!/Social Science|Free Electives|ELECTIVESMARKER/.test(JSON.stringify(DB.app_events)),
     '**ولا شي من المتطلبات في سجل الاستيراد** — أعداد بس');

  /* ═══ ٣) الصفحة ═══ */
  const { chromium } = require('playwright');
  const SEEN = { imports: [], logs: [] };
  let IMPORT_RES = null;
  const srv = http.createServer((q2, res) => {
    const u = q2.url.split('?')[0];
    if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(PAGE)) }
    if (u === '/plans.js') { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(fs.readFileSync(SHARED)) }
    if (u.endsWith('.js')) { res.writeHead(404); return res.end('') }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (u === '/api/courses') return res.end(JSON.stringify({ success: true, count: 0, courses: [] }));
    if (u === '/api/me/import') { let bd = ''; q2.setEncoding('utf8'); q2.on('data', c => bd += c);
      return q2.on('end', () => { SEEN.imports.push(JSON.parse(bd || '{}')); res.end(JSON.stringify(IMPORT_RES || { ok: false })) }) }
    if (u === '/api/me/import-log') { let bd = ''; q2.setEncoding('utf8'); q2.on('data', c => bd += c);
      return q2.on('end', () => { SEEN.logs.push(JSON.parse(bd || '{}')); res.end('{"ok":true}') }) }
    if (u === '/api/me/ai') return res.end(JSON.stringify({ on: true, why: '' }));
    if (u === '/api/monitor-status') return res.end(JSON.stringify({ freeBeta: false, plans: {} }));
    if (u.startsWith('/api/me/')) return res.end('{"ok":false}');
    res.end('{}');
  });
  await new Promise(z => srv.listen(0, z));
  const BASE = `http://127.0.0.1:${srv.address().port}/`;
  const SUPA_USER = `
window.__ROW={id:'u1',email:'e@x.com',name:'Student',major:'MEEN',plan_ver:'new',prep:false,telegram_chat_id:'901'};
function q(t){ const o={ select(){return o}, eq(){return o}, order(){return o}, limit(){return o}, in(){return o}, or(){return o},
  gte(){return o}, lte(){return o}, neq(){return o}, is(){return o},
  single(){ return Promise.resolve({data:t==='profiles'?window.__ROW:null,error:null}) },
  update(){ return {eq:async()=>({data:[],error:null})} }, insert(){ return {select:async()=>({data:[],error:null})} },
  upsert(){ return Promise.resolve({data:[],error:null}) },
  delete(){ return {eq:async()=>({data:[],error:null}),in:async()=>({data:[],error:null})} },
  then(f,r){ return Promise.resolve({data:t==='profiles'?[window.__ROW]:[],error:null}).then(f,r) } }; return o }
window.supabase={createClient:()=>({ auth:{ getSession:async()=>({data:{session:{user:{id:'u1',email:'e@x.com'},access_token:'tok'}}}),
  onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}), signOut:async()=>({}) },
  from:t=>q(t), channel:()=>({on(){return this},subscribe(){return this}}), storage:{from:()=>({list:async()=>({data:[],error:null})})} })};`;
  const browser = await chromium.launch();
  const errs = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(4000);
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  p.on('dialog', d => d.accept().catch(() => {}));
  await p.route('**/fonts.googleapis.com/**', z => z.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await p.route('**/cdn.jsdelivr.net/**', z => z.fulfill({ status: 200, contentType: 'application/javascript', body: SUPA_USER }));
  await p.addInitScript(() => { try { localStorage.setItem('pmu_seen_guide', 'true'); localStorage.setItem('pmu_seen_welcome', 'true');
    localStorage.setItem('pmu_major', '"MEEN"') } catch (e) {} });
  await p.goto(BASE, { waitUntil: 'load' });
  await p.waitForFunction(() => typeof switchTab === 'function', null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { window.__T = []; const t = document.getElementById('toast');
    if (t) new MutationObserver(() => { if (t.classList.contains('show')) window.__T.push(t.textContent) })
      .observe(t, { attributes: true, childList: true, characterData: true, subtree: true }) });
  const reset = (c, g) => p.evaluate(([c, g]) => { switchTab('plan'); completed = c; grades = g;
    save('pmu_completed', completed); save('pmu_grades', grades); try { EL_FILL = {}; localStorage.removeItem('pmu_el_fill') } catch (e) {}
    renderPlan() }, [c, g]);
  const importNow = async res => {
    IMPORT_RES = res;
    await p.evaluate(() => { if (typeof openGrades === 'function') openGrades() });
    await p.setInputFiles('#giFileIn', { name: 'Degree Works.pdf', mimeType: 'application/pdf', buffer: PDF }).catch(() => {});
    await p.waitForTimeout(600);
    return p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#giSheet .im-row')].map(r => {
      const i = r.querySelector('input') || {};
      return [r.dataset.code, { text: r.innerText.replace(/\n/g, ' '), html: r.innerHTML, on: !!i.checked, dis: !!i.disabled }] })));
  };
  const addTxt = () => p.evaluate(() => { const b = document.getElementById('giAddBtn'); return b ? { t: b.textContent, dis: b.disabled } : {} });
  const state = () => p.evaluate(() => ({ completed: completed.slice().sort(), grades: Object.assign({}, grades),
    fill: (typeof EL_FILL === 'object' && EL_FILL) ? Object.assign({}, EL_FILL) : null,
    ls: JSON.parse(localStorage.getItem('pmu_el_fill') || 'null'), gpa: calcGPA(), cr: doneCredits(),
    open: !!(document.getElementById('giOv') || { classList: { contains: () => false } }).classList.contains('open') }));
  const planRow = code => p.evaluate(c => {
    const pc = [...document.querySelectorAll('#planSemesters .pc')].find(x => ((x.querySelector('.pc-code') || {}).textContent || '').startsWith(c));
    const g = pc && pc.querySelector('.grade-sel'), f = pc && pc.querySelector('.pc-fill');
    return { done: !!(pc && pc.classList.contains('done')), g: g ? g.value : null, fill: f ? f.innerText : '', fillHtml: f ? f.innerHTML : '' } }, code);

  /* ── أ) الكشف فيه اختياريات: بالاسم · تقني · زايدة · بلا خانة ── */
  await reset([], {});
  let rw = await importNow({ ok: true, kind: 'grades', gpa: '3.40', ev: 'aaaaaaaaaaaa', rows: [
    { code: 'MATH 1422', grade: 'B+' },
    { code: 'MEEN 4394', grade: 'B+', req: 'ME Technical Elective 2' },
    { code: 'MEEN 4312', grade: 'A' },
    { code: 'PSYC 1311', grade: 'A', req: 'Social Science Elective' },
    { code: 'ECON 1312', grade: 'B', req: 'Social Science Elective' },
    { code: 'SPAN 1311', grade: 'A', req: 'Free Electives <img src=x onerror="window.__X=1">' }] });
  const V = c => rw[c] || {};
  ok(V('MEEN 4394').on && !V('MEEN 4394').dis && /تعبّي خانة/.test(V('MEEN 4394').text) && /ME Technical Elective 2/.test(V('MEEN 4394').text),
     '**سمّاها الكشف: مختارة و«تعبّي خانة «ME Technical Elective 2» في خطتك»** — ' + V('MEEN 4394').text);
  ok(V('MEEN 4312').on && /تعبّي خانة/.test(V('MEEN 4312').text) && /ME Technical Elective 1/.test(V('MEEN 4312').text),
     '**الاختياري التقني من خطتنا: مختار ويعبّي خانة ١ — لا «علّم خانته بنفسك»** — ' + V('MEEN 4312').text);
  ok(V('PSYC 1311').on && /Social Science Elective/.test(V('PSYC 1311').text), 'والاجتماعية لخانتها — ' + V('PSYC 1311').text);
  ok(/<bdi>Social Science Elective<\/bdi>/.test(V('PSYC 1311').html), 'واسم الخانة اللاتيني معزول الاتجاه (<bdi>)');
  ok(V('ECON 1312').dis && !V('ECON 1312').on && /كلها معبّاة/.test(V('ECON 1312').text),
     '**الثانية لنفس الخانة: «خانات «Social Science Elective» في خطتك كلها معبّاة» وبلا اختيار** — ' + V('ECON 1312').text);
  ok(V('SPAN 1311').dis && /مو في خطتك/.test(V('SPAN 1311').text), '«Free Electives»: مو في خطتك كما كان');
  ok(!(await p.evaluate(() => window.__X)) && !(await p.evaluate(() => !!document.querySelector('#giSheet img'))) &&
     !/Free Electives/.test(V('SPAN 1311').text), '**اسم المتطلب ما ينعرض أصلاً — ولا ينفّذ HTML لو جا فيه**');
  let at = await addTxt();
  ok(/أضف 4 مواد/.test(at.t || ''), '**الزر: «أضف 4 مواد» (مادة الخطة + ٣ خانات)** — ' + at.t);
  await p.click('#giAddBtn').catch(() => {});
  await p.waitForTimeout(400);
  let st = await state();
  eq(st.completed, ['ELEC 1', 'ELEC 2', 'ELEC 3', 'MATH 1422'],
     '**انضافت الخانات نفسها لـ«خطتي» — لا رموز الاختياريات (ما تنعرض في الخطة)**');
  eq([st.grades['ELEC 1'], st.grades['ELEC 2'], st.grades['ELEC 3'], st.grades['MATH 1422']], ['A', 'B+', 'A', 'B+'],
     '**كل خانة بدرجة مادتها**');
  eq(st.fill, { 'ELEC 2': 'MEEN 4394', 'ELEC 1': 'MEEN 4312', 'ELEC 3': 'PSYC 1311' }, 'والجهاز يذكر بأي مادة عبّى كل خانة');
  eq(st.ls, st.fill, 'وانحفظت (pmu_el_fill)');
  ok(st.gpa && st.gpa.n === 4 && st.cr === 13, '**المعدل يحسبها مرة (٤ مواد) والساعات المنجزة ١٣** — ' + JSON.stringify(st.gpa) + ' · ' + st.cr);
  const e1 = await planRow('ELEC 1'), e3 = await planRow('ELEC 3');
  ok(e1.done && e1.g === 'A' && /عبّيتها بمادة/.test(e1.fill) && /MEEN 4312/.test(e1.fill),
     '**«خطتي»: الخانة منجزة بدرجتها وتحتها «عبّيتها بمادة MEEN 4312»** — ' + JSON.stringify(e1));
  ok(/<bdi>PSYC 1311<\/bdi>/.test(e3.fillHtml), 'ورمز المادة معزول الاتجاه');
  const toast = await p.evaluate(() => (window.__T || []).join(' | '));
  ok(!st.open && /انضافت 4 مواد/.test(toast), 'اللوح انقفل و«✅ انضافت 4 مواد» — ' + toast);
  await wait(200);
  const L1 = SEEN.logs[SEEN.logs.length - 1] || {};
  ok(L1.ev === 'aaaaaaaaaaaa' && L1.outcome === 'added' && L1.found === 4 && L1.missing === 2 && L1.added === 4,
     '**السجل: لقينا ٤ (الخانات منها) · ٢ برّاها · أضاف ٤** — ' + JSON.stringify(L1));

  /* ── ب) إعادة الاستيراد: نفس الكشف ⇒ «موجودة» — وكذلك من جهاز ثاني (بلا ذاكرة) ── */
  const SAME = { ok: true, kind: 'grades', gpa: '3.40', ev: 'bbbbbbbbbbbb', rows: [
    { code: 'PSYC 1311', grade: 'A', req: 'Social Science Elective' },
    { code: 'MEEN 4312', grade: 'A' },
    { code: 'MEEN 4394', grade: 'B+', req: 'ME Technical Elective 2' }] };
  rw = await importNow(SAME);
  ok(['PSYC 1311', 'MEEN 4312', 'MEEN 4394'].every(c => V(c).dis && !V(c).on && /موجودة في خطتك/.test(V(c).text)),
     '**نفس الكشف ثاني: كلها «موجودة في خطتك — خانة «…»» وبلا اختيار** — ' + V('MEEN 4312').text);
  at = await addTxt();
  ok(at.dis, 'والزر مقفول — ما فيه شي جديد');
  await p.evaluate(() => { if (typeof closeGrades === 'function') closeGrades() });
  await p.evaluate(() => { EL_FILL = {}; localStorage.removeItem('pmu_el_fill') });
  rw = await importNow(SAME);
  ok(['PSYC 1311', 'MEEN 4312', 'MEEN 4394'].every(c => V(c).dis && /موجودة في خطتك/.test(V(c).text)),
     '**جهاز ثاني (بلا ذاكرة): برضو «موجودة» — لا خانة ثانية بنفس المادة**');
  st = await state();
  eq(st.fill, { 'ELEC 3': 'PSYC 1311', 'ELEC 1': 'MEEN 4312', 'ELEC 2': 'MEEN 4394' }, 'والجهاز يتعلّم بأي مادة كل خانة (للعرض)');
  await p.evaluate(() => { if (typeof closeGrades === 'function') closeGrades() });

  /* ── ج) التخمين: بلا اختيار، والطالب يختاره ── */
  await reset(['MATH 1422'], { 'MATH 1422': 'B+' });
  rw = await importNow({ ok: true, kind: 'grades', gpa: '', ev: 'cccccccccccc', rows: [{ code: 'HIST 1311', grade: 'B' }] });
  ok(!V('HIST 1311').on && !V('HIST 1311').dis && /يمكن تكون لخانة/.test(V('HIST 1311').text) && /Social Science Elective/.test(V('HIST 1311').text),
     '**التخمين من الرمز: «يمكن تكون لخانة «Social Science Elective» — اخترها لو تنحسب لها» وبلا اختيار** — ' + V('HIST 1311').text);
  at = await addTxt();
  ok(at.dis, 'والزر مقفول لين يختار');
  await p.evaluate(() => { const i = document.querySelector('#giSheet .im-row[data-code="HIST 1311"] input'); if (i) i.click() });
  at = await addTxt();
  ok(!at.dis && /أضف مادة/.test(at.t || ''), 'اختارها: «أضف مادة واحدة» — ' + at.t);
  await p.click('#giAddBtn').catch(() => {});
  await p.waitForTimeout(300);
  st = await state();
  ok(st.completed.includes('ELEC 3') && st.grades['ELEC 3'] === 'B' && st.fill['ELEC 3'] === 'HIST 1311' && !st.completed.includes('HIST 1311'),
     '**اختارها ⇒ الخانة بدرجتها** — ' + JSON.stringify(st.completed));

  /* ── د) اختياري تقني انضاف برمزه قبل (الاستيراد القديم): ينتقل لخانته ولا ينحسب مرتين ── */
  await reset(['MEEN 4312'], { 'MEEN 4312': 'A' });
  rw = await importNow({ ok: true, kind: 'grades', gpa: '', ev: 'dddddddddddd', rows: [{ code: 'MEEN 4312', grade: 'A' }] });
  ok(V('MEEN 4312').on && /تعبّي خانة/.test(V('MEEN 4312').text), 'التقني المحفوظ برمزه: «تعبّي خانة» ومختار — ' + V('MEEN 4312').text);
  await p.click('#giAddBtn').catch(() => {});
  await p.waitForTimeout(300);
  st = await state();
  eq([st.completed, st.grades], [['ELEC 1'], { 'ELEC 1': 'A' }], '**انتقل لخانته: الرمز انشال والخانة بدرجته**');
  ok(st.gpa && st.gpa.n === 1, '**والمعدل يحسبه مرة وحدة** — ' + JSON.stringify(st.gpa));

  /* ── هـ) ثلاث تقنية وخانتين: الثالثة زيادة — تدخل المعدل برمزها كما كان ── */
  await reset([], {});
  rw = await importNow({ ok: true, kind: 'grades', gpa: '', ev: 'eeeeeeeeeeee', rows: [
    { code: 'MEEN 4312', grade: 'A' }, { code: 'MEEN 4315', grade: 'B' }, { code: 'MEEN 4331', grade: 'C+' }] });
  ok(V('MEEN 4331').on && /زيادة/.test(V('MEEN 4331').text) && /معدلك/.test(V('MEEN 4331').text),
     'الثالثة: «اختياري تقني زيادة على خاناته — يدخل معدلك» — ' + V('MEEN 4331').text);
  await p.click('#giAddBtn').catch(() => {});
  await p.waitForTimeout(300);
  st = await state();
  eq(st.completed, ['ELEC 1', 'ELEC 2', 'MEEN 4331'], 'خانتين + الزايدة برمزها');

  /* ── و) يلغي علامة الخانة بنفسه: «عبّيتها بمادة» تنشال ── */
  await reset(['ELEC 1'], { 'ELEC 1': 'A' });
  await p.evaluate(() => { EL_FILL = { 'ELEC 1': 'MEEN 4312' }; save('pmu_el_fill', EL_FILL); renderPlan() });
  ok(/MEEN 4312/.test((await planRow('ELEC 1')).fill), 'قبل: «عبّيتها بمادة MEEN 4312»');
  await p.evaluate(() => toggleDone('ELEC 1'));
  await p.waitForTimeout(150);
  st = await state();
  ok(!('ELEC 1' in (st.fill || {})) && !('ELEC 1' in (st.ls || {})) && !(await planRow('ELEC 1')).fill,
     '**ألغى علامة الخانة: بأي مادة ينمسح — ما يرجع يطلع لو علّمها لشي ثاني**');
  await p.evaluate(() => { completed = ['ELEC 1', 'ELEC 2']; EL_FILL = { 'ELEC 1': 'MEEN 4312', 'ELEC 2': 'MEEN 4394' };
    save('pmu_el_fill', EL_FILL); renderPlan(); const s = PLAN.find(x => x.courses.some(c => c.c === 'ELEC 1')); markSem(s.id); markSem(s.id) });
  st = await state();
  ok(!('ELEC 1' in (st.fill || {})), 'وإلغاء الترم كامل (✓✕) كذلك');

  /* ── ز) بالإنجليزي ── */
  await reset([], {});
  await importNow({ ok: true, kind: 'grades', gpa: '', ev: 'ffffffffffff', rows: [
    { code: 'MEEN 4394', grade: 'B+', req: 'ME Technical Elective 2' }, { code: 'HIST 1311', grade: 'B' },
    { code: 'PSYC 1311', grade: 'A', req: 'Social Science Elective' }, { code: 'ECON 1312', grade: 'B', req: 'Social Science Elective' }] });
  const en = await p.evaluate(() => { LANG = 'en'; renderGrades(); const t = document.getElementById('giSheet').innerText;
    LANG = 'ar'; renderGrades(); return t });
  ok(/Fills your «ME Technical Elective 2» slot/.test(en) && /All your «Social Science Elective» slots are filled/.test(en) &&
     !/تعبّي|معبّاة/.test(en), 'والمراجعة بالإنجليزي — ' + en.replace(/\n/g, ' ').slice(0, 200));
  await p.evaluate(() => { if (typeof closeGrades === 'function') closeGrades() });
  const enPlan = await p.evaluate(() => { completed = ['ELEC 1']; EL_FILL = { 'ELEC 1': 'MEEN 4312' }; LANG = 'en'; renderPlan();
    const pc = [...document.querySelectorAll('#planSemesters .pc-fill')].map(x => x.innerText).join('|'); LANG = 'ar'; renderPlan(); return pc });
  ok(/Filled with MEEN 4312/.test(enPlan), '«Filled with MEEN 4312» بالإنجليزي — ' + enPlan);

  /* ── ح) تسجيل الخروج: بأي مادة عبّى خاناته ما يبقى لغيره على نفس الجهاز ── */
  await p.evaluate(() => { EL_FILL = { 'ELEC 1': 'MEEN 4312' }; save('pmu_el_fill', EL_FILL) });
  await Promise.all([p.waitForNavigation({ timeout: 5000 }).catch(() => {}), p.evaluate(() => { handleAuth() })]);
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => localStorage.getItem('pmu_el_fill') === null), '**تسجيل الخروج يمسح pmu_el_fill**');

  ok(errs.length === 0, 'الصفحة بلا أخطاء: ' + errs.slice(0, 2).join(' | '));
  await browser.close(); srv.close();

  out.forEach(l => realLog(l));
  realLog(`\n${pass} نجحت · ${fail} فشلت`);
  process.exit(fail ? 1 : 0);
})().catch(e => { out.forEach(l => realLog(l)); realLog('انهار الاختبار: ' + (e && e.stack || e)); process.exit(1) });
