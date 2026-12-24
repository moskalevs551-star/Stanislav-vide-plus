/* p_1zh.js -- the years after 2003. ryan wrote the first half, i did the rest by looking at his */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$;
function deep(n) { PS.flag('minDepth', Math.max(n, S.flags.minDepth || 0)); }

/* menu: address, year it goes away, then [from year, english, russian] */
var M = {
  'sitemap': [2009], 'search': [2010], 'downloads': [2010], 'links': [2011],
  'southpark': [2012, [2010, 'SOUTHPARK', 'САУСПАРК']], 'forum/index': [2012], 'jokes': [2013, [2011, 'FUNNY', 'СМЕШНОЕ']],
  'chat': [2013], 'photos': [2014, [2012, 'PICS (no pics)', 'ФОТКИ (нет)']], 'ourgames': [2013],
  'halflife': [2015, [2010, 'HALF LIFE', 'HALF LIFE'], [2013, 'HALF', 'HALF']], 'guestbook': [2015, [2012, 'BOOK', 'КНИГА']],
  'music': [2016, [2011, 'SONGS', 'ПЕСНИ'], [2014, 'SONG', 'ПЕСНЯ']], 'bagel': [2016, [2012, 'BAGEL', 'БЕЙГЛ'], [2014, 'DOG', 'ПЁС']],
  'ryan': [2018, [2012, 'RYAN (my )', 'РАЙ (мой )'], [2014, 'RYAN', 'РАЙ']], 'blog/2003': [2018, [2012, 'NEWS (old)', 'НОВОСТИ (стар)']],
  'games': [2017, [2014, 'GAME', 'ИГРА']], 'videos': [9999, [2011, 'TAPES', 'КАССЕТЫ']], 'danny': [9999, [2013, 'DANNY', 'ДЭННИ'], [2016, 'ME', 'Я']], 'club5': [9999], 'home': [9999]
};
PS.init.z_year = function (sc) {
  var d = document.body.dataset, y = +d.y; deep(y < 2009 ? 2 : 3); PS.flag('z_y' + y, 1);
  var u = $('#lastupd'); if (u) u.textContent = d.u;
  if (y < 2009) return;
  $$('.menu a').forEach(function (a) {
    var k = PS.file(a.href).replace(/\.html$/, ''), m = M[k]; if (!m) return;
    if (y >= m[0]) { a.remove(); return; }
    for (var i = 1, w = null; i < m.length; i++) if (y >= m[i][0]) w = m[i];
    if (w) { var g = $('img', a); a.textContent = PS.ru ? w[2] : w[1]; if (g) a.insertBefore(g, a.firstChild); }
  });
  var c3 = $('.col3'), c1 = $('.col1');
  if (y >= 2010 && c3) $$('img', c3).slice(2).forEach(function (g, i) { if (i < (y - 2009) * 2 && g.closest('a')) { var b = g.nextElementSibling || g.closest('a').nextElementSibling; g.closest('a').remove(); if (b && b.tagName === 'BR') b.remove(); } });
  if (y >= 2015 && c3) $$('.box', c3).forEach(function (b) { b.style.visibility = 'hidden'; });
  if (y >= 2013 && c1) $$('.box', c1).slice(y >= 2016 ? 1 : 3).forEach(function (b) { b.remove(); });
  if (y >= 2012) $$('#page img').forEach(function (g) {
    if (g.id === 'banner') { g.replaceWith(PS.el('div', 'padding:34px 0;letter-spacing:' + (y - 2008) + 'px', '<span class="big">ROSHTAPES</span>')); return; }
    if (g.closest('#counter')) { g.replaceWith(document.createTextNode(g.alt)); return; }
    if (g.closest('.foot') || /^[-*]*$/.test(g.alt)) { g.replaceWith(document.createTextNode(g.closest('.menu') ? '* ' : g.closest('.foot') && !/^-/.test(g.alt) ? '[' + g.alt + '] ' : g.alt)); return; }
    g.replaceWith(PS.el('span', 'font:13px Hlv13,Arial;color:#99a', '[' + (g.alt || T('pic', 'фотка')) + ']'));
  });
  if (y >= 2014) $('#main').style.font = '16px Tms16,"Times New Roman",serif';
  if (y >= 2016) { $('#main').style.font = '13px Cour13,"Courier New",monospace'; $$('.box').forEach(function (b) { b.style.background = '#003'; }); }
};
PS.init.z_late = function () {
  deep(3); PS.flag('z_y' + document.body.dataset.y, 1);
  var u = $('#zupd'); if (u) u.textContent = PS.today();
};
PS.init.z_27 = function () { deep(4); PS.flag('y27', 1); };

/* ---------- november 13, 2014: the modern one ---------- */
var TR = [['Linkin Park / Numb', 'Meteora (2003)'], ['Evanescence / Bring Me to Life', 'Fallen (2003)'], ['Skillet / Monster', 'Awake (2009)'], ['Half-Life / Apprehension', 'Half-Life (1998)'], [T('lake song', 'песня про озеро'), T('from upstairs', 'сверху')], ['???', 'ROSH TAPE 12']];
/* the other one in the chat. he always answers */
var SAY = [
  [/who are|who r|кто ты|ты кто|кто вы|вы кто/, 'I look after the seats.', 'Я слежу за местами.'],
  [/bear|медвед/, 'He draws very well.  I have kept all of them.', 'Он очень хорошо рисует.  Я всё сохранил.'],
  [/brother|ryan|брат|рай/, 'The young man who counts.  He was very exact.', 'Молодой человек, который считает.  Он был очень точен.'],
  [/danny|дэнни/, 'He is in his seat.  He is waiting for the next part.', 'Он на своём месте.  Он ждёт продолжения.'],
  [/mom|mother|мам|матуш/, 'Mother looks in at eleven minutes past three.  I leave the page open for her.', 'Матушка заходит в одиннадцать минут четвёртого.  Я оставляю ей страницу открытой.'],
  [/dog|bagel|собак|бейгл|п[её]с/, 'The dog was tired.', 'Собака устала.'],
  [/help|помог|спаси/, 'Of course.  With which part?', 'Конечно.  С какой частью?'],
  [/door|двер/, 'After you.', 'Только после вас.'],
  [/lock|замок|заперт|запер/, 'There was never a lock.', 'Замка никогда и не было.'],
  [/light|lamp|свет|ламп/, 'We are still on.  Please stay in your seats.', 'Мы ещё в эфире.  Оставайтесь на местах.'],
  [/stop|leave|exit|bye|хватит|уйти|ухожу|пока$|выйти/, 'After you.  I will hold it.', 'Только после вас.  Я придержу.'],
  [/2014|year|what day|какой год|какой день|число/, 'It is Saturday.', 'Сегодня суббота.'],
  [/nov|нояб|13/, 'That was a very good show.  It is not over.', 'Это была очень хорошая передача.  Она не закончилась.'],
  [/47|frame|кадр/, 'Please do not hurry to the end.', 'Не торопитесь, пожалуйста, к концу.'],
  [/time|clock|врем|час/, 'It is almost time for the count.', 'Скоро будем считать.'],
  [/static|noise|шум|помех/, 'That is the neighbors.  They come in a little pale.', 'Это соседи.  Их немного бледно видно.'],
  [/hungry|eat|food|soup|lunch|dinner|есть хочу|голод|суп|обед|ужин/, 'There is soup.  Please begin without me.', 'Есть суп.  Начинайте, пожалуйста, без меня.'],
  [/how many|count|сколько|счита|посчит/, 'I see one of you.  How nice.', 'Вижу одного из вас.  Как приятно.'],
  [/why|зачем|почему/, 'I was told it was all right.', 'Мне сказали, что можно.'],
  [/^(yes|yeah|yep|ok|да|ага|ок)\W*$/, 'Thank you.', 'Спасибо.'],
  [/^(no|nope|нет|неа|не-а)\W*$/, 'Then we will wait.', 'Тогда подождём.'],
  [/^(hi|hello|hey|привет|здравств|добрый)/, 'Good evening.  I see one of you.  How nice.', 'Добрый вечер.  Вижу одного из вас.  Как приятно.'],
  [/lol|haha|лол|хаха|ахах/, 'He laughs at that too.', 'Он над этим тоже смеётся.']
];
var REST = [['Please stay in your seat.', 'Оставайтесь, пожалуйста, на месте.'], ['I am listening.', 'Я вас слушаю.'], ['That is all right.', 'Ничего страшного.']];
/* files on the server. danny keeps them */
function files() {
  var n = new Date(), t0 = PS.z14t || n, hm = PS.pad(t0.getHours()) + ':' + PS.pad(t0.getMinutes()), mi = Math.floor((n - t0) / 6e4);
  return [
    ['readme.txt', T('if u can read this the site works', 'если ты это читаеш значит сайт работает')],
    ['people.txt', T('mom\ndad\nryan\nme\nbagel\ngramoo\n\nthats 6. he only goes to 5. so who gets left out lol', 'мама\nпапа\nрай\nя\nбейгл\ngramoo\n\nэто 6. а он считает только до 5. и кого тогда не считать лол')],
    ['clock.txt', T('7 min behind\n\nryan fixed it 3 times\n\n7 min behind', 'отстают на 7 минут\n\nрай 3 раза чинил\n\nотстают на 7 минут')],
    ['kitchen.txt', T('table\nlight\nbowl\nwindow over the sink?? ask ryan', 'стол\nлампа\nмиска\nокно над раковиной?? спросить у рая')],
    ['bear5.gif', T('access denied', 'отказано в доступе')],
    ['you.txt', T('came in at ' + hm + '\nstayed ' + (mi < 1 ? 'a little' : mi + ' min') + '\ndidnt break anything\n\ngood seat. u can keep it', 'пришёл в ' + hm + '\nсидит ' + (mi < 1 ? 'чуть чуть' : mi + ' мин') + '\nничего не сломал\n\nхорошее место. можеш оставить себе')]
  ];
}
PS.init.z_2014 = function (sc) {
  deep(3); PS.flag('z_2014', 1); PS.z14t = new Date();
  /* ohio time, 7 min behind like the clock on the desk */
  var c = $('#m4cl'); function clk() { try { c.textContent = new Date(Date.now() - 42e4).toLocaleTimeString(T('en-US', 'ru-RU'), { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', second: '2-digit' }); } catch (e) {} } if (c) { clk(); sc.iv(clk, 1000); }
  /* player. it only shows the time */
  var k = 0, on = 0, sec = 0, h;
  function tr() { $('#m4tr').textContent = TR[k][0]; $('#m4al').textContent = TR[k][1]; sec = 0; $('#m4ti').textContent = '0:00'; if (h) h.stop(); h = null; if (on && k === 5) h = A.sfx('c_lullaby', { vol: .12, low: 900, rate: .8, dur: 47 }); if (on && k === 4) h = A.sfx('mbradio', { vol: .14, low: 700 }); }
  sc.on($('#m4pl'), 'click', function () { on = !on; this.textContent = on ? '||' : '>'; if (!on) { if (h) h.stop(); h = null; } else if (k > 3) tr(); });
  sc.on($('#m4nx'), 'click', function () { k = (k + 1) % TR.length; tr(); }); sc.on($('#m4pv'), 'click', function () { k = (k + TR.length - 1) % TR.length; tr(); });
  sc.iv(function () { if (on) { sec++; $('#m4ti').textContent = Math.floor(sec / 60) + ':' + PS.pad(sec % 60); } }, 1000); sc.add(function () { if (h) h.stop(); });
  /* stickers */
  var top = 5;
  $$('#m4w .sti').forEach(function (e) {
    sc.on(e, 'pointerdown', function (v) {
      var z = PS.z, w = $('#m4w').getBoundingClientRect(), r = e.getBoundingClientRect(), dx = v.clientX - r.left, dy = v.clientY - r.top; e.style.right = 'auto'; e.style.zIndex = ++top; e.style.left = (r.left - w.left) / z + 'px'; e.style.top = (r.top - w.top) / z + 'px';
      function mv(q) { e.style.left = Math.max(-20, Math.min(w.width / z - 40, (q.clientX - w.left - dx) / z)) + 'px'; e.style.top = Math.max(-20, Math.min(w.height / z - 40, (q.clientY - w.top - dy) / z)) + 'px'; }
      function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); } addEventListener('pointermove', mv); addEventListener('pointerup', up);
    });
  });
  var b = 0; sc.on($('#m4b5'), 'click', function () { if (++b === 3) { b = 0; room(); } });
  sc.on($('#m4x'), 'click', function () { win(T('ACCESS DENIED', 'ОТКАЗАНО В ДОСТУПЕ'), T('You do not have permission for this file.<br><br>It cannot be moved.<br>It cannot be copied.<br>It cannot be closed.', 'У вас нет прав на этот файл.<br><br>Его нельзя переместить.<br>Его нельзя скопировать.<br>Его нельзя закрыть.'), ['OK']); });
  sc.on($('#m4sec'), 'click', function () { this.textContent = T('it looked better over his shoulder', 'через его плечо было красивее'); });
  $$('#m4gal img').forEach(function (g) { sc.on(g, 'click', function () { var q = g.dataset.g; win(q === '1zh_chair' ? T('untitled', 'без названия') : g.alt, '<img src="' + g.src + '" style="max-width:300px;width:100%" alt="">', [T('close', 'закрыть')], 326); }); });
  /* chat */
  var box = $('#m4ch'), inp = $('#m4in');
  function line(n, t, y) { var e = PS.el('div', '', '<span class="n">' + n + ':</span> <span' + (y ? ' class="y5"' : '') + '>' + t + '</span>'); box.appendChild(e); box.scrollTop = 1e6; }
  sc.on(inp, 'keydown', function (e) {
    if (e.key !== 'Enter') return; var t = inp.value.trim(), q = t.toLowerCase(), r = null, i; if (!t) return; inp.value = ''; line(PS.esc(PS.name()), PS.esc(t));
    if (q === 'iamhere') { sc.to(function () { line('Rosh Tapes', T('Thank you.&nbsp; That makes one.', 'Спасибо.&nbsp; Один есть.'), 1); }, 1300); sc.to(room, 3400); return; }
    for (i = 0; i < SAY.length && !r; i++) if (SAY[i][0].test(q)) r = SAY[i].slice(1); if (!r) r = PS.pick(REST);
    sc.to(function () { line('Rosh Tapes', T(r[0], r[1]).replace(/ {2}/g, '&nbsp; '), 1); }, 1500 + Math.random() * 1400);
  });
  /* windows. he saw that everybody has them */
  function win(t, b2, bt, w, on2) { return PS.win({ sc: sc, cls: 'm4w', title: t, body: b2, btn: bt, w: w || 330, on: on2 }); }
  var W = [
    [T('FILE CHECK', 'ПРОВЕРКА ФАЙЛА'), T('File: bear5.gif<br>Size: 0 bytes<br>Created: 11/05/2003<br>Changed: never<br><br>The file is fine.', 'Файл: bear5.gif<br>Размер: 0 байт<br>Создан: 05.11.2003<br>Изменён: никогда<br><br>Файл в порядке.'), ['OK', T('Cancel', 'Отмена')]],
    [T('CONNECTION', 'ПОДКЛЮЧЕНИЕ'), T('Host: roshtapes<br>Last answer: November 13, 23:47<br><br>Still waiting for an answer.', 'Хост: roshtapes<br>Последний ответ: 13 ноября, 23:47<br><br>Ответ ещё ожидается.'), [T('Wait', 'Ждать'), T('Wait', 'Ждать')]],
    [T('SESSION', 'СЕССИЯ'), T('This page was opened on November 13.<br>It has not been closed since.<br><br>Administrators on duty: 0.<br>The site looks after itself.', 'Страница открыта 13 ноября.<br>С тех пор её не закрывали.<br><br>Дежурных администраторов: 0.<br>Сайт следит за собой сам.'), ['OK']],
    [T('WE USE COOKIES', 'МЫ ИСПОЛЬЗУЕМ COOKIES'), T('everybody has this window now so i made one. there are no cookies. there were like 4', 'сейчас у всех такое окно ну и я сделал. печенья нет. было штуки 4'), ['OK']]
  ], n = 0;
  function next() { if (n >= W.length || S.flags.calm) return; if ($('.win') || $('#m4room')) { sc.to(next, 9000); return; } win(W[n][0], W[n][1], W[n][2], 0, function () { sc.to(next, 26000 + Math.random() * 20000); }); n++; }
  W.unshift(W.pop()); sc.to(next, 9000);
  /* server files */
  function room() {
    if ($('#m4room')) return; PS.flag('z14here', 1); A.ambient('hum', .34, 4); $$('.win').forEach(function (w) { w.remove(); });
    var F = files(), r = PS.el('div', '', '<div class="in"><div class="t">' + T('SERVER FILES', 'ФАЙЛЫ СЕРВЕРА') + '</div>' + F.map(function (f, i) { return '<div class="fl" data-i="' + i + '"><span>' + (f[0] === 'bear5.gif' ? '0' : f[1].length) + ' b</span>' + f[0] + '</div>'; }).join('') + '<br><pre></pre><br><button type="button">' + T('back', 'назад') + '</button></div>'); r.id = 'm4room'; r.className = 'zz'; sc.node(r);
    var p = $('pre', r), iv; $$('.fl', r).forEach(function (e) { e.onclick = function () { var x = F[+e.dataset.i][1], i = 0; clearInterval(iv); p.textContent = ''; iv = sc.iv(function () { p.textContent += x[i++] || ''; if (i >= x.length) clearInterval(iv); }, 34); }; });
    $('button', r).onclick = function () { clearInterval(iv); r.remove(); A.ambient('hum', .2, 3); };
  }
};
})();
