/* forum extras -- static86. the clock, the counting thread, the game that never ends */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, DAY = 864e5;
var W = T('Sun Mon Tue Wed Thu Fri Sat', 'Вс Пн Вт Ср Чт Пт Сб').split(' '), M = T('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec', 'Янв Фев Мар Апр Май Июн Июл Авг Сен Окт Ноя Дек').split(' ');
function when(d) { var h = d.getHours(), m = PS.pad(d.getMinutes()); return W[d.getDay()] + ' ' + M[d.getMonth()] + ' ' + PS.pad(d.getDate()) + ', ' + d.getFullYear() + ' ' + (PS.ru ? PS.pad(h) + ':' + m : (h % 12 || 12) + ':' + m + (h < 12 ? ' am' : ' pm')); }
function days(n) { return T('Added after ' + n + ' day' + (n === 1 ? '' : 's') + ':', 'Добавлено спустя ' + n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'день' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'дня' : 'дней') + ':'); }
function five(n) { return [n, n + 1, n + 2, n + 3, n + 4].join(' '); }
/* every November the board gets five more. on the page they are written out up to 2026, after that the years add themselves */
function years() { var y = 2026, n = 513, L = [], t = new Date(2026, 10, 13, 23, 47); for (;;) { var d = new Date(++y, 10, 13, 23, 47); if (d > new Date()) break; n += 5; L.push([Math.round((d - t) / DAY), n]); t = d; } return { L: L, n: n, t: t }; }
/* the last post in the game is always from today, a few minutes ago */
function today() { return new Date(Date.now() - (4 + new Date().getDate() % 9) * 6e4); }

PS.init.g1_forum = function () {
  var c = $('#g1time'); if (c) c.textContent = when(new Date()); if (S.flags.calm) return;
  var a = $('#g1i8'), b = $('#g1i7'), v = S.flags.g1_cnt; if (a) a.textContent = when(today());
  if (b) b.textContent = when(v && v.length ? new Date(v[v.length - 1]) : years().t);
};
PS.init.g1_t8 = function (sc) { var e = $('.g1now'); if (e && !S.flags.calm) e.textContent = when(today()); PS.init.thread(sc); };
PS.init.g1_t7 = function (sc) {
  PS.init.thread(sc); var b = $('#g1cnt'), Y = years(), n = Y.n, t = Y.t; if (!b) return;
  function line(g, k) { b.appendChild(PS.el('div', '', days(g))).className = 'xs g1ad'; if (k) b.appendChild(document.createTextNode(five(k))); }
  Y.L.forEach(function (r) { line(r[0], r[1]); });
  var v = (S.flags.g1_cnt || []).filter(function (d) { return d > +t; }); v.forEach(function (d) { n += 5; line(Math.max(1, Math.round((d - t) / DAY)), n); t = new Date(d); });
  if (S.flags.calm || (v.length && new Date(v[v.length - 1]).toDateString() === new Date().toDateString()) || v.length > 11) return;
  /* one more set, once a day, while somebody is reading */
  sc.to(function () {
    n += 5; line(Math.max(1, Math.round((Date.now() - t) / DAY)), 0); var i = 0, x = b.appendChild(document.createTextNode(''));
    (function key() { A.sfx('key', { vol: .22 }); x.data += (i ? ' ' : '') + (n + i); if (++i < 5) sc.to(key, PS.rand(1100, 2300)); else { v.push(Date.now()); PS.flag('g1_cnt', v); } })();
  }, 38000);
};
PS.act = PS.act || {};
PS.act.g1old = function () { PS.win({ title: 'RoshTapes Board', icon: 'info', body: T('Pages 1 to 20 are on a floppy so the board loads faster.<br>The floppy is in Dad\'s truck. Dad\'s truck is in Nebraska.', 'Страницы с 1 по 20 лежат на дискете, чтобы форум быстрее грузился.<br>Дискета в папином грузовике. Папин грузовик в Небраске.'), btn: ['OK'] }); };
})();
