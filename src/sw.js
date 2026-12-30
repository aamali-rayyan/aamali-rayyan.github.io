/* أعمالي: يفتح الموقع من الجهاز فورًا، ثم يجلب النسخة الأحدث في الخلفية */
const V = 'aamali-app', FILES = ['./', 'manifest.json', 'icon-ring.png'];
const sum = async r => { const h = await crypto.subtle.digest('SHA-256', await r.arrayBuffer()); return String(new Uint8Array(h)) };
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function refresh() { try { const r = await fetch('./', { cache: 'no-cache' }); if (!r.ok) return; const t = await r.clone().text(); if (!t.includes('id="view"') || !t.trimEnd().endsWith('</html>')) return; const c = await caches.open(V), o = await c.match('./'); if (o && await sum(o) === await sum(r.clone())) return; await c.put('./', r); if (o) for (const x of await self.clients.matchAll({ type: 'window' })) x.postMessage('updated') } catch { } }
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (e.request.mode === 'navigate') { const hit = caches.open(V).then(c => c.match('./')); e.respondWith(hit.then(r => r || fetch(e.request))); e.waitUntil(hit.then(r => new Promise(k => setTimeout(k, r ? 3000 : 0))).then(refresh)); return }
  e.respondWith(caches.open(V).then(async c => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});
const kv = (mode, f) => new Promise((ok, no) => { const r = indexedDB.open('aamali', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('files') }; r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction('kv', mode), q = f(t.objectStore('kv')); t.oncomplete = () => { r.result.close(); ok(q.result) }; t.onerror = () => no(t.error) } });
const ds = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
async function daily(force) {
  const now = new Date(), T = ds(now), c = await kv('readonly', s => s.get('cache')); if (!force && (now.getHours() < 6 || now.getHours() > 21 || await kv('readonly', s => s.get('lastDaily')) === T)) return;
  const st = (c?.settings || []).find(x => x.id === 'main') || {}, leads = st.leads || [7, 3], n = c ? c.tasks.filter(t => !t.deletedAt && !['done', 'cancelled'].includes(t.status)) : [], at = k => { const d = new Date(now); d.setDate(d.getDate() + k); return ds(d) }, L = [];
  const td = [...n.filter(t => !t.owner && (t.due === T || t.sd === T)), ...n.flatMap(t => t.owner ? [] : (t.checklist || []).filter(c => !c.d && c.due === T).map(c => ({ title: `${c.t} (${t.title})` })))], ms = c ? [...c.meetings, ...c.events].filter(m => !m.deletedAt && m.date === T) : [], stp = n.flatMap(t => (t.checklist || []).filter(c => !c.d && c.due).map(c => ({ due: c.due, title: `${c.t} (${t.title})`, owner: t.owner }))), ls = stp.filter(x => !x.owner && x.due < T), lt = n.filter(t => !t.owner && t.due && t.due < T);
  if (st.n?.today !== false) { if (td.length) L.push('اليوم: ' + td.slice(0, 4).map(t => t.title).join('، ')); if (ms.length) L.push('مواعيد: ' + ms.slice(0, 3).map(t => t.title + (t.start ? ' ' + t.start : '')).join('، ')) }
  if (st.n?.due !== false) for (const k of [...leads].sort((a, b) => a - b)) { const x = [...n, ...stp].filter(t => t.due === at(k)); if (x.length) L.push(`بعد ${k} أيام: ` + x.slice(0, 4).map(t => t.title).join('، ')) } if (lt.length + ls.length && st.n?.overdue !== false) L.push(`متأخرة: ${lt.length + ls.length}`);
  if (L.length || force) await self.registration.showNotification('أعمالي', { body: L.join('\n') || 'لا مهام ولا مواعيد تحتاج إلى تذكير اليوم.', icon: 'icon-ring.png', lang: 'ar', dir: 'rtl', tag: 'daily' }); if (!force) await kv('readwrite', s => s.put(T, 'lastDaily'));
}
self.addEventListener('push', e => e.waitUntil(daily(true).catch(() => self.registration.showNotification('أعمالي', { body: 'افتح التطبيق لترى مهام اليوم.', icon: 'icon-ring.png', lang: 'ar', dir: 'rtl', tag: 'daily' }))));
self.addEventListener('periodicsync', e => { if (e.tag === 'daily') e.waitUntil(daily(false)) }); self.addEventListener('message', e => { if (e.data === 'refresh') e.waitUntil(refresh()); if (e.data === 'daily-test') e.waitUntil(daily(true)) });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./'))) });
