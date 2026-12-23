/* still.js -- он вспоминает сайт. каждый раз немного не так */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, $ = PS.$, $$ = PS.$$, I = FX.img, rand = PS.rand, pick = PS.pick, ri = PS.ri, CH = null, IMGS = 'p/room.jpg p/kitchen.jpg p/dog2.jpg p/hal2.jpg p/snow4.jpg p/shadows.jpg p/stairs.jpg p/fz1.jpg p/fz2.jpg d/bear5_paint.gif p/window.jpg p/comp.jpg sp/bus4.jpg p/swing.jpg p/attic.jpg p/lock.jpg p/plates.jpg'.split(' ');
/* цепь из настоящих текстов сайта: слово помнит только следующее слово */
function chain() { if (CH) return CH; CH = {}; (PS.corpus || []).forEach(function (c) { var w = c[2].split(/\s+/); for (var i = 0; i < w.length - 1; i++) (CH[w[i]] = CH[w[i]] || []).push(w[i + 1]); }); return CH; }
function dream(n, seed) { var C = chain(), k = Object.keys(C), w = C[seed] ? seed : pick(k), o = []; for (var i = 0; i < n; i++) { o.push(w); w = C[w] ? pick(C[w]) : pick(k); } return o.join(' '); }
PS.dream = dream;
var ASIDE = ['тут было окно', 'вот так? или левее', 'подожди, не смотри, я вспомню', 'рай стоял здесь', 'это я помню точно', 'нет. не так', 'было теплее', 'я уже показывал эту комнату?', 'тут кто-то смеялся', 'ковёр был другой', 'ещё раз, сначала', 'сколько тут было букв', 'мама звала ужинать отсюда', 'похоже?'];
PS.init.still = function (sc) {
  PS.flag('still', 1); var n = +(new URLSearchParams(location.search).get('n') || 1), k = Math.min(1, .10 + n * .085), h = $('#still'), src = ['home', 'home', 'danny', 'photos', 'home', 'guestbook', 'blog/2003', 'freddys', 'home'][n - 1] || pick(['home', 'home', 'bagel', 'ryan', 'photos', 'music']);
  document.title = FX.garble('~ ROSHTAPES ~ Домашняя страничка Дэнни и Рая', k, FX.VOC); A.ambient('hum', .2 + k * .35, 2); if (n > 6) A.ambient('drone', .2, 4);
  var oh = A.sfx(['c_ohio_a', 'c_ohio_b', 'c_ohio_c', 'c_ohio_d'][n % 4], { vol: .22 - k * .08, rate: 1 - k * .42, low: 4200 - k * 3600, at: rand(0, 60), dur: 90 }); sc.add(function () { oh.stop(); });
  if (n >= 12) { h.innerHTML = '<div class="wall27"><div class="s">' + dream(ri(2, 5)) + '</div><br><a href="' + PS.root + 'maze.html">выход</a></div>'; return; }
  fetch(PS.root + src + '.html').then(function (r) { return r.text(); }).then(function (t) {
    if (sc.dead) return; var d = new DOMParser().parseFromString(t, 'text/html'), pg = d.getElementById('page'), next = function (j) { return PS.root + 'still/index.html?n=' + (n + (j || 1)); }; var base = new URL(PS.root + src + '.html');
    $$('img', pg).forEach(function (i) { i.src = new URL(i.getAttribute('src'), base).href; if (Math.random() < k * .5) { var w = i.getAttribute('width'), hh = i.getAttribute('height'); if (+w > 60) i.src = I(pick(IMGS)); if (+w > 60 && Math.random() < k) i.dataset.sm = 1; if (w) { i.setAttribute('width', Math.round(w * rand(1 - k * .3, 1 + k * .5))); i.setAttribute('height', Math.round((hh || w) * rand(1 - k * .3, 1 + k * .5))); } } });
    $$('a', pg).forEach(function (a) { a.href = next(Math.random() < .12 ? 2 : 1); a.removeAttribute('data-act'); }); $$('[id]', pg).forEach(function (e) { if (e.id !== 'main') e.removeAttribute('id'); });
    h.innerHTML = pg.innerHTML; FX.texts(3, h).forEach(function (x) { var w = x.nodeValue.trim().split(/\s+/).length; if (n >= 9 && Math.random() < .6) x.nodeValue = Array(w + 1).join('лето '); else if (w > 6 && Math.random() < k * .8) x.nodeValue = dream(Math.max(2, Math.round(w * rand(.6, 1.2)))); else x.nodeValue = FX.garble(x.nodeValue, k, FX.VOC); });
    var B = $$('.box', h), M = $('#main', h) || h; for (var i = 0; i < n && B.length; i++) { var b = pick(B), c = b.cloneNode(true); (Math.random() < .5 ? M : pick(B).parentNode).appendChild(c); }
    if (n >= 3) { var m = M.innerHTML.slice(0, 26000), z = M; for (i = 0; i < Math.min(4, n - 2); i++) { var q = PS.el('div', 'zoom:' + (.82 - i * .06) + ';border:3px ridge #b8a552;margin:10px 0;padding:6px'); q.innerHTML = m; z.appendChild(q); z = q; m = m.slice(0, m.length * .5); } }
    if (n % 3 === 2 || n > 6) { var lb = pick($$('.box', h)); for (i = 0; i < 8 + n * 3 && lb; i++) { var e = lb.cloneNode(true); FX.texts(3, e).forEach(function (x) { x.nodeValue = FX.garble(x.nodeValue, Math.min(1, k + i * .02), FX.VOC); }); e.style.marginLeft = Math.round(Math.sin(i * .5) * i * 1.6) + 'px'; e.style.opacity = Math.max(.3, 1 - i * .02); M.appendChild(e); } }
    if (n >= 7) $$('td,.box', h).forEach(function (e) { if (Math.random() < k * .16) e.style.transform = 'rotate(' + rand(-3, 3) + 'deg) translateX(' + rand(-20, 20) + 'px)'; });
    $$('img[data-sm]', h).forEach(function (im) { var f = function () { try { var c = document.createElement('canvas'), s = Math.max(5, Math.round(26 - k * 20)); c.width = s; c.height = Math.round(s * .75); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); var o = c.toDataURL(); im.onload = null; im.style.imageRendering = 'auto'; im.src = o; } catch (e) {} }; if (im.complete && im.naturalWidth) f(); else im.onload = f; });
    var ex = PS.el('div', 'text-align:center;padding:20px'); ex.innerHTML = '<a href="' + next() + '">' + FX.garble('на главную', k, ['на', 'главную', 'главная']) + '</a>' + (n >= 5 ? ' &nbsp;&nbsp;&nbsp; <a href="' + PS.root + 'maze.html" style="opacity:.55">выход</a>' : ''); h.appendChild(ex);
    /* вспоминает прямо при тебе: стирает и пишет заново, хуже */
    sc.iv(function () { var x = FX.seenNode(8); if (!x || x._b) return; x._b = 1; var o = x.nodeValue; FX.erase(sc, x, 34, function () { var v = FX.garble(o, Math.min(1, k + .25), FX.VOC), i = 0; (function s() { if (sc.dead) return; x.nodeValue = v.slice(0, i++); if (i <= v.length) sc.to(s, 34); else x._b = 0; })(); }); }, 3600);
    sc.iv(function () { var b = pick($$('.box', h).filter(FX.visible)); if (!b) return; var r = b.getBoundingClientRect(), s = PS.el('div', 'position:absolute;left:' + (r.left + scrollX + rand(0, r.width * .5)) + 'px;top:' + (r.top + scrollY - 9) + 'px;font:italic ' + Math.round(13 * PS.z) + 'px Hlv13;color:#5a4a08;background:#d9ca7c;padding:0 5px;z-index:50', pick(ASIDE)); sc.node(s); sc.to(function () { s.remove(); }, 5200); }, 7400);
  });
};
})();
