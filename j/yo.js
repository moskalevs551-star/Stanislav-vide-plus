/* yo.js -- пятого считают. её зовут. не перепутайте. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, $ = PS.$, $$ = PS.$$, I = FX.img, rand = PS.rand, pick = PS.pick;
function ev(id, d, w, max, kind, on, run) { PS.events.push({ id: id, d: d, w: w, max: max, kind: kind, on: on, run: run }); }
function face(n, css) { var f = PS.el('img', css); f.src = I('yo/' + n + '.webp'); return f; }

/* ни крика, ни тряски (заказчик, 24.12): она стоит в темноте и смотрит. гул растёт, потом обрывается, и ещё несколько секунд тихо. потом чёрный экран. потом просто сайт */
var DARK = 'position:absolute;left:50%;top:50%;opacity:0;-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 52%,#000 45%,transparent 92%);mask-image:radial-gradient(ellipse 50% 50% at 50% 52%,#000 45%,transparent 92%);transform:translate(-50%,-50%) scale(1);';
function pc(t) { ((PS.page || {}).amb || '').split(/\s+/).filter(Boolean).forEach(function (x) { var y = x.split(':'); A.ambient(y[0], +(y[1] || .3), t); }); }
function stare(sc, l, done) {
  var f = face('base', DARK + 'height:80vh;filter:brightness(.16);transition:opacity 5s linear,filter 10s linear,transform 13s linear'); l.appendChild(f);
  A.ambient('drone', .3, 8); A.ambient('base', .5, 8); var h = A.sfx('heart', { vol: .34, low: 420, dur: 8.6 });
  sc.to(function () { f.style.opacity = 1; f.style.filter = 'brightness(.62)'; f.style.transform = 'translate(-50%,-50%) scale(1.07)'; }, 60);
  sc.to(function () { h.stop(); A.quiet(.12); }, 8600);          /* вот тут все ждут */
  sc.to(function () { f.remove(); }, 12800);                    /* темно */
  sc.to(function () { l.remove(); pc(5); if (done) done(); }, 17800);
}
/* вся сцена: сайт гаснет, она далеко, свет моргает, и каждый раз она ближе */
function dread(sc, done) {
  var l = FX.layer(sc, 'background:#000;z-index:9950;overflow:hidden;cursor:none;opacity:0;transition:opacity 5s linear'); A.music(null, { fade: 2 }); A.quiet(3); sc.to(function () { l.style.opacity = 1; }, 40);
  A.ambient('base', .12, 5);
  [[6200, 5, 2600, .3], [10600, 13, 2300, .34], [14600, 31, 2000, .4]].forEach(function (q, i) {
    sc.to(function () {
      var f = face('base', DARK + 'height:' + q[1] + 'vh;filter:brightness(' + q[3] + ');transition:opacity 1.5s linear'); l.appendChild(f); A.sfx('yolamp', { vol: .1 + i * .05, dur: 2.6 }); A.ambient('base', .2 + i * .1, 3);
      sc.to(function () { f.style.opacity = 1; }, 60); sc.to(function () { f.remove(); }, q[2]);
    }, q[0]);
  });
  sc.to(function () { stare(sc, l, done); }, 18600);
}
PS.yodread = dread;
/* маленькая, далеко. смотрит */
function far(sc, h, ms) { var f = face('base', 'position:fixed;z-index:9620;pointer-events:none;height:' + h + 'px;left:' + rand(30, 66) + 'vw;top:' + rand(12, 40) + 'vh;filter:brightness(.8);opacity:0;transition:opacity .5s'); sc.node(f); sc.to(function () { f.style.opacity = 1; }, 40); sc.on(document, 'mousemove', function (e) { var r = f.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < h * .9) { f.remove(); A.sfx('yolamp', { vol: .3 }); } }); sc.to(function () { f.remove(); }, ms); return f; }
/* имя, сказанное вслух. считается по всему сайту, а не по странице */
PS.callYo = function (sc) {
  S.yo = (S.yo || 0) + 1; PS.save(); var n = S.yo % 3;
  if (n === 1) { A.sfx('yolamp', { vol: .4 }); A.duck(.2, 6000); far(sc, 26, 7000); PS.status(PS.t('one', 'раз')); }
  else if (n === 2) { A.sfx('yonear', { vol: .5 }); A.duck(.03, 12000); var d = FX.layer(sc, 'background:#000;opacity:.72;z-index:9610;pointer-events:none'); far(sc, 150, 6000); PS.status(PS.t('dont', 'не надо')); sc.to(function () { d.remove(); }, 6000); }
  else dread(sc, function () { PS.flag('yo3', (S.flags.yo3 || 0) + 1); PS.flag('quiet', Date.now() + 9e4); });
};
['ёши', 'еши', 'есши', 'yoshie', 'кимура', 'kimura'].forEach(function (w) { PS.codes[w] = function (sc) { PS.callYo(sc); }; });

ev('yo-corridor', 2, 7, 2, 's', function (p) { return p.name === 'southpark'; }, function () { var b = $('#bus'); if (b) { b.src = I('yo/far.jpg'); FX.swap(PS.t(/You can count them\./, /Можете посчитать\./), PS.t('You can count them. And look who is at the end of the hallway.', 'Можете посчитать. И посмотрите, кто в конце коридора.')); } });
ev('yo-photo', 2, 6, 3, 't', function () { return !!$('#page img[data-f]'); }, function (sc) {
  var L = $$('#page img[data-f]').filter(FX.visible); if (!L.length) return; var i = pick(L), r = i.getBoundingClientRect(), h = r.height * .15, f = face('base', 'position:absolute;pointer-events:none;height:' + h + 'px;left:' + (r.left + scrollX + r.width * rand(.3, .7)) + 'px;top:' + (r.top + scrollY + r.height * rand(.24, .42)) + 'px;filter:brightness(.6) blur(.5px);opacity:0;transition:opacity 5s'); sc.node(f); sc.to(function () { f.style.opacity = .95; }, 60);
  sc.on(i, 'mouseenter', function () { f.remove(); A.sfx('yolamp', { vol: .25 }); });
});
/* большая сцена: темно, она далеко. каждый раз, как ты шевельнёшься, ближе */
ev('yo-closer', 3, 6, 1, 'h', function () { return true; }, function (sc, done) {
  A.music(null, { fade: 1 }); A.sfx('yolamp', { vol: .6 }); var l = FX.layer(sc, 'background:#000;z-index:9930;cursor:none'), f = face('base', 'position:absolute;left:50%;top:44%;height:14px;transform:translate(-50%,-50%);filter:brightness(.75)'), k = 0, H = [14, 26, 52, 110, 230], x = 0, y = 0, lk = 0, over = false; l.appendChild(f); A.quiet(1.5); A.ambient('hum', .25, 2);
  function step() { if (over || sc.dead || Date.now() - lk < 1900) return; lk = Date.now(); k++; if (k >= H.length) { over = true; A.ambient('hum', 0, 1); f.remove(); sc.to(function () { stare(sc, l, done); }, 2400); return; } f.style.visibility = 'hidden'; A.sfx('yolamp', { vol: .1 + k * .04, dur: 1.6 }); sc.to(function () { f.style.height = H[k] + 'px'; f.style.visibility = ''; }, 700); }
  sc.to(function () { lk = Date.now(); sc.on(document, 'mousemove', function (e) { if (Math.hypot(e.clientX - x, e.clientY - y) > 40) { x = e.clientX; y = e.clientY; step(); } }); sc.on(document, 'keydown', step); sc.on(document, 'pointerdown', step); }, 1800);
  sc.to(function () { if (!over && k === 0) { over = true; l.remove(); A.ambient('hum', 0, 1); pc(4); PS.win({ title: 'roshtapes', icon: 'info', body: PS.t('you didnt move. good.', 'ты не шевелился. правильно.') }); done(); } }, 16000);
});
})();
