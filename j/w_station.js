/* w_station.js -- cable 5, 10/18/2003, 8:40 to 9:25 pm. camcorder, nightshot. static86
   the walk is 21 pictures. it ends at the back of the sun
   ---------------------------------------------------------------
   карта прогулки. до «END OF WALK» снимал и подписывал Рай. дальше он не ходил, а стрелка вперёд работает.
   у вешалки разуваются. шаги потом в носках, а за спиной в ботинках. часы на снимках ниже солнца стоят: 11:41 */
(function () {
'use strict';
var PS = window.PS, S = PS.S, T = PS.t, M;
var SHOE = ['w_shoe1', 'w_shoe2', 'w_shoe3', 'w_shoe4'], SOCK = ['w_sock1', 'w_sock2', 'w_sock3', 'w_sock4'], WOOD = ['w_stair1', 'w_stair2', 'w_stair3', 'w_stair4', 'w_stair5'];
var NUM = [['one', 'один'], ['two', 'два'], ['three', 'три'], ['four', 'четыре'], ['five', 'пять'], ['six', 'шесть'], ['seven', 'семь'], ['eight', 'восемь'], ['nine', 'девять'], ['ten', 'десять'], ['eleven', 'одиннадцать'], ['twelve', 'двенадцать'], ['thirteen', 'тринадцать']];
function calm() { return !!S.flags.calm; }
function at(g, ms, fn) { var w = g.s.at, s = g.s; g.sc.to(function () { if (g.s === s && g.s.at === w && !g.dead) fn(); }, ms); }
/* кто-то идёт в ботинках: n шагов, громкость от a до b */
function boots(g, n, a, b, pan, low, gap) { for (var i = 0; i < n; i++) (function (i) { g.sc.to(function () { g.sfx(SHOE[i % 4], { vol: a + (b - a) * i / Math.max(1, n - 1), pan: pan, low: low, rate: .9 }); }, i * (gap || 560)); })(i); }

/* ---- двенадцать ячеек под снимком ---- */
function cubs() {
  var b = PS.$('#wcubs'); if (!b) return; var h = '<tr>', i, m = S.flags.walk_cub;
  for (i = 1; i <= 12; i++) h += '<td width="44" height="34" align="center" valign="top" class="s">' + i + (i === 12 && m === 1 ? '<br><b>' + T('yours', 'твои') + '</b>' : '') + '</td>' + (i === 6 ? '</tr><tr>' : '');
  b.innerHTML = h + '</tr>';
}
function leave(g) {
  if (g.f.shoes) { g.say(g.f.follow ? ['The last one is empty.', 'Последняя пустая.'] : ['Mine are in the last one.', 'Мои в последней.']); return; }
  g.f.shoes = 1; M.step = SOCK; g.sfx('thud_two', { vol: .5 }); S.flags.walk_cub = 1; PS.save(); cubs(); g.say(['Kid size. Everybody left theirs on the floor. Mine fit in the last one.', 'Детский размер. Остальные поставили свои на пол. Мои влезли в последнюю.']);
}
/* ---- ступени ---- */
function down(i) {
  var n = { img: 's' + (i + 1), step: WOOD, txt: NUM[i], amb: { hum: 0, studio_empty_large: 0, w_low: .06 + i * .012 }, torch: function (g) { return g.f.shut ? .5 : .85; }, dark: function (g) { return g.f.shut ? .95 : .3; }, go: { f: i < 12 ? 'd' + (i + 2) : 'low1', b: i ? 'd' + i : function (g) { return g.f.shut ? 'up' : 'top'; } } };
  if (i > 0) n.go.b = function (g) { return g.f.shut ? 'up' : 'd' + i; };
  if (i === 4) n.on = function (g) { if (g.f.shut || g.f.b5) return; g.f.b5 = 1; at(g, 1500, function () { boots(g, 6, .10, .24, .1, 800, 620); }); };      // наверху подошли к двери
  if (i === 6) n.on = function (g) { if (g.f.shut || g.f.b7) return; g.f.b7 = 1; at(g, 1700, function () { g.sfx('w_stair3', { vol: .26, low: 1100, pan: .1 }); }); };   // и на первую ступень
  if (i === 8) n.on = function (g) {
    if (g.f.shut) return; g.quiet(.8); g.sc.to(function () { g.hold(5600); }, 420);
    at(g, 2600, function () { g.f.shut = 1; PS.save(); g.jolt = calm() ? 0 : 16; if (calm()) g.sfx('w_slam', { vol: .12, low: 600 }); else { g.sfx('w_slam', { vol: .85, rate: .9 }); g.sfx('boom', { vol: .55 }); } g.sc.to(function () { g.jolt = 0; }, 460); });
    at(g, 6200, function () { g.am = {}; PS.au.ambient('w_low', .16, 3); g.am = { w_low: .16 }; });
  };
  if (i === 12) n.txt = ['thirteen\nthis ones newer', 'тринадцать\nэта поновее'];
  return n;
}
/* ---- наверх: ступени не кончаются ---- */
function uptxt(g) { var n = g.f.up || 0; return n < 1 ? null : n <= 13 ? NUM[n - 1] : [String(n), String(n)]; }

var LOW = { hum: 0, studio_empty_large: 0, w_low: .2 }, N = {
  lot: { img: 'lot', torch: 0, dark: .1, amb: { hum: 0, w_night: .25 }, txt: ["Channel 5. I have a key because I sweep here Saturdays. This isn't sweeping.", 'Пятый канал. Ключ у меня есть, я тут по субботам подметаю. Сейчас я не подметаю.'], go: { f: 'door', l: 'wall' } },
  wall: { img: 'wall', torch: 0, dark: .1, amb: { hum: .04, w_night: .2 }, txt: ["Every wire in town goes into this wall. Tyler touched it. Tyler is fine.", 'В эту стену входят все провода города. Тайлер её потрогал. Тайлер в норме.'], go: { r: 'lot', b: 'lot' } },
  door: { img: 'door', torch: 0, dark: .12, amb: { hum: .06, w_night: .16 }, txt: ["It was open. I've got the key in my hand and it was open.", 'Открыто. Стою с ключом в руке, а тут открыто.'], go: { f: 'recep', b: 'lot' } },
  recep: { img: 'recep', txt: ['Front room. Ashley has me by the sleeve. She says she doesn\'t.', 'Прихожая. Эшли держит меня за рукав. Говорит, что не держит.'], go: { f: 'long', l: 'chairs', b: 'door' } },
  chairs: { img: 'chairs', txt: ['Folding chairs, for the parents. They watched on a monitor from here. Twenty feet away.', 'Складные стулья, для родителей. Они смотрели отсюда, по монитору. Шесть метров.'], go: { b: 'recep', r: 'recep' }, hs: [{ r: [.5, .12, .4, .28], sfx: 'chair_concrete', vol: .35, say: ['Jess moved one. Then she put it back exactly.', 'Джесс сдвинула один. Потом поставила ровно на место.'] }] },
  long: { img: 'long', txt: ['Control. Marv keeps tapes on the beer fridge and the beer in the tape cabinet.', 'Аппаратная. Кассеты у Марва на пивном холодильнике, а пиво в шкафу для кассет.'], go: { f: 'desk', l: 'office', r: 'relay', b: 'recep' } },
  office: { img: 'office', torch: .95, txt: ['The phone is on the floor. None of us touched it.', 'Телефон на полу. Никто из нас его не трогал.'], go: { b: 'long', r: 'long' }, hs: [{ r: [.5, .72, .36, .26], run: function (g) { g.sfx('pickup', { vol: .4 }); g.say(["There's no tone.", 'Гудка нет.']); at(g, 2200, function () { g.sfx('breath_vent', { vol: .16, low: 1600, dur: 4 }); }); at(g, 6400, function () { g.say(["There's no tone. It's just open.", 'Гудка нет. Просто линия открыта.']); }); } }] },
  desk: { img: 'desk', txt: ["Eight inputs, three cameras. Seven isn't plugged into anything.", 'Восемь входов, три камеры. В седьмой ничего не воткнуто.'], go: { b: 'long', r: 'relay' }, hs: [{ r: [.32, .38, .4, .24], sfx: 'click', say: ["Seven has its light on.", 'На седьмом горит лампочка.'] }] },
  relay: { img: 'relay', amb: { hum: .16 }, txt: ["The racks. It's louder than it should be with nobody watching.", 'Стойки. Гудит громче, чем надо, когда никто не смотрит.'], go: { f: 'wire', b: 'long' } },
  wire: { img: 'wire', amb: { hum: .2 }, go: { f: 'reels', l: 'cab', b: 'relay' } },
  cab: { img: 'cab', amb: { hum: .26 }, txt: ["There's a fan going in there. Marv says there's no fan.", 'Там крутится вентилятор. Марв говорит, вентилятора там нет.'], go: { b: 'wire', r: 'wire' } },
  reels: { img: 'reels', amb: { hum: .14 }, txt: ['Tyler is singing the song. Nobody asked him to.', 'Тайлер поёт ту песню. Его не просили.'], go: { f: 'hooks', l: 'spk', b: 'wire' } },
  spk: { img: 'spk', amb: { hum: .1 }, go: { b: 'reels', r: 'reels' }, hs: [{ r: [.1, .4, .85, .5], sfx: 'studio_neon_on', vol: .3, say: ["Don't touch that. I said it to Tyler and I'm saying it to you.", 'Не трогай. Тайлеру я сказал и тебе говорю.'] }] },
  hooks: { img: 'hooks', amb: { hum: .05, studio_empty_large: .12 }, torch: .7, txt: function (g) { return g.f.shoes ? (g.f.follow ? ['The last one is empty.', 'Последняя пустая.'] : null) : g.f.nag ? ['Shoes.', 'Обувь.'] : ["The hooks, and under them the shoes. Twelve cubbies. Socks only past here, Marv paints the floor himself.", 'Вешалка, под ней обувь. Двенадцать ячеек. Дальше только в носках, пол Марв красит сам.']; },
    go: { f: function (g) { if (!g.f.shoes) g.f.nag = 1; return g.f.shoes ? 'stud1' : 'hooks'; }, b: 'reels' }, hs: [{ r: [.06, .62, .38, .34], run: leave }, { r: [.36, .44, .46, .3], run: leave }] },
  stud1: { img: 'stud1', txt: ["Studio A. It's smaller than on TV. Everything in here is.", 'Студия А. По телевизору она больше. Тут всё меньше, чем по телевизору.'], go: { f: 'stud2', l: 'stud3', r: 'stud4', b: 'hooks' } },
  stud3: { img: 'stud3', txt: ['Cable. That was my job, holding that.', 'Кабель. Я его держал, это была моя работа.'], go: { b: 'stud1', r: 'stud1' } },
  stud4: { img: 'stud4', txt: ["Marks on the floor for the chairs. I counted eleven. Tyler was standing on one, so twelve.", 'Метки на полу, под стулья. Я насчитал одиннадцать. На одной стоял Тайлер, значит, двенадцать.'], go: { b: 'stud1', l: 'stud1' } },
  stud2: { img: 'stud2', txt: ['Everybody is behind me.', 'Все сзади меня.'], go: { f: 'curt', b: 'stud1' }, on: function (g) { if (g.f.follow) return; at(g, 2600, function () { g.f.follow = 1; g.sc.to(function () { g.hold(4200); }, 0); boots(g, 6, .1, .5, -.5, 2400, 600); }); at(g, 7400, function () { g.say(["Everybody's shoes are in the hallway.", 'Обувь у всех осталась в коридоре.']); }); } },
  curt: { img: 'curt', txt: ["The set. The sun is on the left. It's plywood.", 'Декорация. Слева солнце. Оно фанерное.'], go: { f: 'flats', b: 'stud2' } },
  flats: { img: 'flats', amb: { studio_empty_large: .08 }, txt: ['Behind it. This is the back of the sun. It says THIS SIDE OUT.', 'За декорацией. Это солнце, вид сзади. Написано THIS SIDE OUT, «этой стороной наружу».'], go: { f: 'ropes', b: 'curt' } },
  ropes: { img: 'ropes', amb: { studio_empty_large: .06 }, txt: ["That's the back wall. There's nothing back here. It's 9:25 and Mike is honking.\n\nEND OF WALK", 'Это задняя стена. Тут ничего нет. Время 9:25, Майк сигналит.\n\nКОНЕЦ ПРОГУЛКИ'], go: { f: 'top', b: 'flats' } },
  /* дальше никто не снимал */
  top: { img: 'top', amb: { hum: 0, studio_empty_large: 0 }, torch: .8, dark: .5, go: { f: 'd1', b: 'ropes' }, on: function (g) { g.quiet(.3); } },
  low1: { img: 'low1', amb: LOW, torch: .5, go: { f: 'low2', l: 'tank', b: 'up' } },
  tank: { img: 'tank', amb: LOW, torch: .5, go: { b: 'low1', r: 'low1' } },
  low2: { img: 'low2', amb: LOW, torch: .5, go: { f: 'sand', b: 'low1' } },
  sand: { img: 'sand', amb: LOW, torch: .5, go: { f: 'low3', b: 'low2' } },
  low3: { img: 'low3', amb: LOW, torch: .6, go: { f: 'low5', b: 'sand' }, on: function (g) { at(g, 1900, function () { boots(g, 4, .26, .14, 0, 1100, 620); }); } },
  low5: { img: 'low5', amb: LOW, torch: .6, go: { f: 'low4', b: 'low3' } },
  low4: { img: 'low4', amb: { hum: 0, studio_empty_large: 0, w_low: .1 }, torch: .7, txt: ['almost', 'почти'], go: { f: 'low6', b: 'low5' } },
  low6: { img: 'low6', amb: { hum: 0, studio_empty_large: 0, w_low: .04 }, torch: .8, dark: .4, go: { f: 'last', b: 'low4' } },
  last: { img: function (g) { return g.f.off ? 'last' : 'lastR'; }, torch: 0, dark: function (g) { return g.f.off ? 1 : 0; }, amb: { hum: .1, studio_empty_large: 0, w_low: 0 }, go: { b: 'low6' }, on: function (g) { g.f.wait = 0; },
    hs: [{ r: [.38, .34, .2, .46], run: function (g) {
      if (!g.f.knob) { g.f.knob = 1; g.say(['there isnt a lock on it', 'на ней нет замка']); return; }
      g.quiet(.6); g.sfx('w_sdoor', { vol: .4, dur: 1.9 }); g.sc.to(function () { g.hold(20000); }, 30); g.say('');
      at(g, 2100, function () { g.f.off = 1; g.sfx('w_off', { vol: .5 }); });
      at(g, 5200, function () { g.sfx('chair_concrete', { vol: .3, pan: -.4 }); });
      /* темно. и все захлопали */
      at(g, 8600, function () { g.clap = g.sfx('w_clap', { vol: calm() ? .1 : .85, low: calm() ? 900 : 0 }); });
      at(g, 11800, function () { if (g.clap) g.clap.stop(); });
      at(g, 13600, function () { g.end('open'); });
    } }] },
  up: { img: 'up', amb: LOW, torch: .6, go: { f: 'upl', b: 'low1' }, on: function (g) { g.f.up = 0; } },
  upl: { img: 'upl', amb: { hum: 0, studio_empty_large: 0, w_low: function (g) { return Math.max(0, .18 - (g.f.up || 0) * .008); } }, step: WOOD, torch: function (g) { return Math.max(.34, .8 - (g.f.up || 0) * .018); }, dark: .9, txt: uptxt, go: { f: function (g) { return (g.f.up || 0) >= 26 ? 'low1' : 'upl'; }, b: 'low1' } }
};
for (var i = 0; i < 13; i++) N['d' + (i + 1)] = down(i);
['chairs', 'recep', 'long', 'office', 'desk', 'relay', 'wire', 'cab', 'reels', 'spk'].forEach(function (k) { if (N[k].torch == null) N[k].torch = .72; });

var CLK = { lot: '8:38', wall: '8:39', door: '8:40', recep: '8:41', chairs: '8:44', long: '8:47', office: '8:49', desk: '8:52', relay: '8:55', wire: '8:56', cab: '8:58', reels: '9:01', spk: '9:02', hooks: '9:05', stud1: '9:08', stud3: '9:10', stud4: '9:13', stud2: '9:17', curt: '9:20', flats: '9:23', ropes: '9:25' };
M = (PS.walks = PS.walks || {}).station = {
  dir: 'walk/station/', start: 'lot', steps: 2, stepv: .3, amb: { hum: .08 }, torch: .75, echo: 0, look: { grain: .16, vig: .6, sway: 1.2, dark: .8 }, nodes: N,
  stamp: function (g) { var c = CLK[g.s.at]; return c ? c + ' PM  10.18.03' : '11:41 AM'; },
  move: function (g, from, to, dir) {
    M.f = g.f; M.steps = /^(d\d|upl|top)/.test(to) ? 1 : 2; M.step = g.f.shoes ? SOCK : SHOE;
    if (to === 'upl') g.f.up = from === 'upl' ? (g.f.up || 0) + 1 : 1;
    /* в носках, а сзади в ботинках */
    g.echo = 0; if (g.f.follow && !calm() && /^(stud|curt|flats|low)/.test(to) && Math.random() < .4) g.sc.to(function () { g.sfx(SHOE[PS.ri(0, 3)], { vol: .2, pan: PS.rand(-.6, .6), low: 1500, rate: .88 }); }, 1250);
    if (to === 'door' && from === 'recep' && g.f.shoes) g.sc.to(function () { g.end('home'); }, 1500);
  },
  reset: function (g) { M.f = g.f; M.step = g.f.shoes ? SOCK : SHOE; if (!S.flags.walk_station) S.flags.walk_cub = g.f.shoes ? 1 : 0; cubs(); },
  done: function (g, id) { S.flags.walk_shoes = 1; S.flags.walk_cub = id === 'home' ? 2 : 1; PS.save(); g.sc.to(cubs, 3200); },
  tick: function (g) {
    if (g.s.at !== 'last' || g.f.off) return; g.f.wait = (g.f.wait || 0) + 1;                    // сидит и дверь не открывает
    if (g.f.wait === 24) g.sfx('w_five', { vol: .22, low: 900 });
    if (g.f.wait === 45) g.end('sit');
  },
  ends: {
    home: ["Mike dropped me off at 10:05. I was in my socks.\nMy shoes weren't in the last one.", 'Майк высадил меня в 10:05. Я был в носках.\nВ последней ячейке моих ботинок не оказалось.'],
    open: ['Red means we sit down.\u00a0 After you.', 'Горит красная, значит, садимся.\u00a0 Только после вас.'],
    sit: ['ok good. now u know the whole game\ndont say anything', 'ну вот. теперь ты знаеш всю игру\nтолько молчи']
  }
};
})();
