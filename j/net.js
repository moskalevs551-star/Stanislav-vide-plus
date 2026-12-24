/* net.js -- 56k. on a good day. if mom picks up the phone it is not my fault
   ------------------------------------------------------------------------------------
   Сеть 2003 года: дозвон при входе (PS.dial), картинки по очереди сверху вниз (PS.slow), строка загрузки и значок сети внизу.
   Первый заход: окно дозвона 9 секунд с настоящим модемом и кнопкой «быстрее!!». Потом короткий, раз за сеанс. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, $ = PS.$, T = PS.t, ri = PS.ri, rand = PS.rand, ROOT = PS.root, I = function (n) { return ROOT + 'img/d/' + n + '.gif'; };
var on = 0; try { on = +sessionStorage.getItem('net') || 0; } catch (e) {}
function mark() { on = Date.now(); try { sessionStorage.setItem('net', on); } catch (e) {} tray(); }
function dur(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return PS.pad(Math.floor(s / 3600), 3) + ':' + PS.pad(Math.floor(s / 60) % 60) + ':' + PS.pad(s % 60); }
function num(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }

/* ---------- дозвон ---------- */
PS.dial = function (go) {
  var sc = PS.sc, d = PS.depth(), first = !S.dialed, done = 0, snd = null, w; S.dialed = (S.dialed || 0) + 1; PS.save();
  if (on && Date.now() - on < 36e5) { A.sfx('modem', { vol: .2, dur: 1.4 }); go(); return; }
  function fin() { if (done) return; done = 1; if (snd) snd.stop(); mark(); if (w && w.parentNode) w.remove(); go(); }
  /* глубже: трубку уже кто-то держит */
  if (d >= 3 && !S.flags.dialold) {
    PS.flag('dialold', 1); var t0 = Date.UTC(1993, 10, 14, 4, 47), tm;
    w = PS.win({ sc: sc, title: T('Connected to HarlowNet', 'Подключено к HarlowNet'), w: 330, snd: 'ding', nox: 1, btn: ['OK'], on: function () { clearInterval(tm); mark(); go(); }, body: '<img src="' + I('ico_dial') + '" width="72" height="32" align="left" style="margin:2px 14px 8px 0" alt="">' + T('You are already connected.', 'Соединение уже установлено.') + '<br><br>' + T('Duration: ', 'Длительность: ') + '<span id="dlt"></span>' });
    var f = function () { var e = $('#dlt', w); if (e) e.textContent = dur(Date.now() - t0); }; f(); tm = setInterval(f, 1000); return;
  }
  var L = first ? [[0, T('Dialing 555-0100...', 'Набор номера 555-0100...')], [3600, T('Dialing 555-0100...  (mom is asleep. ok)', 'Набор номера 555-0100...  (мама спит. можно)')], [5600, T('Verifying user name and password...', 'Проверка имени и пароля...')], [7900, T('Logging on to network...', 'Вход в сеть...')], [9000, T('Connected at 49,333 bps', 'Подключено, 49 333 бит/с')]]
                : [[0, T('Redialing...', 'Повторный набор...')], [1500, T('Verifying user name and password...', 'Проверка имени и пароля...')], [2700, d >= 2 ? T('Connected at 49,333 bps.  Users on this line: 2', 'Подключено, 49 333 бит/с.  На линии: 2') : T('Connected at 49,333 bps', 'Подключено, 49 333 бит/с')]];
  w = PS.win({ sc: sc, title: T('Connecting to HarlowNet...', 'Подключение к HarlowNet...'), w: 340, snd: 0, nox: 1, btn: [T('hurry up!!', 'быстрее!!')], on: fin,
    body: '<img src="' + I('ico_dial') + '" width="72" height="32" align="left" style="margin:2px 14px 8px 0" alt=""><b>' + T('Status:', 'Состояние:') + '</b><br><span id="dls"></span><br><br>' + T('User name: ', 'Имя: ') + (d >= 2 ? 'danny' : 'static86') });
  L.forEach(function (x) { sc.to(function () { var e = $('#dls', w); if (e) e.textContent = x[1]; PS.status(x[1]); }, x[0]); });
  snd = A.sfx('modem', { vol: .26, dur: L[L.length - 1][0] / 1000 + .3 }); sc.to(fin, L[L.length - 1][0] + 750);
};

/* ---------- значок сети и строка загрузки ---------- */
var recv = 48211, sent = 3904;
function tray() {
  var b = $('#bar'); if (!b) return; var st = $('#st'), n = $('#net');
  if (!n) {
    var p = PS.el('span'); p.id = 'npg'; p.className = 'f'; b.insertBefore(p, st); n = PS.el('span'); n.id = 'net'; n.className = 'f'; n.innerHTML = '<img src="' + I('ico_net') + '" width="16" height="16" alt="net">'; b.appendChild(n);
    n.onclick = info; setInterval(function () { if (document.hidden) return; recv += ri(0, 900); sent += PS.depth() >= 2 ? ri(2000, 9000) : ri(0, 60); }, 1000);
  }
  n.title = T('Connected to HarlowNet. 49,333 bps', 'Подключено к HarlowNet. 49 333 бит/с');
}
function info() {
  var t0 = on || Date.now(), tm, w = PS.win({ title: T('Connected to HarlowNet', 'Подключено к HarlowNet'), w: 300, snd: 0, btn: ['OK', T('Disconnect', 'Отключить')], on: function (i) { clearInterval(tm); if (i === 1) cut(); },
    body: '<img src="' + I('ico_dial') + '" width="72" height="32" align="left" style="margin:2px 14px 20px 0" alt=""><span id="nif"></span>' });
  function f() { var e = $('#nif', w); if (!e) { clearInterval(tm); return; } e.innerHTML = T('Speed: 49,333 bps<br>Duration: ', 'Скорость: 49 333 бит/с<br>Длительность: ') + dur(Date.now() - t0) + T('<br>Bytes received: ', '<br>Получено байт: ') + num(recv) + T('<br>Bytes sent: ', '<br>Отправлено байт: ') + num(sent); } f(); tm = setInterval(f, 1000);
}
/* «отключить» работает. почти */
function cut() {
  var sc = PS.sc, im = PS.$$('#page img'); A.sfx('pickup', { vol: .22, dur: 1.4 }); A.duck(0, 5200); PS.status(T('Not connected', 'Нет соединения')); $('#net').style.visibility = 'hidden'; im.forEach(function (i) { i.style.visibility = 'hidden'; });
  sc.to(function () { A.sfx('modem', { vol: .2, dur: 2.4 }); PS.status(T('Redialing...', 'Повторный набор...')); }, 2600);
  sc.add(function () { var n = $('#net'); if (n) n.style.visibility = ''; });
  sc.to(function () { $('#net').style.visibility = ''; im.forEach(function (i) { i.style.visibility = ''; }); PS.status(PS.depth() >= 1 ? T('Connected. (somebody else is using this line)', 'Подключено. (линию использует кто-то ещё)') : T('Connected. ryan says dont touch that', 'Подключено. рай говорит не трогай')); sc.to(function () { PS.status(T('Done', 'Готово')); }, 4200); }, 5400);
}

/* ---------- картинки по очереди ---------- */
PS.slow = function (sc) {
  tray(); var n = S.n, big = [], all = PS.$$('#page img').length, cap = n < 3 ? 3000 : n < 8 ? 1900 : n < 30 ? 1000 : 620, step = n < 3 ? [240, 620] : n < 8 ? [120, 340] : [50, 170], t = 0, pg = $('#npg');
  PS.$$('#page img').forEach(function (i) { if (i.id === 'banner' || i.className === 'noslow' || i.width < 50 || i.height < 40) return; var r = i.getBoundingClientRect(); if (r.top > innerHeight * 1.3 || r.bottom < 0) return; big.push([i, r.top + r.left * .1]); });
  big.sort(function (a, b) { return a[1] - b[1]; }); if (big.length > 26) big.length = 26;
  big.forEach(function (q) {
    var i = q[0], css = i.style.cssText, ms = rand(step[0], step[1]) * (i.width * i.height > 6e4 ? 1.7 : 1), at = Math.min(t, cap); t += ms * .5;
    i.style.objectPosition = '-9999px 0'; i.style.outline = '1px solid #808080'; i.style.outlineOffset = '-1px'; i.style.backgroundImage = 'url(' + I('ico_pic') + ')'; i.style.backgroundRepeat = 'no-repeat'; i.style.backgroundPosition = '3px 3px';
    sc.to(function () { i.style.cssText = css; PS.load56(i, ms, Math.max(6, Math.round(i.height / 22))); if (big.length > 2) PS.status(T('(' + Math.max(1, big.length - big.indexOf(q)) + ' items remaining) Downloading picture ', '(осталось: ' + Math.max(1, big.length - big.indexOf(q)) + ') Загрузка рисунка ') + 'http://roshtapes.com/img/' + (i.src.split('/').pop().split('?')[0]) + '...'); }, at);
  });
  var tot = Math.min(t, cap) + 260, k = 0; if (!pg) return; pg.innerHTML = ''; pg.style.visibility = 'visible';
  var iv = sc.iv(function () { k++; if (k <= 12) pg.insertAdjacentHTML('beforeend', '<i></i>'); else clearInterval(iv); }, tot / 12);
  sc.to(function () { clearInterval(iv); pg.style.visibility = 'hidden'; pg.innerHTML = ''; if (/^\(|^Opening|^Откр/.test($('#st').textContent)) PS.status(T('Done', 'Готово')); }, tot + 120);
  if (A.ctx && (n < 12 || Math.random() < .5)) A.sfx('hdd', { vol: .055, dur: Math.min(2.2, tot / 1000), at: rand(0, 14) });
};
document.addEventListener('DOMContentLoaded', function () { setTimeout(tray, 0); });
})();
