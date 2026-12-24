/* after.js -- what is still different once you counted. goes after events.js */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, old = PS.marks; if (PS.after) return;
function post(t, a) { var n = $('#news') || $('#main .b'), e; if (!n) return; e = PS.el('div', '', '<span class="d">' + PS.today() + '</span><br>' + t + '<div class="a">-- ' + a + '</div>'); e.className = 'post'; n.insertBefore(e, n.firstChild); }
PS.after = function (sc) {
  var F = S.flags, p = PS.page, n = F.lastend; if (!n || p.zone > 0 || p.name === 'bagel') return;
  if (n === 3 && p.name === 'home') post(T('theres 3 of us now. dont be loud, new one sleeps on the bottom', 'нас теперь 3. не орите, новый человек спит на нижней'), T('Danny', 'Дэнни'));
  /* пятый: передачу досмотрели, а забрать не пришли. двенадцатый стул занят */
  if (n === 5) {
    var o = $('#onl'), t = $('#tick'); if (o) o.textContent = T('still here: 1', 'ещё здесь: 1'); if (t) t.textContent = T('*** FIND YOUR COAT *** FIND YOUR BUDDY *** FIND YOUR GROWN-UP ***', '*** НАЙДИ КУРТКУ *** НАЙДИ ДРУГА *** НАЙДИ СВОЕГО ВЗРОСЛОГО ***');
    sc.to(function () { PS.status(T('Your grown-up is on the way.', 'Ваш взрослый уже едет.')); }, 3e5); sc.to(function () { PS.status(T('I can wait.', 'Я подожду.')); }, 9e5);
  }
};
PS.marks = function (sc) { if (old) old(sc); try { PS.after(sc); } catch (e) {} };
})();
