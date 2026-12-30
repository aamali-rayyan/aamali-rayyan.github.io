/* أعمالي — غلاف النسخة المستقلة: تخزين محلي كامل، حساب، مزامنة، مرفقات، تثبيت، إشعارات */
const IDB = (() => {
  let p; const open = () => p ??= new Promise((ok, no) => { const r = indexedDB.open('aamali', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('files') }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) });
  const run = async (st, mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(st, mode), r = f(t.objectStore(st)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error) }) };
  return { get: (s, k) => run(s, 'readonly', o => o.get(k)), set: (s, k, v) => run(s, 'readwrite', o => o.put(v, k)), del: (s, k) => run(s, 'readwrite', o => o.delete(k)), clear: s => run(s, 'readwrite', o => o.clear()) };
})();
const MEM = {}, BIG = ['cache', 'dirty'], lsGet = LS.get, lsSet = LS.set; let idbOK = true;
LS.get = (k, d) => BIG.includes(k) && idbOK ? MEM[k] ?? d : lsGet(k, d);
LS.set = (k, v) => { if (!BIG.includes(k) || !idbOK) return lsSet(k, v); MEM[k] = v; IDB.set('kv', k, v).catch(() => { Sync.localOK = false }); return true };

const cfg = window.CONFIG, fb = cfg && window.FB ? window.FB(cfg) : null; let user = null, dbReady, inst = null; const base = () => `users/${user.uid}/`;
const wrap = d => ({ j: JSON.stringify(d), u: d.updatedAt || d.at || '' }), un = d => { try { return d ? JSON.parse(d.j) : undefined } catch { return undefined } };
const snap = (id, d, c = false) => ({ id, exists: !!d, data: () => d, metadata: { fromCache: c, hasPendingWrites: false } }), er = e => { throw { code: e?.code === 'resource-exhausted' ? 'quota_exceeded' : 'unavailable', message: String(e?.message || e) } };
const dbA = {
  doc: p => ({ id: p.split('/').pop(), path: p, get: async () => snap(p.split('/').pop(), un(await fb.get(base() + p).catch(er))), set: d => fb.set(base() + p, wrap(d)).catch(er), delete: () => fb.del(base() + p).catch(er) }),
  collection: c => ({ doc: i => dbA.doc(c + '/' + i), get: async () => ({ docs: (await fb.list(base() + c).catch(er)).map(([i, d]) => snap(i, un(d))) }), onSnapshot: (n, e) => fb.watch(base() + c, (l, cached) => n({ docs: l.map(([i, d]) => snap(i, un(d), cached)), metadata: { fromCache: cached } }), x => e?.({ code: 'unavailable', message: String(x?.message) })) })
};
/* المرفقات: تُحفظ على الجهاز فورًا ثم تُرفع مجزأة عند توفر الاتصال */
const PART = 700000, b64 = async b => { const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s) };
let upQ = [], upBusy = false; const saveQ = () => IDB.set('kv', 'upq', upQ);
async function pushFiles() {
  if (upBusy || !user || !upQ.length || navigator.onLine === false) return; upBusy = true;
  try { while (upQ.length) { const id = upQ[0], b = await IDB.get('files', id); if (b) { const s = await b64(b), n = Math.ceil(s.length / PART) || 1; for (let i = 0; i < n; i++) await fb.set(`${base()}fileparts/${id}-${i}`, { s: s.slice(i * PART, (i + 1) * PART) }); await fb.set(`${base()}files/${id}`, { n, type: b.type || '' }) } upQ.shift(); await saveQ() } } catch { } finally { upBusy = false }
}
const assetsA = {
  upload: async f => { if (f.size > 8 * 1048576) { toast(`${f.name}: الحد الأعلى للمرفق 8 م.ب`); throw { code: 'too_large' } } const id = 'f' + uid(); await IDB.set('files', id, new Blob([f], { type: f.type })); upQ.push(id); await saveQ(); pushFiles(); return { id, sizeBytes: f.size, contentType: f.type } },
  blob: async id => { let b = await IDB.get('files', id); if (b) return b; if (!user || navigator.onLine === false) throw 0; const m = await fb.get(base() + 'files/' + id); if (!m) throw 0; let s = ''; for (let i = 0; i < m.n; i++) s += (await fb.get(`${base()}fileparts/${id}-${i}`)).s; const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); b = new Blob([u], { type: m.type }); IDB.set('files', id, b).catch(() => { }); return b },
  delete: async id => { await IDB.del('files', id); upQ = upQ.filter(x => x !== id); await saveQ(); if (user) { const m = await fb.get(base() + 'files/' + id).catch(() => null); if (m) { for (let i = 0; i < m.n; i++) await fb.del(`${base()}fileparts/${id}-${i}`); await fb.del(base() + 'files/' + id) } } }
};
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), INSTALLED = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
/* على الآيفون تُحفظ الملفات من نافذة المشاركة، وتحتاج إلى لمسة مباشرة */
async function shareFile(filename, data, ty) { const f = new File([data], filename, { type: ty || 'application/octet-stream' }); if (!navigator.canShare?.({ files: [f] })) return false; try { await navigator.share({ files: [f] }); return true } catch (e) { if (e.name === 'AbortError') throw { code: 'declined' }; if (e.name === 'NotAllowedError') { toast('الملف جاهز', () => shareFile(filename, data, ty).catch(() => { }), 'احفظه الآن'); throw { code: 'declined' } } return false } }
const downloadsA = { save: async ({ filename, data }) => { const ty = { pdf: 'application/pdf', ics: 'text/calendar', json: 'application/json' }[filename.split('.').pop()] || data?.type || ''; if (IOS && await shareFile(filename, data, ty)) return { status: 'saved' }; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: ty })); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return { status: 'saved' } } };
/* الإملاء من المتصفح نفسه، ويعمل على الجوال */
function dictA() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR || (IOS && INSTALLED)) return null; let r = null, fp = () => { }, ff = () => { }, fs = () => { };
  return { onPartial: f => fp = f, onFinal: f => ff = f, onState: f => fs = f, stop: async () => r?.stop(), start: () => new Promise((ok, no) => { r = new SR(); r.lang = 'ar-SA'; r.interimResults = true; r.continuous = false; let st = false; r.onstart = () => { st = true; ok() }; r.onresult = e => { let t = '', fin = false; for (let i = e.resultIndex; i < e.results.length; i++) { t += e.results[i][0].transcript; fin = e.results[i].isFinal } (fin ? ff : fp)({ text: t }) }; r.onerror = e => { if (!st) no({ code: e.error === 'not-allowed' ? 'not_granted' : 'dismissed' }); else if (e.error === 'network') toast('الإملاء يحتاج إلى الإنترنت، واستخدم ميكروفون لوحة المفاتيح دونه.') }; r.onend = () => fs({ state: 'idle' }); try { r.start() } catch (e) { no({ code: 'dismissed' }) } }) };
}
window.claude = {
  use: async n => n === 'db' ? (fb ? new Promise(r => { dbReady = r; if (user) r(dbA) }) : null) : ({ downloads: downloadsA, assets: assetsA, dictation: dictA() })[n] ?? null,
  hot: { ready: async cb => { try { MEM.cache = await IDB.get('kv', 'cache'); MEM.dirty = await IDB.get('kv', 'dirty'); upQ = await IDB.get('kv', 'upq') || [] } catch { idbOK = false } cb({}); boot() }, snapshot() { } }
};
/* الدخول */
const AE = { 'auth/invalid-credential': 'البريد أو كلمة المرور غير صحيحة.', 'auth/wrong-password': 'البريد أو كلمة المرور غير صحيحة.', 'auth/user-not-found': 'لا حساب بهذا البريد.', 'auth/email-already-in-use': 'لهذا البريد حساب من قبل، اختر «دخول».', 'auth/weak-password': 'اختر كلمة مرور من 8 أحرف على الأقل.', 'auth/invalid-email': 'صيغة البريد غير صحيحة.', 'auth/network-request-failed': 'لا يوجد اتصال بالإنترنت.', 'auth/too-many-requests': 'محاولات كثيرة، انتظر قليلًا ثم أعد المحاولة.', 'auth/admin-restricted-operation': 'إنشاء الحسابات مغلق.' };
function login(isNew = false, msg = '') {
  $('#login')?.remove(); const d = document.createElement('div'); d.id = 'login'; const back = !!lsGet('uid', '');
  d.innerHTML = `<form class="dlg"><img src="icon-ring.png" alt="" width="72" height="72"><h1>أعمالي</h1><p class="mut">${isNew ? 'أنشئ حسابك مرة واحدة، ثم ادخل به من كل أجهزتك.' : 'ادخل إلى مكتبك الرقمي.'}</p>${fld('البريد الإلكتروني', '<input id="lg-e" type="email" dir="ltr" autocomplete="username" required>')}${fld('كلمة المرور', `<input id="lg-p" type="password" dir="ltr" autocomplete="${isNew ? 'new-password' : 'current-password'}" minlength="${isNew ? 8 : 1}" required>`)}<p id="lg-m" class="lgm" role="alert">${esc(msg)}</p><button class="b pri">${isNew ? 'إنشاء الحساب' : 'دخول'}</button><button type="button" class="lnk" data-t>${isNew ? 'لدي حساب، دخول' : 'إنشاء حساب جديد'}</button>${isNew ? '' : '<button type="button" class="lnk" data-r>نسيت كلمة المرور</button>'}${back ? '<button type="button" class="lnk" data-c>المتابعة دون مزامنة</button>' : ''}</form>`;
  const say = (t, ok) => { const m = $('#lg-m'); if (m) { m.textContent = t; m.classList.toggle('ok', !!ok) } }; $('[data-t]', d).onclick = () => login(!isNew); $('[data-c]', d)?.addEventListener('click', () => d.remove());
  $('[data-r]', d)?.addEventListener('click', async () => { const e = $('#lg-e').value.trim(); if (!e) return say('اكتب بريدك أولًا.'); try { await fb.reset(e); say('أُرسل رابط تعيين كلمة المرور إلى بريدك، وقد تجده في «غير المهم».', true) } catch (x) { say(AE[x.code] || 'تعذّر الإرسال الآن.') } });
  $('form', d).onsubmit = async ev => { ev.preventDefault(); ev.stopPropagation(); const b = $('.b.pri', d); b.disabled = true; say('لحظة…', true); try { await fb[isNew ? 'signUp' : 'signIn']($('#lg-e').value.trim(), $('#lg-p').value) } catch (x) { say(AE[x.code] || 'تعذّر الدخول الآن، حاول بعد قليل.'); b.disabled = false } }; document.body.append(d);
}
function wipe() { COLS.forEach(c => DB[c].clear()); Sync.dirty.clear(); Sync.fresh.clear(); MEM.cache = null; MEM.dirty = []; upQ = []; chat.length = 0; ['cache', 'dirty', 'chat', 'told', 'ui', 'uid'].forEach(k => { try { localStorage.removeItem('aamali:' + k) } catch { } }); return Promise.all([IDB.clear('kv'), IDB.clear('files')]).catch(() => { }) }
function boot() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(async r => { navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'updated') toast('وصل تحديث جديد', () => { flushFields(); saveLocalNow(); setTimeout(() => location.reload(), 300) }, 'حدّث الآن') }); bg(r) }).catch(() => { });
  navigator.storage?.persist?.().catch(() => { }); pushCheck(); if (!fb) return; if (!lsGet('uid', '')) login();
  fb.onUser(async u => {
    if (!u) { user = null; if (lsGet('uid', '') && navigator.onLine !== false) login(false, 'انتهت الجلسة. ادخل من جديد لاستئناف المزامنة، وبياناتك محفوظة هنا.'); return }
    const old = lsGet('uid', ''); if (old && old !== u.uid) { await wipe(); lsSet('uid', u.uid); location.reload(); return } lsSet('uid', u.uid); lsSet('mail', u.email || ''); user = u; $('#login')?.remove(); dbReady?.(dbA); pushFiles(); if (R.v === 'prefs') render();
  });
  addEventListener('online', () => { if (user) { fb.kick().catch(() => { }); setTimeout(pushFiles, 1500) } });
}
/* الإشعارات: يوقظ النظام التطبيق المثبّت دوريًا فيعرض مهام اليوم وما بقي عليه 3 أو 7 أيام */
async function bg(r) { try { if (Notification.permission === 'granted' && r.periodicSync) await r.periodicSync.register('daily', { minInterval: 6 * 36e5 }) } catch { } }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; render() }); addEventListener('appinstalled', () => { inst = null; toast('ثُبّت التطبيق على جوالك'); render() });
ACT.install = async () => { if (!inst) return; inst.prompt(); await inst.userChoice; inst = null; renderNow() };
ACT.logout = async () => { const n = Sync.dirty.size + upQ.length; if (!await ask('تسجيل الخروج', n ? 'لديك تعديلات لم تُرفع بعد، وستضيع إن خرجت الآن. اتصل بالإنترنت وانتظر ظهور «متزامن».' : 'ستُمسح نسخة هذا الجهاز، وتبقى بياناتك محفوظة في حسابك.', 'خروج', !!n)) return; await fb.signOut(); await wipe(); location.reload() };
/* التذكير الصباحي: مفاتيح النداء تُنشأ على الجهاز، ونص الخدمة يُنسخ جاهزًا */
const PUSHSCRIPT = __PUSH__; const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; let PUSH = null;
const u8 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0)), b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function pushCheck() { if (!canPush) return; try { const k = await IDB.get('kv', 'push'); if (!k) return; const r = await navigator.serviceWorker.ready, s = Notification.permission === 'granted' && await r.pushManager.getSubscription(); if (s && s.endpoint === k.ep) PUSH = k; else toast('توقف التذكير الصباحي على هذا الجهاز', () => go('prefs'), 'أعد تفعيله'); if (R.v === 'prefs') render() } catch { } }
ACT.pushSet = async () => {
  const pr = await Notification.requestPermission(); if (pr !== 'granted') return toast('لم يُسمح بالإشعارات. فعّلها من إعدادات الجوال، ثم الإشعارات، ثم أعمالي.');
  try {
    const r = await navigator.serviceWorker.ready; bg(r); let k = await IDB.get('kv', 'push').catch(() => null); if (k && k.v !== 2) k = null;
    if (!k) { const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); k = { v: 2, pub: b64u(await crypto.subtle.exportKey('raw', p.publicKey)), d: (await crypto.subtle.exportKey('jwk', p.privateKey)).d } }
    let s = await r.pushManager.getSubscription(); if (s && (!k.ep || s.endpoint !== k.ep)) { await s.unsubscribe(); s = null } s ||= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(k.pub) });
    k = { ...k, ep: s.endpoint }; await IDB.set('kv', 'push', k); PUSH = k; renderNow(); showPush();
  } catch (e) { toast('تعذّر تفعيل الإشعارات الآن. تأكد من الإنترنت ثم أعد المحاولة.') }
};
const showPush = () => openSheet({ title: 'التذكير الصباحي', html: () => `<p>سُمح بالإشعارات على هذا الجهاز. بقي أن تنسخ نص خدمة التذكير وتلصقه في صفحة Google Apps Script.</p><div class="row wrap">${btn('pushCopy', '', 'انسخ نص الخدمة', 'pri')}${btn('pushTest', '', 'جرّب الإشعار هنا', '', 'bell')}</div><p class="mut">النص خاص بجهازك، فلا ترسله لأحد.</p>` });
ACT.pushCopy = async () => { const t = PUSHSCRIPT.replace('__KEYS__', () => JSON.stringify({ ep: PUSH.ep, pub: PUSH.pub, d: PUSH.d })); try { await navigator.clipboard.writeText(t); toast('نُسخ النص') } catch { openSheet({ title: 'نص الخدمة', html: () => `<p class="mut">اضغط مطولًا، ثم تحديد الكل، ثم نسخ.</p><textarea rows="12" readonly dir="ltr">${esc(t)}</textarea>` }) } };
ACT.pushTest = async () => (await navigator.serviceWorker.ready).active?.postMessage('daily-test');
const VER = '1.6'; const askUpdate = async () => (await navigator.serviceWorker?.ready)?.active?.postMessage('refresh');
document.addEventListener('visibilitychange', () => { if (!document.hidden) askUpdate().catch(() => { }) });
ACT.update = async () => { if (navigator.onLine === false) return toast('التحديث يحتاج إلى الإنترنت'); toast('يبحث عن تحديث…'); flushFields(); saveLocalNow(); try { const r = await navigator.serviceWorker.ready; await r.update(); r.active?.postMessage('refresh') } catch { } setTimeout(() => location.reload(), 5000) };
window.APP = { prefs: () => { const np = 'Notification' in window ? Notification.permission : 'no'; return card('التطبيق والحساب', `<p>${user ? 'حسابك: ' + esc(user.email) : fb ? 'لست متصلًا بحسابك الآن، وما تضيفه محفوظ على هذا الجهاز.' : 'البيانات محفوظة على هذا الجهاز فقط.'}</p><div class="row wrap">${inst ? btn('install', '', 'ثبّت التطبيق', 'pri', 'down') : ''}${canPush && (!IOS || INSTALLED) ? btn('pushSet', '', PUSH ? 'إعداد التذكير الصباحي' : 'فعّل التذكير الصباحي', PUSH ? '' : 'pri', 'bell') : ''}${btn('update', '', 'تحديث التطبيق')}${user ? btn('logout', '', 'تسجيل الخروج') : fb ? btn('relog', '', 'دخول', 'pri') : ''}</div>${IOS && !INSTALLED ? '<p class="mut">لتثبيته على الآيفون: افتحه في Safari، ثم زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».</p>' : ''}${PUSH ? '<p class="mut">الإشعارات مسموحة على هذا الجهاز. يعتمد التذكير على آخر مرة فتحت فيها التطبيق هنا.</p>' : ''}<p class="mut">الإصدار ${VER}</p>`) } }; ACT.relog = () => login();
