/* g_hangman.js -- mom said hangman is a weird thing to put on a page with kids on it. so its a chair now.
   the chair is our real one from the kitchen. I shot it with the digital camera and cut it up in Paint. static86, 10/2002 */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, G = PS.g, T = PS.t;
/* слово | откуда | подсказка. с маленькой буквы пишет дэнни, с большой рай */
var EN = `HOMEWORK|school|The dog can only eat it once. After that you need a new story.
LOCKER|school|mine is by tylers. it smells like tyler
DETENTION|school|Ask Tyler. He has a chair there.
CAFETERIA|school|square pizza
SNOW DAY|school|best two words there are
CHALKBOARD|school|Look behind this chair.
PERMISSION SLIP|school|mom signs it. or somebody who writes like mom
GYM CLASS|school|dodgeball. i am small so i win
SUBSTITUTE|school|A teacher who does not know where anybody sits.
YEARBOOK|school|have a nice summer x 200
BASEMENT|house|I count the stairs. Thirteen.
BUNK BED|house|i got the bottom
MITTEN|house|theres only ever one
REFRIGERATOR|house|It hums. Nobody notices until it stops.
DISHWASHER|house|Technically it is me.
REMOTE CONTROL|house|its under the couch. its always under the couch
DRYER|house|eats socks. we made a whole game about it
SHOEBOX|house|Where the tapes are.
CLOSET|house|mine is on the left
PORCH LIGHT|house|Mom leaves it on.
GARAGE|house|The deer lived there for a week.
DOORBELL|house|ryan never gets it
RERUN|tv|you already know what happens. thats the good part
COMMERCIAL|tv|thats when its dark
CARTOONS|tv|saturday. pajamas. dont talk to me
VIDEOTAPE|tv|Be kind.
ANTENNA|tv|Dad on the roof, me at the window, yelling.
STAY TUNED|tv|what they say when they dont want you to get up
STICKER|tv|you got one if you sat nice
PUPPET|tv|theres a hand in there
WEATHERMAN|tv|ours says sunny
MICROPHONE|tv|Do not tap it. Marv hates that.
CEDAR POINT|ohio|if your tall enough
LAKE ERIE|ohio|Technically it can have waves.
BLACKOUT|ohio|26 hours. We could see the whole Milky Way.
FLASHLIGHT|ohio|hold it under your chin
SNOWPLOW|ohio|It buries the car you just dug out.
FIREWORKS|ohio|dont ever let tyler bring them
LIGHTHOUSE|ohio|There is one in Marblehead. You can lick it, I guess. Danny did.
FUNNEL CAKE|ohio|not a cake. not a funnel. perfect
POPSICLE|ohio|the blue ones
TORNADO|ohio|Siren test is Wednesday at noon. Do not call 911.
CROWBAR|games|Half-Life. Obviously.
MINESWEEPER|games|I have a system.
LEGENDARY|games|halo. we did it. the last part i just ran behind ryan
JOYSTICK|games|ours leans left
LOADING|games|Please wait.
HIGH SCORE|games|somebody always beats it
CHEAT CODE|games|ask kevin. he only knows half of it
CARTRIDGE|games|blow on it
MULTIPLAYER|games|You need two people. Or one keyboard and a lot of patience.
BIRTHDAY|other|its in june
CHICKEN POX|other|mike had it. he still has the dots
PAPER CROWN|other|what you get for a prize
VELCRO|other|My brother's shoes.
CORDUROY|other|pants that make a noise
STRAWBERRY|other|mom says no
GENERATOR|other|loud. you get used to it
TURTLE|other|under the porch lol
GRANDMOTHER|other|three pairs of socks. every time
HICCUPS|other|Hold your breath and count.
SLEEPOVER|other|nobody sleeps
CROSSWORD|other|This, but for dads.
PINEAPPLE|other|on pizza. yes. so what
SCARECROW|other|he just stands there. somebody should talk to him`;
var RU = `ДОМАШКА|школа|Собака съест её только один раз. Потом нужна новая история.
ПОРТФЕЛЬ|школа|мой тяжелее меня
СТОЛОВАЯ|школа|квадратная пицца
КАНИКУЛЫ|школа|лучшее слово из всех
ДНЕВНИК|школа|Мама подписывает. Или кто-то с почерком как у мамы.
ФИЗКУЛЬТУРА|школа|вышибалы. я маленький в меня не попасть
ПЕРЕМЕНА|школа|Десять минут. Тайлер успевает три раза упасть.
КОНТРОЛЬНАЯ|школа|а мы это не проходили
ЦИРКУЛЬ|школа|Единственное оружие, которое разрешено.
УЧИТЕЛЬНИЦА|школа|Знает, кто где сидит.
ПОДВАЛ|дом|Ступеньки считаю я. Их тринадцать.
ВАРЕЖКА|дом|она всегда одна
ХОЛОДИЛЬНИК|дом|Гудит. Замечаешь, только когда перестал.
ПОСУДОМОЙКА|дом|Технически это я.
ПУЛЬТ|дом|под диваном. он всегда под диваном
СТИРАЛКА|дом|ест носки. мы про это целую игру сделали
КРЫЛЬЦО|дом|Мама не выключает там свет.
ШКАФ|дом|у меня слева
ОБУВНАЯ КОРОБКА|дом|Там лежат кассеты.
ГАРАЖ|дом|Неделю там жил олень. Ну как жил.
ЗВОНОК|дом|рай никогда не открывает
ОДЕЯЛО|дом|под ним никто не достанет
ТАБУРЕТКА|дом|Почти то, что тут собирается.
ПОВТОР|телик|ты уже знаешь что будет. это и хорошо
РЕКЛАМА|телик|это когда темно
МУЛЬТИКИ|телик|суббота. пижама. не разговаривайте со мной
ВИДЕОКАССЕТА|телик|Перемотай, прежде чем вернуть.
АНТЕННА|телик|Папа на крыше, я у окна, оба орём.
НАКЛЕЙКА|телик|давали тем кто хорошо сидел
КУКЛА|телик|там внутри рука
ПРОГНОЗ ПОГОДЫ|телик|у нас говорят солнечно
МИКРОФОН|телик|Не стучи по нему. Марв этого не любит.
ВЕДУЩИЙ|телик|машет рукой а кому не видно
ОЗЕРО ЭРИ|огайо|Технически на нём бывают волны.
ФОНАРИК|огайо|подставь под подбородок
ФЕЙЕРВЕРК|огайо|никогда не давайте его тайлеру
МАЯК|огайо|Есть в Марблхеде. Дэнни его лизнул.
ТОРНАДО|огайо|Сирену проверяют по средам в полдень. Не звоните в полицию.
АМЕРИКАНСКИЕ ГОРКИ|огайо|если ростом вышел
МОРОЖЕНОЕ|огайо|синее самое вкусное
СНЕГОУБОРЩИК|огайо|Закапывает машину, которую ты только что откопал.
ВЕЛОСИПЕД|огайо|один на двоих
МОНТИРОВКА|игры|Half-Life. Что же ещё.
САПЁР|игры|У меня система.
ДЖОЙСТИК|игры|наш тянет влево
ЗАГРУЗКА|игры|Пожалуйста, подождите.
РЕКОРД|игры|его всегда кто-нибудь побьёт
АПТЕЧКА|игры|всегда лежит там где уже не надо
КАРТРИДЖ|игры|подуй на него
ПОСЛЕДНИЙ УРОВЕНЬ|игры|я там просто бежал за раем
ДЕНЬ РОЖДЕНИЯ|разное|в июне
ВЕТРЯНКА|разное|майк болел. точки до сих пор остались
КОРОНА|разное|бумажная. это такой приз
ЛИПУЧКИ|разное|Ботинки моего брата.
КЛУБНИКА|разное|мама не разрешает
ГЕНЕРАТОР|разное|громкий. привыкаешь
ЧЕРЕПАХА|разное|под крыльцом лол
БАБУШКА|разное|три пары носков. каждый раз
ИКОТА|разное|Задержи дыхание и считай.
НОЧЁВКА|разное|никто не ночует все болтают
КРОССВОРД|разное|То же самое, но для пап.
АНАНАС|разное|на пиццу. да. я сказал
ОГОРОДНОЕ ПУГАЛО|разное|просто стоит. с ним бы хоть кто-нибудь поговорил
СНЕЖНАЯ КРЕПОСТЬ|разное|с окном`;
var ABC = PS.ru ? 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', RK = 'QWERTYUIOP[]ASDFGHJKL;\'ZXCVBNM,.', RR = 'ЙЦУКЕНГШЩЗХЪФЫВАПРОЛДЖЭЯЧСМИТЬБЮ';
/* порядок сборки: ножки, сиденье, спинка */
var N9 = [[0], [1], [2], [3], [4], [5], [6], [7], [8]], STEP = [N9, N9, [[0, 3], [1, 2], [4], [5, 6], [7, 8]]];
var BACK = [1, 2, 8, 7, 5, 6, 0, 3, 4];
var REC = [[['jess', 27, G.dt(2003, 2, 9)], ['static86', 22, G.dt(2002, 10, 27)], ['ShadowHunter', 17, G.dt(2002, 12, 1)], ['danny', 12, G.dt(2002, 10, 26)], ['SLAYER', 7, G.dt(2002, 11, 2)]],
  [['jess', 22, G.dt(2003, 2, 10)], ['static86', 17, G.dt(2002, 11, 10)], ['danny', 12, G.dt(2003, 1, 4)], ['~*AsHLeY*~', 7, G.dt(2002, 11, 30)]],
  [['static86', 12, G.dt(2003, 1, 19)], ['jess', 12, G.dt(2003, 2, 15)], ['danny', 7, G.dt(2003, 3, 1)], ['SLAYER', 2, G.dt(2003, 3, 1)]]];
PS.init.g_hangman = function (sc) {
  var g, bag = [], w = '', cat = '', hint = '', got, used, miss, solved, wait = 0, drop = [], slide = 0, clean, R = G.rec('hangman'), kb, run = 0, words = (PS.ru ? RU : EN).split('\n').map(function (l) { return l.split('|'); }), chalk = [], done = false;
  R.b = R.b || {};
  function norm(c) { return c === 'Ё' ? 'Е' : c; }
  function next() { if (!bag.length) bag = PS.shuffle(words); var q = bag.pop(); w = q[0]; cat = q[1]; hint = q[2]; got = {}; used = {}; clean = true; chalk = []; if (g.lv === 0) { var f = norm(w[0]); got[f] = used[f] = 1; } keys(); hud(); }
  function hud() { g.score(T('words: ', 'слов: ') + solved); }
  function full() { return w.split('').every(function (c) { return c === ' ' || got[norm(c)]; }); }
  function keys() { PS.$$('button', kb).forEach(function (b) { var c = b.dataset.c; b.disabled = !!used[c]; b.style.background = !used[c] ? '' : got[c] ? '#8d8' : '#c99'; }); }
  function steps() { return STEP[g.lv]; }
  function guess(c) {
    if (g.st !== 'run' || wait || !c || used[c]) return; used[c] = 1;
    if (w.split('').some(function (l) { return norm(l) === c; })) { got[c] = 1; w.split('').forEach(function (l, i) { if (norm(l) === c) chalk.push({ i: i, t: g.t }); }); G.snd('scrape', .13, 2.6, .2, .4 + Math.random() * 3); if (full()) won(); }
    else { clean = false; steps()[miss].forEach(function (p) { drop.push({ p: p, t: g.t }); }); miss++; G.snd('knockw', .4, 1 + miss * .04, .35); sc.to(function () { g.shake(3); }, 200); if (miss >= steps().length) lost(); }
    keys();
  }
  function won() { solved++; wait = 1.5; sc.to(function () { G.snd('ding', .35, 1.4); }, 180); hud(); G.say(clean ? T('no mistakes. two parts come off.', 'без ошибок. минус две детали.') : T('one part comes off.', 'минус одна деталь.')); var k = clean ? 2 : 1, id = run; sc.to(function () { while (id === run && k-- > 0 && miss > 0) { miss--; steps()[miss].forEach(function (p) { drop = drop.filter(function (d) { return d.p !== p; }); }); G.snd('knock', .15, 1.8, .15); } }, 700); }
  function lost() { var id = run; wait = 99; done = true; w.split('').forEach(function (c) { got[norm(c)] = 1; }); G.say(T('the chair is done. the word was: ', 'стул готов. слово было: ') + '<b>' + w + '</b>'); sc.to(function () { if (id !== run) return; slide = .01; G.snd('chair_concrete', .4, 1, 1.6, 1); }, 1100); }
  function finish() {
    var b = R.b[g.lv], nb = solved > 0 && (!b || solved > b.p); R.n++; if (nb) R.b[g.lv] = { p: solved, d: Date.now() }; PS.save(); table(); keys();
    g.over([T('THE CHAIR IS DONE', 'СТУЛ ГОТОВ'), T('words: ', 'слов: ') + solved, nb ? T('your best so far!', 'твой рекорд!') : T('somebody can sit down now', 'теперь есть куда сесть')]);
  }
  function table() { var a = REC[g ? g.lv : 0].map(function (r) { return r.slice(); }), m = R.b[g ? g.lv : 0]; if (m) { var me = [G.me(), m.p, G.day(m.d)]; me.me = 1; a.push(me); } a.sort(function (p, q) { return q[1] - p[1]; }); G.table([T('who', 'кто'), T('words', 'слов'), ''], a); }
  function begin(gg) { g = gg; run++; solved = 0; miss = 0; drop = []; wait = 0; slide = 0; done = false; bag = []; if (g.st === 'run') next(); else { w = cat = hint = ''; got = {}; used = {}; keys(); hud(); } G.say(''); }
  function wrap(x, s, mw) { var o = [], l = ''; s.split(' ').forEach(function (q) { if (x.measureText(l + ' ' + q).width > mw && l) { o.push(l); l = q; } else l = l ? l + ' ' + q : q; }); o.push(l); return o; }
  function draw(gg, x) {
    var b = G.img('board'), i; x.fillStyle = '#c9bfa4'; x.fillRect(0, 0, 480, 306); if (b.naturalWidth) x.drawImage(b, 0, 0, 480, 214, 8, 8, 464, 214);
    x.fillStyle = '#7a4c22'; x.fillRect(0, 0, 480, 8); x.fillRect(0, 222, 480, 10); x.fillRect(0, 0, 8, 232); x.fillRect(472, 0, 8, 232); x.fillStyle = '#a87038'; x.fillRect(0, 0, 480, 2); x.fillRect(0, 222, 480, 2); x.fillRect(0, 0, 2, 230); x.fillStyle = '#4a2c10'; x.fillRect(8, 6, 464, 2); x.fillRect(6, 8, 2, 214); x.fillRect(0, 230, 480, 2);
    x.fillStyle = '#fff'; x.fillRect(396, 219, 22, 4); x.fillStyle = '#fe8'; x.fillRect(424, 219, 14, 4); x.fillStyle = '#8a6a48'; x.fillRect(0, 232, 480, 74); for (i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#7c5c3c' : '#93714d'; x.fillRect(0, 232 + i * 13, 480, 12); } x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 232, 480, 4);
    if (g.lv < 2) G.txt(x, cat, 460, 30, 'c', '#bfe0c4', 'right', 0);
    /* слово мелом */
    var parts = w.split(' '), lines = [], cur = ''; parts.forEach(function (p) { if ((cur + ' ' + p).length > 13 && cur) { lines.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p; }); lines.push(cur); var k = 0, y0 = lines.length > 1 ? 86 : 104, r = Math.min(25, 320 / Math.max.apply(null, lines.map(function (l) { return l.length; })));
    lines.forEach(function (l, li) { var x0 = 300 - l.length * r / 2, y = y0 + li * 42; for (var j = 0; j < l.length; j++, k++) { var c = l[j]; if (c === ' ') continue; x.fillStyle = '#dfe8dc'; x.fillRect(Math.round(x0 + j * r + 3), y + 6, Math.round(r - 6), 2); if (got[norm(c)]) { var q = chalk.filter(function (h) { return h.i === k; })[0], a = q ? Math.min(1, (g.t - q.t) / .18) : 1; x.save(); x.beginPath(); x.rect(x0 + j * r - 4, y - 28, (r + 8) * a, 36); x.clip(); G.txt(x, c, x0 + j * r + r / 2, y, 'h', done && slide === 0 && !used[norm(c)] ? '#fb9' : '#f4f8f0', 'center', 0); x.restore(); } } k++; });
    if (hint && (g.lv < 2 || solved % 5 === 4)) { x.font = G.F.c; wrap(x, hint, 316).slice(0, 3).forEach(function (l, i) { G.txt(x, l, 300, 170 + i * 19, 'c', /^[A-ZА-Я]/.test(hint) ? '#9fe89f' : '#fff', 'center', 0); }); }
    /* ряд у доски. одиннадцать */
    for (i = 0; i < 11; i++) { x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(8 + i * 39, 296, 26, 3); G.spr(x, 'kitchen_s', 0, 24, 9 + i * 39, 256); }
    /* сам стул */
    var on = {}; drop.forEach(function (d) { on[d.p] = d; }); if (slide > 0) { var s = Math.min(1, slide / 1.4), e = s * s * (3 - 2 * s), sw = 120 + (24 - 120) * e, sh = 207 + (42 - 207) * e, sx = 14 + (9 + 11 * 39 - 14) * e, sy = 20 + (256 - 20) * e; x.drawImage(G.img(s >= 1 ? 'kitchen_s' : 'kitchen_all'), Math.round(sx), Math.round(sy), Math.round(sw), Math.round(sh)); }
    else BACK.forEach(function (p) { var d = on[p]; if (!d) return; var a = Math.min(1, (g.t - d.t) / .2); if (g.st !== 'run') a = 1; G.spr(x, 'kitchen', p, 120, 14, Math.round(20 - (1 - a) * (1 - a) * 110)); });
    if (!drop.length && slide === 0) { x.fillStyle = 'rgba(223,232,220,.25)'; x.fillRect(20, 219, 104, 2); }
  }
  g = G.stage(sc, {
    w: 480, h: 306, title: T('BUILD A CHAIR', 'СТУЛ'), lv: [T('EASY', 'ЛЕГКО'), T('NORMAL', 'НОРМ'), T('HARD', 'ЖЕСТЬ')], load: ['board', 'kitchen', 'kitchen_all', 'kitchen_s'],
    ready: function (gg) { begin(gg); table(); }, level: function (gg) { begin(gg); table(); }, start: begin,
    step: function (gg, dt) { if (slide > 0) { slide += dt; if (slide > 2) finish(); return; } if (wait > 0 && wait < 50) { wait -= dt; if (wait <= 0) { wait = 0; next(); G.say(''); } } },
    key: function (gg, k, d, e) { if (!d) return; var c = norm((e.key || '').toUpperCase()); if (ABC.indexOf(c) < 0) { if (PS.ru) { var m = { BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: '\'', Comma: ',', Period: '.' }[k] || (/^Key/.test(k) ? k.slice(3) : ''), i = m ? RK.indexOf(m) : -1; c = i < 0 ? '' : RR[i]; } else c = /^Key/.test(k) ? k.slice(3) : ''; } guess(c); },
    draw: draw
  });
  kb = PS.el('div', 'max-width:486px;margin:5px auto 0;text-align:center;line-height:0'); ABC.split('').forEach(function (c) { var b = PS.el('button', 'font:bold 16px Cour16,\'Courier New\';width:' + (PS.ru ? 41 : 50) + 'px;max-width:11.6%;min-width:0;height:30px;padding:0;margin:1px;touch-action:manipulation', c); b.type = 'button'; b.dataset.c = c; sc.on(b, 'click', function () { this.blur(); if (g.st === 'idle') g.start(); guess(c); }); kb.appendChild(b); }); g.root.insertBefore(kb, PS.$('.gk-say', g.root));
  G.hangTest = { word: function () { return w; }, guess: guess, miss: function () { return miss; } };
};
});
