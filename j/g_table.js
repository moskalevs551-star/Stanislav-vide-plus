/* g_table.js -- SET THE TABLE. danny's idea, he watches me do it every night and says i'm slow. static86, 9/2003
   PLACES = 3. */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, G = PS.g, T = PS.t, W = 480, H = 384, PLACES = 3, PY = 200, PX = [82, 240, 398], TY = 306, TW = 68;
var SL = { C: [0, 0], B: [0, 0], L1: [-45, 4], L2: [-62, 4], R1: [45, 4], R2: [60, 4], TL: [-46, -46], TR: [46, -46] };
var IT = { plate: [72, 72], fork: [14, 64], knife: [11, 64], spoon: [14, 64], cup: [30, 30], nap: [26, 46], bowl: [48, 48] }, ORD = ['plate', 'fork', 'knife', 'spoon', 'cup', 'nap', 'bowl'];
var NAMES = PS.ru ? ['бутерброды', 'горячий сыр', 'тако', 'мясной рулет', 'спагетти', 'рыбные палочки', 'завтрак на ужин', 'остатки', 'курица опять', 'мясной рулет, сгорел', 'папа готовит', 'остатки остатков', 'что-то с горошком', 'пицца, но на тарелках'] : ['sandwiches', 'grilled cheese', 'tacos', 'meatloaf', 'spaghetti', 'fish sticks', 'breakfast for dinner', 'leftovers', 'chicken again', 'meatloaf, burnt', 'dad is cooking', 'leftovers of leftovers', 'something with peas', 'pizza but with plates'];
var YAY = PS.ru ? ['ужинать!', 'быстро', 'мама заметила', 'красота', 'вилки ровно'] : ['dinner!', 'fast', 'mom noticed', 'nice', 'the forks are straight'];
var REC = [['danny', 14, G.dt(2003, 9, 27)], ['static86', 11, G.dt(2003, 9, 27)], ['~*AsHLeY*~', 10, G.dt(2003, 10, 4)], ['jess', 8, G.dt(2003, 10, 4)], ['SLAYER', 2, G.dt(2003, 10, 4)]];
PS.init.g_table = function (sc) {
  var g, night, left, pat, put, held, hx, hy, drag, px0, py0, pops, fly, doneT, jig, moved, need, combo, wood = new Image(), wp, clinks, warn, R = G.rec('table'); wood.src = PS.root + 'img/t/wood.gif';
  function begin(gg) { g = gg; night = 1; left = 30; pops = []; fly = []; held = null; combo = 0; jig = 0; clinks = 0; warn = 0; hx = 240; hy = 340; deal(); }
  function deal() {
    var it = ['plate', 'fork'], sl; if (night > 1) it.push('knife'); if (night > 2) it.push('cup'); if (night > 3) it.push('nap'); if (night > 4) it.push('spoon'); if (night > 6 && Math.random() < .5) it.push('bowl');
    sl = { plate: 'C', fork: 'L1', knife: 'R1', cup: 'TR', nap: 'L2', spoon: 'R2', bowl: 'B' };
    if (night > 3) { var a = ['L1', 'R1', 'L2', 'R2'], tb = ['TL', 'TR']; if (night > 5 || Math.random() < .6) { a = PS.shuffle(a); var j = 0; ['fork', 'knife', 'nap', 'spoon'].forEach(function (n) { if (it.indexOf(n) >= 0) sl[n] = a[j++]; }); sl.cup = PS.pick(tb); } }
    pat = {}; it.forEach(function (n) { pat[sl[n]] = n; }); need = it; put = [{}, {}, {}]; doneT = 0; held = null; hud();
  }
  function hud() { g.score(T('night ', 'вечер ') + night); }
  function count(n) { var c = 0; put.forEach(function (p) { for (var k in p) if (p[k] === n) c++; }); return c; }
  function stock(n) { return need.indexOf(n) < 0 ? 0 : (n === 'plate' ? 4 : PLACES) - count(n); }
  function pop(s, x, y, c) { pops.push({ s: s, x: x, y: y, c: c, t: 0 }); }
  function pick(n, x, y) {
    if (doneT || !n) return; var st = stock(n); if (st <= 0) return;
    if (n === 'plate' && st === 1) { jig = .3; clinks++; G.snd('key', .2, .55, .2); return; }
    held = n; hx = x; hy = y; px0 = x; py0 = y; moved = 0; G.snd('key', .18, n === 'plate' || n === 'bowl' ? .9 : 1.6, .2);
  }
  function near(x, y) { var b = null, bd = 9999; PX.forEach(function (cx, i) { if (Math.abs(x - cx) > 82 || Math.abs(y - PY) > 86) return; for (var s in SL) { if ((s === 'B') !== (held === 'bowl') && (s === 'B' || s === 'C')) continue; var d = Math.hypot(x - cx - SL[s][0], (y - PY - SL[s][1]) * (s[0] === 'L' || s[0] === 'R' ? .55 : 1)); if (d < bd && d < 46) { bd = d; b = [i, s]; } } }); return b; }
  function place(x, y) {
    var b = near(x, y); if (!b) return false; var i = b[0], s = b[1]; if (put[i][s]) { G.snd('key', .12, .7); return true; }
    if (pat[s] === held) { put[i][s] = held; combo++; G.snd('knock2', .2, held === 'plate' || held === 'bowl' ? 1.4 : 2.1, .1); G.snd('key', .16, 1 + Math.min(12, combo) * .06, .25); pop(' ', 0, 0, '#fff'); check(); return true; }
    combo = 0; left -= 1.5; fly.push({ n: held, x: x, y: y, t: 0 }); g.shake(3); G.snd('err', .16, 1.3, .2); pop('-1.5', x, y - 20, '#f55'); held = null; return true;
  }
  function check() { var ok = put.every(function (p) { for (var s in pat) if (!p[s]) return false; return true; }); if (!ok) return; held = null; doneT = .01; var add = Math.max(4.5, 8 + need.length * 1.25 - night * .5); left = Math.min(45, left + add); pop('+' + add.toFixed(0) + T(' sec', ' сек'), 240, 128, '#6f6'); pop(PS.pick(YAY), 240, 262, '#ff0'); G.snd('ding', .3, 1.2); }
  function table() { var a = REC.slice(); if (R.p) { var m = [G.me(), R.p, G.day(R.d)]; m.me = 1; a.push(m); } a.sort(function (p, q) { return q[1] - p[1]; }); a.unshift([T('mom', 'мама'), T('all of them', 'все'), '']); G.table([T('who', 'кто'), T('nights', 'вечеров'), ''], a); }
  function end() { var n = night - 1, nb = n > (R.p || 0); held = null; R.n++; if (nb) { R.p = n; R.d = Date.now(); } PS.save(); table(); G.snd('bell', .3, 1, 1); g.over([T('DINNER IS READY', 'УЖИН ГОТОВ'), T('tables set: ', 'накрыто столов: ') + n, nb && R.n > 1 ? T('that is your best', 'это твой рекорд') : n > 10 ? T('you can come over on thursdays', 'приходи к нам по четвергам') : T('the table is not', 'а стол нет')]); }
  function step(gg, dt) {
    if (jig > 0) jig -= dt; pops = pops.filter(function (p) { p.t += dt; return p.t < 1.1; }); fly = fly.filter(function (f) { f.t += dt; return f.t < .45; });
    if (doneT) { doneT += dt; if (doneT > .95) { night++; deal(); G.snd('swing', .12, 1.6, .3); } return; }
    left -= dt; if (left < 6 && Math.floor(left) !== warn) { warn = Math.floor(left); G.snd('clock', .25, 1, .15); } if (left <= 0) { left = 0; end(); }
  }
  function spr(x, n, cx, cy, k, sh) { var s = IT[n], w = s[0] * (k || 1), h = s[1] * (k || 1), m = G.img('tb_' + n); if (sh) { x.fillStyle = 'rgba(0,0,0,.28)'; if (n === 'plate' || n === 'bowl' || n === 'cup') { x.beginPath(); x.arc(cx + sh, cy + sh, w / 2, 0, 7); x.fill(); } else x.fillRect(Math.round(cx - w / 2 + sh), Math.round(cy - h / 2 + sh), w, h); } if (m.naturalWidth) x.drawImage(m, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h); }
  function draw(gg, x) {
    if (!wp && wood.naturalWidth) wp = x.createPattern(wood, 'repeat'); x.fillStyle = wp || '#8a5a2a'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(60,25,0,.28)'; for (var i = 0; i < 6; i++) x.fillRect(0, i * 52 + 40, W, 1);
    /* бумажка с холодильника */
    x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(150, 7, 186, 112); x.fillStyle = '#fffef0'; x.fillRect(146, 3, 186, 112); x.fillStyle = '#bcd'; for (i = 0; i < 6; i++) x.fillRect(146, 24 + i * 16, 186, 1); G.txt(x, NAMES[(night - 1) % NAMES.length], 239, 17, 'b', '#a22', 'center', 0);
    var o = ['C', 'L1', 'L2', 'R1', 'R2', 'TL', 'TR', 'B']; o.forEach(function (s) { if (pat[s]) spr(x, pat[s], 239 + SL[s][0] * .92, 72 + SL[s][1] * .8, .72); });
    /* время */
    x.fillStyle = '#000'; x.fillRect(8, 8, 128, 20); x.fillStyle = left < 6 ? '#f33' : left < 12 ? '#fc0' : '#3c3'; x.fillRect(10, 10, Math.max(0, Math.min(124, left / 45 * 124)), 16); G.txt(x, T('dinner in', 'ужин через'), 10, 44, 's', '#fff'); G.txt(x, G.clk(Math.max(0, left), 0), 134, 46, 'M', left < 6 ? '#f66' : '#ff0', 'right');
    G.txt(x, T('tables set', 'накрыто'), 346, 24, 's', '#fff'); G.txt(x, String(night - 1), 470, 30, 'h', '#ff0', 'right');
    /* три места */
    PX.forEach(function (cx, i) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(cx - 73, PY - 65, 152, 134); x.fillStyle = ['#2f5d8a', '#7a3340', '#3d7048'][i]; x.fillRect(cx - 76, PY - 68, 152, 134); x.fillStyle = 'rgba(255,255,255,.10)'; for (var k = 0; k < 17; k++) x.fillRect(cx - 76, PY - 68 + k * 8, 152, 3); x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 1; x.strokeRect(cx - 72.5, PY - 64.5, 145, 127);
      var up = doneT > .45 ? (doneT - .45) * 900 : 0; o.forEach(function (s) { var n = put[i][s]; if (n) spr(x, n, cx + SL[s][0], PY + SL[s][1] - up, 1, up ? 0 : 2); }); });
    /* ящик */
    x.fillStyle = '#5a3414'; x.fillRect(0, TY - 6, W, H - TY + 6); x.fillStyle = '#8a5a30'; x.fillRect(0, TY - 6, W, 3);
    ORD.forEach(function (n, i) { var l = 3 + i * TW, c = stock(n), k; x.fillStyle = '#3a200c'; x.fillRect(l, TY, TW - 4, 72); x.fillStyle = '#24140a'; x.fillRect(l, TY, TW - 4, 3); if (held === n) c--; for (k = 0; k < c; k++) { var j = n === 'plate' && c === 1 && jig > 0 ? Math.round(Math.sin(jig * 60) * 1.4) : 0; if (n === 'plate' || n === 'bowl') spr(x, n, l + 32 + j, TY + 42 - k * 4, n === 'plate' ? .8 : .95, k ? 0 : 1); else if (n === 'cup') spr(x, n, l + 32, TY + 42 - k * 7, 1); else spr(x, n, l + 32 + (k - 1) * (n === 'nap' ? 7 : 16), TY + 37, n === 'nap' ? 1 : .95); } });
    /* тень на месте, куда ляжет */
    if (held && !doneT) { var hh = hy - (drag === 't' ? 26 : 0), b = near(hx, hh); if (b && !put[b[0]][b[1]]) { x.globalAlpha = .35; spr(x, held, PX[b[0]] + SL[b[1]][0], PY + SL[b[1]][1], 1); x.globalAlpha = 1; } spr(x, held, hx, hh, 1.08, 6); }
    fly.forEach(function (f) { var q = f.t / .45, i = ORD.indexOf(f.n); x.save(); x.translate(f.x + (35 + i * TW - f.x) * q, f.y + (TY + 36 - f.y) * q - Math.sin(q * 3.14) * 60); x.rotate(q * 9); spr(x, f.n, 0, 0, 1); x.restore(); });
    pops.forEach(function (p) { G.txt(x, p.s, p.x, p.y - p.t * 22, 'h', p.c, 'center'); });
  }
  function tray(x, y) { return y > TY - 8 ? ORD[Math.max(0, Math.min(6, Math.floor((x - 1) / TW)))] : null; }
  g = G.stage(sc, { w: W, h: H, title: T('SET THE TABLE', 'НАКРОЙ НА СТОЛ'), load: ORD.map(function (n) { return 'tb_' + n; }), ready: function (gg) { begin(gg); table(); }, start: begin, step: step, draw: draw,
    paused: function (gg, p) { if (p) { held = null; drag = 0; } },
    key: function (gg, k, d) { var m = /^Digit([1-7])$/.exec(k); if (d && m) { held = null; pick(ORD[m[1] - 1], hx, hy); drag = 0; } },
    move: function (gg, x, y) { hx = x; hy = y; if (drag && held && Math.hypot(x - px0, y - py0) > 12) moved = 1; },
    down: function (gg, x, y, e) { hx = x; hy = y; if (doneT) return; var n = tray(x, y); if (n) { held = null; pick(n, x, y); drag = held ? (e.pointerType === 'touch' ? 't' : 'm') : 0; return; } drag = 0; if (held) { var h = held; if (place(x, y)) { if (held && stockLeft(h) <= 0) held = null; } } },
    up: function (gg, x, y) { if (!drag) return; var tt = drag === 't'; drag = 0; if (!held || !moved) return; hx = x; hy = y - (tt ? 26 : 0); if (tray(x, y)) { held = null; return; } place(hx, hy); held = null; } });
  function stockLeft(n) { var c = 0; put.forEach(function (p) { for (var s in pat) if (pat[s] === n && !p[s]) c++; }); return c; }
};
});
