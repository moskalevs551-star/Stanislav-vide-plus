/* mini.js -- OUR GAMES page. BEAR RUNS (danny thought it up, I programmed it) and I GUESS YOUR NUMBER (danny's first program, all his). static86 */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, $ = PS.$, G = PS.g, T = PS.t, W = 480, H = 210, GY = 176;
PS.init.ourgames = function (sc) {
  var g, y, v, ob, n, sp, t, night, hold, jumps, dust, far, R = G.rec('run'), B = new Image(), sky = new Image(), st = new Image(); B.src = PS.root + 'img/d/bear5_small.gif'; sky.src = PS.root + 'img/t/clouds.gif'; st.src = PS.root + 'img/g/bg_stars.gif';
  /* чужие рекорды в списке */
  PS.$$('[data-best]').forEach(function (e) { var r = S.gm[e.dataset.best], b = r && r.b, m = null, k; if (b) for (k in b) { var q = e.dataset.k === 't' ? b[k].t : b[k].p; if (q != null && (m === null || (e.dataset.k === 't' ? q < m : q > m))) m = q; } if (r && !b) m = r.p || null; e.innerHTML = m === null ? T('not played yet', 'ещё не играл') : T('your best: ', 'твой рекорд: ') + '<b class="y">' + (e.dataset.k === 't' ? (e.dataset.best === 'race' ? G.clk(m, 2) : m + T(' sec', ' сек')) : m + (e.dataset.best === 'phone' ? '%' : e.dataset.best === 'bagel' ? T(' ft', ' фт') : '')) + '</b>'; });
  function begin(gg) { g = gg; y = 0; v = 0; n = 0; sp = 190; t = 0; night = 0; hold = 0; jumps = 0; dust = []; ob = [{ x: 560, k: 0 }]; far = 420; g.score(T('chairs: ', 'стульчиков: ') + 0); }
  function jump() { if (g.st !== 'run') return; if (y <= 0) { v = 385; hold = 1; G.snd('ding', .13, 1.6); for (var i = 0; i < 4; i++) dust.push({ x: 84 + PS.rand(-10, 10), y: GY - 2, t: 0 }); } else jumps = g.t; }
  function table() { var a = [['static86', 37, G.dt(2002, 8, 11)], ['danny', 33, G.dt(2002, 8, 11)], ['SLAYER', 27, G.dt(2002, 8, 17)], ['jess', 22, G.dt(2002, 9, 1)]]; if (R.p) { var m = [G.me(), R.p, G.day(R.d)]; m.me = 1; a.push(m); } a.sort(function (p, q) { return q[1] - p[1]; }); G.table([T('who', 'кто'), T('chairs', 'стульчиков'), ''], a); }
  function save() { var nb = n > (R.p || 0); R.n++; if (nb) { R.p = n; R.d = Date.now(); } PS.save(); table(); return nb; }
  function wd(o) { return [26, 34, 56][o.k]; } function ht(o) { return [38, 50, 38][o.k]; }
  function draw(gg, x) {
    var i, X; if (night < 1) { var c = x.createPattern(sky, 'repeat'); x.fillStyle = '#68b4ff'; x.fillRect(0, 0, W, GY); if (sky.naturalWidth) { x.save(); x.translate(-(t * .2) % 84, 0); x.fillStyle = c; x.fillRect(0, 0, W + 90, GY); x.restore(); } }
    if (night > 0) { x.globalAlpha = Math.min(1, night); x.fillStyle = '#000'; x.fillRect(0, 0, W, GY); if (st.naturalWidth) { x.save(); x.translate(-Math.round(t * .05) % st.naturalWidth, 0); x.fillStyle = x.createPattern(st, 'repeat'); x.fillRect(0, 0, W * 2, GY); x.restore(); } x.globalAlpha = 1; }
    var dk = night > .5; for (i = 0; i < 9; i++) { X = Math.round(((i * 83 - t * .45) % 700 + 700) % 700 - 90); x.fillStyle = dk ? '#0a100a' : '#3f9a46'; x.fillRect(X, GY - 16 - i % 3 * 7, 74, 40); x.fillRect(X + 9, GY - 24 - i % 3 * 7, 50, 12); }
    x.fillStyle = dk ? '#151515' : '#2f8a3a'; x.fillRect(0, GY, W, H - GY); x.fillStyle = dk ? '#222' : '#57b85f'; x.fillRect(0, GY, W, 3); for (i = 0; i < 20; i++) { X = Math.round(((i * 41 - t) % 540 + 540) % 540 - 20); x.fillStyle = dk ? '#1d1d1d' : '#256e2e'; x.fillRect(X, GY + 9 + i * 5 % 20, 14, 2); }
    ob.forEach(function (o) { X = Math.round(o.x); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(X, GY + 1, wd(o), 4); if (o.k === 1) G.spr(x, 'chair_m', 0, 34, X, GY - 48); else { G.spr(x, 'chair_s', 0, 26, X, GY - 36); if (o.k === 2) G.spr(x, 'chair_s', 0, 26, X + 30, GY - 36); } });
    dust.forEach(function (d) { x.fillStyle = dk ? 'rgba(120,120,120,.5)' : 'rgba(255,255,255,.7)'; x.fillRect(Math.round(d.x - d.t * 50), Math.round(d.y - d.t * 16), 3, 3); });
    if (B.naturalWidth) { var r = y > 0 ? -.12 : Math.sin(t * .09) * .07, bob = y > 0 ? 0 : Math.abs(Math.sin(t * .09)) * 4; x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(66, GY + 1, 36, 4); x.save(); x.translate(84, Math.round(GY + 4 - y - bob)); x.rotate(r); x.drawImage(B, -23, -57, 46, 57); x.restore(); }
  }
  g = G.stage(sc, {
    w: W, h: H, title: T('BEAR RUNS', 'МЕДВЕДЬ БЕЖИТ'), load: ['chair_s', 'chair_m'], ready: function (gg) { begin(gg); table(); }, start: begin, draw: draw,
    step: function (gg, dt) {
      t += sp * dt; if (n >= 30) night = Math.min(1, night + dt * .5); if (hold && v > 0) v -= 760 * dt; else v -= 1500 * dt; y += v * dt; if (y <= 0) { if (y < -.1 && v < -200) for (var i = 0; i < 3; i++) dust.push({ x: 84 + PS.rand(-12, 12), y: GY - 2, t: 0 }); y = 0; v = 0; if (jumps && g.t - jumps < .13) { jumps = 0; jump(); } }
      dust = dust.filter(function (d) { d.t += dt; return d.t < .35; }); ob.forEach(function (o) { o.x -= sp * dt; }); far -= sp * dt; if (far <= 0) { ob.push({ x: W + 20, k: n + ob.length < 4 ? 0 : PS.pick([0, 0, 1, n > 9 ? 2 : 0, n > 18 ? 2 : 1]) }); far = sp * PS.rand(1, 1.75); }
      if (ob.length && ob[0].x < 40 - wd(ob[0])) { ob.shift(); n++; g.score(T('chairs: ', 'стульчиков: ') + n); sp = Math.min(430, 190 + n * 5.4); if (n === 30) G.snd('pdown2', .3); if (n % 10 === 0) G.snd('ding', .25, 2); }
      if (ob.some(function (o) { return o.x + 5 < 99 && o.x + wd(o) - 6 > 71 && y < ht(o) - 9; })) { g.shake(6); G.snd('slam2', .35, 1.4, .5); var nb = save(); g.over([T('BAM!!', 'БАМ!!'), T('chairs: ', 'стульчиков: ') + n, nb ? T('your best so far!', 'твой рекорд!') : T("ryan's record is 37", 'рекорд рая 37')]); }
    },
    down: jump, up: function () { hold = 0; }, key: function (gg, k, d) { if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') { if (d) jump(); else hold = 0; } }
  });

  G.runTest = { ob: function () { return ob; }, y: function () { return y; }, sp: function () { return sp; }, n: function () { return n; }, jump: jump, up: function () { hold = 0; } };

  /* угадаю число. запоминает, что ты загадывал, и в следующий раз начинает с этого */
  var o = $('#gout'), bs = $('#gbtn'), lo, hi, q, tries, H2 = S.gnh = S.gnh || {};
  function say(s) { o.innerHTML = s; }
  function set(l) { bs.innerHTML = ''; l.forEach(function (b) { var e = PS.el('button', 'margin:2px;min-width:78px', b[0]); e.type = 'button'; e.onclick = function () { this.blur(); G.snd('click', .25); b[1](); }; bs.appendChild(e); }); }
  function fav() { var k, m = 0, f = 0; for (k in H2) if (H2[k] > m) { m = H2[k]; f = +k; } return m > 1 || S.gn > 2 ? f : 0; }
  function ask() {
    if (lo > hi) { say(T('hey. you cheated', 'эй. ты сжульничал')); set([[T('OK I DID', 'НУ ДА'), hello]]); return; }
    var f = fav(); q = tries === 0 && f ? f : Math.floor((lo + hi) / 2 + (Math.random() < .5 && (lo + hi) % 2 ? .5 : 0)); if (q < lo || q > hi) q = lo; tries++; say(T('thinking...', 'думаю...')); set([]); G.snd('hdd', .2, 1, 1.1);
    sc.to(function () { say('<b>' + q + '</b>?'); set([[T('LOWER', 'МЕНЬШЕ'), function () { hi = q - 1; ask(); }], [T('YES!!', 'ДА!!'), yes], [T('HIGHER', 'БОЛЬШЕ'), function () { lo = q + 1; ask(); }]]); }, 900 + (tries === 1 ? 500 : 0));
  }
  function yes() {
    H2[q] = (H2[q] || 0) + 1; S.gn = (S.gn || 0) + 1; PS.save(); G.snd('ding', .3, 1.5);
    say((tries === 1 ? T('first try!!', 'с первого раза!!') : T('got it in ', 'угадал, попыток: ') + tries + '!!') + (S.gn === 3 && H2[q] > 1 ? '<br>' + T('you always pick ', 'ты всегда загадываешь ') + q : '')); set([[T('AGAIN', 'ЕЩЁ РАЗ'), hello]]);
  }
  function hello() { lo = 1; hi = 10; tries = 0; say(T('pick a number from 1 to 10. dont tell me', 'загадай число от 1 до 10. мне не говори')); set([[T('OK I GOT ONE', 'ЗАГАДАЛ'), ask]]); }
  hello();
};
});
