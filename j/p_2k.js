/* the card in the video store box. next line please */
(function () {
'use strict';
var PS = window.PS, S = PS.S, $ = PS.$, T = PS.t;
function d(x) { var m = PS.pad(x.getMonth() + 1), y = PS.pad(x.getFullYear() % 100), n = PS.pad(x.getDate()); return T(m + '/' + n + '/' + y, n + '.' + m + '.' + y); }
PS.init.card = function (sc) {
  var r = $('#vcme'); if (!r) return; var c = r.children, now = PS.ohio(), due = new Date(now.getTime() + 864e5);
  function fill() { c[0].textContent = d(now); c[1].textContent = S.nick || T('visitor ', 'гость ') + (S.cnt || 1568); c[2].textContent = d(due); }
  if (S.flags.calm) return; if (S.flags.k2_card) { fill(); return; }
  PS.flag('k2_card', 1); sc.to(fill, 5200);
};
})();
