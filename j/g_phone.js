/* g_phone.js -- MOM'S GOT THE PHONE. based on every single night of my life. static86, 9/2003
   one phone line. one modem. one mom. */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, G = PS.g, T = PS.t, A = PS.au, W = 480, H = 330;
var REC = [['static86', 97, G.dt(2002, 7, 9)], ['SLAYER', 81, G.dt(2003, 9, 20)], ['danny', 64, G.dt(2003, 9, 14)], ['ShadowHunter', 59, G.dt(2003, 9, 21)], ['N00bMaster', 12, G.dt(2003, 9, 20)]];
var GOT = PS.ru ? ['мама: Алло?', 'мама: Райан, оно опять шумит.', 'мама: Это интернет?', 'мама: Ой, а ты там?', 'мама: Я только проверить.'] : ['mom: Hello?', 'mom: Ryan, it\'s making the noise.', 'mom: Is this the internet?', 'mom: Oh, are you on?', 'mom: I was just checking.'];
var FINE = PS.ru ? ['мама: ладно. перезвоню завтра', 'мама поговорила с Донной. Донна в порядке', 'мама послушала гудок и положила', 'мама: этот телефон липкий'] : ['mom: well. i\'ll try her tomorrow', 'mom talked to Donna. Donna is fine', 'mom listened to the dial tone and hung up', 'mom: why is this phone sticky'];
var JUICE = PS.ru ? ['просто попить', 'искала очки. они на ней', 'проверила плиту', 'съела одно печенье, стоя'] : ['just getting some water', 'looking for her glasses. they are on her head', 'checking the stove', 'one cookie, standing up'];
PS.init.g_phone = function (sc) {
  var g, hold, pct, rate, dial, mom, mt, md, lit, wob, off, str, msg, msgT, dog, dogT, t, done, ringH, flash, rows, vis, humm, force, R = G.rec('phone'), kit = new Image(), cuts, last;
  kit.src = PS.root + 'img/gm/ph_kitchen.jpg';
  function begin(gg) { g = gg; hold = 0; pct = 0; rate = 0; dial = 0; mom = 'away'; mt = 5.5; md = 0; lit = 0; wob = 0; off = 0; str = 0; msg = ''; msgT = 0; dog = 0; dogT = PS.rand(16, 22); t = 0; done = 0; flash = 0; vis = 0; force = 0; cuts = []; last = -1; hud(); }
  function hud() { var p = Math.floor(pct); if (p !== last) { last = p; } g.score(p + '%' + (str ? ' &nbsp; <span style="color:#f66">' + 'X '.repeat(str) + '</span>' : '')); }
  function say(s, sec) { msg = s; msgT = sec || 2.4; }
  function hum(on) { if (humm) { humm.stop(); humm = null; } if (on) humm = A.sfx('modem', { vol: .09, at: 3 + Math.random() * 2, low: 2600, dur: 2.2 }); }
  sc.add(function () { if (humm) humm.stop(); if (ringH) ringH.stop(); });
  function press() { if (g.st !== 'run' || done || hold) return; if (off) { G.snd('busy', .16, 1, .5); return; } hold = 1; dial = .55; hum(1); }
  function release() { if (!hold) return; hold = 0; rate = 0; dial = 0; hum(0); if (g && g.st === 'run' && !done) G.snd('pickup', .16, 1.4, .3); }
  function shoo() { if (g.st === 'run' && dog) { dog = 0; dogT = PS.rand(17, 28); G.snd('dogs', .2, 1.3, .35); say(T('bagel moved four inches', 'бейгл отодвинулся на десять сантиметров'), 1.8); } }
  function away() { mom = 'away'; lit = 0; wob = 0; off = 0; var k = pct / 100; mt = PS.rand(3.4 - k * 1.6, 8.4 - k * 4); }
  function come() { mom = 'steps'; vis++; var k = pct / 100; mt = PS.rand(1.9 - k * .75, 2.7 - k * 1.1); md = 0; G.snd('stairs', 0, 1, .1); }
  function caught() {
    release(); str++; flash = .5; off = 1; pct = Math.max(0, pct - 6); hud(); g.shake(4); G.snd('pickup', .5, 1, .8); G.snd('err', .25); cuts.push(pct);
    if (str >= 3) { end(); return; } say(pct > 88 ? GOT[4] : GOT[(str - 1 + R.n) % 4], 3.2); mom = 'talk'; mt = 3.4;
  }
  function table() { var a = REC.slice(); if (R.p) { var m = [G.me(), R.p, G.day(R.d)]; m.me = 1; a.push(m); } a.sort(function (p, q) { return q[1] - p[1]; }); G.table([T('who', 'кто'), '%', ''], a.map(function (r) { var n = [r[0], r[1] + '%', r[2]]; n.me = r.me; return n; })); }
  function save() { var p = Math.min(100, Math.floor(pct)), nb = p > (R.p || 0); R.n++; if (nb) { R.p = p; R.d = Date.now(); } if (p === 100 && (!R.t || t < R.t)) R.t = Math.round(t); PS.save(); table(); return nb; }
  function end() { pct = Math.min(99, pct + 6); hud(); var p = Math.floor(pct); save(); g.over([p + '%', T('she unplugged it. the cord is in her purse', 'она выдернула провод. он у неё в сумке'), p > 96 ? T('that is further than me', 'это дальше, чем я') : PS.pick(PS.ru ? ['там осталось чуть-чуть', 'завтра она в ночную. завтра можно'] : ['you were so close. everybody is always so close', 'she works nights tomorrow. try tomorrow'])]); }
  function win() { t = Math.round(t); done = .001; release(); pct = 100; hud(); mom = 'gone'; lit = 0; wob = 0; dog = 0; msgT = 0; G.snd('ding', .3); }
  function step(gg, dt) {
    if (flash > 0) flash -= dt; if (msgT > 0) msgT -= dt;
    if (done) { var b = done; done += dt; if (b < 3.2 && done >= 3.2) ringH = A.sfx('ring_down_hall', { vol: .45 }); wob = done > 3.2 && done < 20.4 && (done - 3.2) % 4.4 < 1.9 ? 1 : 0; if (done > 23) { save(); PS.flag('g7_ph100', 1); g.over(['100%', T('cs_15_full.exe. finished in ', 'cs_15_full.exe. скачано за ') + G.clk(t, 0), T('files on the line: 0', 'файлов на линии: 0')]); } return; }
    t += dt;
    /* загрузка */
    if (hold) { if (dial > 0) { dial -= dt; } else { rate = Math.min(5.3, rate + dt * 1.15); var sp = rate * (dog ? .12 : 1) * (pct > 90 ? .62 : 1); pct += sp * dt * .37; if (Math.random() < dt * .35) hum(1); if (pct >= 100) { win(); return; } hud(); } }
    /* бейгл ложится на провод */
    dogT -= dt; if (dogT <= 0 && !dog) { dog = 1; dogT = 999; G.snd('knock2', .2, .7, .2); say(T('bagel is lying on the cable', 'бейгл лёг на провод'), 2); }
    /* мама */
    if (!force && pct >= 96.4 && mom === 'away') { force = 1; mt = Math.min(mt, .1); }
    mt -= dt;
    if (mom === 'away') { if (mt <= 0) come(); }
    else if (mom === 'steps') { md -= dt; if (md <= 0) { md = .42; G.snd('creak', .16 + .2 * (1 - Math.min(1, mt / 2)), 1.1 + Math.random() * .3, .3); } if (mt <= 0) { if (Math.random() < .16 && vis > 3 && force !== 1) { say(T('that was just the house', 'это просто дом скрипит'), 1.6); away(); } else { mom = 'in'; lit = 1; G.snd('click', .4, .8); var juice = vis > 1 && force !== 1 && Math.random() < .3; if (force === 1) force = 2; mt = juice ? PS.rand(1.2, 2.6) : PS.rand(.45, 2.1); md = juice ? 0 : 1; if (juice) say(PS.pick(JUICE), 2.2); } } }
    else if (mom === 'in') { if (mt <= 0) { if (md) { mom = 'reach'; mt = Math.max(.34, .62 - pct * .0028); wob = 1; } else { G.snd('click', .3, .7); away(); } } }
    else if (mom === 'reach') { if (mt <= 0) { wob = 0; if (hold) caught(); else { off = 1; mom = 'talk'; mt = PS.rand(1.4, 3); G.snd('pickup', .3, 1, .5); if (Math.random() < .5) say(PS.pick(FINE), 2.4); } } }
    else if (mom === 'talk') { if (mt <= 0) { off = 0; G.snd('pickup', .25, .8, .4); away(); } }
  }
  function box(x, l, t0, w, h, inn) { x.fillStyle = '#c0c0c0'; x.fillRect(l, t0, w, h); x.fillStyle = inn ? '#808080' : '#fff'; x.fillRect(l, t0, w, 1); x.fillRect(l, t0, 1, h); x.fillStyle = inn ? '#fff' : '#404040'; x.fillRect(l, t0 + h - 1, w, 1); x.fillRect(l + w - 1, t0, 1, h); }
  function draw(gg, x) {
    var i, X, a; x.fillStyle = '#008080'; x.fillRect(0, 0, W, H);
    /* кухня, как видно из коридора */
    x.fillStyle = '#000'; x.fillRect(8, 8, 226, 171); if (kit.naturalWidth) x.drawImage(kit, lit ? 220 : 0, 0, 220, 165, 11, 11, 220, 165);
    if (mom === 'steps') { x.fillStyle = '#ffd890'; x.fillRect(11, 170, 220, 6); }
    /* телефон на кухне */
    a = wob ? Math.round(Math.sin(performance.now() / 22) * 3) : 0; box(x, 244, 98, 108, 81); x.fillStyle = lit ? '#e8d8a0' : '#4a4a58'; x.fillRect(248, 102, 100, 73);
    if (off) { x.save(); x.beginPath(); x.rect(248, 126, 100, 49); x.clip(); G.sprp(x, a); x.restore(); } else G.sprp(x, a);
    /* модем и собака */
    box(x, 360, 98, 112, 81); x.fillStyle = '#d8c8a8'; x.fillRect(364, 102, 104, 73); G.spr(x, 'ph_modem', 0, 97, 368, 104);
    var on = hold && dial <= 0; x.fillStyle = off ? '#f00' : on ? (Math.floor(t * 12) % 2 ? '#0f0' : '#060') : hold ? '#fc0' : '#333'; x.fillRect(368, 105, 9, 9); x.fillStyle = '#000'; 
    if (dog) { x.drawImage(G.img('ph_dog'), 0, 0, 104, 54, 364, 121, 104, 54); }
    /* окно загрузки */
    box(x, 244, 8, 228, 84); x.fillStyle = '#000080'; x.fillRect(247, 11, 222, 16); G.txt(x, Math.floor(pct) + '% ' + T('of', 'из') + ' cs_15_full.exe', 252, 23, 'b', '#fff', 'left', 0); box(x, 455, 13, 12, 12); G.txt(x, 'x', 461, 23, 'b', '#000', 'center', 0);
    G.txt(x, 'cs_15_full.exe (98.1 MB)', 252, 42, 's', '#000', 'left', 0);
    box(x, 252, 48, 212, 15, 1); x.fillStyle = '#fff'; x.fillRect(253, 49, 210, 13); x.fillStyle = '#000080'; for (i = 0; i < Math.floor(pct / 100 * 26); i++) x.fillRect(254 + i * 8, 50, 7, 11);
    var r = done ? 0 : on ? rate * (dog ? .12 : 1) * (pct > 90 ? .62 : 1) : 0; G.txt(x, done ? T('Download complete.', 'Загрузка завершена.') : off ? T('No dial tone', 'Нет гудка') : hold && !on ? T('Dialing...', 'Набор номера...') : on ? T('Transfer rate: ', 'Скорость: ') + r.toFixed(1) + T(' KB/Sec', ' КБ/с') : T('Paused', 'Пауза'), 252, 80, 's', off ? '#a00' : '#000', 'left', 0);
    /* кнопка: вся нижняя часть */
    box(x, 8, 188, 464, 88, hold); G.txt(x, done ? '' : hold ? T('ON LINE', 'НА ЛИНИИ') : T('HOLD TO DOWNLOAD', 'ДЕРЖИ, ЧТОБЫ КАЧАТЬ'), 240 + (hold ? 1 : 0), 228 + (hold ? 1 : 0), 'h', hold ? '#060' : '#000', 'center', 0); G.txt(x, done ? '' : hold ? T('let go before she picks up', 'отпусти, пока она не сняла трубку') : T('mom must not hear the modem', 'мама не должна услышать модем'), 240, 252, 'c', '#444', 'center', 0);
    for (i = 0; i < Math.round(rate / 5.3 * 20); i++) { x.fillStyle = i > 15 ? '#0a0' : '#000080'; x.fillRect(120 + i * 12, 261, 10, 7); }
    /* строка внизу */
    x.fillStyle = '#000'; x.fillRect(8, 284, 464, 24); if (msgT > 0) G.txt(x, msg, 240, 301, 'c', off && str && msgT > 0 && GOT.indexOf(msg) >= 0 ? '#f66' : '#ff0', 'center', 0); else if (mom === 'steps') G.txt(x, T('creak... creak...', 'скрип... скрип...'), 240, 301, 'c', '#aaa', 'center', 0);
    box(x, 0, 312, W, 18); box(x, 2, 314, 44, 14); G.txt(x, T('Start', 'Пуск'), 24, 326, 'b', '#000', 'center', 0); box(x, 420, 314, 58, 14, 1); var m = Math.floor(9 * 60 + 14 + (done ? 0 : t / 4)); if (done) m = Math.floor(9 * 60 + 14 + t / 4 + done / 8); G.txt(x, Math.floor(m / 60) + ':' + PS.pad(m % 60) + ' PM', 449, 326, 's', '#000', 'center', 0);
    if (flash > 0 && Math.floor(flash * 6) % 2) { x.fillStyle = 'rgba(200,0,0,.35)'; x.fillRect(0, 0, W, H); }
  }
  /* телефон: настоящая гифка, кадр один */
  var ph = new Image(); ph.src = PS.root + 'img/g/phone2.gif'; G.sprp = function (x, a) { if (ph.naturalWidth) { x.save(); x.translate(298 + a, 139); if (a) x.rotate(a * .02); x.drawImage(ph, -50, -30, 100, 60); x.restore(); } };
  g = G.stage(sc, { w: W, h: H, title: T(['MOM\'S GOT THE PHONE'], ['ТЕЛЕФОН НУЖЕН МАМЕ']), load: ['ph_modem', 'ph_dog'], ready: function (gg) { begin(gg); table(); }, start: function (gg) { begin(gg); A.sfx('modem', { vol: .12, dur: 1.4, at: 2 }); }, step: step, draw: draw, idle: draw,
    paused: function (gg, p) { if (p) { release(); if (ringH) { ringH.stop(); ringH = null; } } else if (done > 3.2 && done < 20) ringH = A.sfx('ring_down_hall', { vol: .45, at: done - 3.2 }); },
    key: function (gg, k, d) { if (k === 'Space') { if (d) press(); else release(); } else if (d && (k === 'KeyB' || k === 'ArrowDown')) shoo(); },
    down: function (gg, x, y) { if (dog && x > 356 && y > 94 && y < 184) shoo(); else press(); }, up: function () { release(); } });
  sc.on(window, 'blur', release);
};
});
