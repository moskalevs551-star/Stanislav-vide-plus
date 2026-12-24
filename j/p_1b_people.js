/* страницы людей: danny, bear5, webcam, stickers. на bagel скрипта нет и не будет */
(function () {
'use strict';
var PS = window.PS, S = PS.S, T = PS.t, $ = PS.$, $$ = PS.$$;
/* рамка вместо фотки: сканер отвечает, как отвечают все сканеры */
PS.init.b1_danny = function (sc) {
  var n = 0, b = $('#nophoto'); if (!b) return;
  sc.on(b, 'click', function () { if (++n === 3) PS.win({ sc: sc, title: T('Scanner', 'Сканер'), icon: 'warn', body: T('There is nothing on the glass.<br>Put the picture face down and try again.', 'На стекле ничего нет.<br>Положите снимок лицом вниз и повторите.'), btn: [T('Retry', 'Повтор'), T('Cancel', 'Отмена')] }); });
};
PS.init.b1_bear5 = function (sc) {
  var g = $('#b5gif'), a = $('#b5cam');
  if (g) sc.on(g, 'click', function () { if (g.on) return; g.on = 1; g.style.background = '#000'; g.style.objectFit = 'fill'; g.src = PS.root + 'img/p/1b_people_bear5.gif'; });
  if (a && (S.flags.priv || PS.depth() >= 3)) a.style.display = '';
};
/* снимок всегда от 12.11.2003. сутки гостя прошли, стул на ладонь ближе */
PS.init.b1_webcam = function (sc) {
  var im = $('#b1cam'), st = $('#b1cams'); if (!im) return;
  function src() { if (!PS.flag('b1_cam')) PS.flag('b1_cam', Date.now()); var k = S.flags.calm ? 0 : Math.max(0, Math.min(9, Math.floor((Date.now() - PS.flag('b1_cam')) / 864e5))); return PS.root + 'img/p/1b_people_cam' + k + '.jpg'; }
  im.src = src();
  var n = 30; sc.iv(function () { n--; if (n > 0) { st.textContent = T('next picture in ', 'следующий кадр через ') + n; return; } if (n === 0) { st.textContent = T('loading...', 'загрузка...'); return; } if (n < -1) { im.src = src(); n = 30; } }, 1000);
};
/* щёлкнул по стикеру, код встал в окошко */
PS.init.b1_stickers = function (sc) {
  var box = $('#b1_code'), all = $('#b1_st'); if (!box || !all) return;
  sc.on(all, 'click', function (e) {
    var i = e.target; if (i.tagName !== 'IMG' || !i.title) return; var f = i.getAttribute('src').split('/').pop();
    box.value = '<img src="' + f + '" width="' + i.getAttribute('width') + '" height="' + i.getAttribute('height') + '" border="0" alt="' + i.title + '">'; $('#b1_who').textContent = f;
  });
  sc.on($('#b1_sel'), 'click', function () { box.focus(); box.select(); });
};
})();
