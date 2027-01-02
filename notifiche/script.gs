// Notifiche degli inviti, anche con il sito chiuso. Gira su Google Apps Script, gratis, con l'account del progetto.
// Non legge il database per conto suo: usa il permesso di chi invita, quindi valgono le regole di Firestore.
// La chiave che firma gli avvisi nasce da sola la prima volta e resta nelle proprieta' dello script, mai nel codice.
var PROGETTO = 'godhouse-cards', CONTATTO = 'https://badials.github.io/godhouse/';

// ---- Byte
var P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'),
  B = BigInt('0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b'),
  G = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')],
  O = BigInt(0), I = BigInt(1), D2 = BigInt(2), D3 = BigInt(3);
function hex_(b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function num_(b) { return BigInt('0x' + hex_(b)); }
function byte_(n) { var h = n.toString(16); while (h.length < 64) h = '0' + h; var r = []; for (var i = 0; i < 64; i += 2) r.push(parseInt(h.substr(i, 2), 16)); return r; }
function u_(b) { return b.map(function (x) { return x & 255; }); }
function s_(b) { return b.map(function (x) { return x > 127 ? x - 256 : x; }); }
function testo_(t) { return u_(Utilities.newBlob(t).getBytes()); }
function b64_(b) { return Utilities.base64EncodeWebSafe(s_(b)).replace(/=+$/, ''); }
function un64_(t) { while (t.length % 4) t += '='; return u_(Utilities.base64DecodeWebSafe(t)); }
function sha_(b) { return u_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s_(b))); }
function hmac_(k, m) { return u_(Utilities.computeHmacSha256Signature(s_(m), s_(k))); }
function hkdf_(ikm, sale, info, n) { return hmac_(hmac_(sale, ikm), info.concat([1])).slice(0, n); }
function caso_() { var t = ''; for (var i = 0; i < 6; i++) t += Utilities.getUuid(); return sha_(testo_(t + Date.now())); }

// ---- Curva P-256
function mod_(a, m) { var r = a % m; return r < O ? r + m : r; }
function inv_(a, m) { var x = mod_(a, m), y = m, u = I, v = O; while (x > I) { var q = y / x, t = y - q * x; y = x; x = t; t = v - q * u; v = u; u = t; } return mod_(u, m); }
function som_(a, b) { if (!a) return b; if (!b) return a; var l; if (a[0] === b[0]) { if (a[1] !== b[1] || a[1] === O) return null; l = (D3 * a[0] * a[0] - D3) * inv_(D2 * a[1], P); } else l = (b[1] - a[1]) * inv_(b[0] - a[0], P);
  l = mod_(l, P); var x = mod_(l * l - a[0] - b[0], P); return [x, mod_(l * (a[0] - x) - a[1], P)]; }
function per_(k, p) { var r = null; while (k > O) { if (k & I) r = som_(r, p); p = som_(p, p); k >>= I; } return r; }
function punto_(b) { if (b.length !== 65 || b[0] !== 4) throw new Error('punto'); var x = num_(b.slice(1, 33)), y = num_(b.slice(33)); if (x >= P || y >= P || mod_(y * y - x * x * x + D3 * x - B, P) !== O) throw new Error('punto'); return [x, y]; }
function esce_(p) { return [4].concat(byte_(p[0]), byte_(p[1])); }
function privata_() { for (;;) { var d = num_(caso_()); if (d > O && d < N) return d; } }
function firma_(t, d) { var z = num_(sha_(testo_(t))); for (;;) { var k = privata_(), r = mod_(per_(k, G)[0], N); if (r === O) continue; var s = mod_(inv_(k, N) * (z + r * d), N); if (s !== O) return byte_(r).concat(byte_(s)); } }

// ---- AES-128-GCM
var SB = (function () { var s = [], p = 1, q = 1; do { p = p ^ (p << 1) ^ (p & 128 ? 283 : 0); p &= 255; q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9; var x = q ^ (q << 1 | q >> 7) ^ (q << 2 | q >> 6) ^ (q << 3 | q >> 5) ^ (q << 4 | q >> 4); s[p] = (x ^ 99) & 255; } while (p !== 1); s[0] = 99; return s; })();
function chiaviAes_(k) { var w = k.slice(), rc = 1; for (var i = 16; i < 176; i += 4) { var t = w.slice(i - 4, i); if (i % 16 === 0) { t = [SB[t[1]] ^ rc, SB[t[2]], SB[t[3]], SB[t[0]]]; rc = rc << 1 ^ (rc & 128 ? 283 : 0); } for (var j = 0; j < 4; j++) w.push(w[i - 16 + j] ^ t[j]); } return w; }
function x2_(a) { return (a << 1 ^ (a & 128 ? 27 : 0)) & 255; }
function blocco_(w, b) { var s = b.map(function (x, i) { return x ^ w[i]; }); for (var r = 1; r < 11; r++) { var t = []; for (var i = 0; i < 16; i++) t[i] = SB[s[(i + 4 * (i % 4)) % 16]]; if (r < 10) for (var c = 0; c < 16; c += 4) { var a = t.slice(c, c + 4), e = a[0] ^ a[1] ^ a[2] ^ a[3]; for (var j = 0; j < 4; j++) t[c + j] = a[j] ^ e ^ x2_(a[j] ^ a[(j + 1) % 4]); } s = t.map(function (x, i) { return x ^ w[r * 16 + i]; }); } return s; }
function gf_(a, b) { var z = O, R = BigInt('0xe1000000000000000000000000000000'), v = b; for (var i = 127; i >= 0; i--) { if (a >> BigInt(i) & I) z ^= v; v = v & I ? v >> I ^ R : v >> I; } return z; }
function gcm_(k, iv, m) { var w = chiaviAes_(k), H = num_(blocco_(w, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])), c = [], y = O, conta = function (n) { return blocco_(w, iv.concat([n >> 24 & 255, n >> 16 & 255, n >> 8 & 255, n & 255])); };
  for (var i = 0; i < m.length; i += 16) { var f = conta(2 + i / 16), b = m.slice(i, i + 16).map(function (x, j) { return x ^ f[j]; }); c = c.concat(b); while (b.length < 16) b.push(0); y = gf_(y ^ num_(b), H); }
  y = gf_(y ^ BigInt(m.length * 8), H); var t = byte_(y).slice(16), e = conta(1); return c.concat(t.map(function (x, i) { return x ^ e[i]; })); }

// ---- Messaggio cifrato per un telefono (RFC 8291). prova: valori fissi per il controllo
function cifra_(t, chiave, auth, prova) { var ua = un64_(chiave), a = un64_(auth), d = prova ? prova.d : privata_(), sale = prova ? prova.sale : caso_().slice(0, 16), as = esce_(per_(d, G)), seg = byte_(per_(d, punto_(ua))[0]),
  ikm = hkdf_(seg, a, testo_('WebPush: info').concat([0], ua, as), 32), k = hkdf_(ikm, sale, testo_('Content-Encoding: aes128gcm').concat([0]), 16), n = hkdf_(ikm, sale, testo_('Content-Encoding: nonce').concat([0]), 12);
  return sale.concat([0, 0, 16, 0, 65], as, gcm_(k, n, testo_(t).concat([2]))); }
function mia_() { var p = PropertiesService.getScriptProperties(), h = p.getProperty('chiave'); if (!h) { var l = LockService.getScriptLock(); l.waitLock(10000); try { h = p.getProperty('chiave'); if (!h) { h = hex_(byte_(privata_())); p.setProperty('chiave', h); p.setProperty('pubblica', b64_(esce_(per_(BigInt('0x' + h), G)))); } } finally { l.releaseLock(); } } return { d: BigInt('0x' + h), pub: p.getProperty('pubblica') }; }
function vapid_(k, origine) { var j = function (o) { return b64_(testo_(JSON.stringify(o))); }, t = j({ typ: 'JWT', alg: 'ES256' }) + '.' + j({ aud: origine, exp: Math.floor(Date.now() / 1000) + 43200, sub: CONTATTO }); return 'vapid t=' + t + '.' + b64_(firma_(t, k.d)) + ', k=' + k.pub; }
// Solo i servizi di notifica dei browser, mai altri indirizzi
function servizio_(u) { var m = /^(https:\/\/([a-z0-9.-]+))\//i.exec(u || ''); return m && /(^|\.)(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(m[2]) ? m[1] : null; }

// Il nome del gioco lo scrive nella stanza chi invita
function avviso_(s, da, codice) { var g = s.inf && typeof s.inf.g === 'string' ? s.inf.g.slice(0, 40) : '', d = s.inf && typeof s.inf.d === 'string' ? s.inf.d.slice(0, 60) : ''; return { t: g ? da + ' ti invita: ' + g : 'Invito da ' + da, b: (d ? d + '. ' : '') + 'Tocca per entrare.', c: codice }; }
function dai_(x) { return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return dai_({ chiave: mia_().pub }); }
// Segnalazione di un problema: avvisa solo badials. La segnalazione deve esserci davvero, essere nuova e appena scritta; un avviso solo per ognuna
function posta_(q) { if (typeof q.gettone !== 'string' || !/^[\w.-]{20,4000}$/.test(q.gettone) || !/^POSTA-[a-z0-9]{6,12}-[A-Za-z0-9]{5}$/.test(q.posta)) return dai_({ errore: 'richiesta' });
  var doc = function (p) { var r = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + PROGETTO + '/databases/(default)/documents/' + p, { headers: { Authorization: 'Bearer ' + q.gettone }, muteHttpExceptions: true }); return r.getResponseCode() === 200 ? JSON.parse(r.getContentText()).fields : null; }, tx = function (f, n) { return String(f && f.stringValue || '').slice(0, n); };
  var r = doc('rooms/' + q.posta); if (!r || tx(r.t, 9) !== 'posta' || tx(r.k, 2) !== 'p' || tx(r.st, 9) !== 'nuova' || !r.d || !(Math.abs(Date.now() - Number(r.d.integerValue || r.d.doubleValue)) < 600000)) return dai_({ errore: 'posta' });
  var c = CacheService.getScriptCache(); if (c.get(q.posta)) return dai_({ errore: 'fatto' }); c.put(q.posta, '1', 1500);
  var n = doc('names/badials'), id = n && n.uid && n.uid.stringValue, p = id && doc('push/' + id), v = p && p.s && p.s.arrayValue && p.s.arrayValue.values || [], k = mia_(), esiti = [], m = JSON.stringify({ t: 'Problema segnalato da ' + tx(r.u, 20), b: tx(r.x, 120), g: 'posta' });
  v.slice(0, 4).forEach(function (x) { try { var o = JSON.parse(x.stringValue), or = servizio_(o.endpoint); if (!or) return;
    esiti.push(UrlFetchApp.fetch(o.endpoint, { method: 'post', contentType: 'application/octet-stream', headers: { Authorization: vapid_(k, or), 'Content-Encoding': 'aes128gcm', TTL: '86400', Urgency: 'high' }, payload: s_(cifra_(m, o.keys.p256dh, o.keys.auth)), muteHttpExceptions: true }).getResponseCode()); } catch (y) { esiti.push(0); } });
  return dai_({ telefoni: esiti.length, arrivati: esiti.filter(function (x) { return x >= 200 && x < 300; }).length, esiti: esiti }); }
function doPost(e) { var q; try { q = JSON.parse(e.postData.contents); } catch (x) { return dai_({ errore: 'richiesta' }); }
  if (q.posta !== undefined) return posta_(q);
  if (typeof q.gettone !== 'string' || !/^[\w.-]{20,4000}$/.test(q.gettone) || !/^[A-Z0-9]{4}$/.test(q.codice || '') || !/^[a-z0-9_]{3,14}$/.test(q.a || '')) return dai_({ errore: 'richiesta' });
  var doc = function (p) { var r = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + PROGETTO + '/databases/(default)/documents/' + p, { headers: { Authorization: 'Bearer ' + q.gettone }, muteHttpExceptions: true }); return r.getResponseCode() === 200 ? JSON.parse(r.getContentText()).fields : null; };
  // L'invito deve esserci davvero nella stanza: il nome di chi invita viene da li', non da chi chiama
  var r = doc('rooms/' + q.codice); if (!r) return dai_({ errore: 'stanza' });
  var s = JSON.parse(r.j.stringValue), da = s.inv && Object.prototype.hasOwnProperty.call(s.inv, q.a) ? s.inv[q.a] : null; if (s.phase !== 'wait' || typeof da !== 'string') return dai_({ errore: 'invito' });
  var n = doc('names/' + q.a), id = n && n.uid && n.uid.stringValue, p = id && doc('push/' + id), v = p && p.s && p.s.arrayValue && p.s.arrayValue.values || [], k = mia_(), esiti = [];
  v.slice(0, 4).forEach(function (x) { try { var o = JSON.parse(x.stringValue), or = servizio_(o.endpoint); if (!or) return;
    esiti.push(UrlFetchApp.fetch(o.endpoint, { method: 'post', contentType: 'application/octet-stream', headers: { Authorization: vapid_(k, or), 'Content-Encoding': 'aes128gcm', TTL: '3600', Urgency: 'high' }, payload: s_(cifra_(JSON.stringify(avviso_(s, da, q.codice)), o.keys.p256dh, o.keys.auth)), muteHttpExceptions: true }).getResponseCode()); } catch (y) { esiti.push(0); } });
  return dai_({ telefoni: esiti.length, arrivati: esiti.filter(function (x) { return x >= 200 && x < 300; }).length, esiti: esiti }); }
// Controllo a mano: un telefono inventato. Se risponde 404 o 410 il servizio di Google ha accettato firma e messaggio
function prova() { var k = mia_(), r = UrlFetchApp.fetch('https://fcm.googleapis.com/fcm/send/prova', { method: 'post', contentType: 'application/octet-stream', headers: { Authorization: vapid_(k, 'https://fcm.googleapis.com'), 'Content-Encoding': 'aes128gcm', TTL: '60', Urgency: 'high' }, payload: s_(cifra_('ciao', b64_(esce_(per_(privata_(), G))), b64_(caso_().slice(0, 16)))), muteHttpExceptions: true }); console.log(r.getResponseCode() + ' ' + r.getContentText().slice(0, 200)); }
