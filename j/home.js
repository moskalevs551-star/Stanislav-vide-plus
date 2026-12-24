/* home.js -- everything that moves on the first page.
   danny wrote the list, i wrote the code. he keeps adding to the list. -- static86 */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, $ = PS.$, $$ = PS.$$, T = PS.t, pick = PS.pick, rand = PS.rand;
var ROOT = PS.root, D = ROOT + 'img/home/', L = D + PS.lang + '/', P = ROOT + 'img/s/paint/';
var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* where every show starts on the tape. seconds. i wrote them down with a stopwatch */
var SHOW = [0, 4.25, 7.42, 11, 14.5, 18.5, 23, 26.92, 30.17, 33.67, 37.67, 40.92], CH = [3, 4, 6, 3, 4, 6, 3, 6, 3, 4, 6, 4];
/* old news. date en, date ru, who (1 ryan 0 danny), en, ru, page */
var OLD = [
  ['06/27/99', '27.06.99', 1, 'Mom picked up the phone at 97%. Of course she did.', 'Мама сняла трубку на 97%. Ну конечно.', 'blog/1999'],
  ['10/03/99', '03.10.99', 1, 'Somebody signed the guestbook with nothing in it. Just the date. Thanks, I guess.', 'Кто-то расписался в гостевой и ничего не написал. Только дата стоит. Ну, спасибо.', 'blog/1999'],
  ['01/14/00', '14.01.00', 1, 'Counter says 43. About 40 of those are me. The other three I can account for.', 'Счётчик: 43. Сорок из них я. Остальных троих могу назвать.', 'blog/2000'],
  ['10/16/01', '16.10.01', 0, 'it smells like tuesday in here again lol', 'опять тут пахнет вторником лол', 'blog/2001'],
  ['11/16/01', '16.11.01', 1, "He does not live at Tyler's.", 'Он не живёт у Тайлера.', 'blog/2001'],
  ['12/17/02', '17.12.02', 0, 'we had deer lol. its like a hamburger that ran', 'у нас был олень лол. он как котлета только бегал', 'blog/2002'],
  ['04/06/03', '06.04.03', 1, "Clocks went ahead last night. It goes 1:59, 3:00. There's just no two o'clock.", 'Ночью перевели часы. Там идёт 1:59, а потом 3:00. Двух часов просто нет.', 'blog/2003'],
  ['10/28/03', '28.10.03', 1, "No update today. Going to bed. It's 4.", 'Сегодня без новостей. Иду спать. 4 утра.', 'blog/2003']
];

PS.init.home2 = function (sc) {
  var hm = $('#hm'), hero = $('#hero'), dep = PS.depth(), calm = S.flags.calm; if (!hero) return;
  function size() { hm.style.setProperty('--hz', innerWidth < 780 ? ((innerWidth - 6) / 780).toFixed(4) : 1); } size(); sc.on(window, 'resize', size);
  function sfx(n, o) { try { A.sfx(n, o); } catch (e) {} }

  /* ---- little yellow notes ---- */
  function say(t, x, y, ms) { var o = $('.say', hero); if (o) o.remove(); var b = PS.el('div', '', t); b.className = 'a say'; hero.appendChild(b); var w = b.offsetWidth; b.style.left = Math.max(4, Math.min(776 - w, x - w / 2)) + 'px'; b.style.top = Math.max(2, y) + 'px'; sc.to(function () { b.remove(); }, ms || 1900); }
  function talk(el, x, y, list, snd, f) { if (!el) return; var n = 0; sc.on(el, 'click', function (e) { var t = list[Math.min(n, list.length - 1)]; n++; if (t) say(t, x(), y()); if (snd) sfx(snd[0], { vol: snd[1], dur: snd[2] }); if (f) f(n, e); }); }
  function at(v) { return function () { return v; }; }

  /* ---- tv ---- */
  var ch = $('#h-ch'), sn0 = $('#h-sn'), osd = $('#h-osd'), scr = $('#h-scr'), snow = sn0.src, tvT, odd = 0;
  function noise(ms, f) { sn0.style.visibility = 'visible'; clearTimeout(tvT); tvT = sc.to(function () { sn0.style.visibility = 'hidden'; if (f) f(); }, ms); }
  function play() { ch.muted = true; ch.defaultMuted = true; if (still) return; var p = ch.play(); if (p && p.catch) p.catch(function () {}); }
  function at0() { var t = ch.currentTime || 0, i = SHOW.length - 1; while (i > 0 && SHOW[i] > t + .05) i--; return i; }
  var ns = null;
  function tune(hand) {
    if (ns) { ns.stop(); ns = null; } else if (hand && PS.nosigNow()) { sfx('chan', { vol: .13, dur: .3 }); ch.pause(); ns = PS.nosig(sc, .28); ns.v.id = 'h-ns'; ns.v.style.cssText = 'position:absolute;left:5px;top:6px;width:119px;height:102px;object-fit:fill;background:#0202f4'; scr.insertBefore(ns.v, sn0); osd.textContent = ''; noise(380); return; }
    var five = dep >= 3 && !calm && hand && ++odd === 3; if (hand) sfx(five ? 'static' : 'chan', { vol: .13, dur: .3 });
    if (five) { var im = PS.el('img', 'position:absolute;left:5px;top:6px;width:119px;height:102px'); im.src = ROOT + 'img/s/blink/av_standby.gif'; osd.textContent = 5; ch.pause(); noise(900, function () { scr.insertBefore(im, osd); sc.to(function () { im.remove(); osd.textContent = ''; noise(420); play(); }, 2600); }); return; }
    var n = (at0() + 1) % SHOW.length; try { ch.currentTime = SHOW[n]; } catch (e) {} osd.textContent = CH[n]; noise(380); play(); sc.to(function () { osd.textContent = ''; }, 1500);
  }
  sc.on(ch, 'playing', function () { if (!ch.on1) { ch.on1 = 1; noise(500); } }); sc.on(document, 'visibilitychange', function () { if (!document.hidden) play(); }); play();
  if (still) { sn0.style.visibility = 'hidden'; }
  var tvn = 0; function flip() { tvn++; tune(1); if (tvn === 4) say(T('we only get 3 and 4 and 6', 'у нас ловит только 3, 4 и 6'), 396, 160); if (tvn === 9) say(T('mom said pick ONE', 'мама сказала выбрать ОДИН'), 396, 160); }
  sc.on($('#h-tv'), 'click', flip); sc.on(scr, 'click', flip);

  /* ---- fire ---- */
  talk($('#h-fire'), at(230), at(60), [T('HOT', 'ГОРЯЧО'), T('ryan says 1 fire is enough. ryan is wrong', 'рай говорит хватит одного огня. рай не прав'), T('its a gif. its not hot', 'это гифка. она не горячая')]);
  talk($('#banner'), at(392), at(178), [T('its supposed to do that', 'так и задумано'), T('thats CHROME', 'это ХРОМ'), T('9 letters. i counted', '9 букв. я считал')], ['glitch2', .12, .4], function () { track(); });

  /* ---- the tape has bad tracking ---- */
  var logo = $('#banner');
  function track() {
    if (still) return; var n = 0, c = []; for (var i = 0; i < 3; i++) { var k = PS.el('img'); k.src = logo.src; k.className = 'a'; k.style.cssText = 'left:0;top:96px;width:780px;height:206px;pointer-events:none'; logo.after(k); c.push(k); }
    var y = rand(10, 90); (function f() { if (n++ > 9) { c.forEach(function (k) { k.remove(); }); logo.style.clipPath = ''; return; } y = (y + 13) % 190; logo.style.clipPath = 'polygon(0 0,100% 0,100% ' + y + 'px,0 ' + y + 'px,0 ' + (y + 34) + 'px,100% ' + (y + 34) + 'px,100% 100%,0 100%)'; c.forEach(function (k, i) { var a = y + i * 11; k.style.clipPath = 'inset(' + a + 'px 0 ' + Math.max(0, 206 - a - 12) + 'px 0)'; k.style.left = [18, -26, 9][i] * (n % 2 ? 1 : -.6) + 'px'; }); sc.to(f, 60); })();
  }
  if (!still) (function loop() { sc.to(function () { track(); loop(); }, rand(6000, 15000)); })();

  /* ---- bagel. he runs on the sign ---- */
  var dog = $('#h-dog'), DOG = T(['AROO', 'hey thats my sock', 'BAGEL NO', 'good boy'], ['АУУ', 'эй это мой носок', 'БЕЙГЛ ФУ', 'хороший пёс']), dn = 0, bk = null;
  function side() { return innerWidth < 780 ? 0 : Math.max(0, (innerWidth / PS.z - 780) / 2); }
  function run() { if (still || document.hidden) return; var w = side(), W = innerWidth < 780 ? innerWidth / PS.z : 780; dog.style.display = 'block'; var a = dog.animate([{ left: W + 10 + w + 'px' }, { left: -150 - w + 'px' }], { duration: (W / 780) * 5600 + w * 9, easing: 'steps(' + Math.round(46 + w / 14) + ')' }), b = sc.iv(function () { dog.style.marginTop = dog.style.marginTop === '-7px' ? '0' : '-7px'; }, 130); a.onfinish = function () { clearInterval(b); dog.style.display = 'none'; }; }
  sc.on(dog, 'click', function () { if (bk) bk.stop(); bk = sfx('bark' + (dn % 3 + 1), { vol: .34 }); PS.status(DOG[dn++ % DOG.length]); });
  (function again(ms) { sc.to(function () { run(); again(rand(30000, 55000)); }, ms); })(9000);

  /* ---- sky ---- */
  var ufo = $('#h-ufo');
  if (!still) sc.iv(function () { var t = Date.now() / 900; ufo.style.top = 2 + Math.round(Math.sin(t) * 3) + 'px'; ufo.style.left = 150 + Math.round(Math.sin(t / 2.7) * 10) + 'px'; }, 120);
  sc.on(ufo, 'click', function () { say(T('kevins mom saw one of these', 'мама кевина такое видела'), 220, 116); ufo.animate([{ transform: 'none' }, { transform: 'translate(-60px,20px)' }, { transform: 'translate(700px,-160px)' }], { duration: 900, easing: 'steps(12)' }); });

  /* ---- the sign. marquee looked blurry so i wrote my own -ryan ---- */
  var led = $('#tick'), lx = 0, ldir = 1; if (led && !still) { var one = led.textContent; led.textContent = one + one + one; var lw = led.offsetWidth / 3; sc.iv(function () { lx -= 2 * ldir; if (lx <= -lw) lx += lw; if (lx > 0) lx -= lw; led.style.left = lx + 'px'; }, 45); }

  /* ---- be kind ---- */
  function rewind() {
    sfx('rew', { vol: .3, dur: 2.2 }); PS.status(T('rewinding...', 'перемотка...')); var r = hm.animate([{ transform: 'none' }, { transform: 'translate(3px,2px)' }, { transform: 'translate(-3px,-1px)' }, { transform: 'none' }], { duration: 160, iterations: 9 }), y = scrollY, n = 0;
    ldir = -5; var bars = PS.el('div', 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:7000;pointer-events:none;background:url(' + snow + ') 0 0/' + 260 * PS.z + 'px;opacity:.28;clip-path:polygon(0 12%,100% 12%,100% 17%,0 17%,0 44%,100% 44%,100% 53%,0 53%,0 80%,100% 80%,100% 84%,0 84%)'); if (!still) { document.body.appendChild(bars); sc.node(bars); }
    (function up() { n++; scrollTo(0, y * Math.max(0, 1 - n / 16)); bars.style.top = (n * 37 % 60 - 30) + '%'; if (n < 17) sc.to(up, 75); else { bars.remove(); scrollTo(0, 0); track(); PS.status(T('be kind', 'спасибо, что перемотали')); ldir = 1; } })();
  }
  $('#hm-rew').onclick = rewind; [$('#h-rl'), $('#h-rr')].forEach(function (x) { sc.on(x, 'click', rewind); });
  talk($('#h-base'), at(340), at(430), [T('do NOT tape over', 'НЕ СТИРАТЬ'), T('it was star trek before', 'раньше тут был звёздный путь'), T('there is something under it at the end', 'в конце под записью ещё что-то есть')]);

  /* on a big monitor you cant see the buttons right away */
  sc.to(function () { var vis = innerHeight / PS.z - 30; if (scrollY > 40 || vis > 560 || innerWidth < 780) return; var b = PS.el('div', '', T('24 buttons down there!!', 'внизу ещё 24 кнопки!!')); b.className = 'a say'; b.style.cursor = 'pointer'; hero.appendChild(b); b.style.left = 390 - b.offsetWidth / 2 + 'px'; b.style.top = Math.min(480, vis - 30) + 'px'; b.onclick = function () { b.remove(); scrollTo(0, 500 * PS.z); }; sc.on(window, 'scroll', function () { b.remove(); }); }, 3500);

  /* ---- 24 buttons ---- */
  var bs = $$('.mb a'), room = $('#b-room'), pushed = {};
  bs.forEach(function (a) {
    var im = $('img', a), lit = a === room && (dep >= 4 || S.flags.d3_plan) && !calm, s0 = lit ? L + 'b_room2.gif' : im.src, s1 = lit ? s0 : s0.replace(/\.gif$/, '_o.gif'), p = new Image(); sc.to(function () { p.src = s1; }, 1400);
    sc.on(a, 'mouseenter', function () { im.src = s1; PS.status(a.dataset.s); });
    sc.on(a, 'mouseleave', function () { im.src = s0; PS.status(T('Done', 'Готово')); });
  });
  var yts = $('.yts'); if (yts) { var yi = $('img', yts), y0 = yi.src, y1 = y0.replace(/\.jpg$/, '_o.jpg'), yp = new Image(); sc.to(function () { yp.src = y1; }, 1600); sc.on(yts, 'mouseenter', function () { yi.src = y1; }); sc.on(yts, 'mouseleave', function () { yi.src = y0; }); }
  if (room) { var open = (dep >= 4 || S.flags.d3_plan) && !calm; if (open) { $('img', room).src = L + 'b_room2.gif'; room.href = PS.lr + 'room.html'; room.dataset.s = T('its done', 'готово'); }
    var rn = 0; sc.on(room, 'click', function (e) { if (open) return; e.preventDefault(); e.stopPropagation(); if (rn > 3 && PS.fall && !calm) { if (rn++ === 4) { sfx('knock2', { vol: .3, dur: 1.4 }); PS.fall('maze.html'); } return; } sfx(rn < 4 ? 'handle' : 'knock2', { vol: .25, dur: 1.4 }); PS.status([T('ryan says its not done yet', 'рай говорит, ещё не готово'), T('locked', 'закрыто'), T('still locked', 'всё ещё закрыто'), T('u can stop now', 'можно не дёргать')][Math.min(rn++, 3)]); }); }
  sc.on($('.mb a'), 'click', function (e) { e.preventDefault(); e.stopPropagation(); scrollTo(0, 0); track(); PS.status(T('ur already here', 'ты уже тут')); });

  sc.on($('.flm'), 'mouseenter', function () { PS.status($('.flm').dataset.s); });

  /* ---- dannys watch: 7 minutes behind and he will not fix it ---- */
  var dw = $('#hm-dw'); function tick() { var d = new Date(PS.ohio().getTime() - 7 * 6e4); dw.textContent = (d.getHours() % 12 || 12) + ':' + PS.pad(d.getMinutes()); } if (dw) { tick(); sc.iv(tick, 5000); }

  /* ---- what the walkman says ---- */


  /* ---- 12:00 ---- */
  var tw = $('#hm-12'); if (tw && !still) sc.iv(function () { tw.style.visibility = tw.style.visibility === 'hidden' ? 'visible' : 'hidden'; }, 640);
  sc.on($('.vcr'), 'click', function () { sfx('tape_in', { vol: .28 }); if (tw) { tw.textContent = 'PLAY'; sc.to(function () { tw.textContent = dep >= 3 && !calm ? '11:13' : '12:00'; }, 2600); } tune(); });
  var wk = $('#hm-wk'); sc.on(wk, 'click', function () { sfx('tapestop', { vol: .3 }); if (A.bend) A.bend(.6, 1.5); });

  /* ---- old news, picked at random. (its not that random -danny) ---- */
  var on = $('#hm-old'); if (on && (S.visits || 1) > 10) { var o = OLD[Math.floor(Math.random() * OLD.length)]; on.innerHTML = '<b>' + T(o[0], o[1]) + '</b> &nbsp;<span' + (o[2] ? ' class="ry"' : '') + '>' + T(o[3], o[4]) + '</span> &nbsp;<a href="' + PS.lr + o[5] + '.html">' + T('more', 'дальше') + '</a>'; } else if (on) $('span', on).className = 'ry';

  /* ---- sticker of the day ---- */
  var sb = $('#hm-st'); if (sb) PS.stick(sb, 150, 130);

  /* ---- snow and tail ---- */
  var fl = [], sn = $('#fx-snow'), tl = $('#fx-tail'), tail = [], WORD = T('BAGEL!!', 'БЕЙГЛ!!').split(''), COL = ['#f44', '#f92', '#fe3', '#5f5', '#4cf', '#96f', '#f6c'], mx = -99, my = 0, Z = PS.z;
  function snowing(v) { S.flags.hsnow = v; PS.save(); fl.forEach(function (f) { f.remove(); }); fl = []; sn.textContent = T('snow: ', 'снег: ') + (v ? T('ON', 'ВКЛ') : T('OFF', 'ВЫКЛ')); if (v) for (var i = 0; i < 26; i++) { var f = PS.el('img'); f.src = ROOT + 'img/g/flake.gif'; f.className = 'hm-sn'; f.width = f.height = pick([12, 18, 25]) * Z; f.sx = rand(0, innerWidth); f.sy = rand(-innerHeight, innerHeight); f.sv = rand(1.4, 4) * Z; document.body.appendChild(f); sc.node(f); fl.push(f); } }
  if (sn) { sn.onclick = function () { sfx('click', { vol: .2 }); snowing(!S.flags.hsnow); }; snowing(!!S.flags.hsnow); sc.iv(function () { fl.forEach(function (f) { f.sy += f.sv; if (f.sy > innerHeight) { f.sy = -30; f.sx = rand(0, innerWidth); } f.style.transform = 'translate(' + Math.round(f.sx + Math.sin(f.sy / 40) * 14) + 'px,' + Math.round(f.sy + 30) + 'px)'; }); }, 60); }
  function tailing(v) { S.flags.hnotail = !v; PS.save(); tail.forEach(function (f) { f.remove(); }); tail = []; tl.textContent = T('tail: ', 'хвост: ') + (v ? T('ON', 'ВКЛ') : T('OFF', 'ВЫКЛ')); if (v) WORD.forEach(function (c, i) { var b = PS.el('b', 'color:' + COL[i % 7] + ';font-size:' + 15 * Z + 'px', c); b.className = 'hm-tl'; b.sx = b.sy = -99; document.body.appendChild(b); sc.node(b); tail.push(b); }); }
  if (tl) { tl.onclick = function () { sfx('click', { vol: .2 }); tailing(S.flags.hnotail); }; if (matchMedia('(hover:hover)').matches && innerWidth > 779 && !still) { tailing(!S.flags.hnotail); sc.on(document, 'mousemove', function (e) { mx = e.clientX; my = e.clientY; }); sc.iv(function () { if (mx < 0) return; var x = mx + 16 * Z, y = my + 14 * Z; tail.forEach(function (b, i) { var tx = x + i * 11 * Z; b.sx += (tx - b.sx) * (.5 - i * .045); b.sy += (y - b.sy) * (.5 - i * .045); b.style.left = Math.round(b.sx) + 'px'; b.style.top = Math.round(b.sy) + 'px'; }); }, 33); } else tl.style.display = 'none'; }

  /* ---- the button. i told him not to ---- */
  var no = $('#fx-no'), nt = $('#fx-say'), k = 0, NO = T(['hey', 'it says DO NOT', 'RYAN THEYRE PUSHING IT', 'last warning', 'ok u asked for it', 'happy now??', 'it was fine before u came', 'i am telling mom'], ['эй', 'написано же НЕ НАЖИМАТЬ', 'РАЙ ОНИ НАЖИМАЮТ', 'последний раз говорю', 'ну всё', 'доволен??', 'до тебя всё работало', 'я маме скажу']);
  if (no) no.onclick = function () { no.src = D + 'no1.gif'; sc.to(function () { no.src = D + 'no.gif'; }, 220); nt.textContent = NO[Math.min(k++, NO.length - 1)]; sfx(k === 5 ? 'alarm' : 'beep', { vol: .16, dur: k === 5 ? 1.6 : .3 }); if (k === 5 && !still) { var all = $$('.mb img,.dk,.lab,.sg,.gb,.sp,.lgl,.vote,.note,.aw,.blk,.wk,.film'); all.forEach(function (e) { e.animate([{ transform: 'none' }, { transform: 'translate(' + rand(-40, 40) + 'px,' + rand(90, 340) + 'px) rotate(' + rand(-50, 50) + 'deg)' }], { duration: 900, easing: 'steps(14)', fill: 'forwards' }).onfinish = function () { var a = this; sc.to(function () { a.reverse(); }, 1700); }; }); } if (k === 9) k = 0; };

  /* ---- things that are only sometimes ---- */
  if (calm) return;
  if (dep >= 1) sc.to(function () { var o = $('#onl'); if (o) o.textContent = T('now on site: 2', 'сейчас на сайте: 2'); }, 21000);
  if (dep >= 2) { ['#n13', '#f5'].forEach(function (q) { var e = $(q); if (e) e.style.display = ''; }); var g = $('#bl17'); if (g) g.style.visibility = 'hidden'; var md = $('#hm-mood'); if (md) md.textContent = T('fine', 'нормально'); }
  if (dep >= 2) { var sk = $('#hm-sk'), ls = $('#hm-lost'); if (dep >= 3) { sk.style.visibility = 'hidden'; ls.innerHTML = T('<b>1</b><br>last seen: home<br>smells like: home<br>REWARD:', '<b>1</b><br>видели: дома<br>пахнет: домом<br>НАГРАДА:'); } }
  if (dep >= 3) { if (tw) tw.textContent = '11:13'; var lb = PS.el('img'); lb.src = L + 'lab3.gif'; lb.className = 'a'; lb.id = 'h-lab'; $('#h-rr').after(lb); if (md) md.textContent = ''; var w = $('#hm-mom'); if (w) w.textContent = '212'; if (dw) dw.textContent = '7:47'; }
  if (dep >= 4) { var q = $('#youare'); if (q) q.textContent = T('you were visitor number', 'вы были посетителем номер'); var mo = $('#momok'); if (mo) mo.textContent = T('It was ok.', 'Можно было.'); }
};
})();
