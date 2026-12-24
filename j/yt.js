/* yt.js: the whole tube on one page of code. 6/21/2008
   it doesnt open from here so i made my own. the videos come in by themselves, i only put them on the shelf
   everybody joined the same day!! that was nice of them */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$, esc = PS.esc, pad = PS.pad;
var Y = S.yt = S.yt || {}; Y.w = Y.w || []; Y.f = Y.f || []; Y.q = Y.q || []; Y.r = Y.r || {}; Y.c = Y.c || {};
/* Y: w просмотрено [id, когда], f избранное, q сохранённые, r оценки, c голоса за комментарии, sub подписка, in вход, z попытки открыть 0:47, fu завтрашний заход */
var own = Object.prototype.hasOwnProperty, IM = PS.root + 'img/yt/', UI = IM + 'ui/', REAL = 'https://www.youtube.com/', CH = REAL + '@roshtapes', L47 = '0_47_111393';
var V, BY, LONG, SHRT, X47, root, sc, page, here;
function U(p) { return PS.lr + 'yt/' + p; }
function wu(v) { return U('watch.html?v=' + v.id); }
function uu(n) { return n === 'RoshTapes' ? U('channel.html') : U('user.html?u=' + encodeURIComponent(n)); }
function arg(k) { return new URLSearchParams(location.search).get(k); }
function has(o, k) { return own.call(o, k); }
function me() { return S.nick || T('guest', 'гость') + PS.no(); }
function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function plu(n, a, b, c) { n %= 100; if (n > 10 && n < 20) return c; n %= 10; return n === 1 ? a : n > 1 && n < 5 ? b : c; }
function a(h, t, c) { return '<a href="' + h + '"' + (c ? ' class="' + c + '"' : '') + '>' + t + '</a>'; }
function act(k, t, c, x) { return '<a href="#" data-y="' + k + '"' + (c ? ' class="' + c + '"' : '') + (x || '') + '>' + t + '</a>'; }

/* ---------- данные ---------- */
function load() {
  if (V) return; V = []; BY = Object.create(null);
  PS.ytd.v.forEach(function (r, i) { var v = { id: r[0], t: r[1], s: r[2], d: r[3], n: r[4], x: r[5], g: r[6].split(' ').filter(Boolean), c: r[7], w: r[8], i: i }; V.push(v); BY[v.id] = v; });
  LONG = V.filter(function (v) { return !v.s; }); SHRT = V.filter(function (v) { return v.s; });
  X47 = BY[L47] = { id: L47, t: T('untitled', 'без названия'), s: 0, d: '1993-11-13', n: 47, x: '', g: ['5'], c: 1, w: 0, i: V.length, no: 1 };
}
function run(n) { var h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60; return (h ? h + ':' : '') + pad(m) + ':' + pad(Math.floor(n % 60)); }
function dt(s) { return new Date(s + 'T12:00:00'); }
function date(s) { var d = typeof s === 'string' ? dt(s) : s; return PS.ru ? pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() : PS.today(d); }
function clock(d) { return PS.ru ? d.getHours() + ':' + pad(d.getMinutes()) : (d.getHours() % 12 || 12) + ':' + pad(d.getMinutes()) + (d.getHours() < 12 ? ' AM' : ' PM'); }
function ago(ms) {
  var m = Math.floor(ms / 6e4), h = Math.floor(m / 60), d = Math.floor(h / 24), y = Math.floor(d / 365.2);
  function w(n, e, r) { return PS.ru ? n + ' ' + (r === 'г' ? plu(n, 'год', 'года', 'лет') : r) + ' назад' : n + ' ' + e + (n > 1 ? 's' : '') + ' ago'; }
  if (m < 1) return T('just now', 'только что'); if (m < 60) return w(m, 'minute', 'мин.'); if (h < 24) return w(h, 'hour', 'ч.'); if (d < 7) return w(d, 'day', 'дн.'); if (d < 31) return w(Math.floor(d / 7), 'week', 'нед.'); if (y < 1) return w(Math.min(11, Math.max(1, Math.floor(d / 30.4))), 'month', 'мес.'); return w(y, 'year', 'г');
}
function added(v) { return ago(Date.now() - dt(v.d)); }
/* завтра, 2:47 ночи. один раз назначено и больше не меняется, пока не наступит */
function fut() { if (!Y.fu || Y.fu < Date.now() - 6048e5) { var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(2, 47, 0, 0); Y.fu = +d; PS.save(); } return Y.fu; }
function when(ts) { var d = new Date(ts), n = new Date(), k = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(n).setHours(0, 0, 0, 0)) / 864e5); return (k === 1 ? T('tomorrow', 'завтра') : k === 0 ? T('today', 'сегодня') : k === -1 ? T('yesterday', 'вчера') : k < 0 ? ago(-k * 864e5) : date(d)) + ', ' + clock(d); }
function seen(id) { return Y.w.filter(function (x) { return x[0] === id; }).length; }
function num(n) { return PS.ru ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
/* просмотры настоящие, с канала. твой сверху. не досчитан только один ролик */
function views(v) { return v.w ? num(v.w + seen(v.id)) : '<span class="cn">' + T('counting...', 'считаем...') + '</span>'; }

/* ---------- кусочки страниц ---------- */
function pic(v) { return IM + (v.s ? 'v/' : '') + v.id + '.jpg'; }
function th(v, k, ql) { return '<div class="tw t' + k + (v.no ? ' no' : v.s ? ' up' : '') + '"><a href="' + wu(v) + '"><img src="' + (v.no ? UI + 'none.gif' : pic(v)) + '" alt="' + esc(v.t) + '" title="' + esc(v.t) + '"></a>' + (ql && !v.no ? '<img class="ql" src="' + UI + (Y.q.indexOf(v.id) < 0 ? 'plus' : 'plus1') + '.png" data-q="' + v.id + '" alt="+" title="' + T('Add Video to QuickList', 'Сохранить видео') + '">' : '') + '</div>'; }
/* оценки ставят только свои. кто писал под роликом, тот и голосовал, остальные через раз. хозяин всем ставит пять, но до всех ещё не дошёл */
function rated(v) {
  if (v.no) return { l: [], a: 0 }; var h = hash(v.id + 'r'), who = coms(v).map(function (c) { return c.u; }), l = [];
  if (v.s && v.i > 14 && h % 11 === 0 && !who.length) return { l: [], a: Y.r[v.id] || 0, me: Y.r[v.id] };
  [['RoshTapes', 5, 5, 1], ['xX_Slayer_xX', 3, 5, 3], ['AsHLeY', 4, 5, 2], ['Marv', 4, 4, 4], ['static86', 3, 4, 9]].forEach(function (p, i) { var k = h >>> i * 3; if (p[3] === 1 || who.indexOf(p[0]) >= 0 || k % p[3] === 0) l.push([p[0], p[1] + k % (p[2] - p[1] + 1)]); });
  var m = Y.r[v.id], s = l.reduce(function (n, x) { return n + x[1]; }, m || 0); return { l: l, a: Math.round(s / (l.length + (m ? 1 : 0)) * 2) / 2, me: m };
}
function voters(r, all) { var l = r.l.map(function (x) { return x[0]; }); if (r.me) l.push(T('you', 'ты')); if (!l.length) return T('nobody rated this yet', 'пока никто не оценил'); return all || l.length < 3 ? T('rated by: ', 'оценили: ') + l.join(', ') : l[0] + ', ' + l[l.length - 1] + T(' and ' + (l.length - 2) + ' more', ' и ещё ' + (l.length - 2)); }
function stars(v) { var r = rated(v); return '<span class="sr" title="' + voters(r, 1) + '"><i style="width:' + r.a * 12 + 'px"></i></span>'; }
/* по буквам, как резал старый сайт */
function chop(s, n) { return s.length > n ? s.slice(0, n - 3).replace(/\s+$/, '') + '...' : s; }
function cut(s, n) { s = s.replace(/\s+/g, ' '); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + ' ...' : s; }
function from(v) { return T('From: ', 'От: ') + a(U('channel.html'), 'RoshTapes'); }
function cat(v) { return PS.ytd.cats[v.c][PS.ru ? 1 : 0]; }
function catu(v) { return U('videos.html?c=' + v.c); }
function mark(t, re) { return re ? t.split(re).map(function (x, i) { return i % 2 ? '<b class="hi">' + esc(x) + '</b>' : esc(x); }).join('') : esc(t); }
function descr(v, re) { var d = v.no ? T('(no description)', '(без описания)') : v.x, s = cut(d, 130); return '<div class="de"><span>' + mark(s, re) + '</span>' + (d.replace(/\s+/g, ' ').length > 130 ? '<span class="hid">' + mark(d, re).replace(/\n/g, '<br>') + '</span> <span class="sm">(' + act('more', T('more', 'дальше'), 'e') + ')</span>' : '') + '</div>'; }
function entry(v) {
  return '<div class="ve">' + th(v, 120, 1) + '<div class="ti"><a class="vt" href="' + wu(v) + '">' + esc(v.t) + '</a>' + descr(v) + '</div><div class="fc"><div>' + from(v) + '</div><div>' + T('Views: ', 'Просмотров: ') + views(v) + '</div><div>' + stars(v) + '</div><div class="rn">' + run(v.n) + '</div><div class="mi">' + T('More in ', 'Другие видео в категории ') + a(catu(v), cat(v)) + '</div></div><div class="cl"></div></div>';
}
/* строка поиска: порядок сведений всегда один, звёзды справа */
function found(v, re) {
  return '<div class="ve vr">' + th(v, 120, 1) + '<div class="rs">' + stars(v) + '</div><div class="ti"><a class="vt" href="' + wu(v) + '">' + esc(v.t) + '</a><br><span class="rn">' + run(v.n) + '</span>' + descr(v, re) + '<div class="fa"><span>' + T('Added:', 'Добавлено:') + '</span> ' + added(v) + ' &nbsp;<span>' + T('in Category:', 'в категории:') + '</span> ' + a(catu(v), cat(v), 'dg') + '<br><span>' + T('From:', 'От:') + '</span> ' + a(U('channel.html'), 'RoshTapes') + ' &nbsp;<span>' + T('Views:', 'Просмотров:') + '</span> ' + views(v) + '</div></div><div class="cl"></div></div>';
}
function cell(v, k) { return '<div class="gc">' + th(v, k || 120, 1) + '<a class="b" href="' + wu(v) + '" title="' + esc(v.t) + '">' + esc(chop(v.t, 34)) + '</a><span class="rn">' + run(v.n) + '</span><br><span class="g">' + T('Added: ', 'Добавлено: ') + added(v) + '<br>' + T('Views: ', 'Просмотров: ') + views(v) + '</span></div>'; }
/* у каждой страницы списка свой адрес, как и было: «Назад» возвращает на прошлую */
function pu(key, i, h) { var q = new URLSearchParams(location.search); if (i > 1) q.set(key, i); else q.delete(key); q = q.toString(); return location.pathname + (q ? '?' + q : '') + (h || ''); }
function pager(n, per, p, key, h) { var c = Math.ceil(n / per), o = [], i; if (c < 2) return ''; for (i = 1; i <= c; i++) if (i === 1 || i === c || Math.abs(i - p) < 3) o.push(i === p ? '<b>' + i + '</b>' : a(esc(pu(key, i, h)), i)); else if (o[o.length - 1] !== '...') o.push('...'); return '<div class="pg">' + T('Pages: ', 'Страницы: ') + o.join(' ') + (p < c ? ' ' + a(esc(pu(key, p + 1, h)), T('Next', 'След.')) : '') + '</div>'; }
var SORT = { new: function (x, y) { return x.i - y.i; }, view: function (x, y) { return y.w - x.w || x.i - y.i; }, old: function (x, y) { return y.i - x.i; }, long: function (x, y) { return y.n - x.n; }, short: function (x, y) { return x.n - y.n; }, abc: function (x, y) { return x.t.toLowerCase() < y.t.toLowerCase() ? -1 : 1; }, talk: function (x, y) { return coms(y).length - coms(x).length || x.i - y.i; } };
function sortn(k) { return { view: T('Most Viewed', 'Лидеры просмотров'), new: T('Most Recent', 'Новые'), old: T('Oldest', 'Старые'), long: T('Longest', 'Длинные'), short: T('Shortest', 'Короткие'), abc: T('Title', 'По названию'), talk: T('Most Discussed', 'Лидеры обсуждений') }[k]; }
function seth(o) { var q = new URLSearchParams(location.search); for (var k in o) if (o[k] == null) q.delete(k); else q.set(k, o[k]); history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); here = location.href; }

/* ---------- комментарии ---------- */
function coms(v) {
  if (v.no) return []; if (v.cm) return v.cm; var C = PS.ytc, L = C.v[v.id], h = hash(v.id);
  if (!L) { var s = (v.t + ' ' + v.g.join(' ')).toLowerCase(), k = [['yoshie', /yoshie/], ['bear5', /bear ?5/], ['tape', /tape|vhs|found footage/], ['kenny', /kenny/], ['minecraft', /minecraft|minecart/], ['backrooms', /backrooms/], ['fnaf', /fnaf|freddy|bonnie|chica|foxy|springtrap/], ['southpark', /south ?park|cartman/], ['any', /./]].filter(function (x) { return x[1].test(s); }).map(function (x) { return x[0]; }); L = []; if (h % 5 > 1) L = C.p[k[0]][h % C.p[k[0]].length].slice(); if (h % 5 === 4 && k[1]) L = L.concat(C.p[k[1]][(h >>> 5) % C.p[k[1]].length]); }
  var age = Math.max(.03, (Date.now() - dt(v.d)) / 864e5), r = 1;
  return v.cm = L.map(function (c, i) { r *= .45 + (hash(v.id + i) % 40) / 100; var old = c[0] === '8'; return { u: C.who[c[0]], t: PS.ru ? c[2] : c[1], w: old ? ago(Date.now() - Date.UTC(2003, 10, 9)) : ago(age * r * 864e5), k: v.id + i }; }).reverse();
}

/* ---------- шапка и подвал ---------- */
function util() {
  var L = act('site', T('Site:', 'Язык:') + ' <img src="' + UI + 'globe.png" width="11" height="11" alt="" title="' + T('Русский', 'English') + '">', 'e'), s = function (h) { return '<span>' + h + '</span> '; };
  return '<div>' + s(Y.in ? T('Hello, ', 'Привет, ') + a(uu(me()), '<b>' + esc(me()) + '</b>') : '<b>' + a(U('taken.html'), T('Sign Up', 'Зарегистрироваться')) + '</b>') + s(a(uu(me()), T('Account', 'Аккаунт'))) + s(a(U('history.html'), T('History', 'Журнал'))) + s(a(U('help.html'), T('Help', 'Справка'))) + s(Y.in ? a(U('stillhere.html?out=1'), T('Log Out', 'Выход')) : a(U('stillhere.html'), T('Log In', 'Вход'))) + s(L) + '</div>';
}
/* на страницах каналов шапка своя: маленький логотип, строка ссылок, поиск справа */
function small() {
  var h = PS.el('div', '', '<a class="ls" href="' + U('index.html') + '"><img src="' + UI + 'logo_s.png" width="103" height="37" alt="YouTube"></a><div class="mr"><div id="ut">' + util() + '</div><form data-f="top"><input class="q" name="q" maxlength="80" autocomplete="off" aria-label="' + T('Search', 'Поиск') + '"> <button class="xb" type="submit">' + T('Search', 'Поиск') + '</button></form></div><div class="ml">' + [['videos.html', T('Videos', 'Видео')], ['channel.html', T('Channels', 'Каналы')], ['community.html', T('Community', 'Сообщество')], ['upload.html', T('Upload', 'Добавить видео')]].map(function (x) { return a(U(x[0]), x[1]); }).join(' | ') + '</div><div class="cl"></div>'); h.id = 'mh'; h.className = 'mini'; root.insertBefore(h, root.firstChild);
}
function form(id, q, u) { return '<form data-f="' + id + '"><input class="q" name="q" maxlength="80" value="' + esc(q || '') + '" autocomplete="off" aria-label="' + T('Search', 'Поиск') + '"><select name="t"><option value="">' + T('Videos', 'Видео') + '</option><option value="u"' + (u ? ' selected' : '') + '>' + T('Channels', 'Каналы') + '</option></select><button class="xb" type="submit">' + T('Search', 'Поиск') + '</button>'; }
function chrome(tab) {
  var tb = [['home', 'index.html', T('Home', 'Главная')], ['videos', 'videos.html', T('Videos', 'Видео')], ['channels', 'channel.html', T('Channels', 'Каналы')], ['community', 'community.html', T('Community', 'Сообщество')]];
  if (/^(channel|user)$/.test(root.dataset.p)) small(); else {
  var h = PS.el('div', '', '<a class="lg" href="' + U('index.html') + '"><img src="' + UI + 'logo.png" width="123" height="63" alt="YouTube"></a><div id="ut">' + util() + '</div><div id="tb">' + tb.map(function (x) { return a(U(x[1]), x[2], x[0] === tab ? 'on' : ''); }).join('') + '</div><div id="sb">' + form('top', /^\?/.test(arg('q') || '') ? '' : arg('q'), arg('t') === 'u') + '<a class="e st" href="' + U('results.html') + '">' + T('advanced', 'расширенный') + '</a></form><a class="yb" href="' + U('upload.html') + '"><i>' + T('Upload', 'Добавить видео') + '</i></a></div><div class="cl"></div>'); h.id = 'mh'; root.insertBefore(h, root.firstChild); }
  var F = PS.ru ? [['Мой аккаунт', [['Видео', 'user.html?u='], ['Входящие', 'help.html?p=inbox'], ['Избранное', 'history.html#fav'], ['Подписки', 'help.html?p=subs'], ['Плейлисты', 'history.html#quick'], ['Еще...', 'user.html?u=']]], ['Справка и информация', [['Справочный центр', 'help.html'], ['Советы по безопас&shy;ности', 'help.html?p=safety'], ['Видеосервис', 'help.html?p=toolbox'], ['Авторские права', 'help.html?p=copyright'], ['API для разработ&shy;чиков', 'help.html?p=api'], ['Принципы сообщества', 'help.html?p=rules']]], ['YouTube', [['О компании', 'help.html?p=about'], ['Пресса', 'help.html?p=press'], ['TestTube', 'help.html?p=testtube'], ['Свяжитесь с нами', 'help.html?p=contact'], ['Условия использо&shy;вания', 'help.html?p=terms'], ['Блог', 'help.html?p=blog'], ['Политика конфиден&shy;циальности', 'help.html?p=privacy'], ['Вакансии', 'help.html?p=jobs']]]]
    : [['Your Account', [['Videos', 'user.html?u='], ['Inbox', 'help.html?p=inbox'], ['Favorites', 'history.html#fav'], ['Subscriptions', 'help.html?p=subs'], ['Playlists', 'history.html#quick'], ['more...', 'user.html?u=']]], ['Help &amp; Info', [['Help Center', 'help.html'], ['Safety Tips', 'help.html?p=safety'], ['Video Toolbox', 'help.html?p=toolbox'], ['Copyright Notices', 'help.html?p=copyright'], ['Developer APIs', 'help.html?p=api'], ['Community Guidelines', 'help.html?p=rules']]], ['YouTube', [['Company Info', 'help.html?p=about'], ['Press', 'help.html?p=press'], ['TestTube', 'help.html?p=testtube'], ['Contact', 'help.html?p=contact'], ['Terms of Use', 'help.html?p=terms'], ['Blog', 'help.html?p=blog'], ['Privacy Policy', 'help.html?p=privacy'], ['Jobs', 'help.html?p=jobs']]]];
  var r = '', i, j; for (i = 0; i < 4; i++) { r += '<tr>'; for (j = 0; j < 3; j++) [0, 1].forEach(function (k) { var x = F[j][1][i * 2 + k]; r += '<td' + (j && !k ? ' class="sp"' : '') + '>' + (x ? lnk(x) : '&nbsp;') + '</td>'; }); r += '</tr>'; }
  function lnk(x) { return a(U(x[1].slice(-2) === 'u=' ? x[1] + encodeURIComponent(me()) : x[1]), x[0]); }
  var f = PS.el('div', '', '<div id="fo"><div class="s9">' + form('foot') + '</form></div><div class="lk">' + (innerWidth < 780 ? F.map(function (x) { return '<div class="fg"><b>' + x[0] + '</b><br>' + x[1].map(lnk).join('&nbsp; ') + '</div>'; }).join('') : '<table cellpadding="0" cellspacing="0"><tr>' + F.map(function (x, n) { return '<th colspan="2"' + (n ? ' class="sp"' : '') + '>' + x[0] + '</th>'; }).join('') + '</tr>' + r + '</table>') + '</div></div><div id="cy">&copy; 2008 YouTube, LLC</div>'); root.appendChild(f);
}

/* ---------- «сейчас смотрят» ---------- */
function strip(box) {
  var names = ['RoshTapes', 'Marv', 'AsHLeY', 'xX_Slayer_xX', 'static86'], last = Y.w[Y.w.length - 1], lv = last && Date.now() - last[1] < 9e5 && BY[last[0]], L = PS.shuffle(LONG.concat(SHRT.slice(0, 40)).filter(function (v) { return v !== lv; })).slice(0, 25), pos = 0;
  function one(v, w) { return '<div class="nv">' + th(v, 90) + '<div class="nt">' + a(wu(v), esc(v.t)) + '</div><span class="g">' + w + '</span></div>'; }
  var H = L.map(function (v, i) { return one(v, names[i % 5]); });
  /* то, что ты смотрел минуту назад, всё ещё кто-то смотрит */
  if (lv) H.splice(2, 0, one(lv, '<b style="color:#000">' + T('you', 'ты') + '</b>'));
  /* и ещё один, без имени */
  if (!S.flags.calm) H.splice(3, 0, '<div class="nv"><div class="tw" style="width:90px;height:68px"><a href="' + U('user.html?u=666') + '"><img src="' + IM + 'u/' + PS.ri(0, 9) + '.jpg" width="90" height="68" alt=""></a></div><div class="nt">&nbsp;</div><span class="g">&nbsp;</span></div>');
  box.innerHTML = '<div class="nh">' + T('Videos being watched right now...', 'Сейчас смотрят...') + '</div><img class="ar al" src="' + UI + 'ar_l.png" width="22" height="20" alt="&lt;"><img class="ar rr" src="' + UI + 'ar_r.png" width="22" height="20" alt="&gt;"><div class="ni"><div class="nw">' + H.join('') + '</div></div>';
  var w = $('.nw', box), n = H.length, t = 0, ni = $('.ni', box), k = Math.max(1, Math.floor((ni.clientWidth + 2) / 96)), m = Math.max(1, n - k + 1); ni.style.left = ni.style.right = 28 + Math.max(0, (ni.clientWidth - k * 96 + 2) >> 1) + 'px';          /* в окошко входит целое число картинок */
  function go(d) { pos = (pos + d + m) % m; var to = -pos * 96, x = parseFloat(w.style.left) || 0, i = 0, my = ++t; (function s() { if (my !== t || sc.dead) return; i++; w.style.left = x + (to - x) * i / 8 + 'px'; if (i < 8) sc.to(s, 45); })(); }
  sc.on($('.al', box), 'click', function () { go(-1); }); sc.on($('.rr', box), 'click', function () { go(1); }); var hov = 0; sc.on(box, 'mouseenter', function () { hov = 1; }); sc.on(box, 'mouseleave', function () { hov = 0; }); sc.iv(function () { if (!hov && !document.hidden) go(1); }, 6000);
}

/* ---------- страницы ---------- */
var P = {};
P.home = function () {
  if (!Y.in) { Y.in = 1; PS.save(); $('#ut').innerHTML = util(); }          /* впустили, не спросив */
  strip($('#now'));
  var pr = ['paVvmQa8QiA', 'Sj_hWbldNDE', '3XSCY1UndHA', 'qJusJmYhFIE', 'k-sAhbOaOTA', 'tfUjLu7cGLE', 'WOhejljogCo', 'kJ7dmjSXZHs'].map(function (i) { return BY[i]; }).filter(Boolean), m = Math.floor(Date.now() / 864e5) % 2 * 4;
  $('#promo').innerHTML = pr.slice(m, m + 4).map(function (v) { return '<div class="pv">' + th(v, 120) + a(wu(v), esc(cut(v.t, 24)), 'b') + a(U('channel.html'), 'RoshTapes', 'dg') + '</div>'; }).join('') + '<div class="cl"></div>';
  function tab(k) {
    $$('.ft a').forEach(function (x) { x.className = x.dataset.k === k ? 'on' : ''; });
    var no = '', L = LONG.slice(0, 10); if (k === 'v') L = V.slice().sort(SORT.view).slice(0, 10); if (k === 'd') L = V.slice().sort(SORT.talk).slice(0, 10);
    if (k === 't') { L = Y.f.map(function (i) { return BY[i]; }).filter(Boolean).reverse(); no = L.length ? T('These are your favorites. Everybody else here likes them too.', 'Это твоё избранное. Остальным тут тоже нравится.') : T('You have no favorites yet, so these are his.', 'У тебя пока нет избранного, поэтому тут его.'); if (!L.length) L = V.filter(function (v) { return /bear ?5/i.test(v.t); }).slice(0, 5); }
    $('#fl').innerHTML = (no ? '<div class="hb" style="margin-top:8px">' + no + '</div>' : '') + L.map(function (v) { return entry(v); }).join(''); $('#fhh').textContent = { f: T('Featured Videos', 'В центре внимания'), v: T('Most Viewed Videos', 'Лидеры просмотров'), d: T('Most Discussed Videos', 'Лидеры обсуждений'), t: T('Top Favorites', 'Лидеры в избранном') }[k];
  }
  $$('.ft a').forEach(function (x) { sc.on(x, 'click', function (e) { e.preventDefault(); tab(x.dataset.k); }); }); tab('f'); $('#hu').innerHTML = esc(me()); $('#hf').textContent = T('First seen here: ', 'Впервые здесь: ') + ago(Date.now() - S.first); $('#hw').innerHTML = a(U('history.html'), Y.w.length);
  if (PS.ru && innerWidth < 780) $$('.ft a').forEach(function (x) { x.textContent = { f: 'В центре внимания', v: 'Просмотры', d: 'Обсуждения', t: 'Избранное' }[x.dataset.k]; });
};
P.videos = function () {
  var st = { p: +arg('p') || 1, s: has(SORT, arg('s')) ? arg('s') : 'new', c: has(PS.ytd.cats, arg('c')) ? arg('c') : '', k: arg('k') || '', v: arg('l') ? 1 : 0 }, per = 20;
  function draw() {
    var L = (st.k === 's' ? SHRT : st.k === 'v' ? LONG : V).filter(function (v) { return !st.c || v.c === +st.c; }).sort(SORT[st.s]); if (!st.c && st.k !== 's') L = st.s === 'old' ? [X47].concat(L) : L.concat(X47);
    var n = L.length; seth({ p: null, s: st.s === 'new' ? null : st.s, c: st.c || null, k: st.k || null, l: st.v || null }); var lk = function (o, t) { var on = Object.keys(o).every(function (k) { return String(st[k]) === String(o[k]); }); return on ? '<b>' + t + '</b>' : act('set', t, 'n', ' data-o=\'' + JSON.stringify(o) + '\''); };
    st.p = Math.max(1, Math.min(st.p, Math.ceil(n / per))); seth({ p: st.p > 1 ? st.p : null }); $('#sn').innerHTML = '<div class="nh">' + T('Browse', 'Показать') + '</div>' + lk({ k: '' }, T('All', 'Все')) + lk({ k: 'v' }, T('Videos', 'Видео')) + lk({ k: 's' }, T('Little ones', 'Маленькие')) + '<div class="nh">' + T('Sort by', 'Сортировать') + '</div>' + Object.keys(SORT).map(function (k) { return lk({ s: k }, sortn(k)); }).join('') + '<div class="nh">' + T('Categories', 'Категории') + '</div>' + lk({ c: '' }, T('All', 'Все')) + Object.keys(PS.ytd.cats).map(function (k) { return lk({ c: k }, PS.ytd.cats[k][PS.ru ? 1 : 0]); }).join('');
    $('#mn').innerHTML = '<div class="rt" style="margin-top:3px"><img src="' + UI + 'lv' + st.v + '.png" width="23" height="20" alt="list" data-y="lv" style="cursor:pointer"><img src="' + UI + 'gv' + (1 - st.v) + '.png" width="23" height="20" alt="grid" data-y="gv" style="cursor:pointer"></div><h1 style="border-bottom:1px solid #ccc;padding-bottom:6px;margin-bottom:10px">' + (st.c ? PS.ytd.cats[st.c][PS.ru ? 1 : 0] : T('Videos', 'Видео')) + ' <span class="g" style="font-size:12px;font-weight:normal">' + (n ? T('Videos ', 'Видео ') + ((st.p - 1) * per + 1) + '-' + Math.min(n, st.p * per) + T(' of ', ' из ') + (n - (L.indexOf(X47) >= 0 ? 1 : 0)) : '') + '</span></h1>' + (n ? '' : '<p>' + T('Nothing on this shelf. He has not made one like that yet.', 'На этой полке пусто. Такого он ещё не снимал.') + '</p>') + (st.v ? L.slice((st.p - 1) * per, st.p * per).map(function (v) { return entry(v); }).join('') : '<div class="gd">' + L.slice((st.p - 1) * per, st.p * per).map(function (v) { return cell(v); }).join('') + '</div>') + pager(n, per, st.p, 'p');
  }
  page.set = function (o) { for (var k in o) st[k] = o[k]; st.p = 1; draw(); }; page.view = function (v) { st.v = v; draw(); }; draw();
};
/* страница канала */
P.channel = function () {
  var c = PS.ytd.ch, st = { vp: +arg('vp') || 1, vs: has(SORT, arg('vs')) ? arg('vs') : 'new', sp: +arg('sp') || 1, ss: has(SORT, arg('ss')) ? arg('ss') : 'new', vq: arg('vq') || '' };
  $('#ca').src = PS.root + c.avatar; $('#cd').textContent = c.description; $('#cj').textContent = ago(Date.now() - dt(c.joined)); $('#cvn').textContent = V.length; $('#ycv').textContent = num(S.pages.yt_channel || 1) + T(' (you)', ' (ты)');
  subs();
  var f = LONG[0], fe = $('#fe'); fe.innerHTML = '<img class="po" src="' + pic(f) + '" alt=""><img class="bg" src="' + UI + 'p_big.png" width="72" height="52" alt="play">' + bar(f); $('#fi').innerHTML = '<b>' + a(wu(f), esc(f.t)) + '</b><br><span class="sm">' + from(f) + '<br>' + T('Views: ', 'Просмотров: ') + views(f) + '<br>' + T('Comments: ', 'Комментарии: ') + a(wu(f), coms(f).length) + '</span>'; sc.on(fe, 'click', function () { PS.go(wu(f) + '&play=1'); });
  function box(id, L, pk, sk, per) {
    var s = st[sk], p = st[pk], n, q = pk === 'vp' ? words(st.vq) : 0; L = (q ? V : L).slice().sort(SORT[s]); if (pk === 'vp') L = s === 'old' ? [X47].concat(L) : L.concat(X47); if (q) L = L.filter(function (v) { return score(v, q); }); n = L.length; p = st[pk] = Math.max(1, Math.min(p, Math.ceil(n / per)));
    seth({ vp: st.vp > 1 ? st.vp : null, vs: st.vs === 'new' ? null : st.vs, vq: st.vq || null, sp: st.sp > 1 ? st.sp : null, ss: st.ss === 'new' ? null : st.ss });
    $(id).innerHTML = '<div class="tl">' + ['new', 'view', 'old', 'long', 'talk'].map(function (k) { return k === s ? '<span class="on">' + sortn(k) + '</span>' : act('cs', sortn(k), '', ' data-k="' + sk + '" data-p="' + k + '"'); }).join(' | ') + '</div><div class="gd">' + (L.slice((p - 1) * per, p * per).map(function (v) { return cell(v, 130); }).join('') || '<div class="g">' + T('No videos here by that name.', 'Видео с таким названием тут нет.') + '</div>') + '</div>' + pager(n, per, p, pk, pk === 'vp' ? '#videos' : '#little');
  }
  $('#videos').append(' (' + LONG.length + ')'); $('#little').append(' (' + SHRT.length + ')'); $('#cq input').value = st.vq;
  function dv() { box('#gv', LONG, 'vp', 'vs', 9); } function ds() { box('#gs', SHRT, 'sp', 'ss', 12); } dv(); ds();
  page.cs = function (k, v) { st[k] = v; if (k === 'vs') st.vp = 1; else st.sp = 1; dv(); ds(); };
  sc.on($('#cq'), 'submit', function (e) { e.preventDefault(); st.vq = $('#cq input').value.trim(); st.vp = 1; dv(); ds(); });
  var fr = function (h, t) { return '<td width="50%" align="center" valign="top"><a href="' + h + '"><span class="ut" style="display:block;margin:0 auto 3px;float:none;width:46px;height:46px"><img src="' + IM + 'ui/none.gif" alt="" style="object-fit:none;object-position:0 0"></span>' + t + '</a></td>'; };
  $('#sbl').innerHTML = '<table width="100%" cellpadding="3"><tr>' + fr(uu(me()), esc(me())) + fr(U('user.html?u=666'), '&nbsp;') + '</tr></table>';   /* в заголовке (1), а их двое */
  jump(location.hash);
};
function jump(h) { var b = h && h.length > 1 && document.getElementById(h.slice(1)); if (b) b.scrollIntoView(); return b; }
function subs() { $$('[data-y=sub]').forEach(function (b) { b.className = 'yb' + (Y.sub ? ' of' : ''); b.innerHTML = '<i>' + (Y.sub ? T('Unsubscribe', 'Отписаться') : T('Subscribe', 'Подписаться')) + '</i>'; }); }

/* ---------- старый плеер ---------- */
function bar(v) { return '<div id="ct"><img id="cp" class="k" src="' + UI + 'p_play.png" width="30" height="25" alt="play"><img id="yrw" class="k" src="' + UI + 'p_rew.png" width="24" height="25" alt="start"><div id="tr"><u></u><s style="width:0"></s><b style="width:0"></b><img id="kn" src="' + UI + 'p_knob.png" width="17" height="17" alt=""></div><div id="tm">00:00 / <i>' + run(v.n) + '</i></div><div class="sp" style="right:143px"></div><div id="vo"><u></u><img id="vk" src="' + UI + 'p_vk.png" width="9" height="18" alt=""></div><img id="sp" class="k" src="' + UI + 'p_spk.png" width="22" height="17" alt="mute"><div class="sp" style="right:57px"></div><img id="s1" class="k" src="' + UI + 'p_sm.png" width="22" height="17" alt="size"><img id="s2" class="k" src="' + UI + 'p_fs.png" width="22" height="17" alt="full screen"><img class="cr0" src="' + UI + 'pl_l.png" width="9" height="9" alt=""><img class="cr0 cr1" src="' + UI + 'pl_r.png" width="9" height="9" alt=""></div>'; }
/* снаружи рамка 2008 года, внутри настоящий проигрыватель YouTube. кнопки рамки ему командуют */
function player(v, ghost) {
  var s = $('#sc'), box = $('#pl'), fr, got = 0, ld = 0, on = false, playing = false, cur = 0, dur = v.n, vol = 80, mute = false, gh = 0, clip, drag = 0;
  function show() { var k = Math.max(0, Math.min(1, dur ? cur / dur : 0)), t = $('#tr'), w = t.clientWidth - 2; $('b', t).style.width = k * w + 'px'; $('s', t).style.width = Math.max(k, ld) * w + 'px'; $('#kn').style.left = 1 + k * w + 'px'; $('#tm').innerHTML = run(cur) + ' / <i>' + run(dur) + '</i>'; $('#cp').src = UI + (playing || gh ? 'p_pause' : 'p_play') + '.png'; }
  function cmd(f, x) { if (fr && fr.contentWindow) fr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: f, args: x || [], id: 'ytp' }), '*'); }
  function idle(end) {
    s.innerHTML = (v.no ? '' : '<img class="po' + (end ? ' dk' : '') + '" src="' + pic(v) + '" alt="">') + (end ? '<div class="en"><a href="#" onclick="return false"><img src="' + UI + 'p_again.png" width="40" height="40" alt=""><br>' + T('Watch Again', 'Посмотреть ещё раз') + '</a><a href="#" data-y="copy"><img src="' + UI + 'i_share.png" width="36" height="32" alt=""><br>' + T('Share', 'Отправить') + '</a></div>' : '<img class="bg" src="' + UI + 'p_big.png" width="72" height="52" alt="play">');
  }
  function saw() { Y.w.push([v.id, Date.now()]); Y.w = Y.w.slice(-60); PS.flag('quiet', Date.now() + Math.min(v.n, 900) * 1000); PS.save(); var c = $('#vc'); if (c) c.innerHTML = views(v); }
  function start() {
    if (on) return; on = true; gh = 0; cur = ld = got = 0; A.music(null); if (v.no) return start47(); saw();
    s.innerHTML = '<img class="ld" src="' + UI + 'load.gif" width="40" height="40" alt="">'; fr = document.createElement('iframe'); fr.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; fr.allowFullscreen = true; fr.referrerPolicy = 'strict-origin-when-cross-origin'; fr.title = v.t;
    /* свои кнопки у проигрывателя выключены, командует рамка. сам он ничем не накрыт и нажимается */
    fr.src = 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0&controls=0&fs=0&disablekb=1&iv_load_policy=3&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin); s.appendChild(fr);
  }
  if (!v.no) {
    sc.iv(function () { if (!got && fr && fr.contentWindow) fr.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'ytp', channel: 'widget' }), '*'); }, 400);
    sc.on(window, 'message', function (e) {
      if (!fr || e.source !== fr.contentWindow || typeof e.data !== 'string') return; var d; try { d = JSON.parse(e.data); } catch (x) { return; } var i = d.info; if (!i || typeof i !== 'object') return; got = 1;
      if (i.duration) dur = i.duration; if (i.videoLoadedFraction !== undefined) ld = i.videoLoadedFraction; if (i.volume !== undefined && !drag) { vol = i.volume; volu(); } if (i.muted !== undefined) mute = i.muted; if (i.currentTime !== undefined && !drag) cur = i.currentTime;
      if (i.playerState !== undefined) { playing = i.playerState === 1; if (i.playerState === 0 && cur > 1) { fr = null; on = false; cur = dur; idle(1); } } show();          /* доиграл: рамка сама показывает «ещё раз» */
    });
  }
  /* ролик 0:47. с первого раза не открывается */
  function start47() {
    Y.z = (Y.z || 0) + 1; PS.save(); s.innerHTML = '<img class="ld" src="' + UI + 'load.gif" width="40" height="40" alt="">';
    if (Y.z < 2) { sc.to(function () { s.innerHTML = '<div class="ms">' + T('We\'re sorry, this video is no longer available.', 'К сожалению, это видео больше не доступно.') + '</div>'; on = false; sc.to(function () { if (!on) s.innerHTML = '<div class="ms">' + T('We\'re sorry, this video is not available yet.', 'К сожалению, это видео ещё не доступно.') + '</div>'; }, 4700); }, 3200); return; }
    sc.to(function () { saw(); PS.flag('yt47', 1); clip = film(s, function (t, p) { cur = t; playing = p; show(); if (t >= 47) { on = false; } }); }, 4700);
  }
  function toggle() { if (gh) { gh = 0; show(); return; } if (!on) return start(); if (clip) return clip.play(!playing); cmd(playing ? 'pauseVideo' : 'playVideo'); playing = !playing; show(); }
  function volu() { $('#vk').style.left = 41 * vol / 100 + 'px'; $('#sp').style.opacity = mute || !vol ? .4 : 1; }
  function slide(el, fn) { sc.on(el, 'pointerdown', function (e) { e.preventDefault(); drag = 1; var f = function (x, end) { var r = el.getBoundingClientRect(); fn(Math.max(0, Math.min(1, (x.clientX - r.left) / r.width)), end); }, mv = function (x) { f(x); }, up = function (x) { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); drag = 0; f(x, 1); }; f(e); addEventListener('pointermove', mv); addEventListener('pointerup', up); }); }
  idle(); volu(); show();
  sc.on(s, 'click', function (e) { if (e.target.closest('[data-y]')) return; if (clip) toggle(); else start(); }); sc.on($('#cp'), 'click', toggle); sc.on($('#yrw'), 'click', function () { cur = 0; if (clip) clip.seek(0); else cmd('seekTo', [0, true]); show(); });
  slide($('#tr'), function (k, end) { if (!on || (v.no && !clip)) return; cur = k * dur; show(); if (end) { if (clip) clip.seek(cur); else cmd('seekTo', [cur, true]); } });
  slide($('#vo'), function (k) { vol = Math.round(k * 100); mute = false; volu(); cmd('unMute'); cmd('setVolume', [vol]); });
  sc.on($('#sp'), 'click', function () { mute = !mute; volu(); cmd(mute ? 'mute' : 'unMute'); });
  /* на весь экран уходит вся рамка вместе с кнопками. где браузер так не умеет, просто растягивается */
  function big(x) { var f = box.requestFullscreen || box.webkitRequestFullscreen, d = document, c = box.classList, fake = function () { c.add('fsx'); show(); }; if (c.contains('fsx')) c.remove('fsx'); else if (d.fullscreenElement) d.exitFullscreen(); else if (x) { if (!f) fake(); else { f = f.call(box); if (f && f.catch) f.catch(fake); } } show(); }
  sc.on($('#s2'), 'click', function () { big(1); }); sc.on($('#s1'), 'click', function () { big(0); }); sc.on(window, 'resize', show);
  /* пока ты читаешь описание, плеер смотрит кто-то другой. тронешь, он остановится */
  if (ghost) { var t0 = 0, sp = function () { if (on || gh || sc.dead) return; gh = 1; cur = 0; t0 = sc.iv(function () { if (!gh || on) { clearInterval(t0); return; } cur++; if (cur > dur) { gh = 0; cur = 0; } show(); }, 1000); show(); }; sc.to(sp, 26000); page.read = function () { sc.to(sp, 2600); }; sc.on(box, 'pointerenter', function () { if (gh && cur > 2) { gh = 0; show(); } }); }
  return { start: start };
}
/* сорок семь секунд с пятого канала: титр, 40 секунд темноты, в которых горит только красная лампа, и титр.
   часы на ленте настоящие. на одиннадцатой секунде слева кто-то светит фонариком вниз, на бумагу, и потом гасит */
function film(s, tick) {
  s.innerHTML = ''; var c = PS.el('canvas'), x, t = 0, p = true, l = performance.now(), done = {}, H = [], nz = 0; c.width = 320; c.height = 235; x = c.getContext('2d'); s.appendChild(c);
  function snd(k, at, n, o) { if (!done[k] && t >= at && t < at + 1) { done[k] = 1; H.push(A.sfx(n, o)); } }
  function glow(a, b, r, col, k) { var g = x.createRadialGradient(a, b, 1, a, b, r); g.addColorStop(0, 'rgba(' + col + ',' + k + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
  sc.raf(function (n) {
    var dtm = Math.min(.2, (n - l) / 1000); l = n; if (!s.contains(c)) return false; if (p) t = Math.min(47, t + dtm); if (n - nz < 80) return; nz = n;
    var dark = t >= 3.5 && t < 43.5, k, i, sec = 7 + t - .5; x.globalAlpha = 1; x.fillStyle = '#040505'; x.fillRect(0, 0, 320, 235); x.textAlign = 'center';
    if (dark) {
      k = .92 + Math.random() * .08; glow(196, 52, 120, '190,16,10', .2 * k); x.fillStyle = 'rgba(70,12,8,.35)'; x.fillRect(162, 74, 2, 161); x.fillRect(228, 74, 2, 161); x.fillRect(162, 73, 68, 2);
      x.fillStyle = 'rgba(196,26,16,' + .9 * k + ')'; x.fillRect(168, 40, 56, 21); x.strokeStyle = '#2a0504'; x.lineWidth = 2; x.strokeRect(167, 39, 58, 23); x.fillStyle = 'rgba(255,214,190,' + k + ')'; x.font = 'bold 13px Arial'; x.fillText('ON AIR', 196, 55);
      if (t > 11 && t < 26) { k = Math.min(1, (t - 11) * 3, (26 - t) * 5); glow(46 + Math.sin(t * 1.7) * 3, 150 + Math.sin(t * 2.3) * 2, 34, '235,225,180', .5 * k); x.fillStyle = 'rgba(240,235,210,' + .28 * k + ')'; x.fillRect(35 + Math.sin(t * 1.7), 145, 22, 13); }
    } else {
      x.fillStyle = '#0b2a6e'; x.fillRect(0, 0, 320, 235); x.fillStyle = '#f2e9a8'; x.font = 'bold 40px "Times New Roman",serif'; x.fillText('CLUB 5', 160, 92); x.fillStyle = '#e8e8e8'; x.font = 'bold 14px Arial'; x.fillText(t < 4 ? 'WE WILL BE RIGHT BACK' : 'THANK YOU FOR WAITING', 160, 128); x.font = '12px Arial'; x.fillText('HARLOW CABLEVISION  *  CABLE 5', 160, 150);
    }
    x.globalAlpha = dark ? .05 : .1; for (i = 0; i < 70; i++) { k = PS.ri(60, 255); x.fillStyle = 'rgb(' + k + ',' + k + ',' + k + ')'; x.fillRect(PS.ri(0, 320), PS.ri(0, 235), PS.ri(2, dark ? 24 : 40), 1); } x.globalAlpha = 1;
    k = 235 - t * 40 % 280; x.fillStyle = 'rgba(255,255,255,' + (dark ? .03 : .1) + ')'; x.fillRect(0, k, 320, 5); if (Math.random() < .08) x.drawImage(c, 0, 120, 320, 30, PS.ri(-4, 4), 120, 320, 30);
    x.textAlign = 'left'; x.font = 'bold 13px "Courier New",monospace'; x.fillStyle = dark ? '#a8a8a8' : '#fff'; x.fillText('11-13-93', 14, 220); x.fillText('11:41:' + pad(Math.floor(sec)) + ' A', 214, 220);
    if (p) { snd('h', 0, 'hum', { vol: .2, dur: 47 }); snd('off', 3.5, 'pdown', { vol: .35 }); snd('k', 4, 'kids', { vol: .1, low: 420, dur: 9 }); snd('s', 14, 'scrape', { vol: .1, low: 900 }); [1, 2, 3, 4].forEach(function (q) { snd('n' + q, 24 + q * 4, 'n' + q, { vol: .1 + q * .05, low: 500 + q * 260 }); }); snd('on', 43.5, 'crton', { vol: .3 }); }
    if (t >= 47 && p) p = false; tick(t, p);
  });
  var stop = function () { H.forEach(function (h) { h.stop(); }); H = []; }; sc.add(stop);
  return { play: function (v) { if (v && t >= 47) { t = 0; done = {}; } p = v; if (!v) stop(); tick(t, p); }, seek: function (v) { t = v; stop(); done = {}; p = true; } };
}

/* страница ролика */
P.watch = function () {
  var v = BY[arg('v')]; if (!v) { gone(); return; } document.title = 'YouTube - ' + v.t; $('#wt').textContent = v.t; Y.n = (Y.n || 0) + 1; PS.save();
  $('#pl').innerHTML = '<div id="sc"></div>' + bar(v); var pl = stage() > 9 ? hplay(v) : player(v, !v.no && Y.n >= 2 && !S.flags.calm);
  $('#yo').innerHTML = v.no ? '<span class="sm g">' + T('This video cannot be watched on youtube.com.', 'Посмотреть это видео на youtube.com нельзя.') + '</span>' : '<a class="sm" target="_blank" rel="noopener" href="' + REAL + (v.s ? 'shorts/' + v.id : 'watch?v=' + v.id) + '">' + T('Watch this video on youtube.com', 'Смотреть это видео на youtube.com') + '</a>';
  /* звёзды: голосуют свои, потом ты */
  var rs = $('#yrs'), ri = $('i', rs), rm = $('#yrm'); function rate(n) { ri.style.width = 21 * n + 'px'; } function base() { var r = rated(v); rate(r.a); rm.textContent = voters(r); rm.title = voters(r, 1); } base();
  function at(e) { var r = rs.getBoundingClientRect(); return Math.max(1, Math.min(5, Math.ceil((e.clientX - r.left) / r.width * 5))); }
  sc.on(rs, 'mousemove', function (e) { var n = at(e); rate(n); rm.textContent = [T('Poor', 'Плохо'), T('Nothing special', 'Ничего особенного'), T('Worth watching', 'Стоит посмотреть'), T('Pretty cool', 'Очень неплохо'), T('Awesome!', 'Потрясающе!')][n - 1]; }); sc.on(rs, 'mouseleave', base); sc.on(rs, 'click', function (e) { Y.r[v.id] = at(e); PS.save(); base(); rm.textContent = T('Thanks for rating!', 'Спасибо за оценку!'); sc.to(base, 2500); });
  /* просмотры ролика, который никто не досчитал: доходит до пяти и начинает сначала */
  var vc = $('#vc'), k = 0; vc.innerHTML = views(v); if (!v.w) sc.iv(function () { k = (k + 1) % 9; vc.textContent = k > 2 && k < 8 ? k - 2 : T('counting...', 'считаем...'); }, 9000);
  /* кто сейчас смотрит: если на сайте есть живые, считаем живых */
  function crowd() { var n = PS.db && PS.db.people && PS.page ? PS.db.people.filter(function (p) { return p.w === String(PS.page.name).slice(0, 24); }).length : 0; $('#as').innerHTML = n ? '<b>' + (n + 1) + T(' people are watching videos right now', ' чел. сейчас смотрят видео') + '</b>' : '<b>' + T('5 people are watching this now:', 'Сейчас это видео смотрят 5 человек:') + '</b><br>' + ['RoshTapes', 'static86', 'AsHLeY', 'Marv'].map(function (u) { return '<span class="u">' + a(uu(u), u, 'n') + '</span> '; }).join('') + '<span class="u">' + a(uu(me()), T('you', 'ты'), 'n') + '</span>'; } crowd(); sc.iv(crowd, 15000);
  /* сведения справа */
  $('#ca').src = PS.root + PS.ytd.ch.avatar; $('#cj').textContent = ago(Date.now() - dt(PS.ytd.ch.joined)); $('#cvn').innerHTML = a(U('videos.html'), V.length, 'n'); subs();
  var full = (v.no ? T('i didnt put this one here', 'это не я сюда положил') : v.x) || T('(no description)', '(без описания)'), sh = cut(full, 50), info = 0;
  function det() {
    $('#vd').innerHTML = '<span class="lg9">' + T('Added:', 'Добавлено:') + '</span> <b>' + (info ? date(v.d) : added(v)) + '</b> &nbsp;<span class="sm">(' + act('info', info ? T('Less info', 'скрыть') : T('More info', 'дальше'), 'e') + ')</span><div class="de">' + (info ? esc(full).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>') : esc(sh)) + '</div>' +
      (info ? '<div><span class="lg9">' + T('Category:', 'Категория:') + '</span> ' + a(catu(v), cat(v)) + '</div><div style="padding-top:5px"><span class="lg9">' + T('Tags:', 'Теги:') + '</span> ' + v.g.map(function (g) { return a(U('results.html?q=' + encodeURIComponent(g)), esc(g)); }).join('&nbsp; ') + '</div>' : '');
    var l = v.no ? 'http://192.168.0.5/115.avi' : 'http://www.youtube.com/watch?v=' + v.id, fl = 'http://www.youtube.com/v/' + v.id + '&hl=' + PS.lang; $('#uf').innerHTML = 'URL:<br><input readonly value="' + esc(l) + '"><div style="padding-top:4px">' + T('Embed:', 'HTML:') + '<br><input readonly value="' + esc(v.no ? '...' : '<object width="425" height="355"><param name="movie" value="' + fl + '"></param><param name="wmode" value="transparent"></param><embed src="' + fl + '" type="application/x-shockwave-flash" wmode="transparent" width="425" height="355"></embed></object>') + '"></div>';
  }
  det(); page.info = function () { info = 1 - info; det(); if (info && page.read) page.read(); };
  sc.on($('#uf'), 'click', function (e) { if (e.target.select) e.target.select(); });
  /* похожие */
  var W = {}; v.g.concat(v.t.toLowerCase().split(/[^a-z0-9]+/)).forEach(function (w) { if (w.length > 3 || /\d/.test(w)) W[w] = 1; });
  var R = V.filter(function (o) { return o !== v; }).map(function (o) { var n = 0; o.g.concat(o.t.toLowerCase().split(/[^a-z0-9]+/)).forEach(function (w) { if (W[w]) n++; }); return [n + (o.s ? 0 : .6) + hash(v.id + o.id) % 100 / 220, o]; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, 20).map(function (x) { return x[1]; }); if (Y.n > 5 && !v.no && !S.flags.calm) R.splice(13, 1, X47);
  function row(o) { return '<div class="de1' + (o === v ? ' now9' : '') + '">' + th(o, 90, 1) + '<div class="df">' + a(wu(o), esc(o.t), 'b') + '<br><span class="rn">' + run(o.n) + '</span><br>' + T('From: ', 'От: ') + a(U('channel.html'), 'RoshTapes', 'dg') + (o === v ? '<br><b style="color:#000">&lt;&lt; ' + T('Now Playing', 'Сейчас играет') + '</b>' : '') + '</div></div>'; }
  $('#rel').innerHTML = R.map(row).join('');
  function togg(id, body, fn) { var h = $('#' + id), b = $('#' + body); sc.on(h, 'click', function () { var o = b.classList.toggle('hid'); $('img', h).src = UI + (o ? 'a_r' : 'a_d') + '.png'; if (!o && fn) { fn(b); fn = null; } }); }
  togg('hr', 'rel'); togg('hm', 'mor', function (b) { var n = LONG.indexOf(v); b.innerHTML = '<div style="padding:7px 0 0 7px">' + LONG.slice(Math.max(0, Math.min(LONG.length - 8, n - 3)), Math.max(8, n + 5)).map(row).join('') + '<div style="padding:4px 0 7px" class="b">' + a(U('channel.html#videos'), T('See All ', 'Просмотреть все видео: ') + LONG.length + T(' Videos', '')) + '</div></div>'; });
  page.grid = function (g) { $('#rel').className = 'wx dl' + (g ? ' gv' : ''); $('#l0').src = UI + 'lv' + (1 - g) + '.png'; $('#l1').src = UI + 'gv' + g + '.png'; };
  function quick() { var L = Y.q.map(function (i) { return BY[i]; }).filter(Boolean); $('#pq').innerHTML = L.length ? '<span class="xh"><img src="' + UI + 'a_d.png" width="16" height="16" alt="">' + T('QuickList', 'Сохраненные') + ' <span class="g" style="font-size:12px">(' + L.length + ')</span></span><div class="wx" style="padding:7px 0 4px 7px">' + L.map(row).join('') + '<div class="sm">' + act('qclr', T('Clear', 'Очистить')) + '</div></div>' : ''; } quick(); page.quick = quick;
  /* поделиться, избранное, плейлисты, отметить */
  function atab(n) {
    $$('.a1 .tt td').forEach(function (t, i) { t.className = i === n ? 'on' : ''; }); var b = $('#ab'), out = '';
    if (n === 0) out = [['MySpace', T('nobody is home', 'никого нет дома')], ['Digg', T('digg is asleep', 'digg спит')], ['Friendster', T('who?', 'кто?')], ['AIM', T('he is away', 'он отошёл')]].map(function (x) { return '<span class="sh">' + act('dead', x[0], 'n', ' data-m="' + esc(x[1]) + '"') + '</span>'; }).join('') + '<div style="text-align:right;padding-top:6px" class="sm">(' + act('copy', T('copy the real link', 'скопировать настоящую ссылку'), 'e') + ')</div>';
    if (n === 1) { var h = Y.f.indexOf(v.id); if (h < 0) Y.f.push(v.id); else Y.f.splice(h, 1); PS.save(); out = '<div class="gb">' + (h < 0 ? T('This video has been added to your ', 'Это видео было добавлено в ваше ') + a(U('history.html#fav'), T('favorites', 'избранное')) : T('This video has been removed from your ', 'Это видео удалено из ') + a(U('history.html#fav'), T('favorites', 'вашего избранного'))) + '.</div>'; }
    if (n === 2) { if (Y.q.indexOf(v.id) < 0 && !v.no) Y.q.push(v.id); PS.save(); quick(); out = '<div class="gb">' + T('The video has been added to your playlist.', 'Это видео было добавлено в ваш плейлист.') + '</div>'; }
    if (n === 3) out = '<div class="gb">' + T('Thank you for sharing your concerns. Somebody will come and watch this video with you.', 'Спасибо, что поделились своим беспокойством. К вам придут и посмотрят это видео вместе с вами.') + '</div>';
    b.innerHTML = out;
  }
  $$('.a1 .tt td').forEach(function (t, i) { sc.on(t, 'click', function (e) { e.preventDefault(); atab(i); }); }); atab(0);
  page.dead = function (x) { $('#ab').innerHTML = '<div class="gb">' + x.textContent + ': ' + x.dataset.m + '</div>'; sc.to(function () { atab(0); }, 2600); };
  page.copy = function () { var l = v.no ? location.href : REAL + 'watch?v=' + v.id, ok = function () { $('#ab').innerHTML = '<div class="gb">' + T('Copied.', 'Скопировано.') + '</div>'; sc.to(function () { atab(0); }, 2200); }; if (navigator.clipboard) navigator.clipboard.writeText(l).then(ok, ok); else ok(); };
  /* комментарии и статистика */
  var C = coms(v);
  function ctab(n) {
    $$('.a2 .tt td').forEach(function (t, i) { t.className = i === n ? 'on' : ''; });
    if (n) {
      var L = [[me(), T('just now', 'только что')], ['RoshTapes', T('2 minutes ago', '2 мин. назад')], ['Marv', T('yesterday, ', 'вчера, ') + clock(new Date(2003, 10, 9, 21, 13))], [me(), when(fut())], ['static86', ago(Date.now() - Date.UTC(2003, 10, 10, 7, 47))]];
      $('#cc').innerHTML = '<table class="kv"><tr><td>' + T('Views:', 'Просмотров:') + '</td><td>' + views(v) + '</td></tr><tr><td>' + T('Honors:', 'Достижения:') + '</td><td>0</td></tr><tr><td>' + T('Sites Linking:', 'Ссылки:') + '</td><td>' + a(PS.lr + 'home.html', 'http://www.roshtapes.com/') + '</td></tr></table><h3 style="border-top:1px solid #ccc;padding-top:8px">' + T('Recent Viewers', 'Последние зрители') + '</h3><table class="kv">' + L.map(function (x) { return '<tr><td>' + a(uu(x[0]), esc(x[0]), 'n') + '</td><td>' + x[1] + '</td></tr>'; }).join('') + '</table>'; return;
    }
    $('#cc').innerHTML = '<div class="ac g" style="padding-bottom:8px">' + T('Text Comments: ', 'Текстовые комментарии: ') + '<b style="color:#000">' + C.length + '</b></div><div class="rt b">' + act('post', T('Post a Text Comment', 'Добавить комментарий')) + '</div><b>' + T('Text Comments', 'Комментарии') + '</b> <span class="g">(' + C.length + ')</span><div id="cpo"></div>' +
      (C.length ? C.map(function (c) { var n = Y.c[c.k] || 0; return '<div class="ce"><div class="ch"><span class="cv"><b class="' + (n > 0 ? 'up' : n < 0 ? 'dn' : '') + '">' + (n > 0 ? '+1' : n) + '</b><img src="' + UI + 'th_dn' + (n < 0 ? 1 : '') + '.png" alt="-" data-y="vote" data-k="' + c.k + '" data-p="-1"><img src="' + UI + 'th_up' + (n > 0 ? 1 : '') + '.png" alt="+" data-y="vote" data-k="' + c.k + '" data-p="1"></span><a class="ca" href="' + uu(c.u) + '">' + c.u + '</a> <span class="g">(' + c.w + ')</span></div><div class="cr">' + act('reply', T('Reply', 'Ответить'), 'e') + '</div><div class="cb1">' + esc(c.t) + '</div><div class="cl"></div></div>'; }).join('') : '<div class="ce ac g" style="padding:14px 0">' + (v.no ? T('Comments have been disabled by him.', 'Комментарии отключил он.') : T('There are no comments for this video. Everybody is watching.', 'Комментариев нет. Все смотрят.')) + '</div>') +
      '<div class="lbc">' + T('Would you like to comment?', 'Хотите оставить комментарий?') + '</div><div class="ac" style="padding-top:8px">' + a(U('taken.html'), T('Join YouTube', 'Присоединитесь к YouTube')) + T(' for a free account, or ', ', создав бесплатный аккаунт, или ') + a(U('stillhere.html'), T('log in', 'войдите на сайт')) + T(' if you are already a member.', ', если вы уже являетесь участником.') + '</div>';
  }
  $$('.a2 .tt td').forEach(function (t, i) { sc.on(t, 'click', function (e) { e.preventDefault(); ctab(i); }); }); ctab(0);
  page.vote = function (k, n) { Y.c[k] = Y.c[k] === n ? 0 : n; PS.save(); ctab(0); };
  page.post = function () { $('#cpo').innerHTML = '<div class="gb">' + T('Your comment has been posted on ', 'Ваш комментарий добавлен: ') + when(fut()) + T('. It will show up here as soon as you write it.', '. Он появится здесь, как только вы его напишете.') + '</div>'; };
  page.reply = function () { $('#cpo').innerHTML = '<div class="gb">' + T('Replies are closed here. Write in the ', 'Ответы тут закрыты. Напишите в ') + a(PS.lr + 'guestbook.html', T('guestbook', 'гостевую')) + T(', he reads it.', ', он её читает.') + '</div>'; };
  if (arg('play')) { seth({ play: null }); if (navigator.userActivation && navigator.userActivation.hasBeenActive) pl.start(); }
};
/* ролик, которого нет */
function gone() { document.title = 'YouTube - Broadcast Yourself.'; $('#wt').textContent = ''; $('#wm').innerHTML = '<div class="eb">' + T('The video you have requested is not available.', 'Запрошенное видео недоступно.') + '</div><p>' + T('If you have recently uploaded this video, you may need to wait a few minutes for the video to process.', 'Если вы добавили это видео недавно, подождите несколько минут, оно обрабатывается.') + '</p><p>' + T('If you did not upload it, please wait too.', 'Если вы его не добавляли, всё равно подождите.') + ' ' + a(U('removed.html'), T('What happened to it?', 'Что с ним случилось?')) + '</p><h2>' + T('Videos that are still here', 'Видео, которые ещё здесь') + '</h2><div class="gd">' + LONG.slice(0, 5).map(function (v) { return cell(v); }).join('') + '</div>'; }

/* ---------- поиск ---------- */
/* названия у него английские, а спрашивают и по-русски: такие слова сначала переводятся */
var DICT = [['кенн?и', 'kenny'], ['картман\\S*', 'cartman'], ['кайл\\S*', 'kyle'], ['ст[эе]н', 'stan'], ['баттерс\\S*', 'butters'], ['южн\\S+ парк\\S*|сау[сз] ?парк\\S*', 'south park'], ['б[еэ]крум\\S*|закулись\\S*', 'backrooms'], ['фнаф\\S*', 'fnaf'], ['фредд?и', 'freddy'], ['бонни', 'bonnie'], ['чик[аиуе]', 'chica'], ['фокси', 'foxy'], ['спрингтрап\\S*', 'springtrap'], ['майнкрафт\\S*', 'minecraft'], ['стив\\S*', 'steve'], ['губк\\S*( боб\\S*)?|спан[чш] ?боб\\S*', 'spongebob'], ['патрик\\S*', 'patrick'], ['[еи]ши( кимур\\S*)?|й[ео]ши( кимур\\S*)?', 'yoshie'], ['б[еэи]а?р ?5|медвед\\S* ?(5|пять)', 'bear5'], ['гта', 'gta'], ['блендер\\S*', 'blender'], ['морзе', 'morse'], ['кассет\\S*', 'tape'], ['вхс', 'vhs'], ['лего', 'lego'], ['роблокс\\S*', 'roblox'], ['балди', 'baldi'], ['гаррис ?мод\\S*|гмод\\S*', 'gmod'], ['санта\\S*|дед\\S* мороз\\S*', 'santa'], ['шеф\\S*', 'chef'], ['рождеств\\S*', 'christmas'], ['автобус\\S*', 'bus'], ['знак\\S*', 'sign'], ['пришел\\S*|инопланет\\S*', 'alien'], ['пенн?ива[йи]з\\S*', 'pennywise'], ['яблок\\S*', 'apple'], ['пират\\S*', 'pirate'], ['капитан\\S*', 'captain'], ['кларк\\S*', 'clark'], ['телевизор\\S*|телик\\S*|тв', 'tv'], ['дедушк\\S*|дед', 'grandpa'], ['уров\\S*|левел\\S*', 'level'], ['анимаци\\S*|мультик\\S*', 'animation'], ['заставк\\S*|интро', 'intro'], ['вирус\\S*', 'ransomware'], ['сери[яи]|эпизод\\S*', 'episode'], ['часть', 'part']].map(function (x) { return [new RegExp('(^|\\s)(?:' + x[0] + ')(?=\\s|$)', 'g'), '$1' + x[1]]; });
function words(q) { var s = q.toLowerCase().replace(/[\u2018\u2019\u0060]/g, "'").replace(/[\u201c\u201d\u00ab\u00bb"]/g, ' ').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim(); if (!s) return null; if (/[а-я]/.test(s)) DICT.forEach(function (d) { s = s.replace(d[0], d[1]); }); var L = s.split(' '), K = L.filter(function (w) { return !/^(и|в|во|на|с|у|из|под|за|про|по)$/.test(w); }); return K.length ? K : L; }
function score(v, W) { var t = v.t.toLowerCase(), g = ' ' + v.g.join(' ') + ' ', x = v.x.toLowerCase(), n = 0; for (var i = 0; i < W.length; i++) { var w = W[i], k = (t.indexOf(w) >= 0 ? 6 : 0) + (g.indexOf(w) >= 0 ? 3 : 0) + (x.indexOf(w) >= 0 ? 1 : 0); if (!k) return 0; n += k; } return n + (t.indexOf(W.join(' ')) >= 0 ? 8 : 0) + (v.s ? 0 : 2); }
var HID = /^(danny|d[aэ]нни|дэнни|ryan|рай(ан)?|club ?5|клуб ?5|harlow|харлоу|47|0:47|1993|11:41|115|13 ?ноября( 1993)?|november 13(, 1993)?|untitled|без названия|the bear|медведь)$/i;
function ask() {
  var h = new Date().getHours(), n = new Date(), L = [T('How many doors do you have there?', 'Сколько у вас там дверей?'), T('Is the lamp behind you meant to be on?', 'Лампа у вас за спиной должна гореть?'), T('Who else is on the set tonight?', 'Кто ещё сегодня на площадке?'), T('How many chairs do you see?', 'Сколько стульев вы видите?'), T('Have you taken your shoes off?&nbsp; The floor is new.', 'Вы разулись?&nbsp; Пол новый.'), T('Are you sitting comfortably?', 'Вам удобно сидеть?')];
  if (S.visits > 1) L.push(T('You have been here before.&nbsp; How nice.', 'Вы здесь уже были.&nbsp; Как приятно.')); L = PS.shuffle(L).slice(0, 3); L.unshift(h < 6 ? T('It is ' + clock(n) + '.&nbsp; Shall I count you as asleep?', 'Сейчас ' + clock(n) + '.&nbsp; Считать вас спящими?') : T('It is ' + clock(n) + '.&nbsp; What are you looking for?', 'Сейчас ' + clock(n) + '.&nbsp; Что вы ищете?')); return L;
}
P.results = function () {
  var q = (arg('q') || '').trim(), u = arg('t') === 'u', st = { p: +arg('p') || 1, s: has(SORT, arg('s')) ? arg('s') : 'rel', d: /^[vs]$/.test(arg('d') || '') ? arg('d') : '' }, box = $('#rb'), per = innerWidth < 780 ? 10 : 20, W = words(q) || [], R = [], re = W.length ? new RegExp('(' + W.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'i') : null, as = /^\?/.test(q);
  document.title = 'YouTube - ' + (q || 'Broadcast Yourself.'); if (q && !as) { S.said.push(q); S.said = S.said.slice(-30); PS.save(); }
  if (as) { $('#sh').innerHTML = ''; box.innerHTML = '<div class="cb">' + T('Thank you.&nbsp; I have written it down.', 'Спасибо.&nbsp; Я записал.') + '</div><p class="g">' + T('We are still on.&nbsp; Please stay in your seats.', 'Мы ещё в эфире.&nbsp; Оставайтесь на местах.') + '</p>'; return; }
  function tips(t) { return '<div style="line-height:20px;font-size:13px">' + t + '<div class="hb" style="margin:10px 0;max-width:520px"><b>' + T('Did you mean:', 'Возможно, вы имели в виду:') + '</b><br>' + ask().map(function (x) { return a(U('results.html?q=' + encodeURIComponent('?' + x.replace(/&nbsp;/g, ''))), x, 'n'); }).join('<br>') + '</div></div>'; }
  if (q === '666') { noname(); return; }
  if (!q) { $('#sh').innerHTML = '<h1>' + T('Search', 'Поиск') + '</h1>'; box.innerHTML = tips(T('You did not type anything.', 'Вы ничего не ввели.')); return; }
  var one = u || /^(rosh|roshtapes|рош)$/i.test(q), ch = one ? '<div class="chx"><span class="ut" style="float:left;margin-right:10px"><img src="' + PS.root + PS.ytd.ch.avatar + '" alt=""></span><b style="font-size:15px">' + a(U('channel.html'), 'RoshTapes', 'n') + '</b><br>' + T('Videos: ', 'Видео: ') + V.length + ' | ' + T('Subscribers: ', 'Подписчики: ') + T('counting...', 'считаем...') + '<br><span class="g">' + T('We searched every channel. There is only one.', 'Мы проверили все каналы. Он один.') + '</span></div>' : '';
  if (re && !u) V.forEach(function (v) { var n = score(v, W); if (n) R.push([n, v]); }); if (HID.test(q)) R.push([99, X47]);
  function draw() {
    var L = R.filter(function (x) { return !st.d || (st.d === 's') === !!x[1].s; }).sort(function (x, y) { return st.s === 'rel' ? y[0] - x[0] || x[1].i - y[1].i : SORT[st.s](x[1], y[1]); }), n = L.length, p = st.p = Math.max(1, Math.min(st.p, Math.ceil(n / per)));
    seth({ p: p > 1 ? p : null, s: st.s === 'rel' ? null : st.s, d: st.d || null });
    $('#sh').innerHTML = (n ? '<div class="nm">' + T('Results ', 'Результаты ') + '<b>' + ((p - 1) * per + 1) + '-' + Math.min(n, p * per) + '</b>' + T(' of ', ' из ') + '<b>' + n + '</b></div>' : '') + '<h1>' + (u ? T('Channel results for ', 'Каналы по запросу ') : T('Video results for ', 'Видео по запросу ')) + '\'' + esc(q) + '\'</h1>';
    if (!n) { box.innerHTML = ch || tips('<b>' + T('No Videos found for ', 'Видео не найдены: ') + '&quot;' + esc(q) + '&quot;</b>'); return; }
    var o = function (k, t) { return st.s === k ? '<b>' + t + '</b>' : act('set', t, 'n', ' data-o=\'{"s":"' + k + '"}\''); }, d = function (k, t) { return st.d === k ? '<b>' + t + '</b>' : act('set', t, 'n', ' data-o=\'{"d":"' + k + '"}\''); };
    box.innerHTML = '<div id="so"><span class="rt"><span class="g">' + T('Sort by:', 'Сортировать по:') + '</span>' + [o('rel', T('Relevance', 'релевантности')), o('new', T('Date Added', 'дате')), o('view', T('View Count', 'просмотрам')), o('long', T('Length', 'длине'))].join('<span class="g">|</span>') + '</span><span class="g">' + T('Display:', 'Показать:') + '</span> ' + [d('', T('All', 'Все')), d('v', T('Videos', 'Видео')), d('s', T('Little ones', 'Маленькие'))].join(' <span class="g">|</span> ') + '</div>' + ch + L.slice((p - 1) * per, p * per).map(function (x) { return found(x[1], re); }).join('') + pager(n, per, p, 'p');
  }
  page.set = function (o) { for (var k in o) st[k] = o[k]; st.p = 1; draw(); }; draw();
};

/* ---------- тот, у кого нет имени ----------
   Один счётчик с участком 666 (S.m666). Подсказок нет и не должно быть: гость сам заметит, что страница каждый раз другая. На третий раз она уводит дальше, а терпеливого сама (заказчик, 24.12: «упрости попадание на 666»). */
function nobody() {
  if (S.y6) { S.y6 = 0; S.m666 = 1; }          /* пришёл через обновления: сразу испорченный */
  var n = S.m666 = (S.m666 || 0) + 1, r = PS.ri, pg = $('#yt'), body = document.body, P = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], same = r(0, 9), h = '', i, k; PS.save();
  $('#u-666').classList.remove('hid'); document.title = n > 3 ? 'YouTube -' : 'YouTube - Broadcast Yourself.';
  if (n >= 3 && !S.flags.calm) {
    PS.need('flesh'); S.m666 = Math.max(S.m666, 7); PS.save();
    var c = PS.el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:9200;background:#000 url(' + PS.root + 'img/g/bg_noise.gif)'); pg.style.visibility = 'hidden'; body.style.background = '#000'; sc.node(c); A.sfx('glitch1', { vol: .3 }); PS.status('');
    sc.to(function () { c.style.background = '#000'; }, 700); sc.to(function () { PS.go(PS.lr + 'suspended.html'); }, 1900); return;
  }
  if (!S.flags.calm) (function wait(ms) { sc.to(function () { if (document.hidden) return wait(6000); PS.go(location.href, false); }, ms); })(n === 1 ? 24000 : 13000);
  n = n === 1 ? 1 : 4;
  if (n < 3) h = LONG.slice().sort(function () { return Math.random() - .5; }).slice(0, 5).map(function (v) { return '<td width="20%" valign="top" class="ac">' + th(v, 120) + '<div class="sm">' + esc(chop(v.t, 34)) + '</div></td>'; }).join('');
  else for (i = 0; i < 5; i++) { k = n === 3 ? same : P.splice(r(0, P.length - 1), 1)[0]; h += '<td width="20%" valign="top" class="ac"><a href="' + U('user.html?u=666') + '"><img class="noslow" src="' + IM + 'u/' + k + '.jpg" width="120" height="90" alt="" style="border:3px double #999"></a><div class="sm">' + (n === 3 ? '00:0' + (i + 1) : n === 4 ? clock(new Date(Date.now() - (5 - i) * 6e4)) : '&nbsp;') + '</div></td>'; }
  $('#n6r').innerHTML = '<table width="100%" cellpadding="4"><tr>' + h + '</tr></table>'; var e = $('#n6e');
  e.innerHTML = [0, T('This user account is suspended.', 'Действие этого аккаунта приостановлено.'), T('This user account is suspended', 'Действие этого аккаунта приостановлено'), T('This user is suspended', 'Действие этого приостановлено'), T('This user is', 'Действие этого'), '&nbsp;'][n];
  $('#n6h').textContent = [0, T('Videos being watched right now...', 'Сейчас смотрят...'), T('Videos being watched right now...', 'Сейчас смотрят...'), T('Being watched right now...', 'Смотрят...'), T('Watched right now', 'Смотрят'), ''][n];
  if (n >= 3) { pg.style.filter = 'grayscale(' + (n - 2) * .3 + ')'; A.ambient('hum', .05 * (n - 2), 3); }
  if (n >= 4) { var bg = n === 4 ? '#d8d6d0' : '#8c8a84'; body.style.background = pg.style.background = bg; sc.add(function () { body.style.background = ''; }); $$('#yt a').forEach(function (x) { if (!x.closest('#n6r')) x.removeAttribute('href'); }); PS.status(''); }
  if (n >= 5) { e.style.borderColor = '#8c8a84'; e.style.background = 'none'; pg.style.visibility = 'hidden'; $('#n6r').style.visibility = 'visible'; var im = $$('#n6r img'); sc.iv(function () { im[r(0, 4)].src = IM + 'u/' + r(0, 9) + '.jpg'; }, 2600); }
}
/* ---------- обновляют и обновляют ----------
   Заказчик, 24.12: «если на ютубе обновлять страницу много раз, то вот этот проклятый 666 ютуб появится». Считаем только настоящее обновление (F5, стрелка браузера).
   Со второго раза в кадрах роликов пустые комнаты, на пятый открывается тот, у кого нет имени. Подсказок нет. */
var once0 = 0;
/* адрес меняем сами: страница читает из него, чей это профиль */
function noname() { history.replaceState(history.state, '', here = PS.nice(U('user.html?u=666'))); PS.go(here, false); }
function reloads() {
  var e = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], own = !once0, n = 0; once0 = 1;
  if (S.flags.calm || !own || !(e ? e.type === 'reload' && e.name.split('#')[0] === location.href.split('#')[0] : performance.navigation && performance.navigation.type === 1)) return 0;
  try { n = (+sessionStorage.getItem('ytr') || 0) + 1; sessionStorage.setItem('ytr', n > 4 ? 0 : n); } catch (x) {} return n;
}
function spoil(n) {
  var im = $$('#yt .tw img:not(.ql)').filter(function (x) { return x.offsetWidth; }), k = PS.ri(0, 9);
  im.forEach(function (x, i) { if (n === 2 ? i !== Math.min(3, im.length - 1) : n === 3 && i % 2) return; x.src = IM + 'u/' + (k + i) % 10 + '.jpg'; x.alt = x.title = ''; if (n < 4) return; var l = x.closest('a'); if (l) l.href = U('user.html?u=666'); });
  if (n > 2) { root.style.filter = 'grayscale(' + (n === 3 ? .4 : .85) + ')'; A.ambient('hum', n === 3 ? .05 : .1, 3); }
  if (n > 3) { document.title = 'YouTube -'; document.body.style.background = root.style.background = '#d8d6d0'; sc.add(function () { document.body.style.background = ''; }); $$('#yt .nt a, #yt .gc a.b, #yt .pv a.b, #yt .ti h3 a, #yt h1').forEach(function (x) { x.innerHTML = '&nbsp;'; }); PS.status(''); }
}
/* ---------- логотип ----------
   Заказчик, 24.12: «если нажимать на лого ютуба, он становится мясным, постепенно, штук 10 нажатий, не сразу». Стадию помнит вкладка. Картинки делает tools/make_yt_meat.py */
function meat(hit) {
  var i = $('#mh .lg img, #mh .ls img'), n = 0; if (!i || S.flags.calm || arg('u') === '666') return; try { n = +sessionStorage.getItem('ytm') || 0; if (hit) sessionStorage.setItem('ytm', n = Math.min(10, n + 1)); } catch (e) {} if (!n) return;
  var s = i.closest('.ls') ? 'logo_s' : 'logo', w = s === 'logo' ? 123 : 103, h = s === 'logo' ? 63 : 37, p = i.parentNode, d = $('.mti', p), nx = new Image();
  if (!d) { i.style.visibility = 'hidden'; p.style.position = 'relative'; d = PS.el('img', 'position:absolute;left:-8px;top:-8px;max-width:none;border:0'); d.className = 'mti noslow'; d.alt = 'YouTube'; d.width = w + 16; d.height = h + 22; p.appendChild(d); }
  d.src = UI + 'meat/' + s + '_' + n + '.png'; if (n < 10) nx.src = UI + 'meat/' + s + '_' + (n + 1) + '.png'; d.classList.toggle('beat', n > 7);
  curse(n);
  if (hit) { A.sfx('chew', { vol: .05 + n * .018, dur: .45, low: 700 + n * 90, rate: PS.rand(.8, 1) }); d.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + (1 + n * .008) + ',' + (1 - n * .012) + ')' }, { transform: 'scale(1)' }], 260); }
}
/* ---------- проклятый YouTube ----------
   Заказчик, 24.12: «весь ютуб должен стать проклятым, как популярный интернет-хоррор о нём», а серые странички с комнатами и пустой профиль 666 остаются как были.
   Вместе с логотипом портится всё: 4 пропадают картинки, 6 страница краснеет и теряет буквы, 9 чернеет, 10 зарастает. Тогда в каждом окошке один и тот же ролик (hplay), остановить его нельзя.
   Доиграл или ушли по жёлтой полосе: всё снова чистое. Картинки и ролик делает tools/make_yt_hell.py. Подсказок нет */
var MT = UI + 'meat/', was = new WeakMap(), HV = /^(RoshTapes|Marv|AsHLeY|xX_Slayer_xX|static86)$/;
function stage() { try { return S.flags.calm || arg('u') === '666' ? 0 : +sessionStorage.getItem('ytm') || 0; } catch (e) { return 0; } }
function heal() { try { sessionStorage.removeItem('ytm'); } catch (e) {} }
function frames(n) {
  $$('#yt .tw img:not(.ql), #yt .fe .po, #yt #ca').forEach(function (x, i) {
    var o = x.dataset.o || (x.dataset.o = x.getAttribute('src')), s = n > 9 ? MT + 'h' + hash(o) % 12 + '.jpg' : n > 4 || i % 3 === 1 ? MT + 'x.png' : o; if (x.getAttribute('src') !== s) x.src = s; if (n > 4) x.alt = x.title = '';
  });
}
/* буквы: сначала точки, потом одна и та же буква, потом шестёрки. что-то всегда можно прочесть. вместо имён везде твоё */
function letters(n) {
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, o, m = me(); while ((t = w.nextNode())) {
    if (!/\S/.test(t.nodeValue) || t.parentNode.closest('#ct, #tm, script, style')) continue; o = was.get(t); if (o === undefined) was.set(t, o = t.nodeValue); var h = hash(o), v;
    if (n > 9 && HV.test(o.trim())) v = m; else if (o.indexOf(m) >= 0) v = o; else v = o.replace(/\S+/g, function (x, i) { var k = (h + i * 7919) % 100; return n < 8 ? k < (n - 5) * 24 ? '.'.repeat(x.length) : x : n < 10 ? k < (n - 5) * 20 ? 'd'.repeat(x.length) : x : k < 34 ? 'd'.repeat(x.length) : k < 60 ? '6'.repeat(x.length) : x; });
    if (t.nodeValue !== v) t.nodeValue = v;
  }
}
/* пульс (заказчик, 24.12: «он ещё пульсировать должен, стены и т.д.»). один на всё: стены, панели и поры бьются вместе, удар расходится волной от середины экрана.
   часы общие, document.timeline, поэтому холст и страница не расходятся. меньше удара в секунду, без вспышек */
var BT = 1350, SLOW = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
function walls(m) {
  if (SLOW) return; var c = PS.el('canvas', 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;transition:opacity 1s'), g = c.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }), im = new Image(), P, U0 = {}, last = 0;
  if (!g) { var f = m.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035)', offset: .12 }, { transform: 'scale(1.008)', offset: .22 }, { transform: 'scale(1.022)', offset: .3 }, { transform: 'scale(1)', offset: .5 }, { transform: 'scale(1)' }], { duration: BT, iterations: Infinity }); sc.add(function () { f.cancel(); }); return; }
  function sh(t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(P, o); }
  P = g.createProgram(); sh(g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}');
  sh(g.FRAGMENT_SHADER, ['#version 300 es', 'precision highp float;uniform sampler2D m;uniform vec2 r;uniform float t,k;out vec4 o;',
    'float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float b(float x){x=fract(x);return exp(-pow((x-.12)/.055,2.))+.6*exp(-pow((x-.30)/.07,2.));}',          /* тук-тук */
    'float H(vec2 p,float e){float a=n(p*.0062+vec2(t*.05,-t*.03)),c=n(p*.017-vec2(t*.04,t*.06));return (a*1.15+c*.22)*(.5+1.15*e);}',          /* бугры: дышат сами и вздуваются от удара */
    'float V(vec2 p){p+=26.*vec2(n(p*.012),n(p*.012+9.));float a=abs(n(p*.0085+3.)-.5),c=abs(n(p*.019+7.)-.5);return max(smoothstep(.052,.008,a),.75*smoothstep(.05,.008,c));}',          /* жилы */
    'void main(){vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y),q=p-r*.5;float e=b(t/1.35-length(q)*.00026)*k;float d=3.;float a=H(p,e);vec2 G=vec2(H(p+vec2(d,0),e)-a,H(p+vec2(0,d),e)-a)/d;',
    'vec2 u=(p-q*.05*e-G*430.)/320.;vec3 c=texture(m,u).rgb;float w=V(p-G*300.),l=clamp(1.06-(G.x*.5+G.y*.8)*66.,.3,1.8);',
    'c=c*c*(3.-2.*c)*.45+c*.75;c*=l*(.88+.48*e*(.4+a));c=mix(c,vec3(.13,.012,.075)+vec3(.62,.03,.06)*e,w*(.62+.2*e));c+=vec3(.9,.55,.5)*pow(clamp(l-1.12,0.,1.),2.)*(.5+e);o=vec4(c,1.);}'].join('\n'));
  g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) { console.error('walls', g.getProgramInfoLog(P)); return; }
  g.useProgram(P); ['r', 't', 'k'].forEach(function (x) { U0[x] = g.getUniformLocation(P, x); }); im.onload = function () {
    if (sc.dead) return; g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); m.appendChild(c); c.style.opacity = 1;
    sc.raf(function (now) { if (!c.isConnected) return false; if (now - last < 30) return; last = now; var W = m.clientWidth, Q = m.clientHeight, w = W * .75 | 0, h = Q * .75 | 0; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.viewport(0, 0, w, h); g.uniform2f(U0.r, W, Q); g.uniform1f(U0.t, (document.timeline.currentTime || now) / 1000 % 3645); g.uniform1f(U0.k, m.k || .2); g.drawArrays(g.TRIANGLES, 0, 3); });
  }; im.src = MT + 'tile.jpg'; sc.add(function () { var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); });
}
/* панели и картинки */
function flesh() {
  if (SLOW || !Element.prototype.animate) return; var cx = innerWidth / 2, cy = innerHeight / 2;
  $$('#yt :is(.xx,.yy,.ve,.gp,.bx,.bh,#yci,#rv,#as,.wa,#sb,#tb a,.gb,.lbc,#fo,.yb), #yt :is(.pv,.ve,.gc,.gp,.de1) .tw a>img:not(.ql)').forEach(function (x) {
    if (x.pu) return; x.pu = 1; var q = x.getBoundingClientRect(), d = Math.hypot(q.left + q.width / 2 - cx, Math.min(900, Math.abs(q.top + q.height / 2 - cy))), z = x.tagName === 'IMG' ? .05 : Math.min(.05, 7 / Math.max(60, q.width)), sy = Math.min(.06, 5 / Math.max(24, q.height));
    function go(K, o) { try { var a = x.animate(K, Object.assign({ duration: BT, iterations: Infinity, easing: 'linear' }, o)); a.startTime = d * .35; } catch (e) {} }
    function s(v) { return 'scale(' + (1 + z * v).toFixed(4) + ',' + (1 + sy * v).toFixed(4) + ')'; }
    go([{ transform: s(0), easing: 'ease-in' }, { transform: s(1), offset: .12, easing: 'ease-in-out' }, { transform: s(.18), offset: .22, easing: 'ease-in-out' }, { transform: s(.6), offset: .3, easing: 'ease-out' }, { transform: s(0), offset: .52 }, { transform: s(0) }]);
    if (x.matches('.xx,.yy,.ve,.gp,.bx,#yci,#rv,#as,.gb,.lbc')) { x.classList.add('por'); go([{ opacity: 0, easing: 'ease-in' }, { opacity: 1, offset: .14, easing: 'ease-in-out' }, { opacity: .3, offset: .23, easing: 'ease-in-out' }, { opacity: .75, offset: .32, easing: 'ease-out' }, { opacity: 0, offset: .6 }, { opacity: 0 }], { pseudoElement: '::before' }); }
  });
}
function curse(n) {
  var b = document.body, c = b.classList, m = $('#mtb'); if (n < 4) return; b.dataset.m = n; c.toggle('burn', n > 6 && n < 10); c.toggle('coal', n === 9); c.toggle('hl', n > 9);
  if (n > 5) { if (!m) { m = sc.node(PS.el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:-1;pointer-events:none;background:url(' + MT + 'tile.jpg)')); m.id = 'mtb'; walls(m); } m.style.opacity = (n - 5) / 5; m.k = (n - 5) / 5; }
  function all() { var k = stage(); if (k < 4) return; frames(k); if (k > 5) letters(k); if (k > 9) flesh(); } all();
  if (n > 7) document.title = 'YouTube - ' + '6'.repeat(n + 6); if (n > 6) A.ambient('flesh', n > 9 ? .16 : (n - 6) * .03, 3);
  if (n > 9 && !$('#hwf')) { var f = sc.node(PS.el('div', 'position:absolute;width:0;height:0;overflow:hidden', '<svg width="0" height="0"><filter id="hw" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="6"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>')); f.id = 'hwf'; }
  if (!root.mo) { var q = 0, mo = root.mo = new MutationObserver(function () { clearTimeout(q); q = setTimeout(all, 40); }); mo.observe(root, { childList: true, subtree: true }); sc.add(function () { mo.disconnect(); clearTimeout(q); delete b.dataset.m; c.remove('burn', 'coal', 'hl'); }); }
}
/* ролик. пауза не держит, ссылки не уводят, окно пустое. выход один и он всегда на месте: полоса сверху. криков и тряски нет: ждёшь, рука выходит медленно, потом тишина и настроечная таблица */
function hplay(v) {
  var s = $('#sc'), box = $('#pl'), DUR = 34, on = 0, fin = 0, vd, W = [], did = {}, pz = 0, still = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function show(t) { var k = t / DUR, tr = $('#tr'), w = tr.clientWidth - 2; $('b', tr).style.width = $('s', tr).style.width = k * w + 'px'; $('#kn').style.left = 1 + k * w + 'px'; $('#tm').innerHTML = '0' + Math.min(6, Math.floor(t / 5)) + ':66 / <i>66:66</i>'; }
  function start() {
    if (on) return; on = 1; A.music(null); PS.flag('quiet', Date.now() + 60000); vd = document.createElement('video'); vd.muted = true; vd.playsInline = true; vd.className = 'po'; vd.src = MT + 'film.mp4'; s.innerHTML = '<img class="ld" src="' + UI + 'load.gif" width="40" height="40" alt="">'; s.appendChild(vd); (new Image()).src = MT + 'hand.png';
    var p = vd.play(); if (p && p.catch) p.catch(function () {}); sc.on(vd, 'ended', reach); var tr0 = 0; sc.on(vd, 'error', function () { if (fin) return; if (++tr0 > 3) return reach(); sc.to(function () { if (fin) return; vd.src = MT + 'film.mp4?' + tr0; var q = vd.play(); if (q && q.catch) q.catch(function () {}); }, tr0 * 1500); }); sc.to(function () { if (vd.currentTime < .3) reach(); }, 30000);          /* не загрузился: ещё три попытки, потом сразу рука */ A.ambient('drone2', .16, 4); $('#cp').src = UI + 'p_pause.png';
    sc.raf(function () {
      if (fin) return false; var t = vd.currentTime, k = Math.max(0, Math.min(1, (t - 6) / 14)); show(t); if (!still && k) box.style.transform = 'rotate(' + (Math.sin(t * .8) * 5.5 * k).toFixed(2) + 'deg) skewX(' + (Math.sin(t * .53) * 3 * k).toFixed(2) + 'deg)';
      if (t > 7 && !did.w) { did.w = 1; blank(); } if (t > 11 && !did.h) { did.h = 1; A.ambient('heart', .22, 5); } if (t > 20 && !did.g) { did.g = 1; A.ambient('gut', .2, 4); A.ambient('heart', .42, 8); }
    });
  }
  function blank() { W.push(PS.win({ sc: sc, w: 230, title: '&nbsp;', body: '<div style="height:30px"></div>', btn: ['<span style="display:inline-block;width:56px">&nbsp;</span>'], on: function () { if (!fin) sc.to(function () { if (!fin) tasks(); }, 1100); } })); }
  /* снять задачу можно только одну, и это не она */
  function tasks() {
    var y = 'YouTube - 6666666666666', L = [y + T(' (not responding)', ' (не отвечает)'), 'RoshTapes', me()];
    function list() { return L.map(function (x, i) { return '<div style="padding:1px 4px;white-space:nowrap;overflow:hidden' + (i ? '' : ';background:#000080;color:#fff') + '">' + esc(x) + '</div>'; }).join(''); }
    W.push(PS.win({ sc: sc, w: 300, title: T('Close Program', 'Завершение работы программы'), body: '<div class="tk" style="height:112px;overflow:hidden;background:#fff;color:#000;border:2px inset #ddd">' + list() + '</div>', btn: [T('End Task', 'Снять задачу'), T('Shut Down', 'Завершить работу')], press: function (i, w) { A.sfx('click', { vol: .3 }); if (L.length > 1 && L[L.length - 1] !== y) L.pop(); else if (L.length < 7) L.push(y); $('.tk', w).innerHTML = list(); return false; } }));
  }
  function reach() {
    if (fin) return; fin = 1; W.forEach(function (w) { if (w.parentNode) w.remove(); }); box.style.transition = 'transform 1.2s'; box.style.transform = 'none'; box.scrollIntoView({ block: 'center', behavior: 'smooth' }); s.innerHTML = ''; s.style.cursor = 'default'; A.ambient('drone2', .3, 4);
    sc.to(function () {
      var r = s.getBoundingClientRect(), z = PS.z || 1, bot = Math.max(0, innerHeight - (r.bottom - r.height * 32 / 385)), h = r.height * .95 / z, big = Math.max(innerHeight / r.height * 1.15, 2.2);
      var d = sc.node(PS.el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:850;background:#000;opacity:0;pointer-events:none')), l = sc.node(PS.el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:860;pointer-events:none;clip-path:inset(0 0 ' + bot / z + 'px 0)', '<img class="noslow" src="' + MT + 'hand.png" alt="" style="position:absolute;max-width:none;border:0;height:' + h + 'px;left:' + (r.left + r.width / 2) / z + 'px;top:' + (r.bottom / z - h) + 'px;transform-origin:50% 92%">')), i = $('img', l);
      var X = 'translateX(-50%) ', a = i.animate([{ transform: X + 'translateY(100%) scale(.62) rotate(-7deg)', filter: 'brightness(.12)', offset: 0 }, { transform: X + 'translateY(38%) scale(.7) rotate(-4deg)', filter: 'brightness(.5)', offset: .3 }, { transform: X + 'translateY(30%) scale(.74) rotate(-4deg)', filter: 'brightness(.6)', offset: .42 }, { transform: X + 'translateY(4%) scale(1.15) rotate(3deg)', filter: 'brightness(.95)', offset: .72 }, { transform: X + 'translateY(6%) scale(' + big + ') rotate(1deg)', filter: 'brightness(1.05)', offset: 1 }], { duration: 7600, easing: 'ease-in-out', fill: 'forwards' });
      d.animate([{ opacity: 0 }, { opacity: .25, offset: .4 }, { opacity: .8 }], { duration: 7600, fill: 'forwards' }); A.sfx('scrape', { vol: .12, low: 500, rate: .6 }); sc.to(function () { A.ambient('heart', .6, 2); }, 2600); a.onfinish = bars; sc.to(bars, 8600);
    }, 1300);
  }
  function bars() {
    if (did.b) return; did.b = 1; A.quiet(.08); var c = ['#a8a8a8', '#b4b400', '#00b4b4', '#00b400', '#b400b4', '#b40000', '#0000b4'], g = c.map(function (x, i) { return x + ' ' + i * 100 / 7 + '% ' + (i + 1) * 100 / 7 + '%'; }).join(','); sc.node(PS.el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:9300;background:linear-gradient(90deg,#fff,#000) 0 100%/60% 25% no-repeat,linear-gradient(#000,#000) 0 100%/100% 25% no-repeat,linear-gradient(90deg,' + g + ')'));
    heal(); S.hy = (S.hy || 0) + 1; PS.save(); sc.to(function () { PS.go(U('index.html')); }, 4300);
  }
  s.innerHTML = '<img class="po" src="' + MT + 'h' + hash(v.id) % 12 + '.jpg" alt=""><img class="bg" src="' + UI + 'p_big.png" width="72" height="52" alt="play">'; show(0);
  sc.on(s, 'click', function () { if (!on) start(); else hold(); }); sc.on($('#ct'), 'click', function () { if (!on) start(); else hold(); });
  /* пауза: темнеет, думает и играет дальше */
  function hold() { if (pz || fin) return; pz = 1; $('#cp').src = UI + 'p_play.png'; vd.style.opacity = .25; A.sfx('click', { vol: .3 }); sc.to(function () { pz = 0; if (fin) return; vd.style.opacity = 1; $('#cp').src = UI + 'p_pause.png'; }, 900); }
  function stay(e) { if (!on) return; var l = e.type === 'submit' ? e.target : e.target.closest('a, .tt td, .xh'); if (!l) return; e.preventDefault(); e.stopPropagation(); A.sfx('chew', { vol: .16, dur: .4, low: 1100 }); if (l.tagName === 'A' && !l.children.length) l.textContent = '6'.repeat(Math.max(3, Math.min(24, l.textContent.length))); if (!fin) box.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  root.addEventListener('click', stay, true); root.addEventListener('submit', stay, true); return { start: start };
}
/* ---------- люди ---------- */
P.user = function () {
  if (arg('u') === '666') { nobody(); return; }
  var u = arg('u') || me(), own = u === me() || !/^(static86|xX_Slayer_xX|AsHLeY|Marv|RoshTapes)$/.test(u), id = own ? 'me' : u, b = $('#u-' + id); if (u === 'RoshTapes') { history.replaceState(history.state, '', here = PS.nice(U('channel.html'))); PS.go(here, false); return; }
  document.title = 'YouTube - ' + (own ? me() : u) + T('\'s Channel', ': канал'); b.classList.remove('hid');
  $$('[data-fav]', b).forEach(function (x) { x.innerHTML = '<div class="gd">' + x.dataset.fav.split(' ').map(function (i) { return BY[i]; }).filter(Boolean).map(function (v) { return cell(v, 130); }).join('') + '</div>'; });
  if (!own) { $$('[data-old]', b).forEach(function (x) { x.textContent = ago(Date.now() - Date.parse(x.dataset.old)); }); return; }
  $$('.nme', b).forEach(function (x) { x.textContent = me(); }); $('#uj').textContent = ago(Date.now() - S.first); $('#ul').textContent = when(fut()); $('#uw').textContent = Y.w.length; $('#ut0').textContent = clock(new Date(Date.now() - 42e4)); $('#us').textContent = screen.width + ' x ' + screen.height; $('#uv').textContent = S.visits;
  $('#uf0').innerHTML = Y.w.length ? '<div class="gd">' + Y.w.map(function (x) { return x[0]; }).filter(function (x, i, l) { return l.lastIndexOf(x) === i; }).slice(-6).reverse().map(function (i) { return BY[i]; }).filter(Boolean).map(function (v) { return cell(v, 130); }).join('') + '</div>' : '<span class="g">' + T('Nothing yet. He is waiting too.', 'Пока ничего. Он тоже ждёт.') + '</span>';
};
P.history = function () {
  function list(L, e) { return L.length ? '<div class="gd">' + L.map(function (v) { return cell(v); }).join('') + '</div>' : '<p class="g">' + e + '</p>'; }
  var h = '<div class="gp">' + th(X47, 120) + '<div class="ti"><h3>' + a(wu(X47), esc(X47.t)) + '</h3><span class="rn">0:47</span><br>' + T('Watched: ', 'Просмотрено: ') + '<b>' + when(fut()) + '</b></div></div>';
  $('#hi').innerHTML = (S.flags.calm ? '' : h) + (Y.w.length ? Y.w.slice(-15).reverse().map(function (x) { var v = BY[x[0]]; return v ? '<div class="gp">' + th(v, 120) + '<div class="ti"><h3>' + a(wu(v), esc(v.t)) + '</h3><span class="rn">' + run(v.n) + '</span><br>' + T('Watched: ', 'Просмотрено: ') + ago(Date.now() - x[1]) + '</div></div>' : ''; }).join('') : '') +
    '<div class="gp">' + '<div class="tw t120 no"><a href="' + U('removed.html') + '"><img src="' + UI + 'none.gif" alt=""></a></div><div class="ti"><h3>' + a(U('removed.html'), T('(this video has been removed by the user)', '(это видео удалено пользователем)')) + '</h3>' + T('Watched: before you came', 'Просмотрено: до вашего прихода') + '</div></div>';
  function g(a0) { return a0.map(function (i) { return BY[i]; }).filter(Boolean).reverse(); }
  $('#fav').innerHTML += list(g(Y.f), T('You have not added any favorites.', 'В избранном ничего нет.')); $('#quick').innerHTML += list(g(Y.q), T('Your QuickList is empty. Click the little plus on any picture.', 'Сохранённых видео нет. Нажмите на маленький плюс на любой картинке.'));
  jump(location.hash);
};
P.community = function () { var g = arg('g'), b = g && $('#g' + g); $$('[data-n]').forEach(function (x) { x.innerHTML = th(BY[x.dataset.n] || LONG[0], 120); }); if (b) { $('#gl').classList.add('hid'); b.classList.remove('hid'); } $$('.nme').forEach(function (x) { x.textContent = me(); }); };
/* вход, выход, регистрация, загрузка: полей тут нет, вводить ничего не надо */
P.stillhere = function () {
  var out = arg('out'), b = $(out ? '#lo' : '#li'); b.classList.remove('hid'); $$('.nme').forEach(function (x) { x.textContent = me(); }); $('#lf').textContent = ago(Date.now() - S.first);
  if (!out) { Y.in = 1; PS.save(); $('#ut').innerHTML = util(); sc.on($('#no'), 'click', function () { $('#nm').innerHTML = T('Then who is sitting there?', 'А кто тогда там сидит?'); }); return; }
  sc.to(function () { $('#l1').classList.add('hid'); $('#l2').classList.remove('hid'); }, 4700);
};
P.taken = function () { $$('.nme').forEach(function (x) { x.textContent = me(); }); $('#sd').textContent = when(fut()); var n = PS.no(); $('#sv').innerHTML = [n - 1, n + 1, 5].map(function (k) { return T('guest', 'гость') + k + ' <span class="g">' + (k === 5 ? T('(always free)', '(всегда свободно)') : k < n ? T('(still here)', '(ещё здесь)') : T('(not here yet)', '(ещё не пришёл)')) + '</span>'; }).join('<br>'); };
P.upload = function () {
  $('#fn').textContent = 'room_' + screen.width + 'x' + screen.height + '.avi'; var p = 0; (function s() { if (sc.dead) return; p = Math.min(47, p + PS.ri(1, 6)); $('#pb').style.width = p + '%'; $('#ypp').textContent = p + '%'; if (p < 47) sc.to(s, PS.rand(250, 900)); else sc.to(function () { $('#ypt').textContent = T('Processing. Please do not turn off the light.', 'Идёт обработка. Пожалуйста, не выключайте свет.'); }, 1800); })();
  sc.on($('#can'), 'click', function () { $('#ypt').textContent = T('This upload can only be canceled by the person who started it.', 'Отменить загрузку может только тот, кто её начал.'); });
};
P.help = function () { var b = document.getElementById('p-' + (arg('p') || 'index')) || $('#p-none'); b.classList.remove('hid'); document.title = 'YouTube - ' + ($('h1', b) || {}).textContent; $$('.nme').forEach(function (x) { x.textContent = me(); }); $$('[data-cnt]').forEach(function (x) { x.textContent = V.length; }); };

/* ---------- запуск ---------- */
/* полоса братьев над чужим сайтом, как рамка у бесплатных хостингов: всегда видна, всегда выводит домой (заказчик, 24.12: «на основной сайт почти не выбраться»).
   лежит снаружи #yt, поэтому пустой профиль её не гасит */
function frame() {
  var b = PS.el('div', '', '<a href="' + PS.lr + 'home.html"><b>&lt;&lt; ' + T('BACK TO RoshTapes', 'НАЗАД НА RoshTapes') + '</b></a><span>' + T('this is not our page. ours has a dog', 'это не наш сайт. на нашем есть собака') + '</span>'); b.id = 'rtb'; document.body.appendChild(b); sc.node(b); sc.on(b, 'click', heal);          /* ушёл домой: логотип снова чистый */
}
PS.init.yt = function (sc0) {
  root = $('#yt'); if (!root) return; sc = sc0; page = {}; here = location.href; load(); document.body.classList.toggle('ru', PS.ru); var k = root.dataset.p, ys = history.state && history.state.ys, ic = $('link[rel*=icon]'); frame(); chrome(root.dataset.tab || '');
  if (ic) { ic.href = UI + 'fav.png'; sc.add(function () { ic.href = PS.root + 'img/fav.gif'; }); }          /* значок вкладки: у себя свой, на выходе братьев */
  /* «Назад» возвращает на то место, откуда ушёл. записываем, только когда уходят вперёд */
  sc.add(function () { if (location.href === here) try { history.replaceState(Object.assign({}, history.state, { ys: scrollY }), ''); } catch (e) {} });
  var nr = k === 'user' && arg('u') === '666' ? 0 : reloads();
  if (nr > 4) { S.y6 = 1; PS.save(); document.body.style.background = '#000'; sc.add(function () { document.body.style.background = ''; }); var nb = $('#rtb'); if (nb) nb.style.visibility = 'hidden'; A.sfx('glitch1', { vol: .3 }); sc.to(noname, 900); return; }
  try { if (P[k]) P[k](); } catch (e) { console.error('yt', k, e); }
  if (nr > 1 && stage() < 4) spoil(nr);
  root.classList.add('on'); if (ys) scrollTo(0, ys);
  sc.on(root, 'submit', function (e) { var f = e.target; if (!f.dataset.f) return; e.preventDefault(); A.sfx('click', { vol: .3 }); PS.go(U('results.html?q=' + encodeURIComponent(f.q.value.trim()) + (f.t.value ? '&t=' + f.t.value : ''))); });
  meat();
  sc.on(root, 'click', function (e) {
    if (e.target.closest('.lg, .ls') && !e.ctrlKey && !e.metaKey) { meat(1); if (k === 'home') { e.preventDefault(); e.stopPropagation(); return; } }          /* дома логотип никуда не ведёт, только мясо */
    var q = e.target.closest('[data-q]'); if (q) { e.preventDefault(); e.stopPropagation(); var i = Y.q.indexOf(q.dataset.q); if (i < 0) Y.q.push(q.dataset.q); else Y.q.splice(i, 1); Y.q = Y.q.slice(-30); PS.save(); $$('[data-q="' + q.dataset.q + '"]').forEach(function (x) { x.src = UI + (i < 0 ? 'plus1' : 'plus') + '.png'; }); if (page.quick) page.quick(); return; }
    var h = e.target.closest('a[href^="#"]'); if (h && jump(h.getAttribute('href'))) { e.preventDefault(); return; }          /* якоря прокручивают, а не открывают страницу заново */
    var x = e.target.closest('[data-y]'); if (!x) return; e.preventDefault(); var d = x.dataset;
    switch (d.y) {
      case 'more': var p = x.parentNode, s1 = p.previousElementSibling, s0 = s1.previousElementSibling, op = s1.classList.toggle('hid'); s0.classList.toggle('hid', !op); x.textContent = op ? T('more', 'дальше') : T('less', 'скрыть'); break;
      case 'cs': page.cs(d.k, d.p); break; case 'set': page.set(JSON.parse(d.o)); break; case 'lv': page.view(1); break; case 'gv': page.view(0); break;
      case 'site': PS.act.lang(); break; case 'sub': sub(); break; case 'g0': page.grid(0); break; case 'g1': page.grid(1); break; case 'qclr': Y.q = []; PS.save(); page.quick(); break;
      case 'vote': page.vote(d.k, +d.p); break; default: if (page[d.y]) page[d.y](x);
    }
  });
};
function sub() {
  var m = $('#sm'), real = '<a href="' + CH + '?sub_confirmation=1" target="_blank" rel="noopener">youtube.com/@roshtapes</a>';
  if (Y.sub === 1 && !page.su) { page.su = 1; m.innerHTML = '<div class="hb">' + T('RoshTapes would like to know why. Click again if you are sure.', 'RoshTapes хочет знать, почему. Нажмите ещё раз, если уверены.') + '</div>'; return; }
  Y.sub = Y.sub ? 0 : 1; page.su = 0; PS.save(); subs(); m.innerHTML = '<div class="gb">' + (Y.sub ? T('You are now subscribed to RoshTapes. RoshTapes is now subscribed to you.', 'Вы подписались на RoshTapes. RoshTapes подписался на вас.') + '<br><span class="sm" style="font-weight:normal">' + T('The real button lives here: ', 'Настоящая кнопка здесь: ') + real + '</span>' : T('You have unsubscribed. He has not.', 'Вы отписались. Он нет.')) + '</div>';
}
})();
