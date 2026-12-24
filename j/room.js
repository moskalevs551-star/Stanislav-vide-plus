/* room.js -- the last page. there is no more after this one */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, $ = PS.$, $$ = PS.$$, T = PS.t, L = PS.ru ? 1 : 0, I = function (n) { return PS.root + 'img/p/room_' + n + '.jpg'; };
var CSS = 'body.rm8>*:not(#rm){visibility:hidden!important}@font-face{font-family:Hand8;src:url(' + PS.root + 'f/Hand8.woff2) format("woff2");font-display:block}' +
'#rm{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9000;background:#000;overflow:hidden;color:#cdd6c8;font:15px Comic15,cursive;-webkit-user-select:none;user-select:none}#rm img.ph{position:absolute;display:none;max-width:none}#rm.dark{cursor:none}' +
'#rm .sc{position:absolute;display:none;overflow:hidden;color:#14170f;padding:0;box-sizing:border-box}#rm .sc div,#rm .cp div{margin:0 0 .28em;white-space:pre-wrap;word-wrap:break-word}#rm .b{font-family:Tms16,"Times New Roman",serif;font-size:1.08em}#rm .g{font-family:Cour16,Courier New,monospace;font-weight:bold}' +
'#rm .cp{position:absolute;left:0;right:0;bottom:6%;text-align:center;padding:0 5%;min-height:3em;color:#e4e8dc}#rm .cp div{display:inline-block;background:#000;padding:2px 8px;margin:0}#rm .mid{position:absolute;left:6%;right:6%;top:42%;text-align:center;color:#d8d8d0;font-family:Tms16,"Times New Roman",serif;white-space:pre-wrap}' +
'#rm .cc{position:absolute;left:0;right:0;text-align:center;font:bold 1em Cour16,Courier New,monospace;color:#fff}#rm .cc span{background:#000;padding:3px 9px;line-height:1.7}#rm input{font:bold 16px Cour16,Courier New,monospace;width:7em;background:transparent;border:0;border-bottom:2px solid #14170f;color:#14170f;outline:0;padding:0;-webkit-user-select:text;user-select:text}#rm button.ok{font:13px Hlv13,Arial;margin-left:8px;min-width:44px;min-height:26px}' +
'#rm .pw{position:absolute;display:none;background:transparent;border:0;padding:0;outline:0}#rm a.out,.e8 a{color:#8a8a80}#rm a.out{position:absolute;left:0;right:0;bottom:14px;text-align:center;font:13px Hlv13,Arial}#rm .nw{position:absolute;left:50%;top:50%;width:min(400px,88%);transform:translate(-50%,-52%) rotate(-.7deg);background:#ddd4bd;color:#1c1a16;padding:14px 18px 18px;font:16px Tms16,"Times New Roman",serif;line-height:20px;max-height:86%;overflow:hidden}' +
'#rm .nw .h{font:bold 24px Tms24,serif;text-align:center;border-bottom:3px double #1c1a16;line-height:30px}#rm .nw .d{text-align:center;border-bottom:1px solid #1c1a16;font-size:13px;margin-bottom:9px}#rm .nw p{margin:0 0 9px}#rm .wl{position:absolute;left:0;top:0;right:0;bottom:0;background:#000}#rm .wl i{position:absolute;font:20px/20px Hand8,cursive;color:#2b2a33;white-space:nowrap}#rm .wl u{position:absolute;height:2px;background:#2b2a33;opacity:.75}' +
'#rm .pf{position:absolute;left:0;top:0;right:0;bottom:0;background:#fff;color:#000;font:16px Tms16,"Times New Roman",serif;line-height:21px;overflow:auto;padding:22px 5%}#rm .pf h1{font:bold 32px Tms32,serif;line-height:36px;margin:0 0 8px;text-align:center}#rm .pf td{font:13px Hlv13,Arial;text-align:center}';
function css() { if (!$('#rm-css')) { var s = document.createElement('style'); s.id = 'rm-css'; s.textContent = CSS; document.head.appendChild(s); } }
function times(n) { var a = n % 10, b = n % 100; return a > 1 && a < 5 && (b < 12 || b > 14) ? 'раза' : 'раз'; }
/* дни, когда гость тут был: всё, что его собственный браузер запомнил с датой */
function days() {
  var o = {}, now = Date.now(), lo = Math.min(S.first || now, now); (function w(x, d) { if (d > 5 || x == null) return; if (typeof x === 'number') { if (x >= lo && x <= now + 1e3 && x > 1e12) o[new Date(x).toDateString()] = x; return; } if (typeof x === 'object') for (var k in x) w(x[k], d + 1); })(S, 0);
  o[new Date(now).toDateString()] = now; return Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return a - b; }).slice(-9);
}

PS.init.room = function (sc) {
  css(); document.activeElement && document.activeElement.blur && document.activeElement.blur(); A.music(null, { fade: 1 }); A.quiet(2);
  var R = sc.node(PS.el('div')), mute = function () { return S.mute || !A.ctx; }; R.id = 'rm'; document.body.classList.add('rm8'); sc.add(function () { document.body.classList.remove('rm8'); });
  R.innerHTML = '<img class="ph noslow" id="rmp" alt=""><div class="sc"></div><button type="button" class="pw" aria-label="power"></button><div class="cp"></div>';
  var P = $('#rmp'), C = $('.sc', R), W = $('.pw', R), Cp = $('.cp', R), mon = false, cur = '', fit = '', boost = 0, asking = false, pressed = null, cap = null;
  ['mon', 'mon0', 'bunk', 'air', 'knob', 'bed', 'set', 'stage', 'chair', 'wall'].forEach(function (n) { new Image().src = I(n); });
  /* ---- место: экран настоящего монитора на снимке, буквы ложатся прямо на него ---- */
  function lay() {
    var vw = R.clientWidth, vh = R.clientHeight, vv = window.visualViewport, h = vv && vv.height < vh * .8 ? vv.height : vh, fs;
    if (mon) {
      var sw = Math.min(vw * .94, h * (vw < 600 ? .5 : .54) * 1.32, 860), pw = sw / .3355, ph = pw * .75, cx = vw / 2, cy = h * (vw < 600 ? .44 : .47), x = cx - pw * .45195, y = cy - ph * .4833, pd = Math.round(sw * .035);
      P.style.cssText = 'display:block;width:' + pw + 'px;height:' + ph + 'px;left:' + x + 'px;top:' + y + 'px'; fs = Math.max(15, Math.min(25, sw / 31));
      C.style.cssText = 'display:block;left:' + (x + pw * .2842 + pd) + 'px;top:' + (y + ph * .314 + pd * .7) + 'px;width:' + (sw - 2 * pd) + 'px;height:' + (ph * .3386 - pd * 1.4) + 'px;font-size:' + fs + 'px;line-height:1.3'; if (off) C.style.visibility = 'hidden';
      W.style.cssText = 'display:block;left:' + (x + pw * .49) + 'px;top:' + (y + ph * .705) + 'px;width:' + pw * .09 + 'px;height:' + ph * .066 + 'px';
    } else {
      C.style.display = W.style.display = 'none'; if (!cur) { P.style.display = 'none'; return; } var nw = P.naturalWidth || 960, nh = P.naturalHeight || 720, k = fit === 'cover' ? Math.max(vw / nw, vh / nh) : Math.min(vw / nw, vh * .86 / nh);
      P.style.cssText = 'display:block;width:' + nw * k + 'px;height:' + nh * k + 'px;left:' + (vw - nw * k) / 2 + 'px;top:' + (fit === 'cover' ? (vh - nh * k) / 2 : (vh * .93 - nh * k) / 2) + 'px;' + (P.dataset.x || ''); Cp.style.fontSize = Math.max(15, Math.min(24, vw / 50)) + 'px';
    }
  }
  var off = 0, k8 = 1; P.onload = lay; sc.on(window, 'resize', lay); if (window.visualViewport) sc.on(visualViewport, 'resize', lay);
  function shot(n, f, x) { mon = false; cur = n; fit = f || ''; P.dataset.x = x || ''; wipe(); C.style.display = W.style.display = 'none'; P.style.display = 'none'; if (n) { P.src = I(n); if (P.complete && P.naturalWidth) lay(); } }
  function screen() { mon = true; off = 0; cur = 'mon'; P.dataset.x = ''; wipe(); P.style.display = 'none'; P.src = I('mon'); lay(); }
  function wipe() { Cp.innerHTML = ''; $$('.mid,.cc,.nw,.wl,.pf,.out', R).forEach(function (e) { e.remove(); }); }
  function put(c) { var d = PS.el('div'); d.className = c || ''; if (mon) { C.appendChild(d); trim(); } else { Cp.innerHTML = ''; Cp.appendChild(d); } return d; }
  function trim() { while (C.scrollHeight > C.clientHeight + 3 && C.children.length > 1) C.firstChild.remove(); }
  function add(cls, css2, html) { var e = PS.el('div', css2, html); e.className = cls; R.appendChild(e); return e; }
  function snd(n, o, txt) { A.sfx(n, o); if (txt && mute()) { if (cap) cap.remove(); var c = cap = add('cc', 'top:47%;color:#777', ''); c.innerHTML = '<span style="color:#8a8a84">[ ' + txt + ' ]</span>'; sc.to(function () { c.remove(); }, 3200); } }
  /* ---- печать. d: Дэнни, одним пальцем, с исправлениями [~так~]. b: он, ровно, без единого стука ---- */
  var tok = 0, ck = null; function hush() { tok++; if (ck) ck.stop(); ck = null; }
  function type(who, t, done) {
    var my = ++tok, d = put(who), s = '', q = [], i = 0, m, re = /\[~(.*?)~\]|\{(\d+)\}|([\s\S])/g, key = null;
    while ((m = re.exec(t))) { if (m[1] != null) { m[1].split('').forEach(function (c) { q.push(c); }); q.push(700); for (i = 0; i < m[1].length; i++) q.push(-1); q.push(350); } else if (m[2]) q.push(+m[2]); else q.push(m[3]); } i = 0; boost = 0;
    (function n() {
      if (sc.dead || my !== tok) return; if (i >= q.length) { if (key) key.stop(); if (done) done(); return; } var c = q[i++];
      if (c === -1) s = s.slice(0, -1); else if (typeof c === 'number') { if (key) { key.stop(); key = null; } d.textContent = s; sc.to(n, boost ? 60 : c); return; } else s += c;
      if (who === 'd' && !key && !boost) ck = key = A.sfx('key', { vol: .13, dur: 9 }); d.textContent = s; if (mon) trim();
      sc.to(n, boost ? 9 : who === 'b' ? 46 : c === -1 ? 55 : PS.rand(48, 150) + (c === ' ' ? 40 : 0));
    })();
  }
  function run(list, done) {
    var i = 0; (function n() { if (sc.dead) return; if (i >= list.length) { if (done) done(); return; } var t = list[i++]; if (t == null) return n(); if (typeof t === 'number') { sc.to(n, t); return; } if (typeof t === 'function') { t(); n(); return; } type(t[0], t[1], function () { sc.to(n, (t[0] === 'b' ? 1100 : 620) + t[1].length * (boost ? 12 : t[0] === 'b' ? 30 : 24)); }); })();
  }
  sc.on(R, 'pointerdown', function (e) { if (!/INPUT|BUTTON|A/.test(e.target.tagName)) boost = 1; });
  var D = function (en, ru) { return ['d', T(en, ru)]; }, B = function (en, ru) { return ['b', T(en, ru)]; };
  /* кнопка на мониторе настоящая и нажимается всегда */
  sc.on(W, 'click', function () { if (!mon || off) return; A.sfx('click', { vol: .5 }); if (pressed) { var f = pressed; pressed = null; f(); return; } off = 1; A.sfx('crtoff', { vol: .4 }); P.src = I('mon0'); C.style.visibility = 'hidden'; sc.to(function () { if (!mon) return; off = 0; A.sfx('crton', { vol: .35 }); P.src = I('mon'); C.style.visibility = ''; }, 2600); });
  function out(t, ms, n) { sc.to(function () { var a = document.createElement('a'); a.className = 'out'; a.href = PS.lr + 'end.html'; a.textContent = t; R.appendChild(a); }, ms); }
  function mark(n) {
    var F = S.flags; if (n === 4) { var keep = { n: S.nick, c: S.cnt, e: F.ends, y: S.yes, r: S.room, f: S.first }; ['said', 'gb'].forEach(function (k) { S[k] = []; }); S.pages = {}; S.seen = {}; S.n = 0; S.t = 0; S.flags = F = { ends: keep.e || {}, end1: F.end1, end2: F.end2, end3: F.end3, end5: F.end5, loop: 1 }; }
    F.ends = F.ends || {}; F.ends[n] = 1; F['end' + n] = Date.now(); F.lastend = n; F.two = n === 2 ? 1 : 0; F.three = n === 3 ? 1 : 0; F.calm = n === 1 ? 1 : 0; if (n === 1) { S.flesh = 0; F.minDepth = 0; F.calmDate = PS.today(); F.signedoff = F.signedoff || ((S.nick || '').trim().charAt(0).toUpperCase() || 'x'); } if (n !== 4) F.loop = 0; if (n === 2) F.minDepth = 4;
    PS.save(); try { PS.db.inc('ends/' + n).catch(function () {}); } catch (e) {}
  }

  /* ================= вход ================= */
  var LG = (PS.yesLog ? PS.yesLog() : []), yes = LG.filter(function (y) { return !y.no; }), nos = LG.length - yes.length, again = S.flags.lastend;
  function plain(h) { var e = PS.el('i', '', h); return e.textContent; }
  var intro = [B('Good evening.  Thank you for taking your shoes off.  The floor is new.', 'Добрый вечер.  Спасибо, что разулись.  Пол новый.'), 500, B('Please sit.  There is always one more chair.', 'Садитесь, пожалуйста.  Лишний стул всегда найдётся.'), 900];
  if (yes.length) {
    intro.push(B('He is looking for his crown.  While we wait, I will read back what you told us.', 'Он ищет корону.  А пока я прочту то, что вы нам сказали.'), 700); var no1 = 0;
    (function () { var a = LG.slice(-5); if (!a.some(function (y) { return !y.no; })) a = a.slice(1).concat(yes.slice(-1)); return a; })().forEach(function (y) { intro.push(['b', plain(y.s)], 350); if (y.m) intro.push(B('I took that as a yes.', 'Я принял это за согласие.'), 500); if (y.no) { intro.push(no1 ? B('Here as well.  I can wait.', 'И здесь тоже.  Я подожду.') : B('Here you did not agree.  That is quite all right.  I asked somebody else.', 'Здесь вы не согласились.  Ничего страшного.  Я спросил у другого.'), 900); no1 = 1; } });
    if (LG.length > 5) intro.push(B('There are more.  I stop at five.', 'Есть ещё.  Я останавливаюсь на пяти.'), 500);
    intro.push(900, B('Thank you.  I only ever go by what I am told.', 'Спасибо.  Я полагаюсь только на то, что мне говорят.'), 900);
  } else {
    /* ни одного «да»: такого у него ещё не было */
    intro.push(B('Before he comes, I will read back what you told us.', 'Пока его нет, я прочту то, что вы нам сказали.'), 1800, ['b', '1.'], 3600, B('There is nothing written here.', 'Здесь ничего не записано.'), 1800, nos ? B('You were asked.  You did not agree to any of it.', 'Вас спрашивали.  Вы ни на что не согласились.') : null, 2400, B('You were always waiting for somebody.  So was he.', 'Вы всё время кого-то ждали.  Он тоже.'), 1500, B('I will be one minute.', 'Я на одну минуту.'), 700,
      function () { snd('steps', { vol: .3, low: 900, dur: 7, pan: .5 }, T('steps', 'шаги')); }, 6500, function () { snd('door_thud_far', { vol: .45 }, T('door', 'дверь')); C.innerHTML = ''; }, 3800,
      D('hey', 'эй'), D('hes gone. he never goes lol', 'он ушел. он никогда не уходит лол'), 600, D('urs is empty. how is urs empty', 'у тебя там пусто. как это пусто'), 900, D('ok so we got like a minute', 'так у нас типо минута'), 500, D('mine has one line on it. {600}it wasnt even me that said it', 'у меня там одна строчка. {600}и сказал ее даже не я'), 1200, D('btw if he asks u something and u dont say anything he puts yes', 'кстати если он спросил а ты молчишь он пишет да'), 1000, D('i never got to tell anybody that', 'я этого никому не успевал сказать'), 1600, D('[~do u know if ryan~]', '[~ты не знаешь рай~]'), 1500, D('shh. stairs', 'тихо. лестница'), 300,
      function () { snd('stairs', { vol: .35, low: 1200, dur: 6 }, T('stairs', 'лестница')); }, 6500, function () { C.innerHTML = ''; }, B('Thank you for waiting.', 'Спасибо, что подождали.'), 900);
  }
  intro.push(B('Here he is.  I will stand by the door.', 'А вот и он.  Я постою у двери.'), 1600, function () { C.innerHTML = ''; snd('chair_creak_vintage', { vol: .3, dur: 4 }, T('a chair', 'стул')); }, 3000);
  var talk = again ? [D('hi again', 'привет еще раз'), 500, D('u can count again. i dont mind', 'можеш посчитать еще раз. я не против'), 1500] : [
    D('hi', 'привет'), 700, yes.length ? D('sorry about him. he reads everybody theirs', 'извини за него. он всем читает') : null, yes.length ? D('mine was one line. {500}it wasnt even me that said it', 'у меня была одна строчка. {500}и сказал ее даже не я') : null, 900,
    D('nobody really gets in here. {900}ryan did', 'сюда никто особо не заходит. {900}рай зашел'), 700, S.visits > 2 ? D('u came to the site ' + S.visits + ' times. that i can count lol', 'ты на сайте уже ' + S.visits + ' ' + times(S.visits) + '. это я считать умею лол') : null, 900,
    D('can i ask u something', 'можно спросить'), 1100, D('ryan does the counting. hes so slow lol', 'считает у нас рай. он такой медленный лол'), 500, D('i tried it. [~every time i get~]it comes out wrong', 'я тоже пробовал. [~у меня все время~]у меня не сходится'), 1100, D('u do it. just one time', 'посчитай ты. только один раз'), 500, D('whatever u say thats how many', 'сколько скажеш столько и будет'), 2400];
  function start() { run([function () { shot(''); snd('door_thud_far', { vol: .4 }, T('door', 'дверь')); }, 3600, function () { shot('air'); A.ambient('pcfan', .05, 4); A.sfx('flick', { vol: .2, dur: .5 }); }, 5200, function () { shot(''); }, 900, function () { shot('bunk'); }, 5600, function () { shot(''); }, 1100, function () { screen(); A.sfx('crton', { vol: .22 }); }, 2400].concat(intro, talk), ask); }

  /* ================= вопрос ================= */
  var zero = 0;
  function ask() {
    type('d', T('how many of us are there?', 'сколько нас?'), function () {
      var d = put('g'); d.innerHTML = '&gt; <input maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="' + (matchMedia('(pointer:coarse)').matches ? 'numeric' : 'text') + '" aria-label="?"><button type="button" class="ok">OK</button>'; trim(); var i = $('input', d), live = true; asking = true; try { i.focus({ preventScroll: true }); } catch (e) {}
      function go() { var v = i.value.trim().toLowerCase(); if (!v || !live) return; live = false; asking = false; i.blur(); d.textContent = '> ' + v; answer(v); }
      sc.on(i, 'keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } }); sc.on($('.ok', d), 'click', go);
      if (zero === 1) { zero = 2; sc.to(function () { if (!live || i.value) return; i.value = T('m', 'я'); A.sfx('key', { vol: .2, dur: .15 }); sc.to(function () { if (live && i.value === 'm') i.value = 'me'; }, 500); sc.to(function () { if (live && /^(me|я)$/.test(i.value)) i.value = ''; }, 2600); }, 5000); }
      sc.to(function () { if (live && !i.value) { var x = PS.el('div'); x.textContent = T('take ur time. he does', 'не торопись. он никогда не торопится'); C.insertBefore(x, d); trim(); } }, 45000); sc.to(function () { if (live) snd('thud_two', { vol: .4, pan: .6 }, T('two knocks', 'два стука')); }, 100000);
    });
  }
  var M = { one: 1, two: 2, three: 3, four: 4, five: 5, zero: 0, none: 0, nobody: 0, eleven: 11, twelve: 12, 'just me': 1, 'only me': 1, 'один': 1, 'одна': 1, 'одного': 1, 'два': 2, 'двое': 2, 'три': 3, 'трое': 3, 'четыре': 4, 'четверо': 4, 'пять': 5, 'пятеро': 5, 'ноль': 0, 'никого': 0, 'одиннадцать': 11, 'двенадцать': 12 };
  function answer(v) {
    var n = v in M ? M[v] : /^-?\d+$/.test(v) ? parseInt(v, 10) : NaN, r;
    if (n >= 1 && n <= 5) { E[n](); return; }
    if (isNaN(n)) r = [900, D('a number lol', 'числом лол')];
    else if (n <= 0) { if (!zero) zero = 1; r = [2200, D('then whos typing', 'а кто тогда печатает'), 1500]; }
    else if (n === 11) r = [2600, D('thats what they wrote down', 'они так и записали'), 2200];
    else if (n === 12) r = [500, function () { A.ambient('pcfan', 0, .1); boost = 1; }, D('dont say that one', 'это не говори'), 1600, function () { snd('chair_concrete', { vol: .4, dur: 4.5, pan: -.4, low: 2600 }, T('a chair', 'стул')); }, 5200, function () { A.ambient('pcfan', .05, 5); }];
    else r = [1400, D('he only goes to five', 'он только до пяти'), 900];
    run(r.concat(700), ask);
  }

  /* ================= пять ответов ================= */
  var E = {
    1: function () {
      function press() {
        hush();        off = 1; C.style.visibility = 'hidden'; P.src = I('mon0'); A.sfx('crtoff', { vol: .5 }); A.ambient('pcfan', 0, .4); R.className = 'dark';
        sc.to(function () { C.innerHTML = ''; shot('air'); }, 2100); sc.to(function () { shot(''); snd('switch_big', { vol: .5, dur: 1.2 }); black(); }, 6300);
      }
      function black() {
        [[5, 'chair_creak_vintage', { vol: .34, dur: 5 }, T('a chair', 'стул')], [10, 'socks_carpet', { vol: .5, dur: 7, pan: -.35 }, T('socks on carpet', 'носки по ковру')], [18, 'handle', { vol: .5, dur: 3 }, T('a door handle', 'дверная ручка')], [21, 'creak', { vol: .3, dur: 4.5 }, T('a door', 'дверь')], [28, 'gravel', { vol: .3, dur: 9.5, pan: .3, low: 3200 }, T('gravel', 'гравий')], [30.5, 'train_night', { vol: .3, dur: 9, low: 1800 }, T('a train, far away', 'поезд, далеко')]].forEach(function (q) { sc.to(function () { snd(q[1], q[2], q[3]); }, q[0] * 1000); });
        sc.to(function () { A.ambient('wind', .17, 5); }, 23500); sc.to(function () { A.ambient('wind', 0, 2.5); }, 37000);
        sc.to(function () { mark(1); R.className = ''; paper(); }, 41000);
      }
      function paper() {
        var d = PS.ohio ? PS.ohio() : new Date(); d.setDate(d.getDate() + 1); var ag = function (y, m, q) { return d.getFullYear() - y - (d.getMonth() + 1 < m || (d.getMonth() + 1 === m && d.getDate() < q) ? 1 : 0); };
        add('nw', '', T('<div class="h">The Harlow Herald</div><div class="d">' + PS.today(d) + ' &nbsp; POLICE LOG</div><p><b>Elm St., 6:40 p.m.</b> Smoke. Was meat loaf.</p><p><b>Third St., 11:15 p.m.</b> Raccoon in garage. Left on its own.</p><p><b>U.S. 6, 5:52 a.m.</b> ADULT MALE, ON FOOT, U.S. 6, IN SOCKS. GAVE NAME AS "ROSH," AGE AS ' + ag(1989, 6, 21) + '. OFFICER ESTIMATED ' + ag(1986, 3, 3) + '. ASKED IF THAT WAS EVERYBODY, HE SAID NO.</p><p style="margin:0"><b>Water St., 8:05 a.m.</b> Parking complaint. Same truck.</p>',
          '<div class="h">The Harlow Herald</div><div class="d">' + PS.today(d) + ' &nbsp; ПОЛИЦЕЙСКАЯ СВОДКА</div><p><b>Элм-стрит, 18:40.</b> Дым. Оказалось, мясной рулет.</p><p><b>Третья улица, 23:15.</b> Енот в гараже. Ушёл сам.</p><p><b>Шоссе 6, 5:52.</b> ВЗРОСЛЫЙ МУЖЧИНА, ПЕШКОМ, ШОССЕ 6, В НОСКАХ. НАЗВАЛСЯ «РОШ», ВОЗРАСТ НАЗВАЛ: ' + ag(1989, 6, 21) + '. НА ВИД ' + ag(1986, 3, 3) + '. НА ВОПРОС, ВСЕ ЛИ ЗДЕСЬ, ОТВЕТИЛ: НЕТ.</p><p style="margin:0"><b>Уотер-стрит, 8:05.</b> Жалоба на парковку. Тот же грузовик.</p>')); out(T('put the paper down', 'отложить газету'), 9000);
      }
      run([2800, D('yeah', 'да'), 2200, D('i got one too', 'у меня тоже один вышел'), 1500, D('i thought i was doing it wrong', 'я думал я неправильно считаю'), 2600, D('then ur the one watching', 'значит это ты смотриш'), 1900, D('thats why the light', 'вот почему лампа'), 2400, D('theres a button on the bottom. it only works from ur side', 'там снизу кнопка. она работает только с твоей стороны'), 900, D('nobody ever does it lol', 'никто не нажимает лол'), function () {
        pressed = press; sc.to(function () { if (pressed) type('d', T('its ok. most people leave it on', 'ничего. обычно все оставляют')); }, 40000); sc.to(function () { if (pressed) type('d', T('its kinda nice w somebody here anyway', 'да и нормально когда тут кто то есть')); }, 90000); }]);
    },
    2: function () {
      run([2400, D('no', 'нет'), 2000, D('ryan doesnt knock', 'рай не стучит'), 3600, function () { A.ambient('pcfan', 0, .3); }, 900, function () { snd('thud_two', { vol: .7, pan: .45 }, T('two knocks', 'два стука')); }, 4200, D('i didnt say come in', 'я не говорил войдите'), 2600,
        function () { shot('knob', 'cover', 'transform:scale(1);'); snd('handle', { vol: .6, dur: 5 }, T('the handle', 'ручка')); P.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.13)' }], { duration: 5200 / k8, easing: 'steps(26)', fill: 'forwards' }); }, 5200,
        function () { P.getAnimations && P.getAnimations().forEach(function (a) { a.cancel(); }); shot(''); snd('creak', { vol: .5, dur: 7 }, T('the door', 'дверь')); A.ambient('breath_mask', .07, 5); }, 7200, function () { mark(2); big(T('Thank you.  I was not certain anybody would count me.', 'Спасибо.  Я не был уверен, что меня кто-нибудь посчитает.')); }, 6800, wipe, 1800, function () { big(T('After you.', 'Только после вас.')); }, 4200, function () { wipe(); A.ambient('breath_mask', 0, .1); snd('door_thud_far', { vol: .5 }, T('door', 'дверь')); }, 2800, order]);
      function order() {
        var c = ''; for (var i = 1; i < 13; i++) c += (i === 7 ? '</tr><tr>' : '') + '<td width="50" height="34">' + i + '<br>' + T('taken', 'занят') + '</td>';
        var n = add('pf', '', T('<h1>Welcome.</h1><center>This is the home page of two brothers.&nbsp; They are both at home.<br><br><b>Home</b> | News | Pictures | Guest Book<hr width="80%"></center><p><b>' + PS.today() + '.</b>&nbsp; School went well.&nbsp; Supper was at six.&nbsp; Everybody finished.</p><p>The spelling has been corrected.&nbsp; The music has been turned down.&nbsp; Mother may sleep.</p><p>Thank you for counting.</p>', '<h1>Добро пожаловать.</h1><center>Это домашняя страница двух братьев.&nbsp; Оба дома.<br><br><b>Главная</b> | Новости | Фотографии | Гостевая книга<hr width="80%"></center><p><b>' + PS.today() + '.</b>&nbsp; В школе всё хорошо.&nbsp; Ужин был в шесть.&nbsp; Все доели.</p><p>Ошибки исправлены.&nbsp; Музыка убавлена.&nbsp; Ваша матушка может поспать.</p><p>Спасибо, что посчитали.</p>') + '<center><table border="1" cellspacing="0" cellpadding="2" style="max-width:100%"><tr>' + c + '</tr></table></center><p id="dog8" style="min-height:42px">&nbsp;</p>');
        sc.to(function () { var e = $('#dog8', n); if (e) { e.textContent = T('The dog has been returned to the shelter.', 'Собака возвращена в приют.'); n.scrollTop = 9999; } }, 9000); out(T('leave', 'выйти'), 16000);
      }
    },
    3: function () {
      var r = S.room, line = function (a) { return ['d', a[L]]; }, b = [2000, D('wait', 'погоди'), 1300, D('did u count urself', 'ты и себя считаеш'), 2600, D('ryan did that too', 'рай тоже себя считал'), 2200, D('no its good. its good', 'да не. нормально. так даже лучше'), 900, D('u can have the bottom one. i made it', 'твоя нижняя. я застелил'), 1200, function () { C.innerHTML = ''; shot('bed', 'cover'); snd('chair_creak_vintage', { vol: .2, dur: 3 }); }, 3800];
      if (r && r.win && r.win.length) b.push(D('and i put in what u said', 'и поставил все как в твоей анкете'), 500, line(r.win), line(r.clo), line(r.lig), 900); else b.push(D('u never said what kind of window so its just the wall', 'про окно у меня ничего не записано так что там просто стена'), 1200);
      if (yes.length) b.push(D('hes fine w it. he said u already said yes', 'он не против. говорит согласие уже есть'), 1200);
      b.push(D('stand by the wall. no shoes', 'встань к стене. без ботинок'), 1800, function () { shot(''); snd('scrape', { vol: .16, dur: 1.1, low: 3000 }, T('a pencil', 'карандаш')); }, 2600, function () { mark(3); wall(); }); run(b);
      function wall() {
        A.ambient('pcfan', 0, 6); var w = add('wl', ''), vw = R.clientWidth, vh = R.clientHeight, ww = Math.min(560, vw), x0 = (vw - ww) / 2, y = function (inch) { return vh * .10 + (72 - inch) * (vh * .82 / 32.5); }, fs = vh < 620 ? 14 : 17;
        w.innerHTML = '<div style="position:absolute;left:' + x0 + 'px;width:' + ww + 'px;top:0;bottom:0;background:url(' + I('wall') + ') center/cover;filter:brightness(.82)"></div>'; var col = ww / 3;
        function mk(c, inch, t, sl) { var yy = y(inch), u = PS.el('u', 'left:' + (x0 + col * c + 8) + 'px;top:' + yy + 'px;width:' + (col * .3 + sl * 3) + 'px;transform:rotate(' + (sl - 1) * .8 + 'deg)'), e = PS.el('i', 'left:' + (x0 + col * c + col * .3 + 14 + sl * 2) + 'px;top:' + (yy - fs * .62) + 'px;font-size:' + fs + 'px;line-height:' + fs + 'px'); e.textContent = t; w.appendChild(u); w.appendChild(e); return [u, e]; }
        function hd(c, t) { var e = PS.el('i', 'left:' + (x0 + col * c + 10) + 'px;top:' + vh * .025 + 'px;font-size:' + fs * 1.7 + 'px;line-height:' + fs * 1.7 + 'px'); e.textContent = t; w.appendChild(e); }
        hd(0, T('D', 'Д')); hd(1, T('R', 'Р')); [[93, 41.25, '41¼'], [94, 42.75, '42¾'], [95, 45.5, '45½'], [96, 48, '48'], [97, 50.25, '50¼'], [98, 52.5, '52½'], [99, 54.5, '54½'], ['00', 56.5, '56½'], ['01', 58.75, '58¾'], ['02', 61.5, '61½'], ['03', 64.5, '64½'], ['04', 67, '67'], ['05', 68.25, ''], ['07', 69.25, '69¼']].forEach(function (q, i) { mk(0, q[1], "'" + q[0] + (q[2] ? '  ' + q[2] : ''), i * 7 % 3); });
        [['03', 70, '70'], ['04', 66, '66'], ['05', 57.5, '57½'], ['06', 48, '48']].forEach(function (q, i) { mk(1, q[1], "'" + q[0] + '  ' + q[2], i % 3); });
        var ds = days(), nk = (S.nick || '').trim().charAt(0).toUpperCase() || '?', h0 = 68, st = Math.max(.5, (fs + 3) / (vh * .82 / 32.5)); var fr = function (h) { return Math.floor(h) + (h % 1 ? '½' : ''); };
        sc.to(function () { hd(2, nk); }, 3500); ds.forEach(function (t, i) { sc.to(function () { var d = new Date(t), tx = PS.ru ? PS.pad(d.getDate()) + '.' + PS.pad(d.getMonth() + 1) + '.' + String(d.getFullYear()).slice(2) : (d.getMonth() + 1) + '/' + d.getDate() + '/' + String(d.getFullYear()).slice(2); mk(2, h0 - i * st, tx + '  ' + fr(h0 - i * .5), i * 5 % 3); A.sfx('scrape', { vol: .08, dur: .35, low: 3000 }); }, 5200 + i * 1500); });
        if (ds.length < 2) sc.to(function () { var e = PS.el('i', 'left:' + (x0 + col * 2 + 6) + 'px;top:' + y(65.4) + 'px;width:' + (col - 12) + 'px;white-space:normal;font-size:' + fs + 'px;line-height:' + (fs + 2) + 'px;color:#33539a'); e.textContent = T('come back so i can do the next one', 'приходи еще я следующую сделаю'); w.appendChild(e); }, 9500);
        out(T('go home', 'пойти домой'), 9000 + ds.length * 1500 + 6000);
      }
    },
    4: function () {
      run([2200, D('mom dad ryan me', 'мама папа рай я'), 1600, D('oh yeah', 'а точно'), 500, D('i always forget somebody lol', 'я всегда кого то забываю лол'), 2000, D('shes calling. its supper', 'она зовет. ужин'), 1400, function () { C.innerHTML = ''; shot(''); A.ambient('pcfan', 0, 1); }, 1800,
        function () { shot('set', 'cover', 'transform-origin:51% 58%;transform:scale(2.7);'); A.sfx('c_ohio_a', { vol: .2, low: 3200, dur: 62 }); A.ambient('tv_behind_wall', .05, 4); }, 3000, D('4 plates', '4 тарелки'), 700, D('ryan washed his hands and everything', 'рай даже руки помыл'), 1200, D('theres the cloud', 'вон облако'), 1500,
        function () { Cp.innerHTML = ''; var a = P.animate([{ transform: 'scale(2.7)' }, { transform: 'scale(1)' }], { duration: 30000 / k8, easing: 'cubic-bezier(.35,0,.6,1)', fill: 'forwards' }); sc.add(function () { a.cancel(); }); }, 7000, D('nobodys talking w their mouth full', 'никто не говорит с набитым ртом'), 4000, function () { Cp.innerHTML = ''; A.ambient('tv_behind_wall', 0, 3); snd('studio_neon_on', { vol: .34, dur: 18 }, T('lights', 'софиты')); }, 9000, D('can we do it again', 'а можно еще раз'), 9500,
        function () { Cp.innerHTML = ''; }, 2600, function () { P.getAnimations && P.getAnimations().forEach(function (a) { a.cancel(); }); shot(''); A.sfx('vhs_stop', { vol: .35, dur: 3 }); }, 4200, function () { mark(4); june(); }]);
      function june() {
        var y = new Date().getFullYear() + 1, d = new Date(y, 5, 1), wd = T(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'])[d.getDay()];
        A.sfx('crick', { vol: .12, dur: 40 }); add('mid', 'top:30%;left:50%;right:auto;width:min(440px,88%);margin-left:calc(min(440px,88%) / -2);text-align:left', '<div class="post" style="font:15px Comic15,cursive;line-height:20px"><span class="d">' + PS.today(d) + ', ' + wd + '</span><br><br>' + T('summer starts today!! (i know)', 'сегодня начинается лето!! (я знаю)') + '<div class="a">-- ' + T('Danny', 'Дэнни') + '</div></div>'); out(T('go outside', 'пойти гулять'), 8000);
      }
    },
    5: function () {
      var NUM = T(['one coat', 'two coats', 'three coats', 'four coats', 'five coats', 'six coats', 'seven coats', 'eight coats', 'nine coats', 'ten coats', 'eleven coats', 'twelve coats'], ['одна куртка', 'две куртки', 'три куртки', 'четыре куртки', 'пять курток', 'шесть курток', 'семь курток', 'восемь курток', 'девять курток', 'десять курток', 'одиннадцать курток', 'двенадцать курток']), song = null;
      function cc(t) { $$('.cc', R).forEach(function (e) { e.remove(); }); if (!t) return; var e = add('cc', 'bottom:' + (R.clientWidth < 600 ? '24%' : '15%') + ';font-size:' + Math.max(15, Math.min(24, R.clientWidth / 46)) + 'px'); e.innerHTML = '<span>' + t + '</span>'; }
      var c = function (en, ru, ms, f) { return [function () { cc(T(en, ru)); if (f) f(); }, ms]; }, X = [3400, D('who told u five', 'кто тебе сказал пять'), 5200, function () { C.innerHTML = ''; A.ambient('pcfan', 0, .1); shot(''); A.sfx('static', { vol: .2, dur: .5 }); }, 2400,
        function () { big(T('If your set is off, please leave it off.  If it is on, thank you.', 'Если ваш телевизор выключен, пожалуйста, не включайте его.  Если включён, спасибо.')); }, 7600, wipe, 1200,
        function () { var h = add('mid', 'top:26%;left:50%;right:auto;width:min(420px,84%);margin-left:calc(min(420px,84%) / -2);box-sizing:border-box;border:12px ridge #6a4a2c;background:#101512;padding:20px 10px;font:30px Hand8,cursive;line-height:44px;color:#dfe6da'); h.innerHTML = T('CLUB 5<br>SHOW #413<br>', 'КЛУБ 5<br>ВЫПУСК №413<br>') + PS.today(); A.sfx('clamp', { vol: .35 }); }, 5200, function () { shot(''); }, 900,
        function () { shot('stage'); A.ambient('vhs_play_loop', .06, 1); A.sfx('crowd', { vol: .16, low: 2400 }); song = A.sfx('c_bears_b', { vol: .17, low: 2600, dur: 118 }); cc(T('[ children talking ]', '[ дети разговаривают ]')); }, 5200].concat(
        c('&gt;&gt; Boys and girls, who hears the Bear?', '&gt;&gt; Ребята, кто слышит Медведя?', 3600), c('[ footsteps ]', '[ шаги ]', 4800, function () { A.sfx('steps', { vol: .22, low: 700, dur: 4.4 }); }), c('&gt;&gt; One.', '&gt;&gt; Один.', 2300, function () { A.sfx('n1', { vol: .6 }); }), c('&gt;&gt; Two.', '&gt;&gt; Два.', 2300, function () { A.sfx('n2', { vol: .6 }); }), c('&gt;&gt; Three.', '&gt;&gt; Три.', 2300, function () { A.sfx('n3', { vol: .6 }); }), c('&gt;&gt; Four.', '&gt;&gt; Четыре.', 5200, function () { A.sfx('n4', { vol: .6 }); }),
        c('&gt;&gt; And five is you.', '&gt;&gt; А пять это ты.', 4600, function () { A.sfx('n5', { vol: .6 }); }), c('[ applause ]', '[ аплодисменты ]', 5600, function () { A.sfx('cheer', { vol: .22, low: 3600, dur: 6 }); }), c('&gt;&gt; That\'s our show!', '&gt;&gt; Вот и всё на сегодня!', 3400), c('&gt;&gt; Find your coat, find your buddy,<br>and find your grown-up!', '&gt;&gt; Найди куртку, найди друга<br>и найди своего взрослого!', 6200), [function () { cc('[ ' + NUM[11] + ' ]'); A.sfx('kids_laugh_far', { vol: .3 }); }, 4200]);
      for (var k = 10; k >= 0; k--) (function (k) { X.push(function () { cc(T('[ door ]', '[ дверь ]')); A.sfx('door_thud_far', { vol: .12 + k * .025, pan: .5 }); }, 1300 + (k < 3 ? (3 - k) * 700 : 0), function () { cc('[ ' + NUM[k] + ' ]'); }, 1500 + (k < 3 ? (3 - k) * 900 : 0)); })(k);
      X.push(3500, function () { if (song) song.stop(); A.sfx('tapestop', { vol: .25 }); cc(T('[ music stops ]', '[ музыка смолкла ]')); }, 4200, function () { cc(''); }, 3800, function () { A.ambient('vhs_play_loop', 0, .1); A.ambient('studio_empty_large', .12, 4); mark(5); shot('chair', R.clientWidth < 600 ? '' : 'cover'); out(T('stand up', 'встать'), 50000); sc.to(function () { late(T('Your grown-up is on the way.', 'Ваш взрослый уже едет.')); }, 3e5); sc.to(function () { late(T('I can wait.', 'Я подожду.')); }, 9e5); });
      function late(t) { Cp.innerHTML = ''; type('b', t); sc.to(function () { Cp.innerHTML = ''; }, 14000); }
      run(X);
    }
  };
  function big(t) { var e = add('mid', 'font-size:' + Math.max(18, Math.min(30, R.clientWidth / 38)) + 'px;line-height:1.4'); var i = 0; (function n() { if (sc.dead || !e.parentNode) return; e.textContent = t.slice(0, ++i); if (i < t.length) sc.to(n, 52); })(); }
  /* на своём компьютере: room.html#e3x20 сразу третий ответ, в двадцать раз быстрее */
  var h = /^(localhost|127\.)/.test(location.hostname) && /^#e([0-5])(?:x(\d+))?/.exec(location.hash); if (h && h[2]) { k8 = +h[2]; sc.to = function (fn, ms) { return PS.Scope.prototype.to.call(sc, fn, ms / k8); }; }
  if (h && +h[1]) { screen(); E[+h[1]](); } else start();
};

/* ================= после ================= */
PS.init.end = function (sc) {
  css(); var F = S.flags, n = F.lastend || 0, e = $('#end'); if (!e) return; if (!n) { PS.go(PS.lr + 'home.html'); return; } var ends = F.ends || {};
  $('#e8c').innerHTML = [1, 2, 3, 4, 5].map(function (i) { return '<span style="color:' + (i === n ? '#fff' : ends[i] ? '#a99a5c' : '#333') + '">' + i + '</span>'; }).join(' &nbsp; ');
  try { PS.db.get('ends').then(function (o) { var k = (o && o[n]) || 0, m = $('#e8s'); if (m && k > 1) m.textContent = T('same answer as you: ', 'ответили так же: ') + (k - 1); }).catch(function () {}); } catch (x) {}
  sc.on($('#e8f'), 'click', function () { $('#e8t').style.display = ''; this.style.display = 'none'; });
  sc.on($('#e8w'), 'click', function (v) { v.preventDefault(); v.stopPropagation(); if (this.dataset.s) { PS.wipe(); location.href = PS.lr + 'index.html'; return; } this.dataset.s = 1; this.textContent = T('forget everything? click again', 'точно всё забыть? ещё раз'); });
};
})();
