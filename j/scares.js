/* scares.js -- ryan here. i did not put these in. they are not in the backup from 11/9 either
   ------------------------------------------------------------------------------------------------
   PS.scare(sc, 'имя', done, {force: 1})   запустить испуг. done зовётся ровно один раз всегда: испуг кончился, гость ушёл со страницы,
                                           окно закрыли, время вышло, запуск запрещён. Возвращает true, если началось.
   PS.scares     [{ id, min (глубина 0-5), once, kind: 'loud' | 'slow' }]
   PS.scareOk(id)      можно ли прямо сейчас (громкий не чаще одного за 6 минут, не раньше 3-й минуты визита, не в тихом режиме, once ещё не был)
   PS.scarePick(depth) случайный из разрешённых для глубины, которых гость видел меньше всего, или ''
   PS.loudOk(), PS.loudMark()   тот же счётчик громких для чужих громких мест (игры, прогулки): спросить, потом отметить
   Память: S.sc = { имя: сколько раз дошло до самого испуга }, S.loudAt время последнего громкого. Описание каждого: src/data/scares.json, картинки: tools/make_scares.py
   Внутри: у каждого испуга своя область q и свои часы (q.to, q.at). Всё, что он поставил, q снимает сам, поэтому после него страница такая же, как была. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, $ = PS.$, $$ = PS.$$, T = PS.t, el = PS.el, rand = PS.rand, ri = PS.ri, pick = PS.pick;
function I(n) { return PS.root + 'img/sc/' + n + '.jpg'; }
var D = {}, LIST = PS.scares = [], cur = null; S.sc = S.sc || {}; PS.scareK = 1;
function def(id, min, once, kind, pics, snds, run) { D[id] = { id: id, min: min, once: once, kind: kind, pics: pics, snds: snds, run: run }; LIST.push({ id: id, min: min, once: !!once, kind: kind }); }

/* ---------- счётчик громких: один за 6 минут, не раньше третьей минуты визита ---------- */
var t0 = S.t; try { var ss = sessionStorage.getItem('sct0'); if (ss === null || +ss > S.t) sessionStorage.setItem('sct0', S.t); else t0 = +ss; } catch (e) {}
PS.loudOk = function () { return !S.flags.calm && S.t - t0 >= 180 && Date.now() - (S.loudAt || 0) > 36e4; };
PS.loudMark = function () { S.loudAt = Date.now(); PS.save(); };
PS.scareOk = function (id) { var d = D[id]; return !!d && !cur && !S.flags.calm && !(d.once && S.sc[id]) && (d.kind !== 'loud' || PS.loudOk()); };
PS.scarePick = function (dep) {
  var L = LIST.filter(function (s) { return s.min <= dep && PS.scareOk(s.id) && !(D[s.id].fit && !D[s.id].fit()); }), m = Math.min.apply(null, L.map(function (s) { return S.sc[s.id] || 0; }));
  L = L.filter(function (s) { return (S.sc[s.id] || 0) === m; }); return L.length ? pick(L).id : '';
};

/* ---------- последние движения гостя: ритм его же щелчков (никуда не уходит, живёт в памяти страницы) ---------- */
var hand = [], lastIn = performance.now(), mx = innerWidth / 2, my = innerHeight / 2;
function put(k) { var n = performance.now(); hand.push([n, k]); if (hand.length > 60) hand.shift(); }
addEventListener('pointerdown', function (e) { lastIn = performance.now(); mx = e.clientX; my = e.clientY; put('c'); }, true);
addEventListener('keydown', function () { lastIn = performance.now(); put('k'); }, true);
addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) > 3) lastIn = performance.now(); mx = e.clientX; my = e.clientY; }, { passive: true, capture: true });
addEventListener('wheel', function () { lastIn = performance.now(); }, { passive: true, capture: true }); addEventListener('touchmove', function () { lastIn = performance.now(); }, { passive: true, capture: true });

/* ---------- область испуга со своими часами ---------- */
function Box(sc, d, fin) {
  var q = new PS.Scope(), tl = [], last = performance.now(), n = 0; q.now = 0; q.id = d.id;
  q.to = function (fn, ms) { var o = { t: q.now + Math.max(0, ms), f: fn, n: n++ }; tl.push(o); return o; };
  q.no = function (o) { if (o) o.dead = 1; };
  q.iv = function (fn, ms) { var h = {}; (function l() { h.o = q.to(function () { if (h.off) return; l(); fn(h); }, ms); })(); h.stop = function () { h.off = 1; }; return h; };
  q.step = function (ms) { var end = q.now + ms; for (var g = 0; g < 4000 && !q.dead; g++) { var b = null, i; for (i = 0; i < tl.length; i++) if (!tl[i].dead && tl[i].t <= end && (!b || tl[i].t < b.t || (tl[i].t === b.t && tl[i].n < b.n))) b = tl[i]; if (!b) break; b.dead = 1; q.now = b.t; try { b.f(); } catch (e) { console.error(e); q.over(); } } q.now = Math.max(q.now, end); tl = tl.filter(function (o) { return !o.dead; }); };
  /* плавно от 0 до 1 */
  q.go = function (ms, fn, done) { var a = q.now, h = q.iv(function () { var k = Math.min(1, (q.now - a) / ms); fn(k); if (k >= 1) { h.stop(); if (done) done(); } }, 33); return h; };
  q.over = function () { if (q.gone) return; q.gone = 1; q.end(); fin(); };
  q.mark = function () { if (q.marked) return; q.marked = 1; S.sc[d.id] = (S.sc[d.id] || 0) + 1; if (d.kind === 'loud') PS.loudMark(); else PS.save(); };
  (function loop(t) { if (q.gone) return; var dt = Math.max(0, Math.min(120, performance.now() - last)); last = performance.now(); if (!document.hidden) q.step(dt * PS.scareK); requestAnimationFrame(loop); })();
  return q;
}
PS.scare = function (sc, id, done, o) {
  o = o || {}; var d = D[id], called = 0, q; function fin() { if (called) return; called = 1; if (cur === q) cur = PS.scareQ = null; if (done) done(); }
  if (!d || cur || (!o.force && !PS.scareOk(id))) { fin(); return false; }
  q = cur = PS.scareQ = Box(sc, d, fin); sc.add(function () { q.over(); });
  /* сначала всё подгрузить, потом начинать: удар обязан попасть в кадр */
  var need = d.pics.map(function (p) { return new Promise(function (r) { var i = new Image(); i.onload = function () { r(1); }; i.onerror = function () { r(0); }; i.src = /\//.test(p) ? PS.root + 'img/' + p + '.jpg' : I(p); }); });
  if (A.ctx) d.snds.forEach(function (s) { need.push(A.load(s).then(function () { return 1; }, function () { return 1; })); });
  Promise.all(need).then(function (r) { if (q.gone) return; if (r.indexOf(0) >= 0) { q.over(); return; } q.ready = 1; try { d.run(q, o); } catch (e) { console.error(e); q.over(); } });
  setTimeout(function () { if (!q.gone && q.now < 1) q.over(); }, 25000);
  return true;
};

/* ---------- общее ---------- */
/* тишина: уходит всё, что играло. вернётся само, когда испуг кончится, через back секунд */
function hush(q, sec, back) {
  if (!A.ctx || q.hushed) return; q.hushed = 1; A.ramp(A.mus.gain, 0, sec); A.ramp(A.amg.gain, 0, sec);
  q.add(function () { setTimeout(function () { if (!cur || !cur.hushed) { A.ramp(A.mus.gain, 1, 3.5); A.ramp(A.amg.gain, 1, 3.5); } }, (back == null ? 6 : back) * 1000); });
}
function snd(n, v, o) { o = o || {}; o.vol = Math.min(.85, v); return A.sfx(n, o); }
/* картинка на весь экран: мышь её не чувствует */
function full(q, n, css) { var e = el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:9960;pointer-events:none;background:#000 url(' + I(n) + ') 50% 50%/cover no-repeat;' + (css || '')); q.node(e); return e; }
function black(q, css) { return q.node(el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:9950;background:#000;' + (css || ''))); }
/* съесть один щелчок гостя, чтобы страница не ушла из-под удара */
function eat(q, ms) { var f = function (e) { e.preventDefault(); e.stopPropagation(); }; addEventListener('click', f, true); var h = function () { removeEventListener('click', f, true); }; q.add(h); q.to(h, ms || 900); }
function win(q, o) { o.sc = q; if (o.snd === undefined) o.snd = 0; return PS.win(o); }
function st(t) { PS.status(t); }
var IN = ['pointerdown', 'pointermove', 'wheel', 'touchmove', 'keydown'];

/* 1. SCAN0047.JPG: фото идёт по модему сверху вниз. дверь, обои, чьи-то тени. обрывается на тенях */
def('modem', 1, 1, 'slow', ['scan0047'], ['hdd', 'imrcv'], function (q) {
  var w = win(q, { title: T('RoshTapes - Receive File', 'RoshTapes - приём файла'), w: 330, snd: 'imrcv', icon: 'ask', body: T('<b>RoshTapes</b> wants to send you a file.<br><br>SCAN0047.JPG &nbsp;(61 KB)<br><br><span class="m" style="font-size:12px">this was in the scanner. its not our picture. do u know who they are??</span>', '<b>RoshTapes</b> хочет отправить вам файл.<br><br>SCAN0047.JPG &nbsp;(61 КБ)<br><br><span class="m" style="font-size:12px">это лежало в сканере. фотка не наша. ты не знаешь кто это??</span>'), btn: [T('Accept', 'Принять'), T('Decline', 'Отклонить')], on: function (i) { q.no(tm); if (i === 0) go(); else q.over(); } });
  var tm = q.to(function () { q.over(); }, 60000);
  function go() {
    var W = Math.min(448, innerWidth / PS.z - 34), H = Math.round(W * 438 / 448), y = 0, hd = snd('hdd', .16, { loop: true }), p;
    q.add(function () { hd.stop(); });
    p = win(q, { title: 'SCAN0047.JPG', w: W + 10, y: 24, btn: null, on: function () { q.over(); }, body: '<div style="width:' + W + 'px;height:' + H + 'px;background:#c0c0c0;border:1px inset #fff;margin:-8px 0 0 -8px;overflow:hidden"><div id="scr" style="width:' + W + 'px;height:0;overflow:hidden"><img src="' + I('scan0047') + '" width="' + W + '" height="' + H + '" style="display:block" alt=""></div></div><div class="xs" style="margin:5px 0 0 -8px;white-space:nowrap;overflow:hidden"><span id="scs"></span></div>' });
    var R = $('#scr', p), L = $('#scs', p);
    function say(left) { var kb = 61 * y / H; L.textContent = T(kb.toFixed(1) + ' KB of 61 KB  (3.1 KB/sec)   Time left: ' + left + ' sec', kb.toFixed(1).replace('.', ',') + ' КБ из 61 КБ  (3,1 КБ/с)   Осталось: ' + left + ' с'); }
    function to(k, step, ms, done) { var h = q.iv(function () { y = Math.min(H * k, y + step); R.style.height = Math.round(y / step) * step + 'px'; say(Math.max(1, Math.ceil(61 * (1 - y / H) / 3.1))); if (y >= H * k) { h.stop(); done(); } }, ms); }
    /* 1: дверь и тени на обоях */
    to(.475, 6, 210, function () {
      hd.stop(); hush(q, 2.5, 8); var n = 11, u = q.iv(function () { n += ri(1, 7); say(n); }, 1500);
      q.to(function () { u.stop();
        /* 2: шапки, прорези для глаз. без единого звука */
        to(.72, 3, 150, function () { q.mark(); var m = 24, u2 = q.iv(function () { m += ri(9, 30); say(m); }, 900);
          q.to(function () { u2.stop(); to(1, 9, 45, function () { L.textContent = T('Transfer complete.', 'Передача завершена.');
            q.to(function () { L.textContent = T('RoshTapes: they were on the porch when we got home', 'RoshTapes: они стояли на крыльце когда мы вернулись'); }, 5200); q.to(function () { p.close(); }, 15000); }); }, 3600); });
      }, 7400);
    });
  }
});

/* 2. «посмотри на фотку ещё раз». «не на эту». фотка под самим окном */
def('behind', 2, 1, 'slow', ['behind'], ['imrcv', 'doorout', 'breath_old_wheeze'], function (q) {
  var big = $$('#page img').some(function (i) { var r = i.getBoundingClientRect(); return i.width > 150 && i.height > 100 && r.top < innerHeight && r.bottom > 0; }), Z = PS.z, vw = innerWidth / Z, vh = innerHeight / Z, ww = Math.min(300, vw - 20);
  var w = win(q, { title: T('RoshTapes - Instant Message', 'RoshTapes - сообщение'), w: ww, x: vw - ww - 26, y: Math.max(20, vh * .32), btn: [T('Close', 'Закрыть')], on: show, body: '<div class="bm" style="background:#fff;border:2px inset #fff;height:126px;padding:3px 5px;overflow:hidden"></div>' });
  var L = $('.bm', w), ph = null, done = 0, X = 0, Y = 0; function msg(t) { L.insertAdjacentHTML('beforeend', '<b style="color:#c00">RoshTapes:</b> ' + t + '<br>'); snd('imrcv', .34); }
  msg(big ? T('look at the pic again', 'посмотри на фотку ещё раз') : T('did u see the pic', 'ты видел фотку'));
  q.to(function () { msg(T('no not that one', 'не на эту')); hush(q, 5, 7); }, 9000);
  q.to(function () { msg(T('its behind this window', 'она за этим окном')); under(); }, 17500);
  /* окно не двигали и не закрывали: закроется само */
  q.to(function () { if (w.parentNode) w.close(0); }, 58000);
  function under() {
    X = parseFloat(w.style.left); Y = parseFloat(w.style.top); ph = el('div', 'position:fixed;z-index:9490;left:' + (X + 3) + 'px;top:' + (Y + 3) + 'px;width:' + (w.offsetWidth - 6) + 'px;height:' + (w.offsetHeight - 6) + 'px;background:#000 url(' + I('behind') + ') 50% 42%/cover'); ph.className = 'zz'; q.node(ph);
    q.iv(function (h) { if (Math.abs(parseFloat(w.style.left) - X) + Math.abs(parseFloat(w.style.top) - Y) > 60) { h.stop(); show(1); } }, 60);
  }
  function show(moved) { if (done) return; if (!ph) { q.over(); return; } done = 1; q.mark(); if (moved !== 1) snd('doorout', .2); q.to(function () { snd('breath_old_wheeze', .5, { pan: .8 }); }, 900); q.to(function () { ph.remove(); }, 1750); q.to(function () { if (w.parentNode) w.remove(); q.over(); }, 1900); }
});

/* 3. два кадра. в тот миг, когда гость сам двинул страницу */
def('two', 1, 0, 'slow', ['two'], [], function (q) {
  var hit = 0, tm = q.to(function () { q.over(); }, 45000);
  function go() {
    if (hit) return; hit = 1; q.no(tm); q.to(function () {
      var e = full(q, 'two', 'background-size:auto 116%;background-position:50% 40%'), t = document.title; if (A.ctx) { A.ramp(A.out.gain, 0, .01); q.add(function () { A.ramp(A.out.gain, 1, .02); }); } document.title = '\u00a0'; q.mark();
      q.to(function () { e.remove(); document.title = t; st(T('(1 item remaining)', '(остался 1 элемент)')); q.to(function () { if (A.ctx) A.ramp(A.out.gain, 1, .05); }, 340); }, 84); q.to(function () { st(T('Done', 'Готово')); q.over(); }, 6500);
    }, 130);
  }
  q.to(function () { ['wheel', 'touchmove', 'scroll'].forEach(function (n) { q.on(window, n, go, { passive: true }); }); q.on(window, 'keydown', go); }, 1200); q.go2 = go;
});

/* 4. найди 5 отличий. четыре на стене, пятое смотрит из стола */
def('five_diff', 2, 1, 'slow', ['diff_a', 'diff_b', 'diff_c', 'diff_z'], ['ding', 'err', 'glass_finger'], function (q) {
  var vw = innerWidth / PS.z, ph = vw < 660, W = ph ? Math.min(330, vw - 34) : Math.min(372, (vw - 60) / 2), H = Math.round(W * 499 / 640), n = 0, idle = 0, end = 0, z = [[.1, .01, .14, .12], [.385, .26, .1, .12], [.86, .11, .14, .13], [.485, .27, .11, .2]];
  if (ph) { H = Math.min(H, Math.round((innerHeight / PS.z - 170) / 2)); W = Math.round(H * 640 / 499); }
  var im = function (n, id) { return '<div style="position:relative;display:inline-block;width:' + W + 'px;height:' + H + 'px;margin:1px;border:1px inset #fff;overflow:hidden;cursor:crosshair" id="' + id + '"><img src="' + I(n) + '" width="' + W + '" height="' + H + '" style="display:block" alt="" draggable="false"></div>'; };
  var w = win(q, { title: T('FIND 5 DIFFERENCES!!! by danny', 'НАЙДИ 5 ОТЛИЧИЙ!!! от дэнни'), w: ph ? W + 22 : W * 2 + 30, x: ph ? 4 : undefined, y: ph ? 6 : 40, btn: [T('i give up', 'сдаюсь')], press: function () { if (!end) { if (n >= 4) last(); else { q.over(); } } return false; }, on: function () { q.over(); }, body: '<div style="margin:-7px 0 0 -6px;text-align:center;line-height:0;white-space:' + (ph ? 'normal' : 'nowrap') + '">' + im('diff_a', 'df0') + im('diff_b', 'df1') + '</div><div class="s" style="margin:6px 0 0;text-align:center" id="dfn"></div>' });
  var a = $('#df0', w), b = $('#df1', w), N = $('#dfn', w); say();
  function say() { N.innerHTML = T('found: <b>' + n + '</b> of 5', 'нашёл: <b>' + n + '</b> из 5') + (n === 4 ? T('. &nbsp;ryan never got the last one', '. &nbsp;последнее даже рай не нашёл') : n === 0 ? T('. &nbsp;its easy its just a family', '. &nbsp;это легко, тут просто семья') : ''); }
  function ring(box, r) { box.insertAdjacentHTML('beforeend', '<img src="data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" preserveAspectRatio="none"><path d="M31 4C12 3 3 16 4 32c1 16 14 25 28 24 16-1 25-13 24-28C55 13 45 5 26 6" fill="none" stroke="#f00" stroke-width="3.4"/></svg>') + '" style="position:absolute;left:' + (r[0] * W - 5) + 'px;top:' + (r[1] * H - 5) + 'px;width:' + (r[2] * W + 10) + 'px;height:' + (r[3] * H + 10) + 'px" alt="" draggable="false">'); }
  function tap(e) {
    if (end) return; idle = 0; var r = this.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    for (var i = 0; i < z.length; i++) { var c = z[i]; if (!c.ok && x > c[0] - .02 && x < c[0] + c[2] + .02 && y > c[1] - .02 && y < c[1] + c[3] + .02) { c.ok = 1; n++; ring(a, c); ring(b, c); snd('ding', .3); say(); if (n === 4) { $('img', b).src = I('diff_c'); hush(q, 7, 9); q.to(function () { last(); }, 26000); } return; } }
    if (n === 4 && x > .27 && x < .44 && y > .84) { last(); return; } snd('err', .12);
  }
  q.on(a, 'pointerdown', tap); q.on(b, 'pointerdown', tap); q.iv(function () { idle += 5; if (idle > 80 && !end) { if (n >= 4) last(); else q.over(); } }, 5000); q.tap = function (i) { tap.call(b, { clientX: b.getBoundingClientRect().left + (z[i][0] + z[i][2] / 2) * b.getBoundingClientRect().width, clientY: b.getBoundingClientRect().top + (z[i][1] + z[i][3] / 2) * b.getBoundingClientRect().height }); };
  function last() {
    if (end) return; end = 1; q.mark(); N.innerHTML = '&nbsp;'; $('.bt', w).style.visibility = 'hidden'; var i = $('img', b); i.src = I('diff_c'); i.style.transformOrigin = '35% 93%'; $$('img', b).slice(1).forEach(function (x) { x.remove(); });
    q.go(5200, function (k) { k = k * k; i.style.transform = 'scale(' + (1 + k * 4.2) + ')'; });
    q.to(function () { snd('glass_finger', .34, { pan: -.4 }); }, 3400);
    q.to(function () { i.style.transform = ''; i.src = I('diff_z'); N.innerHTML = T('found: <b>5</b> of 5', 'нашёл: <b>5</b> из 5'); }, 5300);
    q.to(function () { $('img', a).src = I('diff_z'); }, 8600); q.to(function () { w.close(); }, 11200);
  }
});

/* 5. hall_5.jpg. открытая картинка. меняется, только пока мышь не над ней */
def('hall', 2, 1, 'slow', ['hall0', 'hall1', 'hall2', 'hall3', 'hall4', 'hall5'], ['flick', 'door_thud_far', 'hum'], function (q) {
  var k = 0, over = 0, since = 0, vw = innerWidth / PS.z, W = Math.min(320, vw - 40), w = win(q, { title: 'hall_5.jpg - Imaging', w: W + 12, x: vw < 500 ? 8 : 22, y: innerHeight / PS.z - W * .75 - 92, btn: null, on: function () { if (k < 5) q.over(); }, body: '<img id="hl5" src="' + I('hall0') + '" width="' + W + '" height="' + Math.round(W * .75) + '" style="display:block;margin:-8px 0 0 -8px;border:1px inset #fff" alt=""><div class="xs" style="margin:4px 0 -2px -8px">' + T('the long hall at ryans school. everybody went home already', 'длинный коридор в школе рая. все уже ушли домой') + '</div>' });
  var i = $('#hl5', w); q.on(w, 'pointerenter', function () { over = 1; }); q.on(w, 'pointerleave', function () { over = 0; since = 0; });
  q.on(document, 'visibilitychange', function () { if (!document.hidden && k < 4 && since > 1500) next(); });
  function next() { k++; since = 0; i.src = I('hall' + k); snd('flick', .05 + k * .035, { pan: -.9 + k * .18, low: 900 + k * 900, dur: .5 }); if (k === 2) hush(q, 9, 8); if (k === 3) q.mark(); if (k === 5) q.to(out, 2600); }
  q.iv(function () { since += 250; if (k < 5 && !over && since > [9000, 8000, 7000, 6000, 5000][k]) next(); }, 250); q.to(function () { if (k < 5) q.over(); }, 150000); q.next = next;
  /* свет кончился в картинке. теперь здесь */
  function out() {
    var p = [], b = black(q, 'opacity:0;pointer-events:none'); [.45, .72, .9, 1].forEach(function (o, n) { q.to(function () { b.style.opacity = o; snd('flick', .22 + n * .06, { pan: [-.6, .1, .7, 0][n], dur: .5 }); if (o === 1) w.style.visibility = 'hidden'; }, n * 850); });
    q.to(function () { snd('door_thud_far', .55, { pan: .5 }); }, 5200); q.to(function () { q.over(); }, 7600);
  }
});

/* 6. картинка-обманка от Тайлера: сначала смешной испуг, потом настоящий */
def('dot', 2, 1, 'loud', ['dog', 'dogneg', 'mouth'], ['dogs', 'cheer', 'scream2', 'boom', 'ding'], function (q) {
  var n = 20, W = Math.min(400, innerWidth / PS.z - 34), H = Math.round(W * .75), w = win(q, { title: T('FW: FW: FW: STARE AT THE DOT!!!', 'FW: FW: FW: СМОТРИ НА ТОЧКУ!!!'), w: W + 12, y: 24, btn: null, on: function () { if (!done) q.over(); }, body: '<div style="position:relative;margin:-8px 0 0 -8px;width:' + W + 'px;height:' + H + 'px;border:1px inset #fff;overflow:hidden"><img id="dt1" src="' + I('dogneg') + '" width="' + W + '" height="' + H + '" style="display:block" alt=""><div id="dt2" style="position:absolute;left:49%;top:50%;width:7px;height:7px;background:#f00"></div></div><div class="s" style="margin:6px 0 0 -6px">' + T('stare at the RED DOT for 20 sec, dont blink, then look at a white wall. u will see a ghost. its SCIENCE &nbsp;- Tyler', 'смотри на КРАСНУЮ ТОЧКУ 20 сек, не моргай, потом на белую стену. увидишь призрака. это НАУКА &nbsp;- Тайлер') + '<br><b id="dt3">20</b></div>' }), done = 0, c = $('#dt3', w), h = q.iv(function () { n--; c.textContent = n; if (n === 7) { h.stop(); gag(); } }, 1000);
  q.to(function () { hush(q, 8, 9); }, 3000);
  function gag() {
    $('#dt1', w).src = I('dog'); $('#dt2', w).style.display = 'none'; snd('dogs', .5, { dur: 1.6 }); snd('cheer', .16, { delay: .7, dur: 3 });
    $('.s', w).innerHTML = T('<b style="font-size:20px;color:#c00">HAHAHA U JUMPED</b><br>that was bagel. send this to 10 ppl or bagel eats ur homework &nbsp;<button type="button" id="dt4">lol ok</button>', '<b style="font-size:20px;color:#c00">ХАХАХА ТЫ ДЁРНУЛСЯ</b><br>это бейгл. перешли 10 людям или бейгл съест твою домашку &nbsp;<button type="button" id="dt4">лол ок</button>'); $('#dt4', w).onclick = shut; q.to(shut, 14000);
  }
  function shut() { if (done) return; done = 1; w.remove(); q.to(function () {
    q.mark(); var e = full(q, 'mouth', 'background-size:cover'); snd('scream2', .85, { dur: 1.3 }); snd('boom', .7); eat(q, 700); e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }], { duration: 640 });
    q.to(function () { e.remove(); }, 640); q.to(function () { q.over(); }, 3200); }, 4000); }
  q.shut = shut;
});

/* 7. монитор темнеет целую минуту. то, что было на экране всё время, видно только в темноте */
def('dim', 2, 1, 'slow', ['dim'], ['whine', 'crton', 'hum_short_deep'], function (q) {
  var b = black(q, 'opacity:0;pointer-events:none;z-index:9890'), f = full(q, 'dim', 'background-color:transparent;z-index:9891;mix-blend-mode:lighten;opacity:0;background-position:50% 30%'), can = 0, wh = null;
  q.go(62000, function (k) { b.style.opacity = (.87 * Math.pow(k, 1.25)).toFixed(3); f.style.opacity = k < .42 ? 0 : (Math.pow((k - .42) / .58, 1.7) * .9).toFixed(3); }, function () { can = 1; });
  q.to(function () { hush(q, 22, 4); }, 16000); q.to(function () { can = 1; q.mark(); }, 56000); q.to(function () { snd('hum_short_deep', .28, { low: 500 }); }, 50000);
  function off() { if (!can || can === 2) return; can = 2; snd('crton', .3); b.remove(); f.remove(); q.to(function () { q.over(); }, 1200); }
  /* шевельнул мышью: экран снова обычный. движется едва заметно: лицо чуть больше, чем секунду назад */
  q.to(function () { var x0 = mx, y0 = my; q.on(window, 'pointermove', function (e) { if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 24) off(); }); ['pointerdown', 'wheel', 'keydown', 'touchmove'].forEach(function (n) { q.on(window, n, off, { passive: true }); }); }, 58500);
  q.go(76000, function (k) { f.style.transform = 'scale(' + (1 + k * .22).toFixed(4) + ')'; }); q.to(off, 76000);
});

/* 8. страница стала длиннее. внизу ничего нет. страшно не там, а на обратном пути */
def('climb', 3, 1, 'loud', ['top'], ['slam', 'jump2', 'wind_under_door'], function (q) {
  var pg = $('#page'), wd = null, far = 0, lowest = 0, start = 0, gone = 0, s = el('div', 'position:relative;height:' + Math.round(innerHeight * 3.1) + 'px;background:#000;color:#4a4a4a;text-align:center'), H = document.documentElement;
  s.innerHTML = '<div style="position:absolute;left:0;right:0;bottom:' + Math.round(innerHeight * .42) + 'px;font:15px Cour13,monospace" id="clb">' + T('nothing down here. go back up', 'тут внизу ничего нет. иди наверх') + '</div>'; document.body.appendChild(s); q.add(function () { s.remove(); });
  function y() { return window.pageYOffset || H.scrollTop; }
  q.on(window, 'scroll', function () {
    if (gone) return; var r = s.getBoundingClientRect(), v = y(); if (r.top < innerHeight * .5 && !wd) { wd = 1; hush(q, 3, 9); }
    if (r.bottom - innerHeight < innerHeight * .3) { if (!far) { far = 1; start = q.now; } lowest = Math.max(lowest, v); }
    if (far) { lowest = Math.max(lowest, v); if (q.now - start > 700 && lowest - v > innerHeight * .55) hit(); }
  }, { passive: true });
  q.to(function () { if (!far) q.over(); }, 100000); q.to(function () { if (!gone) q.over(); }, 170000);
  function hit() {
    gone = 1; q.mark(); var e = full(q, 'top', 'background:#000 url(' + I('top') + ') 50% 0/auto 128% no-repeat;transform:translateY(-100%)'); if (innerWidth < innerHeight) e.style.backgroundSize = 'cover';
    snd('slam', .8, { rate: .7 }); snd('jump2', .8, { dur: 1.5 }); var a = q.now; q.go(130, function (k) { e.style.transform = 'translateY(' + (-100 + 100 * k) + '%)'; });
    q.to(function () { e.remove(); s.remove(); scrollTo(0, H.scrollHeight); }, 900); q.to(function () { q.over(); }, 3600);
  } q.hit = hit;
});

/* 9. где тут олень. на снимке пустая дорога, а в лупе на ней стоят двое */
def('glass', 2, 1, 'slow', ['road', 'road2', 'road3', 'road4'], ['crick', 'wind_window_moan', 'toy_squeak_stretched'], function (q) {
  var W = Math.min(480, innerWidth / PS.z - 32), H = Math.round(W * 318 / 480), G = W < 420 ? 104 : 128, lv = 0, seen = 0, away = 0, end = 0, w = win(q, { title: T('wheres the deer?', 'где тут олень?'), w: W + 12, y: 30, btn: null, on: function () { q.over(); }, body: '<div id="gl0" style="position:relative;margin:-8px 0 0 -8px;width:' + W + 'px;height:' + H + 'px;border:1px inset #fff;overflow:hidden;cursor:none;touch-action:none"><img src="' + I('road') + '" width="' + W + '" height="' + H + '" style="display:block" alt="" draggable="false"><div id="gl1" style="position:absolute;left:12px;top:' + (H - G - 14) + 'px;width:' + G + 'px;height:' + G + 'px;border:3px solid #c0c0c0;outline:1px solid #000;overflow:hidden;background:#000"><img src="' + I('road2') + '" style="position:absolute;max-width:none" alt="" draggable="false"></div></div><div class="s" style="margin:6px 0 0 -6px" id="gl2">' + T('there IS a deer in this pic. use the magnifying glass. it took me like 5 min', 'на этой фотке ЕСТЬ олень. ищи лупой. я минут 5 искал') + '</div>' });
  var P = $('#gl0', w), L = $('#gl1', w), M = $('img', L), wd = null, K = [2, 2, 1.55, 1]; look(12 + G / 2, H - G / 2 - 14);
  if (A.ctx) { wd = snd('wind_window_moan', .16, { loop: true, low: 1400 }); q.add(function () { wd.stop(); }); }
  function look(x, y) {
    x = Math.max(4, Math.min(W - 4, x)); y = Math.max(4, Math.min(H - 4, y)); L.style.left = x - G / 2 - 3 + 'px'; L.style.top = y - G / 2 - 3 + 'px'; var u = x / W, v = y / H, iw, ih, ix, iy;
    if (lv < 2) { iw = W * 2.1; ih = iw * 636 / 960; ix = u * iw; iy = v * ih; } else if (lv === 2) { iw = W * 1.9; ih = iw * 853 / 960; ix = u * iw; iy = v * ih; } else { iw = G * 1.35; ih = iw * 271 / 300; ix = iw / 2 + (u - .5) * iw * .16; iy = ih / 2 + (v - .5) * ih * .1; }
    M.style.width = iw + 'px'; M.style.height = ih + 'px'; M.style.left = G / 2 - ix + 'px'; M.style.top = G / 2 - iy + 'px';
    var on = lv < 2 ? (u > .2 && u < .63 && v > .1 && v < .95) : lv === 2 ? (u > .02 && u < .98 && v > .12) : 1;
    if (on && !seen) { seen = q.now; if (lv === 0) { if (wd) wd.stop(); hush(q, .6, 8); } if (lv === 1) q.mark(); if (lv === 3) fin(); }
    /* увёл лупу: пока не видно, они подошли */
    if (!on && seen && q.now - seen > 500) { seen = 0; lv++; M.src = I(['', 'road2', 'road3', 'road4'][lv]); }
    if (lv === 2 && seen && q.now - seen > 2600) { lv = 3; seen = 0; M.src = I('road4'); }
  }
  function fin() { if (end) return; end = 1; $('#gl2', w).innerHTML = T('found it', 'нашёл'); q.to(function () { snd('toy_squeak_stretched', .4, { pan: .3, rate: .7, dur: 2.2 }); }, 1500); q.to(function () { w.close(); }, 3300); }
  function mv(e) { var r = P.getBoundingClientRect(); look((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); } q.on(P, 'pointermove', mv); q.on(P, 'pointerdown', mv); q.look = function (u, v) { look(u * W, v * H); };
  q.on(P, 'pointerleave', function () { if (seen && lv < 2 && q.now - seen > 500) { seen = 0; lv++; M.src = I(['', 'road2', 'road3'][lv]); } });
  q.to(function () { if (!end) q.over(); }, 120000);
});

/* 10. запись с экрана: слышно, как гость сам щёлкал минуту назад. и ещё кого-то */
def('record', 3, 1, 'slow', [], ['studio_empty_large', 'click', 'typ', 'chair_creak_vintage', 'breath_old_wheeze', 'breath', 'mc_stop'], function (q) {
  var now = performance.now(), R = hand.filter(function (h) { return now - h[0] < 60000; }).slice(-16), LEN = 16, ev = [], i, t; if (R.length < 4) R = [[0, 'c'], [900, 'c'], [2300, 'c'], [2900, 'c'], [5200, 'c'], [7700, 'c']];
  t = 1.2; ev.push([t, R[0][1]]); for (i = 1; i < R.length && t < 12; i++) { t += Math.max(.13, Math.min(2.4, (R[i][0] - R[i - 1][0]) / 1000)); if (t < 12) ev.push([t, R[i][1]]); }
  var W = Math.min(270, innerWidth / PS.z - 40), w = win(q, { title: T('visitor_' + PS.pad(S.cnt, 6) + '.wav - Sound Recorder', 'visitor_' + PS.pad(S.cnt, 6) + '.wav - Звукозапись'), w: W + 28, btn: null, on: function () { q.over(); }, body: '<table width="100%" cellpadding="0" cellspacing="0" style="font:11px Hlv11,Arial"><tr><td>' + T('Position:', 'Позиция:') + '<br><b id="rc1">0.00</b> ' + T('sec.', 'с') + '</td><td align="right">' + T('Length:', 'Длина:') + '<br><b id="rc2">' + LEN + '.00</b> ' + T('sec.', 'с') + '</td></tr></table><canvas id="rc0" width="' + W + '" height="54" style="background:#000;border:2px inset #fff;margin:6px 0 4px;display:block"></canvas><div style="text-align:center"><button type="button" disabled>&#9668;&#9668;</button> <button type="button" disabled>&#9658;&#9658;</button> <button type="button" id="rc3">&#9658;</button> <button type="button" id="rc4">&#9632;</button> <button type="button" disabled><span style="color:#a00" id="rc5">&#9679;</span></button></div>' });
  var c = $('#rc0', w).getContext('2d'), P = $('#rc1', w), a = q.now, amp = [], live = 0, room = snd('studio_empty_large', .2, { loop: true, low: 2600 }), last = 0, br = null; q.add(function () { room.stop(); if (br) br.stop(); }); hush(q, 1.4, 6);
  $('#rc4', w).onclick = function () { w.close(); };
  function bump(v) { last = Math.max(last, v); }
  ev.forEach(function (e) { q.to(function () { snd(e[1] === 'k' ? 'typ' : 'click', .34, { low: 3200, dur: .12, at: e[1] === 'k' ? 1 : 0 }); bump(.55); }, e[0] * 1000); });
  /* он сидит сзади */
  q.to(function () { snd('chair_creak_vintage', .3, { pan: -.75, low: 2400, dur: 3.5 }); bump(.5); }, 6400); q.to(function () { q.mark(); snd('breath_old_wheeze', .62, { pan: .92 }); bump(.95); }, 12900); q.to(function () { snd('click', .5, { pan: .6 }); bump(.8); }, 14700);
  /* запись кончилась, а стрелка идёт дальше: теперь пишет. каждое нажатие гостя видно на экране */
  q.to(function () { snd('mc_stop', .4); live = 1; room.stop(); $('#rc5', w).style.color = '#f00'; $('.ttl', w).lastChild.nodeValue = T('Recording...', 'Идёт запись...'); br = snd('breath', .1, { pan: .85, low: 1500, delay: 2.5 }); }, LEN * 1000);
  q.on(window, 'pointerdown', function () { if (live) bump(.9); }, true); q.on(window, 'keydown', function () { if (live) bump(.7); }, true); q.on(window, 'pointermove', function () { if (live) bump(.14); }, { passive: true });
  q.iv(function () { var s = (q.now - a) / 1000; P.textContent = s.toFixed(2); if (live) $('#rc2', w).textContent = s.toFixed(2); amp.push(last * rand(.7, 1) + .025 + (live ? Math.max(0, Math.sin(s * 1.5)) * .1 : 0)); last *= .55; if (amp.length > W / 2) amp.shift(); c.clearRect(0, 0, W, 54); c.fillStyle = '#0f0'; c.fillRect(0, 26, W, 1); amp.forEach(function (v, i) { var h = v * 25 * (.6 + ((i * 7919) % 10) / 25); c.fillRect(i * 2, 26 - h, 1, h * 2 + 1); }); }, 50);
  q.to(function () { w.close(); }, 44000);
});

/* 11. картинки страницы грузятся заново. все одинаковые */
def('eyes', 3, 1, 'slow', ['eyes'], ['hdd', 'sting3'], function (q) {
  var L = $$('#page img').filter(function (i) { var r = i.getBoundingClientRect(); return i.width >= 26 && i.height >= 14 && r.bottom > -60 && r.top < innerHeight + 60; }).slice(0, 70); if (L.length < 3) { q.over(); return; }
  L = L.map(function (i) { return { i: i, src: i.getAttribute('src'), css: i.style.cssText, w: i.width, h: i.height, y: i.getBoundingClientRect().top }; }).sort(function (a, b) { return a.y - b.y; });
  function back() { L.forEach(function (o) { if (o.on) { o.i.setAttribute('src', o.src); o.i.style.cssText = o.css; o.on = 0; } }); } q.add(back); var hd = snd('hdd', .2, { loop: true }), step = Math.max(45, Math.min(260, 4200 / L.length)); q.add(function () { hd.stop(); }); hush(q, 2.5, 6); st(T('Reloading page...', 'Обновление страницы...'));
  L.forEach(function (o, n) { q.to(function () { o.on = 1; var s = o.i.style; s.width = o.w + 'px'; s.height = o.h + 'px'; s.objectFit = 'cover'; s.objectPosition = o.w > o.h * 1.4 ? '50% 38%' : '50% 45%'; o.i.src = I('eyes'); if (o.h > 40) PS.load56(o.i, 320, 7); st(T('(' + (L.length - n) + ' items remaining) Downloading picture ', '(осталось: ' + (L.length - n) + ') Загрузка рисунка ') + 'http://roshtapes.com/img/' + PS.pad(n + 1, 2) + '.jpg...'); }, 1600 + n * step); });
  var t = 1600 + L.length * step; q.to(function () { hd.stop(); st(T('Done', 'Готово')); q.mark(); }, t);
  /* пять секунд тишины. потом все разом чуть ближе */
  q.to(function () { L.forEach(function (o) { o.i.style.objectPosition = '50% 40%'; o.i.style.transform = 'scale(1.09)'; }); snd('sting3', .3, { low: 1200, dur: 1.4 }); }, t + 3800); q.to(function () { back(); }, t + 4700); q.to(function () { q.over(); }, t + 6500);
});
D.eyes.fit = function () { return $$('#page img').length > 5; };

/* 12. в дверь постучали. глазок */
def('door', 2, 1, 'loud', ['door0', 'door1', 'door2'], ['knock', 'wind_under_door', 'breath_mask', 'door_slam_reverb_a', 'jump1', 'knob_rattle'], function (q) {
  var w, wd = null, L, C, up = 0, end = 0; hush(q, 3, 8); q.to(function () { snd('knock', .3, { pan: -.7, low: 1800 }); }, 3400); q.to(function () { snd('knock', .44, { pan: -.6, low: 2600 }); }, 9000);
  q.to(function () { w = win(q, { title: T('Front Door', 'Входная дверь'), icon: 'ask', w: 270, snd: 'ding', body: T('Someone is at the door.', 'Кто-то пришёл.'), btn: [T('Look', 'Посмотреть'), T('Not home', 'Нас нет')], on: function (i) { up = 1; if (i === 0) peep(); else nobody(); } }); q.to(function () { if (!up) w.close(1); }, 40000); }, 10800);
  /* «нас нет»: ушёл не сразу */
  function nobody() { q.to(function () { q.mark(); snd('knob_rattle', .6, { pan: -.5 }); }, 5200); q.to(function () { q.over(); }, 9000); }
  function peep() {
    L = black(q, 'z-index:9940;cursor:default'); var d = Math.min(innerWidth * .94, innerHeight * .84); C = el('div', 'position:absolute;left:50%;top:50%;width:' + d + 'px;height:' + d + 'px;margin:-' + d / 2 + 'px 0 0 -' + d / 2 + 'px;background:url(' + I('door0') + ') 50% 50%/100% 100%'); L.appendChild(C); if (A.ctx) { wd = snd('wind_under_door', .3, { loop: true }); q.add(function () { wd.stop(); }); }
    var bob = q.iv(function () { C.style.transform = 'translate(' + Math.sin(q.now / 900) * 3 + 'px,' + Math.cos(q.now / 1300) * 3 + 'px)'; }, 50);
    /* пусто. потом глазок закрыли с той стороны */
    q.to(function () { q.go(260, function (k) { C.style.opacity = 1 - k; }); if (wd) wd.stop(); q.to(function () { snd('breath_mask', .34, { dur: 3.4, low: 1900 }); }, 700); }, 5200);
    q.to(function () { C.style.backgroundImage = 'url(' + I('door1') + ')'; q.go(420, function (k) { C.style.opacity = k; }); }, 10200);
    q.to(hit, 13400); q.to(function () { L.onpointerdown = hit; }, 10800);
    function hit() {
      if (end) return; end = 1; bob.stop(); q.mark(); var s = Math.max(innerWidth, innerHeight) * 1.5; C.style.cssText = 'position:absolute;left:50%;top:50%;width:' + s + 'px;height:' + s + 'px;margin:-' + s * .52 + 'px 0 0 -' + s * .55 + 'px;background:url(' + I('door2') + ') 50% 50%/100% 100%'; snd('door_slam_reverb_a', .85, { dur: 2.6 }); snd('jump1', .75); eat(q, 900);
      q.to(function () { L.remove(); }, 620); q.to(function () { q.over(); }, 4200);
    } q.hit = hit;
  } q.peep = function () { up = 1; if (w && w.parentNode) w.remove(); peep(); };
});

/* 13. гость задумался: включилась заставка с фотками сайта. одна не отсюда */
def('saver', 2, 1, 'slow', ['p/1v_dog5', 'p/lake2', 'p/snow3', 'p/1v_ced1', 'p/kitchen', 'kitchen', 'kitchen2'], ['polaroid', 'breath_vent'], function (q, o) {
  var P = PS.shuffle(['p/1v_dog5', 'p/lake2', 'p/snow3', 'p/1v_ced1']).concat(['p/kitchen', '*', 'p/1v_dog5']), B = null, bad = 0, n = 0, tmr, need = o.force ? 1500 : 24000, wait = q.iv(function () { if (performance.now() - lastIn < need || $('.win') || document.hidden) return; wait.stop(); on(); }, 400);
  q.to(function () { if (!B) q.over(); }, 200000);
  function on() { B = black(q, 'cursor:none;z-index:9940'); hush(q, 6, 2); IN.forEach(function (e) { q.on(window, e, input, { passive: true }); }); next(); q.on2 = 1; }
  function next() {
    var p = P[n++]; if (!p) { q.over(); return; } B.innerHTML = ''; var W = innerWidth, H = innerHeight, w = Math.min(W * .8, H * .8 * 4 / 3) * rand(.72, 1), h = w * .76, i = el('img', 'position:absolute;width:' + w + 'px;left:' + rand(10, W - w - 10) + 'px;top:' + rand(10, Math.max(11, H - h - 20)) + 'px'); i.src = p === '*' ? I('kitchen') : PS.root + 'img/' + p + '.jpg'; B.appendChild(i);
    i.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 700, easing: 'steps(18)' });
    if (p === '*') { bad = q.now; q.mark(); i.style.left = (W - w) / 2 + 'px'; i.style.top = (H - h) / 2 + 'px'; snd('polaroid', .22, { pan: .5 }); tmr = q.to(near, 6500); } else tmr = q.to(next, 4300);
  }
  /* мышь тронули, а заставка не ушла сразу */
  function near() { if (bad < 0) return; bad = -1; q.no(tmr); B.innerHTML = ''; B.style.background = '#000 url(' + I('kitchen2') + ') 50% 40%/cover no-repeat'; q.to(function () { q.over(); }, 1500); }
  function input(e) { if (bad < 0 || (e.type === 'pointermove' && !e.movementX && !e.movementY)) return; if (!bad) { q.over(); return; } if (q.now - bad > 500) near(); } q.show = function () { q.no(tmr); n = P.indexOf('*'); next(); }; q.on1 = on; q.near = near;
});

/* 14. счёт до пяти. пятого не слышно. пять договаривает щелчок самого гостя */
def('count', 3, 1, 'loud', ['five'], ['wt_one', 'wt_two', 'wt_three', 'wt_four', 'wt_five', 'jump2', 'sting2', 'whisper'], function (q) {
  var arm = 0, hit = 0; [['wt_one', .2, -.9, 1200, 0], ['wt_two', .28, -.55, 1700, 12500], ['wt_three', .38, .5, 2400, 23000], ['wt_four', .52, .15, 4200, 31500]].forEach(function (v) { q.to(function () { snd(v[0], v[1], { pan: v[2], low: v[3] }); }, 1500 + v[4]); });
  q.to(function () { hush(q, 9, 10); }, 23500); q.to(function () { arm = 1; }, 37000);
  function go(e) {
    if (!arm || hit) return; hit = 1; eat(q, 900); q.mark(); var f = full(q, 'five', 'background-position:50% 24%'); snd('wt_five', .85, { rate: .8 }); snd('jump2', .8, { dur: 1.1 }); snd('sting2', .5, { dur: 1.6 }); f.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }], { duration: 560 });
    q.to(function () { f.remove(); }, 560); q.to(function () { q.over(); }, 3600);
  }
  q.on(window, 'pointerdown', go, true); q.go2 = function () { arm = 1; go(); };
  /* так и не решился щёлкнуть: шёпотом */
  q.to(function () { if (hit) return; hit = 1; q.marked = 1; S.sc.count = 1; PS.save(); snd('wt_five', .3, { pan: .9, low: 2200, rate: .85 }); q.to(function () { q.over(); }, 2500); }, 85000);
});
})();
