/* tapes.js -- видеомагнитофон. кассета без подписи не наша. кто такой стас? */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, $ = PS.$, $$ = PS.$$, rand = PS.rand, pick = PS.pick;
var SRC = PS.root + 'a/v/svp.mp4';
/* видео идёт через канвас: лента жуёт, заедает и иногда отматывается сама. сам файл целый */
function deck(sc, cv, o) {
  var v = document.createElement('video'), x = cv.getContext('2d'), W = cv.width, H = cv.height, last = 0, jam = 0, tear = 0, d = { v: v, on: true }, ph = document.createElement('canvas'), px = ph.getContext('2d');
  ph.width = W; ph.height = H; v.src = SRC; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.preservesPitch = false; v.muted = !!o.mute; if (o.at) v.currentTime = o.at;
  if (!o.mute && A.ctx) { try { var g = A.ctx.createGain(); g.gain.value = o.vol || .7; A.ctx.createMediaElementSource(v).connect(g); g.connect(A.fx); } catch (e) {} }
  v.play().catch(function () {});
  sc.raf(function (n) {
    if (!d.on) return false; if (n - last < 40) return; last = n;
    if (jam > 0) { jam--; if (jam === 0) { v.playbackRate = 1; v.play().catch(function () {}); } } else if (o.cursed && v.currentTime > 6 && Math.random() < .0035) { jam = PS.ri(8, 34); var r = Math.random(); if (r < .4) v.pause(); else if (r < .75) v.playbackRate = rand(.35, .7); else { v.currentTime = Math.max(0, v.currentTime - rand(.6, 2.4)); } tear = jam; A.sfx('glitch1', { vol: .12 }); }
    if (v.readyState >= 2) { px.drawImage(v, 0, 0, W, H); x.drawImage(ph, 0, 0); } if (tear > 0) tear--;
    var k = tear > 0 ? 1 : .12, i; for (i = 0; i < (tear > 0 ? 9 : 1); i++) { if (Math.random() > k + .2) continue; var y = Math.random() * H, h = rand(3, tear > 0 ? 40 : 9); x.drawImage(ph, 0, y, W, h, rand(-1, 1) * (tear > 0 ? 70 : 14), y, W, h); }
    var roll = (n * .05) % (H + 80) - 40; x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(0, roll, W, 14); for (i = 0; i < (tear > 0 ? 260 : 46); i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * .5 + ')'; x.fillRect(Math.random() * W, Math.random() * H, rand(2, 16), 1); }
  });
  d.stop = function () { d.on = false; v.pause(); v.removeAttribute('src'); v.load(); }; sc.add(d.stop); return d;
}
PS.deck = deck;
PS.init.tapes = function (sc) {
  var D = null, box = $('#tbox'), vcr = $('#vcr'), nt = $('#tnote'), sil = null; PS.flag('box', 1);
  function idle() { if (D) { D.stop(); D = null; } if (sil) { sil.stop(); sil = null; } vcr.style.display = 'none'; box.style.display = ''; }
  $$('.vhs').forEach(function (t) { t.onclick = function () { var i = +t.dataset.i; A.music(null); A.sfx('vhsin', { vol: .5 }); nt.textContent = ''; box.style.display = 'none'; vcr.style.display = ''; $('#vmsg').textContent = ''; $('#vcnt').textContent = '0000'; if (i === 7) sc.to(cursed, 2600); else sc.to(function () { blank(i); }, 2600); }; });
  function blank(i) { var c = $('#vc'), x = c.getContext('2d'), l = 0, n0 = 0, me = D = { stop: function () { me.dead = 1; } }; sil = A.sfx('static', { vol: .12, loop: true }); sc.raf(function (n) { if (me.dead) return false; if (n - l < 66) return; l = n; n0++; for (var k = 0; k < 2600; k++) { var q = Math.random() * 190 | 0; x.fillStyle = 'rgb(' + q + ',' + q + ',' + q + ')'; x.fillRect(Math.random() * 480, Math.random() * 360, 3, 2); } if (i === 2 && n0 > 90 && n0 < 130) { x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, 0, 480, 360); FX.figure(x, 240, 330, 190, 0, { c: '#000' }); } $('#vcnt').textContent = PS.pad(Math.floor(n0 / 15), 4); }); sc.to(function () { if (!me.dead) $('#vmsg').textContent = ['сериал тоже стёрт', 'гав', 'я стоял в воротах', 'задувать некому', 'не читается', 'запись у марва', 'правда пустая'][i]; }, 7000); }
  function cursed() {
    PS.flag('svp', 1); D = deck(sc, $('#vc'), { cursed: true, vol: .8 }); var v = D.v, m = $('#vmsg'), t = 0; document.title = 'STANISLAV VIDEO PLUS (2014)';
    var iv = sc.iv(function () { if (!D || !D.v) { clearInterval(iv); return; } var c = Math.floor(v.currentTime * 1.0); $('#vcnt').textContent = PS.pad(c > 150 ? 174 - (c - 150) * 7 < 0 ? 0 : 174 - (c - 150) * 7 : c, 4); if (c > 34 && !t) { t = 1; m.textContent = 'дэнни: это не мы. я не знаю этого человека'; } if (c > 78 && t === 1) { t = 2; m.textContent = 'дэнни: их четверо на фотографии. посчитай'; } if (c > 118 && t === 2) { t = 3; m.textContent = 'дэнни: выключи'; } }, 400);
    v.onended = function () { m.textContent = 'конец ленты'; S.flags.svp = 2; PS.save(); A.sfx('vhsstop', { vol: .6 }); sc.to(function () { idle(); nt.textContent = 'кассеты без подписи в коробке больше нет. наверное, она теперь где-то на сайте'; var e = $('.vx'); if (e) e.style.visibility = 'hidden'; }, 2600); };
  }
  $('#vst').onclick = function () { if (!D) return; if (D.v) { A.sfx('err', { vol: .3 }); $('#vmsg').textContent = pick(['стоп не работает', 'лента идёт без мотора', 'не нажимай, ей больно']); D.v.playbackRate = rand(.6, 1.3); return; } A.sfx('vhsstop', { vol: .5 }); idle(); };
  $('#vrw').onclick = function () { if (D && D.v) { A.sfx('rew', { vol: .4, dur: 1.6 }); D.v.currentTime = Math.max(0, D.v.currentTime - 12); } };
  $('#vej').onclick = function () { if (D && D.v && (D.ej = (D.ej || 0) + 1) < 3) { A.sfx('clamp', { vol: .5 }); $('#vmsg').textContent = 'кассету зажевало'; return; } A.sfx('vhsstop', { vol: .5 }); idle(); document.title = 'коробка'; };
};
/* посмотрел: теперь она иногда включается на обычных страницах */
if (PS.events) PS.events.push({ id: 'svp-window', d: 0, w: 14, max: 4, kind: 't', on: function () { return !!S.flags.svp; }, run: function (sc) {
  var w = PS.win({ title: 'RealPlayer: без названия', w: 268, btn: null, snd: 0, body: '<canvas width="240" height="180" style="display:block;background:#000;margin:-8px 0 0 -4px"></canvas>' }), D = deck(sc, $('canvas', w), { at: rand(20, 150), vol: .22 }), x = $('.ttl i', w); A.duck(.1, 12000);
  if (x) x.onclick = function () { if (!w.k) { w.k = 1; w.style.left = rand(20, innerWidth / PS.z - 300) + 'px'; w.style.top = rand(20, innerHeight / PS.z - 260) + 'px'; return; } D.stop(); w.remove(); }; sc.to(function () { D.stop(); w.remove(); }, 11000);
} });
/* первая версия этого сайта называлась иначе. иногда он это вспоминает */
if (PS.events) PS.events.push({ id: 'svp-title', d: 0, w: 9, max: 3, kind: 's', on: function () { return !!S.flags.svp; }, run: function () { document.title = 'STANISLAV VIDEO PLUS (2014)'; var b = $('#banner'); if (b) { b.style.transition = 'filter 2s'; b.style.filter = 'hue-rotate(200deg) saturate(.4)'; } } });
})();
