/* tv.js -- our tv on the web. static86, 2003
   the capture card runs in the living room. when somebody turns the knob here it turns there. sorry dad
   channels keep going when you are not on them. that part i did not write, tv is just like that */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$, pad = PS.pad, ri = PS.ri, rand = PS.rand;
var W = 400, H = 300;
PS.init.tv2 = function (sc) {
  var c = $('#tv'); if (!c) return; c.width = W; c.height = H;
  var x = c.getContext('2d'), o = document.createElement('canvas'), g = o.getContext('2d'); o.width = W; o.height = H;
  var ch = 3, on = 1, tuned = 0, last = 0, T0 = {}, M = {}, typed = '', th = 0, snd = [], shot = -1, cap = null, capT = 0, bump = 0, red = 0, face = null, hz = 1, NS = -1, nb = 3, nv = null,   /* иногда вместо канала попадается пустой синий сигнал */
     ohio = PS.ohio();
  sc.iv(function () { ohio = PS.ohio(); }, 1000);
  function im(n) { if (!M[n]) { M[n] = new Image(); M[n].src = PS.root + 'img/' + n + (/\.\w+$/.test(n) ? '' : '.jpg'); } return M[n]; }
  function ok(i) { return i.complete && i.naturalWidth > 0; }
  /* рисование: всё на 400x300 */
  function bg(k) { g.fillStyle = k; g.fillRect(0, 0, W, H); }
  function pic(n, z, dx, dy, a) { var i = im(n.indexOf('/') < 0 ? 'tv/' + n : n); if (!ok(i)) return; z = z || 1; g.globalAlpha = a == null ? 1 : a; g.drawImage(i, W / 2 - W / 2 * z + (dx || 0), H / 2 - H / 2 * z + (dy || 0), W * z, H * z); g.globalAlpha = 1; }
  function txt(s, X, y, z, col, al, f, bk) { g.font = 'bold ' + z + 'px ' + (f || 'Hlv16,Arial,sans-serif'); g.textAlign = al || 'center'; String(s).split('\n').forEach(function (l, i) { var yy = y + i * z * 1.32; if (bk !== 0) { g.fillStyle = '#000'; g.fillText(l, X + 2, yy + 2); } g.fillStyle = col || '#fff'; g.fillText(l, X, yy); }); }
  function mono(s, X, y, z, col, al) { txt(s, X, y, z, col, al || 'left', 'Cour16,"Courier New",monospace', 0); }
  function bar(y, h, k) { g.fillStyle = k; g.fillRect(0, y, W, h); }
  function low(a, b, k) { bar(222, 24, k || '#8a1010'); txt(a, 14, 240, 16, '#fff', 'left', 0, 0); bar(246, 26, '#101a3a'); txt(b, 14, 264, 14, '#ffe28a', 'left', 0, 0); }
  function s(n, q) { snd.push(A.sfx(n, q)); }
  function say(v, en, ru, sec) { cap = T(en, ru); capT = performance.now() + (sec || 5) * 1000; if (v) s('tvv_' + v, { vol: .5, low: 5200 }); }
  function bug(t) { txt(t, 386, 24, 13, '#d8dce8', 'right'); }
  var sunny = PS.depth() >= 2, CC = function (n) { return function () { say.apply(null, n); }; };
  var days = T(['MON', 'TUE', 'WED', 'THU', 'FRI'], ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ']);

  /* ---------- программы: [секунд, картинка, что при начале] ---------- */
  var P = {
    2: { bed: null, L: [
      [11, function () { bg('#0c2a6c'); bar(0, 40, '#17459c'); txt(T('LAKESHORE WEATHER', 'ПОГОДА НА ОЗЕРЕ'), 14, 27, 18, '#ffe14a', 'left'); [[T('HARLOW', 'ХАРЛОУ'), 41], [T('SANDUSKY', 'САНДАСКИ'), 42], [T('HURON', 'ГУРОН'), 41], [T('TOLEDO', 'ТОЛИДО'), 38], [T('YOUR ROOM', 'ВАША КОМНАТА'), 68]].forEach(function (r, i) { txt(r[0], 24, 78 + i * 34, 18, '#fff', 'left'); txt(r[1] + '°', 374, 78 + i * 34, 18, '#8fd0ff', 'right'); }); }, CC(['weather_chilly', 'And here comes our weather report. Mostly cloudy in some of the coming days, and highs in the low seventies, but still a little chilly at night.', 'А вот и погода. Местами облачно, днём чуть за двадцать, но по ночам всё ещё прохладно.', 10])],
      [8, function (t) { pic('lake', 1.02 + t * .004); low(T('LAKE ERIE', 'ОЗЕРО ЭРИ'), T('waves 1 foot. same foot as yesterday', 'волна 30 см. та же, что вчера'), '#17459c'); }],
      [9, function (t) { pic('main', 1.08 - t * .004); low(T('LIVE: MAIN STREET', 'ПРЯМОЙ ЭФИР: ГЛАВНАЯ УЛИЦА'), '19°', '#17459c'); }, CC(['weather_hot', 'By the way, the weather is hot today.', 'Кстати, сегодня жарко.', 4])],
      [12, function (t) { bg('#0c2a6c'); bar(0, 40, '#17459c'); txt(T('THE NEXT FEW DAYS', 'БЛИЖАЙШИЕ ДНИ'), 14, 27, 18, '#ffe14a', 'left'); days.forEach(function (d, i) { if (t < 1 + i * 1.1) return; var X = 40 + i * 80; g.strokeStyle = '#5a86d8'; g.strokeRect(X - 36.5, 60.5, 73, 170); txt(d, X, 84, 16); if (sunny) { g.fillStyle = '#ffd83a'; g.beginPath(); g.arc(X, 126, 17, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(X + 9, 138, 15, 7, 0, 0, 7); g.fill(); txt('72', X, 186, 20, '#8fd0ff'); txt(T('sunny,\none cloud', 'солнце,\n1 облако'), X, 205, 11, '#fff', 'center', 0, 0); } else { g.fillStyle = '#aab4c8'; g.beginPath(); g.ellipse(X, 128, 25, 11, 0, 0, 7); g.ellipse(X - 6, 119, 14, 12, 0, 0, 7); g.fill(); txt([44, 43, 43, 41, 38][i], X, 186, 20, '#8fd0ff'); txt(T(['cloudy', 'cloudy', 'cloudy', 'cloudy', 'Friday'], ['облачно', 'облачно', 'облачно', 'облачно', 'пятница'])[i], X, 212, 12, '#fff', 'center', 0, 0); } }); }],
      [7, function (t) { pic('road', 1 + t * .01); low(T('OVERNIGHT', 'НОЧЬЮ'), T('dark, then darker toward the lake', 'темно, у озера темнее'), '#17459c'); }]] },
    3: { bed: null, L: [
      [6, function () { bg('#b01818'); txt(T('CARTOONS', 'МУЛЬТИКИ'), 200, 130, 46, '#ffd83a'); txt(T('today: THE DOG', 'сегодня: СОБАКА'), 200, 178, 20); }],
      [5, function () { bg('#111'); txt(T('PART ONE', 'ЧАСТЬ ПЕРВАЯ'), 200, 130, 26); txt(T('he runs', 'она бежит'), 200, 168, 18, '#ccc'); }],
      [17, function (t) { dog(t, 1, 1); }],
      [5, function () { bg('#111'); txt(T('PART TWO', 'ЧАСТЬ ВТОРАЯ'), 200, 130, 26); txt(T('he is still running', 'она ещё бежит'), 200, 168, 18, '#ccc'); }],
      [21, function (t) { dog(t + 40, 1.35, t > 14 ? 1 - (t - 14) / 7 : 1); }],
      [5, function () { bg('#111'); txt(T('PART THREE', 'ЧАСТЬ ТРЕТЬЯ'), 200, 150, 26); }],
      [19, function (t) { road(t + 90, 1.6); }, function () { snd.forEach(function (h) { h.stop(); }); s('wind', { vol: .3, dur: 18 }); }],
      [6, function () { bg('#111'); txt(T('THE END', 'КОНЕЦ'), 200, 140, 30); txt(T('he is fine', 'с ней всё хорошо'), 200, 180, 15, '#999'); }, function () { hz = 1; bed(3); }]] },
    4: { bed: null, L: [
      [7, function (t) { pic('ctrl', 1 + t * .008); low(T('NEWS 4', 'НОВОСТИ 4'), T('the police blotter', 'полицейская сводка')); }, CC(['everybody_waiting', "And now, the police blotter. Everybody's been waiting for this.", 'А теперь полицейская сводка. Все её очень ждали.', 5])],
      [8, function (t) { pic('dlot', 1.02 + t * .005); low(T('MOP BUCKET STOLEN', 'УКРАДЕНО ВЕДРО'), T('Third Street. no suspects, one bucket', 'Третья улица. подозреваемых ноль, ведро одно')); }, CC(['mop_bucket', '...to report his mop bucket was stolen, and vandals dumped over his recycling.', '...сообщил, что у него украли ведро для швабры, а мусор на переработку раскидали хулиганы.', 5])],
      [11, function (t) { pic('dine', 1.02 + t * .005); low(T('LOCKED IN WITH LAUNDRY', 'ЗАПЕРЛИ СО СТИРКОЙ'), T('she is out. the socks are not', 'она вышла. носки пока там')); }, CC(['locked_inside', '...to report she was locked inside a business. She was doing her laundry and tried to leave, but the doors were locked.', '...сообщила, что её заперли в прачечной. Она стирала, хотела выйти, а двери закрыты.', 9])],
      [8, function (t) { pic('gas', 1.02 + t * .005); low(T('THREAT: NOT CARRIED OUT', 'УГРОЗА НЕ СОСТОЯЛАСЬ'), T('staff waited until ten', 'персонал ждал до десяти')); }, CC(['did_not_show_up', 'He called to complain about it and threatened to come down to the business. He apparently did not show up.', 'Он позвонил пожаловаться и пригрозил приехать. Судя по всему, не приехал.', 6])],
      [9, function (t) { pic('porch', 1 + t * .012); low(T('MAN ON PORCH', 'МУЖЧИНА НА КРЫЛЬЦЕ'), t < 6 ? T('Miller Road', 'Миллер-роуд') : T('caller was asked to check again', 'звонившую попросили посмотреть ещё раз')); }, CC(['man_was_gone', '...in the front porch. Police contacted caller, and the man was gone when they arrived.', '...на крыльце. Полиция связалась со звонившей. Когда приехали, мужчины уже не было.', 6])],
      [7, function () { pic('ctrl'); low(T('NEWS 4', 'НОВОСТИ 4'), T('good night', 'спокойной ночи')); }, CC(['see_you_tomorrow', 'Thanks a lot for watching, and we will see you tomorrow.', 'Спасибо, что смотрели. До завтра.', 5])],
      [16, function (t) { pic('ctrl', 1 + Math.max(0, t - 5) * .004); if (t > 9) { g.fillStyle = 'rgba(0,0,0,' + Math.min(.55, (t - 9) * .2) + ')'; g.fillRect(0, 0, W, H); } }]] },
    5: { bed: null, L: [
      [9, function () { bul(T('CABLE 5  HARLOW\nCOMMUNITY BOARD', 'КАБЕЛЬ 5  ХАРЛОУ\nДОСКА ОБЪЯВЛЕНИЙ')); mono(clk(), 200, 210, 30, '#fff', 'center'); }],
      [11, function () { bul(T('SATURDAY', 'СУББОТА')); [['10:00', T('Farm report', 'Новости для фермеров')], ['11:00', T('Club 5', 'Клуб 5')], ['12:00', T('Club 5 (cont.)', 'Клуб 5 (продолж.)')], ['12:30', T('Club 5 (cont.)', 'Клуб 5 (продолж.)')], ['1:00', T('Club 5 (cont.)', 'Клуб 5 (продолж.)')]].forEach(function (r, i) { mono(r[0], 92, 112 + i * 30, 18, '#ffe14a', 'right'); mono(r[1], 112, 112 + i * 30, 18, '#fff'); }); }],
      [9, function () { bul(T('BAKE SALE', 'ЯРМАРКА ПИРОГОВ')); mono(T('Methodist church, Sunday.\nWalt is bringing the beans\nagain. We talked to him.', 'Методистская церковь,\nвоскресенье. Уолт опять\nпринесёт фасоль. С ним\nговорили.'), 30, 116, 18, '#fff'); }],
      [9, function () { bul(T('FOR SALE', 'ПРОДАМ')); mono(T('Trampoline. Used once.\nAsk for Doug. Speak up.', 'Батут. Прыгали один раз.\nСпросить Дуга. Говорить\nгромче.'), 30, 116, 18, '#fff'); }],
      [8, function () { bul(T('NOW', 'СЕЙЧАС')); mono(T('Club 5 (cont.)', 'Клуб 5 (продолж.)'), 200, 160, 22, '#fff', 'center'); }]] },
    6: { bed: ['tv_behind_wall', .3], L: [
      [8, function () { pic('ctrl', 1.3, -70, 10); low(T('THE OTHER NEWS', 'ДРУГИЕ НОВОСТИ'), T('same as 4 but later', 'то же, что на 4, но позже'), '#0f5a3a'); }],
      [7, function (t) { pic('dlot', 1.25, 30); low(T('MOP BUCKET STEALS MAN', 'ВЕДРО УКРАЛО МУЖЧИНУ'), T('Third Street', 'Третья улица'), '#0f5a3a'); }],
      [7, function (t) { pic('dine', 1.3, -30); low(T('LAUNDRY LOCKS DOORS', 'СТИРКА ЗАПЕРЛА ДВЕРИ'), T('"it was calm," she said', '«она была спокойна»'), '#0f5a3a'); }],
      [7, function (t) { pic('gas', 1.3, 40); low(T('HE SHOWED UP', 'ОН ПРИЕХАЛ'), T('after ten', 'после десяти'), '#0f5a3a'); }],
      [9, function (t) { pic('porch', 1.35 + t * .02, 10, 10); low(T('NOBODY ON PORCH', 'НА КРЫЛЬЦЕ НИКОГО'), t < 5 ? T('police are waiting for him', 'полиция его ждёт') : T('police went in to wait', 'полиция ждёт внутри'), '#0f5a3a'); }],
      [6, function (t) { pic('ctrl', 1.3, -70, 10); low(T('WEATHER', 'ПОГОДА'), T('yes', 'да'), '#0f5a3a'); }]] },
    7: { bed: null, L: [
      [6, function () { bg('#5a1470'); txt(T('SHOP AT HOME', 'МАГАЗИН НА ДИВАНЕ'), 200, 130, 32, '#ffd83a'); txt(T('you are already home', 'вы уже дома'), 200, 170, 18); }],
      [9, function (t) { item('head', T('GENTLEMAN, HEAD', 'ГОЛОВА, МУЖСКАЯ'), t < 5 ? '$24.95' : '$19.95', T('body sold separately', 'тело продаётся отдельно'), 1 + t * .006); }],
      [9, function (t) { item('heads', T('LADIES, ASSORTED', 'ДАМЫ, АССОРТИ'), t < 5 ? '$39.95' : '$29.95', t < 5 ? T('only 6 left', 'осталось 6') : T('only 7 left', 'осталось 7'), 1 + t * .006); }],
      [10, function (t) { item('dummy', T('HOWARD', 'ГОВАРД'), t < 4 ? '$59.95' : t < 7 ? '$12.00' : T('FREE', 'ДАРОМ'), t < 7 ? T('talks', 'разговаривает') : T('talks. a lot', 'разговаривает. много'), 1 + t * .008); }],
      [16, function (t) { item('doll', T('NANCY', 'НЭНСИ'), t < 3 ? '$49.95' : t < 6 ? '$20.00' : t < 9 ? T('FREE', 'ДАРОМ') : t < 12 ? T('WE PAY YOU', 'МЫ ВАМ ЗАПЛАТИМ') : T('PLEASE', 'ПОЖАЛУЙСТА'), t < 9 ? T('1930s, clean, quiet', '1930-е, чистая, тихая') : t < 12 ? T('delivery tonight', 'привезём сегодня') : '', 1 + t * .03); }, function () { }],
      [6, function () { bg('#5a1470'); txt(T('SOLD', 'ПРОДАНО'), 200, 140, 46, '#ffd83a'); txt(T('thank you, Harlow. do not call', 'спасибо, Харлоу. не звоните'), 200, 180, 15); }]] },
    8: { bed: ['crowd', .13], L: [
      [12, function (t) { pic('field', 1.02); score('0:05'); }],
      [8, function (t) { pic('field', 1.25, -30); score('0:05'); low(T('3RD AND 40', '3-Я ПОПЫТКА, 40 ЯРДОВ'), T('they are thinking about it', 'они думают'), '#444'); }],
      [9, function (t) { pic('field', 1.02); score('0:05'); low(T('FLAG ON THE PLAY', 'ФЛАГ. НАРУШЕНИЕ'), T('too many men on the field', 'слишком много игроков на поле'), '#8a6a00'); }, function () { s('bell', { vol: .12, low: 2600 }); }],
      [9, function (t) { pic('field', 1.6, 80, -40); score('0:05'); }],
      [8, function (t) { pic('field', 1.02); score('0:05'); low(T('TIME OUT, HARLOW', 'ТАЙМ-АУТ, ХАРЛОУ'), T('their 41st', 'сорок первый'), '#444'); }]] },
    9: { bed: ['fridge', .2], L: [
      [6, function () { bg('#e8dcc0'); txt(T("WHAT'S COOKING", 'ЧТО НА ПЛИТЕ'), 200, 140, 34, '#8a2010', 'center', 0, 0); txt(T('with', 'ведущий:'), 200, 172, 16, '#444', 'center', 0, 0); }],
      [8, function (t) { pic('kit3', 1 + t * .003); step(T('Hello. Wash your hands.', 'Здравствуйте. Вымойте руки.')); }],
      [8, function (t) { pic('kit2', 1 + t * .003); step(T('Break two eggs.', 'Разбейте два яйца.')); }],
      [7, function (t) { pic('kit2', 1.35, 40, -30); step(t < 4 ? '' : T('Break two more.', 'Разбейте ещё два.')); }, function () { sc.to(function () { if (ch === 9) say('not_good_enough', 'Not good enough.', 'Так не годится.', 3); }, 1400); }],
      [8, function (t) { pic('kit1', 1 + t * .003); step(T('Stir. Slower. That is it.', 'Мешайте. Медленнее. Вот так.')); }],
      [8, function (t) { pic('kit3', 1.3, -20, -10); step(T('Set the table for everybody.', 'Накройте на всех.')); }],
      [11, function (t) { pic('kit1', 1.1 + t * .02, t * -4, 0); step(t < 6 ? '' : T('They can smell it from here.', 'Им уже отсюда пахнет.')); }, function () { sc.to(function () { if (ch === 9) say('wait_for_the_bell', 'Please wait for the bell.', 'Пожалуйста, дождитесь звонка.', 3); }, 2000); }]] },
    10: { bed: ['hall_auditorium', .3], L: [
      [11, function (t) { pic('bee1', 1 + t * .006); if (t < 5) low(T('COUNTY SPELLING BEE', 'КОНКУРС ГРАМОТЕЕВ ОКРУГА'), T('live', 'прямой эфир'), '#17459c'); }, CC(['ready_for_first_word', "Spellers, are you ready for your first word? Are you sure you're ready? I'm not so sure. Let me ask again. Are you ready for your first word?", 'Участники, готовы к первому слову? Точно готовы? Что-то я не уверена. Спрошу ещё раз. Готовы к первому слову?', 10])],
      [15, function (t) { pic('bee2', 1.1 - t * .003); word('MOTHER', t, 11); }, CC(['word_mother', "I think you're ready. All right, your first word is... mother. My mother makes the best cookies. Mother.", 'Кажется, готовы. Первое слово: мама. Моя мама печёт самое вкусное печенье. Мама.', 11])],
      [14, function (t) { pic('bee1', 1.15); word('FATHER', t, 10.6); }, CC(['word_father', 'Okay, since you did so well with mother, the next word is father. My father is going to be ninety-three years old pretty soon.', 'С мамой вы отлично справились, следующее слово: папа. Моему папе скоро девяносто три.', 11])],
      [15, function (t) { pic('bee2', 1 + t * .004); word('GET', t, 11.6); }, CC(['word_get_home', "Okay, boys and girls, everybody all set? The next word is get. On the way home, I'm going to get pizza.", 'Ребята, все готовы? Следующее слово: забрать. По дороге домой я собираюсь забрать пиццу.', 12])],
      [9, function (t) { pic('bee3', 1); word('FOREVER', t, 4); }, CC(['up_on_stage_forever', '...wait forever until you got up on stage. Forever.', '...ждать вечно, пока выйдешь на сцену. Вечно.', 5])],
      [9, function (t) { pic('bee3', 1.25); word('TRAPPED', t, 3); }, CC(['under_the_shed_trapped', '...under the shed. Trapped.', '...под сараем. Застрял.', 4])],
      [15, function (t) { pic('bee3', 1.6); word('FOUND', t, 11.7); }, CC(['word_found_cat', "Here is your last word. We've all done a really great job, and the last word is found. I found my cat up in the tree.", 'Последнее слово. Мы все большие молодцы. Слово: нашёлся. Мой кот нашёлся на дереве.', 12])],
      [8, function (t) { pic('bee2', 1.1); }, CC(['kindergartners_time_is_up', "And time is up. Kindergartners, hold up your boards and let's see those big letters.", 'Время вышло. Малыши, поднимите доски, покажите нам эти большие буквы.', 5])],
      [16, function (t) { pic('bee1', 1 + t * .02); if (t > 11) { g.fillStyle = 'rgba(0,0,0,' + Math.min(1, (t - 11) * .5) + ')'; g.fillRect(0, 0, W, H); } }, CC(['walk_off_that_way', "Leave your eraser on the table. You're going to turn this side of the stage, and you're going to walk right off that way. Thank you very much. Great job, everybody.", 'Ластик оставьте на столе. Повернётесь вот сюда и уйдёте со сцены вон туда. Большое спасибо. Все молодцы.', 10])]] },
    11: { bed: null, L: [
      [9, function (t) { pic('t1', 1 + t * .006); low(T('SEE NORTHWEST OHIO', 'ПРИЕЗЖАЙТЕ НА СЕВЕРО-ЗАПАД'), T('a Toledo station', 'станция в Толидо'), '#0f5a3a'); }, CC(['town_this_is_ours', 'Well, this is ours. We built it with civic pride, and remain proud of its dignity and friendly, tolerable characters.', 'Вот он, наш город. Мы строили его с гордостью и по-прежнему гордимся его достоинством и дружелюбными, терпимыми жителями.', 9])],
      [8, function (t) { pic('t3', 1.06 - t * .005); low(T('THE TOWN HALL', 'МЭРИЯ'), T('open Tuesdays, for an hour', 'по вторникам, один час'), '#0f5a3a'); }],
      [13, function (t) { pic('t2', 1 + t * .005); low(T('NIGHTLIFE', 'НОЧНАЯ ЖИЗНЬ'), T('a movie. bring a chair', 'кино. стул с собой'), '#0f5a3a'); }, CC(['town_always_on_the_job', "Our town is kept in order, and we are protected from unlawful and disrupting influences. It's a mighty good feeling to know that they're always on the job.", 'В нашем городе порядок, нас берегут от вредных влияний. До чего же приятно знать, что они всегда на посту.', 12])],
      [8, function (t) { pic('cars', 1 + t * .006); low(T('GETTING AROUND', 'ТРАНСПОРТ'), T('runs great. no keys', 'на ходу. ключей нет'), '#0f5a3a'); }],
      [8, function (t) { pic('t4', 1 + t * .005); low(T('THE PUMPKIN', 'ТЫКВА'), T('we do not know either', 'мы тоже не знаем'), '#0f5a3a'); }],
      [8, function (t) { pic('mart', 1 + t * .008); low(T('COME SEE US', 'ЖДЁМ ВАС'), T('we have the lights on', 'мы свет не гасим'), '#0f5a3a'); }]] },
    12: { bed: null, own: 1, L: [
      [7, function (t) { bg('#000'); txt(T('LATE MOVIE', 'ПОЗДНИЙ СЕАНС'), 200, 120, 18, '#bbb'); txt(T('THE RADIO', 'РАДИОПРИЁМНИК'), 200, 165, 34, '#eee', 'center', 'Tms24,"Times New Roman",serif'); }, function () { s('project', { vol: .16, loop: true, low: 2600 }); }],
      [8, function (t) { pic('m_radio', 1 + t * .008); }, CC(['film_radio_stopped', 'But the day she died, a strange thing happened, a coincidence. The radio stopped playing.', 'Но в день, когда она умерла, случилось странное совпадение. Приёмник замолчал.', 7])],
      [14, function (t) { pic('m_room', 1 + t * .01); }, CC(['film_fix_mothers_radio', "In his loneliness and out of his longing, an idea occurred to Andrew. If he could fix his mother's radio, perhaps he could bring her back to life.", 'От одиночества и тоски Эндрю пришла мысль. Если починить мамин приёмник, может быть, он вернёт её к жизни.', 12])],
      [7, function (t) { pic('m_radio', 1.5 + t * .02, 60, -60); }, CC(['film_recreate_her_image', 'Every fiber of his being to bring her back to life, to recreate her image.', 'Всеми силами души вернуть её к жизни, воссоздать её образ.', 6])],
      [10, function (t) { pic('m_hall', 1 + t * .02); }, CC(['film_come_through_that_door', 'This was a magic moment for Andrew, the moment he believed his mother would reappear, would come walking through that door.', 'Волшебная минута: Эндрю верил, что мама сейчас вернётся, что она войдёт в эту дверь.', 8])],
      [9, function (t) { pic('m_hall2', 1 + t * .045); }, function () { snd.forEach(function (h) { h.stop(); }); s('project', { vol: .1, loop: true, low: 1600 }); }],
      [6, function (t) { pic('m_door', 1); }, CC(['film_thing_they_feared_happened', 'One morning, the thing the counselor and the psychologist were afraid of happened.', 'И однажды утром случилось то, чего боялись воспитатель и психолог.', 5])],
      [5, function (t) { pic('m_door', 1.5 + t * .25, 90 + t * 40, 10); }, function () { snd.forEach(function (h) { h.stop(); }); snd = []; }],
      [4, function (t) { bg('#000'); if (t > .5 && !S.flags.calm) pic('m_face', 1.05 + Math.min(1, (t - .5) * 5) * .35 + rand(-.012, .012), rand(-5, 5), 10 + rand(-5, 5)); }, function () { if (!S.flags.calm) sc.to(function () { if (ch !== 12 || !on) return; big(); s('jump3', { vol: .8 }); s('sting2', { vol: .75 }); }, 480); }],
      [9, function (t) { bg('#000'); if (t > 2) txt(T('THE END', 'КОНЕЦ'), 200, 150, 32, '#eee', 'center', 'Tms24,"Times New Roman",serif'); if (t > 5) txt(T('made for schools', 'фильм для школ'), 200, 184, 14, '#888'); }, function () { snd.forEach(function (h) { h.stop(); }); snd = []; sc.to(function () { if (ch === 12) s('project', { vol: .16, loop: true, low: 2600 }); }, 1800); }]] },
    13: { bed: ['static', .1], snow: .62, L: [
      [12, function (t) { pic('t2', 1); low(T('NIGHTLIFE', 'НОЧНАЯ ЖИЗНЬ'), T('closed', 'закрыто'), '#0f5a3a'); }],
      [11, function (t) { pic('t1', 1); low(T('THIS IS OURS', 'ЭТО НАШЕ'), T('not that one', 'только не это'), '#0f5a3a'); }],
      [10, function (t) { pic('mart', 1.2); low(T('COME SEE US', 'ЖДЁМ ВАС'), T('we have the light on', 'у нас горит лампа'), '#0f5a3a'); }],
      [9, function (t) { hz = t > 2.2 && t < 5.4 ? .15 : 1; if (t > 2) pic('cam/a36', 1); else pic('t3', 1); }]] },
    321: { bed: ['radio', .05], own: 1, L: [
      [4, function () { bg('#0a1c8c'); }],
      [7, dan(T('hi. this one is mine', 'привет. этот канал мой'))],
      [8, dan(T('theres no show yet', 'передачи пока нет'))],
      [8, dan(T('ok the show is my lamp', 'ладно передача про мою лампу'))],
      [17, function (t) { pic('p/1v_d_light', 1 + t * .004); if (t > 9) mono(T('thats the show', 'вот такая передача'), 200, 276, 18, '#fff', 'center'); }, function () { s('hum', { vol: .12, dur: 16 }); }],
      [8, dan(T('its on every night lol', 'она каждый вечер лол'))],
      [9, dan(T('whats on by you', 'а у тебя что показывают'))],
      [9, dan(T('u can leave it on.\nyou dont have to watch', 'можешь не выключать.\nсмотреть необязательно'), 1)]] }
  };
  function clk() { var h = ohio.getHours(); return (h % 12 || 12) + ':' + pad(ohio.getMinutes()) + ':' + pad(ohio.getSeconds()); }
  function bul(a) { bg('#1420a0'); bar(0, 12, '#c8b820'); txt(a, 200, 50, 24, '#ffe14a'); bar(H - 12, 12, '#c8b820'); }
  function score(k) { bar(0, 30, '#101010'); txt(T('HARLOW 0   VISITORS 0', 'ХАРЛОУ 0   ГОСТИ 0'), 12, 21, 15, '#ffd83a', 'left', 0, 0); txt(T('4TH  ', '4-Я  ') + k, 388, 21, 15, '#fff', 'right', 0, 0); }
  function item(n, a, b, d, z) { pic(n, z); bar(204, 68, '#5a1470'); txt(a, 14, 226, 17, '#fff', 'left', 0, 0); txt(d, 14, 250, 13, '#e0b8f0', 'left', 0, 0); txt(b, 388, 240, b.length > 9 ? 17 : 24, '#ffd83a', 'right', 0, 0); }
  function step(t) { if (t) { bar(236, 34, '#f0e4c4'); txt(t, 200, 258, 17, '#5a1a0a', 'center', 0, 0); } }
  function word(w, t, at) { var n = Math.floor((t - at) / .32); if (n < 0) return; mono(w.slice(0, n + 1), 200, 60, 34, '#fff', 'center'); }
  function road(t, v) { var i = im('tv/road'), w = W * 1.6, d = (t * 120 * v) % (w * 2); if (!ok(i)) return bg('#000'); bg('#06060a'); g.save(); g.translate(-d, 0); for (var k = 0; k < 3; k++) { g.save(); g.translate(k * w * 1 + (k % 2 ? w : 0), 0); if (k % 2) g.scale(-1, 1); g.drawImage(i, 0, 0, w, H * 1.05); g.restore(); } g.restore(); }
  function dog(t, v, a) { road(t, v); var i = im('tv/dog.png'), n = 35, w = i.naturalWidth / n || 1; if (!ok(i)) return; g.globalAlpha = Math.max(0, a); g.imageSmoothingEnabled = false; g.drawImage(i, Math.floor(t * 12) % n * w, 0, w, i.naturalHeight, 200 - w / 2 * 1.5, 206, w * 1.5, i.naturalHeight * 1.5); g.imageSmoothingEnabled = true; g.globalAlpha = 1; }
  function dan(l, end) { return function (t) { bg('#0a1c8c'); mono(l.slice(0, Math.floor(t * 9)) + (t * 2 % 1 < .5 ? '_' : ''), 34, 130, 20, '#fff'); if (end && t > 8.8) PS.flag('ch321', 1); }; }
  /* студия: 40 секунд, пусто */
  function studio() { var h = ohio.getHours(), q = ohio.getMinutes() * 60 + ohio.getSeconds(); if (ohio.getDay() !== 6) return -1; if (h === 9 && q < 40) return q; if (h === 11 && q >= 2470 && q < 2510) return q - 2470; return -1; }
  var st = -1;
  function chan5(t) { var q = studio(); if (q < 0) { if (st >= 0) { st = -1; tune(5); } return false; } if (st < 0) { snd.forEach(function (h) { h.stop(); }); snd = []; cap = null; s('studio_empty_large', { vol: .4, loop: true }); } st = q; pic(q > 36 ? 'cam/a14' : 'cam/a01', 1.12); return true; }
  /* телевизор в телевизоре */
  function deep(t) {
    var i = im('p/1a_tv'), r = .585, z = Math.pow(1 / r, (t * (.35 + t * .012)) % 1), q = Math.min(1, t / 30), k, w; bg('#000'); if (!ok(i)) return;
    for (k = 0; k < 9; k++) { w = z * Math.pow(r, k); g.drawImage(i, 0, 35, 780, 585, .282 * W * (1 - w), .585 * H * (1 - w), W * w, H * w); }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(255,' + Math.round(255 - 245 * q) + ',' + Math.round(255 - 250 * q) + ')'; g.fillRect(0, 0, W, H); if (q > .2) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgb(' + Math.round(90 * q) + ',0,0)'; g.fillRect(0, 0, W, H); } g.globalCompositeOperation = 'source-over';
    if (t > 34 && !red) { red = 1; power(0); sc.to(function () { PS.go(PS.lr + 'suspended.html'); }, 2600); }
  }
  function big() { document.documentElement.style.overflowX = 'hidden'; sc.to(function () { document.documentElement.style.overflowX = ''; }, 1100); c.style.transform = 'scale(1.0)'; c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1.42)' }], { duration: 900, easing: 'ease-out' }); c.style.position = 'relative'; c.style.zIndex = 9; sc.to(function () { c.style.zIndex = ''; }, 1000); }

  function bed(n) { var p = P[n]; if (p && p.bed) s(p.bed[0], { vol: p.bed[1], loop: true, low: n === 6 ? 1500 : 3400 }); }
  function hush() { snd.forEach(function (h) { h.stop(); }); snd = []; cap = null; }
  function label(n) { $('#tvc').textContent = pad(n, n > 99 ? 3 : 2); }
  function tune(n) {
    if (!on) power(1); hush(); ch = n; hz = 1; red = 0; shot = -1; st = -1; tuned = performance.now(); label(n); A.sfx('chan', { vol: .3, dur: .35 });
    if (n === NS) { $('#tvc').textContent = '--'; nv = PS.nosig(sc, .34); snd.push(nv); T0[n] = tuned; return; }
    if (n === 666) { s('hum', { vol: .3, loop: true, rate: .6 }); T0[666] = tuned; return; }
    if (!P[n]) { s('static', { vol: .12, loop: true }); T0[n] = tuned; return; }
    if (!T0[n] || P[n].own) T0[n] = tuned; bed(n);
    P[n].L.forEach(function (l) { try { l[1](0); } catch (e) {} });
  }
  function power(v) { on = v; if (!v) { hush(); A.sfx('tvoff', { vol: .4 }); $('#tvc').textContent = '--'; tuned = performance.now(); } }
  function step1(d) { if (ch !== NS && PS.nosigNow()) { nb = ch; return tune(NS); } if (ch === NS) ch = nb; var a = [2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13], i = a.indexOf(ch); if (ch === 5) i = d > 0 ? 2 : 3; if (i < 0) i = d > 0 ? -1 : a.length; var was = ch, n = a[(i + d + a.length) % a.length]; if ((was === 4 && n === 6) || (was === 6 && n === 4)) { hush(); label(5); bump = performance.now() + 230; A.sfx('chan', { vol: .3, dur: .35 }); sc.to(function () { tune(n); }, 230); } else tune(n); }
  function key(k) { if (typed.length > 2) typed = ''; typed += k; $('#tvc').textContent = typed; clearTimeout(th); if (typed.length >= 3) { tune(+typed); typed = ''; } else th = sc.to(function () { tune(+typed); typed = ''; }, 1300); }
  $$('.tvset [data-c]').forEach(function (b) { b.onclick = function () { step1(b.dataset.c === 'up' ? 1 : -1); }; });
  $$('.tvset [data-k]').forEach(function (b) { b.onclick = function () { A.sfx('click', { vol: .2 }); key(b.dataset.k); }; });
  sc.on($('.tvset .led'), 'click', function () { if (on) power(0); else { on = 1; tune(ch); } });
  sc.on(document, 'keydown', function (e) { if (/^\d$/.test(e.key)) key(e.key); if (e.key === 'ArrowUp') { e.preventDefault(); step1(1); } if (e.key === 'ArrowDown') { e.preventDefault(); step1(-1); } });
  sc.add(hush);

  /* снег готовим один раз */
  var G = [0, 1, 2, 3].map(function () { var n = document.createElement('canvas'), q = n.getContext('2d'), d, k, v; n.width = 220; n.height = 165; d = q.createImageData(220, 165); for (k = 0; k < d.data.length; k += 4) { v = Math.random() * 255; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; } q.putImageData(d, 0, 0); return n; });
  var L = document.createElement('canvas'), lx = L.getContext('2d'); L.width = 4; L.height = H; lx.fillStyle = 'rgba(0,0,0,.24)'; for (var i = 0; i < H; i += 3) lx.fillRect(0, i, 4, 1);
  function snow(a) { x.globalAlpha = a; x.imageSmoothingEnabled = false; x.drawImage(G[ri(0, 3)], -ri(0, 60), -ri(0, 40), 470, 350); x.imageSmoothingEnabled = true; x.globalAlpha = 1; }
  function caption() { if (!cap || performance.now() > capT) return; g.font = 'bold 14px Cour16,"Courier New",monospace'; g.textAlign = 'center'; var w = cap.split(' '), l = [''], i; w.forEach(function (q) { var a = l[l.length - 1], b = a ? a + ' ' + q : q; if (g.measureText(b).width > 350) l.push(q); else l[l.length - 1] = b; }); var tot = l.length, pg = Math.ceil(tot / 2), dur = capT - capS, k = Math.min(pg - 1, Math.floor((performance.now() - capS) / dur * pg)); l.slice(k * 2, k * 2 + 2).forEach(function (q, i) { var m = g.measureText(q).width; g.fillStyle = '#000'; g.fillRect(200 - m / 2 - 6, 172 + i * 19, m + 12, 19); g.fillStyle = '#fff'; g.fillText(q, 200, 186 + i * 19); }); }
  var capS = 0, say0 = say; say = function (v, en, ru, sec) { capS = performance.now(); say0(v, en, ru, sec); };
  sc.raf(function (n) {
    if (n - last < 60) return; last = n; var e = (n - tuned) / 1000, y, k, p = P[ch];
    if (!on) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); if (e < .5) { x.fillStyle = '#dfe8ff'; if (e < .22) x.fillRect(0, 149 - 60 * (1 - e / .22), W, 2 + 120 * (1 - e / .22)); else x.fillRect(200 - 180 * (1 - (e - .22) / .28), 149, 360 * (1 - (e - .22) / .28), 2); } return; }
    bg('#101010');
    if (bump > n) pic('cam/a01', 1.12);
    else if (ch === NS) { bg('#0202f4'); if (nv && nv.v.readyState > 1) g.drawImage(nv.v, 0, 0, W, H); }
    else if (ch === 666) deep(e);
    else if (ch === 3 && ohio.getDay() === 6 && ohio.getHours() < 8) { bg('#111'); txt(T('CARTOONS START AT 8', 'МУЛЬТИКИ С 8'), 200, 130, 26, '#ffd83a'); txt(T('go back to bed', 'иди спать'), 200, 166, 18, '#ccc'); mono(clk(), 200, 220, 24, '#fff', 'center'); }
    else if (p && !(ch === 5 && chan5(e))) { var t = (n - T0[ch]) / 1000, tot = 0, i; p.L.forEach(function (l) { tot += l[0]; }); t %= tot; for (i = 0; i < p.L.length && t >= p.L[i][0]; i++) t -= p.L[i][0]; if (i !== shot) { var f = shot === -1; shot = i; if (p.L[i][2] && (!f || t < 1.2)) p.L[i][2](); } p.L[i][1](t); }
    else if (ch === 47 && e > 7 && e < 8.2) pic('cam/l1', 1.1);
    caption();
    k = bump > n ? .3 : e < .45 ? .85 : ch === 666 ? .06 : ch === NS ? .03 : p ? (p.snow ? p.snow * hz : .06) : ch === 47 && e > 7 && e < 8.2 ? .5 : 1;
    x.globalCompositeOperation = 'source-over'; x.drawImage(o, 0, 0); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .16; x.drawImage(o, 3, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    y = Math.floor(n * .03) % 360; if (y < H - 9) x.drawImage(c, 0, y, W, 9, Math.sin(n * .01) * 6, y, W, 9); if (Math.random() < .07 + k * .4) { y = ri(0, H - 8); x.drawImage(c, 0, y, W, 6, ri(-20, 20), y, W, 6); }
    snow(k); x.drawImage(L, 0, 0, W, H);
  });
  c.tv = { tune: tune, skip: function (s) { T0[ch] -= s * 1000; } };
  label(3); tune(3);
};
})();
