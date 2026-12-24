/* yo.js -- пятого считают. её зовут. не перепутайте. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, $ = PS.$, $$ = PS.$$, I = FX.img, rand = PS.rand, pick = PS.pick;
function ev(id, d, w, max, kind, on, run) { PS.events.push({ id: id, d: d, w: w, max: max, kind: kind, on: on, run: run }); }
function face(n, css) { var f = PS.el('img', css); f.src = I('yo/' + n + '.webp'); return f; }

/* крик на весь экран: лицо то же самое, рот закрыт, и от этого хуже. приближается рывками */
function scream(sc, done) {
  var l = FX.layer(sc, 'background:#000;z-index:9950;overflow:hidden'), f = face('base', 'position:absolute;left:50%;top:50%;height:88vh;transform:translate(-50%,-50%) scale(.5)'), g = face('base', 'position:absolute;left:50%;top:50%;height:88vh;opacity:.35;mix-blend-mode:screen;filter:hue-rotate(320deg) saturate(4)'), t0 = performance.now(), la = 0; l.appendChild(f); l.appendChild(g);
  A.quiet(.1); A.sfx('yoscream', { vol: 1 });
  sc.raf(function (n) { if (n - la < 55) return; la = n; var t = n - t0, z = t < 130 ? .5 : t < 300 ? .72 : .86 + Math.min(.42, (t - 300) / 2300), j = Math.min(30, t / 24), y = 0, s = 'translate(calc(-50% + ' + rand(-j, j) + 'px),calc(-50% + ' + y + 'vh + ' + rand(-j, j) + 'px)) scale(' + z * rand(.9, 1.02) + ',' + z * rand(.98, 1.12) + ') rotate(' + rand(-4, 4) + 'deg)'; f.style.transform = s; g.style.transform = s + ' translate(' + rand(-10, 10) + 'px,0)'; f.style.filter = 'contrast(' + rand(1.1, 1.7) + ')'; if (t > 1500) { l.remove(); if (done) done(); return false; } });
}
PS.yoscream = scream;
/* маленькая, далеко. смотрит */
function far(sc, h, ms) { var f = face('base', 'position:fixed;z-index:9620;pointer-events:none;height:' + h + 'px;left:' + rand(30, 66) + 'vw;top:' + rand(12, 40) + 'vh;filter:brightness(.8);opacity:0;transition:opacity .5s'); sc.node(f); sc.to(function () { f.style.opacity = 1; }, 40); sc.on(document, 'mousemove', function (e) { var r = f.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < h * .9) { f.remove(); A.sfx('yolamp', { vol: .3 }); } }); sc.to(function () { f.remove(); }, ms); return f; }
/* имя, сказанное вслух. считается по всему сайту, а не по странице */
PS.callYo = function (sc) {
  S.yo = (S.yo || 0) + 1; PS.save(); var n = S.yo % 3;
  if (n === 1) { A.sfx('yolamp', { vol: .4 }); A.duck(.2, 6000); far(sc, 26, 7000); PS.status(PS.t('one', 'раз')); }
  else if (n === 2) { A.sfx('yonear', { vol: .5 }); A.duck(.03, 12000); var d = FX.layer(sc, 'background:#000;opacity:.72;z-index:9610;pointer-events:none'); far(sc, 150, 6000); PS.status(PS.t('dont', 'не надо')); sc.to(function () { d.remove(); }, 6000); }
  else { A.music(null, { fade: .4 }); A.sfx('yolamp', { vol: .6 }); var l = FX.layer(sc, 'background:#000;z-index:9940'); PS.status(''); sc.to(function () { scream(sc, function () { l.remove(); PS.flag('yo3', (S.flags.yo3 || 0) + 1); PS.flag('quiet', Date.now() + 9e4); }); }, rand(2600, 4600)); }
};
['ёши', 'еши', 'есши', 'yoshie', 'кимура', 'kimura'].forEach(function (w) { PS.codes[w] = function (sc) { PS.callYo(sc); }; });

ev('yo-corridor', 2, 7, 2, 's', function (p) { return p.name === 'southpark'; }, function () { var b = $('#bus'); if (b) { b.src = I('yo/far.jpg'); FX.swap(PS.t(/You can count them\./, /Можете посчитать\./), PS.t('You can count them. And look who is at the end of the hallway.', 'Можете посчитать. И посмотрите, кто в конце коридора.')); } });
ev('yo-photo', 2, 6, 3, 't', function () { return !!$('#page img[data-f]'); }, function (sc) {
  var L = $$('#page img[data-f]').filter(FX.visible); if (!L.length) return; var i = pick(L), r = i.getBoundingClientRect(), h = r.height * .15, f = face('base', 'position:absolute;pointer-events:none;height:' + h + 'px;left:' + (r.left + scrollX + r.width * rand(.3, .7)) + 'px;top:' + (r.top + scrollY + r.height * rand(.24, .42)) + 'px;filter:brightness(.6) blur(.5px);opacity:0;transition:opacity 5s'); sc.node(f); sc.to(function () { f.style.opacity = .95; }, 60);
  sc.on(i, 'mouseenter', function () { f.remove(); A.sfx('yolamp', { vol: .25 }); });
});
/* большая сцена: темно, она далеко. каждый раз, как ты шевельнёшься, ближе */
ev('yo-closer', 3, 6, 1, 'h', function () { return true; }, function (sc, done) {
  A.music(null, { fade: 1 }); A.sfx('yolamp', { vol: .6 }); var l = FX.layer(sc, 'background:#000;z-index:9930;cursor:none'), f = face('base', 'position:absolute;left:50%;top:44%;height:14px;transform:translate(-50%,-50%);filter:brightness(.75)'), k = 0, H = [14, 26, 52, 110, 230], x = 0, y = 0, lk = 0, over = false; l.appendChild(f); A.ambient('hum', .25, 1);
  function step() { if (over || sc.dead || Date.now() - lk < 1300) return; lk = Date.now(); k++; if (k >= H.length) { over = true; A.ambient('hum', 0, .1); f.remove(); sc.to(function () { scream(sc, function () { l.remove(); done(); }); }, 1700); return; } f.style.visibility = 'hidden'; A.sfx('yonear', { vol: .1 + k * .1, dur: 1.2 }); sc.to(function () { f.style.height = H[k] + 'px'; f.style.visibility = ''; }, 260); }
  sc.to(function () { lk = Date.now(); sc.on(document, 'mousemove', function (e) { if (Math.hypot(e.clientX - x, e.clientY - y) > 40) { x = e.clientX; y = e.clientY; step(); } }); sc.on(document, 'keydown', step); sc.on(document, 'pointerdown', step); }, 1800);
  sc.to(function () { if (!over && k === 0) { over = true; l.remove(); A.ambient('hum', 0, 1); PS.win({ title: 'roshtapes', icon: 'info', body: PS.t('you didnt move. good.', 'ты не шевелился. правильно.') }); done(); } }, 16000);
});
})();
