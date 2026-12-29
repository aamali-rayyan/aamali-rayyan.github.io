/* أعمالي — النواة: أدوات، تواريخ، مخزن بيانات متزامن */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const nowISO = () => new Date().toISOString();
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const LS = {
  get(k, d) { try { const v = localStorage.getItem('aamali:' + k); return v == null ? d : JSON.parse(v) } catch { return d } },
  set(k, v) { try { localStorage.setItem('aamali:' + k, JSON.stringify(v)); return true } catch { return false } }
};

/* ---------- التواريخ (محلية دائمًا) ---------- */
const p2 = n => String(n).padStart(2, '0');
const ds = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const pd = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d, 12) };
const today = () => ds(new Date());
const nowHM = () => { const d = new Date(); return p2(d.getHours()) + ':' + p2(d.getMinutes()) };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d) };
const diffD = (a, b) => Math.round((pd(a) - pd(b)) / 864e5);
const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && ds(pd(s)) === s;
const isTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s || '');
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m };
const hm = n => { n = clamp(Math.round(n), 0, 1439); return p2(Math.floor(n / 60)) + ':' + p2(n % 60) };
const G = 'ar-SA-u-ca-gregory-nu-latn', H = 'ar-SA-u-ca-islamic-umalqura-nu-latn';
const F = {}; const fmt = (loc, o) => F[loc + JSON.stringify(o)] ??= new Intl.DateTimeFormat(loc, o);
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const dow = s => pd(s).getDay();
const fD = s => { if (!isDate(s)) return ''; const d = pd(s); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}` + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') };
const fDY = s => { const d = pd(s); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}م` };
const hij = s => fmt(H, { day: 'numeric', month: 'long', year: 'numeric' }).format(pd(s)).replace(/\s*هـ?$/, '') + 'هـ';
const hijDay = s => fmt(H, { day: 'numeric' }).format(pd(s)).replace(/\D/g, '');
const hijMonth = s => fmt(H, { month: 'long', year: 'numeric' }).format(pd(s)).replace(/\s*هـ?$/, '') + 'هـ';
const fT = t => { if (!isTime(t)) return ''; let [h, m] = t.split(':').map(Number); const a = h < 12 ? 'ص' : 'م'; h = h % 12 || 12; return h + ':' + p2(m) + ' ' + a };
const rel = s => { if (!isDate(s)) return ''; const n = diffD(s, today()); if (n === 0) return 'اليوم'; if (n === 1) return 'غدًا'; if (n === -1) return 'أمس'; if (n === 2) return 'بعد غد'; if (n < 0 && n > -31) return `متأخرة ${cnt(-n, 'يومًا', 'يومين', 'أيام', 'يوم')}`; return fD(s) };
const cnt = (n, many, two, few, one) => n === 1 ? (one || many) + (one ? ' واحد' : '') : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const nTasks = n => n === 1 ? 'مهمة واحدة' : n === 2 ? 'مهمتان' : n >= 3 && n <= 10 ? `${n} مهام` : `${n} مهمة`;
const nRecs = n => n === 1 ? 'توصية واحدة' : n === 2 ? 'توصيتان' : n >= 3 && n <= 10 ? `${n} توصيات` : `${n} توصية`;
const fMin = n => { n = Math.round(n || 0); const h = Math.floor(n / 60), m = n % 60; return !n ? '0' : (h ? h + ' س' : '') + (h && m ? ' و' : '') + (m ? m + ' د' : '') };
const stamp = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${d.getDate()} ${MONTHS[d.getMonth()]}، ${fT(p2(d.getHours()) + ':' + p2(d.getMinutes()))}` };
const isoDay = iso => iso ? ds(new Date(iso)) : '';

/* ---------- نص عربي ---------- */
const NMAP = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه' };
const isMark = c => /[\u064B-\u065F\u0670\u0640]/.test(c);
/* تطبيع مع خريطة مواضع حتى يمكن اقتطاع العبارة من النص الأصلي */
function normMap(s) {
  let out = '', map = []; s = String(s ?? '');
  for (let i = 0; i < s.length; i++) {
    let c = s[i]; if (isMark(c)) continue;
    const k = c.charCodeAt(0);
    if (k >= 0x660 && k <= 0x669) c = String(k - 0x660); else c = NMAP[c] || c.toLowerCase();
    if (c.length !== 1) c = c[0];
    out += c; map.push(i);
  }
  map.push(s.length); return { t: out, map };
}
const norm = s => normMap(s).t.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function similar(a, b) {
  a = norm(a); b = norm(b); if (!a || !b) return false; if (a === b) return true;
  const A = new Set(a.split(' ')), B = new Set(b.split(' ')); let n = 0; A.forEach(w => B.has(w) && n++);
  return Math.min(A.size, B.size) >= 3 && n / (A.size + B.size - n) >= .8;
}

/* ---------- المخزن ---------- */
const COLS = ['tasks', 'meetings', 'recs', 'events', 'projects', 'notes', 'inbox', 'settings'];
const CNAME = { tasks: 'مهمة', meetings: 'اجتماع', recs: 'توصية', events: 'موعد', projects: 'مشروع', notes: 'ملاحظة', inbox: 'وارد', settings: 'إعدادات' };
const DB = {}; COLS.forEach(c => DB[c] = new Map());
const DEF = { id: 'main', name: 'ريان بن سفران الجبيري', ws: '08:00', we: '16:00', off: [5, 6], autoRec: true, meetMin: 30, dueDays: 1, leads: [7, 3], am: '07:30', pm: '16:00', wk: 4, n: { today: true, meeting: true, due: true, overdue: true, follow: true, recs: true, daily: true, weekly: true } };
const S = () => { const s = DB.settings.get('main'); return s ? { ...DEF, ...s, n: { ...DEF.n, ...(s.n || {}) } } : DEF };
const get = (c, id) => { const o = DB[c]?.get(id); return o && !o.deletedAt ? o : null };
const all = c => [...DB[c].values()].filter(o => !o.deletedAt);

const Sync = { db: null, dirty: new Map(), fly: new Set(), fresh: new Set(), state: 'loading', err: '', wait: 0 };
const TRACK = {
  title: 'العنوان', status: 'الحالة', due: 'موعد الاستحقاق', priority: 'الأولوية', owner: 'المسؤول', date: 'التاريخ', start: 'الوقت', sd: 'يوم التنفيذ', st: 'وقت التنفيذ',
  progress: 'نسبة الإنجاز', projectId: 'المشروع', follow: 'موعد المتابعة', desc: 'الوصف', body: 'النص', notes: 'الملاحظات', minutes: 'المحضر', agenda: 'جدول الأعمال', topics: 'محاور النقاش', place: 'المكان', people: 'المشاركون', goal: 'الهدف', end: 'النهاية', text: 'النص'
};
const LONG = ['desc', 'body', 'notes', 'minutes', 'agenda', 'topics', 'goal', 'text', 'people', 'title', 'place'];
function valName(f, v) {
  if (v == null || v === '') return 'بلا';
  if (f === 'status') return ST[v]?.n || v; if (f === 'priority') return PR[v]?.n || v;
  if (f === 'due' || f === 'date' || f === 'sd' || f === 'follow' || f === 'end' && isDate(v)) return fD(v);
  if (f === 'start' || f === 'st' || f === 'end') return isTime(v) ? fT(v) : fD(v); if (f === 'progress') return v + '%';
  if (f === 'projectId') return get('projects', v)?.title || 'مشروع'; return String(v);
}
function diffNotes(o, n) {
  const r = []; for (const f in TRACK) if (JSON.stringify(o[f] ?? '') !== JSON.stringify(n[f] ?? '')) r.push(LONG.includes(f) ? `تعديل ${TRACK[f]}` : `${TRACK[f]}: ${valName(f, o[f])} ← ${valName(f, n[f])}`);
  return r;
}
function addHist(h, texts) {
  h = [...(h || [])]; const at = nowISO();
  for (const t of texts) { const l = h[h.length - 1]; if (l && l.t === t && new Date(at) - new Date(l.at) < 6e5) h[h.length - 1] = { at, t }; else h.push({ at, t }) }
  return h.slice(-80);
}
function create(col, o, msg) {
  const at = nowISO(), it = { id: uid(), createdAt: at, updatedAt: at, ...o };
  it.hist = addHist(o.hist, [msg || `إنشاء ${CNAME[col]}`]); DB[col].set(it.id, it); touch(col, it.id); return it;
}
/* يعيد النسخة السابقة لاستخدامها في التراجع */
function patch(col, id, p, msg) {
  const o = DB[col].get(id); if (!o) return null;
  const n = { ...o, ...p }; if (JSON.stringify(n) === JSON.stringify(o)) return o;
  n.updatedAt = nowISO(); const notes = msg ? [msg] : col === 'settings' ? [] : diffNotes(o, n); if (notes.length) n.hist = addHist(o.hist, notes);
  DB[col].set(id, n); touch(col, id); return o;
}
function putBack(col, o) { if (!o) return; DB[col].set(o.id, { ...o, updatedAt: nowISO() }); touch(col, o.id) }
function setS(p) { if (!DB.settings.get('main')) { DB.settings.set('main', { id: 'main', updatedAt: nowISO() }) } patch('settings', 'main', p) }
const del = (col, id) => patch(col, id, { deletedAt: nowISO() }, `حذف ${CNAME[col]} (إلى المحذوفات)`);
const restore = (col, id) => patch(col, id, { deletedAt: null }, `استعادة ${CNAME[col]}`);
async function purge(col, id) {
  const o = DB[col].get(id); DB[col].delete(id); Sync.dirty.set(col + '/' + id, 'del'); saveLocal(); flush(); changed();
  if (o?.files?.length && Cap.assets) for (const f of o.files) Cap.assets.delete(f.id).catch(() => { });
}

let saveT; const saveLocal = () => { clearTimeout(saveT); saveT = setTimeout(saveLocalNow, 150) };
function saveLocalNow() {
  clearTimeout(saveT); const c = {}; COLS.forEach(k => c[k] = [...DB[k].values()]);
  Sync.localOK = LS.set('cache', c); LS.set('dirty', [...Sync.dirty]);
}
function loadLocal() {
  const c = LS.get('cache', null); if (c) COLS.forEach(k => (c[k] || []).forEach(o => o?.id && DB[k].set(o.id, o)));
  Sync.dirty = new Map(LS.get('dirty', []));
}
function touch(col, id) { Sync.dirty.set(col + '/' + id, uid()); saveLocal(); clearTimeout(touch.t); touch.t = setTimeout(flush, 250); changed() }
let onChange = () => { }; const changed = () => onChange();

async function flush() {
  if (!Sync.db) return setSync();
  const jobs = []; for (const [k, ver] of [...Sync.dirty]) if (!Sync.fly.has(k) && jobs.length < 6) jobs.push(send(k, ver));
  setSync(); if (!jobs.length) return;
  const ok = (await Promise.all(jobs)).every(Boolean); saveLocal();
  if (ok) { Sync.wait = 0; Sync.err = ''; if (Sync.dirty.size) flush() }
  else { Sync.wait = Math.min(60, (Sync.wait || 2) * 2); clearTimeout(flush.t); flush.t = setTimeout(flush, Sync.wait * 1000) }
  setSync();
}
async function send(k, ver) {
  Sync.fly.add(k); const [c, id] = k.split('/');
  try {
    const o = DB[c].get(id);
    if (ver === 'del' || !o) await Sync.db.doc(k).delete(); else await Sync.db.doc(k).set(JSON.parse(JSON.stringify(o)));
    if (Sync.dirty.get(k) === ver) Sync.dirty.delete(k); return true;
  } catch (e) { Sync.err = e?.code || 'unavailable'; return false } finally { Sync.fly.delete(k) }
}
function merge(col, snap) {
  const seen = new Set(), cached = snap.metadata?.fromCache;
  for (const d of snap.docs) {
    const r = d.data(); if (!r) continue; seen.add(d.id); const k = col + '/' + d.id, l = DB[col].get(d.id);
    if (Sync.dirty.has(k)) { if (Sync.dirty.get(k) === 'del' || !l || (l.updatedAt || '') >= (r.updatedAt || '')) continue; Sync.dirty.delete(k) }
    else if (l && (l.updatedAt || '') > (r.updatedAt || '')) continue;
    DB[col].set(d.id, JSON.parse(JSON.stringify({ ...r, id: d.id })));
  }
  if (!cached) { Sync.fresh.add(col); for (const id of [...DB[col].keys()]) if (!seen.has(id) && !Sync.dirty.has(col + '/' + id)) DB[col].delete(id) }
  saveLocal(); setSync(); changed();
}
function setSync() {
  const n = Sync.dirty.size, off = navigator.onLine === false;
  Sync.state = Sync.err === 'quota_exceeded' ? 'full' : off || (Sync.err && n) ? 'offline' : !Sync.db ? (Sync.none ? 'local' : 'loading') : n ? 'saving' : Sync.fresh.size < COLS.length ? 'loading' : 'ok';
  if (typeof drawSync === 'function') drawSync();
}

/* قدرات الصفحة */
const Cap = { sample: null, downloads: null, assets: null, dictation: null, tools: false };
async function startCaps() {
  const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  use('db').then(db => {
    if (!db) { Sync.none = true; return setSync() }
    Sync.db = db;
    COLS.forEach(c => db.collection(c).onSnapshot(s => { merge(c, s); if (Sync.fresh.size === COLS.length && !Sync.booted) { Sync.booted = true; flush(); autoBackup() } }, e => { Sync.err = e?.code || 'unavailable'; Sync.none = true; setSync() }));
    setTimeout(() => { if (Sync.fresh.size < COLS.length) { Sync.err ||= 'slow'; setSync() } }, 10000);
  });
  use('sample').then(async s => { Cap.sample = s; if (s) try { Cap.tools = !!(await s.limits()).tools } catch { } changed() });
  use('downloads').then(d => { Cap.downloads = d; changed() });
  use('assets').then(a => { Cap.assets = a; changed() });
  use('dictation').then(d => { Cap.dictation = d; changed() });
}
addEventListener('online', () => { Sync.err = ''; flush() }); addEventListener('offline', () => setSync());
addEventListener('storage', e => { if (e.key === 'aamali:cache' && !Sync.db) { loadLocal(); changed() } });

/* ---------- النسخ الاحتياطي ---------- */
const exportData = () => { const o = { app: 'aamali', v: 1, at: nowISO(), data: {} }; COLS.forEach(c => o.data[c] = [...DB[c].values()]); return o };
async function autoBackup() {
  try { const id = today(), s = await Sync.db.doc('backups/' + id).get(); if (!s.exists && COLS.some(c => c !== 'settings' && DB[c].size)) await makeBackup(id) } catch { }
}
async function makeBackup(id) {
  const str = JSON.stringify(exportData()), size = 60000, parts = Math.ceil(str.length / size);
  for (let i = 0; i < parts; i++) await Sync.db.doc(`backupparts/${id}-${i}`).set({ s: str.slice(i * size, (i + 1) * size) });
  await Sync.db.doc('backups/' + id).set({ at: nowISO(), parts, count: COLS.reduce((a, c) => a + (c === 'settings' ? 0 : DB[c].size), 0) });
  const list = [...(await Sync.db.collection('backups').get()).docs].sort((a, b) => b.data().at < a.data().at ? -1 : 1);
  for (const d of list.slice(10)) { for (let i = 0; i < d.data().parts; i++) await Sync.db.doc(`backupparts/${d.id}-${i}`).delete(); await Sync.db.doc('backups/' + d.id).delete() }
}
async function readBackup(id) {
  const m = await Sync.db.doc('backups/' + id).get(); if (!m.exists) throw Error('none'); let s = '';
  for (let i = 0; i < m.data().parts; i++) { const p = await Sync.db.doc(`backupparts/${id}-${i}`).get(); if (!p.exists) throw Error('part'); s += p.data().s }
  return JSON.parse(s);
}
/* mode: 'over' يستبدل المتطابق، 'new' يأخذ الأحدث فقط. لا يحذف شيئًا موجودًا */
function importData(o, mode) {
  if (o?.app !== 'aamali' || !o.data) throw Error('ملف غير صالح'); let n = 0;
  for (const c of COLS) for (const it of o.data[c] || []) {
    if (!it || typeof it !== 'object' || !/^[\w-]{1,80}$/.test(it.id || '')) continue; const l = DB[c].get(it.id);
    if (l && (mode === 'new' ? (l.updatedAt || '') >= (it.updatedAt || '') : JSON.stringify(l) === JSON.stringify(it))) continue;
    DB[c].set(it.id, { ...it, updatedAt: mode === 'new' ? it.updatedAt || nowISO() : nowISO() }); touch(c, it.id); n++;
  }
  return n;
}
