/* g_bagel.js -- BAGEL RUN. he stole a sock and the sweeper wants it back. static86, 8/2003
   dog and sock drawn by danny. the sweeper is a gif i found, it was already like that. */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, G = PS.g, T = PS.t, A = PS.au, W = 480, H = 252, GY = 208, DX = 168, VW = 145;
var REC = [['danny', 2204, G.dt(2003, 8, 13)], ['static86', 1871, G.dt(2003, 8, 10)], ['SLAYER', 1396, G.dt(2003, 8, 16)], ['jess', 1105, G.dt(2003, 8, 22)], ['~*AsHLeY*~', 612, G.dt(2003, 8, 9)]];
/* комнаты: стена, плинтус, пол */
var RM = [{ n: ['living room', 'гостиная'], w: 'wallpaper', b: '#6b3d14', f: 'wood', pic: 1 }, { n: ['kitchen', 'кухня'], w: '#9fc4b0', b: '#e8e8e0', f: 'tile', pic: 0 }, { n: ['our room', 'наша комната'], w: '#5a78a8', b: '#e4e0d0', f: '#7a6a58', pic: 1 }, { n: ['garage', 'гараж'], w: '#8c8c88', b: '#555', f: '#77777a', pic: 0 }, { n: ['back yard', 'задний двор'], w: 'sky', b: '#2f7a34', f: '#3f9a46', pic: 0 }];
var RL = 2300;
/* препятствия: картинка, ширина, высота, просвет сверху для дивана */
var OB = { vhs: [39, 26], can: [24, 34], basket: [40, 30], dino: [51, 34], tv: [50, 44], lamp: [17, 56], couch: [93, 41, 1], duck: [42, 38] };
PS.init.g_bagel = function (sc) {
  var g, y, v, hold, buf, t, sp, gap, off, offT, ob, ch, bark, barkT, stun, px, pops, dust, foot, ch5, slow, wv, whir, R = G.rec('bagel'), pat = {}, IM = {}, frm;
  ['wallpaper', 'wood', 'clouds'].forEach(function (n) { var i = IM[n] = new Image(); i.src = PS.root + 'img/t/' + n + '.gif'; });
  function ft() { return Math.floor(px / 11); }
  function begin(gg) { g = gg; y = 0; v = 0; hold = 0; buf = -1; t = 0; sp = 210; gap = 78; off = 0; offT = 17; ob = [{ k: 'vhs', x: 620 }]; ch = []; bark = 0; barkT = 0; stun = 0; px = 0; pops = []; dust = []; slow = 0; ch5 = 0; wv = 0; foot = 0; hud(); noise(1); }
  function hud() { g.score(ft() + T(' ft', ' фт')); }
  function noise(on) { if (whir) { whir.stop(); whir = null; } if (on && g && g.st !== 'over') whir = A.sfx('blower', { vol: .1, loop: true, rate: 1.5, low: 2600 }); }
  sc.add(function () { if (whir) whir.stop(); });
  function pop(s, x, yy, c) { pops.push({ s: s, x: x, y: yy, c: c || '#ff0', t: 0 }); }
  function floorY() { var f = 0; ob.forEach(function (o) { var d = OB[o.k]; if (d[2] && DX + 62 > o.x + 6 && DX + 22 < o.x + d[0] - 6) f = d[1] - 6; }); return f; }
  function jump() { if (g.st !== 'run') return; var f = floorY(); if (y <= f + .5) { v = 400; hold = 1; buf = -1; G.snd('ding', .1, 1.5); puff(4); } else buf = t; }
  function puff(n) { while (n--) dust.push({ x: DX + PS.rand(10, 50), y: GY - 3 - y, t: 0 }); }
  function aroo() {
    if (g.st !== 'run' || ch5 < 5 || barkT > 0) return; ch5 -= 5; barkT = .75; gap = Math.min(150, gap + 62); G.snd('dogs', .5, 1, .9); pop(T('AROOOO!!', 'АУУУУ!!'), DX + 60, GY - 78 - y, '#fff'); g.shake(4);
  }
  function hit(o) { if (stun > 0) return; stun = .55; slow = 1; o.k2 = 1; gap -= 38; g.shake(5); G.snd('slam2', .35, 1.5, .3); pop(T('oof', 'ой'), DX + 60, GY - 70 - y, '#f88'); puff(6); }
  function table() { var a = REC.slice(); if (R.p) { var m = [G.me(), R.p, G.day(R.d)]; m.me = 1; a.push(m); } a.sort(function (p, q) { return q[1] - p[1]; }); G.table([T('who', 'кто'), T('feet', 'футов'), ''], a); }
  function end() { var n = ft(), nb = n > (R.p || 0); noise(0); R.n++; if (nb) { R.p = n; R.d = Date.now(); } PS.save(); table(); G.snd('robostep', .35, .8, .7); G.snd('zap', .2, .8, .4);
    g.over([nb && R.n > 1 ? T('NEW RECORD', 'НОВЫЙ РЕКОРД') : T('IT GOT THE SOCK', 'НОСКА БОЛЬШЕ НЕТ'), n + T(' feet', ' футов'), PS.pick(PS.ru ? ['он сделает вид, что так и хотел', 'носок был Кевина', 'он уже стащил другой', 'сейчас он сидит на диване и не разговаривает', 'пылесос доволен. это слышно'] : ['he will act like he meant to do that', 'it was Kevin\'s sock', 'he already has another one', 'he is on the couch now, not speaking to anyone', 'the sweeper is happy. you can hear it'])]); }
  function step(gg, dt) {
    t += dt; if (stun > 0) stun -= dt; if (barkT > 0) barkT -= dt; slow = Math.max(0, slow - dt * 1.6);
    var base = Math.min(405, 210 + t * 2.7), s = base * (off > 0 ? 1.28 : 1) * (1 - slow * .55); sp += (s - sp) * Math.min(1, dt * 7); px += sp * dt; wv += dt;
    /* пылесос */
    if (off > 0) { off -= dt; gap = Math.min(150, gap + 12 * dt); if (off <= 0) { offT = PS.rand(15, 23); noise(1); G.snd('zap', .3, .7, .3); pop(T('ON', 'ВКЛ'), 40, GY - 118, '#f44'); gap -= 8; } }
    else { gap -= (2.1 + Math.min(3.4, t * .035)) * dt; offT -= dt; if (offT <= 0) { off = 4.2; noise(0); G.snd('pdown2', .28, 1.4, 1.2); pop(T('off.', 'выкл.'), 40, GY - 118, '#ccc'); pop(T('(he hates it more when its off)', '(выключенного он боится сильнее)'), 240, 60, '#fff'); } }
    if (gap <= 0) { end(); return; }
    /* прыжок */
    v -= (hold && v > 0 ? 820 : 1620) * dt; var f = floorY(), was = y; y += v * dt; if (y <= f && v <= 0) { if (was > f + 14) { puff(3); G.snd('knock2', .12, 2, .08); } y = f; v = 0; if (buf > 0 && t - buf < .14) jump(); }
    /* вещи на полу */
    ob.forEach(function (o) { o.x -= sp * dt; var d = OB[o.k]; if (o.k2 || o.done) { if (o.k2) { o.dy = (o.dy || 0) + 260 * dt; } return; } var l = o.x + 5, r = o.x + d[0] - 5; if (DX + 74 > l && DX + 18 < r && y < d[1] - (d[2] ? 12 : 7)) { if (d[2] && y > d[1] - 20) { y = d[1] - 6; v = Math.max(0, v); return; } hit(o); } else if (r < DX) { o.done = 1; } });
    ch.forEach(function (c) { c.x -= sp * dt; if (!c.g && DX + 84 > c.x && DX + 14 < c.x + 26 && y + 50 > c.y && y < c.y + 20) { c.g = 1; ch5 = Math.min(10, ch5 + 1); gap = Math.min(150, gap + 5); G.snd('ding', .22, 1.6 + ch5 * .08, .3); pop('+1', c.x, GY - c.y - 24); if (ch5 === 5) pop(T('BARK ready', 'можно лаять'), 240, 84, '#8cf'); } });
    ob = ob.filter(function (o) { return o.x > -120; }); ch = ch.filter(function (c) { return !c.g && c.x > -40; });
    var l = ob[ob.length - 1]; if (!l || l.x < W - (l.gp || 200)) {
      var pool = ['vhs', 'can', 'basket', 'duck', 'vhs']; if (t > 12) pool.push('dino', 'tv', 'couch'); if (t > 26) pool.push('lamp', 'couch', 'tv'); var k = PS.pick(pool), n = { k: k, x: W + 30, gp: Math.max(OB[k][0] + 118, sp * PS.rand(.78, 1.5)) + (OB[k][2] ? 60 : 0) }; ob.push(n);
      if (Math.random() < .72) { var top = OB[k][1], m = PS.ri(1, 3), i; if (Math.random() < .5) for (i = 0; i < m; i++) ch.push({ x: n.x + OB[k][0] / 2 - 13 + (i - (m - 1) / 2) * 34, y: top + 26 - Math.abs(i - (m - 1) / 2) * 10 }); else for (i = 0; i < m; i++) ch.push({ x: n.x + OB[k][0] + 60 + i * 32, y: 8 }); }
      if (t > 40 && Math.random() < .22 && !OB[k][2]) ob.push({ k: 'can', x: n.x + OB[k][0] + 8, gp: n.gp });
    }
    pops = pops.filter(function (p) { p.t += dt; return p.t < (p.s.length > 12 ? 1.9 : .9); }); dust = dust.filter(function (d) { d.t += dt; return d.t < .35; }); foot += sp * dt; hud();
  }
  function pt(x, n) { if (n[0] === '#') return n; var k = n; if (!pat[k]) { if (n === 'tile') { var m = G.img('floor'); if (!m.naturalWidth) return '#999'; pat[k] = x.createPattern(m, 'repeat'); } else { var i = IM[n === 'sky' ? 'clouds' : n]; if (!i.naturalWidth) return n === 'sky' ? '#7cbcf0' : '#a98'; pat[k] = x.createPattern(i, 'repeat'); } } return pat[k]; }
  function room(x, i, l, r) {
    var m = RM[i % RM.length], a = Math.max(0, l), b = Math.min(W, r); if (b <= a) return; x.save(); x.beginPath(); x.rect(a, 0, b - a, H); x.clip(); x.translate(Math.round(l), 0);
    if (m.w === 'sky') { x.fillStyle = '#7cbcf0'; x.fillRect(0, 0, RL, GY); } x.fillStyle = pt(x, m.w); x.fillRect(0, 0, RL, GY - 8);
    if (m.pic) for (var k = 0; k < 6; k++) { var fx = 170 + k * 350; if (l + fx < W && l + fx > -70) { G.spr(x, 'bo_frames', (i * 3 + k) % 6, 64, fx, 46 + (k * 37 % 24)); } }
    if (i % RM.length === 1) for (k = 0; k < 8; k++) { x.fillStyle = '#7a4a22'; x.fillRect(110 + k * 270, 0, 190, 52); x.fillStyle = '#5a3212'; for (var q = 0; q < 3; q++) { x.fillRect(114 + k * 270 + q * 62, 4, 58, 44); x.fillStyle = '#8d5a2c'; x.fillRect(117 + k * 270 + q * 62, 7, 52, 38); x.fillStyle = '#5a3212'; } }
    if (i % RM.length === 3) { x.fillStyle = 'rgba(0,0,0,.14)'; for (k = 0; k < 12; k++) { x.fillRect(0, k * 20, RL, 1); } for (k = 0; k < 60; k++) x.fillRect(k * 40, 0, 1, GY); }
    if (m.w === 'sky') { x.fillStyle = '#f4f4ec'; for (k = 0; k < RL / 22; k++) { x.fillRect(k * 22, GY - 62, 17, 56); x.fillRect(k * 22 + 4, GY - 66, 9, 4); } x.fillRect(0, GY - 50, RL, 6); x.fillRect(0, GY - 24, RL, 6); }
    x.fillStyle = m.b; x.fillRect(0, GY - 10, RL, 10); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, GY - 1, RL, 1);
    x.fillStyle = pt(x, m.f); x.fillRect(0, GY, RL, H - GY); x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, GY, RL, 3);
    /* косяк двери */
    x.fillStyle = '#e8e2d0'; x.fillRect(0, 0, 10, GY); x.fillStyle = '#8a8474'; x.fillRect(10, 0, 2, GY); x.restore();
  }
  function draw(gg, x) {
    var i0 = Math.floor(px / RL), l = -(px % RL), i; x.imageSmoothingEnabled = false; room(x, i0, l, l + RL); room(x, i0 + 1, l + RL, l + RL * 2);
    if (l > -420 && px > 60) { G.txt(x, T.apply(null, RM[i0 % RM.length].n), 240, 24, 'c', '#fff', 'center'); }
    ob.forEach(function (o) { var d = OB[o.k], X = Math.round(o.x); x.fillStyle = 'rgba(0,0,0,.25)'; if (!o.k2) x.fillRect(X + 2, GY + 1, d[0], 4); x.save(); if (o.k2) { x.translate(X + d[0] / 2, GY - d[1] / 2 - Math.sin(Math.min(3, (o.dy || 0) / 90)) * 40); x.rotate((o.dy || 0) / 60); x.translate(-d[0] / 2, -d[1] / 2); } else x.translate(X, GY - d[1] + 1); var m = G.img({ can: 'can', basket: 'basket', duck: 'duck' }[o.k] || 'bo_' + o.k); if (m.naturalWidth) x.drawImage(m, 0, 0, d[0], d[1], 0, 0, d[0], d[1]); x.restore(); });
    ch.forEach(function (c) { if (!c.g) G.spr(x, 'bo_cheese', 0, 26, Math.round(c.x), Math.round(GY - c.y - 20 + Math.sin(t * 5 + c.x * .02) * 2)); });
    /* собака */
    frm = y > floorY() + 2 ? 0 : Math.floor(foot / 34) % 2; x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(DX + 14, GY + 2 - floorY(), 58, 4);
    if (!(stun > 0 && Math.floor(t * 14) % 2)) { x.save(); x.translate(DX + 45, Math.round(GY + 2 - y)); x.rotate(y > floorY() + 2 ? (v > 0 ? -.16 : .12) : barkT > 0 ? -.2 : 0); G.spr(x, 'bg_dog', frm, 90, -45, -53); x.restore(); }
    /* пылесос: чем ближе, тем больше рот */
    var X = DX - 8 - VW - gap * 1.05, f = off > 0 ? 7 : gap < 34 ? 5 + Math.floor(t * 12) % 3 : gap < 62 ? 2 + Math.floor(t * 9) % 3 : Math.floor(t * 8) % 2, sh = off > 0 ? 0 : Math.round(Math.sin(t * 60)); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(Math.round(X + 40), GY + 3, 100, 5); G.spr(x, 'sweeper', f, VW, Math.round(X), GY - 104 + sh);
    if (off <= 0) for (i = 0; i < 6; i++) { var q = (t * 2.2 + i / 6) % 1; x.fillStyle = '#ddd'; x.fillRect(Math.round(X + VW + 40 * (1 - q)), Math.round(GY - 12 - i * 4 * (1 - q)), 5, 1); }
    dust.forEach(function (d) { x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(Math.round(d.x - d.t * 60), Math.round(d.y - d.t * 18), 3, 3); });
    /* сыр */
    for (i = 0; i < 5; i++) { x.globalAlpha = i < ch5 ? 1 : .22; G.spr(x, 'bo_cheese', 0, 26, 340 + i * 27, 6); } x.globalAlpha = 1; if (ch5 >= 5 && Math.floor(t * 2.5) % 2) G.txt(x, T('BARK', 'ЛАЙ'), 474, 42, 'b', '#ff0', 'right');
    pops.forEach(function (p) { G.txt(x, p.s, p.x, p.y - p.t * 26, p.s.length > 12 ? 'c' : 'b', p.c, 'center'); });
  }
  g = G.stage(sc, { w: W, h: H, title: T('BAGEL RUN', 'БЕЙГЛ, БЕГИ'), load: ['bg_dog', 'sweeper', 'bo_vhs', 'bo_dino', 'bo_tv', 'bo_lamp', 'bo_couch', 'bo_cheese', 'bo_frames', 'can', 'basket', 'duck', 'floor'],
    ready: function (gg) { var s = noise; noise = function () {}; begin(gg); noise = s; gap = 40; table(); }, start: begin, step: step, draw: draw, idle: draw, paused: function (gg, p) { noise(p || off > 0 ? 0 : 1); if (p) hold = 0; },
    key: function (gg, k, d) { if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') { if (d) jump(); else hold = 0; } else if (d && (k === 'KeyB' || k === 'ArrowDown' || k === 'ArrowRight')) aroo(); },
    down: function (gg, x, yy) { if (yy < 46 && x > 330) aroo(); else jump(); }, up: function () { hold = 0; } });
  G.pad(sc, g, [[T('BARK', 'ЛАЙ'), aroo], [T('JUMP', 'ПРЫЖОК'), jump, function () { hold = 0; }, 1]]);
  function stp() { hold = 0; }
  sc.on(window, 'blur', stp);
};
});
