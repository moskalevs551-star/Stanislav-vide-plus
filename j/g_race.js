/* g_race.js -- LOOP. real physics: gravity, wheels, C batteries. 42 pieces of orange track, 1 kitchen chair, 0 pushing with your hand (danny). static86, 8/2003 */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, G = PS.g, T = PS.t, D2R = Math.PI / 180, ST = 4, GR = 600, W = 480, H = 300;
function up(d, l, r) { return [['c', r, -d], ['s', l], ['c', r, d]]; }
function dn(d, l, r) { return [['c', r, d], ['s', l], ['c', r, -d]]; }
function jump(d, g, h, l) { return [['c', 170, -d], ['s', 26], ['gap', g, h, 10], ['s', l], ['c', 220, -10]]; }
function flat() { return [].concat.apply([], arguments); }
/* три трассы. s прямо, c дуга, loop петля, gap дырка, b моторчик, cp откуда ставить машинку заново */
var TR = [
  flat([['s', 90], ['cp']], dn(38, 90, 100), [['s', 150], ['cp'], ['loop', 44], ['s', 260]], up(16, 60, 260), [['s', 60]], dn(20, 90, 260), [['s', 160], ['cp'], ['b'], ['s', 60]], jump(16, 90, 26, 330), [['s', 120], ['cp']], up(12, 40, 300), dn(12, 40, 300), up(12, 40, 300), dn(14, 60, 300),
    [['s', 180], ['cp'], ['b'], ['s', 90], ['loop', 50], ['s', 200], ['cp']], dn(30, 60, 160), [['s', 140]], up(18, 70, 220), jump(12, 110, 30, 340), [['s', 200], ['cp'], ['b'], ['s', 80], ['loop', 44], ['s', 160]], dn(24, 80, 200), [['s', 260], ['end'], ['s', 420]]),
  flat([['s', 80], ['cp']], dn(42, 110, 90), [['s', 90]], up(26, 80, 150), dn(26, 80, 150), [['s', 90], ['cp'], ['loop', 50], ['s', 120]], jump(18, 130, 24, 300), [['s', 160], ['cp'], ['b'], ['s', 70], ['loop', 46], ['s', 80], ['loop', 40], ['s', 150], ['cp']], up(24, 90, 200), [['s', 40]], dn(30, 60, 150),
    [['s', 70], ['cp'], ['b']], jump(20, 150, 30, 190), [['s', 90]], jump(14, 100, 34, 260), [['s', 150], ['cp']], up(20, 60, 160), dn(20, 60, 160), up(20, 60, 160), dn(28, 90, 160), [['s', 80], ['cp'], ['loop', 56], ['s', 220], ['cp'], ['b'], ['s', 60]], up(30, 70, 180), [['s', 50], ['gap', 120, 40, 24], ['s', 90], ['c', 180, -24], ['s', 300], ['end'], ['s', 420]]),
  flat([['s', 70], ['cp']], dn(46, 130, 90), [['s', 60], ['cp'], ['loop', 56], ['s', 70]], jump(20, 170, 20, 240), [['s', 100], ['cp'], ['b'], ['s', 60]], up(28, 90, 150), dn(28, 60, 120), [['s', 70], ['loop', 44], ['s', 130], ['cp'], ['b']], jump(18, 140, 24, 130), jump(14, 120, 34, 130), jump(10, 110, 34, 260), [['s', 140], ['cp'], ['b'], ['s', 50], ['loop', 50], ['s', 60], ['loop', 44], ['s', 60], ['loop', 38], ['s', 160], ['cp']],
    up(34, 80, 140), [['s', 30]], dn(44, 120, 110), [['s', 60], ['cp'], ['loop', 60], ['s', 140]], jump(24, 210, 30, 260), [['s', 140], ['cp'], ['b']], up(16, 50, 230), dn(16, 50, 230), up(16, 50, 230), [['s', 60], ['gap', 120, 46, 18], ['s', 230], ['c', 200, -18], ['s', 90], ['cp'], ['b'], ['s', 60], ['loop', 52], ['s', 80]], jump(22, 160, 10, 300), [['s', 160], ['end'], ['s', 420]])
];
function build(tr) {
  var P = [], x = 0, y = 0, a = 0, p = 0, cp = [], bo = [], end = 0; function add(k, f, dx) { P.push({ x: x, y: y, a: a, k: k, f: f, p: p }); x += Math.cos(a) * ST + (dx || 0); y += Math.sin(a) * ST; }
  tr.forEach(function (c) {
    var n, i; if (c[0] === 's' || c[0] === 'b') { n = Math.round((c[0] === 'b' ? 64 : c[1]) / ST); if (c[0] === 'b') bo.push(P.length); for (i = 0; i < n; i++) add(0, c[0] === 'b' ? 1 : 0); }
    if (c[0] === 'c') { n = Math.max(1, Math.round(c[1] * Math.abs(c[2]) * D2R / ST)); var da = c[2] * D2R / n; for (i = 0; i < n; i++) { add(da / ST, 0); a += da; } }
    if (c[0] === 'loop') { n = Math.round(2 * Math.PI * c[1] / ST); for (i = 0; i < n; i++) { add(-1 / c[1], 2, 30 / n); a -= 2 * Math.PI / n; } a = 0; }
    if (c[0] === 'gap') { p++; x += c[1]; y += c[2]; a = c[3] * D2R; }
    if (c[0] === 'cp') cp.push(P.length); if (c[0] === 'end') end = P.length;
  });
  /* с какой скоростью ставить обратно: перед петлёй без моторчика надо толкнуть посильнее */
  var cv = cp.map(function (s) { for (var i = s; i < s + 62 && P[i]; i++) { if (P[i].f === 1) return 190; if (P[i].f === 2) return Math.sqrt(5 * GR / Math.abs(P[i].k)) * 1.14; } return 190; });
  var my = -1e9; P.forEach(function (q) { my = Math.max(my, q.y); }); return { P: P, cp: cp, cv: cv, bo: bo, end: end, floor: my + 78 };
}
/* состояние машинки: s в точках дорожки, v скорость, air когда летит */
function car0(t) { return { s: t.cp[0], v: 0, air: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, bat: 1, cp: 0, dead: 0, ev: '', crashes: 0 }; }
function nrm(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
function sim(t, c, gas, dt) {
  var P = t.P, i, q, f; c.ev = '';
  if (c.dead > 0) { c.dead -= dt; c.vy += GR * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt; if (c.y > t.floor - 6) { c.y = t.floor - 6; if (c.vy > 60) c.ev = 'thud'; c.vy *= -.35; c.vx *= .6; c.w *= .4; } if (c.dead <= 0) { c.s = t.cp[c.cp]; c.v = t.cv[c.cp]; c.air = 0; c.idle = 0; c.dead = 0; c.bat = 1; q = P[c.s]; c.x = q.x; c.y = q.y; c.a = q.a; c.ev = 'back'; } return; }
  if (!c.air && Math.abs(c.v) < 34) { c.idle = (c.idle || 0) + dt; if (c.idle > 2.2) { c.dead = .01; c.vx = c.vy = c.w = 0; c.idle = 0; c.ev = 'push'; return; } } else if (Math.abs(c.v) > 90) c.idle = 0;
  var on = gas && c.bat > 0; c.bat = Math.max(0, Math.min(1, c.bat + (on ? -dt / 2.3 : gas ? 0 : dt / 3.2))); c.on = on;
  if (!c.air) {
    i = Math.max(0, Math.min(P.length - 1, Math.floor(c.s))); q = P[i]; var acc = GR * Math.sin(q.a) - .0011 * c.v * Math.abs(c.v) - 12 * (c.v > 0 ? 1 : c.v < 0 ? -1 : 0); if (on) acc += 390; if (q.f === 1 && c.v < 470) acc += 900;
    c.v += acc * dt; var N = GR * Math.cos(q.a) - c.v * c.v * q.k, n = c.s + c.v * dt / ST; f = c.s - i;
    if (n < 0) { n = 0; c.v = 0; }
    var j = Math.floor(n); if (n >= P.length || P[j].p !== q.p || (N < 0 && q.k > 0) || (N < 0 && q.f === 2)) {
      c.vx = Math.cos(q.a) * c.v; c.vy = Math.sin(q.a) * c.v; c.x = q.x + Math.cos(q.a) * f * ST; c.y = q.y + Math.sin(q.a) * f * ST; c.a = q.a;
      if (q.f === 2) return crash(c, 'fall'); if (c.v < 0) return crash(c, 'fall'); c.air = 1e-6; c.w = q.k * c.v * .5; c.p = P[Math.min(j, P.length - 1)].p === q.p ? q.p : q.p + 1; c.from = i; c.ev = 'fly'; return;
    }
    c.s = n; q = P[j]; f = n - j; c.x = q.x + Math.cos(q.a) * f * ST; c.y = q.y + Math.sin(q.a) * f * ST; c.a = q.a; for (i = c.cp + 1; i < t.cp.length; i++) if (c.s >= t.cp[i]) { c.cp = i; c.ev = 'cp'; }
    if (c.s >= t.end) c.ev = 'end'; return;
  }
  c.air += dt; var x0 = c.x, y0 = c.y; c.vy += GR * dt; c.x += c.vx * dt; c.y += c.vy * dt; var va = Math.atan2(c.vy, c.vx); c.a += nrm(va - c.a) * Math.min(1, dt * 4);
  for (i = Math.max(0, c.from - 2); i < P.length - 1; i++) {
    q = P[i]; if (q.x < x0 - 60) continue; if (q.x > c.x + 260) break; if (q.f === 2 || P[i + 1].p !== q.p) continue; var ca = Math.cos(q.a), sa = Math.sin(q.a), h0 = (x0 - q.x) * sa - (y0 - q.y) * ca, h1 = (c.x - q.x) * sa - (c.y - q.y) * ca, l = (c.x - q.x) * ca + (c.y - q.y) * sa;
    if (h0 >= -1.5 && h1 <= 0 && l >= -1 && l <= ST + 1 && c.air > .03) { var d = nrm(va - q.a), sp = Math.sqrt(c.vx * c.vx + c.vy * c.vy); if (Math.abs(d) > 58 * D2R) return crash(c, 'hit'); c.s = i + Math.max(0, Math.min(.99, l / ST)); c.v = sp * Math.cos(d); c.hard = sp * Math.abs(Math.sin(d)); c.air = 0; c.ev = 'land'; return; }
    /* врезался в торец */
    if (i && P[i - 1].p !== q.p && x0 < q.x && c.x >= q.x && c.y > q.y + 1 && c.y < q.y + 26) { c.vx *= -.3; return crash(c, 'hit'); }
  }
  if (c.y > t.floor - 6) { c.y = t.floor - 6; return crash(c, 'floor'); }
}
function crash(c, why) { c.dead = 1.15; c.crashes++; c.w = PS.rand ? PS.rand(-9, 9) : 6; if (why !== 'fall') c.vy = -Math.abs(c.vy) * .35 - 40; c.ev = 'crash'; }
PS.raceCore = { TR: TR, build: build, sim: sim, car0: car0 };

var NMS = [T('OUR ROOM', 'НАША КОМНАТА'), T('KITCHEN', 'КУХНЯ'), T('BASEMENT', 'ПОДВАЛ')], BG = ['bg_room', 'bg_kitchen', 'bg_stairs'], CAR = [['car0', 44, 24, 4], ['car1', 46, 18, 1], ['car2', 54, 15, 1]];
/* рай едет вечером, а утром на пять сотых быстрее */
var REC = PS.raceRec = [[['RoshTapes', 15.85, [2003, 8, 24]], ['static86', 15.90, [2003, 8, 23]], ['SLAYER', 17.22, [2003, 8, 30]], ['~*AsHLeY*~', 22.72, [2003, 9, 6]]],
  [['RoshTapes', 17.35, [2003, 9, 8]], ['static86', 17.40, [2003, 9, 7]], ['SLAYER', 19.92, [2003, 9, 13]], ['jess', 24.37, [2003, 9, 13]]],
  [['RoshTapes', 22.10, [2003, 10, 6]], ['static86', 22.15, [2003, 10, 5]], ['SLAYER', 28.67, [2003, 10, 11]]]];
PS.init.g_race = function (sc) {
  var g, t, c, gas = false, cx = 0, cy = 0, run = 0, cnt = 0, lap = 0, fin = 0, tr = [], gh = null, puffs = [], R = G.rec('race'), roll = null, carN = R.car || 0, deco = [], wh = 0, boom = null, keep = 0, hud0 = '';
  R.b = R.b || {};
  /* 2:47 ночи после рекорда. если оно уже прошло, строчка сама появляется */
  function night(m) { var d = new Date(m.d); if (d.getHours() > 2 || (d.getHours() === 2 && d.getMinutes() >= 47)) d.setDate(d.getDate() + 1); d.setHours(2, 47, 0, 0); return d.getTime() < Date.now() && S.visits > (m.v || 0) ? d.getTime() : 0; }
  function table() {
    var lv = g ? g.lv : 0, a = REC[lv].map(function (r) { return [r[0], r[1], G.dt.apply(null, r[2]) + (r[0] === 'RoshTapes' ? ' ' + T('2:47 am', '2:47') : '')]; }), m = R.b[lv]; if (m) { var me = [G.me(), m.t, G.day(m.d)]; me.me = 1; a.push(me); var n = night(m); if (n) a.push(['RoshTapes', Math.round(m.t * 100 - 5) / 100, G.day(n) + ' ' + T('2:47 am', '2:47')]); }
    a.sort(function (p, q) { return p[1] - q[1]; }); a.forEach(function (r) { r[1] = G.clk(r[1], 2); }); G.table([T('who', 'кто'), T('time', 'время'), ''], a);
  }
  function set(gg, lv) {
    g = gg; t = build(TR[lv]); c = car0(t); c.x = t.P[c.s].x; c.y = t.P[c.s].y; cx = c.x - 150; cy = c.y - 130; run = 0; cnt = 1.95; lap = 0; fin = 0; tr = []; puffs = []; gas = false; boom = null; keep = 0; var m = R.b[lv]; gh = m && m.g ? { g: m.g, t: m.t, n: night(m) } : null;
    deco = []; var x = 200, k = 0, L = [['chair', 59, 88], ['sock_big', 82, 102], ['kitchen_all', 120, 207], ['can', 24, 34], ['basket', 40, 30], ['duck', 42, 38], ['chair', 59, 88], ['basket', 40, 30]]; if (lv === 2) L[0] = ['washer', 119, 65]; while (x < t.P[t.P.length - 1].x) { var d = L[k % L.length]; deco.push([d[0], d[1], d[2], x]); x += 340 + (k * 197) % 260; k++; } hud();
  }
  function hud() { var s = '<span class="m">' + G.clk(run, 2) + '</span>' + (R.b[g.lv] ? ' &nbsp; ' + T('best ', 'рекорд ') + G.clk(R.b[g.lv].t, 2) : ''); g.score(s); }
  function quiet() { if (roll) { roll.stop(); roll = null; } }
  function done() {
    var m = R.b[g.lv], tm = Math.round(run * 100) / 100, nb = !m || tm < m.t; R.n++; if (nb) R.b[g.lv] = { t: tm, d: Date.now(), v: S.visits, g: tr.slice(0, 2700) }; PS.save(); table(); quiet();
    g.over([G.clk(tm, 2), c.crashes ? T('crashes: ', 'аварий: ') + c.crashes : T('no crashes!!', 'без аварий!!'), nb ? T('your best so far!', 'твой рекорд!') : T('best: ', 'рекорд: ') + G.clk(m.t, 2)]);
  }
  function blit(x, n, X, Y, a, fr, al) { var k = CAR[n]; x.save(); x.globalAlpha = al == null ? 1 : al; x.translate(Math.round(X), Math.round(Y)); x.rotate(a); G.spr(x, k[0], fr % k[3], k[1], -(k[1] >> 1), -k[2] - 3); x.restore(); }
  function line(x, a, b, w, col, off) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); var pen = false; for (var i = a; i <= b; i++) { var q = t.P[i]; if (!q) break; var X = q.x - cx + Math.sin(q.a) * -off, Y = q.y - cy + Math.cos(q.a) * off; if (!pen || t.P[i - 1].p !== q.p) x.moveTo(X, Y); else x.lineTo(X, Y); pen = true; } x.stroke(); }
  function draw(gg, x) {
    var b = G.img(BG[g.lv]), bw = b.naturalWidth || 480, o = -((cx * .22) % (bw * 2)); if (o > 0) o -= bw * 2; x.fillStyle = '#111'; x.fillRect(0, 0, W, H);
    for (var i = 0; i < 5; i++) { var X = o + i * bw; if (X > W || X < -bw) continue; if (i % 2) { x.save(); x.translate(Math.round(X + bw), 0); x.scale(-1, 1); x.drawImage(b, 0, 0); x.restore(); } else x.drawImage(b, Math.round(X), 0); }
    /* пол и большие вещи на нём */
    var fy = Math.round(t.floor - cy); if (fy < H) { x.fillStyle = ['#5b4a63', '#6b5238', '#4c4c48'][g.lv]; x.fillRect(0, fy, W, H - fy); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(0, fy, W, 3); for (i = 0; i < 26; i++) { x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(Math.round((((i * 53 - cx) % 520) + 520) % 520 - 20), fy + 6 + i * 7 % 60, 18, 1); } }
    deco.forEach(function (d) { var X = Math.round(d[3] - cx), Y = Math.round(t.floor - cy - d[2] + 4); if (X > -130 && X < W && Y < H) { x.globalAlpha = .82; G.spr(x, d[0], 0, d[1], X, Y); x.globalAlpha = 1; } });
    var a = 0, z = t.P.length - 1; for (i = 0; i < t.P.length; i += 4) { if (t.P[i].x < cx - 160) a = i; if (t.P[i].x > cx + W + 160) { z = i; break; } }
    /* опоры */
    for (i = Math.ceil(a / 44) * 44; i < z; i += 44) { var q = t.P[i]; if (q.f === 2 || Math.cos(q.a) < .5) continue; X = Math.round(q.x - cx); var Y = Math.round(q.y - cy); x.fillStyle = '#6c7078'; x.fillRect(X - 2, Y + 4, 5, Math.max(0, Math.min(H, fy) - Y)); x.fillStyle = '#a4a8b0'; x.fillRect(X - 2, Y + 4, 1, Math.max(0, Math.min(H, fy) - Y)); x.fillStyle = '#5a2ca0'; x.fillRect(X - 7, Y + 3, 15, 6); }
    x.lineCap = 'butt'; x.lineJoin = 'round'; line(x, a, z, 9, '#6b2a00', 1); line(x, a, z, 7, '#ff7a1c', 1); line(x, a, z, 2, '#ffb070', -1.5); line(x, a, z, 1, '#c44e00', 3.5);
    for (i = a; i < z; i++) if (i % 28 === 0 && t.P[i].f !== 1) { q = t.P[i]; x.fillStyle = '#8a3a00'; x.save(); x.translate(q.x - cx, q.y - cy); x.rotate(q.a); x.fillRect(-1, -3, 2, 8); x.restore(); }
    t.bo.forEach(function (k) { q = t.P[k + 8]; X = Math.round(q.x - cx); Y = Math.round(q.y - cy); if (X < -60 || X > W + 60) return; x.fillStyle = '#123a9c'; x.fillRect(X - 26, Y - 31, 52, 12); x.fillStyle = '#2f66e0'; x.fillRect(X - 26, Y - 31, 52, 3); x.fillStyle = '#ffd21c'; x.fillRect(X - 22, Y - 27, 44, 5); x.fillStyle = '#123a9c'; x.fillRect(X - 26, Y - 20, 5, 22); x.fillRect(X + 21, Y - 20, 5, 22); G.txt(x, T('GO', 'ГАЗ'), X, Y - 34, 'b', '#ffd21c', 'center'); });
    q = t.P[t.end]; X = Math.round(q.x - cx); if (X > -60 && X < W + 60) { Y = Math.round(q.y - cy); x.fillStyle = '#ddd'; x.fillRect(X, Y - 64, 3, 64); G.spr(x, 'flag', Math.floor(g.t * 8) % 5, 55, X + 2, Y - 66); }
    if (gh && run > 0 && !fin) { var gt = run * (gh.n ? gh.t / (gh.t - .05) : 1) * 15, gi = Math.floor(gt); if (gi * 3 + 5 < gh.g.length) { var f = gt - gi, k = gi * 3, G0 = gh.g; blit(x, gh.n ? (carN + 1) % 3 : carN, G0[k] + (G0[k + 3] - G0[k]) * f - cx, G0[k + 1] + (G0[k + 4] - G0[k + 1]) * f - cy, G0[k + 2] / 100, 0, .38); } }
    puffs.forEach(function (p) { x.fillStyle = 'rgba(220,220,220,' + (.5 - p.t) + ')'; x.fillRect(Math.round(p.x - cx), Math.round(p.y - cy), 3 + p.t * 8, 3 + p.t * 8); });
    blit(x, carN, c.x - cx, c.y - cy, c.a, Math.floor(wh)); if (boom) { var bf = Math.floor((g.t - boom.t) * 16); if (bf < 9) G.spr(x, 'bam', bf, 50, Math.round(boom.x - cx - 25), Math.round(boom.y - cy - 44)); }
    /* батарейка */
    x.fillStyle = '#000'; x.fillRect(12, 274, 92, 16); x.fillStyle = '#b87333'; x.fillRect(14, 276, 26, 12); x.fillStyle = '#222'; x.fillRect(40, 276, 62, 12); x.fillStyle = '#888'; x.fillRect(104, 278, 4, 8); var n = Math.ceil(c.bat * 10); for (i = 0; i < 10; i++) { x.fillStyle = i < n ? (n < 4 ? '#f33' : '#6f3') : '#333'; x.fillRect(42 + i * 6, 278, 4, 8); } G.txt(x, 'C', 27, 287, 'b', '#fff', 'center', 0);
    G.txt(x, Math.round(Math.abs(c.v) * .47) + T(' mph', ' миль/ч'), 118, 288, 'b', '#fff'); var pr = Math.min(1, c.s / t.end); x.fillStyle = '#000'; x.fillRect(300, 280, 164, 6); x.fillStyle = '#ff7a1c'; x.fillRect(301, 281, 162 * pr, 4); x.fillStyle = '#fff'; x.fillRect(300 + 160 * pr, 277, 4, 12);
    if (cnt > 0 && g.st === 'run') G.txt(x, cnt > 1.3 ? '3' : cnt > .65 ? '2' : '1', 240, 130, 'h', '#ff0', 'center'); else if (run < .7 && g.st === 'run') G.txt(x, T('GO!!', 'ПОЕХАЛИ!!'), 240, 130, 'h', '#6f6', 'center');
    if (c.dead > 0) G.txt(x, 'BAM!!', 240, 110, 'h', '#f66', 'center');
  }
  var ac = 0, lc = 9;
  g = G.stage(sc, {
    w: W, h: H, lv: NMS, title: T('LOOP', 'ПЕТЛЯ'), load: ['car0', 'car1', 'car2', 'flag', 'bam', 'bg_room', 'bg_kitchen', 'bg_stairs', 'chair', 'sock_big', 'kitchen_all', 'can', 'basket', 'duck', 'washer'],
    ready: function (gg) { set(gg, 0); table(); }, level: function (gg, i) { quiet(); set(gg, i); table(); G.say(''); }, start: function (gg, i) { set(gg, i); ac = 0; lc = 9; quiet(); roll = PS.au.sfx('project', { vol: .001, loop: true }); }, paused: function (gg, p) { gas = false; quiet(); if (!p) roll = PS.au.sfx('project', { vol: .001, loop: true }); },
    step: function (gg, dt) {
      if (cnt > 0) { cnt -= dt; var k = Math.ceil(cnt / .65); if (k !== lc) { lc = k; G.snd('click', .4, k ? .9 : 1.6); } return; }
      gas = keep || g.key('Space') || g.key('ArrowRight') || g.key('ArrowUp') || g.key('KeyD') || g.key('KeyW'); ac += dt;
      while (ac >= 1 / 240) {
        ac -= 1 / 240; sim(t, c, gas && !fin, 1 / 240); if (!fin) run += 1 / 240;
        if (c.ev === 'crash') { g.shake(7); boom = { x: c.x, y: c.y, t: g.t }; G.snd('slam2', .35, 1.3, .6); G.snd('robostep', .3, 1.7, .4); } else if (c.ev === 'thud') G.snd('knock', .2, 1.6, .15); else if (c.ev === 'land') { g.shake(Math.min(4, c.hard / 60)); G.snd('knock', Math.min(.4, .1 + c.hard / 600), 1.4, .16); for (k = 0; k < 5; k++) puffs.push({ x: c.x + PS.rand(-14, 14), y: c.y - 2, t: 0 }); } else if (c.ev === 'back') G.snd('click', .35, .8); else if (c.ev === 'push') G.say(T('&gt; stuck. I put it back. let go of the button once in a while.', '&gt; застряла. поставил обратно. кнопку иногда отпускай.'));
        else if (c.ev === 'end' && !fin) { fin = .001; G.snd('bell', .4, 1.3, 1.6); }
      }
      if (!fin && tr.length < run * 45) tr.push(Math.round(c.x), Math.round(c.y), Math.round(nrm(c.a) * 100)); if (fin) { fin += dt; if (fin > 1.2) return done(); }
      wh += c.v * dt * .09; if (wh < 0) wh += 400; puffs = puffs.filter(function (p) { p.t += dt; return p.t < .45; }); if (c.on && !c.air && Math.random() < .4) puffs.push({ x: c.x - 22 * Math.cos(c.a), y: c.y - 6 - 22 * Math.sin(c.a), t: .1 });
      var tx = c.x - 150 + Math.max(-40, Math.min(90, c.v * .16)), ty = c.y - 165; cx += (tx - cx) * Math.min(1, dt * 7); cy += (ty - cy) * Math.min(1, dt * 5); cy = Math.min(cy, t.floor - H + 34); cx = Math.max(-60, cx);
      if (roll && roll.g) { roll.g.gain.value = c.air || c.dead > 0 ? .01 : Math.min(.22, Math.abs(c.v) / 1900); try { roll.s.playbackRate.value = .5 + Math.min(1.6, Math.abs(c.v) / 330); } catch (e) {} } hud();
    },
    down: function () { keep = 1; }, up: function () { keep = 0; }, draw: draw
  });
  sc.add(quiet); g.c.width = W;
  /* гараж */
  var gar = PS.el('div', 'margin:4px auto 0'); gar.className = 's'; gar.innerHTML = T('car: ', 'машинка: '); CAR.forEach(function (k, i) { var b = PS.el('button', 'padding:2px 6px;margin:0 3px;height:32px;vertical-align:middle', '<i style="display:inline-block;width:' + k[1] + 'px;height:' + k[2] + 'px;background:url(' + PS.root + 'img/gm/' + k[0] + '.gif)"></i>'); b.type = 'button'; b.title = [T("mom's car", 'мамина машина'), T('hot rod', 'хот-род'), T("grandpa's t-bird", 'дедушкин тандерберд')][i]; b.style.borderStyle = i === carN ? 'inset' : ''; sc.on(b, 'click', function () { this.blur(); carN = R.car = i; PS.save(); PS.$$('button', gar).forEach(function (q, j) { q.style.borderStyle = j === i ? 'inset' : ''; }); g.paint(); }); gar.appendChild(b); }); g.root.insertBefore(gar, PS.$('.gk-say', g.root));
  G.pad(sc, g, [[T('HOLD TO GO', 'ДЕРЖИ: ГАЗ'), function () { keep = 1; }, function () { keep = 0; }, 1]]); var gb = PS.$('.pad button', g.root); if (gb) gb.style.flex = '0 1 240px';
  G.raceTest = { c: function () { return c; }, t: function () { return t; }, gas: function (v) { keep = v; }, run: function () { return run; } };
};
});
