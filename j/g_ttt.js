/* g_ttt.js -- TICTAC.EXE. it knows every game there is (255,168). you can tie it. you can not beat it. static86, 12/2002 */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, G = PS.g, T = PS.t;
var LN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
var REC = [[['danny', 15, G.dt(2002, 12, 27)], ['static86', 5, G.dt(2002, 12, 26)], ['jess', 5, G.dt(2003, 1, 5)], ['ShadowHunter', 5, G.dt(2003, 1, 11)], ['SLAYER', 2, G.dt(2003, 1, 11)]],
  [['danny', 15, G.dt(2002, 12, 28)], ['static86', 5, G.dt(2002, 12, 28)], ['jess', 4, G.dt(2003, 1, 6)], ['~*AsHLeY*~', 3, G.dt(2003, 1, 18)]],
  [['danny', 15, G.dt(2003, 2, 1)], ['jess', 7, G.dt(2003, 2, 9)], ['static86', 6, G.dt(2003, 2, 2)], ['N00bMaster', 1, G.dt(2003, 2, 8)]]];
function line(b, p) { for (var i = 0; i < 8; i++) if (b[LN[i][0]] === p && b[LN[i][1]] === p && b[LN[i][2]] === p) return LN[i]; return null; }
PS.init.g_ttt = function (sc) {
  var g, b, ord, turn, pts, no, busy, gift, gifts, moves, marks, ghosts, endT, winL, tally, res, memo = {}, R = G.rec('ttt'), OX = 150, OY = 62, Q = 84, hov = -1, first, run = 0;
  R.b = R.b || {};
  /* 1 = гость (крестик), 2 = программа. счёт с точки зрения программы */
  function val(b, p, d) {   /* обычная и наоборот: перебор до конца */
    var k = g.lv + b.join('') + p; if (k in memo) return memo[k]; var o = 3 - p, l = line(b, o), v; if (l) v = (o === 2 ? 1 : -1) * (g.lv === 1 ? -1 : 1) * (10 - d);
    else { var f = [], i; for (i = 0; i < 9; i++) if (!b[i]) f.push(i); if (!f.length) v = 0; else { v = p === 2 ? -99 : 99; f.forEach(function (i) { b[i] = p; var q = val(b, o, d + 1); b[i] = 0; v = p === 2 ? Math.max(v, q) : Math.min(v, q); }); } } return memo[k] = v;
  }
  function put(b, od, i, p) { var n = b.slice(), o = [null, od[1].slice(), od[2].slice()]; n[i] = p; o[p].push(i); if (o[p].length > 3) n[o[p].shift()] = 0; return [n, o]; }
  function era(b, od, p, d, a, z) {   /* правила дэнни: вперёд на несколько ходов */
    if (line(b, 3 - p)) return (3 - p === 2 ? 1 : -1) * (20 - d); if (d >= 6) return 0; var v = p === 2 ? -99 : 99;
    for (var i = 0; i < 9; i++) if (!b[i]) { var n = put(b, od, i, p), q = era(n[0], n[1], 3 - p, d + 1, a, z); if (p === 2) { v = Math.max(v, q); a = Math.max(a, v); } else { v = Math.min(v, q); z = Math.min(z, v); } if (a >= z) break; } return v;
  }
  function think() {
    var l = []; for (var i = 0; i < 9; i++) if (!b[i]) { var v; if (g.lv === 2) { var n = put(b, ord, i, 2); v = era(n[0], n[1], 1, 1, -99, 99); } else { b[i] = 2; v = val(b, 1, 1); b[i] = 0; } l.push([i, v]); }
    var hi = Math.max.apply(null, l.map(function (m) { return m[1]; })), lo = Math.min.apply(null, l.map(function (m) { return m[1]; })), lose = l.filter(function (m) { return m[1] < 0; });
    if (gift && !gift.used && lose.length && hi <= 0 && moves >= (g.lv === 2 ? 5 : 1)) { gift.used = 1; var soft = lose.filter(function (m) { return m[1] === lo; }); return [PS.pick(soft)[0], 1]; }
    return [PS.pick(l.filter(function (m) { return m[1] === hi; }))[0], 0];
  }
  /* рука: у программы круг ровный. */
  function strokes(i, p, soft) {
    var cx = OX + (i % 3) * Q + Q / 2, cy = OY + Math.floor(i / 3) * Q + Q / 2, s = [], k, a; function j(n) { return PS.rand(-n, n); }
    if (p === 1) { [[-1, -1, 1, 1], [1, -1, -1, 1]].forEach(function (d) { var l = [], r = 24 + j(3), bx = j(5), by = j(5), ox = j(3), oy = j(3); for (k = 0; k <= 12; k++) { var t = k / 12, m = Math.sin(t * Math.PI); l.push([cx + ox + d[0] * r + (d[2] - d[0]) * r * t + bx * m, cy + oy + d[1] * r + (d[3] - d[1]) * r * t + by * m]); } s.push(l); }); return s; }
    var l = []; if (!soft) { for (k = 0; k <= 32; k++) { a = -Math.PI / 2 + k / 32 * Math.PI * 2; l.push([cx + Math.cos(a) * 25, cy + Math.sin(a) * 25]); } }
    else { var r1 = 21 + j(2), sq = .86 + j(.05), dr = PS.rand(4, 8), ox = j(4), oy = j(4), a0 = Math.PI * .35; for (k = 0; k <= 34; k++) { a = a0 + k / 32 * Math.PI * 2; var rr = r1 + dr * k / 34 + Math.sin(a * 2.3) * 1.6; l.push([cx + ox + Math.cos(a) * rr * sq, cy + oy + Math.sin(a) * rr]); } }
    s.push(l); return s;
  }
  function place(i, p, soft) {
    if (g.lv === 2) { var n = put(b, ord, i, p); if (ord[p].length > 2) { var old = ord[p][0]; marks.forEach(function (m) { if (m.i === old && !m.gone) m.gone = g.t; }); G.snd('scrape', .1, 1.9, .3, 6); } b = n[0]; ord = n[1]; } else { b[i] = p; ord[p].push(i); }
    moves++; marks.push({ i: i, p: p, s: strokes(i, p, soft), t: g.t, d: soft ? .8 : p === 1 ? .28 : .3, gone: 0 }); G.snd('scrape', .16, p === 1 ? 2.8 : soft ? 1.7 : 2.4, soft ? .7 : .26, PS.rand(.2, 8));
    var l = line(b, p); if (l) return finish(g.lv === 1 ? 3 - p : p, l); if (g.lv === 2 ? moves >= 40 : b.every(Boolean)) return finish(0); turn = 3 - p; if (turn === 2) cpu();
  }
  function cpu() {
    busy = true; var id = run, m = think(), wait = m[1] ? 1900 : PS.rand(420, 760); G.say(m[1] ? '&gt; ...' : T('&gt; checked ', '&gt; проверил ') + PS.pick(['1,284', '5,760', '15,120', '3,024', '720', '40,320']) + T(' games. my move.', ' партий. хожу.'));
    (function go() { sc.to(function () { if (id !== run) return; if (g.st === 'pause') return go(); if (g.st !== 'run' || endT) return; busy = false; place(m[0], 2, m[1]); if (!endT) sc.to(function () { if (turn === 1 && !endT) G.say(T('&gt; your move.', '&gt; твой ход.')); }, 500); }, wait); })();
  }
  function finish(w, l) {
    winL = l || null; endT = g.t; res = w; tally[w]++; pts += w === 1 ? 3 : w === 0 ? 1 : 0; hud(); turn = 0;
    sc.to(function () { if (w === 1) G.snd('ding', .4, 1.5); else if (w === 2) G.snd('err', .25, 1.1, .4); }, 380);
    G.say(w === 1 ? T('&gt; you win. that is not supposed to happen.', '&gt; ты выиграл. так быть не должно.') : w === 2 ? T('&gt; I win.', '&gt; я выиграл.') : T('&gt; tie.', '&gt; ничья.'));
  }
  function hud() { g.score(T('game ', 'партия ') + no + T(' of 5 &nbsp; points: ', ' из 5 &nbsp; очков: ') + pts); }
  function game() {
    b = [0, 0, 0, 0, 0, 0, 0, 0, 0]; ord = [null, [], []]; marks = []; moves = 0; endT = 0; winL = null; busy = false; res = -1; first = no % 2 ? 1 : 2; turn = first; gift = null;
    /* программа не поддаётся. такого кода тут нет */
    if (gifts < 2 && (Math.random() < .42 || (no === 4 && !gifts))) { gift = {}; gifts++; }
    hud(); if (turn === 2) cpu(); else G.say(T('&gt; you are X. your move.', '&gt; ты крестик. ходи.'));
  }
  function over() { var m = R.b[g.lv], nb = pts > 0 && (!m || pts > m.p); R.n++; if (nb) R.b[g.lv] = { p: pts, d: Date.now() }; PS.save(); table(); g.over([pts + T(pts === 1 ? ' POINT' : ' POINTS', PS.ru && (pts % 10 === 1 && pts !== 11) ? ' ОЧКО' : pts % 10 > 1 && pts % 10 < 5 && (pts < 10 || pts > 20) ? ' ОЧКА' : ' ОЧКОВ'), T('won ', 'побед ') + tally[1] + T(', tied ', ', ничьих ') + tally[0] + T(', lost ', ', проиграно ') + tally[2], nb ? T('your best so far!', 'твой рекорд!') : T('win = 3, tie = 1', 'победа = 3, ничья = 1')]); }
  function table() { var a = REC[g ? g.lv : 0].map(function (r) { return r.slice(); }), m = R.b[g ? g.lv : 0]; if (m) { var me = [G.me(), m.p, G.day(m.d)]; me.me = 1; a.push(me); } a.sort(function (p, q) { return q[1] - p[1]; }); G.table([T('who', 'кто'), T('points', 'очков'), ''], a); }
  function begin(gg) { g = gg; run++; pts = 0; no = 1; gifts = 0; ghosts = []; tally = [0, 0, 0]; b = [0, 0, 0, 0, 0, 0, 0, 0, 0]; marks = []; endT = 0; winL = null; turn = 0; busy = true; ord = [null, [], []]; hud(); }
  function pen(x, s, k, col, w) { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; s.forEach(function (l, q) { var f = Math.max(0, Math.min(1, k * s.length - q)), n = Math.floor(f * (l.length - 1)); if (f <= 0) return; x.beginPath(); x.moveTo(l[0][0], l[0][1]); for (var i = 1; i <= n; i++) x.lineTo(l[i][0], l[i][1]); x.stroke(); }); }
  var grid = [0, 1, 2, 3].map(function (i) { var l = []; for (var k = 0; k <= 16; k++) { var t = k / 16, w = Math.sin(k * 1.7 + i * 5) * 1.3; l.push(i < 2 ? [OX + Q * (i + 1) + w, OY - 6 + (Q * 3 + 14) * t] : [OX - 8 + (Q * 3 + 14) * t, OY + Q * (i - 1) + w]); } return l; });
  function draw(gg, x) {
    var p = G.img('paper'); if (p.naturalWidth) x.drawImage(p, 0, 0); else { x.fillStyle = '#fff'; x.fillRect(0, 0, 480, 340); }
    ghosts.forEach(function (s) { x.globalAlpha = .07; pen(x, s, 1, '#223', 4); }); x.globalAlpha = 1; pen(x, grid, 9, '#23309a', 3);
    G.txt(x, [T('regular', 'обычные'), T('backwards: 3 in a row LOSES', 'наоборот: три в ряд ПРОИГРАЛ'), T('danny rules: only 3 marks each', 'правила дэнни: только 3 знака у каждого')][g.lv], 276, 30, 'c', '#23309a', 'center', 0);
    if (g.lv === 2 && !endT) [1, 2].forEach(function (q) { if (ord[q].length === 3) marks.forEach(function (m) { if (!m.gone && m.i === ord[q][0]) m.dim = 1; }); });
    marks.forEach(function (m) { var a = m.gone ? 1 - (g.t - m.gone) / .35 : m.dim ? .38 : 1; if (a <= .07) a = m.gone ? .07 : a; x.globalAlpha = Math.max(.07, a); pen(x, m.s, g.st === 'over' ? 1 : (g.t - m.t) / m.d, m.p === 1 ? '#c21c1c' : '#1a1a2a', 4); }); x.globalAlpha = 1;
    if (hov >= 0 && turn === 1 && !busy && b[hov] === 0 && g.st === 'run') { x.strokeStyle = '#d99'; x.lineWidth = 1; x.strokeRect(OX + (hov % 3) * Q + 8.5, OY + Math.floor(hov / 3) * Q + 8.5, Q - 17, Q - 17); }
    if (winL && g.t - endT > .3) { var c = function (i) { return [OX + (i % 3) * Q + Q / 2, OY + Math.floor(i / 3) * Q + Q / 2]; }, A = c(winL[0]), B = c(winL[2]), k = Math.min(1, (g.t - endT - .3) / .3), dx = (B[0] - A[0]) * .16, dy = (B[1] - A[1]) * .16; x.strokeStyle = '#2a8a2a'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(A[0] - dx, A[1] - dy); x.lineTo(A[0] - dx + (B[0] - A[0] + 2 * dx) * k, A[1] - dy + (B[1] - A[1] + 2 * dy) * k); x.stroke(); }
    /* палочки на полях */
    [[T('you', 'ты'), 1], [T('it', 'она'), 2], [T('tie', 'ничья'), 0]].forEach(function (t, i) { var y = 96 + i * 76; G.txt(x, t[0], 72, y, 'c', '#444', 'left', 0); x.strokeStyle = '#333'; x.lineWidth = 2; for (var k = 0; k < tally[t[1]]; k++) { x.beginPath(); if (k === 4) { x.moveTo(70, y + 26); x.lineTo(108, y + 12); } else { x.moveTo(76 + k * 8, y + 8 + k % 2); x.lineTo(74 + k * 8 + k % 3, y + 28); } x.stroke(); } });
    G.txt(x, no + '/5', 446, 326, 'c', '#888', 'center', 0);
  }
  function cellAt(x, y) { var i = Math.floor((x - OX) / Q), j = Math.floor((y - OY) / Q); return i >= 0 && j >= 0 && i < 3 && j < 3 ? j * 3 + i : -1; }
  function me(i) { if (turn !== 1 || busy || endT || i < 0) return; if (b[i]) { G.snd('err', .15, 1.6, .15); return; } place(i, 1); }
  g = G.stage(sc, {
    w: 480, h: 340, title: 'TICTAC.EXE', lv: [T('REGULAR', 'ОБЫЧНЫЕ'), T('BACKWARDS', 'НАОБОРОТ'), T('DANNY RULES', 'ПРАВИЛА ДЭННИ')], load: ['paper'],
    ready: function (gg) { begin(gg); table(); }, level: function (gg) { memo = {}; begin(gg); table(); G.say(''); }, start: function (gg) { begin(gg); game(); },
    step: function (gg, dt) { if (endT && g.t - endT > 1.9) { if (no >= 5) return over(); marks.forEach(function (m) { if (!m.gone) ghosts.push(m.s); }); no++; G.snd('scrape', .12, 1.6, .6, 3); game(); } },
    down: function (gg, x, y) { hov = -1; me(cellAt(x, y)); }, move: function (gg, x, y, e) { if (e.pointerType === 'mouse') hov = cellAt(x, y); },
    key: function (gg, k, d) { if (!d) return; var m = /^(?:Numpad|Digit)([1-9])$/.exec(k); if (m) { var n = +m[1] - 1; me(/^Num/.test(k) ? (2 - Math.floor(n / 3)) * 3 + n % 3 : n); return; } var v = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[k]; if (v) { if (hov < 0) hov = 4; else if (Math.abs(v) === 1) hov = Math.floor(hov / 3) * 3 + (hov % 3 + v + 3) % 3; else hov = (hov + v + 9) % 9; } if (k === 'Space' || k === 'Enter') me(hov); },
    draw: draw
  });
  G.tttTest = { b: function () { return b; }, turn: function () { return turn === 1 && !busy; }, me: me, pts: function () { return pts; }, no: function () { return no; }, gift: function () { return gift; } };
};
});
