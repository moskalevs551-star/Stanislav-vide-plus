/* p_2zh.js -- library: birth notices, one year at a time. typed by the genealogy club (ida). */
(function () {
'use strict';
var PS = window.PS, $ = PS.$, $$ = PS.$$;
PS.init.z2_births = function (sc) {
  function show() { var y = $('#by').value; $$('.z2y').forEach(function (d) { d.style.display = d.id === 'y' + y ? '' : 'none'; }); }
  show(); sc.on($('#bb'), 'click', show); sc.on($('#by'), 'change', show);
};
/* school: the yearbook order button */
PS.init.z2_yb = function (sc) {
  sc.on($('#ybgob'), 'click', function () {
    var on = $('#ybcb').checked;
    if (PS.agree) PS.agree('yearbook', ['I checked the class list. Nobody is missing.', 'Список класса проверен. Никого не забыли.'], on ? ['checked', 'галочка стоит'] : ['unchecked', 'галочка снята'], on);
    $('#ybgo').style.display = 'none'; $('#ybok').style.display = '';
  });
};
})();
