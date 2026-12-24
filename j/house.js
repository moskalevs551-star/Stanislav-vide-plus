/* house.js -- ohio_house.bsp for the browser. static86, june 2003, runs since november
   214 brushes. there is one bed in our room. i measured with a tape measure.
   the engine reads the map straight (boxes in feet), bakes the light while it says LOADING, then you walk */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, rand = PS.rand, ri = PS.ri, pick = PS.pick;
var RISE = .65, RUN = .8, BASE = -13 * RISE, FAR = 60;               /* thirteen stairs. count them */
/* свет: 12 групп, каждая живёт в своём канале световой карты */
var KIT = 0, LIV = 1, HAL = 2, OUR = 3, BAT = 4, BAS = 5, U1 = 6, NIG = 10, GLO = 11;
var FIT = {}; 'door doors doord doory front cab cabu stove fridge washer boiler shelf phone switch closet winb winp curt nite shower tv pc cup sign note box boxb p_lake p_snow p_ced p_dog p_bagel dent star lamp noise plate'.split(' ').forEach(function (n) { FIT[n] = 1; });

PS.init.house = function (sc) {
  var c = $('#h3d'); if (!c) return; var line = $('#h3t'), hold = c.parentNode;
  var W = c.width = 640, H = c.height = 400, gl = null; try { gl = c.getContext('webgl', { antialias: false, alpha: false }) || c.getContext('experimental-webgl'); } catch (e) {}
  if (!gl) { line.textContent = T('Could not initialize OpenGL. Your video card is older than mine, and mine is from a garage sale.', 'Не удалось запустить OpenGL. Твоя видеокарта старше моей, а моя с гаражной распродажи.'); return; }
  var calm = !!S.flags.calm, touch = matchMedia('(pointer:coarse)').matches, sv = S.h3 = S.h3 || { got: [], n: 0 }; sv.n++; PS.save();

  /* ---------- поверх картинки: LOADING, надписи карты, счёт ---------- */
  var box = PS.el('div', 'position:relative;display:inline-block;max-width:100%;line-height:0'); hold.insertBefore(box, c); box.appendChild(c); sc.add(function () { if (document.pointerLockElement === c) document.exitPointerLock(); });
  var ST = 'position:absolute;left:0;right:0;pointer-events:none;font:bold 13px Hlv13,Arial;line-height:17px;color:#ffa000;text-align:center;padding:0 24px;';
  var msg = PS.el('div', ST + 'bottom:26px'), hud = PS.el('div', ST + 'bottom:8px;text-align:right;color:#ffb400;padding:0 14px'), num = PS.el('div', ST + 'top:62%;font:bold 24px Hlv24,Arial;line-height:28px;color:#c87800'), load = PS.el('div', ST + 'top:46%;color:#fff', 'LOADING...'), dot = PS.el('div', 'position:absolute;left:50%;top:50%;width:2px;height:2px;margin:-1px;background:#ffb400;opacity:.55;pointer-events:none;display:none');
  [msg, hud, num, load, dot].forEach(function (e) { box.appendChild(e); });
  var mid = 0; function say(en, ru, ms) { var s = T(en, ru), id = ++mid, i = 0; msg.textContent = ''; if (!s) return; (function k() { if (id !== mid || sc.dead) return; msg.textContent = s.slice(0, i += 2); if (i < s.length + 2) sc.to(k, 30); })(); sc.to(function () { if (id === mid) msg.textContent = ''; }, ms || 2600 + s.length * 62); }

  /* ================= КАРТА ================= */
  var B = [], EN = [], LT = [], O = [0, 0, 0], MX = 0, VY = 0;
  function mk(x0, y0, z0, x1, y1, z1, t, o) {
    var q, tt = typeof t === 'string' ? { _: t } : t; if (MX) { q = x0; x0 = -.4 - x1; x1 = -.4 - q; tt = Object.assign({}, tt, { e: tt.w, w: tt.e }); }
    return Object.assign({ x0: x0 + O[0], y0: y0 + O[1], z0: z0 + O[2], x1: x1 + O[0], y1: y1 + O[1], z1: z1 + O[2], t: tt, vy: VY, solid: 1, cast: 1 }, o || {});
  }
  function b(x0, y0, z0, x1, y1, z1, t, o) { var q = mk(x0, y0, z0, x1, y1, z1, t, o); B.push(q); return q; }
  function ent(id, boxes, o) { var e = Object.assign({ id: id, b: boxes, a: 0, to: 0, px: 0, pz: 0, vis: 1, spd: 2.4, solid: 1 }, o || {}); boxes.forEach(function (q) { q.ent = e; }); EN.push(e); EN[id] = e; return e; }
  function prop(id, x, y, z, L, o) { return ent(id, L.map(function (q) { return mk(x + q[0], y + q[1], z + q[2], x + q[3], y + q[4], z + q[5], q[6], { solid: 0, cast: 0 }); }), Object.assign({ px: x + O[0], pz: z + O[2], solid: 0 }, o || {})); }
  function lamp(x, y, z, g, i, r, zone, o) { LT.push(Object.assign({ x: x + O[0], y: y + O[1], z: z + O[2], g: g, i: i, r: r, zn: zone && [zone[0] + O[0], zone[1] + O[1], zone[2] + O[2], zone[3] + O[0], zone[4] + O[1], zone[5] + O[2]] }, o || {})); }
  function dome(x, y, z, g, i, r, zone) { b(x - .5, y - .16, z - .5, x + .5, y, z + .5, 'lamp', { em: g, solid: 0, cast: 0 }); lamp(x, y - .5, z, g, i, r, zone); }
  function room(x0, z0, x1, z1, f, y0, y1, ce) { b(x0, y0 - .4, z0, x1, y0, z1, { _: null, u: f }); b(x0, y1, z0, x1, y1 + .4, z1, { _: null, d: ce || 'ceil' }); }
  /* стена вдоль x или вдоль z с проёмами [от, до, верх, низ] */
  function wx(x0, x1, z0, z1, y0, y1, n, s, hs) { var p = x0, t = { n: n, s: s, _: 'trim' }; (hs || []).forEach(function (h) { if (h[0] > p) b(p, y0, z0, h[0], y1, z1, t); if (h[2] < y1) b(h[0], h[2], z0, h[1], y1, z1, t); if (h[3]) b(h[0], y0, z0, h[1], h[3], z1, t); p = h[1]; }); if (p < x1) b(p, y0, z0, x1, y1, z1, t); }
  function wz(z0, z1, x0, x1, y0, y1, w, e, hs) { var p = z0, t = { w: w, e: e, _: 'trim' }; (hs || []).forEach(function (h) { if (h[0] > p) b(x0, y0, p, x1, y1, h[0], t); if (h[2] < y1) b(x0, h[2], h[0], x1, y1, h[1], t); if (h[3]) b(x0, y0, h[0], x1, h[3], h[1], t); p = h[1]; }); if (p < z1) b(x0, y0, p, x1, y1, z1, t); }
  /* дверь: петля с одного края, сама закрывается */
  function doorx(id, x0, x1, z, y, tex, o) { return ent(id, [mk(x0, y, z - .08, x1, y + 6.8, z + .08, { n: tex, s: tex, _: 'trim' }, { cast: 0 })], Object.assign({ px: x0 + O[0], pz: z + O[2], door: 1, ax: 'x' }, o || {})); }
  function doorz(id, z0, z1, x, y, tex, o) { return ent(id, [mk(x - .08, y, z0, x + .08, y + 6.8, z1, { w: tex, e: tex, _: 'trim' }, { cast: 0 })], Object.assign({ px: x + O[0], pz: z0 + O[2], door: 1, ax: 'z' }, o || {})); }
  function legs(x0, z0, x1, z1, h, t) { [[x0, z0], [x1 - .22, z0], [x0, z1 - .22], [x1 - .22, z1 - .22]].forEach(function (q) { b(q[0], 0, q[1], q[0] + .22, h, q[1] + .22, t, { solid: 0 }); }); }
  function pic3(x0, y0, z0, x1, y1, z1, t, u) { return b(x0, y0, z0, x1, y1, z1, { n: t, s: t, e: t, w: t, u: 'dark', d: 'dark' }, { solid: 0, cast: 0, use: u }); }
  function sw(x0, y0, z0, x1, y1, z1, g) { b(x0, y0, z0, x1, y1, z1, { n: 'switch', s: 'switch', e: 'switch', w: 'switch', _: 'trim' }, { solid: 0, cast: 0, use: function () { G[g].on = G[g].on ? 0 : 1; at(G[g].on ? 'h_lon' : 'h_loff', .5); } }); }
  function chair(h, w, t) { var k = w / 2, l = .13 * w; return [[-k, h, -k, k, h + .1, k, t], [-k, 0, -k, -k + l, h, -k + l, t], [k - l, 0, -k, k, h, -k + l, t], [-k, 0, k - l, -k + l, h * 2.05, k, t], [k - l, 0, k - l, k, h * 2.05, k, t], [-k, h * 1.55, k - l, k, h * 2.05, k, t]]; }

  function shaft(up) {                                                /* лестница и подвал. вторая копия нужна только для проверки */
    b(5, 0, 4, 6, 8, 12.4, { w: up ? null : 'pinkw', e: 'cream', _: 'trim' }); b(5, 0, 12.4, 6, 8, 15.2, { e: 'cream', _: null }); b(5, BASE, 4, 6, 0, 15.2, { e: 'block', _: null });
    b(9, 0, 4, up ? 9.4 : 12, 8, 15.2, { w: 'cream', e: up ? null : 'blue', _: null }); b(9, BASE, 4, 9.4, 0, 15.2, { w: 'block', _: null });
    b(6, 8, 4, 9, 8.4, 8.4, { _: null, d: 'ceil' }); b(6, 4.2, 8.4, 9, 8, 12, { n: 'cream', d: 'ceil', _: null }); b(6, .9, 12, 9, 8, 15.2, { n: 'cream', d: 'ceil', s: 'block', _: null });
    b(6, BASE, 4, 9, 0, 4 + RUN, { u: 'wood', s: 'trim', _: null }); for (var k = 1; k < 13; k++) b(6, BASE, 4 + RUN * k, 9, -k * RISE, 4 + RUN * (k + 1), { u: 'wood', s: 'trim', _: null });
    b(5.98, .2 - RISE, 4.2, 6.1, 0, 4.21, 'wood', { solid: 0, cast: 0 }); lamp(7.5, 6.6, 6.4, BAS, .75, 15, [6, -5, 4, 9, 8, 14]);
    b(7.2, 7.75, 6.1, 7.8, 8, 6.7, 'lamp', { em: BAS, solid: 0, cast: 0 });
    room(0, 14.4, 20, 28, 'conc', BASE, -.8, 'joist'); wx(-.4, 20.4, 14.8, 15.2, BASE, -.8, 'block', 'block', [[6, 9, -.8]]); wx(-.4, 20.4, 28, 28.4, BASE, -.8, 'block', 'block'); wz(14.4, 28.4, -.4, 0, BASE, -.8, 'block', 'block'); wz(14.4, 28.4, 20, 20.4, BASE, -.8, 'block', 'block');
    b(10.6, BASE, 21, 10.95, -.8, 21.35, 'metal'); b(0, -1.7, 21, 20, -.8, 21.6, 'dark', { solid: 0 });
    b(9.86, -2.15, 23.86, 10.14, -1.75, 24.14, 'lamp', { em: BAS, solid: 0, cast: 0 }); lamp(10, -2.4, 24, BAS, 1.25, 17, [0, BASE, 14.4, 20, -.8, 28]);
    b(9.98, -4.6, 23.98, 10.02, -2.1, 24.02, 'white', { solid: 0, cast: 0 }); b(9.75, -4.9, 23.75, 10.25, -2.1, 24.25, 'none', { solid: 0, cast: 0, hid: 1, use: function () { G[BAS].on = G[BAS].on ? 0 : 1; at('h_chain', .5); } });
    b(16.6, BASE, 25.3, 19, BASE + 3, 27.8, { n: 'washer', _: 'white' }, { use: note('The spin cycle walks across the floor. In real life too.', 'На отжиме она ходит по полу. В жизни тоже.') }); b(13.9, BASE, 25.3, 16.3, BASE + 3, 27.8, { n: 'washer', _: 'white' });
    b(.6, BASE, 24.6, 2.8, BASE + 6, 27, { n: 'boiler', e: 'boiler', _: 'black' }, { use: function () { at('h_pipes', .4); say('This is what goes BONG at three in the morning.', 'Это оно делает БОМ в три часа ночи.'); } }); b(1.5, BASE + 6, 25.6, 1.9, -.8, 26, 'metal', { solid: 0 });
    b(6.4, BASE, 26.9, 10.4, BASE + 6, 28, { n: 'shelf', _: 'metal' }, { cast: 0 }); b(11.2, BASE, 26.4, 12.9, BASE + 1.4, 27.8, { n: 'box', e: 'box', w: 'box', s: null, u: 'boxb', d: null }, { use: note('Thirteen tapes. They don\'t play in here.', 'Тринадцать кассет. Тут они не играют.') }); b(17.8, BASE, 16, 19.6, BASE + 1.5, 17.6, 'boxb'); b(18, BASE + 1.5, 16.1, 19.5, BASE + 2.8, 17.5, 'boxb');
  }
  function note(en, ru) { return function () { say(en, ru); }; }

  function bath(m) {
    MX = m; room(0, 4, 5, 12, 'pinkf', 0, 8); wx(0, 5, 12, 12.4, 0, 8, 'pinkw', null); if (m) { b(5, 0, 3.6, 5.4, 8, 12.4, { w: 'pinkw', _: null }); wx(0, 5, 3.6, 4, 0, 8, null, 'pinkw', [[1.2, 3.8, 6.8]]); b(.8, 0, 3.3, 4.2, 7.4, 3.58, { s: 'black', _: null }); }
    dome(2.5, 8, 7, m ? NIG : BAT, .95, 13, [0, 0, 4, 5, 8, 12]);
    b(0, 0, 9.6, 5, 1.5, 9.8, 'white'); b(0, 0, 9.8, 5, .3, 12, 'white'); b(0, .3, 11.8, 5, 1.5, 12, 'white', { solid: 0 }); b(0, 1.46, 9.5, 5, 1.52, 9.62, 'white', { solid: 0, cast: 0 });
    b(m ? 0 : 2.5, 1.2, 9.55, m ? 2.5 : 5, 6.9, 9.6, { n: 'shower', s: 'shower', _: null }, { solid: 0, cast: 0 }); b(0, 6.9, 9.53, 5, 6.98, 9.6, 'metal', { solid: 0, cast: 0 });
    pic3(1.2, 4, 11.94, 3.4, 6.6, 12, 'winp'); b(0, 2.1, 7, 1.7, 2.9, 8.6, 'white', { use: function () { at('h_drip', .35, { dur: 5 }); } }); b(.3, 0, 7.5, .9, 2.1, 8.1, 'white'); b(.25, 2.86, 7.25, 1.45, 2.92, 8.35, 'metal', { solid: 0, cast: 0 });
    b(3.3, 0, 6.6, 4.6, 1.3, 7.8, 'white', { use: note('It flushes in real life. Mostly.', 'В жизни она смывает. В основном.') }); b(4.4, 1.2, 6.5, 5, 2.9, 7.9, 'white'); b(3.3, 1.3, 6.6, 4.4, 1.38, 7.8, 'clog', { solid: 0, cast: 0 });
    MX = 0;
  }

  var MIR = [], PLUG = [], UP = [];
  function build() {
    /* кухня 11x12, гостиная 16x12, коридор 24, ванная 5x8, наша 12x10, родители 12x12. в футах, рулеткой */
    room(0, -12.4, 11.2, -.4, 'lino', 0, 8); room(11.2, -12.4, 27.4, -.4, 'floorb', 0, 8); room(-.4, -.4, 24.4, 4, 'floor', 0, 8); room(12, 4, 24, 14, 'carpet', 0, 8); room(-12.4, -8, -.4, 3.2, 'carpr', 0, 8);
    wx(-.4, 11.2, -12.8, -12.4, 0, 8, null, 'cream'); wx(11.2, 27.8, -12.8, -12.4, 0, 8, null, 'green'); wz(-12.4, -.4, -.4, 0, 0, 8, 'rose', 'cream'); wz(-12.4, -.4, 27.4, 27.8, 0, 8, 'green', null); wz(-12.4, -.4, 11, 11.4, 0, 8, 'cream', 'green', [[-9, -4.5, 7]]);
    wx(-.4, 11.2, -.4, 0, 0, 8, 'cream', 'wallp', [[3.6, 7.2, 7]]); wx(11.2, 27.8, -.4, 0, 0, 8, 'green', 'wallp', [[14, 18.4, 7]]);
    wz(0, 3.6, -.4, 0, 0, 8, 'rose', 'wallp', [[.5, 3.1, 6.8]]); wz(0, 4, 24, 24.4, 0, 8, 'wallp', 'chevy', [[.5, 3.1, 6.8]]);
    wx(-.4, 5.4, 3.6, 4, 0, 8, 'wallp', 'pinkw', [[1.2, 3.8, 6.8]]); wx(5.4, 10, 3.6, 4, 0, 8, 'wallp', 'cream', [[6.2, 8.8, 6.8]]); wx(10, 24.4, 3.6, 4, 0, 8, 'wallp', 'blue', [[16.4, 19, 6.8]]);
    wz(4, 12.4, -.4, 0, 0, 8, 'pinkw', 'pinkw', [[6.7, 9, 6.4, 3.4]]); wx(12, 24, 14, 14.4, 0, 8, 'blue', null); wz(4, 14.4, 24, 24.4, 0, 8, 'blue', null);
    wx(-12.4, -.4, -8.4, -8, 0, 8, null, 'rose'); wx(-12.4, -.4, 3.2, 3.6, 0, 8, 'rose', null); wz(-8.4, 3.6, -12.8, -12.4, 0, 8, null, 'rose');
    bath(0); shaft(0);
    dome(5.6, 8, -6, KIT, 1.35, 20, [0, 0, -12.4, 11, 8, -.4]); dome(18.6, 8, -6.4, LIV, 1.3, 24, [11.4, 0, -12.4, 27.4, 8, -.4]); dome(4.6, 8, 1.8, HAL, .75, 14, [0, 0, 0, 12, 8, 3.6]); dome(17, 8, 1.8, HAL, .75, 14, [12, 0, 0, 24, 8, 3.6]); dome(18, 8, 9.4, OUR, 1.25, 19, [12, 0, 4, 24, 8, 14]);
    sw(3, 3.9, -.46, 3.35, 4.5, -.4, KIT); sw(13.2, 3.9, -.46, 13.55, 4.5, -.4, LIV); sw(9.4, 3.9, 3.54, 9.75, 4.5, 3.6, HAL); sw(15.8, 3.9, 4, 16.15, 4.5, 4.06, OUR); sw(4.3, 3.9, 4, 4.65, 4.5, 4.06, BAT); sw(8.94, 3.9, 4.15, 9, 4.5, 4.5, BAS);

    /* кухня */
    b(0, 0, -12.4, 4.4, 3, -10.4, { s: 'cab', u: 'top', _: 'top' }); b(6.9, 0, -12.4, 8.7, 3, -10.4, { s: 'cabu', u: 'top', _: 'top' }); b(4.4, 0, -12.4, 6.9, 3, -10.3, { s: 'stove', u: 'black', _: 'white' }, { use: note('Don\'t stand on it.', 'Не вставай на неё.') }); b(4.4, 3, -12.4, 6.9, 3.7, -12.2, 'white', { solid: 0 });
    b(4.4, 5, -12.4, 6.9, 7.3, -11.2, { s: 'cabu', _: 'dark' }); b(6.9, 5, -12.4, 8.7, 7.3, -11.2, { s: 'cabu', _: 'dark' }); b(1.3, 2.98, -11.8, 3.3, 3.03, -10.8, 'metal', { solid: 0, cast: 0, use: function () { at('h_drip', .4, { dur: 6 }); say('That faucet has dripped since April. It\'s in the map so it\'s fair.', 'Этот кран капает с апреля. Он в карте, чтобы всё было честно.'); } });
    pic3(1, 3.9, -12.4, 3.8, 6.7, -12.34, 'nite', note('That\'s not the yard. That\'s a picture of the yard.', 'Это не двор. Это фотография двора.')); b(.7, 6.3, -12.4, 4.1, 7, -12.2, 'red', { solid: 0, cast: 0 });
    b(3, 2.4, -6.8, 8, 2.56, -3.7, { u: 'wood', _: 'dark' }, { use: note('The table is two inches too long. I measured the real one after. Sorry.', 'Стол на пять сантиметров длиннее. Настоящий я померил уже потом. Извините.') }); legs(3.1, -6.7, 7.9, -3.8, 2.4, 'dark');
    [[3.4, -5.7], [5, -4.7], [6.7, -5.7]].forEach(function (q) { b(q[0], 2.56, q[1], q[0] + .95, 2.6, q[1] + .95, { u: 'plate', _: null }, { solid: 0, cast: 0, use: note('Three plates. That\'s what was on the real one.', 'Три тарелки. На настоящем столе стояло столько.') }); });
    prop('ch1', 2.4, 0, -5.2, chair(1.5, 1.4, 'wood'), { a: -Math.PI / 2, to: -Math.PI / 2 }); prop('ch2', 5.5, 0, -3, chair(1.5, 1.4, 'wood')); prop('ch3', 8.6, 0, -5.2, chair(1.5, 1.4, 'wood'), { a: Math.PI / 2, to: Math.PI / 2 }); prop('ch4', 5.5, 0, -7.6, chair(1.5, 1.4, 'wood'), { a: Math.PI, to: Math.PI });
    b(0, 3.9, -3.5, .3, 5.2, -2.9, { e: 'phone', _: 'black' }, { solid: 0, cast: 0, use: phone });
    ent('fr', [mk(8.8, 0, -12.4, 11, 5.6, -12.2, 'metal'), mk(8.8, 0, -12.2, 8.95, 5.6, -10.4, 'white'), mk(10.85, 0, -12.2, 11, 5.6, -10.4, 'white'), mk(8.95, 5.45, -12.2, 10.85, 5.6, -10.4, 'white'), mk(8.95, 0, -12.2, 10.85, .3, -10.4, 'white'), mk(8.95, 2.6, -12.2, 10.85, 2.68, -10.6, 'metal'), mk(8.95, 4, -12.2, 10.85, 4.08, -10.6, 'metal'), mk(9.3, 2.68, -11.6, 10.1, 3.05, -11, 'cheese', { use: note('Bagel\'s. He can hear you looking at it.', 'Это Бейгла. Он слышит, что ты на него смотришь.') }), mk(9.5, 4.08, -12.15, 10.5, 5, -12.1, 'p_bagel')]);
    ent('frd', [mk(8.8, .1, -10.4, 11, 5.6, -10.2, { s: 'fridge', _: 'white' }, { use: fridge }), mk(10.1, 4.2, -10.2, 10.6, 4.75, -10.18, 'note', { use: note('milk. eggs. call the school. BAGEL IS NOT ALLOWED ON THE BOTTOM OF THE COUCH. love, Mom', 'молоко. яйца. позвонить в школу. БЕЙГЛУ НИЖЕ СПИНКИ ДИВАНА НЕЛЬЗЯ. целую, мама') }), mk(10.25, 4.7, -10.18, 10.4, 4.85, -10.12, 'red'), mk(9.2, 4.4, -10.2, 9.35, 4.55, -10.15, 'gblue'), mk(9.6, 4.6, -10.2, 9.75, 4.75, -10.15, 'cheese')], { px: 11, pz: -10.3 });

    /* гостиная */
    b(20, 0, -3.4, 26, 1.4, -.6, 'sofa', { use: note('The couch. Bagel clips through it. So does the real one.', 'Диван. Бейгл проходит насквозь. Настоящий тоже.') }); b(20, 1.4, -1.5, 26, 3, -.6, 'sofa'); b(20, 1.4, -3.4, 20.7, 2.2, -.6, 'sofa'); b(25.3, 1.4, -3.4, 26, 2.2, -.6, 'sofa');
    b(20.6, 0, -10.2, 26, .05, -4, 'carpr', { solid: 0, cast: 0 }); b(21.2, 1.2, -7.4, 24.8, 1.35, -5.6, { u: 'wood', _: 'dark' }); [[21.3, -7.3], [24.5, -7.3], [21.3, -5.9], [24.5, -5.9]].forEach(function (q) { b(q[0], 0, q[1], q[0] + .2, 1.2, q[1] + .2, 'dark', { solid: 0 }); });
    b(21.6, 0, -12.2, 24.8, 3.1, -10.6, { s: 'tv', _: 'dark' }, { use: tv }); ent('scr', [mk(21.95, 1.42, -10.6, 23.75, 2.68, -10.57, { s: 'noise', _: null }, { em: 12, solid: 0, cast: 0, use: tv })], { vis: 0, solid: 0 }); lamp(22.9, 2, -10, GLO, .85, 12, null);
    pic3(12.4, .3, -12.36, 19.6, 7.5, -12.3, 'curt', note('Behind the curtain there is a wall.', 'За занавеской стена.')); b(12, 7.4, -12.36, 20, 7.55, -12.1, 'dark', { solid: 0, cast: 0 });
    b(27.2, 0, -9.2, 27.4, 6.8, -6.4, { w: 'front', _: 'trim' }, { use: function () { at('handle', .4); say('There\'s no outside. I ran out of brushes.', 'Снаружи ничего нет. У меня кончились браши.'); } }); b(25.2, 0, -9, 27.1, .06, -6.6, 'dark', { solid: 0, cast: 0 });
    pic3(11.4, 4.2, -3.6, 11.5, 6, -1.6, 'p_ced', note('Cedar Point. Dad took it, so it\'s mostly parking lot.', 'Сидар-Пойнт. Снимал папа, поэтому в основном парковка.')); pic3(21.8, 4.4, -.5, 24.2, 6.3, -.4, 'p_lake', note('The lake. It looks like that.', 'Озеро. Оно так и выглядит.'));
    pic3(20.4, 4.2, 3.5, 22, 5.6, 3.6, 'p_snow', note('Our fence.', 'Наш забор.')); pic3(11.4, 4.2, 0, 12.8, 5.4, .1, 'p_bagel', note('BAGEL 1998. The best dog in Ohio.', 'БЕЙГЛ 1998. Лучший пёс в Огайо.'));

    /* наша комната */
    b(12, 0, 7.6, 15.2, 1, 14, 'dark'); b(12.1, 1, 7.8, 15.1, 1.65, 13.8, 'matt', { use: note('One bed. There\'s one in there, so there\'s one in here.', 'Кровать одна. Там одна, поэтому и тут одна.') }); b(12.05, 1.65, 7.75, 15.15, 1.74, 12, 'blank', { solid: 0, cast: 0 }); b(12.5, 1.65, 12.4, 14.7, 2, 13.6, 'white', { solid: 0 }); b(12, 0, 13.7, 15.2, 3.3, 14, 'dark'); b(12, 0, 7.4, 15.2, 2.2, 7.65, 'dark');
    b(15.8, 2.35, 11.9, 19.4, 2.5, 14, { u: 'wood', _: 'dark' }); b(15.9, 0, 12, 16.1, 2.35, 14, 'dark'); b(19.1, 0, 12, 19.3, 2.35, 14, 'dark'); b(16.6, 2.5, 12.6, 18.2, 3.9, 13.9, { n: 'case', _: 'case' }); pic3(16.75, 2.65, 12.56, 18.05, 3.75, 12.61, 'pc').em = 12; B[B.length - 1].use = note('It\'s this site. On it there\'s this map. I stopped there.', 'Это этот сайт. На нём эта карта. Дальше я делать не стал.'); b(16.5, 2.5, 12, 18.3, 2.58, 12.45, 'case', { solid: 0 }); b(18.5, 0, 12.4, 19.05, 1.7, 13.8, 'case'); lamp(17.4, 3.2, 12.2, GLO, .35, 6, null);
    prop('ch5', 17.4, 0, 10.9, chair(1.5, 1.4, 'dark'), { a: Math.PI, to: Math.PI });
    [[20.3, 8.4], [23, 8.4], [20.3, 13], [23, 13]].forEach(function (q) { b(q[0], 0, q[1], q[0] + .42, .015, q[1] + .42, { u: 'dent', _: null }, { solid: 0, cast: 0, use: note('Those are on the real carpet. I measured them too.', 'Они есть на настоящем ковре. Я их тоже померил.') }); });
    pic3(23.94, 3, 7.6, 24, 6.4, 10.6, 'winb'); pic3(12, 4.4, 9.4, 12.08, 6, 11.4, 'p_dog', note('He was awake. He just looks like that.', 'Он не спит. У него просто такое лицо.'));
    b(12.3, 0, 4.4, 14.9, .35, 6.6, 'carpt', { solid: 0, use: note('He\'s out.', 'Он ушёл гулять.') });
    b(20, 0, 4, 20.5, 8, 6.2, 'blue'); b(23.6, 0, 4, 24, 8, 6.2, 'blue'); b(20.5, 6.8, 4, 23.6, 8, 6.2, 'blue'); pic3(20.5, 0, 4, 23.6, 6.8, 4.05, 'closet');
    ent('cl1', [mk(20.5, 0, 6.04, 22.05, 6.8, 6.18, { n: 'door', s: 'door', _: 'trim' }, { cast: 0, use: closet })], { px: 20.5, pz: 6.1 }); ent('cl2', [mk(22.05, 0, 6.04, 23.6, 6.8, 6.18, { n: 'door', s: 'door', _: 'trim' }, { cast: 0, use: closet })], { px: 23.6, pz: 6.1 });
    ent('stars', [[14, 6], [16.2, 11], [19.6, 6.8], [21.4, 9.2], [22.6, 12.2], [14.6, 9.6], [18.8, 12.6], [16.8, 7.4], [20.6, 11.4], [13.2, 12.4], [22.4, 7.2]].map(function (q, i) { var s = .16 + i % 3 * .05; return mk(q[0] - s, 7.97, q[1] - s, q[0] + s, 7.99, q[1] + s, { d: 'star', _: null }, { em: 13, solid: 0, cast: 0 }); }), { vis: 0, solid: 0 });

    /* родители */
    b(-12.4, 0, -5.6, -5.8, 1.8, -.6, 'matt', { use: note('Mom\'s side is the window side. She sleeps days.', 'Мамина сторона у окна. Она спит днём.') }); b(-12.3, 1.8, -5.5, -5.9, 1.9, -.7, 'blank', { solid: 0, cast: 0 }); b(-12.4, 0, -5.8, -12, 3.8, -.4, 'dark'); b(-12, 1.9, -5, -10.6, 2.3, -3.4, 'white', { solid: 0 }); b(-12, 1.9, -2.8, -10.6, 2.3, -1.2, 'white', { solid: 0 });
    b(-12.4, 0, 0, -10.8, 1.9, 1.6, 'dark'); b(-12.1, 1.9, .3, -11.2, 2.15, 1.3, 'black', { solid: 0, use: note('It\'s unplugged. I built it the way I remember it.', 'Он выдернут из розетки. Я сделал, как помню.') }); b(-12.3, 1.9, 1.35, -12.05, 2.2, 1.55, 'red', { solid: 0, cast: 0 }); pic3(-12.4, 3, -8, -12.34, 3, -8, 'winb'); pic3(-9, 3.2, -8, -5, 6.8, -7.94, 'curt'); dome(-6.4, 8, -2.4, NIG, .7, 16, [-12.4, 0, -8, -.4, 8, 3.2]);

    /* двери */
    doorz('dp', .5, 3.1, -.2, 0, 'door', { lock: 1, use: parents }); doorx('db', 1.2, 3.8, 3.8, 0, 'door'); doorx('ds', 6.2, 8.8, 3.8, 0, 'doors'); doorx('dr', 16.4, 19, 3.8, 0, 'door');
    ent('glass', [mk(-.24, 3.4, 6.7, -.16, 6.4, 9, { e: 'nite', _: null }, { cast: 0, use: note('Doesn\'t work. Old engine.', 'Не работает. Движок старый.') })]); b(-.1, 3.3, 6.6, .04, 3.4, 9.1, 'metal', { solid: 0, cast: 0 }); b(-.1, 6.4, 6.6, .04, 6.5, 9.1, 'metal', { solid: 0, cast: 0 });
    b(-.3, 3.4, 6.7, -.2, 6.4, 9, 'none', { hid: 1, cast: 0 });
    bath(1); ent('mdoor', [mk(-4.2, 0, 3.72, -1.6, 6.8, 3.88, { n: 'door', s: 'door', _: 'trim' }, { cast: 0 })], { px: -1.6, pz: 3.8, spd: .35 });

    /* семь вещей, которые он украл. место каждой настоящее, кроме карла */
    thing('gnome', 3.6, .3, 10.9, [[-.3, 0, -.3, .3, .7, .3, 'gblue'], [-.24, .7, -.24, .24, 1.1, .24, 'skin'], [-.26, .55, .16, .26, .95, .3, 'beard'], [-.26, .55, -.3, .26, .95, -.16, 'beard'], [-.28, 1.1, -.28, .28, 1.3, .28, 'red'], [-.19, 1.3, -.19, .19, 1.55, .19, 'red'], [-.09, 1.55, -.09, .09, 1.8, .09, 'red']], 'Carl. He goes where he wants.', 'Карл. Он сам решает, где стоять.');
    thing('remote', 24.4, 1.4, -2.2, [[-.12, 0, -.35, .12, .1, .35, 'black'], [-.05, .1, -.25, .05, .13, -.15, 'red']], 'The remote. It works better than it did.', 'Пульт. Работает лучше, чем раньше.');
    thing('butter', 9.9, 5.6, -11.4, [[-.45, 0, -.25, .45, .07, .25, 'white'], [-.33, .07, -.14, .33, .3, .14, 'butter']], 'Butter, with the dish. The dish is fine.', 'Масло с маслёнкой. Маслёнка цела.');
    thing('clog', .7, 0, 3.1, [[-.2, 0, -.45, .2, .14, .45, 'dark'], [-.2, .14, -.45, .2, .46, .05, 'clog'], [-.17, .14, .05, .17, .2, .45, 'clog']], 'Mom\'s left clog.', 'Мамин левый сабо.');
    thing('mitten', 3.6, BASE, 26.7, [[-.18, 0, -.28, .18, .1, .28, 'mitt'], [.18, 0, -.1, .3, .09, .12, 'mitt'], [-.16, 0, .28, .16, .12, .4, 'white']], 'One mitten. Blue, left.', 'Варежка, одна. Синяя, левая.');
    thing('cup', 14.2, .35, 5.2, [[-.17, 0, -.17, .17, .45, .17, 'cup']], 'The cup. Put it back after, he gets upset.', 'Стаканчик. Потом верни, он расстраивается.');
    thing('yard', 22.8, 0, 4.7, [[-1, .9, -.03, 1, 1.9, .03, 'sign'], [-.7, 0, -.02, -.66, .9, .02, 'metal'], [.66, 0, -.02, .7, .9, .02, 'metal']], 'A yard sign. We gave the other guy his back.', 'Плакат с газона. Второму дядьке мы его вернули.');

    /* жёлтое за концом коридора. этого в .map нет */
    PLUG = [ent('plug', [mk(24, 0, .5, 24.4, 6.8, 3.1, { w: 'wallp', _: null })])]; doorz('dx', .5, 3.1, 24.2, 0, 'doory', { vis: 0, use: extra });
    room(24.4, .1, 48, 3.5, 'carpy', 0, 7.4, 'ceil'); wx(24.4, 48, -.3, .1, 0, 7.4, null, 'chevy'); wx(24.4, 48, 3.5, 3.9, 0, 7.4, 'chevy', null); [28, 34, 40].forEach(function (x) { b(x, 7.3, 1.2, x + 2, 7.4, 2.4, 'lamp', { em: GLO, solid: 0, cast: 0 }); lamp(x + 1, 6.8, 1.8, GLO, .8, 10, [24.4, 0, .1, 48, 7.4, 3.5]); }); b(24.3, .01, .6, 24.42, .06, 3, 'lamp', { em: GLO, solid: 0, cast: 0 });

    /* ---- копия лестницы. в ней на одну ступень больше ---- */
    O = [FAR, 0, 0]; shaft(1); VY = RISE; var f = RISE;
    room(-.4, -.4, 24.4, 4, 'carpr', f, f + 7.4); wx(-.4, 24.4, -.4, 0, f, f + 7.4, null, 'wallo', [[2, 4.6, f + 6.8], [10, 12.6, f + 6.8], [18, 20.6, f + 6.8]]); wx(-.4, 24.4, 3.6, 4, f, f + 7.4, 'wallo', 'cream', [[6.2, 8.8, f + 6.8], [13.4, 16, f + 6.8]]); wz(-.4, 4, -.4, 0, f, f + 7.4, null, 'wallo'); wz(-.4, 4, 24, 24.4, f, f + 7.4, 'wallo', null, [[.5, 3.1, f + 6.8]]);
    [[2, -.7], [10, -.7], [18, -.7]].forEach(function (q) { b(q[0] - .2, f, q[1], q[0] + 2.8, f + 7, q[1] + .3, { s: 'ply', _: null }); }); b(13.2, f, 4, 16.2, f + 7, 4.3, { n: 'ply', _: null }); b(24.4, f, .3, 24.7, f + 7, 3.3, { w: 'ply', _: null });
    UP = [doorx('u0', 6.2, 8.8, 3.8, f, 'doors', { no: 1 }), doorx('u1', 2, 4.6, -.2, f, 'doord', { lock: 2 }), doorx('u2', 10, 12.6, -.2, f, 'doord', { lock: 2 }), doorx('u3', 18, 20.6, -.2, f, 'doord', { lock: 2 }), doorx('u4', 13.4, 16, 3.8, f, 'doord', { lock: 2 }), doorz('u5', .5, 3.1, 24.2, f, 'doord', { lock: 2 })];
    [3, 9, 15, 21].forEach(function (x, i) { dome(x, f + 7.4, 1.8, U1 + i, .62, 9.5, [x - 3, f, 0, x + 3, f + 7.4, 3.6]); }); ent('under', [mk(23.98, f, .6, 24.02, f + .05, 3, 'lamp', { em: 12, solid: 0, cast: 0 })], { solid: 0 });
    var sh = [[-.17, 0, -.36, .17, .09, .36, 'black'], [-.16, .09, -.34, .16, .24, .34, 'white'], [-.16, .24, -.02, .16, .42, .34, 'white'], [-.18, .24, -.2, .18, .3, -.04, 'gblue']]; prop('shoe', 21.4, f, 2.2, sh, { a: .5, to: .5 }); EN.shoe.b.forEach(function (q) { q.use = shoe; });
    for (var i = 0; i < 12; i++) prop('k' + i, 1.2 + i * 1.45, f, 1.8, chair(.92, .95, 'chair'), { vis: 0, kid: 1 });
    O = [0, 0, 0]; VY = 0; prop('one', 21.75, 0, 10.8, chair(.92, .95, 'chair'), { vis: sv.up ? 1 : 0, kid: 1, a: .537, to: .537 }); EN.one.b.forEach(function (q) { q.use = note('That isn\'t mine.', 'Это не моё.'); });
  }
  function thing(id, x, y, z, L, en, ru) { var e = prop(id, x, y, z, L, { vis: sv.got.indexOf(id) < 0 ? 1 : 0 }); var u = function () { if (!e.vis) return; e.vis = 0; sv.got.push(id); PS.save(); at('h_pick', .45); say(en, ru); count(); }; e.b.forEach(function (q) { q.use = u; }); e.b.push(mk(x - .4, y, z - .4, x + .4, y + .7, z + .4, 'none', { hid: 1, solid: 0, cast: 0, use: u, ent: e })); }
  var hid = 0; function count(n) { var i = ++hid; hud.textContent = T('BAGEL TOOK ', 'УКРАЛ БЕЙГЛ: ') + (n || sv.got.length) + T(' of 7', ' из 7'); if (sv.got.length === 7 && !n) sc.to(function () { at('h_fridge', .5, { x: 9.9, z: -10.4 }); }, 1500); sc.to(function () { if (i === hid) hud.textContent = ''; }, 5200); }

  /* ================= ЧТО ДЕЛАЮТ ВЕЩИ ================= */
  var G = [], tm = 0, tvOn = 0, ringing = null, rung = 0, busy = null, dead = 0;
  for (var gi = 0; gi < 14; gi++) G.push({ on: 1, v: 0, c: [1, .86, .62] }); G[KIT].c = [1, .93, .74]; G[OUR].c = [.98, .9, .76]; G[BAT].c = [1, .92, .84]; G[BAS].c = [1, .84, .56]; G[BAS].on = 0; G[NIG].c = [.5, .56, .74]; G[NIG].on = 1; G[GLO].c = [.62, .74, 1]; G[GLO].on = 0; G[HAL].c = [1, .85, .58]; [6, 7, 8, 9].forEach(function (i) { G[i].c = [1, .74, .42]; });
  function fridge() { if (sv.got.length < 7) { say('It\'s a rectangle, Kevin.', 'Это прямоугольник, Кевин.'); return; } var e = EN.frd; e.to = e.to ? 0 : 1.75; at('h_fridge', .5); if (e.to && !sv.fr) { sv.fr = 1; PS.save(); say('Fine. It opens. You had to find all seven first.', 'Ладно. Открывается. Сначала надо было найти все семь.'); } }
  function closet() { var o = EN.cl1.to ? 0 : 1; EN.cl1.to = o ? 1.9 : 0; EN.cl2.to = o ? -1.9 : 0; at('h_ward', .5, { dur: 2.2 }); }
  function tv() { tvOn = tvOn ? 0 : 1; EN.scr.vis = tvOn; at(tvOn ? 'h_tvon' : 'tvoff', .4); }
  function phone() {
    if (busy) { busy.stop(); busy = null; at('h_hook', .5); return; }
    if (ringing) { ringing.stop(); ringing = null; at('h_hook', .5); busy = A.sfx('h_sock1', { vol: 0 }); var on = busy, n = 0; (function k() { if (busy !== on || sc.dead) return; if (n++ < 13) { A.sfx('h_sock' + ri(1, 4), { vol: .05 + n * .012, low: 900, rate: .9 }); sc.to(k, 640); } else sc.to(function () { if (busy !== on) return; A.sfx('h_sit', { vol: .4, low: 1500 }); sc.to(function () { if (busy !== on) return; busy = null; at('h_hook', .5); say('I never wired that to anything.', 'Я его ни к чему не подключал.'); }, 2600); }, 900); })(); return; }
    at('h_hook', .5); busy = A.sfx('h_tone', { vol: .16, low: 2600, loop: true }); var me = busy; sc.to(function () { if (busy === me) { busy.stop(); busy = null; at('h_hook', .45); } }, 7000);
  }
  var please = 0, typed = '';
  function parents(e) { if (e.lock) { at('handle', .45); if (P.duck) { please++; if (please > 3) polite(); } else { please = 0; say('Locked. She works nights.', 'Заперто. Она работает в ночь.'); } } else swing(e); }
  function polite() { var e = EN.dp; if (!e.lock || !P.duck || Math.hypot(P.x, P.z - 1.8) > 5) return; e.lock = 0; at('h_lock', .5, { x: 0, z: 1.8 }); sc.to(function () { swing(e); }, 900); }
  function extra(e) { e.lock = 0; swing(e); }
  function swing(e, far) { if (e.to) { e.to = 0; at('creak2', .22, far); return; } var s = e.ax === 'x' ? (P.z > e.pz ? 1 : -1) : (P.x > e.px ? -1 : 1); e.to = s * 1.62; e.ot = tm; at('creak', .3, Object.assign({ dur: 2.2 }, far || {})); }
  function useDoor(e) {
    if (e.use) { e.use(e); return; } if (e.lock === 2) { at('knob_rattle', .5); if (!e.back && !up.done) { e.back = 1; sc.to(function () { if (!up.dark) at('h_knob', .5, { x: e.px + 1.2, z: e.pz }); }, 1700); } return; } swing(e);
  }
  /* звук из точки: тише вдали, слева или справа */
  function at(n, v, o) { o = o || {}; var X = o.x, k = { dur: o.dur, low: o.low, rate: o.rate, at: o.at }; if (X != null) { var dx = X - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz) + .01, r = (-Math.sin(P.a) * dx + Math.cos(P.a) * dz) / d; v = v / (1 + d * d * .012); k.pan = Math.max(-.9, Math.min(.9, r * Math.min(1, d / 3))); if (d > 12 && !k.low) k.low = 2400; } k.vol = Math.min(.85, calm ? Math.min(v, .35) : v); return A.sfx(n, k); }

  /* ================= СВЕТ: печётся один раз, пока висит LOADING ================= */
  var AW = 1024, AH = 512, lm = [0, 1, 2].map(function () { return new Uint8Array(AW * AH * 4); }), sx = 1, sy = 1, sh = 0, FC = [], batch = {}, CAST;
  var DIR = { w: [-1, 0, 0], e: [1, 0, 0], n: [0, 0, -1], s: [0, 0, 1], d: [0, -1, 0], u: [0, 1, 0] };
  function inside(x, y, z, me) { for (var i = 0; i < CAST.length; i++) { var q = CAST[i]; if (q !== me && x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1 && z > q.z0 && z < q.z1) return true; } return false; }
  function faces(q, key) {
    if (q.hid) return; for (var k in DIR) {
      var t = k in q.t ? q.t[k] : q.t._; if (!t) continue; var n = DIR[k], p0, uu, vv, lu, lv, X0 = q.x0, X1 = q.x1, Y0 = q.y0, Y1 = q.y1, Z0 = q.z0, Z1 = q.z1;
      /* угол слева сверху, куда идёт u, куда идёт v (вниз) */
      if (k === 's') { p0 = [X0, Y1, Z1]; uu = [1, 0, 0]; vv = [0, -1, 0]; lu = X1 - X0; lv = Y1 - Y0; } else if (k === 'n') { p0 = [X1, Y1, Z0]; uu = [-1, 0, 0]; vv = [0, -1, 0]; lu = X1 - X0; lv = Y1 - Y0; } else if (k === 'e') { p0 = [X1, Y1, Z1]; uu = [0, 0, -1]; vv = [0, -1, 0]; lu = Z1 - Z0; lv = Y1 - Y0; } else if (k === 'w') { p0 = [X0, Y1, Z0]; uu = [0, 0, 1]; vv = [0, -1, 0]; lu = Z1 - Z0; lv = Y1 - Y0; } else if (k === 'u') { p0 = [X0, Y1, Z0]; uu = [1, 0, 0]; vv = [0, 0, 1]; lu = X1 - X0; lv = Z1 - Z0; } else { p0 = [X0, Y0, Z1]; uu = [1, 0, 0]; vv = [0, 0, -1]; lu = X1 - X0; lv = Z1 - Z0; }
      if (lu < .001 || lv < .001) continue;
      if (!q.ent) { var hidn = 1; [[.5, .5], [.04, .04], [.96, .04], [.04, .96], [.96, .96]].forEach(function (s) { if (hidn && !inside(p0[0] + uu[0] * lu * s[0] + vv[0] * lv * s[1] + n[0] * .03, p0[1] + uu[1] * lu * s[0] + vv[1] * lv * s[1] + n[1] * .03, p0[2] + uu[2] * lu * s[0] + vv[2] * lv * s[1] + n[2] * .03, q)) hidn = 0; }); if (hidn) continue; }
      var w = q.em != null ? 1 : Math.max(2, Math.min(30, Math.ceil(lu / 1.05) + 1)), h = q.em != null ? 1 : Math.max(2, Math.min(24, Math.ceil(lv / 1.05) + 1)); if (sx + w + 1 > AW) { sx = 1; sy += sh + 1; sh = 0; } var fx = sx, fy = sy; sx += w + 1; sh = Math.max(sh, h);
      var u0, v0, u1, v1; if (FIT[t]) { u0 = v0 = 0; u1 = v1 = 1; } else { var base = k === 'u' || k === 'd' ? [p0[0] / 8, p0[2] / 8 * (k === 'd' ? -1 : 1)] : [(p0[0] * uu[0] + p0[2] * uu[2]) / 8, (8 + q.vy - p0[1]) / 8]; if (t === 'wallo') base[1] = (RISE + 7.4 - p0[1]) / 7.4; u0 = base[0]; v0 = base[1]; u1 = u0 + lu / 8; v1 = v0 + lv / (t === 'wallo' ? 7.4 : 8); if (q.ent && !q.ent.door) { u1 = u0 + Math.max(.12, lu / 4); v1 = v0 + Math.max(.12, lv / 4); } }
      var bk = key + '|' + t + '|' + (q.em == null ? '' : q.em), V = batch[bk] || (batch[bk] = { t: t, em: q.em, e: q.ent, v: [] });
      [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(function (s) { V.v.push(p0[0] + uu[0] * lu * s[0] + vv[0] * lv * s[1], p0[1] + uu[1] * lu * s[0] + vv[1] * lv * s[1], p0[2] + uu[2] * lu * s[0] + vv[2] * lv * s[1], u0 + (u1 - u0) * s[0], v0 + (v1 - v0) * s[1], (fx + .5 + (w - 1) * s[0]) / AW, (fy + .5 + (h - 1) * s[1]) / AH); });
      if (q.em == null) FC.push([p0, uu, vv, lu, lv, n, fx, fy, w, h, q]);
    }
  }
  function dark(L, x, y, z, me) { var dx = L.x - x, dy = L.y - y, dz = L.z - z, C = L.c, i, q, a, e, t0, t1, s; for (i = 0; i < C.length; i++) { q = C[i]; if (q === me) continue; t0 = .012; t1 = .97; if (Math.abs(dx) < 1e-6) { if (x < q.x0 || x > q.x1) continue; } else { a = (q.x0 - x) / dx; e = (q.x1 - x) / dx; if (a > e) { s = a; a = e; e = s; } if (a > t0) t0 = a; if (e < t1) t1 = e; if (t0 >= t1) continue; } if (Math.abs(dy) < 1e-6) { if (y < q.y0 || y > q.y1) continue; } else { a = (q.y0 - y) / dy; e = (q.y1 - y) / dy; if (a > e) { s = a; a = e; e = s; } if (a > t0) t0 = a; if (e < t1) t1 = e; if (t0 >= t1) continue; } if (Math.abs(dz) < 1e-6) { if (z < q.z0 || z > q.z1) continue; } else { a = (q.z0 - z) / dz; e = (q.z1 - z) / dz; if (a > e) { s = a; a = e; e = s; } if (a > t0) t0 = a; if (e < t1) t1 = e; if (t0 >= t1) continue; } return true; } return false; }
  function bakeFace(f) {
    var p0 = f[0], uu = f[1], vv = f[2], lu = f[3], lv = f[4], n = f[5], w = f[8], h = f[9], me = f[10], i, j, k, mu = Math.min(.18, lu * .3), mv = Math.min(.18, lv * .3), cx = p0[0] + uu[0] * lu / 2 + vv[0] * lv / 2, cy = p0[1] + vv[1] * lv / 2, cz = p0[2] + uu[2] * lu / 2 + vv[2] * lv / 2, R = Math.hypot(lu, lv) / 2;
    var L = LT.filter(function (l) { return Math.hypot(l.x - cx, l.y - cy, l.z - cz) < l.r + R; });
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
      var a = mu + (lu - 2 * mu) * i / (w - 1), e = mv + (lv - 2 * mv) * j / (h - 1), x = p0[0] + uu[0] * a + vv[0] * e + n[0] * .05, y = p0[1] + vv[1] * e + n[1] * .05, z = p0[2] + uu[2] * a + vv[2] * e + n[2] * .05, at4 = ((f[7] + j) * AW + f[6] + i) * 4, acc = {};
      for (k = 0; k < L.length; k++) { var l = L[k], dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > l.r) continue; var cut = 1 - (d / l.r) * (d / l.r); cut *= cut; var zn = l.zn, v = 0; if (zn && x > zn[0] && x < zn[3] && y > zn[1] && y < zn[4] && z > zn[2] && z < zn[5]) v = l.i * .3 * cut * (.82 + .18 * n[1]); var nl = (dx * n[0] + dy * n[1] + dz * n[2]) / d; if (nl > 0) { var lit = 0, s; for (s = 0; s < 3; s++) { var J = { x: l.x + [0, .45, -.35][s], y: l.y, z: l.z + [.1, -.35, .4][s], c: l.c }; if (!dark(J, x, y, z, me)) lit++; } v += l.i * (.25 + .75 * nl) * cut * 1.5 / (1 + d * d * .035) * lit / 3; } acc[l.g] = (acc[l.g] || 0) + v; }
      for (k in acc) lm[k >> 2][at4 + (k & 3)] = Math.min(255, acc[k] * 128);
    }
  }

  /* ================= ВИДЕОКАРТА ================= */
  function sha(t, s) { var q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(q)); return q; }
  var pr = gl.createProgram(); gl.attachShader(pr, sha(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec2 u,l;uniform mat4 m,o;varying vec2 a,b;varying vec3 w;void main(){vec4 q=o*vec4(p,1.);w=q.xyz;a=u;b=l;gl_Position=m*q;}'));
  gl.attachShader(pr, sha(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 a,b;varying vec3 w;uniform sampler2D t,l0,l1,l2;uniform vec3 g[12];uniform vec3 em,eye,dir;uniform float ea,fl,fd,wh,am;void main(){vec4 c=texture2D(t,a);if(c.a<.5)discard;vec4 x=texture2D(l0,b),y=texture2D(l1,b),z=texture2D(l2,b);vec3 L=g[0]*x.r+g[1]*x.g+g[2]*x.b+g[3]*x.a+g[4]*y.r+g[5]*y.g+g[6]*y.b+g[7]*y.a+g[8]*z.r+g[9]*z.g+g[10]*z.b+g[11]*z.a;L=L*2.+vec3(am);if(fl>0.){vec3 q=w-eye;float r=length(q);L+=fl*vec3(1.,.95,.8)*smoothstep(.87,.975,dot(q/r,dir))*min(1.3,9./(6.+r*r*.16));}vec3 o=c.rgb*mix(min(L,vec3(1.7)),em,ea);vec2 d=mod(floor(gl_FragCoord.xy),2.);float h=(d.x+d.y*2.-d.x*d.y*4.+.5)*.25;o=floor(clamp(o,0.,1.)*vec3(31.,47.,31.)+h)/vec3(31.,47.,31.);gl_FragColor=vec4(mix(o*fd,vec3(1.),wh),1.);}'));
  gl.linkProgram(pr); gl.useProgram(pr); var U = {}; 'm o t l0 l1 l2 g em ea eye dir fl fd wh am'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); }); var aP = gl.getAttribLocation(pr, 'p'), aU = gl.getAttribLocation(pr, 'u'), aL = gl.getAttribLocation(pr, 'l');
  var TX = {}, wait = 0;
  function tex(n) {
    if (TX[n]) return TX[n]; var t = TX[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([90, 84, 74, 255])); if (n === 'noise' || n === 'none') { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; }
    var i = new Image(); wait++; i.onload = function () { wait--; if (sc.dead) return; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); if (n === 'dent' || n === 'star' || n === 'plate') { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); } }; i.onerror = function () { wait--; }; i.src = PS.root + 'img/house/' + n + '.png'; return t;
  }
  var LX = lm.map(function () { return gl.createTexture(); }), DR = [], nz = new Uint8Array(48 * 32 * 4);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.uniform1i(U.t, 0); gl.uniform1i(U.l0, 1); gl.uniform1i(U.l1, 2); gl.uniform1i(U.l2, 3);
  function upload() {
    for (var k in batch) { var q = batch[k]; q.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q.v), gl.STATIC_DRAW); q.n = q.v.length / 7; q.v = null; q.tx = tex(q.t); DR.push(q); }
    LX.forEach(function (t, i) { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, AW, AH, 0, gl.RGBA, gl.UNSIGNED_BYTE, lm[i]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }); gl.activeTexture(gl.TEXTURE0); lm = null; FC = batch = null;
  }
  sc.add(function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); });
  function mul(a, m) { var r = new Float32Array(16), i, j, k; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { var s = 0; for (k = 0; k < 4; k++) s += a[k * 4 + j] * m[i * 4 + k]; r[i * 4 + j] = s; } return r; }
  var ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), FW = [0, 0, 0], MV;
  function camera() {
    var cp = Math.cos(P.v), f = [Math.cos(P.a) * cp, Math.sin(P.v), Math.sin(P.a) * cp], r = [-Math.sin(P.a), 0, Math.cos(P.a)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], e = [P.x + shk * rand(-.06, .06), P.y + P.eye + bobv + shk * rand(-.06, .06), P.z]; if (u[1] < 0) u = [-u[0], -u[1], -u[2]];
    var ro = tilt, cr = Math.cos(ro), sr = Math.sin(ro), r2 = [r[0] * cr + u[0] * sr, r[1] * cr + u[1] * sr, r[2] * cr + u[2] * sr], u2 = [u[0] * cr - r[0] * sr, u[1] * cr - r[1] * sr, u[2] * cr - r[2] * sr];
    var V = [r2[0], u2[0], -f[0], 0, r2[1], u2[1], -f[1], 0, r2[2], u2[2], -f[2], 0, -(r2[0] * e[0] + r2[1] * e[1] + r2[2] * e[2]), -(u2[0] * e[0] + u2[1] * e[1] + u2[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1], N = .08, R = 90, x = 1.02, pj = [x, 0, 0, 0, 0, x * W / H, 0, 0, 0, 0, -(R + N) / (R - N), -1, 0, 0, -2 * R * N / (R - N), 0]; FW = f; MV = [r, u, f, e]; return [mul(pj, V), e, f];
  }
  function draw() {
    var C = camera(), far = P.x > 50, i; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.m, false, C[0]); gl.uniform3fv(U.eye, C[1]); gl.uniform3fv(U.dir, C[2]); gl.uniform1f(U.fl, P.torch ? torchv : 0); gl.uniform1f(U.fd, fade); gl.uniform1f(U.wh, white); gl.uniform1f(U.am, amb);
    var L = new Float32Array(36); for (i = 0; i < 12; i++) { L[i * 3] = G[i].c[0] * G[i].v; L[i * 3 + 1] = G[i].c[1] * G[i].v; L[i * 3 + 2] = G[i].c[2] * G[i].v; } gl.uniform3fv(U.g, L);
    for (i = 0; i < DR.length; i++) {
      var q = DR[i], e = q.e; if (e) { if (!e.vis || (e.px > 45) !== far) continue; var m = ID; if (e.a || e.dx) { var co = Math.cos(e.a), si = Math.sin(e.a), X = e.px, Z = e.pz; m = new Float32Array([co, 0, -si, 0, 0, 1, 0, 0, si, 0, co, 0, X - co * X - si * Z + (e.dx || 0), 0, Z + si * X - co * Z + (e.dz || 0), 1]); } gl.uniformMatrix4fv(U.o, false, m); } else gl.uniformMatrix4fv(U.o, false, ID);
      var em = [0, 0, 0], ea = 0; if (q.em != null) { ea = 1; var v; if (q.em < 12) { v = G[q.em].v; var z0 = up.dark && !v ? 0 : .12; em = [z0 + G[q.em].c[0] * v * 1.1, z0 + G[q.em].c[1] * v * 1.15, z0 + G[q.em].c[2] * v * 1.25]; } else if (q.em === 12) em = q.t === 'lamp' ? [.7 * under, .72 * under, .8 * under] : [1, 1, 1]; else em = [.75, .9, .7]; } gl.uniform3fv(U.em, em); gl.uniform1f(U.ea, ea);
      gl.bindTexture(gl.TEXTURE_2D, q.tx); gl.bindBuffer(gl.ARRAY_BUFFER, q.buf); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(aU, 2, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(aL, 2, gl.FLOAT, false, 28, 20); gl.drawArrays(gl.TRIANGLES, 0, q.n);
    }
  }
  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aU); gl.enableVertexAttribArray(aL);

  /* ================= ИГРОК ================= */
  var P = { x: 19, y: 0, z: -8.6, a: Math.PI, v: 0, vy: 0, eye: 5.2, h: 5.6, gnd: 1, duck: 0, torch: 0 }, K = {}, shk = 0, tilt = 0, bobv = 0, bob = 0, fade = 0, white = 0, amb = .035, torchv = 1, under = 1, SOL = [];
  function boxOf(q) { var e = q.ent; if (!e || !e.a) return q; var k = Math.cos(e.a), s = Math.sin(e.a), xs = [], zs = []; [[q.x0, q.z0], [q.x1, q.z0], [q.x0, q.z1], [q.x1, q.z1]].forEach(function (p) { var x = p[0] - e.px, z = p[1] - e.pz; xs.push(e.px + x * k + z * s); zs.push(e.pz - x * s + z * k); }); return { x0: Math.min.apply(0, xs), x1: Math.max.apply(0, xs), y0: q.y0, y1: q.y1, z0: Math.min.apply(0, zs), z1: Math.max.apply(0, zs) }; }
  function hit(x, y, z) { var r = .62, h = P.h, top = null, i; for (i = 0; i < SOL.length; i++) { var q = SOL[i], e = q.ent; if (e && (!e.vis || !e.solid || Math.abs(e.a) > .25)) continue; if (x + r > q.x0 && x - r < q.x1 && z + r > q.z0 && z - r < q.z1 && y + h > q.y0 && y + .02 < q.y1) { if (top == null || q.y1 > top) top = q.y1; } } return top; }
  function go(dx, dz) { var t = hit(P.x + dx, P.y, P.z + dz); if (t == null) { P.x += dx; P.z += dz; return true; } if (P.gnd && t - P.y <= .85 && hit(P.x + dx, t, P.z + dz) == null) { P.eye -= t - P.y; P.y = t; P.x += dx; P.z += dz; return true; } return false; }
  function ray(ox, oy, oz, d, far) { var best = far, w = null, all = B.concat(ENB); for (var i = 0; i < all.length; i++) { var s = all[i], e = s.ent; if (e && !e.vis) continue; if (s.hid && !s.use) continue; var q = boxOf(s), t0 = 0, t1 = best, k; for (k = 0; k < 3; k++) { var o = [ox, oy, oz][k], v = d[k], lo = [q.x0, q.y0, q.z0][k], hi = [q.x1, q.y1, q.z1][k]; if (Math.abs(v) < 1e-7) { if (o < lo || o > hi) { t1 = -1; break; } } else { var a = (lo - o) / v, b2 = (hi - o) / v; if (a > b2) { var tt = a; a = b2; b2 = tt; } if (a > t0) t0 = a; if (b2 < t1) t1 = b2; if (t0 > t1) { t1 = -1; break; } } } if (t1 >= 0 && t0 < best && t0 > 0) { best = t0; w = s; } } return w; }
  function use(nx, ny) { if (!run || up.dark) return; var r = MV[0], u = MV[1], f = MV[2], e = MV[3], a = (nx || 0) / 1.02, b1 = (ny || 0) / (1.02 * W / H), d = [f[0] + r[0] * a + u[0] * b1, f[1] + r[1] * a + u[1] * b1, f[2] + r[2] * a + u[2] * b1], l = Math.hypot(d[0], d[1], d[2]), w = ray(e[0], e[1], e[2], [d[0] / l, d[1] / l, d[2] / l], 5.2); if (!w) return; if (w.use) w.use(); else if (w.ent && w.ent.door) useDoor(w.ent); else A.sfx('h_no', { vol: .18 }); }
  var ENB = [], run = 0;

  /* мышь, клавиши, палец */
  function lock() { return document.pointerLockElement === c; } var drag = null; c.style.touchAction = 'none'; c.style.cursor = 'crosshair';
  sc.on(document, 'keydown', function (e) { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; var r = c.getBoundingClientRect(); if (r.bottom < 40 || r.top > innerHeight - 40) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (/^[a-z]$/i.test(e.key)) { typed = (typed + e.key.toLowerCase()).slice(-6); if (typed === 'please') polite(); } if (e.repeat) return; K[e.code] = 1; if (e.code === 'KeyE' || e.code === 'Enter') use(); if (e.code === 'KeyF') { P.torch = P.torch ? 0 : 1; A.sfx('flashlight', { vol: .35 }); } });
  sc.on(document, 'keyup', function (e) { K[e.code] = 0; }); sc.on(window, 'blur', function () { K = {}; });
  sc.on(document, 'pointerlockchange', function () { dot.style.display = lock() ? '' : 'none'; if (!lock()) K = {}; });
  function look(x, y, k) { P.a += x * k; P.v = Math.max(-1.45, Math.min(1.45, P.v - y * k)); }
  sc.on(document, 'mousemove', function (e) { if (lock() && !dead) look(Math.max(-150, Math.min(150, e.movementX || 0)), Math.max(-150, Math.min(150, e.movementY || 0)), .0024); });
  sc.on(c, 'pointerdown', function (e) { if (lock()) { use(); return; } c.focus({ preventScroll: true }); drag = { x: e.clientX, y: e.clientY, t: Date.now(), m: 0, k: e.pointerType }; if (e.pointerType !== 'mouse') try { c.setPointerCapture(e.pointerId); } catch (q) {} });
  sc.on(document, 'pointermove', function (e) { if (!drag || lock()) return; var x = e.clientX - drag.x, y = e.clientY - drag.y, k = 1.9 / c.getBoundingClientRect().width; drag.m += Math.abs(x) + Math.abs(y); drag.x = e.clientX; drag.y = e.clientY; if (drag.m > 5) look(-x, -y, -k * (drag.k === 'mouse' ? 1 : 1.25)); });
  sc.on(document, 'pointerup', function (e) { if (!drag) return; var d = drag; drag = null; if (d.m > 8 || Date.now() - d.t > 600) return; var r = c.getBoundingClientRect(); if (d.k === 'mouse' && c.requestPointerLock) { try { var q = c.requestPointerLock(); if (q && q.catch) q.catch(function () {}); } catch (x) {} } use((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); });
  sc.on(c, 'contextmenu', function (e) { e.preventDefault(); });
  var pad = PS.el('div'); pad.className = 'pad'; pad.innerHTML = '<button type="button" data-k="ArrowLeft">&#9668;</button><button type="button" data-k="ArrowUp">&#9650;</button><button type="button" data-k="ArrowDown">&#9660;</button><button type="button" data-k="ArrowRight">&#9658;</button><button type="button" class="go" data-k="Space">' + T('jump', 'прыг') + '</button><button type="button" class="go" data-d="1">' + T('duck', 'сесть') + '</button>'; box.parentNode.insertBefore(pad, box.nextSibling);
  PS.$$('button', pad).forEach(function (q) { var k = q.dataset.k; sc.on(q, 'pointerdown', function (e) { e.preventDefault(); if (q.dataset.d) { P.hold = P.hold ? 0 : 1; q.style.borderStyle = P.hold ? 'inset' : ''; } else K[k] = 1; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { sc.on(q, n, function () { if (k) K[k] = 0; }); }); sc.on(q, 'contextmenu', function (e) { e.preventDefault(); }); });

  /* ================= ШАГИ, СЧЁТ СТУПЕНЕЙ, И ТО, ЧЕГО В СПИСКЕ ОБЪЕКТОВ НЕТ ================= */
  var step = 0, st = -1, stT = 0, lastY = 0, over = { on: 0, next: 60, end: 0, was: 0 }, up = { n: 0, dark: 0, done: 0 }, base = { t: 0, was: 0 }, flick = 1, seenMir = 0, inB = 0;
  function ground() { var x = P.x > 50 ? P.x - FAR : P.x, z = P.z; if (P.y < -.2 && z < 14.6) return 'stair'; if (P.y < -5) return 'conc'; if (P.x > 50) return 'carp'; if (x < 0 || (x > 12 && x < 24 && z > 4)) return 'carp'; if (x > 24.4 && z > 0) return 'carp'; if ((x < 11.2 && z < -.4) || (x < 5 && z > 4)) return 'tile'; return 'wood'; }
  function foot() { var g = ground(), n = { wood: 5, carp: 4, tile: 4, conc: 4, stair: 5 }[g]; A.sfx('h_' + g + ri(1, n), { vol: { wood: .26, carp: .22, tile: .24, conc: .26, stair: .34 }[g] * rand(.8, 1.1) * (P.duck ? .5 : 1), rate: rand(.94, 1.06), pan: (step = -step || .1) }); }
  function above(v) { A.sfx('h_wood' + ri(1, 5), { vol: v, rate: rand(.72, .8), low: 520, pan: rand(-.15, .15) }); }
  function stairs() {
    var z = P.z, x = P.x > 50 ? P.x - FAR : P.x, on = x > 5.9 && x < 9.1 && z > 3 && z < 15.6, B2 = P.x > 50; if (!on) { if (num.textContent) num.textContent = ''; st = -1; return; }
    var lev = Math.round((P.y - BASE) / RISE); if (st < 0) { st = lev; return; } if (lev === st) { if (tm - stT > 2.6) num.textContent = ''; return; } var d = lev > st ? 1 : -1; st = lev; stT = tm; num.textContent = (d > 0 ? lev : 13 - lev) || ''; if (B2 && lev === 14 && d > 0) { stT = tm + 1.5; up.n++; }
  }
  function jumpTo(dx) { P.x += dx; UP[0].to = UP[0].a = 0; EN.ds.to = EN.ds.a = 0; }
  function story(dt) {
    var far = P.x > 50, rel = far ? P.x - FAR : P.x, low = P.y < -5.4 && P.z > 14.6;
    /* второй раз по той же лестнице выходишь не туда */
    if (low && !far) base.t += dt; if (!far && !up.done && base.t > 7 && (tm > 80 || sv.got.length > 3 || sv.n > 1) && rel > 5.9 && rel < 9.1 && P.z < 13.6 && P.z > 11.6 && P.y < -4.6 && Math.sin(P.a) < -.3) { jumpTo(FAR); A.ambient('house', 0, 2); A.ambient('tv_behind_wall', .001, 1); }
    if (far && P.z > 11.4 && P.z < 14 && P.y < -4.6 && (up.done ? 1 : Math.sin(P.a) > .3)) { jumpTo(-FAR); if (up.done) home(); A.ambient('house', .22, 4); A.ambient('tv_behind_wall', 0, 1); }
    if (far) { if (!up.done && !up.dark && P.y > .3 && P.z < 4) { if (!inB) { inB = 1; A.ambient('fluor_flicker', .035, 3); if (EN.u0.to) sc.to(function () { if (EN.u0.to && P.z < 3.4) swing(EN.u0); }, 2600); } A.ambient('tv_behind_wall', Math.min(.3, .05 + Math.max(0, rel - 4) * .014), .5); } chairs(dt); }
    /* шаги этажом выше. второго этажа нет */
    if (!far && P.y > -.3) { if (!over.on && tm > over.next) { over.on = 1; over.end = tm + 26; } if (over.on && tm > over.end) { over.on = 0; over.next = tm + rand(50, 90); } }
    /* зеркало заработало */
    if (sv.up && !far && rel > 0 && rel < 5 && P.z > 4 && P.z < 9.6) { if (EN.db.to && !G.mir) { G.mir = 1; } var lk = -Math.cos(P.a); if (lk > .75 && P.z > 5.6) { seenMir += dt; if (seenMir > 2.4 && !EN.mdoor.to) { EN.mdoor.to = 1.35; at('creak2', .3, { low: 1300, x: -3, z: 4, dur: 3 }); } } }
    if (tm > 150 && !rung && !far && P.y > -.3 && !up.dark) { rung = 1; var n = 0; (function k() { if (sc.dead || (n && !ringing) || n++ > 6) { ringing = null; return; } ringing = at('h_ring', .5, { x: 0, z: -3.2 }); sc.to(k, 4600); })(); }
    if (P.x > 41 && !far) { dead = 1; fade = 0; if (lock()) document.exitPointerLock(); PS.go(PS.lr + 'maze.html'); }
    var stand = !far && P.gnd && P.y > 2.8 && P.y < 3.4 && P.x > 4.4 && P.x < 6.9 && P.z < -9.8; if (stand !== !!P.stove) { P.stove = stand; if (stand) { EN.fr.vis = EN.frd.vis = 0; if (sv.got.indexOf('butter') < 0) EN.butter.vis = 0; say('Told you.', 'Я же говорил.'); } else { EN.fr.vis = EN.frd.vis = 1; if (sv.got.indexOf('butter') < 0) EN.butter.vis = 1; } }
  }
  /* в коридоре лежит то, чего он никогда не крал */
  function shoe() {
    if (up.dark || up.done || !EN.shoe.vis) return; EN.shoe.vis = 0; at('h_pick', .4); count(8); up.dark = 1; A.ambient('tv_behind_wall', 0, .05); A.ambient('fluor_flicker', 0, .05); under = 0; sc.to(function () { say('That isn\'t on the list.', 'Этого в списке нет.', 3200); }, 700);
    [0, 1, 2, 3].forEach(function (i) { sc.to(function () { G[U1 + i].on = 0; G[U1 + i].v = 0; at('h_loff', .75, { x: FAR + 3 + i * 6, z: 1.8, rate: .8 }); }, 3600 + i * 1150); });
    sc.to(function () { P.torch = 0; torchv = 0; amb = 0; for (var i = 0; i < 12; i++) { var e = EN['k' + i]; e.vis = 1; e.dx = e.dz = 0; e.wx = e.px; e.wz = e.pz; e.a = e.to = Math.atan2(-(P.x - e.px), -(P.z - e.pz)); } UP.forEach(function (d) { d.lock = 0; }); }, 7150);
    [0, 1, 2, 3, 4].forEach(function (i) { sc.to(function () { at('h_chair', .16 + i * .07, { x: FAR + 4 + i * 3.6, z: 1.8, rate: .9 + i * .04 }); }, 7900 + i * 620); });
    sc.to(function () {                                               /* одна вспышка */
      UP.forEach(function (d, i) { d.to = d.a = (d.ax === 'x' ? (d.pz > 2 ? 1 : -1) : 1) * 1.6; if (d.id === 'u5') d.to = d.a = -1.6; }); [6, 7, 8, 9].forEach(function (i) { G[i].on = 1; G[i].v = 1.7; }); amb = .3; shk = 1; if (Math.cos(P.a) > -.7) P.a = Math.PI + .06; P.v = -.1;
      A.sfx('h_slam', { vol: calm ? .3 : .85 }); A.sfx('boom', { vol: calm ? .15 : .7 }); A.sfx('slam2', { vol: calm ? .15 : .6, rate: .7, delay: .05 });
    }, 12400);
    sc.to(function () { [6, 7, 8, 9].forEach(function (i) { G[i].on = 0; G[i].v = 0; }); amb = 0; shk = .3; }, 13050);
    sc.to(function () { shk = 0; for (var i = 0; i < 12; i++) { var e = EN['k' + i], s = i % 2 ? 1 : -1; e.dz = s * 1.12; e.wz = e.pz + e.dz; } G[U1].on = 1; at('h_lon', .5, { x: FAR + 3, z: 1.8 }); torchv = 1; amb = .03; }, 16800);
    sc.to(function () { G[U1 + 2].on = 1; up.dark = 0; up.done = 1; sv.up = 1; PS.save(); A.ambient('wind_under_door', .12, 4); }, 18000);
  }
  /* они поворачиваются, только когда на них не смотришь */
  function chairs(dt) { if (!up.done) return; for (var i = 0; i < 12; i++) { var e = EN['k' + i], dx = P.x - e.wx, dz = P.z - e.wz, d = Math.hypot(dx, dz), seen = -(dx * FW[0] + dz * FW[2]) / (d + .01) > .45, a = Math.atan2(-dx, -dz), df = Math.atan2(Math.sin(a - e.a), Math.cos(a - e.a)); if (!seen && Math.abs(df) > .5 && P.y > 0) { e.a = e.to = a; if (Math.random() < .5) at('h_chair', .2, { x: e.wx, z: e.wz, rate: rand(.9, 1.15) }); } } }
  function home() { up.home = 1; [KIT, LIV, OUR, BAT].forEach(function (g) { G[g].on = 0; }); EN.one.vis = 1; EN.glass.vis = 0; if (!tvOn) { tvOn = 1; EN.scr.vis = 1; } A.ambient('wind_under_door', 0, 3); over.next = tm + 6; }

  /* ================= КАДР ================= */
  var last = 0, slow = 0, nT = 0, vol = {};
  function amb2(n, v) { v = v < .012 ? 0 : v; if (Math.abs((vol[n] || 0) - v) > .012 || (!v && vol[n])) { vol[n] = v; A.ambient(n, v, .5); } }
  function near(x, y, z, r) { var d = Math.hypot(P.x - x, (P.y + 3 - y) * 1.5, P.z - z); return Math.max(0, 1 - d / r); }
  function tick(n) {
    if (dead) return false; if (n - last < 15) return; var dt = Math.min(.05, (n - last) / 1000); slow = slow * .96 + (n - last) * .04; last = n; tm += dt; fade = Math.min(1, fade + dt * 1.4);
    if (slow > 46 && W > 320 && tm > 4) { W = c.width = 320; H = c.height = 200; }
    var f = (K.ArrowUp || K.KeyW ? 1 : 0) - (K.ArrowDown || K.KeyS ? 1 : 0), s = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0), t = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0); P.a += t * dt * 2.2; var fr = up.dark && torchv === 0; if (fr) f = s = 0;
    var want = (K.KeyC || K.ShiftLeft || K.ShiftRight || P.hold) ? 1 : 0; if (want !== P.duck) { if (want) { P.duck = 1; P.h = 3.2; } else { P.h = 5.6; if (hit(P.x, P.y, P.z) != null) P.h = 3.2; else P.duck = 0; } }
    var v = (P.duck ? 3.4 : 8.6) * dt * (f && s ? .72 : 1), mv = (Math.cos(P.a) * f - Math.sin(P.a) * s) * v, mw = (Math.sin(P.a) * f + Math.cos(P.a) * s) * v, ox = P.x, oz = P.z; if (f || s) { go(mv, 0); go(0, mw); }
    if (K.Space && P.gnd && !P.duck) { P.vy = 14.4; P.gnd = 0; K.Space = 0; }
    if (P.gnd) { var g = hit(P.x, P.y - .8, P.z); if (g != null && g <= P.y + .03) { if (P.y - g > .02) { P.eye += P.y - g; P.y = g; } } else { P.gnd = 0; P.vy = 0; } }
    if (!P.gnd) { P.vy -= 34 * dt; var ny = P.y + P.vy * dt, q = hit(P.x, ny, P.z); if (q == null) P.y = ny; else if (P.vy < 0) { if (P.vy < -9) foot(); P.y = Math.min(P.y, q) > q - .9 ? q : P.y; P.vy = 0; P.gnd = 1; } else P.vy = 0; if (P.y < -30) { P.x = 19; P.y = 0; P.z = -8; P.vy = 0; } }
    P.eye += ((P.duck ? 2.7 : 5.2) - P.eye) * Math.min(1, dt * 11); var sp = Math.hypot(P.x - ox, P.z - oz) / dt, walk = sp > 1 && P.gnd; bob += walk ? sp * dt : 0; bobv = Math.sin(bob * 1.5) * .06 * (walk ? 1 : .4); tilt += ((s * -.012) - tilt) * .15;
    if (walk) { var bi = Math.floor(bob / 3.6); if (bi !== P.bi) { P.bi = bi; foot(); if (P.z > 0 && P.z < 3.6 && P.y === 0 && Math.abs(P.x - 10.5) < 2) at('h_board', .4); if (over.on) sc.to(function () { above(.3); }, 620); } }
    if (over.on && over.was && !walk) sc.to(function () { above(.36); }, 1250); over.was = walk;
    EN.forEach(function (e) { if (e.a !== e.to) { var d = e.to - e.a, m = e.spd * dt * (e.kid ? 9 : 1); if (Math.abs(d) <= m) { e.a = e.to; if (e.door && !e.to) at('h_shut', .32, { x: e.px, z: e.pz }); } else e.a += Math.sign(d) * m; } if (e.door && e.to && !up.dark && !up.done && tm - e.ot > 6 && Math.hypot(P.x - e.px, P.z - e.pz) > 4.6) e.to = 0; });
    if (!far()) { if (Math.random() < .012) flick = rand(.15, .6); flick += (1 - flick) * .16; } for (var i = 0; i < 12; i++) { var w = G[i].on ? 1 : 0; if (i === HAL) w *= flick; if (i >= 6 && i < 10) w *= .86 + .14 * Math.sin(n / 90 + i * 2) * Math.sin(n / 370 + i); if (up.dark && i >= 6 && i < 10 && G[i].v > 1.2) continue; G[i].v += (w - G[i].v) * .4; }
    var gx = P.x > 24 || EN.dx.vis && P.x > 19 && P.z > 0 && P.z < 3.6; G[GLO].c = gx ? [1, .86, .42] : [.62, .74, 1]; G[GLO].v = gx ? 1 : tvOn ? .7 + rand(0, .3) : EN.pcg ? 1 : .16; EN.stars.vis = G[OUR].v < .2 ? 1 : 0; if (shk > 0 && !up.dark) shk = Math.max(0, shk - dt);
    if (n - nT > 60) { nT = n; if (tvOn) { for (i = 0; i < nz.length; i += 4) { var r = Math.random() * 235; nz[i] = nz[i + 1] = r; nz[i + 2] = Math.min(255, r * 1.12); nz[i + 3] = 255; } gl.bindTexture(gl.TEXTURE_2D, tex('noise')); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 48, 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, nz); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
      amb2('fridge', far() || !EN.fr.vis ? 0 : .2 * near(10, 2, -11, 15)); amb2('static', tvOn && !far() ? .13 * near(22.8, 2, -11, 20) : 0); if (EN.dx.vis) amb2('hum', .3 * near(26, 3, 1.8, 16)); }
    story(dt); stairs(); draw();
  }
  function far() { return P.x > 50; }

  /* ================= LOADING... ================= */
  build(); CAST = B.filter(function (q) { return q.solid && !q.hid; }); EN.forEach(function (e) { e.b.forEach(function (q) { ENB.push(q); }); }); SOL = B.filter(function (q) { return q.solid; }).concat(ENB.filter(function (q) { return q.solid; }));
  B.forEach(function (q) { faces(q, 's'); }); EN.forEach(function (e, i) { e.b.forEach(function (q) { faces(q, 'e' + i); }); });
  if (sy + sh > AH) console.error('house: lightmap ' + (sy + sh)); var cs = B.filter(function (q) { return q.cast && !q.hid; }); LT.forEach(function (l) { l.c = cs.filter(function (q) { return q.x1 > l.x - l.r && q.x0 < l.x + l.r && q.y1 > l.y - l.r && q.y0 < l.y + l.r && q.z1 > l.z - l.r && q.z0 < l.z + l.r; }); });
  if (PS.depth() >= 5 || S.flags.mazeDone) { PLUG[0].vis = 0; EN.dx.vis = 1; } if (sv.up) EN.glass.vis = 0; if (sv.fr) EN.frd.to = 0;
  var fi = 0, tot = FC.length; (function bake() { if (sc.dead) return; var t0 = performance.now(); while (fi < tot && performance.now() - t0 < 24) bakeFace(FC[fi++]); load.textContent = 'LOADING' + '...'.slice(0, 1 + (fi >> 5) % 3); if (fi < tot) { sc.to(bake, 0); return; } upload(); var k = 0; (function go2() { if (wait && k++ < 200) { sc.to(go2, 50); return; } load.textContent = ''; run = 1; if (sv.got.length) count(); camera(); sc.raf(tick); })(); })();
  if (S.flags.test) PS._house = { shot: function (x, y, z, a, v, fn) { P.x = x; P.y = y; P.z = z; P.a = a; P.v = v || 0; P.eye = 5.2; fade = 1; if (fn) fn(); for (var i = 0; i < 12; i++) G[i].v = G[i].on ? 1 : 0; EN.forEach(function (e) { e.a = e.to; }); EN.stars.vis = G[OUR].on ? 0 : 1; draw(); return c.toDataURL('image/jpeg', .8); }, P: P, EN: EN, G: G, K: K, up: up, sv: sv, shoe: shoe, use: use, B: B, FC: tot, atlas: sy + sh, tick: function (t) { tm = t; }, state: function () { return { x: P.x, y: P.y, z: P.z, n: num.textContent, m: msg.textContent, load: fi / tot, done: up.done, dark: up.dark, slow: slow, h: hud.textContent }; } };
};
})();
