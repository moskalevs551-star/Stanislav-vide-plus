/* w_woods.js -- the woods behind the tracks, 10/25/2003. photos by static86
   62 pictures, one flashlight. mike stayed in the car
   ---------------------------------------------------------------
   карта прогулки. туда спокойно, на горке лежит ошейник. взял: дороги назад нет, свет в домике, труба под путями.
   положил на место: обратно идёшь один, и лист под снимком сходится */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t;
var LT = 0;                                                  // свет за спиной, 0..1
function has(g) { return g.has('collar'); }
function calm() { return !!S.flags.calm; }
function tags(g, v, pan) { g.sfx('w_tags', { vol: v || .22, pan: pan == null ? PS.rand(-.8, .8) : pan, low: 2600 + 5200 * Math.min(1, v || .2), rate: PS.rand(.94, 1.04) }); }
/* сцена идёт, пока гость стоит на месте; ушёл со страницы, всё само снялось */
function at(g, ms, fn) { var w = g.s.at, s = g.s; g.sc.to(function () { if (g.s === s && g.s.at === w && !g.dead) fn(); }, ms); }
var LEAF = ['w_leaf1', 'w_leaf2', 'w_leaf3', 'w_leaf4', 'w_leaf5'], BRD = ['w_board1', 'w_board2', 'w_board3', 'w_board4'], SOCK = ['w_sock1', 'w_sock2', 'w_sock3', 'w_sock4'];
function stp(a) { return S.flags.walk_shoes ? SOCK : a; }

/* ---- лист у тропы ---- */
function log() { return S.wsheet = S.wsheet || []; }
function clock() { var d = new Date(), h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m; }
function later(t, k) { var q = t.split(':'), v = (+q[0]) * 60 + (+q[1]) + k; var h = Math.floor(v / 60); return ((h - 1) % 12 + 1) + ':' + (v % 60 < 10 ? '0' : '') + v % 60; }
function sheet() {
  var b = PS.$('#wsheet'); if (!b) return; var h = '';
  log().slice(-8).forEach(function (r) { h += '<tr><td>' + (r.x ? '&nbsp;' : PS.esc(r.n || T('(you)', '(ты)'))) + '</td><td>' + PS.esc(r.i) + '</td><td>' + (r.o ? PS.esc(r.o) : '&nbsp;') + '</td><td>&nbsp;</td></tr>'; });
  b.innerHTML = h;
}
function out(g, id) {
  var L = log(), me = null, i, t = clock(); for (i = L.length - 1; i >= 0; i--) if (!L[i].x && !L[i].o) { me = L[i]; break; }
  if (!me) { me = { n: S.nick || '', i: t }; L.push(me); } me.o = t;
  if (id === 'home') { if (!L.some(function (r) { return r.x && !r.o; })) L.push({ x: 1, i: later(me.i, 4), o: '' }); }
  else L.forEach(function (r) { if (r.x && !r.o) r.o = later(t, 4); });
  if (L.length > 12) L.splice(0, L.length - 12); PS.save(); g.sc.to(sheet, 5200);
}

/* ---- два громких места ---- */
function cabin(g) {                                          // свет в окне. тихо. и дверь
  if (g.f.slam) return; g.f.slam = 1; PS.save(); g.quiet(1.2);
  g.sc.to(function () { g.hold(5200); }, 420);
  at(g, 1500, function () { g.sfx('chair_concrete', { vol: .16, low: 900, pan: .35 }); });
  at(g, 3500, function () {
    g.f.dark = 1; g.jolt = calm() ? 0 : 15;
    if (calm()) g.sfx('w_slam', { vol: .12, low: 700 }); else { g.sfx('w_slam', { vol: .85, pan: .25 }); g.sfx('boom', { vol: .5 }); }
    g.sc.to(function () { g.jolt = 0; }, 420);
  });
  at(g, 7600, function () { g.say(['The padlock is still on it.', 'А навесной замок на ней как висел, так и висит.']); });
  at(g, 11500, function () { tags(g, .3, -.8); });
}
function train(g) {                                          // поезд идёт поверху. а свет сзади
  if (g.f.train) return; g.f.train = 1; PS.save(); LT = 0; var t0 = performance.now(), run = calm() ? 0 : 1, iv;
  g.quiet(1); g.sc.to(function () { g.hold(8600); }, 420);
  var s1 = g.sfx('train', { vol: run ? .5 : .12, rate: .62, at: 1, dur: 8.6, low: 900 }), s2 = null;
  g.sc.to(function () { if (run) s2 = g.sfx('train', { vol: .85, rate: .8, at: 3.6, dur: 4 }); }, 4300);
  iv = g.sc.iv(function () {
    var k = (performance.now() - t0) / 1000; if (k < 1.2) LT = 0; else if (k < 4.4) LT = Math.pow((k - 1.2) / 3.2, 2) * .5; else if (k < 6.9) LT = .5 + (k - 4.4) / 2.5 * .5; else { LT = 0; }
    g.jolt = run ? LT * 9 : 0; if (k >= 6.9 && !g.f.dead1) { g.f.dead1 = 1; g.jolt = 0; s1.stop(); if (s2) s2.stop(); }
    if (k > 8) { clearInterval(iv); LT = 0; }
  }, 60);
  g.sc.to(function () { g.say(['The train goes over the top.\nThe light was behind me.', 'Поезд идёт поверху.\nА светило сзади.']); }, 8800);
}

/* ---- доски: дольше, чем были ---- */
var BD = ['w5', 'w6', 'w7', 'w8', 'w9', 'w4', 'w2', 'w3'];
function boards(g) { return BD[(g.f.bd || 0) % BD.length]; }
function bdtxt(g) {
  var n = g.f.bd || 0; return n === 0 ? ['Boards. Good, I know the boards.', 'Доски. Хорошо, доски я знаю.'] : n === 4 ? ['There were five of these.', 'Их было пять.'] : n === 7 ? ['Seven. Eight.', 'Семь. Восемь.'] : n === 10 ? ['I would have hit the road by now.', 'Я бы уже вышел на дорогу.'] : null;
}

var N = {
  car: { img: 'car', torch: 0, dark: 0, amb: { car: 0 }, txt: ["Mike. He says he's got the heater on and he isn't coming, and that's two separate reasons.", 'Майк. Говорит, что у него печка работает и что он не пойдёт. Это две разные причины.'], go: { b: 'edge', r: 'edge' }, step: 'gravel' },
  edge: { img: 'edge', torch: 0, dark: .12, txt: function (g) { return g.f.gone ? null : ["Bagel got out again. He went in right there, by the double tree.\nMike left his headlights on so I can find the way back.", 'Бейгл опять удрал. Забежал вон туда, у двойного дерева.\nМайк оставил фары, чтобы я нашёл дорогу обратно.']; }, go: { f: 'sign', l: 'car' } },
  sign: { img: 'sign', txt: function () { return S.flags.walk_shoes ? ["I never did get my shoes back. It's fine. The ground is soft.", 'Ботинки мне так и не вернулись. Нормально. Земля мягкая.'] : ['The post had a number on it once. You used to hang on it.', 'На столбе раньше был номер. Ты на нём висел.']; }, go: { f: 't1', b: 'edge' } },
  t1: { img: 't1', go: { f: 't2', b: 'sign' }, amb: {} },
  t2: { img: 't2', txt: ['Bagel!', 'Бейгл!'], go: { f: 'fork', b: 't1' }, on: function (g, from, first) { if (first) at(g, 3400, function () { tags(g, .07, .4); }); } },
  fork: { img: 'fork', txt: ['It splits three ways here. Left is the boards, over the wet part.', 'Тут тропа расходится на три. Налево доски, через мокрое место.'], go: { f: 't3', l: 'w1', r: 'b1', b: 't2' } },
  /* прямо */
  t3: { img: 't3', go: { f: 't4', b: 'fork' } },
  t4: { img: 't4', txt: ['Tyler says there are bears. There are no bears in Erie County. I looked it up.', 'Тайлер говорит, тут есть медведи. В округе Эри медведей нет. Я проверил.'], go: { f: 't5', b: 't3' } },
  t5: { img: 't5', txt: ['I can hear his tags. Dad put both on one ring, so he rings.', 'Слышно его жетоны. Папа повесил оба на одно кольцо, и он звенит.'], go: { f: 'boil1', r: 'cab2', l: 'w12', b: 't4' }, on: function (g) { at(g, 2300, function () { tags(g, .12, .7); }); } },
  /* налево, доски */
  w1: { img: 'w1', step: BRD, txt: ['Eagle Scouts built this. 1988, it says on the first one.', 'Это скауты построили. На первой доске написано 1988.'], go: { f: 'w2', b: 'fork' } },
  w2: { img: 'w2', step: BRD, go: { f: 'w3', b: 'w1' } },
  w3: { img: 'w3', step: BRD, txt: ["Five boards, then dirt. You counted them, I didn't ask you to.", 'Пять досок, потом земля. Это ты посчитал, я не просил.'], go: { f: 'w4', b: 'w2' } },
  w4: { img: 'w4', step: BRD, go: { f: 'w12', b: 'w3' }, on: function (g, from, first) { if (first) at(g, 1900, function () { g.sfx('w_bush', { vol: .22, pan: .8, low: 2600 }); }); } },
  w12: { img: 'w12', step: BRD, txt: ['Last one.', 'Последняя.'], go: { f: 't5', b: 'w4' } },
  /* направо, к домику */
  b1: { img: 'b1', go: { f: 'b2', b: 'fork' } },
  b2: { img: 'b2', txt: ['Smells like wet dog. That could be a good sign.', 'Пахнет мокрой псиной. Может, это хороший знак.'], go: { f: 'cab1', b: 'b1' } },
  cab1: { img: 'cab1', step: LEAF, txt: ['The scout cabin. They closed it when I was in second grade.', 'Домик скаутов. Его закрыли, когда я был во втором классе.'], go: { f: 'cab2', b: 'b2' } },
  cab2: { img: function (g) { return has(g) ? 'cab2L' : 'cab2'; }, torch: function (g) { return has(g) ? 0 : .64; }, dark: function (g) { return has(g) ? .12 : .86; }, txt: function (g) { return has(g) ? (g.s.seen.cab3 ? ["There's a light on in the cabin.", 'В домике горит свет.'] : ["There's a cabin. There's a light on.", 'Какой-то домик. В нём горит свет.']) : null; }, go: { f: 'cab3', b: function (g) { return has(g) ? 'x3' : 't5'; } } },
  cab3: { img: function (g) { return has(g) ? 'cab3L' : 'cab3'; }, torch: function (g) { return has(g) ? 0 : .64; }, dark: function (g) { return has(g) ? .1 : .84; }, txt: function (g) { return has(g) ? null : ['The windows are boarded up. He could be under it.', 'Окна забиты досками. Может, он под домом.']; },
    go: { f: function (g) { return has(g) ? 'cab4' : 'cab6'; }, b: 'cab2' }, on: function (g) { if (has(g)) g.quiet(2.5); } },
  cab4: { img: function (g) { return g.f.dark ? 'cab4' : 'cab4L'; }, torch: function (g) { return g.f.dark ? .5 : 0; }, dark: function (g) { return g.f.dark ? .95 : .1; }, go: { r: 'cab5', b: 'cab5' }, on: cabin,
    hs: [{ r: [.62, .55, .13, .18], when: function (g) { return g.f.dark; }, say: ['The board was up when I came in.', 'Когда я шёл сюда, доска висела на окне.'] }] },
  cab6: { img: 'cab6', txt: ['Around back.', 'Сзади.'], go: { f: 'cab5', b: 'cab3', r: 'cab5' }, hs: [{ r: [.14, .7, .5, .14], run: function (g) { g.say(['Bagel?', 'Бейгл?']); at(g, 2600, function () { g.sfx('w_bush', { vol: .16, low: 1200 }); }); at(g, 5200, function () { g.say(['He came right up to the edge of the light and stopped. Then he went off that way.', 'Подошёл к самому краю света и встал. Потом ушёл вон туда.']); tags(g, .14, .8); }); } }] },
  cab5: { img: 'cab5', go: { f: function (g) { return has(g) ? 'cul1' : 'h1'; }, b: function (g) { return has(g) ? 'cab4' : 'cab6'; } } },
  /* котёл */
  boil1: { img: 'boil1', txt: ["A boiler. There's no road here and there never was one.", 'Котёл. Дороги тут нет и никогда не было.'], go: { f: 'boil2', b: 't5' } },
  boil2: { img: 'boil2', txt: ['Tyler knocked on it once and ran.', 'Тайлер один раз в него постучал и убежал.'], go: { f: 'h1', b: 'boil1' }, hs: [{ r: [.36, .28, .5, .6], run: function (g) {
    if (g.f.kn) { g.say(['No.', 'Нет.']); return; } g.f.kn = 1; g.sfx('knock', { vol: .3, low: 2400, dur: 1.2 }); g.say(['Empty.', 'Пустой.'], 2200); g.sc.to(function () { g.hold(4300); }, 30); at(g, 4600, function () { g.sfx('w_five', { vol: .4, low: 900 }); }); } }] },
  /* горка */
  h1: { img: 'h1', go: { f: 'h2', b: 'boil2' } },
  h2: { img: 'h2', txt: ['He stopped. I can hear him, and then I can\'t.', 'Он остановился. То слышу его, то нет.'], go: { f: 'h3', b: 'h1' }, on: function (g) { if (!g.f.done) at(g, 1800, function () { tags(g, .2, .1); }); } },
  h3: { img: 'h3', go: { f: 'h4', b: 'h2' } },
  h4: { img: 'h4', dark: .9, torch: .42, txt: function (g) { return has(g) ? null : g.f.back ? ['I put it back where it was.', 'Я положил его, где лежал.'] : ["No Bagel. There's something on the path.", 'Бейгла нет. На тропе что-то лежит.']; },
    go: { b: function (g) { return has(g) ? 'x1' : g.f.back ? 'r1' : 'h3'; }, f: function (g) { return has(g) ? 'x2' : 'h4e'; } },
    hs: [{ r: [.40, .52, .24, .26], when: function (g) { return !has(g) && !g.f.back; }, run: function (g) {
      g.take('collar'); g.quiet(.5); g.sfx('w_tags', { vol: .4 }); g.say(["It's his collar. BAGEL 1998.\nIt's still buckled.", 'Это его ошейник. BAGEL 1998.\nОн застёгнут.']); g.sc.to(function () { g.hold(5200); }, 30);
      at(g, 5600, function () { tags(g, .3, -.75); }); at(g, 6900, function () { g.sfx('w_leaf2', { vol: .16, pan: -.8, low: 1500 }); }); } },
      { r: [.40, .52, .24, .26], when: has, run: function (g) { g.drop('collar'); g.f.back = 1; g.echo = 0; g.sfx('w_tags', { vol: .3 }); g.am = {}; g.say(['I put it back where it was.', 'Я положил его, где лежал.']); A.ambient('w_night', .3, 6); g.am = { w_night: .3 }; } }] },
  h4e: { img: 'n1', txt: ["The path quits here.", 'Дальше тропы нет.'], go: { b: 'h4' } },
  /* назад с ошейником: дороги нет */
  x1: { img: 'n3', txt: ['This is where I came in.', 'Я пришёл отсюда.'], go: { l: 'x2', r: 'x3', b: 'h4' }, hs: [{ r: [.2, .2, .6, .6], sfx: 'w_crack', vol: .3, say: ["It's all grown over.", 'Тут всё заросло.'] }] },
  x2: { img: 'n4', go: { f: 'm1', b: 'x1' } },
  x3: { img: 'n2', go: { f: 'm1', b: 'x1' } },
  m1: { img: 'm1', txt: ["There's a post. It says PATH.\nI walked right by here and there wasn't a post.", 'Столб. На нём написано PATH, тропа.\nЯ тут проходил, и столба не было.'], go: { f: 'm2', l: 'bd', b: 'x2' }, on: function (g) { at(g, 4200, function () { tags(g, .22); }); } },
  m2: { img: 'm2', txt: ['Down. Down is toward the tracks.', 'Вниз. Внизу пути.'], go: { f: 'n5', b: 'm1' } },
  n5: { img: 'n5', go: { f: 'cab2', b: 'm2' }, on: function (g) { at(g, 1600, function () { g.sfx('w_leaf4', { vol: .24, pan: -.5, low: 1700 }); g.sc.to(function () { g.sfx('w_leaf1', { vol: .2, pan: -.4, low: 1700 }); }, 420); }); } },
  bd: { img: boards, step: BRD, txt: bdtxt, dark: function (g) { return Math.min(.97, .86 + (g.f.bd || 0) * .01); }, torch: function (g) { return Math.max(.32, .56 - (g.f.bd || 0) * .02); }, go: { f: function (g) { return (g.f.bd || 0) >= 11 ? 'n6' : 'bd'; }, b: function (g) { return (g.f.bd || 0) > 1 ? 'n6' : 'm1'; } } },
  n6: { img: 'n6', go: { f: 'cab2', b: 'cab2' }, txt: ['Dirt.', 'Земля.'] },
  /* труба под железной дорогой */
  cul1: { img: 'cul1', step: ['w_grav1', 'w_grav2', 'w_grav3'], txt: ['The pipe under the tracks. Other side is the road, and Mike.', 'Труба под путями. С той стороны дорога и Майк.'], go: { f: 'cul3', b: 'cab5' } },
  cul3: { img: 'cul3', step: ['w_grav1', 'w_grav2'], torch: .64, amb: { w_night: 0, tunnel_drops: .3 }, go: { f: 'cul4', b: 'cul1' } },
  cul4: { img: 'cul4', step: ['w_grav1', 'w_grav2'], torch: .6, amb: { w_night: 0, tunnel_drops: .3 }, txt: ["It isn't long. You can see through it in the daytime.", 'Она короткая. Днём видно насквозь.'], go: { f: 'cul5', b: 'cul3' }, on: function (g) { at(g, 2400, function () { tags(g, .34, 0); }); } },
  cul5: { img: function () { return LT > .02 ? 'cul3' : 'cul5'; }, step: ['w_grav1', 'w_grav2'], torch: function () { return LT > .02 ? 0 : .56; }, dark: function () { return LT > .02 ? Math.max(0, .86 - LT * 1.2) : .95; }, amb: { w_night: 0, tunnel_drops: .22 }, go: { f: 'cul2', b: 'cul4' }, on: train },
  cul2: { img: 'cul2', step: ['w_grav1', 'w_grav3'], go: { f: 'path', b: 'cul5' } },
  path: { img: 'path', torch: .6, dark: .8, txt: ['I can see his headlights.', 'Вижу фары.'], go: { f: 'gravel' } },
  gravel: { img: 'gravel', torch: .6, dark: .72, step: ['w_grav1', 'w_grav2', 'w_grav3'], go: { f: 'car2' }, on: function (g) { at(g, 1500, function () { tags(g, .3, -.2); }); } },
  car2: { img: 'car', torch: 0, dark: 0, amb: { w_night: .1, wind2: 0 }, on: function (g) { g.sc.to(function () { g.end(has(g) ? 'home' : 'left'); }, 1500); } },
  /* назад без ошейника: просто идёшь домой */
  r1: { img: 'r1', go: { f: 'r2', b: 'h4' } }, r2: { img: 'r2', go: { f: 'r3', b: 'r1' } },
  r3: { img: 'r3', txt: ["I'm not hearing anything. It's nice, actually.", 'Ничего не слышно. Даже приятно.'], go: { f: 'r4', b: 'r2' } },
  r4: { img: 'r4', go: { f: 'r5', b: 'r3' } }, r5: { img: 'r5', txt: ['There were five boards.', 'Досок было пять.'], go: { f: 'r6', b: 'r4' } }, r6: { img: 'r6', go: { f: 'path', b: 'r5' } }
};
delete N.car.amb; N.car.step = ['w_grav1', 'w_grav2'];

(PS.walks = PS.walks || {}).woods = {
  dir: 'walk/woods/', start: 'edge', step: LEAF, stepv: .34, amb: { w_night: function (g) { return has(g) ? 0 : .3; }, wind2: function (g) { return has(g) ? .1 : 0; } }, stamp: '10.25.2003', torch: .64, echo: 0,
  look: { grain: .1, vig: .55, sway: 1, dark: .86 }, items: { collar: { name: ["dog collar, tag: BAGEL 1998", 'собачий ошейник, жетон: BAGEL 1998'] } }, nodes: N,
  move: function (g, from, to) {
    if (from === 'edge' && to === 'sign') { g.f.gone = 1; var L = log(), l = L[L.length - 1]; if (!l || l.x || l.o) { L.push({ n: S.nick || '', i: clock(), o: '' }); sheet(); } }
    if (to === 'bd') g.f.bd = from === 'bd' ? (g.f.bd || 0) + 1 : 0;
    g.echo = has(g) ? (to === 'cul5' ? 0 : .42) : 0;
  },
  /* шаг за спиной звенит */
  heard: function (g) { if (has(g)) g.sc.to(function () { tags(g, .2); }, 160); },
  tick: function (g, n) { if (has(g) && !g.f.train && n % 17 === 0 && !/^cab[34]/.test(g.s.at)) tags(g, .13); },
  reset: function (g) { LT = 0; sheet(); g.over = function (x) { if (LT > .02) { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, LT * 1.3); x.drawImage(g.cv, 0, 0); if (LT > .55) x.drawImage(g.cv, 0, 0); x.restore(); } }; if (S.flags.walk_shoes) for (var k in N) if (N[k].step === BRD) N[k].step = SOCK; if (S.flags.walk_shoes) PS.walks.woods.step = SOCK; },
  done: out,
  ends: {
    home: ["Bagel was asleep in the back seat.\nMike says he came out right after I went in.\n\nHe had his collar on.\n\nSo now I have two.", 'Бейгл спал на заднем сиденье.\nМайк говорит, он вышел сразу, как я зашёл.\n\nОшейник был на нём.\n\nТеперь их у меня два.'],
    left: ["Bagel was asleep in the back seat.\nHe had his collar on.\n\nI didn't tell Mike about the other one.", 'Бейгл спал на заднем сиденье.\nОшейник был на нём.\n\nПро второй я Майку не сказал.']
  }
};
})();
