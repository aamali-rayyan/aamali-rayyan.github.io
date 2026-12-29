/* تذكير «أعمالي» الصباحي: ينادي تطبيقك كل يوم، والتطبيق يكتب الإشعار من مهامك المحفوظة فيه */
const HOUR = 7;
const K = __KEYS__;
function start() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('remind').timeBased().everyDays(1).atHour(HOUR).nearMinute(5).inTimezone('Asia/Riyadh').create();
  remind();
}
function remind() {
  const aud = K.ep.split('/').slice(0, 3).join('/'), s = x => Utilities.base64EncodeWebSafe(x, Utilities.Charset.UTF_8).replace(/=+$/, '');
  const msg = s(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + s(JSON.stringify({ aud: aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://aamali-rayyan.github.io' }));
  const r = UrlFetchApp.fetch(K.ep, { method: 'post', muteHttpExceptions: true, contentType: 'application/octet-stream', payload: '', headers: { TTL: '43200', Urgency: 'high', Authorization: 'vapid t=' + msg + '.' + sign(msg) + ', k=' + K.pub } });
  const c = r.getResponseCode(); Logger.log(c); if (c >= 300) throw new Error('لم يصل النداء (' + c + '): ' + r.getContentText().slice(0, 200));
}
const B = BigInt, b0 = B(0), b1 = B(1), b2 = B(2), b3 = B(3);
const P = B('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), N = B('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
const G = [B('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), B('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
const mod = (a, m) => ((a % m) + m) % m;
function inv(a, m) { let [x, y, u, v] = [mod(a, m), m, b1, b0]; while (x > b1) { const q = y / x; [y, x] = [x, y - q * x]; [v, u] = [u, v - q * u] } return mod(u, m) }
function add(a, b) { if (!a) return b; if (!b) return a; if (a[0] === b[0] && a[1] !== b[1]) return null; const l = a[0] === b[0] ? mod((b3 * a[0] * a[0] - b3) * inv(b2 * a[1], P), P) : mod((b[1] - a[1]) * inv(b[0] - a[0], P), P), x = mod(l * l - a[0] - b[0], P); return [x, mod(l * (a[0] - x) - a[1], P)] }
function mul(k) { let r = null, q = G; while (k > b0) { if (k & b1) r = add(r, q); q = add(q, q); k >>= b1 } return r }
const num = b => BigInt('0x' + b.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join(''));
const bytes = n => { const h = n.toString(16).padStart(64, '0'), o = []; for (let i = 0; i < 64; i += 2) { const v = parseInt(h.substr(i, 2), 16); o.push(v > 127 ? v - 256 : v) } return o };
function sign(msg) {
  const d = num(Utilities.base64DecodeWebSafe(K.d + '='.repeat((4 - K.d.length % 4) % 4))), hb = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, msg, Utilities.Charset.UTF_8), z = num(hb);
  const k = mod(num(Utilities.computeHmacSha256Signature(hb, bytes(d))), N - b1) + b1, r = mod(mul(k)[0], N), s = mod(inv(k, N) * (z + r * d), N);
  return Utilities.base64EncodeWebSafe(bytes(r).concat(bytes(s))).replace(/=+$/, '');
}
