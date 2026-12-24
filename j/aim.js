/* aim.js -- TownTalk(tm) web messenger 2.0, HomePage Town 2002. modified by static86
   everybody on my list is offline. except one.
   TODO: find out why it never plays the closing door for him.
   -----------------------------------------------------------------------------------------------------
   Данные: aim_en.js и aim_ru.js -> PS.aimd = { groups: [[имя, [id...], сколько всего, прибавка(глубина)]], q: [[ключ, выражение]...], norm: fn, b: { id: собеседник }, auto: [приход сообщений], ui: {...} }
   Собеседник: sn, st (строка или fn(глубина, S, c)), away, info, pic, tip, hi, back: [сколько сообщений, что говорит], ms: [мс на букву от, до], clk: минуты сдвига часов,
     rules: [[выражение, ответ]] свои, сначала они; a: { ключ из q: ответ }; idle: [...]; talk: { узел: { say, opt: [[подпись, выражение, ответ]], free: fn(t, c) } }; next: [узлы, которые заводит сам]; log: [[заголовок, [[кто, текст]...]]]; warn: fn(n, c); slip: [...]; late: [...]
   Ответ: строка | [строки подряд] | [[вариант], [вариант]] (без повторов по кругу) | fn(t, c, m). Ничего не вернул: ищем дальше.
   Внутри ответа кроме строк: число = пауза; {old: [год, месяц, день, ччмм, кому, текст, имя]} строка из архива; {ty: мс} печатает и стирает; {sys: текст}; {im: 'p25_door'} рисунок; {snd, vol}; {set: ключ, v}; {go: узел}; {face: 'bear' | ''}; {st: 'off', ms}; fn(c) -> ещё строки.
   c: { id, t, q, d глубина, S, M память о госте (S.mem), n какое по счёту, h, mi часы Огайо, lh часы гостя, nm как его звать, page, f флаги, clock(сдвиг) }
   S.mem: win left|right|back|none, light ceiling|lamp|screen|day, chair mine|empty|else|bed, door open|shut|back|none, closet, sib, wx, food, nick, tab
   Снаружи: PS.im.open(), .chat(id), .say(id, ответ), .pop(id, ответ), .set(id, статус, тихо, мс), .door(id, мс), .bear(причина): следующую строку гостя вместо Дэнни возьмёт он, сам первым не пишет, .ask(id, узел), .mem; FX.im(sc, кто, текст) простое окошко без ответа */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, $ = PS.$, $$ = PS.$$, T = PS.t, pick = PS.pick, rand = PS.rand, I = FX.img;
/* живёт между страницами */
var G = PS.gsc = new PS.Scope(), W = {}, D = null, IM = PS.im = {}, ready = null, Z = 9500, busy = {}, hold = {}, T0 = Date.now(), pageAt = Date.now();
['im', 'imn', 'imst', 'imc', 'imq', 'imk', 'imu', 'ima', 'imface', 'imwarn', 'imaw', 'mem'].forEach(function (k) { if (!S[k]) S[k] = {}; });
IM.mem = S.mem;
var css = PS.el('style'); css.textContent = '.imq{padding:0 3px}.imq button{font:11px Hlv11,Arial;margin:0 3px 3px 0;padding:1px 6px;max-width:100%;white-space:normal;text-align:left}.imk{font:11px Hlv11,Arial;color:#888;margin-right:4px}.imtt{width:100%;font:11px Hlv11,Arial;margin:3px 0 0}.imt img{display:block;margin:3px 0;border:1px solid #999;background:#fff}.imsv{background:#eee;padding:2px 5px;font:11px Hlv11,Arial;border:1px solid #aaa;margin-bottom:3px}.imsv a{display:block;line-height:16px}.imb i{color:#888}@media (pointer:coarse){.imq button{padding:6px 9px;font:13px Hlv13,Arial}.imsv a{line-height:26px}}'; document.head.appendChild(css);
/* звуки: если своего ещё нет, берём похожий */
var FALL = { doorin: ['creak2', .5], doorout: ['slam', .25], imrcv: ['msg', 1], imsend: ['click', 1] };
/* дверь слышно не чаще раза в пять минут; закрывается только та, что открылась */
var doorok = 0;
function snd(n, o) { o = o || {}; if (n === 'doorin') { if (Date.now() - (S.imdoors || 0) < 3e5) { doorok = 0; return; } S.imdoors = Date.now(); doorok = 1; PS.save(); } else if (n === 'doorout') { if (!doorok) return; doorok = 0; } if (!A.ctx) return; A.load(n).then(function () { A.sfx(n, o); }, function () { var f = FALL[n]; if (f) A.sfx(f[0], { vol: (o.vol || .4) * f[1], dur: 1.4 }); }); }
IM.snd = snd;
IM.load = function () { return ready || (ready = PS.need('aim_' + PS.lang).then(function () { D = PS.aimd || { groups: [], b: {} }; D.q = D.q || []; D.auto = D.auto || []; D.norm = D.norm || function (t) { return t.toLowerCase(); }; IM.D = D; })); };

/* ---------- кто это. имя одно, а сидят за ним разные ---------- */
function face(id) { if (id === 'danny' && S.flags.lastend === 2 && !S.flags.calm) return 'bear'; return S.imface[id] || id; }
IM.face = face;
IM.who = function (id) { return (D && (D.b[face(id)] || D.b[id])) || { sn: id, st: 'on' }; };
IM.st = function (id) {
  var o = S.imst[id]; if (o) { if (typeof o === 'string') return o; if (!o[1] || Date.now() < o[1]) return o[0]; delete S.imst[id]; }
  var b = IM.who(id); return (typeof b.st === 'function' ? b.st(PS.depth(), S, ctx(id, '')) : b.st) || 'off';
};
IM.set = function (id, st, quiet, ms) {
  var was = IM.st(id); if (st) S.imst[id] = [st, ms ? Date.now() + ms : 0]; else delete S.imst[id]; PS.save(); var now = IM.st(id); if (!quiet && was !== now) { if (was === 'off' || was === 'gone') snd('doorin', { vol: .35 }); else if (now === 'off') snd('doorout', { vol: .35 }); } list(); title(id);
};
IM.wear = function (id, f) { if (f) S.imface[id] = f; else delete S.imface[id]; PS.save(); title(id); list(); btns(id); };
function clock(off) { var d = new Date(Date.now() + (off || 0) * 6e4), h = d.getHours(); return PS.ru ? h + ':' + PS.pad(d.getMinutes()) : (h % 12 || 12) + ':' + PS.pad(d.getMinutes()); }
function ctx(id, t) {
  var o = PS.ohio(); return { id: id, t: t || '', q: D ? D.norm(t || '') : '', d: PS.depth(), S: S, M: S.mem, n: S.imc[id] || 0, h: o.getHours(), mi: o.getMinutes(), day: o.getDay(), mon: o.getMonth() + 1, date: o.getDate(), lh: new Date().getHours(), lm: new Date().getMinutes(), nm: S.mem.nick || S.nick || '', page: (PS.page && PS.page.name) || '', f: S.flags, P: S.pages, clock: clock, gap: PS.gap || 0, warn: S.imwarn[id] || 0, no: PS.no ? PS.no() : 1568 };
}
IM.ctx = ctx;
function icon(s) { return '<img src="' + I('d/im_' + (s === 'gone' ? 'off' : s) + '.gif') + '" width="13" height="13" alt="" style="vertical-align:middle;margin-right:3px">'; }

/* ---------- список ---------- */
function list() {
  var w = W.list; if (!w || !w.parentNode || !D) return; var h = '', d = PS.depth();
  D.groups.forEach(function (g) {
    var vis = g[1].filter(function (i) { return IM.st(i) !== 'gone'; }), on = vis.filter(function (i) { return IM.st(i) !== 'off'; }).length; if (typeof g[3] === 'function') on += g[3](d, S);
    h += '<div class="img">&#9660; ' + PS.esc(g[0]) + ' (' + on + '/' + (g[2] == null ? vis.length : g[2]) + ')</div>';
    vis.forEach(function (i) { var s = IM.st(i), b = IM.who(i), tip = typeof b.tip === 'function' ? b.tip(ctx(i, '')) : b.tip; h += '<div class="imb' + (s === 'off' || s === 'idle' ? ' imo' : '') + '" data-id="' + i + '"' + (tip ? ' title="' + PS.esc(tip) + '"' : '') + '>' + icon(s) + (s === 'off' ? '<i>' : '') + PS.esc(b.sn) + (s === 'off' ? '</i>' : '') + (S.imn[i] ? ' <b class="red">(' + S.imn[i] + ')</b>' : '') + '</div>'; });
  });
  var p = (PS.db && PS.db.people || []).slice(0, 12); h += '<div class="img">&#9660; ' + T('On this site right now', 'Сейчас на сайте') + ' (' + (p.length + 1) + ')</div><div class="imb">' + icon('on') + PS.esc(PS.name(T('Guest', 'Гость') + (PS.no ? PS.no() : ''))) + ' <span class="gr">' + T('(you)', '(вы)') + (S.imme ? ' ' + S.imme + '%' : '') + '</span></div>' + p.map(function (x) { return '<div class="imb" data-room="1">' + icon('on') + PS.esc(x.n) + '</div>'; }).join('');
  var l = $('.iml', w), y = l.scrollTop; l.innerHTML = h; l.scrollTop = y;
}
IM.list = list;
function front(w) { w.addEventListener('pointerdown', function () { w.style.zIndex = ++Z; }); w.style.zIndex = ++Z; return w; }
IM.open = function () {
  IM.load().then(function () {
    if (W.list && W.list.parentNode) { W.list.close(); return; }
    var w = W.list = front(PS.win({ sc: G, title: 'TownTalk', cls: 'imw', w: 206, x: innerWidth / PS.z - 232, y: 40, btn: null, snd: 0, body: '<div class="imh">Town<b>Talk</b><sup>TM</sup></div><div class="iml"></div><div class="imf"><a href="#" class="imr">' + T('Chat room', 'Общая комната') + '</a> | <a href="#" class="ima">' + T('Away message', 'Меня нет') + '</a></div>' }));
    list(); snd('doorin', { vol: .3 }); w.addEventListener('click', function (e) { var b = e.target.closest('.imb'); if (e.target.closest('.imr') || (b && b.dataset.room)) { e.preventDefault(); PS.go(PS.lr + 'chat.html'); return; } if (e.target.closest('.ima')) { e.preventDefault(); away(); return; } if (b && b.dataset.id) IM.chat(b.dataset.id); });
  });
};
function away() {
  front(PS.win({ sc: G, title: T('Away message', 'Меня нет'), w: 300, snd: 0, btn: [T("I'm Away", 'Меня нет'), T("I'm Back", 'Я тут')], body: '<textarea rows="3" style="width:97%" maxlength="120">' + PS.esc(S.imaway || T('brb', 'скоро буду')) + '</textarea>', press: function (i, w) {
    var was = S.imaway; S.imaway = i ? '' : $('textarea', w).value.trim(); S.imawayt = Date.now(); PS.save(); if (PS.fire) PS.fire('away'); if (D.onaway && !S.flags.calm) { var L = D.onaway(i ? '' : S.imaway, was, ctx('danny', '')); if (L) G.to(function () { IM.pop('danny', L); }, 5200); }
  } }));
}

/* ---------- окно разговора ---------- */
function line(id, who, txt, o) {
  o = o || {}; var b = IM.who(id), L = S.im[id] = S.im[id] || [], m = [who, txt, o.ts || Date.now() + (who === 2 && b.clk ? b.clk * 6e4 : 0), who === 2 ? o.sn || b.sn : '', o.im || ''];
  L.push(m); if (L.length > 70) L.splice(0, L.length - 70); PS.save(); draw(id, m);
}
IM.line = line;
function draw(id, m) {
  var w = W[id]; if (!w || !w.parentNode) return; var l = $('.imt', w), e = PS.el('div'), d = new Date(m[2]), h = d.getHours(), tm = PS.ru ? h + ':' + PS.pad(d.getMinutes()) : (h % 12 || 12) + ':' + PS.pad(d.getMinutes());
  e.innerHTML = m[0] === 0 ? '<i class="gr">' + PS.esc(m[1]) + '</i>' : '<span class="imk">' + tm + '</span><b style="color:' + (m[0] === 1 ? '#c00' : '#00a') + '">' + PS.esc(m[0] === 1 ? PS.name(T('Guest', 'Гость')) : m[3] || IM.who(id).sn) + ':</b> ' + PS.esc(m[1]).replace(/  /g, '&nbsp; ') + (m[4] ? '<img src="' + I('s/paint/' + m[4] + '.gif') + '" alt="">' : '');
  l.appendChild(e); l.scrollTop = 1e6; $$('img', e).forEach(function (i) { i.onload = function () { l.scrollTop = 1e6; }; });
}
function title(id) { var w = W[id]; if (!w || !w.parentNode) return; var t = $('.ttl', w), i = $('i', t); t.innerHTML = icon(IM.st(id)) + PS.esc(IM.who(id).sn) + ' - ' + T('Instant Message', 'Сообщение'); if (i) t.insertBefore(i, t.firstChild); }
function typing(id, on) { var w = W[id]; if (w && w.parentNode) $('.imy', w).innerHTML = on ? PS.esc(IM.who(id).sn) + T(' is typing...', ' печатает...') : '&nbsp;'; }
IM.typing = typing;
function info(id) {
  var b = IM.who(id), c = ctx(id, ''), w = S.imwarn[id] || 0, tip = typeof b.tip === 'function' ? b.tip(c) : b.tip;
  front(PS.win({ sc: G, title: T('Buddy Info: ', 'Инфо: ') + PS.esc(b.sn), w: 300, snd: 0, body: '<div class="xs">' + (tip ? PS.esc(tip) + '<br>' : '') + T('Warning level: ', 'Уровень жалоб: ') + w + '%</div><div class="imt" style="height:auto;max-height:230px">' + (b.pic ? '<img src="' + I('s/paint/' + b.pic + '.gif') + '" alt="">' : '') + ((typeof b.info === 'function' ? b.info(PS.depth(), S, c) : b.info) || T('No information available.', 'Информации нет.')) + '</div>' }));
}
/* разговоры, которые остались на этом компьютере */
function saved(id) {
  var b = D.b[id] || IM.who(id), L = (b.log || []).filter(function (x) { return !x[2] || PS.depth() >= x[2]; }), w = front(PS.win({ sc: G, title: T('Saved talks: ', 'Сохранённое: ') + PS.esc(b.sn), w: 330, snd: 0, body: '<div class="imsv">' + (L.length ? L.map(function (x, i) { return '<a href="#" data-i="' + i + '">' + PS.esc(x[0]) + '</a>'; }).join('') : T('Nothing saved on this computer.', 'На этом компьютере ничего не сохранено.')) + '</div><div class="imt" style="height:170px"></div>' }));
  function show(i) { $('.imt', w).innerHTML = L[i][1].map(function (m) { return m[0] ? '<div><b style="color:' + (m[0] === 'static86' ? '#070' : '#00a') + '">' + PS.esc(m[0]) + ':</b> ' + PS.esc(m[1]).replace(/  /g, '&nbsp; ') + '</div>' : '<div class="gr"><i>' + PS.esc(m[1]).replace(/  /g, '&nbsp; ') + '</i></div>'; }).join(''); $('.imt', w).scrollTop = 0; }
  w.addEventListener('click', function (e) { var a = e.target.closest('[data-i]'); if (a) { e.preventDefault(); show(+a.dataset.i); } }); if (L.length) show(L.length - 1);
}
IM.chat = function (id, o) {
  o = o || {}; delete S.imn[id]; badge(); if (W[id] && W[id].parentNode) { list(); W[id].style.zIndex = ++Z; return W[id]; }
  var b = IM.who(id), w = W[id] = front(PS.win({ sc: G, title: icon(IM.st(id)) + PS.esc(b.sn) + ' - ' + T('Instant Message', 'Сообщение'), cls: 'imw imc', w: 340, snd: 0, btn: null, x: o.x, y: o.y,
    body: '<div class="imt"></div><div class="imy">&nbsp;</div><div class="imq"></div><form class="ims"><textarea rows="2" maxlength="200"></textarea><div class="r"><button type="button" class="imi">' + T('Info', 'Инфо') + '</button> <button type="button" class="imo1">' + T('Saved', 'Архив') + '</button> <button type="button" class="imw1">' + T('Warn', 'Жалоба') + '</button> <button type="submit"><b>' + T('Send', 'Отправить') + '</b></button></div></form>' }));
  (S.im[id] || []).slice(-30).forEach(function (m) { draw(id, m); }); list(); btns(id);
  var f = $('.ims', w), ta = $('textarea', f); f.onsubmit = function (e) { e.preventDefault(); var t = ta.value.trim(); if (!t) return false; ta.value = ''; send(id, t); return false; };
  ta.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit ? f.requestSubmit() : f.onsubmit(e); } });
  $('.imi', w).onclick = function () { info(id); }; $('.imo1', w).onclick = function () { saved(id); }; $('.imw1', w).onclick = function () { warn(id); };
  if (o.quiet) return w; var st = IM.st(id), c = ctx(id, '');
  if (st === 'off') line(id, 0, T(b.sn + ' is not signed on.', b.sn + ' не в сети.'));
  else if (st !== 'away' && b.hi && !busy[id]) { var now = Date.now(), H = S.imhi = S.imhi || {}; if (!H[id] || now - H[id] > 54e5) { var L = typeof b.hi === 'function' ? b.hi(c) : H[id] ? null : b.hi; H[id] = now; PS.save(); if (L) IM.say(id, L); } }
  return w;
};
function warn(id) {
  var b = IM.who(id), f = face(id), n; if (IM.st(id) === 'off') return; n = S.imwarn[f] = Math.min(100, (S.imwarn[f] || 0) + (b.wstep || 5)); PS.save();
  line(id, 0, T(b.sn + "'s warning level is now " + n + '%', 'Уровень жалоб на ' + b.sn + ': ' + n + '%'));
  if (n >= 100) { S.imwarn[f] = 0; if (f === 'bear' || f === 'tapes') { S.imbearoff = Date.now(); delete S.imbearq; if (f === 'bear') IM.wear(id, ''); IM.set(id, 'off', 0, f === 'tapes' ? 864e5 : 9e4); if (f === 'bear') IM.set('tapes', 'off', 1, 864e5); line(id, 0, T('Rosh Tapes has been disconnected.', 'Rosh Tapes отключён от сети.')); } else { IM.set(id, 'off', 0, 3e5); line(id, 0, T(b.sn + ' has been disconnected.', b.sn + ': связь прервана.')); } return; }
  if (b.warn && IM.st(id) !== 'away') { var L = b.warn(n, ctx(id, '')); if (L) IM.say(id, L); }
}

/* ---------- печатает по-человечески: пауза, строка, пауза ---------- */
IM.say = function (id, L, done) {
  if (!L) { if (done) done(); return; } L = Array.isArray(L) ? L.slice() : [L]; busy[id] = (busy[id] || 0) + 1; var i = 0, first = 1;
  function end(go) { busy[id]--; typing(id, 0); if (done) done(); if (go) { ask(id, go); return; } var h = hold[id]; if (h && !busy[id]) { delete hold[id]; reply(id, h); } }
  (function next() {
    if (i >= L.length) { end(); return; } var m = L[i++], b = IM.who(id), x;
    if (m == null || m === false || m === '') return next();
    if (typeof m === 'number') { G.to(next, m); return; }
    if (typeof m === 'function') { x = m(ctx(id)); if (x) L = L.slice(0, i).concat(x, L.slice(i)); return next(); }
    if (Array.isArray(m)) { L = L.slice(0, i).concat(m, L.slice(i)); return next(); }
    if (typeof m === 'object') {
      if (m.ty) { typing(id, 1); G.to(function () { typing(id, 0); G.to(next, m.gap || 1600); }, m.ty); return; }
      if (m.sys) { line(id, 0, m.sys); G.to(next, 600); return; }
      if (/^door(in|out)$/.test(m.snd)) { snd(m.snd, { vol: m.vol || .3 }); return next(); }
      if (m.snd) { A.sfx(m.snd, { vol: m.vol || .3, low: m.low, dur: m.dur }); return next(); }
      if (m.set) { S.mem[m.set] = m.v; PS.save(); return next(); }
      if ('face' in m) { IM.wear(id, m.face); G.to(next, 900); return; }
      if (m.st !== undefined) { IM.set(id, m.st, 0, m.ms); return next(); }
      if (m.go) { end(m.go); return; }
      if (m.old) { x = m.old; line(id, 0, T('Saved line, ', 'Сохранённая строка, ') + (PS.ru ? PS.pad(x[2]) + '.' + PS.pad(x[1]) + '.' + x[0] : PS.pad(x[1]) + '/' + PS.pad(x[2]) + '/' + x[0]) + T(', to ', ', кому: ') + x[4] + ':'); line(id, 2, x[5], { ts: new Date(x[0], x[1] - 1, x[2], Math.floor(x[3] / 100), x[3] % 100).getTime(), sn: x[6] }); snd('imrcv', { vol: .25 }); G.to(next, 500); return; }
      if (m.im) { put(''); return; }
      return next();
    }
    /* после неё он до конца захода пропускает «три» и этого не замечает */
    put(S.imyo === S.visits && /^(bear|tapes)$/.test(face(id)) ? m.replace(/(two|два), (three|три), /i, '$1, ') : m);
    function put(s) {
      var ms = b.ms || [42, 72], n = Math.min(6400, 420 + s.length * rand(ms[0], ms[1])); if (m.im) n = 2600;
      G.to(function () { typing(id, 1); G.to(function () { typing(id, 0); var w = W[id]; if (!w || !w.parentNode) { S.imn[id] = (S.imn[id] || 0) + 1; badge(); list(); } line(id, 2, s, { im: m.im }); snd('imrcv', { vol: .32 }); G.to(next, rand(350, 1100)); }, n); }, first ? rand(500, 1300) : 120); first = 0;
    }
  })();
};
/* сам пишет первым. на телефоне окно не лезет поверх страницы, там маленькая записка */
IM.pop = function (id, L, done) {
  IM.load().then(function () {
    if (id === 'danny' && face(id) === 'bear') return;
    if (IM.st(id) === 'off' || IM.st(id) === 'gone') IM.set(id, 'on', 0, 6e5);
    if (innerWidth < 780 && !(W[id] && W[id].parentNode)) { var n0 = (S.im[id] || []).length; IM.say(id, L, done); toast(id, n0); return; }
    IM.chat(id, { quiet: 1, x: Math.max(6, innerWidth / PS.z - 372), y: Math.max(6, innerHeight / PS.z - 350) }); IM.say(id, L, done);
  });
};
function toast(id, n0) {
  var k = 0; (function look() { var m = (S.im[id] || []).slice(n0).filter(function (x) { return x[0] === 2; })[0]; if (!m) { if (++k < 40) G.to(look, 700); return; } if (W[id] && W[id].parentNode) return; $$('.imn1').forEach(function (x) { x.remove(); });
    var w = PS.win({ sc: G, title: 'TownTalk', cls: 'imw imn1', w: 250, x: 8, y: 8, snd: 0, btn: [T('Reply', 'Ответить'), T('Close', 'Закрыть')], body: '<div class="imt" style="height:auto;min-height:34px;overflow:hidden"><b style="color:#00a">' + PS.esc(m[3]) + ':</b> ' + PS.esc(m[1]).replace(/  /g, '&nbsp; ') + '</div>', on: function (i) { if (i === 0) IM.chat(id, { quiet: 1 }); } }); G.to(function () { if (w.parentNode) w.remove(); }, 15000); })();
}

/* ---------- тема разговора: вопрос и до четырёх кнопок, можно и словами ---------- */
function ask(id, k) {
  var b = IM.who(id), f = face(id), N = b.talk && b.talk[k]; if (!N) return; (S.imk[f] = S.imk[f] || {})[k] = 1; delete S.imq[f]; btns(id); var c = ctx(id, '');
  IM.say(id, typeof N.say === 'function' ? N.say(c) : N.say, function () { if (face(id) !== f || !(N.opt || N.free)) return; S.imq[f] = [k, 0]; PS.save(); btns(id); });
}
IM.ask = ask;
function node(id) { var q = S.imq[face(id)], b = IM.who(id); return q && b.talk && b.talk[q[0]] || null; }
function btns(id) {
  var w = W[id]; if (!w || !w.parentNode) return; var q = $('.imq', w), N = node(id); q.innerHTML = ''; if (!N || !N.opt) return;
  N.opt.forEach(function (o, i) { if (!o[0]) return; var l = typeof o[0] === 'function' ? o[0](ctx(id, '')) : o[0], e = PS.el('button', '', PS.esc(l)); e.type = 'button'; e.onclick = function () { if (busy[id]) return; line(id, 1, l); snd('imsend', { vol: .3 }); S.imun = 0; S.imlast = Date.now(); choose(id, N, i, l); }; q.appendChild(e); }); $('.imt', w).scrollTop = 1e6;
}
function choose(id, N, i, t) { delete S.imq[face(id)]; PS.save(); btns(id); var o = N.opt[i][2], c = ctx(id, t); S.imc[id] = (S.imc[id] || 0) + 1; IM.say(id, typeof o === 'function' ? o(t, c) : o); }

/* ---------- ответ ---------- */
function send(id, t) {
  line(id, 1, t); snd('imsend', { vol: .3 }); S.said.push(t.slice(0, 90)); S.said = S.said.slice(-30); S.imun = 0; S.imlast = Date.now(); PS.save(); if (PS.db && t.length) G.to(function () {}, 0);
  if (busy[id]) { hold[id] = t; return; } reply(id, t);
}
IM.send = send;
/* варианты по кругу, без повторов подряд */
function vary(key, L) { if (!Array.isArray(L) || !Array.isArray(L[0])) return L; var u = S.imu[key] || 0; S.imu[key] = u + 1; return L[u % L.length]; }
function out(o, t, c, m, key) { var L = typeof o === 'function' ? o(t, c, m) : o; return L ? vary(key, L) : null; }
IM.find = function (id, t, c) {
  var b = IM.who(id), f = face(id), i, m, L; c = c || ctx(id, t);
  for (i = 0; i < (b.rules || []).length; i++) if ((m = b.rules[i][0].exec(c.q))) { L = out(b.rules[i][1], t, c, m, f + ':' + i); if (L) return L; }
  for (i = 0; i < D.q.length; i++) if (b.a && b.a[D.q[i][0]] && (m = D.q[i][1].exec(c.q))) { L = out(b.a[D.q[i][0]], t, c, m, f + ':' + D.q[i][0]); if (L) return L; }
  return out(b.idle, t, c, null, f + ':idle');
};
function reply(id, t) {
  var b = IM.who(id), st = IM.st(id), f = face(id), c, i, L, N, n = S.imc[id] = (S.imc[id] || 0) + 1; c = ctx(id, t);
  /* это уже не игра */
  if (D.real && D.real.test(c.q)) { delete S.imq[f]; btns(id); G.to(function () { line(id, 0, D.realsay); }, 400); return; }
  if (D.dirty && D.dirty.test(c.q)) { G.to(function () { line(id, 0, D.dirtysay); }, 500); return; }
  if (/^\s*iamhere\s*$/i.test(t)) { line(id, 0, T('Presence confirmed.', 'Присутствие подтверждено.')); G.to(function () { PS.go(PS.lr + 'visitors/index.html#you'); }, 1700); return; }
  var he = f === 'bear' || f === 'tapes';
  if (D.yo && D.yo.test(c.q) && PS.callYo) { L = b.yo; if (L && st !== 'off') IM.say(id, vary(f + ':yo', L)); G.to(function () { PS.callYo(PS.sc); if ((S.yo || 0) % 3 === 0) { S.imyo = S.visits; PS.save(); if (he) { IM.set(id, 'idle', 1, 24e4); typing(id, 1); } } }, 3000); return; }
  if (he && st === 'idle') { typing(id, 1); return; }
  if (st === 'off') { G.to(function () { line(id, 0, T('User ' + b.sn + ' is not available.', 'Пользователь ' + b.sn + ' недоступен.')); if (b.late && n % 4 === 0 && !S.flags.calm) G.to(function () { IM.say(id, typeof b.late === 'function' ? b.late(t, c) : vary(f + ':late', b.late)); }, 7000); }, 500); return; }
  if (st === 'away') {
    if (b.find) { L = b.find(t, c, n); if (L) { IM.say(id, L); return; } }
    var k = S.imaw[id] = (S.imaw[id] || 0) + 1; G.to(function () { line(id, 2, T('Auto response: ', 'Автоответ: ') + out(typeof b.away === 'function' ? b.away(c) : b.away || 'brb', t, c, null, f + ':away')); snd('imrcv', { vol: .25 }); }, 700);
    if (b.back && k >= b.back[0]) { S.imaw[id] = 0; G.to(function () { IM.set(id, 'on', 1, 15e5); IM.say(id, vary(f + ':back', typeof b.back[1] === 'function' ? b.back[1](c) : b.back[1])); }, 5200); } return;
  }
  if (b.on) { L = b.on(t, c, n); if (L) { IM.say(id, L); after(id, c); return; } }
  /* он не пишет первым. он отвечает, когда написали не ему */
  if (id === 'danny' && S.imbearq && f === 'danny') { var bq = S.imbearq; delete S.imbearq; if (Date.now() - bq.t < 18e5 && bearok()) { S.imbear = { left: bq.n || PS.ri(3, 5), t: Date.now() }; delete S.imq[f]; IM.wear('danny', 'bear'); var bo = D.b.bear.open, BL = bo[bq.why] || bo.own; IM.say('danny', vary('bear:open:' + bq.why, typeof BL === 'function' ? BL(c) : BL)); return; } }
  N = node(id);
  if (N) {
    for (i = 0; i < (N.opt || []).length; i++) if (N.opt[i][1] && N.opt[i][1].test(c.q)) { choose(id, N, i, t); S.imc[id]--; return; }
    if (N.free) { L = N.free(t, c); if (L) { delete S.imq[f]; btns(id); IM.say(id, L); return; } }
    var q = S.imq[f]; if (++q[1] > 2) { delete S.imq[f]; btns(id); }
  }
  L = IM.find(id, t, c); if (b.slip && c.d >= 2 && Math.random() < .11 && Array.isArray(L)) { var s = S.imu[f + ':slip'] || 0; if (s < b.slip.length) { S.imu[f + ':slip'] = s + 1; L = L.concat([900], b.slip[s]); } }
  if (L) IM.say(id, L, function () { after(id, c); });
}
/* сам заводит следующий разговор, а иногда за клавиатуру садится другой */
function after(id, c) {
  var b = IM.who(id), f = face(id), k, i;
  if (f === 'bear' && S.flags.lastend !== 2) { var B = S.imbear || (S.imbear = { left: 4 }); B.t = Date.now(); if (--B.left <= 0) { G.to(function () { bearout(id, b.bye); }, 2500); } PS.save(); return; }
  if (node(id) || busy[id] || S.flags.calm) return;
  if (id === 'danny' && c.d >= 2 && c.n >= 6 && Math.random() < .1 && !S.flags.three && Date.now() - ((S.imbear && S.imbear.t) || 0) > 9e5) { IM.bear('own'); return; }
  if (!b.next || c.n % 3 !== 0) return; k = S.imk[f] || {}; for (i = 0; i < b.next.length; i++) if (!k[b.next[i]] && b.talk[b.next[i]] && (!b.talk[b.next[i]].on || b.talk[b.next[i]].on(c))) { var nx = b.next[i]; G.to(function () { if (!busy[id] && !node(id) && face(id) === f && IM.st(id) !== 'off') ask(id, nx); }, rand(2600, 5200)); return; }
}
/* два пробела после точки */
function bearok() { return !!(D && D.b.bear) && PS.depth() >= 2 && !S.flags.calm && !S.flags.three && Date.now() - (S.imbearoff || 0) > 864e5; }
IM.bear = function (why, n) { if (!bearok()) return false; if (face('danny') !== 'bear') { S.imbearq = { why: why || 'own', n: n || 0, t: Date.now() }; PS.save(); } return true; };
function bearout(id, L) { if (face(id) !== 'bear') return; IM.say(id, vary('bear:bye', L), function () { delete S.imq.bear; G.to(function () { IM.wear(id, ''); if (IM.st(id) !== 'off') G.to(function () { IM.say(id, vary('danny:after', D.b.danny.after)); }, rand(7000, 14000)); }, 2500); }); }
IM.bearout = function (L) { bearout('danny', L || D.b.bear.bye); };

/* ---------- кнопка внизу ---------- */
function badge() { var e = $('#b-im'), n = Object.keys(S.imn).reduce(function (a, k) { return a + S.imn[k]; }, 0); if (e) e.innerHTML = 'TownTalk' + (n ? ' <b style="color:#c00">(' + n + ')</b>' : ''); }
IM.badge = badge;
/* простое окошко для событий: имя любое, ответа нет */
FX.im = FX.icq = function (sc, who, txt, o) {
  o = o || {}; $$('.icq').forEach(function (x) { x.remove(); });
  var w = PS.win({ sc: sc, title: PS.esc(who) + ' - ' + T('Instant Message', 'Сообщение'), cls: 'imw icq', w: 280, x: innerWidth / PS.z - 300, y: innerHeight / PS.z - 210, snd: 0, btn: [o.b || T('Close', 'Закрыть')], body: '<div class="imt" style="height:70px"><b style="color:#00a">' + PS.esc(who.replace(/ \(.*/, '')) + ':</b> <span class="t0"></span></div>', on: o.on }); $('.t0', w).textContent = txt; snd('imrcv', { vol: .4 }); if (o.ms !== 0) sc.to(function () { if (w.parentNode) w.remove(); }, o.ms || 16000); return w;
};
/* кто-то вошёл, кто-то вышел */
IM.door = function (id, ms) { IM.load().then(function () { if (!id) { snd('doorin', { vol: .3 }); G.to(function () { snd('doorout', { vol: .26 }); }, ms || 3000); return; } IM.set(id, 'on', 0, ms || 3000); G.to(function () { list(); snd('doorout', { vol: .26 }); }, (ms || 3000) + 80); }); };

/* ---------- приходят сами: редко и в точку ---------- */
function free(p) { return !(document.hidden || S.flags.test || S.flesh || !p.name || p.name === 'index' || p.name === 'bagel' || p.zone >= 3 || (S.flags.quiet && Date.now() < S.flags.quiet)); }
function typingNow() { var e = document.activeElement; return e && /INPUT|TEXTAREA/.test(e.tagName) && e.value && e.type !== 'radio'; }
function tick() {
  var p = PS.page || {}, d = PS.depth(), now = Date.now(), i, a; if (!free(p)) return; if (!D) { if (now - T0 > 15000) IM.load(); return; } list();
  if (S.imbear && face('danny') === 'bear' && S.flags.lastend !== 2 && now - S.imbear.t > 2.6e5 && !busy.danny) { delete S.imq.bear; IM.wear('danny', ''); }
  if (typingNow() || Object.keys(busy).some(function (k) { return busy[k] > 0; })) return;
  var c = ctx('danny', ''), since = now - (S.impop || 0), chat = now - (S.imlast || 0), on = (now - pageAt) / 1000, sulk = (S.imun || 0) >= 2 ? 3 : 1; c.on = on; c.since = since; c.fresh = PS.fresh; c.back = PS.back;
  /* звук двери без имени, не чаще раза в пять минут */
  if (now - (S.imdoor || T0) > 3.3e5 && Math.random() < .12) { S.imdoor = now; PS.save(); var F = D.groups[1][1].filter(function (x) { return IM.st(x) === 'off'; }); if (d >= 2 && Math.random() < .5) IM.door('', rand(2500, 60000)); else if (F.length) IM.door(pick(F), rand(9000, 50000)); }
  if (S.flags.calm && !D.calm) return; if (chat < 9e4) return;
  var L = D.auto.filter(function (x) { if (x.id !== 'first' && !S.imryan && !S.imc.danny && !S.flags.calm) return false; if ((S.ima[x.id] || 0) >= (x.max || 1) || d < (x.d || 0) || (x.pg && !x.pg.test(p.name)) || on < (x.sec || 8)) return false; if (since < (x.now ? 15e4 : [54e4, 6e5, 57e4, 54e4, 5e5, 5e5][d] * sulk)) return false; if (S.flags.calm ? !x.calm : x.calm) return false; if (x.who === 'danny' && face('danny') === 'bear') return false; if (IM.st(x.who) === 'away' && !x.wake) return false; try { return !x.on || x.on(c); } catch (e) { return false; } });
  if (!L.length) return; a = L.filter(function (x) { return x.now; })[0]; if (!a) { if (Math.random() > .3) return; var s = L.filter(function (x) { return x.pg; }), P = s.length && Math.random() < .75 ? s : L, t = P.reduce(function (z, x) { return z + (x.w || 1); }, 0) * Math.random(); for (i = 0; i < P.length; i++) if ((t -= P[i].w || 1) <= 0) break; a = P[Math.min(i, P.length - 1)]; }
  fire(a, c);
}
function fire(a, c) {
  S.ima[a.id] = (S.ima[a.id] || 0) + 1; S.impop = Date.now(); S.imun = (S.imun || 0) + 1; PS.save(); c = c || ctx('danny', '');
  if (a.run) { a.run(c); return; } var L = typeof a.say === 'function' ? a.say(c) : a.say; if (!L) return;
  if (IM.st(a.who) === 'away') IM.set(a.who, 'on', 0, 9e5); IM.pop(a.who, L);
}
IM.fire = function (id) { IM.load().then(function () { var a = D.auto.filter(function (x) { return x.id === id; })[0]; if (a) fire(a); }); };
/* ужин в шесть, двадцать минут */
function food() { var o = PS.ohio(), k = o.getMonth() + '.' + o.getDate(), p = PS.page || {}; if (o.getHours() !== 18 || o.getMinutes() > 1 || S.imfood === k || S.flags.calm) return; S.imfood = k; PS.save(); if (free(p) && PS.depth() >= 1) [0, 900, 1800].forEach(function (t) { G.to(function () { A.sfx('knock', { vol: .1, low: 700, dur: .5 }); }, t); }); G.to(list, 3000); }
/* сеть */
var lost = 0; addEventListener('offline', function () { lost = Date.now(); if (!D || S.flags.calm || S.flags.test || S.flesh) return; G.to(function () { if (lost) IM.pop('danny', D.neton); }, 2500); });
addEventListener('online', function () { var t = Date.now() - lost, l = lost; lost = 0; if (!D || !l || S.flags.calm || S.flags.test || S.flesh) return; G.to(function () { IM.pop('danny', t >= 38000 ? (typeof D.netoff === 'function' ? D.netoff(Math.round(t / 1000)) : D.netoff) : D.netquick); }, 3000); });
/* гость сидел в другой комнате */
var hid = 0; document.addEventListener('visibilitychange', function () { if (document.hidden) { hid = Date.now(); return; } if (hid && Date.now() - hid > 9e5) { S.imhid = Date.now(); S.imhidm = Math.round((Date.now() - hid) / 6e4); } hid = 0; });
var enter = PS.enter; PS.enter = function () { enter(); pageAt = Date.now(); if (W.list) list(); };
document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.tt-open')) { e.preventDefault(); IM.open(); } });
document.addEventListener('DOMContentLoaded', function () {
  var b = $('#bar'); if (!b || $('#b-im')) return; var e = PS.el('button', '', 'TownTalk'); e.type = 'button'; e.id = 'b-im'; $('#b-snd').after(e); e.onclick = IM.open; badge();
  /* его предупредили в ответ, и имени никто не оставил */
  if (S.imbearoff && Date.now() - S.imbearoff > 864e5 && !S.imme) { S.imme = 5; PS.save(); G.to(function () { FX.im(G, 'TownTalk', T('You have been warned anonymously. Your warning level is now 5%.', 'На вас анонимно пожаловались. Ваш уровень жалоб: 5%.')); }, 40000); }
  G.iv(tick, 11000); G.iv(food, 20000);
});
})();
