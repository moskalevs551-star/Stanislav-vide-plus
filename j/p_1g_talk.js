/* p_1g_talk.js -- guestbook form, poll results, bear quiz, danny's mailbox, TownTalk setup. static86, 2003
   danny the quiz part is yours. the rest is not */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$;

/* ---------- guestbook: one more question on the form ---------- */
PS.init.g1_gb = function (sc) {
  var f = $('#gbf'), h = $('#gbh'), g = $('#gb'), x = $('#g1x'); if (!f || !h || !f.onsubmit) return; var sub = f.onsubmit;
  function keep() { var n = h.value.trim(); if (n) { S.g1room = n.slice(0, 12); PS.save(); } }
  if (S.g1room) h.value = S.g1room;
  sc.on(h, 'change', keep); f.onsubmit = function (e) { keep(); return sub.call(f, e); };
  if (!g || !x) return; var n0 = +x.textContent, was = $$('.gbe', g).length;
  var o = new MutationObserver(function () { x.textContent = n0 + $$('.gbe', g).slice(0).filter(function (d, i, a) { return i < a.length - was && $('b', d).textContent !== 'RoshTapes'; }).length; });
  o.observe(g, { childList: true }); sc.add(function () { o.disconnect(); });
};

/* ---------- poll ---------- */
PS.init.g1_poll = function (sc) {
  var m = $('#g1pm'), f = $('#g1pf');
  function voted() {
    var v = S.flags.poll; if (!v) return; if (f) f.style.display = 'none';
    m.innerHTML = '<br>' + (v === '4' ? T('You said four. Ryan shakes your hand.', 'Ваш голос: четверо. Рай жмёт вам руку.') : T('u said five. i TOLD u ryan!!', 'пятеро!! рай я же ГОВОРИЛ'));
  }
  if (f) $$('button', f).forEach(function (b) { b.onclick = function () { var cb = $('#g1cm'); if (cb) PS.agree('poll', ['count me', 'посчитайте меня'], cb.checked ? ['checked', 'галочка стоит'] : ['unchecked', 'галочка снята'], cb.checked); PS.flag('poll', b.dataset.v); A.sfx('click', { vol: .4 }); PS.init.poll(sc); voted(); }; });
  voted();
};

/* ---------- which bear are you ---------- */
PS.init.g1_quiz = function (sc) {
  var D = JSON.parse($('#qd').textContent), b = $('#quiz'), i, s;
  function start() { i = 0; s = [0, 0, 0, 0, 0]; q(); }
  function q() {
    if (i >= D.q.length) return done(); var x = D.q[i];
    b.innerHTML = '<div class="xs gr r">' + T('question ', 'вопрос ') + (i + 1) + T(' of ', ' из ') + D.q.length + '</div><b>' + x[0] + '</b><br><br>' + x[1].map(function (o, k) { return '<label><input type="radio" name="g1q" value="' + k + '"> ' + o + '</label><br>'; }).join('') + '<br><button type="button">' + T('next', 'дальше') + '</button>';
    $('button', b).onclick = function () { var c = $('input:checked', b); if (!c) { PS.win({ sc: sc, title: T('Quiz', 'Тест'), icon: 'info', body: T('u gotta pick one', 'надо чтото выбрать') }); return; } s[+c.value]++; i++; A.sfx('click', { vol: .4 }); q(); };
  }
  function done() {
    var r = D.r[s.indexOf(Math.max.apply(0, s))]; PS.flag('g1_quiz', r[0]);
    b.innerHTML = '<div class="c"><img src="' + PS.root + 'img/' + r[2] + '" width="' + r[3] + '" height="' + r[4] + '" alt="bear"><br><span class="big y">' + r[0] + '</span><br><br>' + r[1] + '<br><br><button type="button">' + T('do it again', 'ещё раз') + '</button></div>';
    A.sfx('blower', { vol: .45 }); $('button', b).onclick = start;
  }
  start();
};

/* ---------- mail ---------- */
var DR = 'ChMIAVUURRcPT1U0PFALCBwcRV5DHxYOCVBNT15fSEFRQl9cR0ZbWV9PNz9DQU0HAlINBAQKFFIRGBUVCxcSTRwASVIPGwJNOl46TyI9SVIjLD09LiE1KD1NS1AzCFVPNRdbTTo9IDcvOU1DRUNRQl9dSEJSTVtVU0JBPSJNS1AOBk8NEgZBGgcOEwFBGQcKRxYOChxPCRMMCE0ySylDBQ4DAVINBAkKR0BDQU0HDlBNT19WSEFRQl9cR0tbXV5PJj9DQU0bCBYAFFBNOl46TxwbBgYIDldZRV5DRQEARwEUDwUKBAZIT0NNV0VOX15AV0FBWFVfVVIgIE1DRRYOAxtPBB0MCE8OE1IPBAgHE1IOBk0ySylDHhsOExsCVVlNS1AVBQpPChMRT0NNV0ROX15AV0FBX1VeV1IxIE1DRRsSTRsHAlIDDAwERxYOAh1PCBxBGQcKFRdDMDJDRQAUT1U0PFALCBwcRV5DvO+/16LYT0NNVEJPXF9BV0FBXFlVU0JDQU2/2aLcTb/Utvyx3L/XtvBBvdi/16LSvd+/06LbvddPtvCx3b/VR6PmvO2/2VxBvdK/0lKx1r/ft8ax0L/RRS9NNk2/96L1vf2/+aL7vf+/xVKx/kK/+lKx/L//t9Kxzb/3t9Oxz7/6t9JDQU09AkhBPwpVR6LAvc+/+aLGvfK/+VBNT19dSUNRQ19cR0NXV1tfRV5DvdS/16LVvdK/2VKx3U+/3aLRvdVPt8Wx07/dtvGw70++5qLfvd6/16LbvOxNOl46TwcOCxRBAQYJAlJTT0NNt82w7b/Xt8Cx2L7tRV5DXl9BV0tPXVxPXkhRXE1DRaPgvdq/1aLfvdu/2qPuUk0ySylDHhsOExsCVVlNS1BJvd6/0qLWTb7tt8ex0b7kTlBNT11eSUJWQ19cR0dbXV1NS1Cx0L/RtvWw4b7hR6LcvdpPt82w7b/Xtvex07/bt8pBvdS/16LVvdK/2VA8QTRNFAYAGQYMX0RDQU2/3aLRvO++5aLRT0NNVUNPXVlBV0FBXFtVVkJDQU2/11Kx2r/ft8ax0L7gtv1Bvdu/1aLUvO++61Kw77/ft85Bvdq+5qPjvONNOi8c';
function open1(k) { try { var b = atob(DR), o = '', i; for (i = 0; i < b.length; i++) o += String.fromCharCode(b.charCodeAt(i) ^ k.charCodeAt(i % k.length)); o = decodeURIComponent(escape(o)); return o.slice(0, 5) === 'mail:' ? JSON.parse(o.slice(5))[PS.lang] : null; } catch (e) { return null; } }
PS.init.g1_mail = function (sc) {
  var lst = $$('.gm-f'), cur = 'in';
  function esc(x) { return PS.esc(x); }
  function folder(n) { cur = n; lst.forEach(function (d) { d.style.display = d.id === 'gf-' + n ? '' : 'none'; }); $$('.gm-nav a').forEach(function (a) { a.style.fontWeight = a.dataset.g === n ? 'bold' : ''; }); shut(); if (n === 'dr' && S.flags.g1_mail) drafts(S.flags.g1_mail); }
  function shut() { $$('.gm-l').forEach(function (d) { d.style.display = 'none'; }); $('#gm-hint').style.display = ''; }
  function letter(id) { shut(); var d = $('#' + id); if (!d) return; $('#gm-hint').style.display = 'none'; d.style.display = ''; var r = $('tr[data-l="' + id + '"]'); if (r) r.className = 'gm-row'; A.sfx('click', { vol: .3 }); if (d.scrollIntoView && innerWidth < 780) d.scrollIntoView(); }
  function drafts(k) {
    var L = open1(k); if (!L) return false; $('#gm-pw').style.display = 'none'; var o = $('#gm-dr'); o.style.display = '';
    o.innerHTML = '<table class="gm-t" width="100%" cellpadding="3" cellspacing="0">' + '<tr class="gm-th"><td width="96">' + T('To', 'Кому') + '</td><td>' + T('Subject', 'Тема') + '</td><td width="120">' + T('Saved', 'Сохранено') + '</td></tr>' + L.map(function (x, i) { return '<tr class="gm-row" data-d="' + i + '"><td>' + esc(x[0]) + '</td><td><a href="#">' + esc(x[1]) + '</a></td><td>' + esc(x[2]) + '</td></tr>'; }).join('') + '</table><div id="gm-dt" class="gm-body" style="display:none"></div>';
    $$('tr[data-d]', o).forEach(function (r) { r.onclick = function (e) { e.preventDefault(); var x = L[+r.dataset.d], d = $('#gm-dt'); d.style.display = ''; d.innerHTML = '<b>' + T('To', 'Кому') + ':</b> ' + esc(x[0]) + '<br><b>' + T('Subject', 'Тема') + ':</b> ' + esc(x[1]) + '<hr>' + (esc(x[3]) || '&nbsp;') + '<br><br><span class="xs" style="color:#777">' + T('This message was not sent.', 'Это письмо не отправлено.') + '</span>'; }; });
    return true;
  }
  $$('.gm-nav a[data-g]').forEach(function (a) { sc.on(a, 'click', function (e) { e.preventDefault(); e.stopPropagation(); if (a.dataset.g === 'out') { bye(); return; } folder(a.dataset.g); }); });
  $$('tr[data-l]').forEach(function (r) { sc.on(r, 'click', function (e) { e.preventDefault(); letter(r.dataset.l); }); });
  $('#gm-form').onsubmit = function (e) {
    e.preventDefault(); var i = $('#gm-key'), raw = i.value.trim().toLowerCase(), k = raw.replace(/[граоум]/g, function (c) { return { г: 'g', р: 'r', а: 'a', м: 'm', о: 'o', у: 'o' }[c]; }), m = $('#gm-err'); if (!k) return false;
    if (drafts(k)) { PS.flag('g1_mail', k); A.sfx('click', { vol: .3 }); return false; }
    m.textContent = /^(grand?ma|gramma|granny|nana|ruth|grandma ruth|бабушка|бабуля|бабушка рут|рут|баба)$/.test(raw) ? T('Wrong password. That is what everybody calls her.', 'Неверный пароль. Так её зовут все.') : T('Wrong password.', 'Неверный пароль.'); A.sfx('err', { vol: .25 }); i.value = ''; return false;
  };
  function bye() { PS.win({ sc: sc, title: T('Sign out', 'Выход'), icon: 'info', body: T('You are signing out. 13 messages were kept.', 'Вы выходите из почты. Сохранено писем: 13.'), on: function () { PS.go(PS.lr + 'home.html'); } }); }
  folder(/^#(in|se|dr|tr)$/.test(location.hash) ? location.hash.slice(1) : 'in');
};
PS.init.g1_fwd = function (sc) {
  var k = $('#g1keep'), o = $('#g1kept'), n = $('#g1n'); if (!k) return;
  function kept() { k.disabled = true; o.innerHTML = '<b>roshtapes:</b> ' + T('ill hold it', 'я подержу'); n.textContent = '213'; }
  if (S.flags.g1_keep) kept();
  k.onclick = function () { k.disabled = true; sc.to(function () { PS.flag('g1_keep', 1); A.sfx('msg', { vol: .3 }); kept(); }, 1900); };
  $$('.g1send').forEach(function (b) { b.onclick = function () { PS.win({ sc: sc, title: 'HomePage Town Mail', icon: 'err', body: T('Your address book has 0 people in it.', 'В вашей адресной книге 0 человек.') }); }; });
};

/* ---------- TownTalk setup ---------- */
PS.init.g1_tt = function (sc) {
  $$('.tt-dl').forEach(function (b) {
    b.onclick = function () {
      if (S.flags.g1_tt) { if (PS.im && PS.im.open) PS.im.open(); return; }
      var F = ['towntalk.exe', 'smileys.dat', 'knock.wav', 'door_open.wav', 'door_shut.wav', 'readme.txt'], i = 0, w = PS.win({ sc: sc, title: 'TownTalk Setup', w: 300, btn: null, body: '<div id="g1st" class="m">...</div><div style="border:2px inset #ddd;background:#fff;height:14px;margin-top:8px"><div id="g1pb" style="background:#000080;height:14px;width:0"></div></div>' });
      A.sfx('hdd', { vol: .25, dur: 3 });
      (function n() { if (!w.parentNode) return; if (i < F.length) { $('#g1st', w).textContent = T('Copying ', 'Копируется ') + F[i]; $('#g1pb', w).style.width = Math.round(++i / F.length * 100) + '%'; sc.to(n, 520); return; } w.close(); PS.win({ sc: sc, title: 'TownTalk Setup', icon: 'info', body: T('Setup is complete. Setup found 1 user on this computer.', 'Установка завершена. Найдено пользователей на этом компьютере: 1.'), on: function () { PS.flag('g1_tt', 1); var d = $('#ttok'); if (d) d.style.display = ''; if (PS.im && PS.im.open) PS.im.open(); } }); })();
    };
  });
  if (S.flags.g1_tt && $('#ttok')) $('#ttok').style.display = '';
};
})();
