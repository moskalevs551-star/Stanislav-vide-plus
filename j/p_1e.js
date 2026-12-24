/* p_1e.js -- static86. jokes, html homework, search, the radio thing. if something here is broken it was broken when i got it */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, T = PS.t, $ = PS.$, $$ = PS.$$, esc = PS.esc;

/* =================== jokes: JOKE-O-MATIC 2000 =================== */
var JK = T([
  'Why did the modem cross the road? NO CARRIER',
  'There are 10 kinds of people in the world: people who understand binary, and Tyler.',
  'What\'s the difference between Harlow and yogurt? If you leave yogurt alone for a hundred years it gets a culture.',
  'Ohio has four seasons: winter, still winter, almost winter, and construction.',
  'Man goes to the doctor. "Doctor, it hurts when I do this." Doctor: "That\'ll be eighty-five dollars."',
  'What did the left sock say to the right sock? Nothing. The dryer got him.',
  'ERROR 17: joke not found. Press any key to continue. (Not that one.)',
  'Teacher: "Tyler, use the word \'defeat\' in a sentence." Tyler: "BROWNS."',
  'How do you keep a Browns fan in suspense?'
], [
  'Почему модем перешёл дорогу? NO CARRIER',
  'Людей на свете 10 видов: те, кто понимает двоичную систему, и Тайлер.',
  'Чем Харлоу отличается от йогурта? Если йогурт оставить на сто лет, в нём заведётся культура.',
  'В Огайо четыре времени года: зима, ещё зима, почти зима и ремонт дороги.',
  'Приходит мужик к врачу: "Доктор, когда я делаю вот так, мне больно". Доктор: "С вас восемьдесят пять долларов".',
  'Что левый носок сказал правому? Ничего. Правого съела сушилка.',
  'ОШИБКА 17: шутка не найдена. Нажмите любую клавишу. (Не эту.)',
  'Учительница: "Тайлер, составь предложение со словом НИКАК". Тайлер: "Никак".',
  'Как держать болельщика "Браунс" в напряжении?'
]), jk = [];
PS.init.e1_jokes = function (sc) {
  var o = $('#e1jo'), n = 0; sc.on($('#e1jb'), 'click', function () {
    if (!jk.length) { if (n) { o.textContent = T('That\'s all of them. It\'s a small machine. Hit it again and they start over.', 'Всё, кончились. Машинка маленькая. Нажмёшь ещё раз, пойдут по второму кругу.'); n = 0; return; } jk = PS.shuffle(JK); }
    n++; A.sfx('typ', { vol: .3, dur: .5 }); o.textContent = '...'; sc.to(function () { o.textContent = jk.pop(); }, 420);
  });
};

/* =================== chain letter =================== */
PS.init.e1_chain = function (sc) {
  $$('.e1fw').forEach(function (b) { sc.on(b, 'click', function () { PS.win({ sc: sc, title: 'TownMail', icon: 'info', body: T('This message was already sent.', 'Это письмо уже отправлено.') }); }); });
};

/* =================== south park =================== */
PS.init.e1_southpark = function (sc) {
  var k = $('#ken'), n = 0; sc.on($('#kenb'), 'click', function () { n++; k.textContent = +k.textContent + 1; A.sfx('bone', { vol: .3 }); if (n === 5) $('#kenn').textContent = T('Ryan: You have to actually watch them. You can\'t just click.', 'Рай: Их надо смотреть, а не нажимать.'); });
};

/* =================== lesson 10: try it yourself =================== */
var OKT = 'b i u center font br hr table tbody tr td th p h1 h2 h3 pre ul ol li img marquee tt small big strong em s'.split(' '), OKA = 'color size face align width height border cellpadding cellspacing bgcolor alt'.split(' ');
function clean(html) {
  var d = new DOMParser().parseFromString('<body>' + html, 'text/html'), pics = { 'bagel.jpg': ['p/dog1.jpg', 160], 'fire.gif': ['g/fire_wide.gif', 0], 'smile.gif': ['g/smile_big.gif', 0] };
  $$('*', d.body).reverse().forEach(function (e) {
    var t = e.tagName.toLowerCase(); if (OKT.indexOf(t) < 0) { var x = d.createDocumentFragment(); if (!/^(script|style|iframe|object|embed)$/.test(t)) while (e.firstChild) x.appendChild(e.firstChild); e.parentNode.replaceChild(x, e); return; }
    var src = t === 'img' ? (e.getAttribute('src') || '') : ''; [].slice.call(e.attributes).forEach(function (a) { if (OKA.indexOf(a.name) < 0) e.removeAttribute(a.name); });
    if (t === 'img') { var p = pics[src]; if (p) { e.src = PS.root + 'img/' + p[0]; if (p[1] && !e.getAttribute('width')) e.width = p[1]; } else e.parentNode.replaceChild(d.createTextNode('[x]'), e); }
  });
  return d.body.innerHTML;
}
function grade(v) {
  var o = (v.match(/<[a-z][^>]*>/gi) || []).map(function (x) { return /^<([a-z0-9]+)/i.exec(x)[1].toLowerCase(); }).filter(function (x) { return !/^(br|hr|img|li|p|td|tr|tbody)$/.test(x); }), c = (v.match(/<\/[a-z0-9]+/gi) || []).map(function (x) { return x.slice(2).toLowerCase(); }), open = o.filter(function (x) { var i = c.indexOf(x); if (i < 0) return true; c.splice(i, 1); return false; }), mq = o.filter(function (x) { return x === 'marquee'; }).length, src = /<img[^>]+src="?([^"> ]+)/i.exec(v);
  if (!v.trim()) return T('You turned in a blank page.', 'Сдан пустой лист.');
  if (open.length) return T('Close your tags. You left open: ', 'Закрывай теги. Не закрыто: ') + open.map(function (x) { return '<' + x + '>'; }).join(' ');
  if (mq > 1) return T('One marquee. One. We talked about this.', 'Одна бегущая строка. Одна. Мы это обсуждали.');
  if (src && !/^(bagel\.jpg|fire\.gif|smile\.gif)$/.test(src[1])) return /^(bagel\.jpg|fire\.gif|smile\.gif)$/i.test(src[1]) ? T('Capital letters. See lesson 3.', 'Большие буквы. См. урок 3.') : T('There\'s no file called that. I gave you three: bagel.jpg, fire.gif, smile.gif', 'Такого файла нет. Есть три: bagel.jpg, fire.gif, smile.gif');
  if (!o.length && !src && v.indexOf('<') < 0) return T('That\'s not HTML, that\'s typing.', 'Это не HTML, это просто текст.');
  if (/bagel\.jpg/.test(v)) return T('A. Good subject.', '5. Тема хорошая.');
  return PS.pick([T('B+. It works.', '4 с плюсом. Работает.'), T('B. Nothing\'s on fire.', '4. Ничего не горит.'), T('A-. I would have used a table.', '5 с минусом. Я бы сделал таблицей.')]);
}
PS.init.e1_html = function (sc) {
  var i = $('#e1hi'), o = $('#e1ho'), g = $('#e1hg'); sc.on($('#e1hb'), 'click', function () { A.sfx('hdd', { vol: .25, dur: .8 }); g.textContent = '...'; sc.to(function () { o.innerHTML = clean(i.value); g.textContent = '> ' + grade(i.value); }, 500); });
};

/* =================== search =================== */
var SP = [
  [/^(bagel1998|gramoo|1141|rosh12)$/, function () { return [0, T('That\'s not a word, that\'s a password. Passwords go in the other box.', 'Это не слово, это пароль. Пароли вводят в другое окошко.')]; }],
  [/^\d\d-\d{3,4}$/, function () { return [0, T('That looks like a case number. We don\'t have cases. The police have cases.', 'Похоже на номер дела. У нас дел нет. Дела у полиции.'), 'town/police/index.html', 'Harlow Police Department']; }],
  [/^(swap ?line|am radio|radio|барахолка|радио)$/, function () { return [1, '', 'numbers.html', 'SWAP LINE']; }],
  [/^(321|05)$/, function () { return [1, '', 'tv.html', T('our tv', 'наш телевизор')]; }],
  [/^(mirror|зеркало)$/, function () { return [1, '', 'mirror.html', 'font test 3']; }],
  [/^(hl3|half-?life 3|халфа 3)$/, function () { return [0, T('Let\'s get through 2 first.', 'Давайте сначала дождёмся второй.')]; }],
  [/^(hl2|half-?life 2|release date|халфа 2|дата выхода)$/, function () { return [1, T('Days until it comes out: ', 'Дней до выхода: ') + PS.hl2().split(' ')[0] + T('. Yes, minus.', '. Да, минус.'), 'halflife.html', 'Half-Life']; }],
  [/last name|surname|фамили/, function () { return [0, T('Nice try. Mom said no.', 'Хорошая попытка. Мама не разрешила.')]; }],
  [/^(warez|crack|cracks|serial|kazaa|napster|free mp3s?|кряк|кряки|скачать бесплатно|mp3)$/, function () { return [0, T('Mom reads this log.', 'Этот журнал читает мама.')]; }],
  [/^(help|помощь|\?)$/, function () { return [0, T('Click on something. If that doesn\'t work, restart.', 'Нажми на что-нибудь. Не помогло, перезагрузись.')]; }],
  [/^(test|тест|asdf.*|фыва.*|123)$/, function () { return [0, T('It works.', 'Работает.')]; }]
];
PS.init.e1_search = function (sc) {
  var f = $('#sf'), i = $('#sq'), o = $('#sr'), C = PS.corpus || [];
  function row(p, t, x) { return '<a href="' + PS.lr + p + '"><b>' + esc(t || p) + '</b></a><br>' + x + '<br><span class="xs gr">/' + p + '</span><br><br>'; }
  function run(q0) {
    var q = q0.trim().toLowerCase().replace(/\s+/g, ' '), out = [], n = 0, note = ''; if (!q) return;
    if (/^(the )?back ?rooms?$|^б[еэ]к ?рум[сз]?ы?$|^закулисье$|^no ?clip$|^ноу?клип$|^liminal( spaces?)?$|^лиминал/.test(q) && PS.fall && !S.flags.calm) { i.blur(); PS.fall('maze.html'); return; }
    if (q === '666' && !S.flags.calm) { PS.go(PS.lr + 'suspended.html'); return; }
    if (/^(iamhere|i am here)$/.test(q)) { PS.go(PS.lr + 'visitors/index.html#v1568'); return; }
    if (PS.callYo && /^(ёши|еши|yoshie|кимура|kimura)/.test(q) && !S.flags.calm) { i.value = ''; i.blur(); PS.callYo(sc); }
    if (S.said) { S.said.push(q); S.said = S.said.slice(-60); PS.save(); }
    A.sfx('hdd', { vol: .3, dur: 1.4 }); o.innerHTML = '<div class="c s">' + T('looking...', 'ищу...') + '</div>';
    sc.to(function () {
      SP.some(function (r) { if (!r[0].test(q)) return false; var v = r[1](); note = v[1]; if (v[2]) { out.push(row(v[2], v[3], '')); n += v[0]; } return true; });
      var H = C.map(function (c) { var t = Math.max((c[1] || '').toLowerCase().indexOf(q), c[0].replace('.html', '') === q ? 0 : -1), b = c[2].toLowerCase().indexOf(q); return [c[0].replace('.html', '') === q || (c[1] || '').replace(/ /g, '').toLowerCase() === q ? 0 : t >= 0 ? 1 : b >= 0 ? 2 : 9, c, b]; }).filter(function (x) { return x[0] < 9; }).sort(function (a, b) { return a[0] - b[0]; });
      H.slice(0, 15).forEach(function (x) { var c = x[1], b = x[2], s = b < 0 ? esc(c[2].slice(0, 90)) + '...' : (b > 45 ? '...' : '') + esc(c[2].slice(Math.max(0, b - 45), b)) + '<b class="y">' + esc(c[2].slice(b, b + q.length)) + '</b>' + esc(c[2].slice(b + q.length, b + q.length + 70)) + '...'; out.push(row(c[0], c[1], s)); }); n += H.length;
      o.innerHTML = '<div class="box"><div class="b s">' + T('Found: ', 'Найдено: ') + n + '. ' + T('Pages looked at: ', 'Просмотрено страниц: ') + C.length + '.<br><br>' + (note ? '<span class="m lg">&gt; ' + esc(note) + '</span><br><br>' : '') + out.join('') + (H.length > 15 ? T('...and ', '...и ещё ') + (H.length - 15) + T(' more. Be more specific.', '. Спроси точнее.') : '') + (!n && !note ? T('Nothing. Check the spelling. Tyler, this means you.', 'Ничего. Проверь, как написано. Тайлер, это тебе.') : '') + '</div></div>';
    }, 800);
  }
  f.onsubmit = function (e) { e.preventDefault(); run(i.value); return false; };
  $$('#e1top a').forEach(function (a) { sc.on(a, 'click', function (e) { e.preventDefault(); e.stopPropagation(); i.value = a.textContent; run(a.textContent); }); });
};

/* =================== site map =================== */
PS.init.e1_sitemap = function () {
  var m = $('#smap'), a = $$('a', m).length, n = Object.keys(S.pages).length; if (m) m.insertAdjacentHTML('beforeend', '<br><b>' + T('files: ', 'файлов: ') + a + '</b><br>' + T('you have been to: ', 'ты был на: ') + n + (n > 12 ? '<br><span class="gr">' + T('ryan: a page doesn\'t have to be on here to exist. see htmlhelp', 'рай: чтобы страница была, ей необязательно быть в этом списке. см. htmlhelp') + '</span>' : ''));
};

/* =================== PageTidy / Переводчик: проба =================== */
function tidy(v) {
  var N = [], b = T('PageTidy', 'переводчик'); function r(re, to, note) { var was = 0; v = v.replace(re, function (m) { was = 1; var x = typeof to === 'function' ? to.apply(null, arguments) : to; return x; }); if (was && note) N.push(note); }
  if (!PS.ru) {
    r(/(^|[^\w'])(?:lol|lmao|haha+|hehe+|omg|rofl|j\/k)(?![\w'])/gi, function (m, a) { return a; }, 'laughter removed'); r(/\bteh\b/gi, 'the', '"teh" corrected to "the"'); r(/\bdefin(?:a|i)te?ly\b|\bdefinatly\b/gi, 'definitely', ''); r(/\balot\b/gi, 'a lot', '"alot" corrected to "a lot"'); r(/\bu\b/gi, 'you'); r(/\bur\b/gi, 'your'); r(/\br\b/gi, 'are');
    r(/\bmy (mom|mommy|ma)\b|\bmom(my)?\b/gi, 'Mother', '"mom" corrected to "Mother"');
    r(/\bI'?m\b|\bI am\b/gi, 'we are', '"I" corrected to "we"'); r(/\bI was\b/gi, 'we were', '"I" corrected to "we"'); r(/\bI'?ve\b/gi, 'we have', '"I" corrected to "we"'); r(/\bI'?ll\b/gi, 'we will', '"I" corrected to "we"'); r(/\bI\b/gi, 'we', '"I" corrected to "we"'); r(/\bmyself\b/gi, 'ourselves'); r(/\bmy\b/gi, 'our', '"my" corrected to "our"'); r(/\bme\b/gi, 'us', '"me" corrected to "us"'); r(/\balone\b/gi, 'together', '"alone" corrected to "together"');
    r(/\bdon'?t\b/gi, 'do not'); r(/\bcan'?t\b/gi, 'cannot'); r(/\bdidn'?t\b/gi, 'did not'); r(/\bit'?s\b/gi, 'it is'); r(/\bthat'?s\b/gi, 'that is'); r(/\bwont\b|\bwon't\b/gi, 'will not'); r(/\bhe'?s\b/gi, 'he is'); r(/\bshe'?s\b/gi, 'she is'); r(/\bgonna\b/gi, 'going to'); r(/\bwanna\b/gi, 'want to'); r(/\bcuz\b/gi, 'because');
  } else {
    var W = '(^|[^а-яёa-z])', E = '(?![а-яёa-z])', R = function (s) { return new RegExp(W + '(?:' + s + ')' + E, 'gi'); }, P = function (x) { return function (m, a) { return a + x; }; };
    r(R('лол|ахаха*|хаха+|хех|гы|ржу'), P(''), 'смех убран'); r(R('вообщем'), P('в общем'), '«вообщем» исправлено на «в общем»'); r(R('чё|чо'), P('что')); r(R('ваще'), P('вообще')); r(R('щас'), P('сейчас'));
    r(R('моя мама|моя мать|мама|мамка'), P('матушка'), '«мама» исправлено на «матушка»'); r(R('мою маму|маму'), P('матушку'), '«мама» исправлено на «матушка»'); r(R('маме'), P('матушке'), '«мама» исправлено на «матушка»'); r(R('мамой'), P('матушкой'), '«мама» исправлено на «матушка»');
    r(R('я'), P('мы'), '«я» исправлено на «мы»'); r(R('меня'), P('нас'), '«меня» исправлено на «нас»'); r(R('мне'), P('нам'), '«мне» исправлено на «нам»'); r(R('мной'), P('нами')); r(R('мой'), P('наш'), '«мой» исправлено на «наш»'); r(R('моя'), P('наша')); r(R('моё|мое'), P('наше')); r(R('мои'), P('наши')); r(R('один|одна'), P('вместе'), '«один» исправлено на «вместе»'); r(R('ты'), P('вы')); r(R('тебя'), P('вас')); r(R('тебе'), P('вам'));
  }
  v = v.replace(/!+|\.{2,}|[:;=]-?[)(DPp]+|\){2,}|~+|\*+/g, '.').replace(/\?+/g, '?').replace(/\s*([.,?])(?:\s*[.,])*/g, '$1').replace(/\s+/g, ' ').replace(/^[\s.,]+/, '').trim(); if (v && !/[.?]$/.test(v)) v += '.';
  v = v.replace(/(^|[.?]\s*)([a-zа-яё])/g, function (m, a, c) { return a + c.toUpperCase(); });
  return { h: esc(v).replace(/([.?])\s+/g, '$1&nbsp; '), n: N.filter(function (x, k) { return x && N.indexOf(x) === k; }).slice(0, 4).map(function (x) { return '[' + b + ': ' + esc(x) + ']'; }).join('<br>') };
}
PS.init.e1_tidy = function (sc) {
  var i = $('#e1ti'), o = $('#e1to'); sc.on($('#e1tb'), 'click', function () { if (!i.value.trim()) return; o.innerHTML = '...'; sc.to(function () { var r = tidy(i.value.slice(0, 400)); o.innerHTML = (r.h || T('There was nothing left to correct.', 'Исправлять больше нечего.')) + (r.n ? '<br><br><i style="color:#666">' + r.n + '</i>' : ''); }, 700); });
};

/* =================== thanks: quiet mode =================== */
PS.init.e1_quiet = function (sc) {
  var c = $('#e1q'), o = $('#e1qs'); function show() { c.checked = !!S.flags.calm; o.textContent = S.flags.calm ? T('Quiet mode is ON.', 'Тихий режим ВКЛЮЧЁН.') : T('Quiet mode is off.', 'Тихий режим выключен.'); } show();
  sc.on(c, 'change', function () { PS.flag('calm', c.checked ? 1 : 0); show(); });
};

/* =================== 404 =================== */
PS.init.e1_404 = function (sc) {
  var base = new URL(PS.root).pathname, p = location.pathname.replace(base, ''), ru = PS.ru || /^ru\//.test(p); try { p = decodeURIComponent(p); } catch (e) {} p = p.replace(/^ru\//, '').replace(/^\/+/, ''); var q = p.replace(/\/$|\/?index\.html$|\.html$/g, '').toLowerCase(), h = $('#e4h'), t = $('#e4t');
  function L(en, r) { return ru ? r : en; }
  if (q && q !== '404') $('#e4u').textContent = '/' + p;
  if (q === '666') { PS.go(PS.root + (ru ? 'ru/' : '') + 'suspended.html'); return; } if (q === '321' || q === '05') { PS.go(PS.root + (ru ? 'ru/' : '') + 'tv.html'); return; } if (q === 'iamhere') { PS.go(PS.root + (ru ? 'ru/' : '') + 'visitors/index.html#v1568'); return; }
  var W = { 'bagel': ['OK', L('Woof.', 'Гав.')], 'hl3': ['Not Found', L('Ryan is waiting. He is very patient.', 'Рай ждёт. Он терпеливый.')], 'hl2': ['Not Found', L('See above.', 'Аналогично.')], 'admin': ['Unauthorized', L('Administrators: 1. He has a history test tomorrow.', 'Администраторов: 1. У него завтра контрольная по истории.')], 'tyler': ['Payment Required', L('$11.00', '11 долларов 00 центов')], 'homework': ['Not Found', L('The dog has it.', 'Она у собаки.')], 'exit': ['Not Found', L('Use the X in the corner.', 'Крестик в углу.')], 'coffee': ["I'm a teapot", L('Dave says this is a real error.', 'Дэйв говорит, это настоящая ошибка.')], 'mom': ['Forbidden', L('She works nights. Let her sleep.', 'Она после ночной. Пусть поспит.')] }[{ 'бейгл': 'bagel', 'тайлер': 'tyler', 'уроки': 'homework', 'выход': 'exit', 'кофе': 'coffee', 'мама': 'mom' }[q] || q];
  var bk = $('#e4k'); if (ru && !PS.ru && bk) { bk.textContent = 'на главную'; bk.href = PS.root + 'ru/home.html'; }
  if (W) { h.textContent = W[0]; t.textContent = W[1]; return; }
  if (ru && !PS.ru) { h.textContent = 'Страница не найдена'; $('#e4a').textContent = 'Запрошенный адрес'; $('#e4b').textContent = 'на этом сервере не найден.'; }
};

/* =================== under: шлагбаум =================== */
PS.init.e1_under = function (sc) {
  var b = $('#e1bar'), up = 0, o = $('#e1past'); function go() { up = !up; A.sfx('servo', { vol: .3, dur: 1.6 }); b.style.transform = up ? 'rotate(-62deg)' : ''; sc.to(function () { o.style.visibility = up ? 'visible' : 'hidden'; }, up ? 1300 : 200); }
  sc.on(b, 'click', go); sc.on($('#e1post'), 'click', go);
};

/* =================== font test 3 =================== */
PS.init.e1_mirror = function (sc) {
  var i = $('#e1mi'), a = $('#e1ma'), b = $('#e1mb');
  sc.on(i, 'input', function () { var v = i.value.slice(0, 80); a.textContent = v; b.textContent = v; });
  sc.on($('#e1mf'), 'click', function () {
    fetch(PS.lr + 'home.html').then(function (r) { return r.text(); }).then(function (t) {
      if (sc.dead) return; var d = new DOMParser().parseFromString(t, 'text/html'), h = $('#mirror'), u = new URL(PS.lr + 'home.html'); $$('script,style', d).forEach(function (s) { s.remove(); }); $$('img', d).forEach(function (m) { m.src = new URL(m.getAttribute('src'), u).href; }); $$('a', d).forEach(function (m) { m.href = new URL(m.getAttribute('href') || '#', u).href; }); $$('[id]', d).forEach(function (m) { if (m.id !== 'page') m.removeAttribute('id'); });
      h.innerHTML = d.getElementById('page').innerHTML; h.style.transform = 'scaleX(-1)'; A.music(null, { fade: 1 }); scrollTo(0, 0);
      if (matchMedia('(pointer:coarse)').matches) return; sc.node(PS.el('style', '', '*{cursor:none!important}')); var c = FX.cursor(sc, innerWidth - FX.mouse.x, FX.mouse.y); c.style.transform = 'scaleX(-1)'; sc.on(document, 'mousemove', function (e) { var X = innerWidth - e.clientX, Y = e.clientY; sc.to(function () { c.go(X, Y, 60); }, 700); });
    });
  });
};
})();
