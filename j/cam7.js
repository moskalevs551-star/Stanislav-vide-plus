/* cam7.js -- frame viewer for marvs tape. static86, 10/27/2003
   46 pictures and one i did not capture. nine passes, same count every time. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, pad = PS.pad, rand = PS.rand, ri = PS.ri;
var W = 640, H = 480;
PS.init.c7cam = function (sc) {
  var c = $('#c7'); if (!c) return;
  var x = c.getContext('2d'), note = $('#cm'), num = $('#cn'), f = 1, mode = 'tape', cur = 'a01', im = {}, last = 0, cut = 0, gain = 0, warned = 0, live0 = 0, li = 0, t0 = 0, big = null, seen = S.flags.cam47;
  var N = {
    1: T('This is not the hallway. I captured the hallway.', 'Это не коридор. Я оцифровывал коридор.'), 4: T('Twelve chairs.', 'Двенадцать стульев.'), 8: T('Nobody is on that door.', 'У двери никого.'), 17: T('Back.', 'На месте.'),
    27: T('Counted the legs too. 48. All there.', 'Ножки тоже посчитал. 48. Все на месте.'), 34: T('Tape is fine. I cleaned the heads twice.', 'Плёнка целая. Головки я чистил два раза.'), 39: T('OK.', 'Ну вот.'), 42: T('Eleven.', 'Одиннадцать.')
  };
  function pic(n) { if (!im[n]) { im[n] = new Image(); im[n].src = PS.root + 'img/cam/' + n + '.jpg'; } return im[n]; }
  function ok(i) { return i.complete && i.naturalWidth; }
  for (var i = 1; i < 5; i++) pic('a0' + i);
  /* зерно и строки готовим один раз, потом только двигаем */
  var G = [0, 1, 2, 3].map(function () { var g = document.createElement('canvas'), q = g.getContext('2d'), d, k, v; g.width = 340; g.height = 260; d = q.createImageData(340, 260); for (k = 0; k < d.data.length; k += 4) { v = Math.random(); d.data[k] = v > .5 ? 205 : 0; d.data[k + 1] = v > .5 ? 235 : 0; d.data[k + 2] = v > .5 ? 218 : 0; d.data[k + 3] = Math.pow(Math.random(), 2.2) * 255; } q.putImageData(d, 0, 0); return g; });
  var L = document.createElement('canvas'), lx = L.getContext('2d'); L.width = 4; L.height = H; lx.fillStyle = 'rgba(0,0,0,.2)'; for (i = 0; i < H; i += 3) lx.fillRect(0, i, 4, 1);
  function grain(q, w, h, a) { q.globalAlpha = Math.min(1, a); q.imageSmoothingEnabled = false; q.drawImage(G[ri(0, 3)], -rand(0, w * .12), -rand(0, h * .12), w * 1.13, h * 1.13); q.imageSmoothingEnabled = true; q.globalAlpha = 1; }
  function word(s, X, Y, r) { x.font = 'bold 19px Cour16,"Courier New",monospace'; x.textAlign = r ? 'right' : 'left'; x.fillStyle = '#000'; x.fillText(s, X + 2, Y + 2); x.fillStyle = '#dfe8dc'; x.fillText(s, X, Y); }
  function stamp() {
    var d, h; word('CAM 07', 14, 30);
    if (mode === 'live' || mode === 'after') { d = PS.ohio(); h = d.getHours(); word(pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '-' + pad(d.getFullYear() % 100), W - 14, 30, 1); word(pad(h % 12 || 12) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + (h > 11 ? ' PM' : ' AM'), W - 14, 52, 1); }
    else { word('11-13-93', W - 14, 30, 1); word('11:59:' + (12 + f) + ' AM', W - 14, 52, 1); }
  }
  function draw(t) {
    var g = pic(cur), a = .15, k, y, h; x.fillStyle = '#040605'; x.fillRect(0, 0, W, H);
    if (ok(g)) {
      k = cut > t ? (cut - t) / 190 : 0; y = k ? Math.round(k * k * 150) : 0; x.drawImage(g, 0, y, W, H); if (y) x.drawImage(g, 0, y - H, W, H);
      if (gain) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, gain); x.drawImage(g, 0, 0, W, H); x.drawImage(g, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; a += gain * .3; }
      if (k) { a += .35 * k; for (var i = 0; i < 6; i++) { y = ri(0, H - 30); h = ri(4, 26); x.drawImage(c, 0, y, W, h, ri(-70, 70) * k, y, W, h); } }
      if (Math.random() < .12) { y = ri(0, H - 8); x.drawImage(c, 0, y, W, 5, ri(-16, 16), y, W, 5); }
    }
    grain(x, W, H, a); y = (t * .045) % (H + 120) - 60; x.fillStyle = 'rgba(200,230,210,.035)'; x.fillRect(0, y, W, 46); x.drawImage(c, 0, H - 11, W, 11, ri(8, 30), H - 11, W, 11); x.drawImage(L, 0, 0, W, H); stamp();
  }
  function set(n, hard) { cur = n; if (hard !== 0) cut = performance.now() + 190; }
  function say(s, col) { note.style.color = col || ''; note.textContent = s || ''; }
  function show() { num.textContent = f + ' / 47'; set('a' + pad(f)); say(N[f]); for (var i = 1; i < 5; i++) if (f + i < 47) pic('a' + pad(f + i)); if (f > 38) ['a47', 'a47b', 'a47c', 'a47d', 'l1', 'l2', 'l3'].forEach(pic); if (f > 30 && !B.src) { B.src = PS.root + 'img/cam/bear47x.webp'; if (A.ctx) ['b5jump', 'jump2', 'boom'].forEach(function (n) { A.load(n).catch(function () {}); }); } }
  var B = new Image();
  function go(d) {
    if (mode !== 'tape' && mode !== 'live') return; A.sfx('mc_stop', { vol: .16, rate: 1.25 });
    if (mode === 'live') { if (d < 0) { mode = 'tape'; f = 46; A.ambient('studio_empty_large', 0, .4); show(); } return; }
    if (f === 46 && d > 0) { if (!warned && !seen) { warned = 1; say(T('thats the last good one', 'это последний нормальный'), '#c8b860'); return; } f = 47; num.textContent = '47 / 47'; say(''); set('a47'); if (S.flags.calm || seen) { live(); return; } wait(); return; }
    d = Math.max(1, Math.min(46, f + d)); if (d !== f) { f = d; show(); }
  }
  /* сорок седьмой. ничего не происходит. потом гаснет свет, потом глохнет звук, потом камера сама прибавляет яркость */
  function wait() {
    mode = 'wait'; gain = 0; var t = rand(2300, 3800);
    sc.to(function () { set('a47b', 0); A.sfx('breaker_main_off', { vol: .22, low: 700 }); }, t);
    sc.to(function () { set('a47c', 0); A.sfx('breaker_main_off', { vol: .3, low: 900, rate: .92 }); }, t += 1300);
    sc.to(function () { set('a47d', 0); A.quiet(.05); }, t += 1100);
    sc.to(function () { t0 = performance.now(); sc.raf(function (n) { if (mode !== 'wait') return false; gain = Math.min(.85, (n - t0) / 3600); }); }, t += 500);
    sc.to(hit, t + rand(3000, 5200));
  }
  function hit() {
    PS.flag('cam47', 1); seen = 1; if (!ok(B)) { mode = 'after'; live(); return; }
    mode = 'hit'; gain = 0; var vw = innerWidth, vh = innerHeight, z = Math.min(1, 720 / Math.max(vw, vh)), w = Math.round(vw * z), h = Math.round(vh * z), q, b, p = 0;
    big = PS.el('canvas', 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:9950;background:#000;cursor:none'); big.width = w; big.height = h; sc.node(big); q = big.getContext('2d'); b = Math.max(w * 1.02 / 178, h * .98 / 208); t0 = performance.now(); var R = pic('a47d');
    A.sfx('b5jump', { vol: .85 }); A.sfx('jump2', { vol: .8 }); A.sfx('boom', { vol: .8 });
    sc.raf(function (n) {
      if (mode !== 'hit') return false; if (n - p < 30) return; p = n; var e = n - t0, i, y, s, g = Math.floor(e / 42) % 16, j;
      q.globalAlpha = 1; q.fillStyle = '#020303'; q.fillRect(0, 0, w, h);
      if (e > 1750) { big.remove(); big = null; mode = 'after'; cur = 'a47d'; A.quiet(.05); sc.to(live, 2600); return false; }
      if (ok(R)) { q.globalAlpha = .8; q.drawImage(R, rand(-14, 14), 0, w, h); q.globalAlpha = 1; }
      s = b * (e < 60 ? .62 : e < 120 ? .92 : 1 + .34 * Math.min(1, e / 1700) + (e > 700 && e < 1000 ? .3 * (1 - (e - 700) / 300) : 0) + rand(-.025, .025)); j = w * .018;
      q.drawImage(B, g % 4 * 540, Math.floor(g / 4) * 494, 540, 494, w / 2 - 134 * s + rand(-j, j), h * .5 - 112 * s + rand(-j, j), 270 * s, 247 * s);
      for (i = 0; i < 5; i++) { y = ri(0, h - 24); q.drawImage(big, 0, y, w, ri(4, 22), rand(-w * .1, w * .1), y, w, ri(4, 22)); }
      grain(q, w, h, .2); q.drawImage(L, 0, 0, 4, h, 0, 0, w, h);
    });
  }
  /* камера включена до сих пор */
  function live() {
    if (sc.dead) return; mode = 'live'; gain = 0; live0 = performance.now(); li = 0; f = 47; set('l1'); say(''); var e = $('#c7stop'), n = 47; if (e) e.innerHTML = '&nbsp;'; A.ambient('studio_empty_large', .16, 6);
    var again = ri(45, 80), rep = Math.random() < .35 && S.flags.cam47 > 1; PS.flag('cam47', (+S.flags.cam47 || 0) + 1);
    var id = sc.iv(function () { if (mode !== 'live') { clearInterval(id); if (e) e.textContent = '11:59:59'; return; } n++; num.textContent = n + ' / 47'; var s = n - 47; if (s === 24) set('l2'); if (s === 52) set('l3'); if (s === 95) set('l1'); if (rep && s === again && !S.flags.calm) { clearInterval(id); A.quiet(.05); mode = 'wait'; set('a47d', 0); sc.to(hit, 1500); } }, 1000);
  }
  sc.on(document, 'visibilitychange', function () { if (document.hidden && mode === 'live') { li = (li + 1) % 3; set(['l1', 'l2', 'l3'][li], 0); } });
  sc.on($('#cb'), 'click', function () { go(-1); }); sc.on($('#cx'), 'click', function () { go(1); }); sc.on(c, 'click', function () { go(1); });
  sc.on(document, 'keydown', function (e) { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  sc.raf(function (t) { if (t - last < 66 || mode === 'hit') return; last = t; draw(t); });
  c.c7 = { go: go, to: function (n) { f = n; mode = 'tape'; show(); }, live: live, hit: hit, wait: wait }; show();
};
})();
