/* photo.html -- one page for every picture so i dont have to make 80 pages. ?a=album&n=number. static86
   Подписи лежат в p_1v.js (PS.albums) и там, где их добавили другие альбомы. Стрелки на клавиатуре листают. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, $ = PS.$, T = PS.t, I = function (n) { return PS.root + 'img/' + n; };
PS.init.photo = function (sc) {
  var u = new URLSearchParams(location.search), a = u.get('a') || 'house', n = Math.max(1, +u.get('n') || 1), L = (PS.albums || {})[a], P = $('#ph');
  if (!L) { $('#pt').textContent = T('picture not found', 'фотка не нашлась'); $('#pc').textContent = T('somebody moved it. it was probly bagel', 'кто-то её переложил. скорее всего бейгл'); $('#pl').style.display = 'none'; P.src = I('d/broken.gif'); P.width = 32; P.height = 32; return; }
  var m = L[1].length, more = S.flags.calm ? 0 : PS.depth() >= 3 ? 3 : PS.depth() >= 1 ? 1 : 0; n = Math.min(n, m);
  function size(im) { var w = im.naturalWidth || 640, h = im.naturalHeight || 480, k = Math.min(460 / w, 420 / h, 1.5); if (w < 40) k = 1; im.width = Math.round(w * k); im.height = Math.round(h * k); }
  function show(dir) {
    var x = L[1][n - 1], over = n > m, seed = (a.charCodeAt(0) * 7 + a.length * 31) % 60 + 12;
    $('#pt').textContent = L[0]; $('#pn').textContent = (over ? m + 1 : n) + T(' of ', ' из ') + m; $('#pa').href = PS.lr + 'photos/' + a + '.html';
    P.style.visibility = 'hidden'; $('#pe').textContent = over ? 'DSC00000.JPG' : 'DSC' + PS.pad(seed + n * 3, 5) + '.JPG';
    P.onload = function () { P.onload = null; size(P); P.style.visibility = 'visible'; PS.load56(P, S.n < 14 ? PS.rand(700, 1400) : PS.rand(350, 900), 26); if (!over) $('#pe').textContent += '   640 x 480   ' + (24 + (seed * n) % 37) + 'K'; if (PS.au.ctx) PS.au.sfx('hdd', { vol: .05, dur: .8, at: PS.rand(0, 12) }); };
    if (over) { PS.flag('overphoto', 1); P.src = I(n === m + 1 ? 'p/night.jpg' : 'cam/a' + PS.pad(Math.min(47, 30 + n)) + '.jpg'); $('#pc').textContent = n === m + 1 ? T('nobody put this one up', 'эту никто не выкладывал') : ''; $('#px').textContent = ''; }
    else { P.src = I('p/' + x[0] + '.jpg'); $('#pc').textContent = x[1] || ''; $('#px').textContent = x[2] || ''; }
    $('#pp').style.visibility = n > 1 ? 'visible' : 'hidden'; $('#pf').style.visibility = n < m + more ? 'visible' : 'hidden';
    if (dir) try { history.replaceState({}, '', '?a=' + a + '&n=' + Math.min(n, m)); } catch (e) {}
    var q = L[1][n]; if (q) { var pre = new Image(); pre.src = I('p/' + q[0] + '.jpg'); }
  }
  function go(d) { var k = n + d; if (k < 1 || k > m + more) return; n = k; PS.au.sfx('click', { vol: .3 }); show(d); }
  sc.on($('#pp'), 'click', function (e) { e.preventDefault(); go(-1); }); sc.on($('#pf'), 'click', function (e) { e.preventDefault(); go(1); }); sc.on(P, 'click', function () { go(1); });
  sc.on(document, 'keydown', function (e) { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
  show();
};
})();
