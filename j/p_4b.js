/* visitors. the last line is written while you read it */
(function () {
'use strict';
var PS = window.PS, S = PS.S, T = PS.t, $ = PS.$, pad = PS.pad;
PS.init.v4you = function (sc) {
  var w = $('#v4w'); if (!w) return;
  var EN = ['', 'one', 'two', 'three', 'four', 'five'], RU = ['', 'одну', 'две', 'три', 'четыре', 'пять'];
  /* он считает только до пяти */
  function five(n) { var a = PS.ru ? RU : EN, o = [], i; for (i = Math.floor(n / 5); i > 0 && o.length < 5; i--) o.push(a[5]); if (n >= 30) return o.join(T(', and ', ', и ')) + T(', and so on', ', и так далее'); if (n % 5) o.push(a[n % 5]); return o.join(T(', and ', ', и ')); }
  function clock(d) { var h = d.getHours(); return PS.ru ? h + ':' + pad(d.getMinutes()) : (h % 12 || 12) + ':' + pad(d.getMinutes()) + (h > 11 ? ' PM' : ' AM'); }
  var o = PS.ohio(), n = Math.max(1, Object.keys(S.pages).length), days = PS.ru ? ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], t0;
  try { t0 = +sessionStorage.getItem('v4in') || 0; if (!t0) { t0 = Date.now() - Math.min(S.t, 5400) * 1000 * (S.visits > 1 ? 0 : 1) - 60000; sessionStorage.setItem('v4in', t0); } } catch (e) { t0 = Date.now() - 60000; }
  var din = new Date(o.getTime() - (Date.now() - t0));
  $('#v4d').textContent = days[din.getDay()] + ' ' + (PS.ru ? pad(din.getDate()) + '.' + pad(din.getMonth() + 1) : pad(din.getMonth() + 1) + '/' + pad(din.getDate())) + (PS.ru ? '.' : '/') + pad(din.getFullYear() % 100);
  $('#v4i').textContent = clock(din);
  function out() { $('#v4o').textContent = clock(new Date(PS.ohio().getTime() + 29 * 6e4)); } out(); sc.iv(out, 5000);
  var L = [T('Read ' + (n === 1 ? 'one page' : five(n).replace(/^(\w+)/, '$1 pages')) + '.', 'Прочли ' + (n === 1 ? 'одну страницу' : five(n).replace(/^([а-я]+)/, '$1 ' + (n < 5 ? 'страницы' : 'страниц'))) + '.')];
  if (S.stop) L.push(T('Turned the music off.', 'Выключили музыку.')); else if (S.mute) L.push(T('Turned the sound off.', 'Выключили звук.'));
  L.push(T('The visitor did not mention the chair.', 'О стуле посетитель не упомянул.'), T('That makes three.', 'Это уже третий.'));
  w.innerHTML = L.join('&nbsp; ');
};
})();
