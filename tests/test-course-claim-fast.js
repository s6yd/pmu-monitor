/* صفوف «كل الشعب» ما تأخّر «فتحت» — فحص ما قبل التسجيل المبكر (٥ ديسمبر ٢٠٢٦، وطلب محمد: «تاكد … من اللوجيك نفسه
   للمراقبة وتاكد انه افيشينت وسريع»).
   حالة «كل الشعب» JSON لكل صف، فحجزها (قبل الإرسال) وكتابة حالتها (بعده) طلب للقاعدة لكل صف — وكانت **ورا بعض**.
   القاعدة في فرانكفورت والسيرفر في أوريغون: رحلة لكل صف، فمع ٤٠ مراقبة «كل الشعب» على مادة فيها شعبة فتحت ينتظر
   كل «فتحت» (حتى اللي يراقب الشعبة بعينها) ٤٠ رحلة قبله، ونهاية الدورة (والفحص الجاي بعدها) مثلها لما تقفل.
   ١) ٤٠ مراقبة «كل الشعب» + مراقبة الشعبة نفسها، والشعبة تفتح ⇒ الحجوزات متوازية، و«فتحت» الشعبة بعينها توصل
      بعد أقل من نص وقتها ورا بعض.
   ٢) كلهم وصلهم إشعار مرة وحدة، وكل صف انحجز وانكتبت حالته (OPEN).
   ٣) الشعبة تقفل ⇒ ولا إشعار، وحالة الأربعين انكتبت CLOSE — متوازية كذلك.
   ٤) القاعدة ترد الحجز بخطأ لصف واحد (نسخة ثانية سبقتنا) ⇒ صاحبه ما يوصله شي، والباقين يوصلهم.
   node tests/test-course-claim-fast.js [server.js] */
const path = require('path');
const http = require('http');
const { fork } = require('child_process');

const SRV = path.resolve(process.argv[2] || path.join(__dirname, '..', 'server.js'));
const ADMIN = 'admin-token-for-course-claim';
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ═══ نسخة سيرفر: عملية مستقلة، وكل طلب خارجي يروح لخادم «الخارج» في الأب ═══ */
if (process.argv.includes('--child')) {
  const [outPort, port] = process.argv.slice(-2).map(Number);
  /* ساعة السيرفر كلها (Date.now و new Date()) على يوم برّا نوافذ التسجيل — ترم التسجيل = ترم الدراسة (202710) */
  const at = process.argv.find(a => a.startsWith('--at='));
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
    if (op === 'eq') return a != null && (String(a) === v || (Number.isFinite(Date.parse(a)) && Date.parse(a) === Date.parse(v)));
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
/* القاعدة ترد بعد ١٥٠ م.ث (أوريغون ⇒ فرانكفورت) · تيليغرام بعد ١٠٠ */
const DB_MS = 150, TG_MS = 100;
/* «رحلة لكل صف» = طلب PATCH بـid=eq على صف «كل الشعب» */
const COURSE_IDS = new Set();

function makeOutside(DB, pmu) {
  const st = { DB, pmu, TG: [], course: [], inflight: 0, peak: 0, rejectOnce: new Set() };
  st.server = http.createServer((req, res) => {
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
          else (Array.isArray(b) ? b : [b]).forEach(x => list.push(Object.assign({ id: 100000 + list.length }, x)));
          return json(201, [], DB_MS);
        }
        if (req.method === 'PATCH') {
          const one = /(?:^|&)id=eq\.(\d+)/.exec(qs);
          const isCourse = t === 'monitored_courses' && one && COURSE_IDS.has(Number(one[1]));
          if (isCourse) {
            const kind = /notified_at=/.test(qs) ? 'claim' : 'state';
            const rec = { id: Number(one[1]), kind, start: Date.now(), end: 0 };
            st.course.push(rec);
            st.inflight++; st.peak = Math.max(st.peak, st.inflight);
            /* نسخة ثانية سبقتنا على هالصف: حجزه ما يطابق (notified_at تغيّر) */
            if (kind === 'claim' && st.rejectOnce.has(rec.id)) {
              st.rejectOnce.delete(rec.id);
              return setTimeout(() => { st.inflight--; rec.end = Date.now(); if (res.destroyed) return;
                res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('[]') }, DB_MS);
            }
            const hit = filt(list, qs);
            return setTimeout(() => {
              hit.forEach(x => Object.assign(x, b || {}));
              st.inflight--; rec.end = Date.now();
              if (res.destroyed) return;
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify(rep ? hit.map(x => Object.assign({}, x)) : []));
            }, DB_MS);
          }
          const hit = filt(list, qs);
          hit.forEach(x => Object.assign(x, b || {}));
          return json(200, rep ? hit.map(x => Object.assign({}, x)) : [], DB_MS);
        }
        if (req.method === 'DELETE') { const hit = filt(list, qs); st.DB[t] = list.filter(x => !hit.includes(x)); return json(200, [], DB_MS) }
        let r = filt(list, qs);
        const off = /(?:^|&)offset=(\d+)/.exec(qs), lim = /(?:^|&)limit=(\d+)/.exec(qs);
        if (off) r = r.slice(Number(off[1]));
        return json(200, r.slice(0, lim ? Number(lim[1]) : 1000), DB_MS);
      }
      json(200, { status: 1 });
    });
  });
  return new Promise(r => st.server.listen(0, '127.0.0.1', () => { st.port = st.server.address().port; r(st) }));
}

/* ═══ البيانات — بصيغة الجامعة حرفاً بحرف ═══ */
const row = (crn, st, sec) => [crn, 'MEEN 3311', 'Thermodynamics', sec, 'UT', '0930 - 1045',
  'Smith, John', 'M-CORE - G034', st];
const frow = (crn, st, sec) => [crn, 'MEEN 3311', 'Thermodynamics', sec, 'UT', '0930 - 1045',
  'Lee, Sara', 'F-CORE - 101', st];
const AT = Date.parse('2026-11-15T07:00:00Z');      /* ١٠ الصبح بالرياض — برّا النوافذ */
const old = new Date(AT - 864e5).toISOString();
const N = 40;
const DB = { monitored_courses: [], profiles: [], app_events: [], user_schedule: [], pending_changes: [], notif_approvals: [],
  app_state: [{ key: 'runtime', value: { toggles: { monitorPaused: true } } }] };
const user = n => DB.profiles.push({ id: 'u' + n, telegram_chat_id: String(1000 + n), is_pro: true,
  subscription_expires_at: null, pushover_key: null, pushover_until: null });
let MID = 1;
/* ٤٠ طالب يراقب MEEN 3311 كاملة (حالتها: كل الشعب مقفلة) · وطالب يراقب الشعبة 101 بعينها */
const BASE = { 30111: 'CLOSE', 30112: 'CLOSE', 30211: 'CLOSE' };
for (let n = 1; n <= N; n++) {
  user(n);
  const id = MID++;
  COURSE_IDS.add(id);
  DB.monitored_courses.push({ id, user_id: 'u' + n, scope: 'course', course_code: 'MEEN 3311', crn: null, term: '202710',
    last_status: null, followup_done: true, followup_at: null, expires_at: null, sections_state: Object.assign({}, BASE),
    notified_at: null, created_at: old });
}
user(99);
DB.monitored_courses.push({ id: MID++, user_id: 'u99', scope: 'section', course_code: 'MEEN 3311', section: '101',
  crn: '30111', term: '202710', last_status: 'CLOSE', followup_done: true, followup_at: null, expires_at: null,
  sections_state: null, notified_at: null, created_at: old });
const PMU = { M1: [row('30111', 'CLOSE', '101'), row('30112', 'CLOSE', '102')], F1: [frow('30211', 'CLOSE', '201')] };

(async () => {
  const st = await makeOutside(DB, PMU);
  const port = 24100 + (process.pid % 90);
  const c = fork(__filename, [SRV, '--child', '--at=' + new Date(AT).toISOString(), String(st.port), String(port)], { silent: true });
  let err = '';
  c.stderr.on('data', d => { err += d });
  const get = p => new Promise(resolve => {
    const r = http.request({ host: '127.0.0.1', port, path: p, method: 'GET', headers: { 'X-Admin-Token': ADMIN } }, res => {
      let b = ''; res.setEncoding('utf8'); res.on('data', x => b += x);
      res.on('end', () => { let j = null; try { j = JSON.parse(b) } catch (e) {} resolve(j) });
    });
    r.on('error', () => resolve(null)); r.end();
  });
  const health = () => get('/api/admin/health').then(j => j || {});
  for (let i = 0; i < 150; i++) { if ((await health()).booted) break; await wait(100) }
  /* دورة: نطلبها ونستنى لين تخلص فعلاً (lastCycle.gen في الصحة) ثم لين «الخارج» يهدأ */
  const cycle = async () => {
    const r = await get('/api/run-check');
    const t0 = Date.now();
    while (Date.now() - t0 < 120000 && (((await health()).lastCycle || {}).gen || 0) < ((r && r.gen) || 0)) await wait(100);
    await wait(600);
    return r;
  };
  const opens = chat => st.TG.filter(m => m.chat === chat && /فتحت/.test(m.text));
  const span = recs => recs.length ? (Math.max(...recs.map(x => x.end)) - Math.min(...recs.map(x => x.start))) / 1000 : 0;
  const serial = (N * DB_MS) / 1000;     /* ورا بعض: ٤٠ رحلة × ١٥٠ م.ث = ٦ ثواني على الأقل */

  /* ١) الشعبة تفتح: ٤٠ حجز «كل الشعب» + الشعبة بعينها */
  PMU.M1[0][8] = 'OPEN';
  const r1 = await cycle();
  ok(r1 && r1.ran, 'الدورة اشتغلت — ' + JSON.stringify(r1));
  const claims = st.course.filter(x => x.kind === 'claim');
  eq(claims.length, N, 'حجز لكل صف «كل الشعب»');
  ok(st.peak > 1, `**الحجوزات متوازية**: أكثر حجز بنفس اللحظة ${st.peak} (ورا بعض = واحد)`);
  ok(span(claims) < serial / 2,
    `**الحجوزات خلصت في ${span(claims).toFixed(1)} ثانية** (ورا بعض ${serial} على الأقل)`);
  const sec = opens('1099')[0];
  const firstClaim = claims.length ? Math.min(...claims.map(x => x.start)) : 0;
  ok(sec && (sec.at - firstClaim) / 1000 < serial / 2,
    `**«فتحت» الشعبة بعينها ما تنتظر الأربعين**: وصلت بعد ${sec ? ((sec.at - firstClaim) / 1000).toFixed(1) : '—'} ثانية من أول حجز`);
  /* ٢) كلهم مرة وحدة، وكل صف انحجز وحالته OPEN */
  const per = n => opens(String(1000 + n)).length;
  eq([...Array(N)].map((_, i) => per(i + 1)).filter(x => x !== 1).length, 0, '**كل الأربعين وصلهم «فتحت» مرة وحدة**');
  eq(opens('1099').length, 1, 'وصاحب الشعبة بعينها مرة وحدة');
  const crs = DB.monitored_courses.filter(m => m.scope === 'course');
  eq(crs.filter(m => !(m.notified_at && m.sections_state && m.sections_state['30111'] === 'OPEN')).length, 0,
    'وكل صف «كل الشعب» انحجز (notified_at) وحالته انكتبت OPEN');

  /* ٣) تقفل: ولا إشعار، وحالة الأربعين انكتبت CLOSE — متوازية */
  const tg0 = st.TG.length, c0 = st.course.length;
  st.peak = 0;
  PMU.M1[0][8] = 'CLOSE';
  await cycle();
  const states = st.course.slice(c0).filter(x => x.kind === 'state');
  eq(st.TG.slice(tg0).filter(m => m.chat !== '5555').length, 0, 'القفل ما يطلّع إشعار');
  eq(states.length, N, 'كتابة حالة لكل صف «كل الشعب»');
  ok(st.peak > 1 && span(states) < serial / 2,
    `**كتابة الحالات متوازية**: ${span(states).toFixed(1)} ثانية · أكثر طلب بنفس اللحظة ${st.peak} (ورا بعض ${serial} على الأقل)`);
  eq(crs.filter(m => m.sections_state['30111'] !== 'CLOSE').length, 0, 'وحالة كل الصفوف انكتبت CLOSE');

  /* ٤) حجز واحد ترده القاعدة فاضي (نسخة ثانية سبقتنا) ⇒ صاحبه ما يوصله شي، والباقين يوصلهم */
  const tg1 = st.TG.length;
  st.rejectOnce.add(crs[4].id);
  PMU.M1[0][8] = 'OPEN';
  await cycle();
  const got = n => st.TG.slice(tg1).filter(m => m.chat === String(1000 + n) && /فتحت/.test(m.text)).length;
  eq(got(5), 0, '**الصف اللي سبقتنا عليه نسخة ثانية ما ينرسل له**');
  eq([...Array(N)].map((_, i) => i + 1).filter(n => n !== 5 && got(n) !== 1).length, 0, 'والباقين وصلهم مرة وحدة');

  c.kill();
  st.server.close();
  if (/Error|انهار/.test(err)) out.push('  ✗ السيرفر كتب خطأ: ' + err.slice(0, 300));
  if (out.length) console.log(out.join('\n'));
  console.log(`صفوف «كل الشعب» ما تأخّر «فتحت»: ${pass} نجحت · ${fail} فشلت`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('  ✗ انهار: ' + (e && e.stack || e)); process.exit(1) });
