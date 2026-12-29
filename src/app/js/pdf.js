/* أعمالي — مولّد PDF: يُرسم النص العربي على صفحات A4 ثم يُجمع في ملف */
async function makePDF(title, sub, blocks, foot) {
  const W = 1240, Hh = 1754, M = 96, FF = '"IBM Plex Sans Arabic",Tahoma,Arial,sans-serif', pages = []; let c, y;
  try { await Promise.all([400, 600, 700].map(w => document.fonts.load(`${w} 26px "IBM Plex Sans Arabic"`, 'أعمالي'))) } catch { }
  const page = () => { const k = document.createElement('canvas'); k.width = W; k.height = Hh; c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, W, Hh); c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; pages.push(k); y = M };
  const font = (s, w = 400, col = '#16302d') => { c.font = `${w} ${s}px ${FF}`; c.fillStyle = col };
  const wrap = (t, w) => { const out = []; for (const para of String(t).split('\n')) { let l = ''; for (let word of para.split(/\s+/)) { while (c.measureText(word).width > w) { let i = word.length; while (i > 1 && c.measureText(word.slice(0, i)).width > w) i--; if (l) { out.push(l); l = '' } out.push(word.slice(0, i)); word = word.slice(i) } const n = l ? l + ' ' + word : word; if (c.measureText(n).width > w) { out.push(l); l = word } else l = n } out.push(l) } return out };
  const need = h => { if (y + h > Hh - 120) page() };
  const text = (t, s = 25, w = 400, col, x = W - M, width = W - 2 * M, lh = 1.65) => { font(s, w, col); for (const l of wrap(t, width)) { need(s * lh); font(s, w, col); c.fillText(l, x, y + s); y += s * lh } };
  page(); c.fillStyle = '#0f766e'; c.fillRect(0, 0, W, 210); font(24, 600, '#c9ece7'); c.fillText(sub, W - M, 78); font(42, 700, '#fff'); let tl = wrap(title, W - 2 * M).slice(0, 2); if (tl.length > 1) font(34, 700, '#fff'); tl.forEach((l, i) => c.fillText(l, W - M, 138 + i * 46)); y = 250;
  for (const b of blocks) {
    if (b.h) { need(110); y += 22; text(b.h, 30, 700, '#0f766e'); c.fillStyle = '#d5e6e3'; c.fillRect(M, y + 2, W - 2 * M, 2); y += 18 }
    if (b.t) text(b.t);
    if (b.li) b.li.forEach((l, i) => { font(25); need(44); const top = y; text(l, 25, 400, undefined, W - M - 44, W - 2 * M - 44); c = pages.at(-1).getContext('2d'); if (y > top) { font(25, 600, '#0f766e'); c.fillText((i + 1) + '.', W - M, top + 25) } y += 6 });
    if (b.kv) for (const [k, v] of b.kv) { if (!v) continue; need(44); const top = y; font(24, 600, '#0f766e'); c.fillText(k, W - M, y + 24); text(v, 24, 400, undefined, W - M - 210, W - 2 * M - 210); y = Math.max(y, top + 40) }
    if (b.table) { const { cols, rows, w } = b.table, tw = W - 2 * M, ws = w.map(x => x * tw), row = (cells, head) => { font(22, head ? 700 : 400); const ls = cells.map((x, i) => wrap(x ?? '', ws[i] - 22)), h = Math.max(...ls.map(l => l.length)) * 34 + 18; if (y + h > Hh - 120) { page(); if (!head) row(cols, true) } if (head) { c.fillStyle = '#e4f1ef'; c.fillRect(M, y, tw, h) } let x = W - M; ls.forEach((l, i) => { font(22, head ? 700 : 400, head ? '#0f5f58' : '#16302d'); l.forEach((s, j) => c.fillText(s, x - 11, y + 32 + j * 34)); x -= ws[i] }); y += h; c.fillStyle = '#d5e6e3'; c.fillRect(M, y, tw, 1.5) }; row(cols, true); rows.forEach(r => row(r)); y += 16 }
    if (b.bars) for (const [k, n, lab] of b.bars) { need(56); font(24); c.fillText(k.slice(0, 34), W - M, y + 26); c.fillStyle = '#e4f1ef'; c.fillRect(M + 160, y + 8, 460, 22); c.fillStyle = '#0f766e'; const bw = 460 * clamp(n, 0, 1); c.fillRect(M + 160 + 460 - bw, y + 8, bw, 22); c.textAlign = 'left'; font(22, 600); c.fillText(lab, M, y + 27); c.textAlign = 'right'; y += 48 }
  }
  pages.forEach((k, i) => { c = k.getContext('2d'); c.textAlign = 'right'; font(20, 400, '#6b7f7c'); c.fillText(foot, W - M, Hh - 56); c.textAlign = 'left'; c.fillText(`${i + 1} / ${pages.length}`, M, Hh - 56) });
  const enc = new TextEncoder(), parts = [], off = []; let pos = 0; const put = d => { const u = typeof d === 'string' ? enc.encode(d) : d; parts.push(u); pos += u.length }, obj = (n, f) => { off[n] = pos; put(`${n} 0 obj\n`); f(); put('\nendobj\n') };
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10])); obj(1, () => put('<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</Direction/R2L>>>>')); obj(2, () => put(`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`));
  for (let i = 0; i < pages.length; i++) { const b = new Uint8Array(await (await new Promise(r => pages[i].toBlob(r, 'image/jpeg', .9))).arrayBuffer()), n = 3 + i * 3, s = `q 595.28 0 0 841.89 0 0 cm /I Do Q`; obj(n, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`)); obj(n + 1, () => put(`<</Length ${s.length}>>stream\n${s}\nendstream`)); obj(n + 2, () => { put(`<</Type/XObject/Subtype/Image/Width ${W}/Height ${Hh}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>stream\n`); put(b); put('\nendstream') }) }
  const x = pos, n = off.length; put(`xref\n0 ${n}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
function meetingPDF(m) {
  const rs = recsOf(m.id), b = [{ kv: [['التاريخ', m.date ? `${fDY(m.date)} الموافق ${hij(m.date)}` : ''], ['الوقت', m.start ? fT(m.start) + (m.end ? ' إلى ' + fT(m.end) : '') : ''], ['المكان', m.place], ['التصنيف', m.category], ['المشروع', get('projects', m.projectId)?.title], ['المشاركون', (m.people || []).join('، ')]] }];
  if (m.agenda) b.push({ h: 'جدول الأعمال', li: lines(m.agenda) }); if (m.topics) b.push({ h: 'محاور النقاش', li: lines(m.topics) }); if (m.minutes) b.push({ h: 'المحضر', t: m.minutes }); else if (m.notes) b.push({ h: 'أبرز ما دار في الاجتماع', t: m.notes });
  const dc = rs.filter(r => r.kind === 'decision'), ac = rs.filter(r => r.kind !== 'decision'); if (dc.length) b.push({ h: 'القرارات', li: dc.map(r => r.text) });
  if (ac.length) b.push({ h: 'التوصيات والتنفيذ', table: { cols: ['م', 'التوصية', 'المسؤول', 'الموعد', 'الحالة'], w: [.06, .46, .18, .15, .15], rows: ac.map((r, i) => { const t = recTask(r); return [String(i + 1), r.text, t ? t.owner || S().name : '—', t?.due ? `${pd(t.due).getDate()} ${MONTHS[pd(t.due).getMonth()]}` : '—', t ? ST[t.status].n : 'لم تُحوَّل'] }) } });
  if (m.files?.length) b.push({ h: 'المرفقات', li: m.files.map(f => f.name) });
  return makePDF(m.title, 'محضر اجتماع', b, S().name ? 'أعدّه: ' + S().name : 'أعمالي');
}
