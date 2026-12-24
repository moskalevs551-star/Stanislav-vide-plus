/* THE HEAD. it was a sticker. ryan cut it in half and now the bottom half moves. danny makes it talk
   ------------------------------------------------------------------------------------
   На странице: <div id="head"></div>, в шапке need: head head_lines, init: head.
   Фразы в head_lines.js, PS.headLines = [{t, d, fx, when, seq, ask, yes, no, t2, k}], список полей в src/data/head/ФОРМАТ.txt.
   Для проверки: PS.head.say({t:'hello', fx:'dark'}), PS.head.pick('click'). Части головы делает tools/make_head.py. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, $ = PS.$, ri = PS.ri, rand = PS.rand, DIR = PS.root + 'img/home/head/';
var JAW = [28, 144], WIDE = 15, EV = { hover: 1, click: 1, click5: 1, click13: 1, idle: 1, leave: 1, poll: 1, hoverlink: 1 };
var H = PS.head = { say: null, pick: null }, batt = null;
try { if (navigator.getBattery) navigator.getBattery().then(function (b) { batt = Math.round(b.level * 100) + '%'; }); } catch (e) {}

/* ---------- когда фразу можно сказать ---------- */
function when(w) {
  if (!w) return true; if (EV[w]) return false; var d = new Date(), h = d.getHours(), m = h * 60 + d.getMinutes(), y = d.getDay(), M = d.getMonth() + 1, D = d.getDate();
  switch (w) {
    case 'night': return h < 5; case 'h247': return m >= 160 && m <= 174; case 'h2347': return m >= 1420 && m <= 1434; case 'morning': return h >= 6 && h < 10;
    case 'school': return y > 0 && y < 6 && h >= 8 && h < 15 && M !== 7 && M !== 8 && !(M === 12 && D > 19) && !(M === 1 && D < 3); case 'sat': return y === 6 && h >= 6 && h < 12; case 'nov13': return M === 11 && D === 13;
    case 'halloween': return M === 10 && D > 24; case 'xmas': return M === 12 && D > 19 && D < 27; case 'newyear': return M === 12 && D > 30 || M === 1 && D < 3;
    case 'again': return (S.pages.home || 0) > 1; case 'v2': return S.visits === 2; case 'v5': return S.visits >= 5; case 'longstay': return S.t >= 1800; case 'mute': return !!S.mute; case 'phone': return innerWidth < 780;
  }
  return false;
}
/* ---------- подстановки ---------- */
/* русская страница берёт фразы из head_lines_ru.js, город и время тоже по-русски */
var TOWN = { Almaty: 'Алматы', Qyzylorda: 'Кызылорда', Qostanay: 'Костанай', Aqtobe: 'Актобе', Aqtau: 'Актау', Atyrau: 'Атырау', Oral: 'Уральск', Moscow: 'Москва', Kaliningrad: 'Калининград', Samara: 'Самара', Volgograd: 'Волгоград', Saratov: 'Саратов', Astrakhan: 'Астрахань', Ulyanovsk: 'Ульяновск', Yekaterinburg: 'Екатеринбург', Omsk: 'Омск', Novosibirsk: 'Новосибирск', Barnaul: 'Барнаул', Tomsk: 'Томск', Novokuznetsk: 'Новокузнецк', Krasnoyarsk: 'Красноярск', Irkutsk: 'Иркутск', Chita: 'Чита', Yakutsk: 'Якутск', Vladivostok: 'Владивосток', Khandyga: 'Хандыга', Magadan: 'Магадан', Sakhalin: 'Сахалин', Kamchatka: 'Камчатка', Anadyr: 'Анадырь', Kiev: 'Киев', Kyiv: 'Киев', Minsk: 'Минск', Simferopol: 'Симферополь', Tashkent: 'Ташкент', Samarkand: 'Самарканд', Bishkek: 'Бишкек', Dushanbe: 'Душанбе', Ashgabat: 'Ашхабад', Baku: 'Баку', Yerevan: 'Ереван', Tbilisi: 'Тбилиси', Chisinau: 'Кишинёв', Riga: 'Рига', Vilnius: 'Вильнюс', Tallinn: 'Таллин', Berlin: 'Берлин', London: 'Лондон', Paris: 'Париж', Rome: 'Рим', Madrid: 'Мадрид', Prague: 'Прага', Warsaw: 'Варшава', Istanbul: 'Стамбул', Jerusalem: 'Иерусалим', Dubai: 'Дубай', 'New York': 'Нью-Йорк', Chicago: 'Чикаго', 'Los Angeles': 'Лос-Анджелес', Toronto: 'Торонто', Tokyo: 'Токио', Seoul: 'Сеул', Bangkok: 'Бангкок' };
function city() { try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; return /\//.test(z) && !/^Etc|GMT|UTC/.test(z) ? z.split('/').pop().replace(/_/g, ' ') : ''; } catch (e) { return ''; } }
function fill(t, x) {
  var d = new Date(), h = d.getHours(), ok = true, u = navigator.userAgent, V = {
    time: (h % 12 || 12) + ':' + PS.pad(d.getMinutes()), hour: (h % 12 || 12) + (h < 12 ? ' in the morning' : h < 18 ? ' in the afternoon' : ' at night'), day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()],
    date: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + ' ' + d.getDate(), visits: S.visits || 1, mins: Math.max(1, Math.round(S.t / 60)), nick: S.nick || '', city: city(),
    os: /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iPhone' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Linux', screen: screen.width + ' x ' + screen.height, batt: batt || '', link: x || '', last: (S.pvt || '').replace(/[~*]/g, '').trim()
  };
  if (PS.ru) {
    V.time = h + ':' + PS.pad(d.getMinutes()); V.hour = (h % 12 || 12) + (h < 4 ? ' ночи' : h < 12 ? ' утра' : h < 18 ? ' дня' : ' вечера'); V.city = TOWN[V.city] || '';
    V.day = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'][d.getDay()]; V.date = d.getDate() + ' ' + ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'][d.getMonth()];
  }
  var cap = PS.ru && /^\{/.test(t); t = String(t).replace(/\{(\w+)\}/g, function (q, k) { if (V[k] === undefined || V[k] === '') { ok = false; return ''; } return V[k]; }); return !ok ? null : cap ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}
/* ---------- выбор: не повторяться, пока не кончатся ---------- */
function key(L) { var h = 5381, t = L.t + (L.when || '') + (L.fx || ''), i; for (i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return (h % 46656).toString(36); }
H.pick = function (ev, x) {
  var d = PS.depth(), n = S.hdn || 0, leap = n > 3 && Math.random() < .09 ? 4 : d, used = S.hd = S.hd || [], pool = [], sum = 0;
  (PS.headLines || []).forEach(function (L) {
    if ((L.d || 0) > leap || (ev ? L.when !== ev : L.when && !when(L.when))) return; if (used.indexOf(key(L)) >= 0 || fill(L.t, x) === null) return;
    var w = L.when && !ev ? (/again|mute|phone|v5|longstay/.test(L.when) ? 3 : 14) : 1; w *= (L.d || 0) === leap ? 2.6 : (L.d || 0) > d ? 1.6 : 1; pool.push([L, w]); sum += w;
  });
  if (!pool.length) { if (used.length > 60) { S.hd = used.slice(-40); } return null; }
  var r = Math.random() * sum, i = 0; while (i < pool.length - 1 && (r -= pool[i][1]) > 0) i++; var L = pool[i][0]; S.hd.push(key(L)); S.hdn = n + 1; PS.save(); return L;
};

PS.init.head = function (sc) {
  var box = $('#head'); if (!box) return; var Z = PS.z || 1, cur = null, last = 0, mx = innerWidth / 2, my = innerHeight / 2, moved = Date.now(), look = null, hc = 0, wideHold = 0;
  function im(n, x, y, hid) { var i = PS.el('img', 'position:absolute;left:' + x + 'px;top:' + y + 'px;max-width:none;border:0' + (hid ? ';visibility:hidden' : '')); i.src = DIR + n + '.gif'; i.alt = ''; box.appendChild(i); return i; }
  box.innerHTML = ''; box.style.width = '153px'; box.style.height = '200px'; box.style.cursor = 'pointer';
  var jaw = im('jaw', JAW[0], JAW[1]); im('top', 0, 0); var pl = im('pl', 56, 70), pr = im('pr', 95, 70), shut = im('shut', 50, 61, 1), dark = im('dark', 50, 61, 1);
  [].forEach.call(box.children, function (i) { i.className = 'noslow'; });
  function open(n) { jaw.style.top = JAW[1] + n + 'px'; }
  function vis(e, v) { e.style.visibility = v ? 'visible' : 'hidden'; }

  /* глаза: оба зрачка всегда вместе */
  var ex = 0, ey = 0;
  sc.on(document, 'mousemove', function (e) { mx = e.clientX; my = e.clientY; moved = Date.now(); });
  sc.iv(function () {
    var r = box.getBoundingClientRect(), tx = look ? look[0] : mx, ty = look ? look[1] : my, dx = tx - (r.left + r.width / 2), dy = ty - (r.top + r.height * .38), x = Math.max(-3, Math.min(3, Math.round(dx / 90))), y = Math.max(-3, Math.min(3, Math.round(dy / 90)));
    ex += x > ex ? 1 : x < ex ? -1 : 0; ey += y > ey ? 1 : y < ey ? -1 : 0; pl.style.left = 56 + ex + 'px'; pr.style.left = 95 + ex + 'px'; pl.style.top = pr.style.top = 70 + ey + 'px';
  }, 70);
  (function blink() { sc.to(function () { if (!cur || !/shut|dark/.test(cur.fx)) { vis(shut, 1); sc.to(function () { if (!cur || cur.fx !== 'shut') vis(shut, 0); if (Math.random() < .2) { sc.to(function () { vis(shut, 1); sc.to(function () { vis(shut, 0); }, 90); }, 130); } }, 110); } blink(); }, rand(3200, 9000)); })();
  if (PS.depth() >= 2) (function stare() { sc.to(function () { look = Math.random() < .5 ? [innerWidth * .5, innerHeight + 900] : [innerWidth + 900, innerHeight * .2]; sc.to(function () { look = null; stare(); }, rand(2500, 7000)); }, rand(25000, 70000)); })();

  /* облачко */
  function bubble(o) {
    var b = PS.el('div', 'position:absolute;z-index:8000;visibility:hidden;color:#000;cursor:default'), st = 'position:absolute;background:#000;', fnt = o.fx === 'small' ? 'font:9px Hlv11,Arial;line-height:11px' : o.fx === 'big' ? 'font:bold 24px Comic24,"Comic Sans MS";line-height:27px' : o.fx === 'danny' ? 'font:15px Comic15,"Comic Sans MS";line-height:19px;color:#00c' : o.fx === 'ryan' ? 'font:13px Cour13,"Courier New",monospace;line-height:16px;color:#3f3' : 'font:bold 15px Comic15,"Comic Sans MS";line-height:19px';
    var bg = o.fx === 'ryan' ? '#001800' : '#fff';
    b.innerHTML = '<div style="' + st + 'left:2px;right:2px;top:0;bottom:0"></div><div style="' + st + 'left:0;right:0;top:2px;bottom:2px"></div><div style="position:relative;margin:2px;padding:7px 10px 8px;max-width:' + (o.fx === 'big' ? 300 : 230) + 'px;min-width:34px;top:2px;margin-bottom:4px;background:' + bg + (o.fx === 'static' ? ' url(' + PS.root + 'img/g/bg_noise.gif)' : '') + ';' + fnt.replace(/"/g, "'") + '"><span class="ht"></span><div class="hb" style="padding-top:5px"></div></div><img class="noslow" style="position:absolute" alt="">';
    b.className = 'zz'; sc.node(b); var tail = $('img', b), t = $('.ht', b); if (o.fx === 'flip') { t.style.display = 'inline-block'; t.style.transform = 'scaleX(-1)'; } if (o.fx === 'static') { t.style.color = '#fff'; t.style.textShadow = '1px 1px 0 #000,-1px -1px 0 #000'; t.style.opacity = '.85'; }
    function place() {
      var r = box.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, X = (r.left + scrollX) / Z, Y = (r.top + scrollY) / Z, R = r.width / Z, T = r.height / Z, W = document.documentElement.clientWidth / Z, room = W - X - R - 5;
      if (o.fx === 'follow' && b.fx0 !== undefined) return;
      /* говорит вправо, в пустое поле (заказчик: слева облачко ложится на кассету). справа тесно: над головой */
      if (room >= 118) { b.kids = b.kids || b.children[2]; b.kids.style.maxWidth = Math.min(o.fx === 'big' ? 300 : 230, room - 24) + 'px'; h = b.offsetHeight; b.style.left = X + R + 2 + 'px'; b.style.top = Math.max(4, Y + T * .74 - h) + 'px'; tail.src = DIR + 'tail_r' + (o.fx === 'ryan' ? 'g' : '') + '.gif'; tail.style.transform = 'scaleX(-1)'; tail.style.left = '-12px'; tail.style.top = h - 25 + 'px'; }
      else { var L = Math.max(4, Math.min(W - w - 6, X + R / 2 - w / 2)); b.style.left = L + 'px'; b.style.top = Math.max(4, Y - h - 9) + 'px'; tail.src = DIR + 'tail_d' + (o.fx === 'ryan' ? 'g' : '') + '.gif'; tail.style.left = Math.max(8, Math.min(w - 24, X + R / 2 - L - 7)) + 'px'; tail.style.top = h - 2 + 'px'; }
    }
    b.t = t; b.place = place; b.box = $('.hb', b); b.onclick = function (e) { if (e.target.tagName !== 'BUTTON' && b.skip) b.skip(); }; return b;
  }
  function esc(c) { return PS.esc(c); }

  /* одно облачко. n(): дальше */
  function one(text, o, ask, n) {
    var me = cur, fx = o.fx || '', dead = function () { return sc.dead || cur !== me; }, end = function () { if (dead()) return; open(0); vis(dark, 0); vis(shut, 0); vis(box, 1); if (b) b.remove(); n(); }, b = null, len = text.length, dwell = Math.min(9000, 1900 + len * 62);
    if (fx === 'dark') vis(dark, 1); if (fx === 'shut') vis(shut, 1);
    /* челюсть сама по себе */
    function flap(ms, cb) { var t0 = Date.now(); (function f() { if (dead()) return; if (Date.now() - t0 > ms) { open(0); if (cb) cb(); return; } open(ri(0, 2) ? ri(3, 9) : 0); sc.to(f, ri(60, 110)); })(); }
    if (fx === 'nobub') { PS.status(text); flap(len * 52, function () { sc.to(function () { PS.status(PS.t('Done', 'Готово')); end(); }, 2600); }); return; }
    if (fx === 'late' && !o.came) { flap(Math.max(900, len * 48), function () { o.came = 1; cur = null; sc.to(function () { if (cur || sc.dead) return; cur = me; me.late = 1; one(text, { fx: 'nojaw' }, ask, n); }, 20000); }); return; }
    b = bubble(o); me.b = b; var chars = text.split(''), words = [], shown = 0;
    if (fx === 'empty') { b.t.innerHTML = '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'; b.place(); vis(b, 1); flap(1500, function () { sc.to(end, 2600); }); return; }
    /* чтобы облачко не росло на ходу, сразу кладём весь текст, но невидимый */
    b.t.innerHTML = text.split(/( )/).map(function (w) { return w === ' ' ? ' ' : '<span style="white-space:nowrap">' + w.split('').map(function (c) { return '<i style="font-style:normal;visibility:hidden">' + esc(c) + '</i>'; }).join('') + '</span>'; }).join('');
    var I = b.t.getElementsByTagName('i'); if (fx !== 'erase') b.t.normalize(); b.place(); vis(b, 1);
    if (fx === 'away') vis(box, 0);
    var step = fx === 'slow' ? 135 : fx === 'erase' ? 70 : 46, sound = 0, order = []; for (var i = 0; i < I.length; i++) order.push(i); if (fx === 'back') order.reverse();
    var vals = chars.filter(function (c) { return c !== ' '; });
    if (fx === 'wide') { for (i = 0; i < I.length; i++) vis(I[i], 1); open(WIDE); wideHold = 1; A.sfx('click', { vol: .16, rate: .4 }); after(); return; }
    (function talk() {
      if (dead()) return; if (shown >= order.length) { if (fx !== 'nojaw') open(0); after(); return; }
      var word = fx === 'slow' || fx === 'erase' || fx === 'back' ? 1 : 0, c, pause = 0;
      do { c = vals[order[shown]]; vis(I[order[shown]], 1); shown++; } while (!word && shown < order.length && I[order[shown]].parentNode === I[order[shown - 1]].parentNode && shown % 3);
      if (fx !== 'nojaw' && fx !== 'away') { var v = /[aeiouy0-9аеёиоуыэюя]/i.test(c); open(/[.,!?]/.test(c) ? 0 : v ? ri(5, 10) : ri(1, 5)); if (v && !(sound++ % 2)) A.sfx('click', { vol: .05, rate: rand(.42, .55) }); }
      if (/[.?!]/.test(c)) pause = 260; else if (/[,:;]/.test(c)) pause = 130; sc.to(talk, (word ? step : step * 2.6) + pause);
    })();
    function after() {
      if (dead()) return;
      if (fx === 'erase' && o.t2) { sc.to(function () { var k = I.length; (function del() { if (dead()) return; if (k > 0) { k--; vis(I[k], 0); sc.to(del, 38); return; } sc.to(function () { if (dead()) return; b.remove(); one(fill(o.t2) || '', { fx: '' }, ask, n); }, 700); })(); }, 1100); return; }
      if (fx === 'stutter') { var G = PS.ru ? 'абвгдежзиклмнопрстуфхцчшыэюя0123456789#%&@' : 'abcdefghijklmnopqrstuvwxyz0123456789#%&@'; var q = sc.iv(function () { if (dead() || !b.parentNode) { clearInterval(q); return; } for (var j = 0; j < 2; j++) { var e = I[ri(0, I.length - 1)]; if (!e) return; if (e.o) { e.textContent = e.o; e.o = 0; } else if (Math.random() < .7) { e.o = e.textContent; e.textContent = G[ri(0, G.length - 1)]; } } }, 95); }
      if (fx === 'follow') { var fxx = parseFloat(b.style.left), fy = parseFloat(b.style.top); b.fx0 = 1; $('img', b).style.display = 'none'; sc.raf(function () { if (!b.parentNode) return false; var gx = (mx + scrollX) / Z + 16, gy = (my + scrollY) / Z + 18; fxx += (gx - fxx) * .05; fy += (gy - fy) * .05; b.style.left = Math.round(fxx) + 'px'; b.style.top = Math.round(fy) + 'px'; }); dwell += 5000; }
      if (ask && ask.length) {
        b.box.innerHTML = ask.map(function (x) { return '<button type="button" style="font:13px Hlv13,Arial;margin-right:6px;min-width:48px">' + PS.esc(x) + '</button>'; }).join(''); b.place();
        PS.$$('button', b).forEach(function (q, i) { q.onclick = function () { A.sfx('click', { vol: .3 }); var r = i ? me.no : me.yes; b.remove(); b = null; me.ask = null; me.seq = r ? [].concat(r) : []; me.i = 0; me.fx = ''; me.next(); }; }); sc.to(function () { if (!dead() && b && b.parentNode) end(); }, 26000); return;
      }
      b.skip = end; if (fx === 'stay') return; sc.to(end, dwell);
    }
  }
  /* целая фраза, может быть из нескольких облачков */
  H.say = function (L, x) {
    if (!L) return false; if (cur) { if (cur.b) cur.b.remove(); } vis(box, 1); vis(dark, 0); vis(shut, 0); open(0);
    var me = cur = { fx: L.fx || '', yes: L.yes, no: L.no, ask: L.ask, seq: [L.t].concat(L.seq || []), i: 0, L: L }; last = Date.now();
    me.next = function () {
      if (sc.dead || cur !== me) return; if (me.i >= me.seq.length) { cur = null; last = Date.now(); return; }
      var t = fill(me.seq[me.i++], x), end = me.i >= me.seq.length; if (t === null) { me.next(); return; } one(t, { fx: me.fx, t2: end ? L.t2 : null }, end ? me.ask : null, function () { sc.to(me.next, me.i < me.seq.length ? ri(350, 900) : 0); });
    };
    me.next(); return true;
  };
  function free(gap) { return !cur && Date.now() - last > gap && !document.hidden && !(PS.S.flags.quiet) && !$('.win'); }
  function seen() { var r = box.getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight - 60; }

  /* сам по себе: первый раз скоро, потом когда захочет */
  (function loop(first) { sc.to(function () { if (free(9000) && seen()) H.say(H.pick()); loop(); }, first ? (S.hdn ? rand(7000, 16000) : 11000) : rand(24000, 66000)); })(1);
  sc.on(box, 'click', function (e) { e.stopPropagation(); if (Date.now() - last < 700 && cur && !cur.b) return; hc++; S.hc = (S.hc || 0) + 1; A.sfx('click', { vol: .2, rate: .7 }); H.say(H.pick(hc === 5 ? 'click5' : hc === 13 ? 'click13' : 'click') || H.pick()); });
  var hov = 0; sc.on(box, 'mouseenter', function () { hov = Date.now(); sc.to(function () { if (hov && Date.now() - hov > 850 && free(30000) && Math.random() < .45) H.say(H.pick('hover')); }, 900); }); sc.on(box, 'mouseleave', function () { hov = 0; });
  var idl = 0; sc.iv(function () { if (Date.now() - moved > 60000 && Date.now() - idl > 170000 && free(20000) && seen()) { idl = Date.now(); H.say(H.pick('idle')); } }, 5000);
  var lv = 0; sc.on(document, 'mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 2 && !lv && free(15000) && seen()) { lv = 1; H.say(H.pick('leave')); } });
  var pq = 0, p = $('#poll'); sc.on(p, 'mouseenter', function () { if (!pq && free(20000) && Math.random() < .5 && seen()) { pq = 1; H.say(H.pick('poll')); } });
  var hl = 0; PS.$$('.mb a, #menu a').forEach(function (a) { var on = 0; sc.on(a, 'mouseenter', function () { on = 1; sc.to(function () { if (on && Date.now() - hl > 75000 && free(25000) && Math.random() < .3 && seen()) { var i = $('img', a), t = (i ? i.alt : a.textContent).replace(/\(.*\)/, '').trim(); if (t) { hl = Date.now(); H.say(H.pick('hoverlink', t), t); } } }, 800); }); sc.on(a, 'mouseleave', function () { on = 0; }); });
};
})();
