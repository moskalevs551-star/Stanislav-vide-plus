/* p_1b_fun.js -- buttons for the fun/ folder. static86, 2003
   if it breaks it was kevin
   ---------------------------------------------------------
   PS.S.room = { v, win, clo, lig, cha, r, res, t } */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$;

/* три звука: модем, мама, занято */
PS.init.b1f_modem = function (sc) {
  var cur = null, len = { modem: 9, pickup: 2, busy: 4 };
  $$('[data-snd]').forEach(function (b) { sc.on(b, 'click', function () { if (cur) cur.stop(); A.unlock(); cur = A.sfx(b.dataset.snd, { vol: .3, dur: len[b.dataset.snd] }); }); });
};

/* заказ погоды: помнит один последний заказ */
PS.init.b1f_weather = function (sc) {
  var w = $('#wr'), tb = $('#wt');
  function row() {
    var o = S.flags.b1f_w; if (!o) return; var r = $('#wmy') || document.createElement('tr'), d = new Date(o.t), old = Date.now() - o.t > 864e5; r.id = 'wmy'; r.style.background = '#ffc';
    var dt = PS.ru ? PS.pad(d.getDate()) + '.' + PS.pad(d.getMonth() + 1) + '.' + PS.pad(d.getFullYear() % 100) : PS.pad(d.getMonth() + 1) + '/' + PS.pad(d.getDate()) + '/' + PS.pad(d.getFullYear() % 100);
    r.innerHTML = '<td>' + dt + '</td><td>' + PS.esc(PS.name(T('you', 'вы'))) + '</td><td>' + PS.esc(o.w[PS.ru ? 1 : 0]) + '</td><td>' + (old ? T('filled. go look', 'готово. сходите гляньте') : T('we\'re on it', 'делаем')) + '</td>';
    $('tbody', tb).appendChild(r);
  }
  var en = ['sunny', 'sunny, 1 cloud', 'snow', 'snow, the sticky kind', 'rain (indoor day)', 'fog', 'thunder, no lightning', 'whatever you have the most of'], ru = ['солнечно', 'солнечно, 1 облако', 'снег', 'снег, который лепится', 'дождь (чтоб не выходить)', 'туман', 'гром без молнии', 'чего у вас больше всего'];
  var say = [['We have plenty. Bring a hat.', 'Этого полно. Возьмите кепку.'], ['Good choice. The cloud is on the house.', 'Хороший выбор. Облако за счёт заведения.'], ['Checking the garage.', 'Щас посмотрим в гараже.'], ['We only have the kind that goes down your neck. We\'ll ask around.', 'Есть только то, которое за шиворот. Поспрашиваем.'], ['It\'s Ohio. You didn\'t have to order that.', 'Это Огайо. Дождь можно было не заказывать.'], ['It will be there when you get up. You just won\'t see it come.', 'Утром будет. Как пришёл, вы не увидите.'], ['Dog owners will be billed separately.', 'С владельцев собак отдельная плата.'], ['That\'s Tuesday. You\'re getting a Tuesday.', 'Это вторник. Вам достанется вторник.']];
  row();
  sc.on($('#wb'), 'click', function () {
    var i = $('#w2').selectedIndex, no = 60 + (S.pages.fun_weather || 1); PS.flag('b1f_w', { t: Date.now(), w: [en[i], ru[i]] });
    w.style.display = ''; w.innerHTML = '<b>' + T('ORDER #', 'ЗАКАЗ №') + no + '</b><br>' + PS.esc($('#w2').value) + ', ' + PS.esc($('#w3').value) + ', ' + PS.esc($('#w1').value) + '.<br>' + T.apply(null, say[i]) + '<br>' + T('Please be outside to sign for it.', 'Получать на улице, под роспись.'); row();
  });
};

/* свист: один голос с одного компа */
PS.init.b1f_whistle = function (sc) {
  function show() { var v = S.flags.b1f_wh; if (v === undefined) return; var e = $('#wh' + v), n = [4, 2, 1, 1][v] + 1; e.textContent = n; $('.bar', e.parentNode).style.width = n * 25 + 'px'; $('#whn').textContent = 10; $('#whf').innerHTML = '<i>' + T.apply(null, [['Got it. Prove it.', 'Записал. Докажи.'], ['It\'s OK. Neither can he. Supposedly.', 'Ничего. Он тоже не умеет. Вроде бы.'], ['Sit down after.', 'Потом присядь.'], ['Marv will be happy.', 'Марв обрадуется.']][v]) + '</i>'; }
  show(); var b = $('#whb'); if (b) sc.on(b, 'click', function () { var c = $('input[name=wh]:checked'); if (!c) { PS.win({ sc: sc, title: T('Poll', 'Опрос'), icon: 'info', body: T('Pick one first.', 'Сначала выбери.') }); return; } PS.flag('b1f_wh', +c.value); show(); });
};

/* какая ты комната */
var RQ = {
  win: [['window, one, view of a street', 'окно, одно, вид на улицу'], ['window, one, view of a wall', 'окно, одно, вид на стену'], ['window, one, curtain closed', 'окно, одно, штора закрыта'], ['no window', 'окна нет']],
  clo: [['closet, left of door', 'шкаф, слева от двери'], ['closet, right of door', 'шкаф, справа от двери'], ['clothing, one pile', 'одежда, одна куча'], ['closet, door open', 'шкаф, дверца открыта']],
  lig: [['ceiling light, on', 'свет на потолке, горит'], ['lamp, one, on', 'лампа, одна, горит'], ['light from screen only', 'свет только от экрана'], ['light, always on', 'свет, горит всегда']],
  cha: [['chair, one, facing computer', 'стул, один, к компьютеру'], ['chair, one, facing door', 'стул, один, к двери'], ['chair, one, under clothing', 'стул, один, под одеждой'], ['no chair in use, bed', 'стул не занят, кровать']]
};
var RR = [
  [['THE GARAGE', 'ГАРАЖ'], ['people say theyre just going in u for a second and they come out 3 hrs later w/ a bike. u smell like gas and xmas. everybody trusts u', 'в тебя заходят на секунду а выходят через 3 часа с великом. пахнеш бензином и ёлкой. тебе все доверяют']],
  [['THE LAUNDRY ROOM', 'ПРАЧЕЧНАЯ'], ['warm. kinda loud. u know where every sock is and ur not saying anything', 'тёплая. шумная немного. ты знаеш где все носки и молчиш']],
  [['THE KITCHEN AT 2 AM', 'КУХНЯ В 2 ЧАСА НОЧИ'], ['best one. nobody turns the big light on in u. somebody is always standing there eating cheese and thinking about stuff', 'самая лучшая. большой свет в тебе невключают. всегда ктонибудь стоит ест сыр и думает']],
  [['THE GOOD LIVING ROOM', 'ПАРАДНАЯ ГОСТИНАЯ'], ['nobodys allowed to sit on u. u have a bowl of fake fruit and one of the pears has kevins teeth in it', 'на тебе нельзя сидеть. в тебе стоит ваза с ненастоящими фруктами и на одной груше зубы кевина']],
  [['THE DENTIST WAITING ROOM', 'ПРИЁМНАЯ ЗУБНОГО'], ['ur really nice but people get nervous in u. ur fish are the best part. ur magazines are from 1991. thats when they were good', 'ты очень хорошая но в тебе все нервничают. рыбки лучше всего. журналы 1991 года. тогда они были нормальные']],
  [['THE GUEST ROOM', 'КОМНАТА ДЛЯ ГОСТЕЙ'], ['u have the exercise bike and the wrapping paper and one time a guest. bed always made tho', 'в тебе велотренажёр и подарочная бумага и один раз был гость. зато кровать всегда застелена']],
  [['THE BASEMENT', 'ПОДВАЛ'], ['nice in the summer. ur where the good couch went. when theres a tornado everybody likes u all of a sudden', 'летом в тебе хорошо. туда унесли нормальный диван. когда торнадо тебя сразу все любят']],
  [['THE BATHROOM AT A PARTY', 'ВАННАЯ НА ДНЕ РОЖДЕНИЯ'], ['always a line. somebody cried in u and felt better. somebody else looked in ur cabinet', 'к тебе всегда очередь. ктото в тебе поплакал и ему стало легче. а ктото лазил в шкафчик']],
  [['A CLOSET', 'ШКАФ'], ['ur not even a room lol. sorry. kevin got this too', 'ты даже не комната лол. извини. у кевина тоже так']]
];
PS.init.b1f_room = function (sc) {
  var r = $('#rr');
  function show() {
    var o = S.room; if (!o) return; var x = RR[o.r]; r.style.display = '';
    r.innerHTML = '<div class="c"><b class="big">' + T('u are ', 'ты ') + T.apply(null, x[0]) + '!!</b></div><p style="margin:6px 0">' + T.apply(null, x[1]) + '</p>';
  }
  if (S.room) { S.room.v.forEach(function (v, i) { var e = $$('input[name=q' + (i + 1) + ']')[v]; if (e) e.checked = true; }); show(); }
  sc.on($('#rb'), 'click', function () {
    var v = [1, 2, 3, 4].map(function (i) { var c = $('input[name=q' + i + ']:checked'); return c ? +c.value : -1; });
    if (v.indexOf(-1) >= 0) { PS.win({ sc: sc, title: T('quiz', 'тест'), icon: 'info', body: T('u skipped number ', 'ты пропустил номер ') + (v.indexOf(-1) + 1) }); return; }
      var n = (v[0] + v[1] * 2 + v[2] * 3 + v[3] * 5) % 9; S.room = { v: v, win: RQ.win[v[0]], clo: RQ.clo[v[1]], lig: RQ.lig[v[2]], cha: RQ.cha[v[3]], r: n, res: RR[n][0], t: Date.now() }; PS.save(); show();
  });
};
})();
