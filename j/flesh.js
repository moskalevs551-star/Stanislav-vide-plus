/* flesh.js -- not mine. it was in the folder. i looked at it once and it was about groceries. static86
   ------------------------------------------------------------------------------------------------
   Участок 666 (suspended), мясной отдел (ad), ужины (freezer, dinner), страница Рая (ryan2).
   Один счётчик S.m666 с профилем yt/user.html?u=666: шаги 1, 4, 8, 11, 12, 13; с YouTube гость приходит сразу на восьмой, серый фон тот же.
   Подсказок нет и не должно быть. Терпеливому страница иногда обновляется сама. Тринадцатый шаг громкий и бывает один раз (флаг fl_in).
   После него S.flesh = 1..4: четыре страницы сайта лежат в лотках под плёнкой (PS.flesh.apply, зовёт events.js), на четвёртой выползает чек, и всё как было. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$, ri = PS.ri, pick = PS.pick, R = PS.root, FL = PS.flesh = {}, L = PS.ru ? 1 : 0;
function P(n) { return R + 'img/p/8m_' + n + '.jpg'; }
/* свой css и глубокий: страницы, где лежит лоток, могут быть чьи угодно */
/* при переходах core выключает чужие стили, поэтому лоткам их надо включать каждый раз */
function css() { ['flesh', 'deep'].forEach(function (n) { var u = R + 'c/' + n + '.css', l = $$('link[rel=stylesheet]').filter(function (l) { return (l.abs || l.href) === u; })[0]; if (!l) { l = PS.el('link'); l.rel = 'stylesheet'; l.href = l.abs = u; document.head.appendChild(l); } l.media = 'all'; }); }
css();
function live() { return A.ctx && A.ctx.state === 'running'; }
function snd(n, o) { if (live()) A.sfx(n, o); }
function hm(d, sec) { var h = d.getHours(), m = ':' + PS.pad(d.getMinutes()) + (sec ? ':' + PS.pad(d.getSeconds()) : ''); return L ? h + m : (h % 12 || 12) + m + (h < 12 ? ' AM' : ' PM'); }
function mdy(d) { d = d || new Date(); return L ? PS.pad(d.getDate()) + '.' + PS.pad(d.getMonth() + 1) + '.' + d.getFullYear() : PS.pad(d.getMonth() + 1) + '/' + PS.pad(d.getDate()) + '/' + d.getFullYear(); }
function money(v) { return '$' + v.toFixed(2); }
/* ценник. дата всегда сегодняшняя */
FL.tag = function (name, sub, lb, w, cls) {
  var h = '<b>' + name + '</b>' + (sub || ''); if (cls === 'sm') return '<div class="fl-tag sm">' + h + '<br>' + money(lb) + T(' lb', ' фунт') + '<br>' + mdy() + '</div>';
  return '<div class="fl-tag ' + (cls || '') + '">' + h + '<table><tr><td>' + w.toFixed(2) + T(' lb', ' ф.') + '</td><td>' + (lb ? money(lb) : T('ask', 'спросите')) + '</td></tr><tr><td>' + T('sell by', 'годен до') + '</td><td>' + mdy() + '</td></tr></table><img src="' + R + 'img/p/8m_bar.gif" width="60" height="12" alt="" class="noslow"></div>';
};
var ROOMS = [['STAIRS', 'ЛЕСТНИЦА'], ['HALLWAY', 'КОРИДОР'], ['PORCH', 'КРЫЛЬЦО'], ['KITCHEN', 'КУХНЯ'], ['CARPET', 'КОВЁР'], ['CLOSET', 'ШКАФ'], ['DOORBELL', 'ЗВОНОК'], ['GARAGE', 'ГАРАЖ'], ['WINDOW', 'ОКНО'], ['TOP BUNK', 'ВЕРХНЯЯ КОЙКА'], ['BASEMENT', 'ПОДВАЛ'], ['LAWN', 'ГАЗОН'], ['COUCH', 'ДИВАН'], ['ATTIC FAN', 'ВЫТЯЖКА']];

/* ================= УЧАСТОК 666 ================= */
var SAY = [0,
  ['This person has not moved in yet. Please come back soon and visit me.', 'Жилец ещё не въехал. Пожалуйста, загляните попозже и навестите меня.'],
  ['This person has not moved in yet. Please come back soon and visit me', 'Жилец ещё не въехал. Пожалуйста, загляните попозже и навестите меня'],
  ['This person has not moved in yet. Please come back soon and visit me', 'Жилец ещё не въехал. Пожалуйста, загляните попозже и навестите меня'],
  ['This person has not moved in. Please come back soon and visit me', 'Жилец не въехал. Пожалуйста, загляните попозже и навестите меня'],
  ['This person has not moved. Please come back and visit me', 'Жилец не въехал. Пожалуйста, загляните и навестите меня'],
  ['This person has moved. Please come and visit', 'Жилец въехал. Пожалуйста, загляните'],
  ['This person. Please come', 'Жилец. Пожалуйста, загляните'],
  ['Please come', 'Загляните'],
  ['Please', 'Пожалуйста']];
/* номер, чья страница, на каком шаге съехали */
var NB = [[660, "Judy's Casserole Corner", 'Запеканки от Джуди', 7], [661, 'Harlow Hawks (Not Official)', 'Harlow Hawks (неофициальная)', 8], [662, 'My Ferret', 'Мой хорёк', 6], [663, 'Nick + Stacy, June 9, 2001', 'Ник + Стейси, 9 июня 2001', 8], [664, 'Lighthouses I Have Been Inside', 'Маяки, внутри которых я был', 7], [665, 'RoshTapes', 'RoshTapes', 99], [666, '', '', 99], [667, 'empty lot', 'участок свободен', 98], [668, "Tony's Trans Am", 'Понтиак Тони', 5], [669, 'What Is My Beanie Baby Worth', 'Сколько стоит мой плюшевый мишка', 7], [670, "Bea's Cats (14)", 'Кошки Беатрис (14)', 8]];
var RULES = [['No bad language.', 'Не ругаться.'], ["Don't copy your neighbor's page. He can see it from there.", 'Не списывать страницу у соседа. Ему оттуда видно.'], ['Five megabytes. We mean it.', 'Пять мегабайт. Мы не шутим.'], ['Turn off your music when you leave.', 'Уходя, выключайте музыку.'], ['Say hello once in a while.', 'Иногда здоровайтесь.']];
var BG = ['', '#fff', '#fff', '#fff', '#d8d6d0', '#c4c2bc', '#a8a69f', '#8c8a84', '#6e6c66', '#4c4a46', '#2c2a28', '#161514', '#000', '#fff', '#8c8a84'],
    FG = ['', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#0c0b0a', '#aaa89f', '#918f87', '#7d7b73', '#000', '#000', '#000'],
    WD = [0, 620, 620, 620, 580, 540, 490, 440, 400, 370, 340, 330, 300, 620, 440];
function inside(n) { var a = []; if (n >= 4) a.push(T('one box', 'одна коробка')); if (n >= 5) a.push(T('one lamp, one chair', 'одна лампа, один стул')); if (n >= 6) a.push(T('two coats', 'два пальто')); return a.join('<br>') || T('nothing', 'ничего'); }
function guest() { /* комната гостя: из анкеты fun/room, иначе то, что и так видно по часам */
  var o = S.room, h = new Date().getHours(), g = o && o.win ? [o.win[L], o.clo[L], o.lig[L]] : [h < 7 || h > 19 ? T('window, one, dark out', 'окно, одно, на улице темно') : T('window, one, light out', 'окно, одно, на улице светло'), T('closet, door not all the way shut', 'шкаф, дверца прикрыта не до конца'), T('lamp, one, on', 'лампа, одна, горит')];
  g.push(T('chair, one, in use', 'стул, один, занят')); return g;
}
function nbs(n) {
  var h = '', d = $('#h6'); NB.forEach(function (b) {
    var no = b[0], out = n >= b[3], on = !out, nm = out ? T('moved out', 'съехали') : b[1 + L]; if (n >= 9 && n < 13 && (no < 665 || no > 667)) return; if (n >= 11 && n < 13 && no === 665) return;
    if (no === 666) { nm = n === 13 || n === 14 ? '&nbsp;' : n < 6 ? T('held', 'занято') : '&nbsp;'; on = n >= 5; } if (no === 667) { on = n === 11 || n === 14; nm = n === 11 || n === 14 ? T('you', 'вы') : n >= 8 && n < 13 ? T('held', 'занято') : b[1 + L]; } if (no === 665) nm = '<a href="' + PS.lr + 'home.html">RoshTapes</a>';
    if (n === 13) { on = no !== 667; if (no < 665 || no > 667) nm = b[1 + L]; }
    h += '<tr><td><i' + (on ? ' class="on"' : '') + '></i></td><td>' + no + '</td><td width="100%"' + (out && n !== 13 ? ' style="color:' + (n > 8 && n < 13 ? '#666' : '#555') + '"' : '') + '>' + nm + '</td></tr>';
  });
  return '<table class="nb" width="100%" cellspacing="0">' + (n < 9 || n > 12 ? '<tr><td colspan="3" style="border-bottom:1px solid"><b>' + T('Your neighbors on Maple', 'Ваши соседи по Мейпл') + '</b></td></tr>' : '') + h + '</table>';
}
function page(n) { /* html одного шага */
  var full = n < 7 || n === 13, d = new Date(), h = '';
  if (n < 9 || n > 12) h += '<div class="hd"><span class="hl">HomePage Town</span>' + (full ? '<br>' + T('Free pages for nice people. Akron, Ohio.', 'Бесплатные страницы хорошим людям. Акрон, Огайо.') + '<div style="padding-top:5px"><a href="#">' + T('Neighborhoods', 'Районы') + '</a> | <a href="#">' + T('Guidelines', 'Правила') + '</a> | <a href="#">' + T('Move in!', 'Въехать!') + '</a> | <a href="#">' + T('Help', 'Помощь') + '</a></div>' : '') + '</div>';
  if (SAY[n]) h += '<h1>' + SAY[n][L] + '</h1>'; if (n === 13) h += '<h1>' + T('This person has moved in.', 'Жилец въехал.') + '</h1>'; if (n === 14) h += '<h1>' + T('This person has moved in.&nbsp; Thank you for your help with the boxes.', 'Жилец въехал.&nbsp; Спасибо, что помогли с коробками.') + '</h1>';
  if (n >= 4 && n <= 11 || n === 14) h += '<div class="pf"><img class="noslow" src="' + P('l' + n) + '" width="' + (n < 9 ? 320 : 280) + '" height="' + (n < 9 ? 240 : 210) + '" alt=""></div>'; if (n === 13) h += '<div class="pf"><img class="noslow" id="h6p" src="' + P('l13') + '" width="560" height="420" alt=""></div>';
  if (n === 11) h += '<div style="text-align:center">667<br>' + guest().join('<br>') + '</div>';
  if (n < 10 || n > 12) h += '<table class="ft" align="center"><tr><td>' + T('Address:', 'Адрес:') + '</td><td>' + T('Maple, lot 666', 'Мейпл, участок 666') + '</td></tr>' + (n < 9 || n > 12 ? '<tr><td>' + T('Held since:', 'Занят с:') + '</td><td>' + T('November 13, 1999', '13 ноября 1999') + '</td></tr>' : '') + '<tr><td>' + T('Last updated:', 'Обновлено:') + '</td><td id="h6t">' + (n < 3 ? T('November 13, 1999', '13 ноября 1999') : PS.today(d)) + '</td></tr>' + (n < 9 || n > 12 ? '<tr><td>' + T('Visits:', 'Посещений:') + '</td><td>' + (n === 14 ? 13 : n) + '</td></tr><tr><td>' + T('Moved in so far:', 'Уже внутри:') + '</td><td>' + inside(n) + '</td></tr>' : '') + '</table>';
  if (n < 12 || n > 12) h += nbs(n);
  if (n < 10 || n === 13) { var k = n < 7 || n === 13 ? 5 : 11 - n; h += '<div class="ru">' + (n < 9 || n === 13 ? '<b>' + T('Neighborhood guidelines', 'Правила района') + '</b><br>' : '') + RULES.slice(0, k).map(function (r, i) { return (i + 1) + '. ' + r[L]; }).join('<br>') + '</div>'; }
  if (n === 10 || n === 14) h += '<div class="ru" style="text-align:center">1. ' + T('Residents remain seated.', 'Жильцы остаются на местах.') + '</div>';
  if (full) h += '<div style="border-top:1px solid;padding-top:5px;text-align:center" class="xs">&copy; 1999-2003 HomePage Town. ' + T('Support hours 9 to 6, Dave.', 'Поддержка с 9 до 6, Дэйв.') + '</div>';
  return h;
}
var AMB = { 1: { pcfan: .16 }, 4: { pcfan: .1, hum: .05 }, 6: { hum: .07 }, 7: { hum: .05, tv_behind_wall: .07 }, 8: { wind_under_door: .09 }, 9: { studio_empty_large: .1 }, 10: {} },
    ONE = { 4: ['door_thud_far', .28], 5: ['flick', .3], 6: ['socks_lino', .16, 4.5], 8: ['breaker_main_off', .22], 9: ['chair_concrete', .2, 6], 10: ['chair_creak_vintage', .22, 4] };
function amb(n) { var k = 1, a; for (var i in AMB) if (+i <= n) k = i; a = n > 11 ? {} : AMB[k]; for (var x in A.amb) if (!(x in a)) A.ambient(x, 0, 3); for (var y in a) A.ambient(y, a[y], 3); }

/* roshtapes.com/666 */
PS.init.fl_door = function () { location.replace(PS.lr + 'suspended.html'); };
PS.init.fl_lot = function (sc) {
  var box = $('#h6'), body = document.body, auto = 0, n, gen = 0; if (!box) return; A.music(null, { fade: 1 }); sc.add(function () { body.style.background = ''; });
  function step() { if (S.flags.fl_in) return 14; var m = S.m666 || 0; S.m666 = [1, 4, 8, 11, 12, 13].filter(function (x) { return x > m; })[0] || 13; PS.save(); return S.m666; }
  function draw() {
    var my = ++gen; n = step(); body.style.background = BG[n]; body.style.color = FG[n]; box.style.width = WD[n] + 'px'; box.innerHTML = page(n); box.style.visibility = ''; scrollTo(0, 0); PS.status(n > 8 && n < 13 ? '' : T('Done', 'Готово'));
    document.title = n === 13 ? T('HomePage Town: Maple 666', 'HomePage Town: Мейпл, 666') : n > 11 && n < 13 ? ' ' : n > 8 && n < 13 ? '666' : T('HomePage Town: Maple 666', 'HomePage Town: Мейпл, 666'); amb(n);
    var im = $('.pf img', box); if (im && n < 9) PS.load56(im, 700 + n * 160, 12);
    if (ONE[n]) sc.to(function () { if (my === gen) snd(ONE[n][0], { vol: ONE[n][1], dur: ONE[n][2], low: 2600 }); }, 1500);
    if (n >= 6 && n < 9) { var c = $('#h6t'); c.textContent = hm(new Date(), 1); sc.iv(function () { if (my === gen) c.textContent = hm(new Date(), 1); }, 1000); }
    if (n === 12) twelve(my); else if (n === 13) thirteen(sc, box); else if (n < 12) wait(my, ri(16, 26));
  }
  /* страница иногда обновляется сама. вкладка не видна: подождёт */
  function wait(my, s) { sc.to(function () { if (my !== gen) return; if (document.hidden) { wait(my, 8); return; } again(); }, s * 1000); }
  function again() { PS.status(T('Opening page http://homepagetown/maple/666/ ...', 'Открывается страница http://homepagetown/maple/666/ ...')); box.style.visibility = 'hidden'; sc.to(draw, ri(180, 520)); }
  function twelve(my) {
    var m = PS.el('div'); m.className = 'h6m'; box.appendChild(m);
    function after(v) { sc.to(function () { if (my !== gen) return; m.innerHTML = v === false ? T('Then we will wait.', 'Тогда подождём.') : T('Thank you.&nbsp; Please stay in your seat.', 'Спасибо.&nbsp; Оставайтесь на месте.'); }, 1400); sc.to(function () { m.innerHTML = ''; }, 9000); wait(my, 24); }
    sc.to(function () { if (my !== gen) return; if (S.asked && S.asked.suspended) { after(S.asked.suspended !== 'n'); return; } PS.every(sc, { id: 'suspended', title: 'HomePage Town', icon: '', snd: 0, pre: T('Five, and five, and two.\u00a0 Thank you for coming back.', 'Пять, и пять, и два.\u00a0 Спасибо, что возвращаетесь.'), cb: after }); }, 2600);
  }
  draw();
};
/* тринадцатый: всё снова обычное, светлое, и грузится одна картинка */
function thirteen(sc, box) {
  var im = $('#h6p'), calm = S.flags.calm || matchMedia('(prefers-reduced-motion: reduce)').matches, done = false, ready = false; A.unlock(); A.quiet(.5); im.style.clipPath = 'inset(0 0 100% 0)';
  var face = new Image(), meat = new Image(); face.src = P('face'); meat.src = P('wrap'); if (A.ctx) ['jump3', 'slam', 'chew'].forEach(function (n) { A.load(n).catch(function () {}); });
  function finish() { S.flags.meat = 1; S.flags.fl_in = Date.now(); S.flags.quiet = Date.now() + 9e4; S.flesh = S.flags.calm ? 0 : 1; PS.save(); }
  var i = 0, N = 21; sc.to(function row() { i++; im.style.clipPath = 'inset(0 0 ' + (100 - i * 100 / N) + '% 0)'; PS.status(T('(1 item remaining) Downloading picture 666.jpg', '(осталось: 1) Загружается рисунок 666.jpg')); if (i < N) sc.to(row, i > 6 && i < 12 ? ri(420, 760) : ri(160, 360)); else { PS.status(T('Done', 'Готово')); sc.to(function () { ready = true; if (live() || calm) go(); }, 2700); sc.to(go, 27000); } }, 900);
  ['pointerdown', 'keydown'].forEach(function (e) { sc.on(document, e, function () { if (ready) go(); }); });
  function go() {
    if (done) return; done = true; finish(); var l = PS.fx && PS.fx.layer ? PS.fx.layer(sc, 'background:#000;z-index:9900;overflow:hidden;cursor:none') : sc.node(PS.el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;background:#000;z-index:9900;overflow:hidden'));
    if (calm) { sc.to(function () { PS.go(PS.lr + 'ad.html'); }, 2600); return; }
    var c = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 46%;image-rendering:auto;border:0'; face.style.cssText = c; l.appendChild(face); A.sfx('jump3', { vol: .85, dur: 1.5 }); A.sfx('slam', { vol: .7 });
    face.animate([{ transform: 'scale(1.02)' }, { transform: 'scale(1.5)' }], { duration: 1050, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
    sc.to(function () { face.remove(); }, 1050);
    sc.to(function () { meat.style.cssText = c; l.appendChild(meat); var t = PS.el('div', 'position:absolute;left:50%;top:50%;margin:-80px 0 0 -115px', FL.tag(T('YOUR ROOM', 'ВАША КОМНАТА'), T('while it lasts', 'пока не разобрали'), 0, 1, 'bigt')); l.appendChild(t); A.sfx('chew', { vol: .3, low: 1500 }); }, 1900);
    sc.to(function () { l.innerHTML = ''; }, 5200); sc.to(function () { PS.go(PS.lr + 'ad.html'); }, 7000);
  }
}

/* ================= САЙТ В ЛОТКАХ ================= */
function skip() { var p = PS.page || {}; return S.flags.calm || !p.name || (p.zone || 0) >= 2 || /^((index|bagel|suspended|ad|freezer|dinner|ryan2|room|end)$|(yt|still|case|play)[_\/]|maze|tape)/.test(p.name); }
FL.apply = function (sc) {
  if (S.flags.calm) { S.flesh = 0; PS.save(); return; } if (skip()) return; css();
  var b = document.body, k = S.flesh, used = 0, off = ri(0, ROOMS.length - 1); S.flesh = k + 1; if (k >= 4) S.flesh = 0; PS.save(); b.classList.add('m-pack'); sc.add(function () { b.classList.remove('m-pack'); });
  A.music(null, { fade: .4 }); A.title(null); A.ambient('fridge', .16, 1.5); if (k >= 3) A.ambient('flies', .05, 6);
  var tk = $('#tick'); if (tk) tk.textContent = T('*** ATTENTION SHOPPERS *** STAIRS, GROUND DAILY *** THE HALLWAY IS IN AISLE 2, IT IS ALSO AISLE 2 *** PLEASE DO NOT LEAN ON THE GLASS *** THANK YOU ***', '*** ВНИМАНИЮ ПОКУПАТЕЛЕЙ *** ЛЕСТНИЦА, РУБИМ КАЖДЫЙ ДЕНЬ *** КОРИДОР В ПРОХОДЕ 2, ОН ЖЕ ПРОХОД 2 *** ПРОСЬБА НЕ ОПИРАТЬСЯ НА СТЕКЛО *** СПАСИБО ***');
  $$('#page img').forEach(function (i) {
    var w = i.width, h = i.height; if (w < 60 || h < 45 || i.id === 'banner' || used > 13 || i.closest('.tick,#head,#tv')) return; if (k === 1 && Math.random() < .35) return; used++;
    var s = PS.el('span'); s.className = 'fl-pw'; i.parentNode.insertBefore(s, i); s.appendChild(i); i.setAttribute('width', w); i.setAttribute('height', h); i.style.width = w + 'px'; i.style.height = h + 'px'; i.style.objectFit = 'cover'; i.style.imageRendering = 'auto'; i.src = P('m' + ri(0, 9));
    var q = ROOMS[(off + used) % ROOMS.length][L], big = w >= 200 && h >= 140; s.insertAdjacentHTML('beforeend', w < 86 ? '' : FL.tag(q, big ? T('ground daily', 'рубим каждый день') : '', ri(5, 39) / 10 + .09, ri(20, 460) / 100, big ? '' : 'sm'));
  });
  $$('.menu a').forEach(function (a, i) { a.insertAdjacentHTML('beforeend', '<span class="fl-pr">' + ((i * 37 + k * 11) % 90 / 100 + .29).toFixed(2) + '</span>'); });
  if (k >= 2) { var p = $('#main') || $('#page'), H = p.offsetHeight; if (getComputedStyle(p).position === 'static') p.style.position = 'relative'; for (var j = 0; j < k + 1; j++) p.appendChild(PS.el('div', 'left:' + ri(4, 70) + '%;top:' + Math.min(H - 60, ri(120, Math.max(200, Math.min(H, 1700)))) + 'px;transform:rotate(' + ri(-9, 9) + 'deg)', T('REDUCED<br>for quick sale', 'УЦЕНКА<br>берите скорее'))).className = 'fl-red'; }
  if (k >= 4) sc.to(function () { FL.receipt(sc); }, 9000);
};
/* чек: страницы, которые гость взял в руки */
FL.receipt = function (sc) {
  var N = Object.keys(S.pages || {}).filter(function (x) { return !/^(index|suspended|ad|bagel|room)$/.test(x); }).slice(-9), W = 25, sum = 0, d = new Date(), r = PS.el('div'), pr; r.className = 'fl-rc';
  function ln(a, b) { a = a.slice(0, W - b.length - 1); return a + new Array(Math.max(2, W - a.length - b.length + 1)).join(' ') + b; }
  function mid(s) { return new Array(Math.max(1, Math.floor((W - s.length) / 2) + 1)).join(' ') + s; }
  var t = [mid('HARLOW FOOD CENTER'), mid(T('Route 6, Harlow, Ohio', 'шоссе 6, Харлоу, Огайо')), mid(mdy(d) + ' ' + hm(d)), ''];
  N.forEach(function (x, i) { var v = ((i * 53 + x.length * 17) % 380) / 100 + .49; sum += v; t.push(ln(x.replace(/[_\/]index$/, '').replace(/[_\/]/g, ' ').toUpperCase(), v.toFixed(2))); });
  t.push(ln(T('BAG', 'ПАКЕТ'), '0.00'), '-------------------------', ln(T('TOTAL', 'ИТОГО'), sum.toFixed(2)), ln(T('CASH', 'НАЛИЧНЫМИ'), sum.toFixed(2)), ln(T('CHANGE', 'СДАЧА'), '0.00'), '', T('ITEMS: ', 'ТОВАРОВ: ') + N.length, T('LEFT ON THE BELT: 1', 'ОСТАЛОСЬ НА ЛЕНТЕ: 1'), '', mid(T('THANK YOU', 'СПАСИБО')), mid(T('PLEASE COME AGAIN', 'ПРИХОДИТЕ ЕЩЁ')));
  r.innerHTML = '<pre></pre>'; sc.node(r); pr = $('pre', r); var i = 0; (function row() { if (sc.dead) return; pr.textContent += (i ? '\n' : '') + t[i++]; r.style.height = Math.min(pr.offsetHeight, innerHeight / PS.z - 60) + 'px'; r.scrollTop = 9999; A.sfx('typ', { vol: .16, dur: .22, rate: 1.4 }); if (i < t.length) sc.to(row, ri(150, 330)); else { A.quiet(4); sc.to(function () { r.remove(); }, 26000); } })();
  sc.on(r, 'click', function () { if (i >= t.length) r.remove(); });
};

/* ================= ЛИСТОК СУПЕРМАРКЕТА ================= */
PS.init.fl_ad = function (sc) {
  var cart = 0, c = $('#fcart'), d = new Date(), lb = {}; $$('.fa-day').forEach(function (e) { e.textContent = PS.today(d); });
  $$('.pk[data-n]').forEach(function (p) {
    var o = p.dataset; p.insertAdjacentHTML('beforeend', o.old ? '<div class="fl-tag" style="font:16px Comic15,cursive;line-height:18px;width:74px;background:#efe6c4">' + o.n + '<br>' + o.old + '</div>' : FL.tag(o.n, o.s || '', +o.p, +o.w));
    p.style.cursor = 'pointer'; sc.on(p, 'click', function () {
      if (p.got) return; p.got = 1; cart++; A.sfx('click', { vol: .3 }); snd('chew2', { vol: .12, low: 1400, dur: .8 }); if (o.old) { c.textContent = T('That one is not ours.', 'Это не наше.'); cart--; return; }
      p.style.visibility = 'hidden'; c.textContent = T('In your cart: ', 'В корзине: ') + cart;
      if (o.you) { p.style.visibility = ''; $('.fl-tag b', p).textContent = T('SOLD', 'ПРОДАНО'); $$('.fl-tag td', p)[3].textContent = hm(new Date()); A.quiet(1.2); $$('.pk[data-n]').forEach(function (x) { x.got = 1; x.style.cursor = ''; }); sc.to(function () { c.textContent = T('Thank you. Somebody will be by.', 'Спасибо. К вам зайдут.'); }, 2400); PS.flag('fl_sold', Date.now()); }
    });
  });
};

/* ================= УЖИНЫ РАЯ =================
   52: четыре в год, 4 июля, День благодарения, Рождество, 3 марта, с июля 2006 по март 2019. дни недели настоящие */
var MENU = [['ryan tues. hot dog', 'рай вт. сосиска'], ['ryan thurs. turkey', 'рай чт. индейка'], ['deer 02', 'олень 02'],
  ['ryan sat. cake (corner)', 'рай сб. торт (угол)'], ['ryan wed. 2 hot dogs', 'рай ср. 2 сосиски'], ['ryan thurs. turkey', 'рай чт. индейка'], ['ryan tues. ham', 'рай вт. ветчина'],
  ['ryan mon. meatloaf', 'рай пн. мясной рулет'], ['ryan fri. hot dog no bun', 'рай пт. сосиска без булки'], ['ryan thurs. turkey (dark)', 'рай чт. индейка (тёмная)'], ['ryan thurs. ham again', 'рай чт. опять ветчина'],
  ['ryan tues. cake', 'рай вт. торт'], ['ryan sat. corn', 'рай сб. кукуруза'], ['ryan thurs. turkey (can)', 'рай чт. индейка (банка)'], ['ryan fri. soup w/ stars', 'рай пт. суп со звёздами'],
  ['ryan wed. spaghetti', 'рай ср. макароны'], ['ryan sun. no peas', 'рай вс. без гороха'], ['ryan thurs. turkey. peas on the side', 'рай чт. индейка. горох отдельно'], ['ryan sat. ham', 'рай сб. ветчина'],
  ['ryan thurs. cake. 25!!', 'рай чт. торт. 25!!'], ['ryan mon. hot dog', 'рай пн. сосиска'], ['ryan thurs. turkey no peas', 'рай чт. индейка без гороха'], ['ryan sun. pancakes', 'рай вс. блины'],
  ['ryan sat. grilled cheese', 'рай сб. хлеб с сыром'], ['ryan wed. hot dog', 'рай ср. сосиска'], ['ryan thurs. turkey + gravy', 'рай чт. индейка + подлива'], ['ryan tues. fish', 'рай вт. рыба'],
  ['ryan sun. tomato soup', 'рай вс. томатный суп'], ['ryan thurs. corn dog', 'рай чт. сосиска в тесте'], ['ryan thurs. turkey', 'рай чт. индейка'], ['ryan wed. ham', 'рай ср. ветчина'],
  ['ryan mon. cake', 'рай пн. торт'], ['ryan fri. corn', 'рай пт. кукуруза'], ['ryan thurs. turkey', 'рай чт. индейка'], ['ryan thurs. toast', 'рай чт. тост'],
  ['ryan tues. soup', 'рай вт. суп'], ['ryan sat.', 'рай сб.'], ['ryan thurs. turkey', 'рай чт. индейка'], ['ryan fri. crackers', 'рай пт. крекеры'],
  ['ryan thurs. juice', 'рай чт. сок'], ['ryan mon.', 'рай пн.'], ['ryan thurs. turkey', 'рай чт. индейка'], ['ryan sun.', 'рай вс.'],
  ['ryan fri.', 'рай пт.'], ['ryan tues.', 'рай вт.'], ['thurs. turkey', 'чт. индейка'], ['ryan', 'рай'], ['ryan', 'рай'], ['ryan', 'рай'], ['thurs.', 'чт.'], ['ryan', 'рай'],
  ['ryan. its ur bday', 'рай. у тебя др']];
var NOTE = { 2: ['found it on the step. already wrapped', 'лежал на ступеньке. уже завёрнутый'], 3: ['he gets the corner', 'угол всегда ему'], 7: ['mom does it better. i did it from rember', 'у мамы лучше. я по памяти'], 13: ['does say turkey', 'написано же индейка'], 14: ['i left all the stars in', 'звёзды все оставил'], 16: ['hes gonna look for the peas anyway', 'он всё равно будет искать горох'], 17: ['THERE they are', 'ВОТ он'], 19: ['5 candles. each one is 5', '5 свечек. каждая по 5'], 26: ['its looking at me', 'смотрит на меня'], 34: ['he can heat it up', 'сам подогреет'], 36: ['forgot what it is. its his tho', 'забыл что там. но это его'], 40: ['kinda light', 'лёгкий какой то'], 46: ['i didnt forget. theres just not much', 'я не забыл. просто мало'], 50: ['dont shake it', 'не тряси'], 51: ['he can have it when he gets back', 'придёт и съест'] };
var POOL = [['its frozen', 'замёрзло'], ['still good', 'нормальное ещё'], ['thats his', 'это его'], ['put it back lol', 'положи назад лол'], ['cold', 'холодное']];
function wday(ms) { return T(['sun.', 'mon.', 'tues.', 'wed.', 'thurs.', 'fri.', 'sat.'], ['вс.', 'пн.', 'вт.', 'ср.', 'чт.', 'пт.', 'сб.'])[new Date(ms).getDay()]; }
PS.init.fl_freezer = function (sc) {
  var g = $('#fz'), M = MENU.map(function (m) { return m[L]; }), pl = S.flags.fl_plate, h = ''; if (!g) return;
  if (pl) M.push((S.nick ? PS.esc(S.nick) : T('u', 'ты')) + ' ' + wday(pl) + ' ' + T('dont know what u like', 'незнаю что ты любиш'));
  M.forEach(function (t, i) { var im = i === 2 ? 8 : (i * 7 + (i >> 2) * 3) % 13; h += '<div class="fz" data-i="' + i + '"><img class="noslow" src="' + P('c' + im) + '" width="150" height="112" alt=""' + (i % 3 === 1 ? ' style="transform:scaleX(-1)"' : '') + '><b style="transform:rotate(' + ((i * 5) % 7 - 3) + 'deg)">' + t + '</b></div>'; });
  g.innerHTML = h; $('#fzn').textContent = M.length;
  sc.on(g, 'click', function (e) {
    var c = e.target.closest && e.target.closest('.fz'); if (!c || c.busy) return; var i = +c.dataset.i, b = $('b', c), o = b.innerHTML, n = i > 51 ? T('its not ready', 'ещё не готово') : (NOTE[i] || POOL[(i * 3) % POOL.length])[L];
    c.busy = 1; A.sfx('vhs_case_out', { vol: .22, low: 1700, rate: .8, dur: 1 }); b.textContent = n; b.className = 'n'; sc.to(function () { b.innerHTML = o; b.className = ''; c.busy = 0; }, 2600);
  });
};
PS.init.fl_dinner = function (sc) {
  var b = $('#dok'), n = $('#dn'), d = $('#dt'); if (d) d.textContent = PS.today(); if (!b) return;
  function done() { b.style.display = 'none'; n.style.display = ''; } if (S.flags.fl_plate) done();
  sc.on(b, 'click', function () { PS.flag('fl_plate', Date.now()); A.sfx('chair_creak_vintage', { vol: .2, low: 1800, dur: 2.5 }); sc.to(done, 700); });
};

/* ================= СОБИРАЮ РАЯ ОБРАТНО =================
   Собирается речь: запятые, «definately», шутки. Вещи просто лежат отдельными снимками. На «два» он отвечает и правит страницу за братом. */
PS.init.fl_ryan2 = function (sc) {
  var inp = $('#r2i'), out = $('#r2o'), btn = $('#r2b'), bar = $('#r2p'), pc = $('#r2n'), hint = $('#r2h'), busy = 0, tm = 0, fixed = 0; if (!inp) return; S.r2 = S.r2 || 0;
  function p() { return Math.min(99, 62 + S.r2 * 5); }
  function show() { var v = p(); bar.style.width = v + '%'; pc.textContent = v; $$('.r2l').forEach(function (e) { e.style.display = +e.dataset.p <= v ? '' : 'none'; }); }
  function ryan(s) {
    var w = s.split(/\s+/).filter(Boolean).length, q;
    if (L) {
      s = (' ' + s + ' ').replace(/ (лол|ахах\S*|хах\S*)(?=[ .,!?])/gi, ' ').replace(/ незнаю/gi, ' не знаю').replace(/ севодня/gi, ' сегодня').replace(/ (чо|чё)(?=[ ?])/gi, ' что').replace(/ в общем/gi, ' вообщем');
      q = ['Для протокола: слов ' + w + '.', 'Технически.', 'Нормально.', 'Я посчитал.', 'Видимо.', 'Запятую я бы поставил раньше.'];
    } else {
      s = s.replace(/\blol\b|\blmao\b|\bhaha\w*/gi, '').replace(/\bi\b/g, 'I').replace(/\bim\b/gi, "I'm").replace(/\bdont\b/gi, "don't").replace(/\bcant\b/gi, "can't").replace(/\bwont\b/gi, "won't").replace(/\bthats\b/gi, "that's").replace(/\bwhats\b/gi, "what's").replace(/\bur\b/gi, 'your').replace(/\bu\b/gi, 'you').replace(/\br\b/gi, 'are').replace(/definitely/gi, 'definately');
      q = ["For the record, that's " + w + (w === 1 ? ' word.' : ' words.'), 'Technically.', "It's fine.", 'I counted.', 'Apparently.', 'I would have put the comma sooner.'];
    }
    s = s.replace(/\s+/g, ' ').trim().replace(/[!.]+$/, ''); if (!s) return q[2]; s = s.charAt(0).toUpperCase() + s.slice(1); if (!/\?$/.test(s)) s += '.'; return s + ' ' + q[S.r2 % q.length];
  }
  function say(t, ms, cb) {
    busy = 1; out.textContent = ''; var i = 0;
    function k() { out.textContent = '> ' + t.slice(0, ++i); if (i % 2) snd('key', { vol: .12 }); if (i < t.length) sc.to(k, ri(45, 130)); else { busy = 0; if (cb) cb(); } }
    sc.to(k, ms);
  }
  /* он правит страницу. по одной строке */
  function fix() {
    if (fixed) return; fixed = 1; var F = $$('#r2 [data-fix]').filter(function (e) { return e.offsetHeight; }), i = 0;
    function nx() { var e = F[i++]; if (!e) { A.ambient('hum', 0, 6); return; } sc.to(function () { e.textContent = e.dataset.fix; snd('key', { vol: .16 }); nx(); }, ri(700, 1700)); }
    nx();
  }
  function go() {
    var s = inp.value.trim(); if (!s || busy) return; clearTimeout(tm); inp.value = ''; var k = s.toLowerCase().replace(/[^a-zа-яё0-9 ]/g, '').trim(); hint.textContent = '';
    if (/^(two|2|два|второй|двое)$/.test(k)) { S.r2++; PS.save(); show(); say(T('Here.', 'Здесь.'), 1300, function () { snd('knock_under_floor', { vol: .22, low: 900, dur: 1.6 }); sc.to(fix, 1800); }); return; }
    if (/^(three|3|три)$/.test(k)) { say(T("Don't.", 'Не надо.'), 500); return; }
    if (/^(ryan|райан|рай|static86)$/.test(k)) { busy = 1; out.textContent = ''; sc.to(function () { busy = 0; hint.textContent = T('see. nothing', 'видиш. молчит'); }, 3600); return; }
    if (/^(rosh|рош|roshtapes)$/.test(k)) { say(T('Which one.', 'Который.'), 1500); return; }
    if (/^(danny|дэнни|дени|дэни)$/.test(k)) { say(T("He's typing. Give him a minute.", 'Он печатает. Дайте ему минуту.'), 1800); return; }
    if (!S.r2s) S.r2s = s.slice(0, 60); S.r2++; PS.save(); show();
    say(p() >= 97 && S.r2 % 2 ? T('You said "', 'Сначала было «') + S.r2s + T('" first. That was better.', '». Так было лучше.') : ryan(s), Math.max(250, 1500 - S.r2 * 160));
  }
  show(); sc.on(btn, 'click', go); sc.on(inp, 'keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  /* с 91 % он не ждёт, пока вы закончите */
  sc.on(inp, 'input', function () { clearTimeout(tm); if (p() >= 91 && inp.value.trim().length > 2) tm = sc.to(go, 1500); });
};
})();
