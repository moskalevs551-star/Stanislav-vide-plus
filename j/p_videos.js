/* p_videos.js -- static86, november 2003
   our movies on our tv. the vcr really eats them. it ate guitar lesson 1 for real */
(function () {
'use strict';
var T = PS.t;
/* v: what is on the tape, s: sounds [name, volume, more], c: subtitles [second, text], max: seconds before the vcr eats it */
var V = {
  bagel: { v: ['bagel'], s: [['hum', .16, { loop: true, rate: 2.1 }], ['dogs', .4, { delay: 1 }], ['dogs', .4, { delay: 7, rate: 1.06 }]] },
  sleep: { v: ['sleep'], t: 15126, s: [['clock', .12, { loop: true }]] },
  halo: { v: [], blue: T('HALO\nLEGENDARY\nFINALE!!!\n(song goes here)', 'HALO\nЛЕГЕНДА\nФИНАЛ!!!\n(тут будет песня)') },
  hockey: { v: ['hockey'], s: [['glass', .4, { delay: 3.3 }]], c: [[1, T('(kevin: GO)', '(кевин: ДАВАЙ)')], [3.4, T('(window)', '(окно)')], [5, T('(DAD: KEVIN.)', '(ПАПА: КЕВИН.)')]] },
  cart: { v: ['bars'], s: [['beep', .05, { loop: true }]] },
  volcano: { v: ['volcano'], s: [['crowd', .16, { loop: true }]] },
  cedar: { v: ['cedar'], s: [['train', .2, {}], ['cheer', .16, { delay: 2 }]] },
  snow: { v: ['snow'], s: [['wind', .22, { loop: true }]] },
  lake: { v: ['lake'], t: 4702, s: [['crick', .2, { loop: true }]], c: [[4, T('(dad: hon?)', '(папа: слушай)')], [9, T('(dad: wheres the camera)', '(папа: а где камера)')], [14, T('(mom: what camera)', '(мама: какая камера)')]] },
  july: { v: ['july'], s: [['boom', .25, { delay: .6 }], ['boom', .2, { delay: 3.1, rate: 1.2 }], ['cheer', .16, { delay: 3.6 }]], c: [[3, T('(tyler: WATCH THIS)', '(тайлер: СМОТРИТЕ)')]] },
  guitar: { v: ['guitar'], max: 6 },
  hallo: { v: ['hallo'], s: [['crick', .16, { loop: true }]] },
  dark: { v: ['dark'], s: [['crick', .16, { loop: true }]] },
  porch: { v: ['porch'], t: 1310, s: [['scrape', .16, { rate: 1.7, delay: 1.2 }], ['scrape', .16, { rate: 1.8, delay: 3 }], ['scrape', .16, { rate: 1.6, delay: 9 }]], c: [[1, T('(saw)', '(пила)')], [5, T('(mom laughing)', '(мама смеётся)')], [8.5, T('(saw)', '(пила)')], [12, T('(dad: its not funny)', '(папа: не смешно)')], [15, T('(mom laughing)', '(мама смеётся)')], [18, T('(dad laughing)', '(папа смеётся)')]] },
  hawks: { v: ['hawks', 'sp_santa', 'sp_chef', 'sp_portal'], first: 4.4, s: [['crowd', .2, { dur: 4 }]] },
  sp1: { v: ['sp_alien', 'sp_ring', 'sp_belt', 'sp_car', 'sp_beast'] },
  sp2: { v: ['sp_rooms', 'sp_wheel', 'sp_corn', 'sp_signs', 'sp_kennys'] },
  blank: { v: ['blank1'], s: [['hum', .1, { loop: true, low: 400 }]] },
  old: { v: ['old'], s: [['hum', .12, { loop: true, low: 300 }]] }
};
/* what the antenna gets. 4 is always south park. we dont have cable */
var SP = ['sp_rooms', 'sp_alien', 'sp_santa', 'sp_car', 'sp_corn', 'sp_ring', 'sp_wheel', 'sp_chef', 'sp_signs', 'sp_belt', 'sp_portal', 'sp_beast', 'sp_kennys'];
var CH = { 2: ['hawks'], 4: SP, 6: ['snow'], 7: ['sp_santa', 'sp_chef', 'sp_portal'], 8: ['cedar'], 9: ['bars'], 10: ['dark'], 11: ['sp_alien', 'sp_ring', 'sp_belt'], 12: ['lake'], 13: ['sp_wheel', 'sp_rooms'] };

PS.init.videos_x = function (sc) {
  var $ = PS.$, $$ = PS.$$, A = PS.au, IMG = PS.root + 'img/videos/', LNG = IMG + (PS.ru ? 'ru/' : 'en/'), D = PS.depth(), S = PS.S, scr = $('#vdscr'); if (!scr) return;
  var v = $('#vdv'), snow = $('#vdsnow'), blue = $('#vdblue'), o1 = $('#vdo1'), o2 = $('#vdo2'), o3 = $('#vdo3'), cap = $('#vdcap'), clk = $('#vdclk'), mode = $('#vdmode'), tick = $('#vdtick'), tv = $('#vdtv'), lg = $('#vdlogo');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = function () { return innerWidth < 780; }, card = $('.vdp.card');
  var st = { ch: 4, on: true, m: 'play', tape: null, q: null, i: 0, sec: 0, n: 0 }, snd = [], tm = [];
  if (phone()) { var r2 = $('.vdw .r2'), nr = PS.el('tr', '', '<td class="vdph"></td>'); nr.className = 'r2p'; r2.parentNode.insertBefore(nr, r2); nr.firstChild.appendChild(tv); nr.firstChild.appendChild(card); $('.vdtc').style.display = 'none'; }
  function fit() { var w = document.documentElement.clientWidth; tv.style.zoom = phone() ? Math.min(1, w / 436) : 1; lg.style.zoom = phone() ? w / 780 : 1; }
  fit(); sc.on(window, 'resize', fit);
  v.muted = true; sc.add(function () { hush(); v.pause(); });

  /* ---- screen ---- */
  function show(e, x) { e.style.visibility = x ? 'visible' : 'hidden'; }
  function later(f, ms) { var id = sc.to(f, ms); tm.push(id); return id; }
  function hush() { snd.forEach(function (h) { h.stop(); }); snd = []; tm.forEach(clearTimeout); tm = []; cap.textContent = ''; }
  function clock(t) { return Math.floor(t / 3600) + ':' + PS.pad(Math.floor(t / 60) % 60) + ':' + PS.pad(Math.floor(t) % 60); }
  function osd() {
    if (!st.on) { o1.textContent = o2.textContent = o3.textContent = mode.textContent = ''; return; }
    var c3 = st.ch === 3, L = { play: 'PLAY', stop: 'STOP', rew: 'REW <<', ff: 'FF >>', rec: T('NO TAB', 'НЕЛЬЗЯ') };
    o1.textContent = c3 && (st.tape || st.m === 'rec') ? L[st.m] : ''; o1.style.color = st.m === 'rec' ? '#f44' : '#fff'; mode.textContent = c3 ? (st.m === 'play' ? 'VCR' : st.m.toUpperCase()) : 'TV';
    if (c3 && st.tape === 'blank') { var d = PS.ohio(), h = d.getHours(); o1.textContent = ''; o3.textContent = (h < 12 ? 'AM ' : 'PM ') + (h % 12 || 12) + ':' + PS.pad(d.getMinutes()) + ':' + PS.pad(d.getSeconds()); }   /* it is not a recording */
    else o3.textContent = c3 && st.tape && st.tape !== 'old' ? 'SP ' + clock(st.sec) : '';
  }
  function name() { o2.textContent = st.on ? 'CH ' + PS.pad(st.ch) : ''; if (st.nt) clearTimeout(st.nt); st.nt = sc.to(function () { o2.textContent = ''; }, 3000); }
  function fuzz(ms) { show(snow, 1); if (st.fz) clearTimeout(st.fz); st.fz = sc.to(function () { st.fz = 0; if (v.readyState >= 2 || !st.cur) show(snow, st.on && !st.cur && !st.blue); else st.wait = 1; }, ms); }
  sc.on(v, 'loadeddata', function () { if (st.wait) { st.wait = 0; show(snow, 0); } });
  function clip(n) { st.cur = n; show(v, !!n); if (!n) { v.pause(); return; } v.src = IMG + n + '.mp4'; play(1); }
  function play(r) { v.playbackRate = r; var p = v.play(); if (p) p.catch(function () {}); }
  function blueOn(x, t) { st.blue = x; blue.className = ''; show(blue, x); blue.textContent = t || ''; }
  function run(list, i) { st.q = list; st.i = i % list.length; st.n = 0; blueOn(0); clip(list[st.i]); fuzz(PS.ri(120, 300)); }
  function light() { $$('.vdc').forEach(function (c) { c.style.display = 'none'; }); $('#vc_0').style.display = 'none'; var c = $('#vc_' + (st.tape || '0')); if (c) c.style.display = 'block'; $$('.lgl a').forEach(function (a) { a.className = a.getAttribute('data-k') === st.tape ? 'on' : ''; }); tick.textContent = st.tape ? alt(st.tape) : T('NO TAPE. TAKE ONE', 'ПУСТО. БЕРИ КАССЕТУ'); }
  function alt(k) { var a = $('.vds a[data-k="' + k + '"] img'); return a && k !== 'old' ? a.alt : 'ROSH TAPES'; }
  function tune(c, hand) {
    if (!st.on) return power(true); hush(); st.ch = c; st.m = 'play'; A.sfx('chan', { vol: .32 });
    if (hand && c !== 3 && PS.nosigNow()) { blueOn(0); clip(null); fuzz(260); var ns = PS.nosig(sc, .34); ns.v.id = 'h-ns'; ns.v.style.cssText = 'position:absolute;left:0;top:0;width:276px;height:218px;object-fit:fill;background:#0202f4'; v.parentNode.insertBefore(ns.v, v.nextSibling); snd.push(ns); later(function () { show(snow, 0); }, 280); osd(); o2.textContent = ''; return; }
    if (c === 3) return deck(); var l = CH[c]; if (l) run(l, c === 4 ? PS.ri(0, 20) : 0); else { blueOn(0); clip(null); fuzz(200); }
    osd(); name(); PS.status(c === 5 ? T('channel 5 is not on any more', 'пятого канала больше нет') : T('channel ', 'канал ') + c);
    if (c === 5 && D >= 3) later(function () { show(snow, 0); blueOn(1, T('We are still on.\nPlease stay\nin your seats.', 'Мы ещё в эфире.\nОставайтесь\nна местах.')); }, 2600);
  }
  /* channel 3 is the vcr */
  function deck() {
    st.ch = 3; osd(); name(); if (!st.tape) { clip(null); show(snow, 0); blueOn(1, T('NO TAPE', 'НЕТ КАССЕТЫ')); return; }
    var t = V[st.tape]; if (st.m === 'stop') { clip(null); show(snow, 0); blueOn(1); return; }
    if (t.v.length) run(t.v, 0); else { clip(null); show(snow, 0); blueOn(1, t.blue); }
    (t.s || []).forEach(function (s) { var o = { vol: s[1] }; for (var k in s[2]) o[k] = s[2][k]; snd.push(A.sfx(s[0], o)); });
    (t.c || []).forEach(function (c) { later(function () { cap.textContent = c[1]; later(function () { cap.textContent = ''; }, 2400); }, c[0] * 1000 + 600); });
    if (t.max) later(jam, t.max * 1000);
    if (st.tape === 'blank') { var n = Math.min(3, (S.flags.vdblank || 0) + 1); PS.flag('vdblank', n); t.v = ['blank' + n]; run(t.v, 0); if (n === 3 && D >= 2) later(function () { clip(null); show(snow, 0); blueOn(0); A.sfx('tape_btn', { vol: .3 }); later(function () { eject(); }, 1800); }, 21e3); }
  }
  function jam() { A.sfx('glitch1', { vol: .25, dur: 1.4 }); v.playbackRate = .3; cap.textContent = T('(crunch)', '(хрусь)'); fuzz(1500); later(function () { cap.textContent = ''; eject(); PS.status(T('it ate it. again', 'зажевал. опять')); }, 1600); }
  function power(x) {
    if (st.on === x) return; st.on = x; A.sfx(x ? 'crton' : 'crtoff', { vol: .35 }); osd(); o2.textContent = '';
    if (x) { blueOn(0); if (st.ch === 3) deck(); else { run(CH[st.ch] || SP, 0); osd(); name(); } return; }
    hush(); clip(null); show(snow, 0); blueOn(1); blue.className = 'line'; sc.to(function () { if (!st.on) blue.className = 'dot'; }, 110); sc.to(function () { if (!st.on) blueOn(0); }, 420);
    if (D >= 2) sc.to(function () { if (!st.on) power(true); }, 14e3);
  }

  /* ---- tapes ---- */
  function spine(k) { return $('.vds a[data-k="' + k + '"]'); }
  function eject(quiet) {
    if (!st.tape) return; hush(); var a = spine(st.tape); if (a) a.className = ''; st.tape = null; st.m = 'play'; light(); if (!quiet) A.sfx('tape_btn', { vol: .3 });
    if (st.ch === 3 && st.on) { clip(null); show(snow, 0); blueOn(1, T('NO TAPE', 'НЕТ КАССЕТЫ')); osd(); if (!quiet) later(function () { if (st.on && !st.tape && st.ch === 3 && !st.busy) tune(4); }, 5e3); }
  }
  function load(k) { st.busy = 0; st.tape = k; st.on = true; st.m = 'play'; st.sec = V[k].t || 0; hush(); A.sfx('tape_in', { vol: .3 }); light(); PS.status(alt(k)); later(function () { hush(); deck(); }, 700); st.ch = 3; clip(null); show(snow, 0); blueOn(1); osd(); if (A.cur && k !== 'halo') A.duck(.25, 9000); }
  function take(k) {
    var a = spine(k); if (!a) a = spine(k = 'old'); if (!a || st.busy) return; if (st.tape === k) { A.sfx('click', { vol: .3 }); st.m = 'play'; hush(); deck(); return; }
    eject(1); st.busy = 1; feed(a, $('img', a), function () { load(k); });
  }
  $$('.vds a[data-k],.lgl a[data-k]').forEach(function (a) {
    var im = $('img', a), k = a.getAttribute('data-k'); if (im) sc.on(a, 'mouseenter', function () { PS.status(im.alt); });
    sc.on(a, 'click', function (e) { e.preventDefault(); if (!im || phone()) window.scrollTo(0, phone() ? tv.getBoundingClientRect().top + scrollY - 4 : 0); take(im && a.getAttribute('data-k') === 'old' ? 'old' : k); });
  });
  /* pull it out, carry it over, let the machine eat it */
  function feed(a, im, go) {
    var slot = $('#vdslot'); if (still || phone()) { a.className = 'gone'; sc.to(go, 200); return; }
    var pg = $('.vdwall'), z = PS.z, R = pg.getBoundingClientRect(), r = im.getBoundingClientRect(), s = tv.getBoundingClientRect(), x0 = (r.left - R.left) / z, y0 = (r.top - R.top) / z, x1 = (s.left - R.left) / z + 100, y1 = (s.top - R.top) / z + 335, c = im.cloneNode(), n = 0, N = 8;
    c.style.cssText = 'position:absolute;z-index:20;left:' + x0 + 'px;top:' + y0 + 'px;outline:1px solid #000'; pg.appendChild(c); sc.add(function () { c.remove(); }); a.className = 'gone'; show(slot, 1); A.sfx('clamp', { vol: .15 });
    var id = sc.iv(function () {
      n++; if (n <= N) { var k = n / N; c.style.left = Math.round(x0 + (x1 - x0) * k) + 'px'; c.style.top = Math.round(y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 26) + 'px'; c.style.width = Math.round(166 + 60 * k) + 'px'; return; }
      var g = n - N; if (g < 5) { c.style.width = 226 - g * 9 + 'px'; c.style.left = x1 + g * 4.5 + 'px'; c.style.height = 29 - g * 2 + 'px'; c.style.top = y1 + g + 'px'; c.style.filter = 'brightness(' + (1 - g * .22) + ')'; return; }
      clearInterval(id); c.remove(); show(slot, 0); go();
    }, 34);
  }

  /* ---- buttons ---- */
  var hits = 0;
  function spin(m) { if (!st.on) return; if (!st.tape) { A.sfx('click', { vol: .3 }); if (st.ch !== 3) tune(3); return; } if (st.ch !== 3 || st.m === 'stop') { st.m = 'play'; hush(); deck(); } st.m = m; st.till = Date.now() + 2600; A.sfx('tape_btn', { vol: .24 }); if (st.cur) v.playbackRate = 4; osd(); }
  var KEY = {
    up: function () { tune(st.ch >= 13 ? 2 : st.ch + 1, 1); }, down: function () { tune(st.ch <= 2 ? 13 : st.ch - 1, 1); }, tv: function () { power(!st.on); },
    play: function () { if (!st.on) return power(true); st.m = 'play'; hush(); A.sfx('click', { vol: .3 }); deck(); },
    stop: function () { if (!st.on) return; if (!st.tape) { A.sfx('click', { vol: .3 }); tune(3); return; } if (st.m === 'stop') { eject(); return; } hush(); st.m = 'stop'; A.sfx('tape_btn', { vol: .3 }); deck(); PS.status(T('press it again and the tape comes out', 'нажми ещё раз, кассета выйдет')); },
    rew: function () { spin('rew'); }, ff: function () { spin('ff'); },
    rec: function () { if (!st.on) return; if (st.ch !== 3) tune(3); st.m = 'rec'; A.sfx('click', { vol: .4 }); osd(); PS.status(T('ryan broke the tab off. nobody tapes over the dog', 'рай отломал язычок. собаку никто не затрёт')); sc.to(function () { if (st.m === 'rec') { st.m = 'play'; osd(); } }, 2600); },
    slot: function () { A.sfx('clamp', { vol: .15 }); if (st.tape) eject(); else PS.status(T('its empty. take one off the shelf', 'пусто. возьми с полки')); },
    hit: function () { hits++; A.sfx('knock', { vol: .3 }); scr.style.left = '45px'; sc.to(function () { scr.style.left = '42px'; }, 50); sc.to(function () { scr.style.left = '43px'; }, 100); if (st.on && st.q && st.cur) run(st.q, st.i + 1); PS.status([T('only dad gets to do that', 'так можно только папе'), T('ok thats enough', 'ну хватит'), T('rule 7!!', 'правило 7!!')][Math.min(2, hits - 1)]); }
  };
  $$('#vdtv area').forEach(function (a) { sc.on(a, 'click', function (e) { e.preventDefault(); (KEY[a.getAttribute('data-b')] || function () {})(); }); });
  sc.on(scr, 'click', function () { if (!st.on) power(true); else if (st.q && st.cur && st.q.length > 1) { A.sfx('chan', { vol: .25 }); run(st.q, st.i + 1); } else KEY.up(); });
  sc.iv(function () {
    if (document.hidden || !st.on) return;
    if (st.ch === 3 && st.tape) {
      if (st.m === 'rew' || st.m === 'ff') { if (Date.now() > st.till) { st.m = 'play'; if (st.cur) v.playbackRate = 1; } else st.sec = Math.max(0, st.sec + (st.m === 'ff' ? 61 : -61)); }
      else if (st.m === 'play') st.sec += .25;
      osd();
    }
    if (st.cur && st.q && st.q.length > 1 && st.m === 'play') { st.n += .25; if (st.n >= (st.tape === 'hawks' && st.ch === 3 && st.i === 0 ? 4.4 : 6)) { var j = st.i + 1; if (st.tape === 'hawks' && st.ch === 3 && j >= st.q.length) j = 1; run(st.q, j); } }
  }, 250);

  /* ---- files. half of these work ---- */
  var M = {
    hockey: ['err', T('driveway_hockey.avi<br><br>The file is 0:41 long. 0:39 of it is the garage door.<br>Codec: none that you have.', 'driveway_hockey.avi<br><br>Длина 0:41. Из них 0:39 гаражная дверь.<br>Нужный кодек: которого у вас нет.')],
    halo: ['warn', T('halo_legendary_FINAL.avi<br><br>214 MB. At your speed: 13 hours 9 min.<br>Mom will need the phone in: 6 min.', 'halo_legendary_FINAL.avi<br><br>214 МБ. На вашей скорости: 13 часов 9 мин.<br>Маме понадобится телефон через: 6 мин.')],
    volcano: ['err', T('volcano.mov<br><br>QuickTime 5 is required to view this file.<br>QuickTime 6 is also required.', 'volcano.mov<br><br>Для просмотра нужен QuickTime 5.<br>И ещё QuickTime 6.')],
    cart: ['info', T('Removed by request of Mrs. Gerlach.', 'Удалено по просьбе миссис Герлах.')]
  };
  $$('[data-v]').forEach(function (a) { sc.on(a, 'click', function (e) { e.preventDefault(); var k = a.getAttribute('data-v'); if (k === 'bagel') { player(); return; } var m = M[k]; PS.win({ sc: sc, title: 'RealPlayer', icon: m[0], w: 330, body: m[1] }); }); });
  function player() {
    var h = [], dead = 0, s = 0, w = PS.win({ sc: sc, title: 'RealPlayer: bagel_vs_sweeper.rm', w: 300, btn: [T('Stop', 'Стоп')], snd: 0, body: '<div style="background:#000;color:#6f6;border:2px inset #ddd;height:96px;padding:6px" class="m" id="vdrp"></div><div class="xs" style="padding-top:5px">20 Kbps &nbsp; mono &nbsp; <span id="vdrt">0:00</span> / 0:34</div>', on: function () { dead = 1; h.forEach(function (x) { x.stop(); }); } });
    var o = $('#vdrp', w), t = $('#vdrt', w); A.music(null, { fade: 1 }); hush();
    [T('Contacting server...', 'Связь с сервером...'), T('Buffering 12%', 'Буферизация 12%'), T('Buffering 61%', 'Буферизация 61%'), T('Buffering 97%', 'Буферизация 97%'), T('Buffering 4%', 'Буферизация 4%')].forEach(function (x, i) { sc.to(function () { if (!dead) o.textContent = x; }, i * 1100); });
    sc.to(function () {
      if (dead) return; o.innerHTML = T('Video codec not found.<br>Playing sound only.<br><br>(ryan: honestly thats the good part)', 'Видеокодек не найден.<br>Играет только звук.<br><br>(рай: честно, это лучшая часть)');
      h.push(A.sfx('static', { vol: .2, loop: true, low: 900, rate: .8 })); h.push(A.sfx('hum', { vol: .25, loop: true, rate: 2.1 })); h.push(A.sfx('dogs', { vol: .5, delay: 2 })); h.push(A.sfx('dogs', { vol: .5, delay: 17, rate: 1.06 })); h.push(A.sfx('slam2', { vol: .35, delay: 27 }));
      var iv = sc.iv(function () { if (dead) { clearInterval(iv); return; } s++; t.textContent = '0:' + PS.pad(s); if (s === 28) { h[0].stop(); h[1].stop(); o.innerHTML = T('(he unplugged it)', '(он выдернул его из розетки)'); } if (s >= 34) { clearInterval(iv); w.close(0); } }, 1000);
    }, 5600);
    sc.add(function () { h.forEach(function (x) { x.stop(); }); });
  }

  /* ---- 12:00. nobody ever set it ---- */
  var tk = 0;
  sc.iv(function () { tk++; if (D < 2) { show(clk, tk % 2); return; } var d = PS.ohio(); show(clk, 1); clk.textContent = D >= 4 ? '2:47' : (d.getHours() % 12 || 12) + ':' + PS.pad(d.getMinutes()); }, 640);

  /* ---- the tape that looks ---- */
  var E = [[$('#vde1'), 304], [$('#vde2'), 390]], lid = $('#vdlid'), lag = D >= 3 ? 900 : 0;
  function look(x, y) { var r = lg.getBoundingClientRect(), k = r.width / 780; E.forEach(function (e) { var dx = x - r.left - (e[1] + 6) * k, dy = y - r.top - 63 * k, q = Math.sqrt(dx * dx + dy * dy) || 1, m = Math.min(5, q / 14 / k); e[0].style.left = Math.round(e[1] + dx / q * m) + 'px'; e[0].style.top = Math.round(57 + dy / q * m) + 'px'; }); }
  function lids(x) { show(lid, x); show(E[0][0], !x); show(E[1][0], !x); }
  if (D >= 5) lids(1); else {
    sc.on(document, 'mousemove', function (e) { var x = e.clientX, y = e.clientY; if (lag) sc.to(function () { look(x, y); }, lag); else look(x, y); });
    sc.on(document, 'pointerdown', function (e) { look(e.clientX, e.clientY); });
    var tr = tv.getBoundingClientRect(); look(tr.left + tr.width / 2, tr.top + tr.height / 2);
    (function blink() { sc.to(function () { lids(1); sc.to(function () { lids(0); }, 130); blink(); }, PS.ri(2600, 8200)); })();
  }

  /* ---- shelf ---- */
  if (S.flags.t412 || S.flags.tape412) { $('#vdsee').style.display = 'block'; if (!phone()) $('#vddino').style.bottom = '290px'; }
  if (D >= 3) ['snow', 'july'].forEach(function (k) { var a = spine(k); $('img', a).src = LNG + 's_old1.jpg'; a.setAttribute('data-k', 'old'); });
  sc.on($('#vdlowi'), 'click', function () { A.sfx('creak', { vol: .2 }); PS.status(T('its stuck. its always been stuck', 'заело. его всегда заедало')); });
  ['#vdbowl', '#vdsock', '#vdtp', '#vdrew', '#vdrem', '#vdrent'].forEach(function (q) { var e = $(q); if (e) sc.on(e, 'click', function () { A.sfx(q === '#vdbowl' ? 'eat' : q === '#vdrew' ? 'rew' : 'clamp', { vol: .18, dur: 1.6 }); PS.status(e.title); }); });
  sc.on($('#vdtop'), 'click', function (e) { e.preventDefault(); window.scrollTo(0, 0); });
  st.i = PS.ri(0, SP.length - 1); light(); run(SP, st.i); osd(); name();
};
})();
