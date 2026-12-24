/* every.js -- the little question box. ryan here: i did not put this one in. it asks nice so i left it.
   -----------------------------------------------------------------------------------------------------
   1) Окно «Is that everybody? / Все здесь?». Стоит РОВНО ТРИ РАЗА: index, play/mines, suspended (12-е обновление). Больше нигде.
      PS.every(sc, { id: 'index', title: '...', pre: '12 files loaded.', cb: function (yes) {} })   cb: true Yes, false No, null закрыли крестиком (молчание это согласие)
      id: спросить один раз за всё время. без id спрашивает всегда.
   2) Тихие согласия: обычная форма эпохи со своими словами, их семь, список в КАРТА.md, раздел 0. Ничего не показывает, только запоминает дословно.
      Из js:   PS.agree('subs', ['Is that everyone in your party?', 'Это вся ваша компания?'], ['Yes', 'Да'], yes)      yes: true или false
      Из HTML: <button type="button" data-act="agree" data-id="subs" data-q="Is that everyone in your party?|Это вся ваша компания?" data-a="Yes|Да">Yes</button>
               ответ «нет»: добавить data-no="1". Галочка в форме: data-box="#cb" (снятая галочка пишется как «нет»).
               после нажатия: data-show="#a" показать скрытый блок, data-hide="#b" спрятать, data-go="@/адрес.html" перейти.
   3) Журнал для комнаты: PS.yesLog() -> [{ t: время, q: вопрос, a: ответ, no: 1 если отказ, m: 1 если промолчал, s: готовая строка }]   PS.yesNo() -> сколько отказов
   Всё только в браузере гостя. Объяснять вопрос нигде нельзя. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, $ = PS.$, T = PS.t, L = PS.ru ? 1 : 0;
S.yes = (S.yes || []).filter(function (y) { return y && y.q && y.q.length; }); S.asked = S.asked || {};
function pair(v) { v = Array.isArray(v) ? v : String(v || '').split('|'); return [v[0] || '', v[1] || v[0] || '']; }
function clock(ms) { var d = new Date(ms), h = d.getHours(); return PS.ru ? h + ':' + PS.pad(d.getMinutes()) : (h % 12 || 12) + ':' + PS.pad(d.getMinutes()); }
function put(id, q, a, no, m) { S.yes.push({ i: id || '', p: (PS.page || {}).name || '', t: Date.now(), q: pair(q), a: pair(a), n: no ? 1 : 0, m: m ? 1 : 0 }); S.yes = S.yes.slice(-40); if (id) S.asked[id] = no ? 'n' : 'y'; PS.save(); }

PS.agree = function (id, q, a, yes) { put(id, q, a, yes === false); };
PS.every = function (sc, o) {
  if (o.id && S.asked[o.id]) { if (o.cb) o.cb(S.asked[o.id] !== 'n', 1); return null; }
  var done = false, Q = ['Is that everybody?', 'Все здесь?'];
  function end(v) { if (done) return; done = true; put(o.id, Q, v === false ? ['No', 'Нет'] : ['Yes', 'Да'], v === false, v === null); if (o.cb) o.cb(v); }
  return PS.win({ sc: sc, title: o.title || 'RoshTapes', icon: o.icon === undefined ? 'ask' : o.icon, w: o.width, snd: o.snd === undefined ? 'ding' : o.snd, body: (o.pre ? PS.esc(o.pre) + '&nbsp; ' : '') + Q[L], btn: [T('Yes', 'Да'), T('No', 'Нет')], on: function (i) { end(i === 0 ? true : i === 1 ? false : null); } });
};
PS.yesLog = function () {
  var now = new Date().toDateString();
  return S.yes.map(function (y) { var d = new Date(y.t), day = d.toDateString() === now ? '' : PS.today(d) + ', ', q = y.q[L], a = y.a[L]; return { t: y.t, id: y.i, p: y.p, q: q, a: a, no: y.n, m: y.m, s: day + clock(y.t) + '.&nbsp; ' + T('"' + PS.esc(q) + '"', '«' + PS.esc(q) + '»') + '&nbsp; ' + (y.m ? T('You did not say.', 'Вы промолчали.') : T('You said: ', 'Вы ответили: ') + PS.esc(a) + '.') }; });
};
PS.yesNo = function () { return S.yes.filter(function (y) { return y.n; }).length; };

PS.act.agree = function (b) {
  var d = b.dataset, box = d.box && $(d.box), no = d.no === '1' || (box && !box.checked), e;
  put(d.id, d.q, box && !box.checked ? 'unchecked|галочка снята' : box ? 'checked|галочка стоит' : d.a || 'OK', no);
  if (d.hide && (e = $(d.hide))) e.style.display = 'none'; if (d.show && (e = $(d.show))) e.style.display = ''; if (d.go) PS.go(new URL(d.go, location.href).href);
};
/* прежняя кнопка: только пока её не убрали со старых страниц */
PS.act.every = function (b) { var d = b.dataset, i = L; PS.every(PS.sc, { id: d.id, title: pair(d.title)[i], pre: pair(d.pre)[i], cb: function (v) { var e = $(v === false ? d.no : d.yes); if (e) e.style.display = ''; if (d.go) PS.go(new URL(d.go, location.href).href); } }); };
})();
