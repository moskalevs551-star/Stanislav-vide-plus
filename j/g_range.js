/* g_range.js -- MIDWAY. like the one by the Blue Streak where the rifle pulls left. mine doesn't. static86, 7/2003
   eleven ducks on the chain. DUCKS = 11. */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, G = PS.g, T = PS.t, W = 480, H = 330;
var DUCKS = 11, GAP = 62, LOOP = (DUCKS + 1) * GAP, SGAP = 52, SN = 13, SLOOP = SN * SGAP;
var LV = [{ v: 46, s: 58, up: 1.9, t: [3.4, 5.5] }, { v: 70, s: 88, up: 1.45, t: [2.8, 4.6] }, { v: 98, s: 124, up: 1.05, t: [2.2, 3.8] }];
var PRIZE = [[0, 'nothing', 'ничего'], [250, 'a sticker', 'наклейка'], [600, 'a whistle', 'свисток'], [1000, 'a mirror with a wolf on it', 'зеркало с волком'], [1500, 'an inflatable hammer', 'надувной молоток'], [2200, 'THE BIG ONE', 'САМЫЙ БОЛЬШОЙ ПРИЗ']];
var REC = [[['SLAYER', 2470, G.dt(2003, 7, 26)], ['static86', 2220, G.dt(2003, 7, 24)], ['danny', 1870, G.dt(2003, 7, 25)], ['jess', 1450, G.dt(2003, 8, 9)], ['~*AsHLeY*~', 935, G.dt(2003, 8, 9)]],
  [['SLAYER', 2130, G.dt(2003, 7, 26)], ['danny', 1945, G.dt(2003, 8, 1)], ['static86', 1760, G.dt(2003, 7, 27)], ['ShadowHunter', 1105, G.dt(2003, 8, 16)]],
  [['danny', 1680, G.dt(2003, 8, 3)], ['SLAYER', 1595, G.dt(2003, 8, 2)], ['static86', 1370, G.dt(2003, 8, 3)]]];
PS.init.g_range = function (sc) {
  var g, L, sco, combo, best, left, ammo, rel, off, soff, ducks, small, shelf, tgt, nextT, bits, pops, holes, ax = 240, ay = 170, touch = false, hits, shots, lastS, kick = 0, R = G.rec('range');
  R.b = R.b || {};
  function begin(gg, lv) {
    g = gg; L = LV[lv]; sco = 0; combo = 0; best = 0; left = 60; ammo = 5; rel = 0; off = 0; soff = 0; hits = shots = 0; bits = []; pops = []; holes = []; tgt = null; nextT = 3; lastS = 99; kick = 0;
    ducks = []; for (var i = 0; i <= DUCKS; i++) ducks.push({ d: 0, b: i === DUCKS }); small = []; for (i = 0; i < SN; i++) small.push({ d: 0 });
    shelf = []; for (i = 0; i < 9; i++) shelf.push({ k: i % 3 === 1 ? 'c' : 'b', n: i % 3, d: 0, x: 44 + i * 49 }); hud();
  }
  function speed() { return left > 40 ? 1 : left > 20 ? 1.28 : 1.6; }
  function hud() { g.score(T('score: ', 'очки: ') + sco + (combo > 4 ? ' &nbsp; x' + mult() : '')); }
  function mult() { return combo >= 15 ? 4 : combo >= 10 ? 3 : combo >= 5 ? 2 : 1; }
  /* большие утки плывут вправо, маленькие влево */
  function dx(i) { return ((i * GAP + off) % LOOP + LOOP) % LOOP - 60; }
  function sx(i) { return ((i * SGAP - soff) % SLOOP + SLOOP) % SLOOP - 40; }
  function dy(i) { return 232 + Math.sin(g.t * 2.4 + i * 1.3) * 3; }
  function sy(i) { return 88 + Math.sin(g.t * 2.9 + i) * 2; }
  function score(p, x, y) { hits++; combo++; best = Math.max(best, combo); var v = p * mult(); sco += v; pops.push({ x: x, y: y, s: '+' + v, t: 0 }); if (combo === 5 || combo === 10 || combo === 15) { pops.push({ x: 240, y: 60, s: 'x' + mult() + '!!', t: 0, big: 1 }); G.snd('ding', .35, 1.9); } hud(); }
  function burst(x, y, cols, n, s) { while (n--) bits.push({ x: x, y: y, vx: PS.rand(-s, s), vy: PS.rand(-s * 1.4, s * .3), c: PS.pick(cols), t: PS.rand(.3, .8), z: PS.ri(2, 4) }); }
  function shoot(x, y) {
    if (rel > 0) return; if (ammo <= 0) { reload(); return; } ammo--; shots++; kick = 1; G.snd('slam2', .3, 2.3, .16); if (y > 292) { combo = 0; hud(); if (!ammo) reload(); return; }
    var i, d;
    if (tgt && Math.pow(x - tgt.x, 2) + Math.pow(y - tgt.y, 2) < 230) { score(50, tgt.x, tgt.y - 14); burst(tgt.x, tgt.y, ['#f00', '#fff'], 12, 130); tgt = null; nextT = PS.rand(L.t[0], L.t[1]); G.snd('bell', .3, 1.8, .5); return fin(); }
    for (i = 0; i <= DUCKS; i++) { d = ducks[i]; var X = dx(i), Y = dy(i); if (!d.d && x > X + 3 && x < X + 39 && y > Y + 1 && y < Y + 36) { if (d.b) return fin(); d.d = g.t; score(10, X + 21, Y); burst(X + 21, Y + 16, ['#fd0', '#fe8'], 6, 80); G.snd('knock2', .4, 2.2, .1); G.snd('key', .2, 1.7, .12); return fin(); } }
    for (i = 0; i < shelf.length; i++) { d = shelf[i]; if (d.d) continue; if (d.k === 'b' && x > d.x - 8 && x < d.x + 8 && y > 148 && y < 192) { d.d = g.t; score(15, d.x, 146); burst(d.x, 172, d.n ? ['#5ab', '#bfe', '#fff'] : ['#153', '#4a7', '#fff'], 16, 150); G.snd('glass', .35, 1.15 + Math.random() * .25, .9); return fin(); } if (d.k === 'c' && x > d.x - 13 && x < d.x + 13 && y > 157 && y < 193) { d.d = g.t; d.vx = (d.x - x) * 9 + PS.rand(-20, 20); d.y = 0; score(20, d.x, 150); G.snd('floppy', .5, 1.6, .16, 1); return fin(); } }
    for (i = 0; i < SN; i++) { d = small[i]; X = sx(i); Y = sy(i); if (!d.d && x > X && x < X + 30 && y > Y - 1 && y < Y + 27) { d.d = g.t; score(25, X + 15, Y); burst(X + 15, Y + 12, ['#fd0', '#fe8'], 5, 70); G.snd('knock2', .3, 2.8, .08); G.snd('key', .2, 2.1, .1); return fin(); } }
    combo = 0; hud(); holes.push({ x: x, y: y, t: 0 }); fin();
  }
  function fin() { if (!ammo) reload(); }
  function reload() { if (rel <= 0 && ammo < 5) { rel = .75; G.snd('clamp', .25, 1.6, .4); } }
  function done() {
    var m = R.b[g.lv], nb = sco > 0 && (!m || sco > m.p), p = PRIZE[0]; PRIZE.forEach(function (q) { if (sco >= q[0]) p = q; }); R.n++; if (nb) R.b[g.lv] = { p: sco, d: Date.now() }; R.pz = Math.max(R.pz || 0, PRIZE.indexOf(p)); PS.save(); table(); G.snd('bell', .4, 1, 2.4); if (sco > 1400) G.snd('cheer', .3, 1, 3);
    G.say(T('you win: ', 'твой приз: ') + '<b style="color:#ff0">' + T(p[1], p[2]) + '</b>'); g.over([T('TIME!!', 'ВРЕМЯ!!'), T('score ', 'очки ') + sco + T(', hit ', ', попал ') + (shots ? Math.round(hits / shots * 100) : 0) + '%', nb ? T('your best so far!', 'твой рекорд!') : T('longest streak: ', 'подряд: ') + best]);
  }
  function table() { var a = REC[g ? g.lv : 0].map(function (r) { return r.slice(); }), m = R.b[g ? g.lv : 0]; if (m) { var me = [G.me(), m.p, G.day(m.d)]; me.me = 1; a.push(me); } a.sort(function (p, q) { return q[1] - p[1]; }); G.table([T('who', 'кто'), T('score', 'очки'), ''], a); }
  function wave(x, y, h, c1, c2, sh) { x.fillStyle = c1; for (var i = -1; i < 17; i++) { var X = Math.round(i * 32 + ((sh % 32) + 32) % 32); [[0, 6], [4, 3], [8, 1], [12, 0], [20, 1], [24, 3], [28, 6]].forEach(function (s, k, a) { x.fillRect(X + s[0], y + s[1], (k + 1 < a.length ? a[k + 1][0] : 32) - s[0], h - s[1]); }); } x.fillStyle = c2; for (i = -1; i < 17; i++) { X = Math.round(i * 32 + ((sh % 32) + 32) % 32); x.fillRect(X + 12, y, 8, 2); x.fillRect(X + 8, y + 1, 4, 2); x.fillRect(X + 20, y + 1, 4, 2); } }
  function plank(x, y, h) { x.fillStyle = '#6b4220'; x.fillRect(0, y, W, h); x.fillStyle = '#9a6634'; x.fillRect(0, y, W, 2); x.fillStyle = '#3c230e'; x.fillRect(0, y + h - 2, W, 2); for (var i = 0; i < 14; i++) { x.fillStyle = '#5a3618'; x.fillRect((i * 71 + y * 3) % W, y + 3 + i * 5 % Math.max(1, h - 6), 34, 1); } }
  function draw(gg, x) {
    var b = G.img('bg_fair'), i, d, X, Y; x.fillStyle = '#0a0a1c'; x.fillRect(0, 0, W, H); if (b.naturalWidth) x.drawImage(b, 0, 60, 480, 180, 0, 20, 480, 180); G.spr(x, 'ferris', Math.floor(g.t * 3) % 4, 120, 340, 14);
    x.fillStyle = 'rgba(6,6,24,.35)'; x.fillRect(0, 20, W, 200);
    /* дальние утки */
    for (i = 0; i < SN; i++) { X = sx(i); d = small[i]; if (d.d && X < -36) d.d = 0; Y = sy(i); var f = d.d ? Math.min(1, (g.t - d.d) / .16) : 0; if (f < 1 && X > -34 && X < W + 4) { x.save(); x.translate(Math.round(X + 15), Math.round(Y + 27 + f * 4)); x.scale(-1, 1 - f * .92); G.spr(x, 'duck_s', 0, 30, -15, -27); x.restore(); } }
    wave(x, 110, 14, '#1c4fa8', '#5a92e8', -soff); plank(x, 122, 9);
    /* полка */
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 131, W, 62); shelf.forEach(function (d) { if (d.d && d.k === 'c' && g.t - d.d < 1) { var a = g.t - d.d; x.save(); x.translate(Math.round(d.x + d.vx * a), Math.round(175 - 190 * a + 520 * a * a)); x.rotate(a * 11 * (d.vx < 0 ? -1 : 1)); G.spr(x, 'can', 0, 24, -12, -17); x.restore(); } if (d.d) return; if (d.k === 'c') G.spr(x, 'can', 0, 24, d.x - 12, 159); else G.spr(x, 'bottles', d.n ? 2 : 0, 14, d.x - 7, 149); }); plank(x, 193, 12);
    if (tgt) { var k = Math.min(1, tgt.t / .12, (L.up - tgt.t) / .12); x.fillStyle = '#c9a06a'; x.fillRect(Math.round(tgt.x) - 2, Math.round(tgt.y), 4, 30); x.save(); x.translate(Math.round(tgt.x), Math.round(tgt.y)); x.scale(Math.max(.1, k), 1); G.spr(x, 'target', 0, 25, -12, -12); x.restore(); }
    /* ближние утки */
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 205, W, 80);
    for (i = 0; i <= DUCKS; i++) { X = dx(i); d = ducks[i]; if (d.d && X > W + 10) d.d = 0; Y = dy(i); f = d.d ? Math.min(1, (g.t - d.d) / .18) : 0; if (f < 1 && X < W + 8) { x.save(); x.translate(Math.round(X + 21), Math.round(Y + 38 + f * 5)); x.scale(1, 1 - f * .92); G.spr(x, d.b ? 'duck_b' : 'duck', 0, 42, -21, -38); x.restore(); } }
    wave(x, 262, 30, '#2460c8', '#7ab0ff', off); plank(x, 284, 46);
    holes.forEach(function (h) { x.fillStyle = h.t < .1 ? '#fff' : '#888'; var z = h.t < .1 ? 3 : 2 + h.t * 8; x.fillRect(Math.round(h.x - 1), Math.round(h.y - 1), 3, 3); if (h.t > .05) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (q) { x.fillRect(Math.round(h.x + q[0] * z), Math.round(h.y + q[1] * z), 2, 2); }); });
    bits.forEach(function (p) { x.fillStyle = p.c; x.fillRect(Math.round(p.x), Math.round(p.y), p.z, p.z); });
    /* навес и занавески */
    for (i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#f4ecd8' : '#c81414'; x.fillRect(i * 40, 0, 40, 22); x.fillRect(i * 40 + 3, 22, 34, 4); x.fillRect(i * 40 + 9, 26, 22, 3); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(i * 40, 0, 40, 4); }
    var bulbs = Math.floor(g.t * 2); for (i = 0; i < 24; i++) { x.fillStyle = (i + bulbs) % 3 ? '#a86' : '#ffd'; x.fillRect(8 + i * 20, 9, 5, 5); }
    /* прилавок */
    for (i = 0; i < 5; i++) { x.fillStyle = i < ammo ? '#c98d4a' : '#3a220e'; x.fillRect(16 + i * 16, 302, 10, 16); if (i < ammo) { x.fillStyle = '#e8b878'; x.fillRect(16 + i * 16, 302, 10, 3); x.fillStyle = '#8a5a26'; x.fillRect(24 + i * 16, 305, 2, 13); } }
    if (rel > 0) G.txt(x, T('loading corks...', 'заряжаю пробки...'), 110, 316, 's', '#fe8', 'left'); var s = Math.max(0, Math.ceil(left)); G.txt(x, G.clk(s, 0), 464, 317, 'h', s <= 10 && s % 2 ? '#f44' : '#ff0', 'right'); if (combo > 1) G.txt(x, combo + T(' in a row', ' подряд'), 300, 316, 'b', combo > 4 ? '#ff0' : '#fff', 'center');
    pops.forEach(function (p) { G.txt(x, p.s, Math.max(20, Math.min(460, p.x)), Math.max(44, p.y - p.t * 30), p.big ? 'h' : 'b', p.big ? '#ff0' : '#fff', 'center'); });
    if (g.st === 'run' && !touch) { X = Math.round(ax); Y = Math.round(ay - kick * 5); x.fillStyle = '#000'; [[-14, -1, 9, 3], [6, -1, 9, 3], [-1, -14, 3, 9], [-1, 6, 3, 9]].forEach(function (r) { x.fillRect(X + r[0] - 1, Y + r[1] - 1, r[2] + 2, r[3] + 2); }); x.fillStyle = rel > 0 ? '#999' : '#f22'; [[-14, 0, 9, 1], [6, 0, 9, 1], [0, -14, 1, 9], [0, 6, 1, 9], [0, 0, 1, 1]].forEach(function (r) { x.fillRect(X + r[0], Y + r[1], r[2], r[3]); }); }
  }
  g = G.stage(sc, {
    w: W, h: H, title: T('MIDWAY', 'ТИР'), lv: [T('EASY', 'ЛЕГКО'), T('NORMAL', 'НОРМ'), T('HARD', 'ЖЕСТЬ')], load: ['duck', 'duck_s', 'duck_b', 'bottles', 'can', 'target', 'ferris', 'bg_fair'],
    ready: function (gg) { begin(gg, 0); table(); }, level: function (gg, i) { begin(gg, i); table(); g.c.style.cursor = ''; G.say(''); }, start: function (gg, i) { begin(gg, i); G.say(''); g.c.style.cursor = 'none'; }, end: function () { g.c.style.cursor = ''; }, paused: function (gg, p) { g.c.style.cursor = p ? '' : 'none'; },
    step: function (gg, dt) {
      var v = speed(); off += L.v * v * dt; soff += L.s * v * dt; left -= dt; kick = Math.max(0, kick - dt * 8); if (rel > 0) { rel -= dt; if (rel <= 0) { ammo = 5; rel = 0; } }
      var a = 230 * dt; if (g.key('ArrowLeft')) ax -= a; if (g.key('ArrowRight')) ax += a; if (g.key('ArrowUp')) ay -= a; if (g.key('ArrowDown')) ay += a; if (g.key('ArrowLeft') || g.key('ArrowRight') || g.key('ArrowUp') || g.key('ArrowDown')) touch = false; ax = Math.max(4, Math.min(W - 4, ax)); ay = Math.max(30, Math.min(290, ay));
      shelf.forEach(function (d, i) { if (d.d && g.t - d.d > 2.6 + i % 3 * .7) { d.d = 0; d.n = PS.ri(0, 2); d.k = Math.random() < .35 ? 'c' : 'b'; } });
      if (tgt) { tgt.t += dt; tgt.x += tgt.v * dt; if (tgt.t > L.up) { tgt = null; nextT = PS.rand(L.t[0], L.t[1]); } } else { nextT -= dt; if (nextT <= 0) tgt = { x: PS.rand(50, 430), y: PS.pick([62, 70, 140, 218]), t: 0, v: g.lv ? PS.rand(-30, 30) * g.lv : 0 }; }
      bits = bits.filter(function (p) { p.t -= dt; p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t > 0; }); pops = pops.filter(function (p) { p.t += dt; return p.t < .9; }); holes = holes.filter(function (h) { h.t += dt; return h.t < .4; });
      var s = Math.ceil(left); if (s <= 5 && s !== lastS && s > 0) G.snd('click', .3, .8); lastS = s; if (left <= 0) done();
    },
    down: function (gg, x, y, e) { touch = e.pointerType !== 'mouse'; ax = x; ay = y; if (y > 292 && x < 110) reload(); else shoot(x, y); }, move: function (gg, x, y, e) { if (e.pointerType === 'mouse') { ax = x; ay = y; touch = false; } },
    key: function (gg, k, d) { if (!d) return; if (k === 'Space') shoot(ax, ay); if (k === 'KeyR') reload(); }, draw: draw
  });
  G.rangeTest = { shoot: shoot, duck: function (i) { return [dx(i) + 21, dy(i) + 18]; }, sco: function () { return sco; }, left: function (n) { if (n != null) left = n; return left; }, DUCKS: DUCKS };
};
});
