/* g_snake.js -- SOCK WORM. idea: danny. everything that works: static86. 11/2002
   there are 12 pairs in the list below. I counted the list. */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, G = PS.g, T = PS.t, W = 24, H = 16, C = 20;
var HEX = ['#6ad81e', '#3c6eff', '#eb2d28', '#28b93c', '#fac81e', '#be50e6', '#ff821e'];
var LV = [
  { v: 6.2, a: .24, d: 2, wall: 0, box: [] },
  { v: 7.4, a: .32, d: 3, wall: 1, box: [[4, 3, 0], [18, 11, 0]] },
  { v: 8.8, a: .38, d: 4, wall: 1, box: [[9, 0, 1], [4, 11, 0], [18, 11, 0], [11, 12, 0]] }
];
/* кто, пары, секунды, дата */
var REC = [
  [['danny', 11, 72, G.dt(2003, 3, 29)], ['static86', 11, 77, G.dt(2003, 3, 30)], ['~*AsHLeY*~', 11, 108, G.dt(2003, 4, 5)], ['SLAYER', 11, 122, G.dt(2003, 4, 12)], ['N00bMaster', 11, 157, G.dt(2003, 4, 12)]],
  [['static86', 11, 72, G.dt(2003, 5, 18)], ['danny', 11, 74, G.dt(2003, 5, 17)], ['jess', 11, 102, G.dt(2003, 6, 8)], ['ShadowHunter', 11, 133, G.dt(2003, 6, 28)]],
  [['danny', 11, 82, G.dt(2003, 8, 2)], ['static86', 11, 87, G.dt(2003, 8, 3)], ['SLAYER', 11, 137, G.dt(2003, 9, 20)]]
];
PS.init.g_snake = function (sc) {
  var g, L, P, len, cols, dir, q, prog, held, pairs, floor, fx, pop, bite, blink, left, endT, R = G.rec('snake');
  R.b = R.b || {};
  function mod(a, n) { return ((a % n) + n) % n; }
  function boxAt(x, y) { return L.box.some(function (b) { var w = b[2] ? 6 : 2, h = b[2] ? 3 : 2; return x >= b[0] && x < b[0] + w && y >= b[1] && y < b[1] + h; }); }
  function onWorm(x, y, n) { for (var i = 0; i < n; i++) if (P[i] && mod(P[i][0], W) === x && mod(P[i][1], H) === y) return true; return false; }
  function sockAt(x, y) { for (var i = 0; i < floor.length; i++) if (floor[i].x === x && floor[i].y === y) return i; return -1; }
  function put(c, home) {
    for (var k = 0; k < 400; k++) {
      var x = PS.ri(0, W - 1), y = PS.ri(1, H - 1), hx = mod(P[0][0], W), hy = mod(P[0][1], H); if (k < 300 && Math.abs(x - hx) + Math.abs(y - hy) < 5) continue;
      if (L.wall && k < 200 && (x === 0 || x === W - 1 || y === H - 1)) continue;
      if (boxAt(x, y) || onWorm(x, y, len + 1) || sockAt(x, y) >= 0) continue; floor.push({ x: x, y: y, c: c, t: g.t, life: PS.rand(11, 19) }); return;
    }
  }
  function other(no) { var a = [0, 1, 2, 3, 4, 5].filter(function (c) { return no.indexOf(c) < 0; }); return a.length ? PS.pick(a) : PS.ri(0, 5); }
  function stock() {   /* на полу всегда есть нужный носок и пара чужих */
    if (left) return;
    if (held >= 0 && !floor.some(function (s) { return s.c === held; })) put(held, 1);
    while (floor.length < L.d + 1) put(other(floor.map(function (s) { return s.c; }).concat(held >= 0 ? [held] : [])));
  }
  function hud() { g.score(T('pairs: ', 'пар: ') + pairs + ' &nbsp; ' + (held >= 0 ? T('need: ', 'нужен: ') + '<i style="display:inline-block;width:24px;height:22px;vertical-align:middle;background:#eee url(' + PS.root + 'img/gm/socks.gif) -' + held * 24 + 'px -1px"></i>' : T('eat any sock', 'ешь любой носок'))); }
  function table() {
    var a = REC[g ? g.lv : 0].map(function (r) { return r.slice(); }), m = R.b[g ? g.lv : 0]; if (m) { var me = [G.me(), m.p, m.t, G.day(m.d)]; me.me = 1; a.push(me); }
    a.sort(function (p, r) { return r[1] - p[1] || p[2] - r[2]; });
    G.table([T('who', 'кто'), T('pairs', 'пар'), T('time', 'время'), ''], a.map(function (r) { var z = [r[0], r[1], G.clk(r[2], 0), r[3]]; z.me = r.me; return z; }));
  }
  function save() { var m = R.b[g.lv], tm = endT || g.t; R.n++; if (pairs > 0 && (!m || pairs > m.p || (pairs === m.p && tm < m.t))) { R.b[g.lv] = { p: pairs, t: Math.round(tm), d: Date.now() }; PS.save(); table(); return true; } PS.save(); return false; }
  function die(why) { bite = 1; g.shake(6); G.snd('slam2', .35, 1.5); var b = save(); g.over([why, T('pairs: ', 'пар: ') + pairs + ', ' + G.clk(g.t, 0), b ? T('your best so far!', 'твой рекорд!') : pairs === 0 ? T('two of the same color = a pair', 'два одного цвета = пара') : T('worms get up again', 'червяк встанет, ничего')]); }
  function finish() { var b = save(); G.snd('cheer', .3, 1, 3.2); g.over([T('11 PAIRS!!', '11 ПАР!!'), T('time ', 'время ') + G.clk(endT, 0) + (b ? T(', your best', ', твой рекорд') : ''), T('1 sock left over', '1 носок остался без пары')]); }
  function float(x, y, s, c) { pop.push({ x: x * C + 10, y: y * C, s: s, c: c, t: 0 }); }
  function eat(i) {
    var s = floor.splice(i, 1)[0]; blink = .25;
    for (var k = 0; k < 9; k++) fx.push({ x: s.x * C + 10, y: s.y * C + 10, vx: PS.rand(-90, 90), vy: PS.rand(-120, 20), c: HEX[s.c + 1], t: PS.rand(.3, .6) });
    if (left) { held = 0; cols.unshift(1); len++; left = 2; G.snd('msg', .4, .8); g.leftAt = g.t; hud(); return; }
    if (held < 0) { held = s.c; cols.unshift(s.c + 1); len++; G.snd('msg', .4, 1.25); }
    else if (s.c === held) {
      pairs++; held = -1; cols.unshift(s.c + 1, s.c + 1, s.c + 1); len += 3; float(s.x, s.y, T('PAIR!', 'ПАРА!'), '#ff0'); G.snd('ding', .4, 1.35); sc.to(function () { G.snd('ding', .35, 1.8); }, 110);
      if (pairs === 7) G.say(T('ur good at this lol', 'у тебя хорошо получается лол'), 1);
      if (pairs === 10) G.say(T('you can stop at 11. people usually stop at 11', 'на 11 можно остановиться. все обычно останавливаются на 11'), 1);
      if (pairs === 11) { endT = g.t; floor = []; left = 1; put(0); hud(); return; }
    } else {
      var back = held; held = s.c; cols.unshift(s.c + 1, s.c + 1, s.c + 1); len += 3; float(s.x, s.y, T('WRONG SOCK', 'НЕ ТОТ НОСОК'), '#f66'); G.snd('err', .3, 1.3, .3); g.shake(2); if (floor.length < L.d + 1) put(back);
    }
    stock(); hud();
  }
  function step() {
    if (q.length) dir = q.shift(); var h = P[0], nx = h[0] + dir[0], ny = h[1] + dir[1], cx = mod(nx, W), cy = mod(ny, H);
    if (L.wall && (nx < 0 || ny < 0 || nx >= W || ny >= H)) return die(T('BONK!!', 'БУМ!!'));
    if (boxAt(cx, cy)) return die(T('BONK!!', 'БУМ!!'));
    if (onWorm(cx, cy, len - 1)) return die(T('OW, MY TAIL', 'АЙ, ХВОСТ'));
    P.unshift([nx, ny]); if (P.length > len + 6) P.length = len + 6; var i = sockAt(cx, cy); if (i >= 0) eat(i);
  }
  function turn(d) { var l = q.length ? q[q.length - 1] : dir; if (g.st !== 'run' || q.length > 2 || (d[0] === -l[0] && d[1] === -l[1]) || (d[0] === l[0] && d[1] === l[1])) return; q.push(d); }
  var D = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }, sw = null;
  function at(d) { var i = Math.floor(d), f = d - i, a = P[Math.min(i, P.length - 1)], b = P[Math.min(i + 1, P.length - 1)]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
  function each(p, r, f) { var X = mod(p[0], W) * C + 10, Y = mod(p[1], H) * C + 10; for (var i = -1; i < 2; i++) for (var j = -1; j < 2; j++) { var x = X + i * W * C, y = Y + j * H * C; if (x > -r && x < W * C + r && y > -r && y < H * C + r) f(Math.round(x), Math.round(y)); } }
  function scene(x) {
    var t = G.img('floor'), i, j; for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) if (t.naturalWidth) x.drawImage(t, i * 80, j * 80);
    if (L.wall) { x.fillStyle = '#4a2f18'; x.fillRect(0, 0, 480, 3); x.fillRect(0, 317, 480, 3); x.fillRect(0, 0, 3, 320); x.fillRect(477, 0, 3, 320); x.fillStyle = '#8a6238'; x.fillRect(0, 0, 480, 1); x.fillRect(0, 0, 1, 320); }
    L.box.forEach(function (b) { if (b[2]) G.spr(x, 'washer', Math.floor(g.t * 4) % 3, 119, b[0] * C, b[1] * C - 3); else { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(b[0] * C + 3, b[1] * C + 32, 38, 7); G.spr(x, 'basket', 0, 40, b[0] * C, b[1] * C + 6); } });
  }
  function begin(gg, lv) {
    g = gg; L = LV[lv]; P = []; len = 4; cols = [0, 0, 0, 0]; dir = [1, 0]; q = []; prog = 0; held = -1; pairs = 0; floor = []; fx = []; pop = []; bite = 0; blink = 0; left = 0; endT = 0; for (var i = 0; i < 8; i++) P.push([7 - i, 8]);
    stock(); hud(); G.say('');
  }
  g = G.stage(sc, {
    w: 480, h: 320, title: T('SOCK WORM', 'НОСКОЕД'), lv: [T('EASY', 'ЛЕГКО'), T('NORMAL', 'НОРМ'), T('HARD', 'ЖЕСТЬ')], load: ['worm', 'balls', 'socks', 'basket', 'washer', 'floor'],
    ready: function (gg) { begin(gg, 0); table(); }, level: function (gg, i) { begin(gg, i); table(); },
    start: begin,
    step: function (gg, dt) {
      prog += dt * Math.min(L.v + pairs * L.a, 15); var n = 0; while (prog >= 1 && g.st === 'run' && n++ < 3) { prog--; step(); } if (g.st !== 'run') { prog = 0; return; } blink = Math.max(0, blink - dt);
      fx = fx.filter(function (p) { p.t -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t > 0; }); pop = pop.filter(function (p) { p.t += dt; return p.t < 1; });
      if (!left) floor.forEach(function (s) { if (s.c !== held && g.t - s.t > s.life && held >= 0) { floor.splice(floor.indexOf(s), 1); put(s.c); } });
      if (left === 2 && g.t - g.leftAt > 7) finish();
      if (left === 1 && !floor.length) put(0);
    },
    key: function (gg, k, d) { if (d && D[k]) turn(D[k]); },
    down: function (gg, x, y) { sw = [x, y]; }, up: function () { sw = null; },
    move: function (gg, x, y) { if (!sw) return; var a = x - sw[0], b = y - sw[1]; if (Math.max(Math.abs(a), Math.abs(b)) < 16) return; turn(Math.abs(a) > Math.abs(b) ? [a > 0 ? 1 : -1, 0] : [0, b > 0 ? 1 : -1]); sw = [x, y]; },
    draw: function (gg, x) {
      scene(x);
      floor.forEach(function (s) { var age = g.t - s.t, old = held >= 0 && s.c !== held && s.life - age < 2; if (old && Math.floor(g.t * 5) % 2) return; var hop = age < .25 ? -Math.sin(age / .25 * Math.PI) * 9 : g.lv === 0 && s.c === held ? -Math.abs(Math.sin(g.t * 5)) * 3 : 0; x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(s.x * C + 1, s.y * C + 19, 19, 3); G.spr(x, 'socks', s.c, 24, s.x * C - 2, Math.round(s.y * C - 5 + hop)); });
      var o = 1 - prog, d, i; if (g.st !== 'run' && bite) o = 0;
      for (d = len - 1; d >= .5; d -= .5) { i = Math.min(cols.length - 1, Math.floor(d)); var thin = d > len - 2 ? 16 : d > len - 3 ? 19 : 22; each(at(d + o), 14, function (X, Y) { x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(X - 8, Y + 9, 16, 3); G.spr(x, 'balls', cols[i], 22, X - (thin >> 1), Y - (thin >> 1), thin, thin); }); }
      var fr = blink > 0 ? 2 : g.st === 'over' ? 0 : Math.floor(g.t * 3) % 7 === 0 ? 1 : 0; each(at(o), 22, function (X, Y) { G.spr(x, 'worm', fr, 36, X - 18, Y - 17); });
      fx.forEach(function (p) { x.fillStyle = p.c; x.fillRect(Math.round(p.x), Math.round(p.y), 3, 3); });
      pop.forEach(function (p) { G.txt(x, p.s, Math.max(50, Math.min(430, p.x)), Math.max(16, p.y - p.t * 24), 'b', p.c, 'center'); });
    }
  });
  G.snakeTest = { s: function () { return { P: P, len: len, floor: floor, held: held, pairs: pairs, dir: dir, L: L, box: boxAt, left: left, q: q }; }, turn: turn };
  G.pad(sc, g, [['&#9668;', function () { turn(D.ArrowLeft); }], ['&#9650;', function () { turn(D.ArrowUp); }], ['&#9660;', function () { turn(D.ArrowDown); }], ['&#9658;', function () { turn(D.ArrowRight); }]]);
};
});
