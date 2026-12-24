/* w_home.js -- our house, 11/1/2003, at night. static86
   five lights. house rule: last one up gets the lights */
(function () {
var NM = { k: ['Kitchen.', 'Кухня.'], l: ['Living room.', 'Гостиная.'], h: ['Hall.', 'Коридор.'], b: ['Bathroom.', 'Ванная.'], d: ['Basement.', 'Подвал.'] };
var ROOM = { front: 'l', entry: 'l', living: 'l', liv2: 'l', dine: 'l', dwin: 'l', kit1: 'k', kit2: 'k', kit3: 'k', kit4: 'k', hall1: 'h', hall2: 'h', broom: 'h', linen: 'h', bath1: 'b', bath2: 'b', tub: 'b', stairs: 'd', base1: 'd', base2: 'd', pit: 'd', bwin: 'd', our: 'h', carpet: 'h', closet: 'h', mom: 0, mom2: 0, mom3: 0 };
var still = 0, sat = 0, tok = 0;
function calm() { return PS.S.flags.calm; }
function n(g) { return 'klhbd'.split('').filter(function (k) { return g.f['off_' + k]; }).length; }
function off(k) { return function (g) { var f = 'off_' + k; g.f[f] = g.f[f] ? 0 : 1; g.sfx(g.f[f] ? 'h_loff' : 'h_lon', { vol: .5 }); if (g.f[f]) { g.say(NM[k]); g.f['did_' + k] = 1; } if (g.f.off_d && k === 'd' && !g.f.came) came(g); if (k === 'h' && g.f.again && g.f.off_h && !g.f.slam) slam(g); }; }
function dark(k) { return function (g) { return k && g.f['off_' + k] ? .9 : 0; }; }
function tor(k) { return function (g) { return k && g.f['off_' + k] && !g.f.dead ? 1 : 0; }; }
/* наверху. наверху ничего нет, дом одноэтажный */
function up(g, steps, sit) { var t = ++tok, i = 0; (function k() { if (t !== tok || g.sc.dead) return; if (i++ < steps) { g.sfx('h_wood' + PS.ri(1, 5), { vol: .1 + .22 * i / steps, rate: PS.rand(.7, .78), low: 480, pan: (1 - i / steps) * .7 }); g.sc.to(k, PS.rand(560, 700)); } else if (sit) g.sc.to(function () { if (t === tok) g.sfx(sit, { vol: .42, low: 900, rate: .86 }); }, 1000); })(); }
/* тринадцать ступеней вниз, и никто не спускается с последней */
function came(g) { g.f.came = 1; var t = ++tok, i = 0; g.sc.to(function k() { if (t !== tok || g.sc.dead) return; if (i++ < 13) { g.sfx('h_stair' + PS.ri(1, 5), { vol: Math.min(calm() ? .3 : .75, .1 + i * .05), rate: .84, low: 700 + i * 220, pan: -.35 }); g.sc.to(k, i === 12 ? 1900 : 820); } }, 5200); }
function slam(g) { var s = g.s, to = function (fn, ms) { g.sc.to(function () { if (g.s === s) fn(); }, ms); }; g.f.slam = 1; g.hold(5200); to(function () { g.flick = .5; g.sfx('flick', { vol: .25 }); }, 1500); to(function () { g.f.dead = 1; g.flick = 0; g.sfx('flashlight', { vol: .3 }); }, 2500); to(function () { g.f.ajar = 1; g.sfx('h_slam', { vol: calm() ? .3 : .85 }); g.sfx('boom', { vol: calm() ? .1 : .5 }); g.shake(9, 500); }, 4300); to(function () { g.f.dead = 0; g.say(['It works if you hit it.', 'Работает, если стукнуть.']); }, 5100); }
function walkdown(to, down) { return function (g) { var o = document.getElementById('wtxt'), i = 0; tok++; g.f.busy = 1; g.blink(function () { g.jump(to); o.textContent = ''; }, 6400); (function k() { if (g.sc.dead) return; if (i++ < 13) { g.sfx('h_stair' + PS.ri(1, 5), { vol: .34, rate: PS.rand(.95, 1.05) }); g.sc.to(k, 400); } })(); }; }
function N(img, txt, go, x) { var o = { img: img, txt: txt, go: go }, k = ROOM[img]; o.dark = dark(k); o.torch = tor(k); for (var i in x || {}) o[i] = x[i]; return o; }
(window.PS.walks = window.PS.walks || {}).home = {
  dir: 'walk/home/', start: 'front', step: ['h_wood1', 'h_wood2', 'h_wood3', 'h_wood4', 'h_wood5'], stepv: .26, amb: { house: .16 }, stamp: '11/01/2003', echo: 0, look: { grain: .1, vig: .45, sway: .8 },
  nodes: {
    front: N('front', ['Front door. You\'re already inside.', 'Входная дверь. Ты уже внутри.'], { r: 'entry', b: 'entry' }, { hs: [{ r: [.28, .04, .23, .9], sfx: 'handle', say: ['Locked. It\'s past eleven.', 'Заперто. Уже двенадцатый час.'] }] }),
    entry: N('entry', ['All our stuff is in the garage till Monday. The floor guy said so.', 'Все вещи до понедельника в гараже. Так велел мастер по полам.'], { f: 'living', l: 'front', r: 'hall1', b: 'front' }),
    living: N('living', ['Living room. It echoes now. I said "hey" to it.', 'Гостиная. Теперь тут эхо. Я сказал ей «эй».'], { f: 'liv2', l: 'entry', r: 'dine', b: 'entry' }, { hs: [{ r: [.24, .32, .08, .12], run: off('l') }, { r: [.29, .22, .12, .4], to: 'entry' }] }),
    liv2: N('liv2', ['The TV goes there. You can see where the TV goes.', 'Тут стоит телевизор. Видно, где он стоит.'], { b: 'living', r: 'dine', l: 'living' }, { hs: [{ r: [.18, .12, .5, .7], sfx: 'curtain', vol: .3, say: ['There\'s a window. There\'s a yard. That\'s it.', 'Там окно. Там двор. Всё.'] }, { r: [.72, .3, .24, .25], say: ['Santa doesn\'t fit. I measured in 1995.', 'Санта не пролезет. Я мерил в 1995.'] }] }),
    dine: N('dine', ['Where the table was.', 'Тут стоял стол.'], { f: 'living', l: 'dwin', r: 'living', b: 'dwin' }),
    dwin: N('dwin', ['That\'s our lamp in the glass, not somebody else\'s.', 'Это наша лампа в стекле, а не чужая.'], { f: 'kit1', l: 'kit1', r: 'dine', b: 'dine' }, { hs: [{ r: [.05, .1, .55, .4], sfx: 'window_tap', vol: .3, say: ['I just tapped it. You didn\'t have to jump.', 'Это я постучал. Необязательно было дёргаться.'] }, { r: [.68, .24, .08, .16], run: off('l') }] }),
    kit1: N('kit1', ['Kitchen. The bag\'s Mom\'s other bag.', 'Кухня. Сумка это мамина другая сумка.'], { f: 'kit2', b: 'dwin', l: 'dwin', r: 'kit2' }, { step: ['h_tile1', 'h_tile2', 'h_tile3', 'h_tile4'], amb: { fridge: .08 } }),
    kit2: N('kit2', ['It smells like floor in here too.', 'Тут тоже пахнет полом.'], { b: 'kit1', l: 'kit1', r: 'kit3' }, { step: ['h_tile1', 'h_tile2', 'h_tile3', 'h_tile4'], amb: { fridge: .1 }, hs: [{ r: [.14, .3, .2, .18], run: function (g) { g.sfx('h_drip', { vol: .4, dur: 6 }); } }, { r: [.35, .55, .15, .25], sfx: 'h_fridge', say: ['Dishes. Clean. Probably.', 'Посуда. Чистая. Наверное.'] }] }),
    kit3: N('kit3', ['You can\'t see the yard. The yard can see you fine.', 'Двора не видно. Двору тебя видно отлично.'], { f: 'kit4', l: 'kit2', r: 'hall1', b: 'kit2' }, { step: ['h_tile1', 'h_tile2', 'h_tile3', 'h_tile4'], hs: [{ r: [.84, .33, .09, .14], run: off('k') }] }),
    kit4: N('kit4', ['Back doors.', 'Задние двери.'], { b: 'kit3', r: 'kit2', l: 'kit3' }, { step: ['h_tile1', 'h_tile2', 'h_tile3', 'h_tile4'], hs: [{ r: [.0, .14, .42, .75], sfx: 'handle', say: ['Locked. I checked before you did.', 'Заперто. Я проверил раньше тебя.'] }] }),
    hall1: { img: function (g) { return g.f.ajar ? 'hall2' : 'hall1'; }, txt: function (g) { return g.f.again && !g.f.off_h && !g.f.slam ? ['I got this one already.', 'Этот я уже выключал.'] : ['Hall. Twenty-four feet. The board by the bathroom squeaks.', 'Коридор. Семь метров. У ванной скрипит доска.']; }, dark: dark('h'), torch: tor('h'), go: { f: 'hall2', l: 'bath2', r: 'our', b: 'entry' }, hs: [{ r: [.6, .06, .1, .32], run: off('h') }] },
    hall2: N('hall2', ['Mom\'s room, and the basement door on the right.', 'Мамина комната, а справа дверь в подвал.'], { f: 'mom', l: 'broom', r: 'base1', b: 'hall1' }, { hs: [{ r: [.64, .04, .34, .92], sfx: 'creak', vol: .25, run: walkdown('base1') }, { r: [.13, .28, .1, .16], run: off('h') }] }),
    broom: N('broom', ['The closet that smells like 1963.', 'Чулан, который пахнет 1963 годом.'], { b: 'hall2', r: 'linen' }),
    linen: N('linen', ['Towels. They\'re in the garage. Towels live in the garage now.', 'Полотенца. Они в гараже. Полотенца теперь живут в гараже.'], { b: 'hall1', l: 'broom' }),
    bath2: N('bath2', ['Bathroom. It was pink when we got here. We were outvoted.', 'Ванная. Розовая была до нас. Нас никто не спросил.'], { f: 'bath1', l: 'tub', b: 'hall1', r: 'hall1' }, { step: ['h_tile1', 'h_tile2', 'h_tile3', 'h_tile4'], hs: [{ r: [.5, .2, .1, .2], run: off('b') }, { r: [.69, .1, .26, .85], to: 'hall1' }] }),
    bath1: N('bath1', ['Two rolls. One is decorative.', 'Два рулона. Один для красоты.'], { b: 'bath2', r: 'tub', l: 'bath2' }, { step: ['h_tile1', 'h_tile2', 'h_tile3', 'h_tile4'], hs: [{ r: [.1, .08, .33, .46], say: ['Blinds. Neighbor\'s asleep. His trombone isn\'t.', 'Жалюзи. Сосед спит. Его тромбон нет.'] }] }),
    tub: N('tub', ['Three bottles and four people. Do the math.', 'Три флакона на четверых. Считай сам.'], { b: 'bath1', l: 'bath2' }, { step: ['h_tile1', 'h_tile2'] }),
    mom: N('mom', ['Mom\'s at work. The bed was too heavy, so it stayed. Don\'t touch anything.', 'Мама на работе. Кровать тяжёлая, её не вынесли. Ничего не трогай.'], { f: 'mom2', r: 'mom3', b: 'hall2' }),
    mom2: N('mom2', ['She leaves that one on. Rule doesn\'t count for that one.', 'Эту лампу она не гасит. На неё правило не действует.'], { b: 'mom', r: 'mom3' }),
    mom3: N('mom3', ['Out through there.', 'Выход вон там.'], { f: 'hall2', b: 'mom', l: 'mom2' }),
    our: N('our', ['Our room. Closet on your right as you come in, watch your elbow.', 'Наша комната. Как войдёшь, справа шкаф, береги локоть.'], { f: 'carpet', l: 'closet', b: 'hall1', r: 'hall1' }, { step: ['h_carp1', 'h_carp2', 'h_carp3', 'h_carp4'], hs: [{ r: [.16, .1, .2, .75], to: 'closet' }, { r: [.4, .16, .14, .6], to: 'hall1' }], on: function (g) {
      if (n(g) === 5 && !g.f.again) { g.f.again = 1; g.sc.to(function () { if (g.s.at !== 'our') { g.f.again = 0; return; } g.f.off_h = 0; g.sfx('h_lon', { vol: .5, pan: .2, low: 2600 }); }, 5200); }
      else if (g.f.slam && g.f.off_h && !g.dead) { g.sc.to(function () { if (g.s.at === 'our' || g.s.at === 'carpet') { up(g, 6, 'h_bed'); g.sc.to(function () { if (!g.dead) g.end('bed'); }, 7600); } }, 2600); }
    } }),
    carpet: N('carpet', ['The four dents. They got a new guy for the floor and he couldn\'t get them out either.', 'Четыре вмятины. Даже мастер по полам их не вывел.'], { b: 'our', l: 'closet' }, { step: ['h_carp1', 'h_carp2', 'h_carp3', 'h_carp4'] }),
    closet: N('closet', ['One hanger. It isn\'t mine, I use the floor.', 'Одна вешалка. Не моя, я вешаю на пол.'], { b: 'our' }, { step: ['h_carp1', 'h_carp2'], hs: [{ r: [.3, .3, .35, .25], sfx: 'swing', vol: .12 }] }),
    base1: N('base1', ['Basement. Thirteen stairs, you counted.', 'Подвал. Тринадцать ступеней, ты считал.'], { f: 'base2', l: 'bwin', b: 'stairs', r: 'base2' }, { step: ['h_conc1', 'h_conc2', 'h_conc3', 'h_conc4'], amb: { hum: .05 }, hs: [{ r: [.46, .0, .2, .22], sfx: 'h_chain', run: off('d') }, { r: [.42, .5, .26, .4], say: ['The left one works.', 'Работает левая.'] }] }),
    base2: N('base2', ['The boiler. It goes BONG at three in the morning.', 'Котёл. В три часа ночи делает БОМ.'], { b: 'base1', l: 'base1', r: 'pit' }, { step: ['h_conc1', 'h_conc2', 'h_conc3', 'h_conc4'], amb: { hum: .1 }, hs: [{ r: [.55, .3, .28, .5], sfx: 'h_pipes', vol: .3 }] }),
    pit: N('pit', ['The pump. If it\'s talking, that\'s good.', 'Насос. Если он бормочет, это хорошо.'], { b: 'base2' }, { step: ['h_conc1', 'h_conc2'], on: function (g) { g.sfx('h_sump', { vol: .3 }); } }),
    bwin: N('bwin', ['The window over the bottom step. The light in it is the street.', 'Окно над нижней ступенькой. Свет в нём с улицы.'], { b: 'base1', r: 'stairs' }, { step: ['h_conc1', 'h_conc2'] }),
    stairs: N('stairs', ['Up.', 'Наверх.'], { f: 'hall2', b: 'base1', l: 'bwin' }, { step: ['h_stair1', 'h_stair2', 'h_stair3'], hs: [{ r: [.2, .0, .7, .86], run: walkdown('hall2') }] })
  },
  move: function (g) { still = 0; if (sat) tok++; },
  tick: function (g) {
    still++; var at = g.s.at, low = ROOM[at] === 'd'; if (calm() && still > 20) return;
    if (/^kit/.test(at) && still === 24 && !g.f.tv) { g.f.tv = 1; g.sfx('tvoff', { vol: .3, low: 700, rate: .9 }); return; }
    if (still === (sat ? 11 : 16) && !(low && g.f.came && !g.f.slam) && !g.dead) { sat++; up(g, sat === 1 ? 5 : PS.ri(3, 7), sat % 2 ? 'h_sit' : 'h_chair'); }
    if (still === 70 && sat > 2) up(g, 1, null);
  },
  reset: function () { still = sat = 0; tok++; },
  ends: { bed: ['house rule number one: last one up gets the lights.\nyou got all five. one of them twice.', 'правило дома номер один: кто ложится последним, гасит свет.\nты погасил все пять. один дважды.'] }
};
})();
