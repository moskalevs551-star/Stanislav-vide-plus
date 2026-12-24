/* p_2i.js: harlow police, the report lookup. L.M. types the cards in when she has time */
(function () {
'use strict';
var PS = window.PS, A = PS.au, T = PS.t, $ = PS.$;
/* номер: [что, чем кончилось, приписка] по-английски и по-русски */
var C = {
  '03-1103': [['NOISE, TROMBONE', 'CLOSED', 'It was a scale.'], ['ШУМ, ТРОМБОН', 'ЗАКРЫТО', 'Это была гамма.']],
  '03-1104': [['LAWN, NO SHIRT', 'CLOSED', 'There is no law. Officer looked.'], ['ГАЗОН, БЕЗ РУБАШКИ', 'ЗАКРЫТО', 'Такого закона нет. Патрульный искал.']],
  '03-1106': [['LOCKOUT', 'CLOSED', 'One (1) screen, owed to the lady next door.'], ['ЗАХЛОПНУЛАСЬ ДВЕРЬ', 'ЗАКРЫТО', 'Должны соседке одну (1) сетку на окно.']],
  '03-1108': [['MOWER IN ROADWAY', 'WARNING', 'Operator asked did he need a license for it. Officer is finding out.'], ['ГАЗОНОКОСИЛКА НА ДОРОГЕ', 'ПРЕДУПРЕЖДЕНИЕ', 'Водитель спросил, нужны ли на неё права. Выясняем.']],
  '03-1109': [['GOOSE', 'OPEN', 'It came back for the blanket.'], ['ГУСЬ', 'ОТКРЫТО', 'Вернулся за одеялом.']],
  '02-1207': [['THEFT, DEER, ONE', 'OPEN', 'Maple St., from garage. Rope left.'], ['КРАЖА, ОЛЕНЬ, ОДИН', 'ОТКРЫТО', 'Мейпл-стрит, из гаража. Верёвку оставили.']],
  '02-1104': [['YARD SIGNS, TWO', 'CLOSED', 'Suspect is a beagle.'], ['ПЛАКАТЫ С ГАЗОНА, ДВА', 'ЗАКРЫТО', 'Подозреваемый бигль.']],
  '84-0716': [['STOLEN AUTO, BUICK', 'OPEN', 'Keys were in it. So was lunch.'], ['УГОН, «БЬЮИК»', 'ОТКРЫТО', 'Ключи были внутри. Обед тоже.']],
  '95-0422': [['SHED', 'OPEN', 'Owner went in for coffee. The slab is still there.'], ['САРАЙ', 'ОТКРЫТО', 'Хозяин ушёл пить кофе. Фундамент на месте.']]
};
var G = { '93-1113': 'case/1993/index.html', '03-1110': 'case/2003/index.html', '01-0507': 'case/2003/0507.html', '19-0611': 'case/2019/index.html' };
/* скучные карточки: на любой другой день одна и та же */
var M = [
  [['DOG BARKING', 'CLOSED', 'Dog spoken to.'], ['ЛАЙ СОБАКИ', 'ЗАКРЫТО', 'С собакой поговорили.']],
  [['MAILBOX, BASEBALL BAT', 'CLOSED', 'Three brothers. Their mother brought them in.'], ['ПОЧТОВЫЙ ЯЩИК, БИТА', 'ЗАКРЫТО', 'Три брата. Привела их мать.']],
  [['WALLET, FOUND', 'CLOSED', 'Returned. $4 and a coupon.'], ['НАЙДЕН КОШЕЛЁК', 'ЗАКРЫТО', 'Вернули. $4 и купон.']],
  [['FENDER BENDER, GROCERY LOT', 'CLOSED', 'Both say they were parked.'], ['МЕЛКОЕ ДТП, СТОЯНКА У МАГАЗИНА', 'ЗАКРЫТО', 'Оба говорят, что стояли.']],
  [['LOUD MUSIC', 'CLOSED', 'Polka. Turned down to medium.'], ['ГРОМКАЯ МУЗЫКА', 'ЗАКРЫТО', 'Полька. Сделали средне.']],
  [['TREE LIMB ON CAR', 'CLOSED', 'Not a crime. Tree is sorry.'], ['ВЕТКА УПАЛА НА МАШИНУ', 'ЗАКРЫТО', 'Не преступление. Дереву жаль.']],
  [['SUSPICIOUS VEHICLE', 'CLOSED', 'Man eating a sandwich.'], ['ПОДОЗРИТЕЛЬНАЯ МАШИНА', 'ЗАКРЫТО', 'Мужчина ел бутерброд.']],
  [['LAWN ORNAMENT, MISSING', 'CLOSED', 'It was behind the bush.'], ['ПРОПАЛА ФИГУРКА С ГАЗОНА', 'ЗАКРЫТО', 'Стояла за кустом.']],
  [['RACCOON IN KITCHEN', 'CLOSED', 'Left the way it came. Took the bread.'], ['ЕНОТ НА КУХНЕ', 'ЗАКРЫТО', 'Ушёл, как пришёл. Унёс хлеб.']],
  [['PROPERTY LINE', 'OPEN', 'Since 1958.'], ['ГРАНИЦА УЧАСТКА', 'ОТКРЫТО', 'С 1958 года.']],
  [['FIREWORKS', 'CLOSED', 'Officer watched the last two.'], ['ФЕЙЕРВЕРК', 'ЗАКРЫТО', 'Два последних патрульный досмотрел.']],
  [['REPORT WITHDRAWN', 'CLOSED', 'They made up.'], ['ЗАЯВЛЕНИЕ ЗАБРАЛИ', 'ЗАКРЫТО', 'Помирились.']]
];
var DM = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
PS.init.i2_police = function (sc) {
  var f = $('#i2f'), q = $('#i2q'), o = $('#i2o'), busy = 0; if (!f) return;
  function card(n, c) { return T('NO. ', '№ ') + n + '<br>' + T('TYPE: ', 'ЧТО: ') + c[0] + '<br>' + T('STATUS: ', 'СОСТОЯНИЕ: ') + c[1] + '<br>' + T('NOTE: ', 'ПРИПИСКА: ') + c[2]; }
  function find(v) {
    var m = v.match(/^(\d\d)-?(\d\d)(\d\d)$/), k = PS.ru ? 1 : 0, n, y, mo, d, h;
    if (!m) return T('That is not a report number. Two numbers, a dash, four numbers. It\'s on the pink slip.', 'Это не номер дела. Две цифры, чёрточка, четыре цифры. Он на розовом листке.');
    n = m[1] + '-' + m[2] + m[3]; y = +m[1]; mo = +m[2]; d = +m[3];
    if (G[n]) { busy = 1; sc.to(function () { busy = 0; PS.go(PS.lr + G[n]); }, 900); return T('1 record. Opening...', 'Запись одна. Открываю...'); }
    if (C[n]) return card(n, C[n][k]);
    if (mo < 1 || mo > 12 || d < 1 || d > DM[mo - 1]) return T('No such number. Check the slip again. Sevens and ones, usually.', 'Такого номера нет. Посмотрите на листок ещё раз. Обычно путают семёрку с единицей.');
    if (y < 27 && (y > 3 || (y === 3 && mo * 100 + d > 1109))) return T('That number hasn\'t been used yet.', 'Этот номер ещё не использован.');
    if (y > 26 && y < 80) return T('Before 1980 they\'re in boxes under the firehouse stairs. Bring a flashlight and a sandwich.', 'До 1980 года всё лежит в коробках под лестницей у пожарных. Приходите с фонариком и бутербродом.');
    h = (y * 31 + mo * 7 + d * 13) % (M.length + 4);
    return h < M.length ? card(n, M[h][k]) : T('No report that day. It does happen.', 'В этот день дел не было. Так бывает.');
  }
  sc.on($('#i2hs'), 'click', function () {
    var on = $('#i2all').checked; PS.agree('police', ['All members of household are listed above', 'Все жильцы дома перечислены выше'], on ? ['checked', 'галочка стоит'] : ['unchecked', 'галочка снята'], on);
    $('#i2hb').style.display = 'none'; $('#i2hk').style.display = '';
  });
  sc.on(f, 'submit', function (e) {
    e.preventDefault(); if (busy) return; var v = q.value.trim(); if (!v) return;
    A.sfx('hdd', { vol: .25, dur: .9 }); o.textContent = T('Looking...', 'Ищу...'); busy = 1; sc.to(function () { busy = 0; o.innerHTML = find(v); }, 700);
  });
};
})();
