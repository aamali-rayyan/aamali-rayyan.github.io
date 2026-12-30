/* أعمالي — مكونات الواجهة */
const IC = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', task: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  meet: '<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M8 9h8M8 13h5"/>', users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M18 15c3 .6 4 3 4 6"/>', folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  note: '<path d="M5 3h10l5 5v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M15 3v5h5M8 13h8M8 17h5"/>', inbox: '<path d="M3 13l3-9h12l3 9v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h5l1 3h6l1-3h5"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', ai: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', bell: '<path d="M6 10a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 21h4"/>', find: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>', clip: '<path d="M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.500 3.500 0 0 1 5 5l-8.500 8.500a2 2 0 0 1-3-3L14 7"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', prev: '<path d="M9 5l7 7-7 7"/>', next: '<path d="M15 5l-7 7 7 7"/>', down: '<path d="M12 4v12M6 11l6 6 6-6M4 21h16"/>', check: '<path d="M5 12l5 5L19 7"/>', warn: '<path d="M12 3l10 18H2zM12 10v5M12 18v.5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', undo: '<path d="M4 9h10a6 6 0 0 1 0 12h-3M4 9l5-5M4 9l5 5"/>', pin: '<path d="M8 3h8l-1 7 4 4H5l4-4zM12 14v7"/>', rep: '<path d="M4 11a8 8 0 0 1 14-4l2 2M20 13a8 8 0 0 1-14 4l-2-2M20 4v5h-5M4 20v-5h5"/>', send: '<path d="M21 3L3 11l7 3 3 7z"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const btn = (a, x, label, cls = '', icon) => `<button type="button" class="b ${cls}" data-a="${a}" data-x="${esc(x ?? '')}">${icon ? ic(icon) : ''}<span>${esc(label)}</span></button>`;
const ib = (a, x, icon, label, cls = '') => `<button type="button" class="ib ${cls}" data-a="${a}" data-x="${esc(x ?? '')}" aria-label="${esc(label)}" title="${esc(label)}">${ic(icon)}</button>`;
const opts = (o, v) => o.map(([k, n]) => `<option value="${esc(k)}"${String(k) === String(v ?? '') ? ' selected' : ''}>${esc(n)}</option>`).join('');
const stOpts = v => opts(Object.entries(ST).map(([k, s]) => [k, s.n]), v);
const prOpts = v => opts([[1, 'عالية'], [2, 'متوسطة'], [3, 'منخفضة']], v);
const pjOpts = v => opts([['', 'بلا مشروع'], ...all('projects').map(p => [p.id, p.title])], v);
const estOpts = v => { const l = [15, 30, 45, 60, 90, 120, 180, 240, 360, 480]; if (v && !l.includes(+v)) l.push(+v); return opts(l.sort((a, b) => a - b).map(n => [n, fMin(n)]), v || 30) };
const chip = (t, c = '') => t ? `<span class="chip ${c}">${esc(t)}</span>` : '';
const empty = (t, a = '') => `<div class="empty"><p>${esc(t)}</p>${a}</div>`;
const bar = (n, c = '') => `<div class="bar ${c}" role="img" aria-label="${n || 0}%"><i style="width:${clamp(n || 0, 0, 100)}%"></i></div>`;
/* حقل مربوط بالسجل: يُحفظ تلقائيًا */
const fld = (lab, html, cls = '') => `<label class="f ${cls}"><span>${esc(lab)}</span>${html}</label>`;
const inp = (f, v, type = 'text', extra = '') => `<input id="fi-${f}" data-f="${f}" type="${type}" value="${esc(v ?? '')}" ${extra}>`;
const area = (f, v, rows = 3, ph = '') => `<textarea id="fi-${f}" data-f="${f}" rows="${rows}" placeholder="${esc(ph)}">${esc(v ?? '')}</textarea>`;
const sel = (f, o, t = '') => `<select id="fi-${f}" data-f="${f}"${t ? ` data-t="${t}"` : ''}>${o}</select>`;
const mic = id => Cap.dictation ? `<button type="button" class="ib mic" data-a="mic" data-x="${id}" aria-label="إملاء صوتي" title="إملاء صوتي">${ic('mic')}</button>` : '';

/* ---------- رسائل ---------- */
function toast(t, undo, label = 'تراجع') {
  const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.innerHTML = `<span>${esc(t)}</span>`;
  if (undo) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { e.remove(); undo() }; e.append(b) }
  const w = $('#toasts'); w.append(e); while (w.children.length > 2) w.firstChild.remove(); setTimeout(() => e.remove(), undo ? 7000 : 3600);
}
function ask(title, text, ok = 'تأكيد', danger = false, no = 'إلغاء') {
  return new Promise(res => { const d = document.createElement('div'); d.className = 'ov top'; d.innerHTML = `<div class="dlg" role="alertdialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row end"><button class="b" data-n>${esc(no)}</button><button class="b ${danger ? 'danger' : 'pri'}" data-y>${esc(ok)}</button></div></div>`; const f = v => { d.remove(); res(v) }; d.onclick = e => { if (e.target === d || e.target.closest('[data-n]')) f(false); else if (e.target.closest('[data-y]')) f(true) }; d.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') f(false) }; document.body.append(d); $('[data-n]', d).focus() })
}
function askText(title, ph, ok = 'حفظ') {
  return new Promise(res => { const d = document.createElement('div'); d.className = 'ov top'; d.innerHTML = `<form class="dlg" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2><textarea id="ask-t" rows="3" placeholder="${esc(ph)}"></textarea><div class="row end"><button type="button" class="b" data-n>تخطي</button><button class="b pri">${esc(ok)}</button></div></form>`; const f = v => { d.remove(); res(v) }; $('form', d).onsubmit = e => { e.preventDefault(); f($('textarea', d).value.trim()) }; d.onclick = e => { if (e.target === d || e.target.closest('[data-n]')) f('') }; d.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') f('') }; document.body.append(d); $('textarea', d).focus() })
}

/* ---------- الورقة الجانبية ---------- */
let sheet = null; /* {html:()=>string, title, ref, back} */
function openSheet(s) { flushFields(); const isNew = !sheet; if (isNew) openSheet.from = document.activeElement; sheet = s; drawSheet(true); if (isNew && s.focus !== false) $('#sheet .sh')?.focus() }
function closeSheet() { flushFields(); if (!sheet) return; sheet = null; $('#sheet').innerHTML = ''; document.body.classList.remove('lock'); openSheet.from?.isConnected && openSheet.from.focus?.({ preventScroll: true }); render() }
function drawSheet(reset) {
  if (!sheet) return; const h = sheet.html(); if (h == null) return closeSheet(); const el = $('#sheet'), top = reset ? 0 : $('.shb', el)?.scrollTop || 0;
  keepFocus(el, () => { el.innerHTML = `<div class="ov" data-a="bg"><div class="sh ${sheet.cls || ''}" role="dialog" aria-modal="true" aria-label="${esc(sheet.title)}" tabindex="-1" ${sheet.ref ? `data-ref="${esc(sheet.ref)}"` : ''}><header class="shh"><h2>${esc(sheet.title)}</h2><span class="saved" id="saved"></span>${ib('close', '', 'x', 'إغلاق')}</header><div class="shb">${h}</div></div></div>` });
  document.body.classList.add('lock'); $('.shb', el).scrollTop = top; fit(el);
}
function keepFocus(root, fn) {
  const a = document.activeElement, id = a && root.contains(a) && a.id; let v, s, e; if (id && 'value' in a) { v = a.value; try { s = a.selectionStart; e = a.selectionEnd } catch { } }
  fn(); if (id) { const n = document.getElementById(id); if (n) { if (v != null && !n.dataset.f && n.type !== 'checkbox' && n.tagName !== 'SELECT' && !n.dataset.clear) n.value = v; n.focus({ preventScroll: true }); try { if (s != null) n.setSelectionRange(s, e) } catch { } } }
}
function fit(r = document) { $$('textarea', r).forEach(t => { t.style.height = 'auto'; if (t.scrollHeight) t.style.height = Math.min(t.scrollHeight + 2, 640) + 'px' }) }

/* ---------- الحفظ التلقائي للحقول ---------- */
const pend = new Map();
function fieldVal(el) { let v = el.type === 'checkbox' ? el.checked : el.value; const t = el.dataset.t; if (t === 'num') v = +v || 0; if (t === 'list') v = [...new Set(String(v).split(/[\n،,;؛]+/).map(s => s.trim()).filter(Boolean))]; return v }
function saveField(el) {
  const ref = el.closest('[data-ref]')?.dataset.ref; if (!ref) return; const [c, id] = ref.split('/'), f = el.dataset.f, v = fieldVal(el); pend.delete(el); const o = get(c, id); if (!o) return;
  if (f === 'title' && !el.dataset.opt && !String(v).trim()) return;
  if (JSON.stringify(o[f] ?? '') === JSON.stringify(v)) return showSaved();
  if (c === 'tasks' && f === 'status') return ACT.status(id, el);
  const p = { [f]: v };
  if (c === 'tasks') { if (f === 'owner') { p.owner = cleanOwner(v); if (p.owner && !o.assignedAt) p.assignedAt = today(); if (p.owner && !o.follow) p.follow = o.due && addD(o.due, -2) > today() ? addD(o.due, -2) : o.due || addD(today(), 7) } if (f === 'sd' && v && o.status === 'new') p.status = 'scheduled'; if (f === 'st' && v && !o.sd) p.sd = o.due && o.due >= today() ? o.due : today(); if (f === 'sd' && !v) p.st = '' }
  if (c === 'meetings' || c === 'events') { if (f === 'start' && isTime(v)) { const dur = isTime(o.start) && isTime(o.end) ? mins(o.end) - mins(o.start) : 60; p.end = hm(mins(v) + Math.max(15, dur)) } }
  patch(c, id, p); showSaved(); if (el.tagName === 'SELECT' || ['date', 'time', 'checkbox', 'datetime-local'].includes(el.type) || f === 'owner' || f === 'people') setTimeout(() => { if (sheet?.ref === ref) drawSheet(); else renderNow() }, 0);
}
function showSaved() { const e = $('#saved') || $('#savedp'); if (e) { e.textContent = 'حُفظ'; clearTimeout(showSaved.t); showSaved.t = setTimeout(() => e.textContent = '', 1600) } }
function flushFields() { for (const [el, t] of [...pend]) { clearTimeout(t); saveField(el) } }
document.addEventListener('input', e => { const el = e.target; if (el.tagName === 'TEXTAREA') { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 2, 640) + 'px' } if (el.dataset?.f && !['SELECT'].includes(el.tagName) && !['date', 'time', 'checkbox', 'datetime-local'].includes(el.type)) { clearTimeout(pend.get(el)); pend.set(el, setTimeout(() => saveField(el), 600)) } if (el.dataset?.i) INPUT[el.dataset.i]?.(el) });
document.addEventListener('change', e => { const el = e.target; if (el.dataset?.f) { clearTimeout(pend.get(el)); saveField(el) } if (el.dataset?.c) ACT[el.dataset.c]?.(el.dataset.x, el, e) });
addEventListener('pagehide', () => { flushFields(); saveLocalNow() }); document.addEventListener('visibilitychange', () => { if (document.hidden) { flushFields(); saveLocalNow(); flush() } });

/* ---------- نقر ولوحة مفاتيح ---------- */
const ACT = {}, INPUT = {}; let noClick = 0;
document.addEventListener('click', e => { if (Date.now() < noClick) { e.preventDefault(); e.stopPropagation(); return } const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; if (el.dataset.a === 'bg') { if (e.target === el) closeSheet(); return } if (el.tagName === 'A') e.preventDefault(); ACT[el.dataset.a]?.(el.dataset.x, el, e) }, true);
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.dataset.s) ACT[f.dataset.s]?.(f.dataset.x, f, e) });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#find')) return ACT.findClose(); if ($('#pop').innerHTML) return ACT.popClose(); if (sheet) closeSheet() }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ACT.find() }
  if (e.key === 'Enter' && !e.shiftKey && e.target.dataset?.enter) { e.preventDefault(); if (!e.isComposing) ACT[e.target.dataset.enter]?.(e.target.dataset.x, e.target, e) }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute?.('role') === 'button' && e.target.dataset.a) { e.preventDefault(); ACT[e.target.dataset.a]?.(e.target.dataset.x, e.target, e) }
  if (e.key === 'Tab' && sheet) { const L = $$('button,input,select,textarea,a[href],[tabindex="0"]', $('#sheet')).filter(x => !x.disabled && x.offsetParent); if (L.length) { const a = document.activeElement; if (e.shiftKey && (a === L[0] || !$('#sheet').contains(a))) { e.preventDefault(); L.at(-1).focus() } else if (!e.shiftKey && a === L.at(-1)) { e.preventDefault(); L[0].focus() } } }
});

/* ---------- السحب والإفلات (فأرة ولمس بضغطة مطولة) ---------- */
let drag = null, down = false;
document.addEventListener('pointerdown', e => {
  down = true; const el = e.target.closest('[data-drag]'); if (!el || e.button || e.target.closest('select,input,textarea,.nodrag')) return; const r = el.getBoundingClientRect();
  drag = { el, ref: el.dataset.drag, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, on: false, id: e.pointerId, touch: e.pointerType !== 'mouse' }; if (drag.touch) drag.t = setTimeout(() => drag && startDrag(), 320);
});
function startDrag() { drag.on = true; const g = drag.el.cloneNode(true); g.className += ' ghost'; g.style.width = Math.min(drag.w, 240) + 'px'; g.style.height = 'auto'; g.style.inset = 'auto'; g.removeAttribute('data-drag'); document.body.append(g); drag.g = g; drag.dx = Math.min(drag.dx, 220); drag.el.classList.add('dragging'); moveGhost(drag.x, drag.y); navigator.vibrate?.(12) }
function moveGhost(x, y) { drag.g.style.left = x - drag.dx + 'px'; drag.g.style.top = y - 14 + 'px' }
document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const far = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
  if (!drag.on) { if (drag.touch) { if (far > 10) endDrag() } else if (far > 6) startDrag(); if (!drag?.on) return }
  moveGhost(e.clientX, e.clientY); $$('.over').forEach(o => o.classList.remove('over')); const t = dropAt(e.clientX, e.clientY); t?.classList.add('over'); drag.to = t; drag.py = e.clientY;
  const sc = t?.closest('.hs'); if (sc) { const r = sc.getBoundingClientRect(); if (e.clientX < r.left + 36) sc.scrollLeft -= 12; else if (e.clientX > r.right - 36) sc.scrollLeft += 12 } const vs = t?.closest('.gridwrap'); if (vs) { const r = vs.getBoundingClientRect(); if (e.clientY < r.top + 40) vs.scrollTop -= 10; else if (e.clientY > r.bottom - 40) vs.scrollTop += 10 }
});
const dropAt = (x, y) => document.elementFromPoint(x, y)?.closest('[data-drop]');
document.addEventListener('pointerup', e => { down = false; if (drag?.on) { noClick = Date.now() + 350; const t = drag.to, ref = drag.ref; if (t) { let time = ''; if (t.dataset.hours) { const r = t.getBoundingClientRect(); time = hm(Math.round(((drag.py - 14 - r.top) / HOUR * 60) / 15) * 15) } endDrag(); dropOn(ref, t.dataset.drop, time) } } endDrag(); wake() });
document.addEventListener('pointercancel', () => { down = false; endDrag(); wake() });
document.addEventListener('touchmove', e => { if (drag?.on) e.preventDefault() }, { passive: false });
document.addEventListener('contextmenu', e => { if (drag?.touch) e.preventDefault() });
function endDrag() { if (!drag) return; clearTimeout(drag.t); drag.g?.remove(); drag.el.classList.remove('dragging'); $$('.over').forEach(o => o.classList.remove('over')); drag = null }
function dropOn(ref, to, time) {
  const [c, id] = ref.split('/'), [k, v] = to.split('|'), o = get(c, id); if (!o) return;
  if (k === 'st' && c === 'tasks') return ACT.status(id, { value: v }); if (k !== 'day' && k !== 'slot') return; let old;
  if (c === 'tasks') { const p = { sd: v, st: k === 'slot' ? time : o.st || '' }; if (o.status === 'new') p.status = 'scheduled'; old = patch(c, id, p) }
  else { const p = { date: v }; if (k === 'slot') { const d = isTime(o.start) && isTime(o.end) ? mins(o.end) - mins(o.start) : 60; p.start = time; p.end = hm(mins(time) + Math.max(15, d)) } old = patch(c, id, p) }
  const s = k === 'slot' ? mins(time) : null, hit = s != null && clashes(v, s, s + (c === 'tasks' ? o.est || 30 : isTime(o.end) && isTime(o.start) ? mins(o.end) - mins(o.start) : 60), id);
  toast((hit?.length ? `تعارض مع «${hit[0].o.title}»، ` : '') + `نُقل إلى ${fD(v)}${k === 'slot' ? ' ' + fT(time) : ''}`, () => putBack(c, old)); renderNow();
}

/* ---------- الإملاء ---------- */
let micOn = null;
ACT.mic = async (id, el) => {
  const d = Cap.dictation; if (!d) return; if (micOn) { await d.stop().catch(() => { }); return }
  const p = d.start(); const f = () => document.getElementById(id); micOn = { base: f()?.value || '' }; el.classList.add('live');
  if (!ACT.mic.wired) { ACT.mic.wired = true; const put = (t, fin) => { const x = document.getElementById(micOn?.id); if (!x || !micOn) return; x.value = (micOn.base ? micOn.base.trimEnd() + ' ' : '') + t; if (fin) micOn.base = x.value; x.dispatchEvent(new Event('input', { bubbles: true })) }; d.onPartial(({ text }) => put(text)); d.onFinal(({ text }) => put(text, true)); d.onState(({ state }) => { if (state === 'idle') { micOn = null; $$('.mic.live').forEach(b => b.classList.remove('live')) } }) }
  micOn.id = id; try { await p } catch (e) { micOn = null; el.classList.remove('live'); toast(e?.code === 'not_granted' ? 'لم يُسمح بالميكروفون، يمكنك استخدام ميكروفون لوحة المفاتيح.' : 'تعذّر بدء الإملاء، حاول مرة أخرى.') }
};

/* ---------- الملفات والتنزيل ---------- */
const fname = s => String(s || 'ملف').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
async function saveFile(filename, data) {
  if (!Cap.downloads) return toast('حفظ الملفات غير متاح في هذه الشاشة. افتح الموقع من المتصفح.');
  try { await Cap.downloads.save({ filename, data }); toast('حُفظ الملف') } catch (e) { if (e?.code === 'declined') return; toast(e?.code === 'host_unavailable' ? 'التطبيق لا يدعم حفظ الملفات هنا. افتح الموقع من المتصفح.' : e?.code === 'rate_limited' ? 'انتظر قليلًا ثم أعد المحاولة.' : 'تعذّر حفظ الملف.') }
}
const filesBox = o => `<div class="files">${(o.files || []).map(f => `<div class="file">${ic('clip')}<button type="button" class="lnk" data-a="fileOpen" data-x="${esc(f.id)}">${esc(f.name)}</button><small>${f.size > 1e6 ? (f.size / 1048576).toFixed(1) + ' م.ب' : Math.ceil((f.size || 0) / 1024) + ' ك.ب'}</small>${ib('fileDel', f.id, 'x', 'إزالة المرفق')}</div>`).join('')}${Cap.assets ? `<label class="b up">${ic('clip')}<span>إرفاق ملف أو صورة</span><input type="file" multiple data-c="fileAdd" accept="image/*,application/pdf,video/mp4,text/plain,.csv,.md,.json"></label>` : ''}</div>`;
ACT.fileAdd = async (x, el) => {
  const ref = el.closest('[data-ref]')?.dataset.ref; if (!ref) return; const [c, id] = ref.split('/'); const lab = el.closest('label'); lab.classList.add('busy');
  for (const f of [...el.files]) try { if (f.size > 32 * 1048576) { toast(`${f.name}: الحد الأعلى 32 م.ب`); continue } const r = await Cap.assets.upload(f); patch(c, id, { files: [...(get(c, id).files || []), { id: r.id, name: f.name, size: r.sizeBytes || f.size, type: r.contentType || f.type }] }, `إرفاق ${f.name}`) } catch (e) { toast(e?.code === 'unsupported_type' ? `${f.name}: نوع غير مدعوم. احفظه بصيغة PDF ثم أرفقه.` : `تعذّر رفع ${f.name}`) }
  if (sheet?.ref === ref) drawSheet(); else renderNow();
};
function findFile(fid) { for (const c of COLS) for (const o of all(c)) { const f = o.files?.find(f => f.id === fid); if (f) return { c, o, f } } return null }
ACT.fileOpen = async fid => {
  const x = findFile(fid); if (!x || !/^[\w.-]+$/.test(fid)) return; let u = '/_blob/' + fid; if (Cap.assets?.blob) { try { const b = await Cap.assets.blob(fid); if (!/^image\//.test(x.f.type || '')) return saveFile(x.f.name, b); u = URL.createObjectURL(b) } catch { return toast('المرفق غير محفوظ على هذا الجهاز، ويحتاج فتحه إلى الإنترنت.') } }
  if (/^image\//.test(x.f.type || '')) { const d = document.createElement('div'); d.className = 'ov top img'; const i = new Image(); i.src = u; i.alt = x.f.name; d.append(i); d.onclick = () => d.remove(); document.body.append(d); return }
  try { const r = await fetch(u); if (!r.ok) throw 0; await saveFile(x.f.name, await r.blob()) } catch { toast('تعذّر فتح الملف الآن.') }
};
ACT.fileDel = async (fid, el) => { const x = findFile(fid); if (!x) return; const old = patch(x.c, x.o.id, { files: x.o.files.filter(f => f.id !== fid) }, `إزالة المرفق ${x.f.name}`); const re = () => sheet ? drawSheet() : renderNow(); re(); toast('أُزيل المرفق', () => { putBack(x.c, old); re() }) };
