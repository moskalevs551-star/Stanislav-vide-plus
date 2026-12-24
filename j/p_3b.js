/* channel 5 pages. bulletin board, coloring book, the log, the last show */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$;

/* доска объявлений: экран раз в 10 секунд, часы Огайо */
PS.init.b3_board = function (sc) {
  var P = $$('#b3b .pg'), i = 0;
  function ohio() { try { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })); } catch (e) { return new Date(); } }
  function show() { P.forEach(function (p, k) { p.style.display = k === i ? '' : 'none'; }); }
  function clock() {
    var d = ohio(), h = d.getHours(), f = [27, 29, 38, 49, 60, 70, 75, 73, 66, 54, 43, 32][d.getMonth()] + Math.round(7 * Math.sin((h - 9) * Math.PI / 12)), w = T('SUN MON TUE WED THU FRI SAT', 'ВС ПН ВТ СР ЧТ ПТ СБ').split(' ')[d.getDay()];
    var t = PS.ru ? PS.pad(h) + ':' + PS.pad(d.getMinutes()) : (h % 12 || 12) + ':' + PS.pad(d.getMinutes()) + (h < 12 ? 'A' : 'P'), c = Math.round((f - 32) / 1.8);
    $$('.b3t').forEach(function (e) { e.textContent = w + ' ' + t; }); $$('.b3f').forEach(function (e) { e.textContent = PS.ru ? (c > 0 ? '+' : '') + c + ' C' : f + ' F'; });
  }
  show(); clock(); sc.iv(function () { i = (i + 1) % P.length; show(); clock(); }, 10000);
};

/* раскраска: лист, мелок, заливка */
PS.init.b3_color = function (sc) {
  var c = $('#b3c'), g = c.getContext('2d', { willReadFrequently: true }), W = 440, H = 520, col = [230, 40, 40], n = 1, keep = {}, base = 0, TH = $$('#b3th span');
  $('#b3tool').style.display = '';
  function load(k, fresh) {
    if (base && !fresh) keep[n] = g.getImageData(0, 0, W, H);
    n = k; if (fresh) keep[k] = null;
    TH.forEach(function (e, i) { $('img', e).style.borderColor = i + 1 === n ? '#c00' : '#888'; }); $('#b3cap').innerHTML = TH[n - 1].dataset.c;
    if (keep[n]) { g.putImageData(keep[n], 0, 0); return; }
    var im = new Image(); im.onload = function () { if (sc.dead || k !== n) return; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(im, 0, 0); base = 1; }; im.src = PS.root + 'img/p/3b_col' + k + '.gif';
  }
  function fill(x, y) {
    var D = g.getImageData(0, 0, W, H), d = D.data, s = (y * W + x) * 4, r0 = d[s], g0 = d[s + 1], b0 = d[s + 2], st = [x + y * W], seen = new Uint8Array(W * H), k, p, q;
    if (r0 + g0 + b0 < 330 && Math.max(r0, g0, b0) - Math.min(r0, g0, b0) < 24) return;
    while (st.length) {
      p = st.pop(); if (seen[p]) continue; k = p * 4; if (Math.abs(d[k] - r0) + Math.abs(d[k + 1] - g0) + Math.abs(d[k + 2] - b0) > 150) continue;
      seen[p] = 1; q = ((p * 7919) % 23 - 11) * .9 + (((p % W) + (p / W | 0) * 2) % 5 - 2) * 3; d[k] = col[0] + q; d[k + 1] = col[1] + q; d[k + 2] = col[2] + q;
      if (p % W) st.push(p - 1); if (p % W < W - 1) st.push(p + 1); if (p >= W) st.push(p - W); if (p < W * (H - 1)) st.push(p + W);
    }
    g.putImageData(D, 0, 0); A.sfx('click', { vol: .15 });
  }
  sc.on(c, 'click', function (e) { var r = c.getBoundingClientRect(); fill(Math.min(W - 1, Math.max(0, (e.clientX - r.left) / r.width * W | 0)), Math.min(H - 1, Math.max(0, (e.clientY - r.top) / r.height * H | 0))); });
  $$('#b3cr td').forEach(function (e) { sc.on(e, 'click', function () { col = e.dataset.c.split(',').map(Number); $$('#b3cr td').forEach(function (x) { x.style.borderStyle = x === e ? 'inset' : 'outset'; }); }); });
  TH.forEach(function (e, i) { sc.on(e, 'click', function () { load(i + 1); }); });
  sc.on($('#b3new'), 'click', function (e) { e.preventDefault(); load(n, 1); });
  load(1);
};

/* журнал: последняя клетка пустая. вписать в неё можно, но до следующего раза не держится */
PS.init.b3_log = function (sc) {
  var c = $('#b3in'), t = $('#b3tm'); if (!c) return;
  function put(v) { c.innerHTML = '<i class="hw">' + PS.esc(v) + '</i>'; }
  var e = S.flags.end1; if (e) { var D = new Date(e); put((S.nick || 'x').charAt(0)); t.innerHTML = '<i class="hw">' + PS.pad(D.getHours()) + ':' + PS.pad(D.getMinutes()) + '</i>'; return; }
  sc.on(c, 'click', function () {
    if (c.firstElementChild) return;
    c.innerHTML = '<input maxlength="3" size="3" autocomplete="off" style="width:34px;border:0;padding:0;background:transparent;font:italic 15px Comic15,cursive;color:#1c2f8c;outline:0">';
    var f = c.firstElementChild; f.focus();
    function done() { var v = f.value.trim(), d = new Date(); if (!v) { c.innerHTML = '&nbsp;'; return; } put(v); if (t) t.innerHTML = '<i class="hw">' + PS.pad(d.getHours()) + ':' + PS.pad(d.getMinutes()) + '</i>'; PS.flag('b3_signed', (S.flags.b3_signed || 0) + 1); }
    sc.on(f, 'keydown', function (e) { if (e.key === 'Enter') f.blur(); }); sc.on(f, 'blur', done);
  });
};

/* последний эфир: 40 секунд ничего не трогать. потом минута без звука, с 11:57:40 */
PS.init.b3_last = function (sc) {
  var last = Date.now(), box = $('#b3sb'), up = 0, t0 = 0, on = 0, I = PS.root + 'img/p/', pre = [new Image(), new Image()], im = $('.sc img', box), tc = $('.tc', box);
  pre[0].src = I + '3b_air1.jpg'; pre[1].src = I + '3b_air2.jpg';
  function touch() { last = Date.now(); if (up && last - t0 > 900) { up = 0; box.style.display = 'none'; A.sfx('crtoff', { vol: .25 }); PS.flag('b3_standby', 1); } }
  ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (e) { sc.on(window, e, touch); });
  sc.iv(function () {
    if (!up) { if (!document.hidden && Date.now() - last > 40000) { up = 1; on = 0; im.src = pre[0].src; im.style.visibility = 'visible'; box.style.display = ''; t0 = Date.now(); A.music(null, { fade: 1 }); } return; }
    var s = Math.floor((Date.now() - t0) / 1000), k = 57 * 60 + 40 + s, v = s >= 12 && s < 23 ? 1 : 0;
    if (v !== on) { on = v; im.src = pre[v].src; }
    if (s < 70) tc.innerHTML = '11-13-93&nbsp; 11:' + PS.pad(k / 60 | 0) + ':' + PS.pad(k % 60); else { im.style.visibility = 'hidden'; tc.innerHTML = '&nbsp;'; }
  }, 250);
};
})();
