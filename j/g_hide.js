/* g_hide.js -- HIDE AND SEEK. people sent in pictures, danny picked what to look for. static86, 10/2003
   things only. there is nobody in any of these, i checked every one before i put it up. */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, G = PS.g, T = PS.t, A = PS.au, W = 600, H = 450;
var REC = [['danny', 9, G.dt(2003, 10, 4)], ['jess', 26, G.dt(2003, 10, 5)], ['static86', 31, G.dt(2003, 10, 4)], ['~*AsHLeY*~', 58, G.dt(2003, 10, 11)], ['SLAYER', 140, G.dt(2003, 10, 11)]];
/* картинка, что искать: x, y, радиус, слова до, слова после. dk: темно, фонарик */
var L = [
  { p: 'bunk', f: [[92, 245, 17]], q: [['find the puzzle cube. kevin sent this one in', 'найди кубик рубика. это кевин прислал']], a: [['yep. he peeled the stickers off and put them back lol', 'ага. он наклейки отклеил и обратно приклеил лол']] },
  { p: 'gramma', f: [[336, 366, 22]], q: [['this is gramma ruths. find her slippers', 'это у бабушки рут. найди её тапочки']], a: [['THOSE ARE MINE PLEASE PUT THEM BACK GRANDMA RUTH', 'ЭТО МОИ ПОСТАВЬТЕ НА МЕСТО БАБУШКА РУТ']] },
  { p: 'lego', f: [[356, 326, 19]], q: [['find the blue cup. watch ur feet', 'найди синий стаканчик. под ноги смотри']], a: [['u stepped on one didnt u', 'наступил на одну да']] },
  { p: 'gifts', f: [[385, 237, 27], [38, 150, 24]], q: [['ashleys house after christmas. find the cat', 'дома у эшли после рождества. найди кота'], ['no the OTHER cat', 'не, ДРУГОГО кота']], a: [['thats A cat', 'это КАКОЙ-ТО кот'], ['there he is', 'вот он']] },
  { p: 'garage', dk: 1, f: [[116, 112, 16]], q: [['tylers garage. he wont say where the light switch is. find the red handle', 'гараж тайлера. где выключатель он не говорит. найди красную ручку']], a: [['dont pull it', 'не дёргай']] },
  { p: 'carpet', dk: 1, f: [[330, 255, 24]], q: [['mikes floor. find the screwdriver', 'пол у майка. найди отвёртку']], a: [['he was looking for that since august', 'он её с августа искал']] },
  { p: 'boxes', dk: 1, bx: 1, f: [[426, 420, 38]], q: [['find the box', 'найди коробку']], a: [['yes!! that box', 'да!! эту коробку']] },
  { p: 'basement', dk: 1, f: [[386, 215, 15]], q: [['last one. find the thing thats still on', 'последняя. найди то что ещё включено']], a: [['ok u found everything', 'всё ты всё нашёл']] }];
var BX = [['not that box', 'не та коробка'], ['thats a box but not the box', 'это коробка но не та'], ['no. good box though', 'не. но коробка хорошая'], ['thats an other box', 'это другая коробка'], ['nope thats just a box', 'не это просто коробка']];
PS.init.g_hide = function (sc) {
  var g, i, k, n, tot, mx, my, lastD, found, marks, words, ph, ht, dn, dkc = {}, tch, moved, mt, pd, told, quiet, R = G.rec('hide'), im = {}, snds = [];
  L.forEach(function (l) { var m = im[l.p] = new Image(); m.src = PS.root + 'img/gm/hd_' + l.p + '.jpg'; });
  function lv() { return L[i]; }
  function say(p) { G.say(T(p[0], p[1]), 1); }
  function begin(gg) { g = gg; i = 0; k = 0; n = 0; tot = 0; mx = 300; my = 225; ph = 'seek'; ht = 0; told = 0; quiet = 0; open(); }
  function open() { lastD = -1; found = 0; marks = []; words = null; k = 0; say(lv().q[0]); hud(); }
  function hud() { g.score((i + 1) + '/' + L.length + ' &nbsp; ' + T('guesses: ', 'попыток: ') + n); }
  function word(d) {
    var w; if (lv().bx && d > 80 && Math.random() < .5) { w = PS.pick(BX); lastD = d; return T(w[0], w[1]); }
    if (d < 62) w = PS.pick([['HOT', 'ГОРЯЧО'], ['so hot', 'очень горячо'], ['ur basically on it', 'ты прям на нём']]);
    else if (lastD < 0) w = d > 300 ? ['freezing', 'мороз'] : d > 190 ? ['cold', 'холодно'] : d > 110 ? ['kinda warm', 'тепловато'] : ['warm', 'тепло'];
    else if (d < lastD - 14) w = PS.pick([['warmer', 'теплее'], ['warmer lol', 'теплее лол'], ['warmer', 'теплее']]); else if (d > lastD + 14) w = PS.pick([['colder', 'холоднее'], ['colder', 'холоднее'], ['nope. colder', 'не. холоднее']]); else w = ['same', 'так же'];
    lastD = d; return T(w[0], w[1]);
  }
  function guess(x, y) {
    if (ph !== 'seek' || found) return; n++; hud(); var t = lv().f[k], d = Math.hypot(x - t[0], y - t[1]);
    if (d <= t[2] + 5) { found = .01; words = null; say(lv().a[k]); G.snd('ding', .3, 1.3); return; }
    var c = 1 - Math.min(1, d / 420); marks.push({ x: x, y: y, c: c }); words = { x: x, y: y, s: word(d), t: 0, c: c > .72 ? '#f63' : c > .45 ? '#fc3' : '#7cf' }; G.snd('key', .22, .7 + c);
  }
  function next() { var l = lv(); if (k + 1 < l.f.length) { k++; found = 0; lastD = -1; marks = []; say(l.q[k]); return; } if (i + 1 < L.length) { i++; open(); return; } ph = 'hide'; ht = 0; words = null; g.score(''); G.say('', 1); g.c.style.cursor = 'none'; }
  function snd(nm, o) { if (S.flags.calm) o.vol *= .4; snds.push(A.sfx(nm, o)); }
  function hush() { snds.forEach(function (s) { s.stop(); }); snds = []; } sc.add(hush);
  function table() { var a = REC.slice(); if (R.p) { var m = [G.me(), R.p, G.day(R.d)]; m.me = 1; a.push(m); } a.sort(function (p, q) { return p[1] - q[1]; }); G.table([T('who', 'кто'), T('guesses', 'попыток'), ''], a); }
  function fin() { var nb = !R.p || n < R.p; R.n++; if (nb) { R.p = n; R.d = Date.now(); } PS.save(); table(); hush(); g.c.style.cursor = ''; G.say('', 1); g.over([T('EVERYTHING FOUND', 'ВСЁ НАШЛОСЬ'), T('guesses: ', 'попыток: ') + n, nb && R.n > 1 ? T('that is your best', 'это твой рекорд') : T('danny did it in nine. danny hid them', 'дэнни управился за девять. он и прятал')]); }
  function dark(l) { if (dkc[l.p]) return dkc[l.p]; var m = im[l.p]; if (!m.naturalWidth) return null; var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.drawImage(m, 0, 0, W, H); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#1c2030'; x.fillRect(0, 0, W, H); return dkc[l.p] = c; }
  function step(gg, dt) {
    if (ph === 'seek') { if (words) words.t += dt; if (found) { found += dt; if (found > 2.1) next(); } return; }
    var b = ht; ht += dt; if (quiet > 0) quiet -= dt;
    function at(s) { return b < s && ht >= s; }
    /* тридцать секунд в темноте */
    if (at(8)) snd('socks_lino', { vol: .3, pan: -.8, low: 1500, dur: 6 }); if (at(15.5)) snd('creak', { vol: .28, pan: -.3, low: 2200 }); if (at(19)) snd('socks_lino', { vol: .42, pan: .2, low: 2600, at: 6, dur: 4.5 }); if (at(25)) snd('knob_rattle', { vol: .4, pan: .55 }); if (at(28.6)) snd('creak2', { vol: .3, pan: .75, low: 3000 });
    if (at(37)) { G.say(T('ok u win', 'ладно ты выиграл'), 1); } if (at(40.5)) fin();
  }
  function draw(gg, x) {
    var l = lv(), m = im[l.p], a;
    if (ph === 'hide') { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); if (g.st === 'over') return; if (ht < 3.6) G.txt(x, T('ok now you hide', 'теперь ты прячься'), 300, 230, 'h', '#fff', 'center', 0); else if (quiet > 0) G.txt(x, told > 1 ? T('hold still lol', 'не шевелись лол') : T('i heard that', 'я слышал'), 300, 230, 'c', '#667', 'center', 0); else if (ht > 37) G.txt(x, T('ok u win', 'ладно ты выиграл'), 300, 230, 'h', '#fff', 'center', 0); return; }
    if (!m.naturalWidth) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); return; }
    var lit = !l.dk || found; if (lit) x.drawImage(m, 0, 0, W, H); else { x.drawImage(dark(l), 0, 0); a = i === 7 && Math.sin(g.t * 1.7) > .985 ? .35 : 1; [[92, .4], [76, 1]].forEach(function (q) { x.save(); x.globalAlpha = q[1] * a; x.beginPath(); x.arc(mx, my, q[0], 0, 7); x.clip(); x.drawImage(m, 0, 0, W, H); x.restore(); }); }
    marks.forEach(function (q) { x.fillStyle = '#000'; x.fillRect(q.x - 4, q.y - 4, 9, 9); x.fillStyle = q.c > .72 ? '#f63' : q.c > .45 ? '#fc3' : '#7cf'; x.fillRect(q.x - 3, q.y - 3, 7, 7); });
    if (words && words.t < 1.7) G.txt(x, words.s, Math.max(80, Math.min(W - 80, words.x)), Math.max(40, words.y - 14 - words.t * 6), 'h', words.c, 'center');
    if (found) { a = l.f[k]; x.lineWidth = 3; x.strokeStyle = '#000'; x.beginPath(); x.arc(a[0], a[1], a[2] + 9, 0, 7); x.stroke(); x.lineWidth = 2; x.strokeStyle = '#ff0'; x.beginPath(); x.arc(a[0], a[1], a[2] + 8, 0, Math.min(1, found * 3) * 6.3); x.stroke(); }
  }
  function heard() { if (ht < 6 || ht > 35 || quiet > 0 || told >= 3) return; told++; quiet = 1.8; }
  g = G.stage(sc, { w: W, h: H, title: T('HIDE AND SEEK', 'ПРЯТКИ'), load: [], ready: function (gg) { begin(gg); G.say(T('things only. nobody is in these', 'только вещи. людей тут нет'), 1); table(); }, start: function (gg) { begin(gg); }, step: step, draw: draw,
    paused: function (gg, p) { if (p) { hush(); g.c.style.cursor = ''; } else if (ph === 'hide') g.c.style.cursor = 'none'; },
    move: function (gg, x, y, e) { if (ph === 'hide') { if (g.st === 'run' && (pd == null || Math.hypot(x - pd[0], y - pd[1]) > 24)) { if (pd) heard(); pd = [x, y]; } return; } mx = Math.max(0, Math.min(W, x)); my = Math.max(0, Math.min(H, y)); if (tch && Math.hypot(x - tch[0], y - tch[1]) > 14) moved = 1; },
    down: function (gg, x, y, e) { if (ph === 'hide') { heard(); return; } mx = x; my = y; if (e.pointerType === 'touch' && lv().dk) { tch = [x, y]; moved = 0; mt = performance.now(); my = Math.max(0, y - 40); return; } tch = null; guess(x, y); },
    up: function (gg, x, y) { if (tch) { var t = tch; tch = null; if (!moved && performance.now() - mt < 400 && ph === 'seek') { mx = t[0]; my = t[1]; guess(t[0], t[1]); } } } });
};
});
