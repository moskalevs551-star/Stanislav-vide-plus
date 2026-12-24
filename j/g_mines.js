/* g_mines.js -- Minesweeper. copied by eye from Windows 98 with the Magnifier open. static86, 9/2002
   beginner is 9x9 with 12 because danny wanted 12. all the rest is exactly like theirs. */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, G = PS.g, T = PS.t;
var LV = [{ w: 9, h: 9, m: 12 }, { w: 16, h: 16, m: 42 }, { w: 30, h: 16, m: 97 }];
var NM = [T('Beginner', 'Новичок'), T('Intermediate', 'Любитель'), T('Expert', 'Профессионал')];
/* цифры, флажок и мина по клеточкам */
var DG = {
  1: ['....##', '...###', '..####', '.#####', '...###', '...###', '...###', '...###', '.#######', '.#######'],
  2: ['.########', '##########', '###...####', '......####', '....#####', '..#####', '#####', '####', '##########', '##########'],
  3: ['#########', '##########', '.......###', '.......###', '..#######', '..#######', '.......###', '.......###', '##########', '#########'],
  4: ['...###.###', '...###.###', '..###..###', '..###..###', '.#########', '##########', '.......###', '.......###', '.......###', '.......###'],
  5: ['##########', '##########', '###', '###', '#########', '##########', '.......###', '.......###', '##########', '#########'],
  6: ['.########', '#########', '###', '###', '#########', '##########', '###....###', '###....###', '##########', '.########'],
  7: ['##########', '##########', '.......###', '.......###', '......###', '......###', '.....###', '.....###', '....###', '....###'],
  8: ['.########', '##########', '###....###', '###....###', '.########', '.########', '###....###', '###....###', '##########', '.########']
};
var DC = ['', '#0000ff', '#008000', '#ff0000', '#000080', '#800000', '#008080', '#000000', '#808080'];
var FL = ['.....rr', '...rrrr', '..rrrrr', '...rrrr', '.....rr', '......k', '......k', '....kkkk', '..kkkkkkkk', '..kkkkkkkk'];
var MN = ['......#......', '......#......', '..#.#####.#..', '...#######...', '..##ww#####..', '..##ww#####..', '#############', '..#########..', '..#########..', '...#######...', '..#.#####.#..', '......#......', '......#......'];
var QM = ['.####', '##..##', '##..##', '...##', '..##', '..##', '', '..##', '..##'];
var SG = [0x77, 0x24, 0x5d, 0x6d, 0x2e, 0x6b, 0x7b, 0x25, 0x7f, 0x6f];
PS.init.g_mines = function (sc) {
  var root = PS.$('#gk'), R = G.rec('mines'), lv = R.lv || 0, L, W, H, cell, st, t, tm, flags, first, down = null, both = false, face = 3, c, x, Z = 1, flagMode = false, box, marks = true, openT = 0, mine = 0, ended = false, hold = 0;
  R.b = R.b || {}; R.o = R.o || [];
  var narrow = innerWidth < 780;
  /* окно как в виндах: заголовок, меню, поле */
  box = PS.el('div', 'display:inline-block;background:#c0c0c0;border:2px outset #fff;padding:1px;color:#000;text-align:left;position:relative;-webkit-user-select:none;user-select:none;max-width:100%;box-sizing:border-box');
  box.innerHTML = '<div style="background:#000080;color:#fff;font:bold 13px Hlv13,Arial;line-height:16px;padding:1px 3px;height:16px;white-space:nowrap;overflow:hidden"><canvas width="16" height="16" class="mi" style="display:inline;border:0;background:none;vertical-align:top;margin:0 3px 0 0"></canvas>' + T('Minesweeper', 'Сапёр') + '</div><div class="mm" style="font:13px Hlv13,Arial;line-height:18px;cursor:default"><span data-m="g" style="padding:2px 6px"><u>' + T('G</u>ame', 'И</u>гра') + '</span><span data-m="h" style="padding:2px 6px"><u>' + T('H</u>elp', 'С</u>правка') + '</span></div>';
  c = document.createElement('canvas'); c.style.border = '0'; c.style.background = '#c0c0c0'; box.appendChild(c); x = c.getContext('2d'); root.innerHTML = ''; root.appendChild(box);
  var say = PS.el('div'); say.className = 'gk-say'; root.appendChild(say);
  function bev(X, Y, w, h, n, up) { for (var i = 0; i < n; i++) { x.fillStyle = up ? '#fff' : '#808080'; x.fillRect(X + i, Y + i, w - 2 * i - 1, 1); x.fillRect(X + i, Y + i, 1, h - 2 * i - 1); x.fillStyle = up ? '#808080' : '#fff'; x.fillRect(X + i + 1, Y + h - 1 - i, w - 2 * i - 1, 1); x.fillRect(X + w - 1 - i, Y + i + 1, 1, h - 2 * i - 1); } }
  function art(a, X, Y, col) { for (var j = 0; j < a.length; j++) for (var i = 0; i < a[j].length; i++) { var p = a[j][i]; if (p === '.') continue; x.fillStyle = col && p === '#' ? col : p === 'r' ? '#f00' : p === 'w' ? '#fff' : '#000'; x.fillRect(X + i, Y + j, 1, 1); } }
  function led(n, X, Y) {
    x.fillStyle = '#000'; x.fillRect(X, Y, 39, 23); n = Math.max(-99, Math.min(999, n)); var s = n < 0 ? '-' + PS.pad(-n) : PS.pad(n, 3), X0, Y0 = Y + 1, on;
    function px(a, b) { if (on || (a + b) % 2) x.fillRect(X0 + a, Y0 + b, 1, 1); }
    for (var k = 0; k < 3; k++) {
      var b = s[k] === '-' ? 8 : SG[+s[k]]; X0 = X + k * 13 + 1;
      for (var g = 0; g < 7; g++) { on = b >> g & 1; x.fillStyle = on ? '#f00' : '#700'; for (var q = 0; q < 3; q++) { if (g === 3) { for (var i = q === 1 ? 1 : 2; i < (q === 1 ? 10 : 9); i++) px(i, 9 + q); } else for (i = 1 + q; i < 10 - q; i++) { if (g === 0) px(i, q); else if (g === 6) px(i, 20 - q); else px(g === 1 || g === 4 ? q : 10 - q, i + (g > 3 ? 10 : 0)); } } }
    }
  }
  function id(i, j) { return j * W + i; }
  function near(k, f) { var i = k % W, j = (k - i) / W; for (var b = -1; b < 2; b++) for (var a = -1; a < 2; a++) if ((a || b) && i + a >= 0 && j + b >= 0 && i + a < W && j + b < H) f(id(i + a, j + b)); }
  function reset(n) {
    if (n != null) { lv = n; R.lv = n; PS.save(); } L = LV[lv]; W = L.w; H = L.h; if (lv === 2 && narrow) { W = 16; H = 30; }
    cell = []; for (var i = 0; i < W * H; i++) cell.push({ m: 0, o: 0, f: 0, n: 0 }); st = 'new'; tm = 0; t = 0; flags = 0; first = true; face = 3; down = null; both = false; ended = false; openT = 0; mine = 0;
    c.width = W * 16 + 20; c.height = H * 16 + 63; Z = narrow ? Math.min(3, Math.max(1, (Math.min(innerWidth, 480) - 26) / c.width)) : lv === 0 ? 2 : lv === 1 ? 1.5 : 1; c.style.width = Math.floor(c.width * Z) + 'px'; c.style.height = Math.floor(c.height * Z) + 'px'; c.style.maxWidth = '100%'; say.innerHTML = ''; draw();
  }
  function lay(safe) {   /* первая клетка никогда не мина, как у них */
    var k = 0; while (k < L.m) { var q = Math.floor(Math.random() * W * H); if (!cell[q].m && q !== safe) { cell[q].m = 1; k++; } }
    cell.forEach(function (v, i) { v.n = 0; near(i, function (j) { if (cell[j].m) v.n++; }); });
  }
  function pressed(k) { if (!down || st === 'won' || st === 'lost') return false; if (k === down.k) return !cell[k].f || cell[k].f === 2; if (!both) return false; var r = false; near(down.k, function (j) { if (j === k) r = !cell[k].f || cell[k].f === 2; }); return r; }
  function draw() {
    var w = c.width, h = c.height; x.imageSmoothingEnabled = false; x.fillStyle = '#c0c0c0'; x.fillRect(0, 0, w, h); bev(0, 0, w, h, 3, true); bev(9, 9, w - 18, 37, 2, false); bev(9, 52, w - 18, H * 16 + 6, 3, false);
    var cnt = st === 'won' ? 1 : L.m - flags; bev(15, 15, 41, 25, 1, false); led(cnt, 16, 16); bev(w - 57, 15, 41, 25, 1, false); led(Math.min(999, Math.floor(tm)), w - 56, 16);
    var fx = Math.floor(w / 2) - 13; G.spr(x, 'faces', down && down.face ? 3 : face, 27, fx, 14); if (down && down.face) { x.fillStyle = '#808080'; x.fillRect(fx, 14, 26, 1); x.fillRect(fx, 14, 1, 26); }
    for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
      var k = id(i, j), v = cell[k], X = 12 + i * 16, Y = 55 + j * 16;
      if (v.o || pressed(k)) {
        x.fillStyle = v.boom ? '#f00' : '#c0c0c0'; x.fillRect(X, Y, 16, 16); x.fillStyle = '#808080'; x.fillRect(X, Y, 16, 1); x.fillRect(X, Y, 1, 16);
        if (v.o) { if (v.m || v.x) { art(MN, X + 2, Y + 2); if (v.x) { x.fillStyle = '#f00'; for (var q = 0; q < 13; q++) { x.fillRect(X + 2 + q, Y + 2 + q, 2, 1); x.fillRect(X + 14 - q, Y + 2 + q, 2, 1); } } } else if (v.n) art(DG[v.n], X + 3 + (v.n === 1 ? 1 : 0), Y + 3, DC[v.n]); } else if (v.f === 2) art(QM, X + 5, Y + 4);
      } else { x.fillStyle = '#c0c0c0'; x.fillRect(X, Y, 16, 16); bev(X, Y, 16, 16, 2, true); if (v.f === 1) art(FL, X + 3, Y + 3); else if (v.f === 2) art(QM, X + 5, Y + 4); }
    }
  }
  function open(k) {
    var v = cell[k]; if (v.o || v.f === 1) return; if (first) { first = false; lay(k); st = 'run'; tm = 1; t = performance.now(); }
    if (v.m) { v.boom = 1; return lose(); }
    var q = [k]; while (q.length) { var a = q.pop(), b = cell[a]; if (b.o || b.f === 1) continue; b.o = 1; b.f = 0; if (!b.n) near(a, function (j) { if (!cell[j].o && !cell[j].m) q.push(j); }); }
    var left = 0; cell.forEach(function (b) { if (!b.o && !b.m) left++; }); if (!left) win(); else G.snd('click', .16, 1.3);
  }
  function chord(k) { var v = cell[k]; if (!v.o || !v.n) return; var f = 0; near(k, function (j) { if (cell[j].f === 1) f++; }); if (f !== v.n) return; near(k, function (j) { if (st === 'run') open(j); }); }
  function flag(k) { var v = cell[k]; if (v.o || st === 'won' || st === 'lost') return; if (v.f === 1) flags--; v.f = v.f === 0 ? 1 : v.f === 1 && marks ? 2 : 0; if (v.f === 1) flags++; G.snd('key', .12, 1.5, .12); draw(); }
  function lose() { st = 'lost'; face = 0; cell.forEach(function (v) { if (v.m && v.f !== 1) v.o = 1; if (!v.m && v.f === 1) { v.o = 1; v.x = 1; } }); G.snd('boom', .4, 1.2, 1.6); R.n++; PS.save(); draw(); }
  function win() {
    st = 'won'; face = 2; flags = L.m; cell.forEach(function (v) { if (v.m) v.f = 1; }); R.n++; PS.save(); draw(); G.snd('ding', .3, 1.5); var at = Math.min(999, Math.floor(tm)), t0 = Date.now() - at * 1000, was = cell, lv0 = lv;
    sc.to(function () {
      if (st !== 'won' || was !== cell) return; var w = PS.every(sc, { w: ['the minesweeper board', 'поле сапёра'], title: T('Minesweeper', 'Сапёр'), pre: '@@', cb: function (v) {
        if (v === false) { if (was === cell) { ended = false; mine = t0; } R.o.unshift({ l: lv0, t: t0, n: LV[lv0].m - 1 }); R.o = R.o.slice(0, 5); PS.save(); face = 3; draw(); board(); return; }
        if (was === cell) ended = true; var b = R.b[lv0]; if (!b || at < b.t) { R.b[lv0] = { t: at, d: Date.now() }; best(); } PS.save(); board();
      } }); var b = PS.$('.bd', w); b.innerHTML = b.innerHTML.replace(/@@(<br>)*/, (L.m - 1) + T(' found.&nbsp; ', ' найдено.&nbsp; '));
    }, 420);
  }
  function best() {
    var rows = LV.map(function (l, i) { var b = R.b[i]; return '<tr><td style="padding:2px 10px 2px 0">' + NM[i] + ':</td><td style="padding:2px 10px 2px 0">' + (b ? b.t : 999) + T(' seconds', ' сек.') + '</td><td>' + (b ? PS.esc(G.me()) : T('Anonymous', 'Аноним')) + '</td></tr>'; }).join('');
    PS.win({ sc: sc, title: T('Fastest Mine Sweepers', 'Чемпионы по категориям'), w: 300, snd: 0, body: '<table>' + rows + '</table>', btn: [T('Reset Scores', 'Сброс результатов'), 'OK'], press: function (i, w) { if (i === 0) { R.b = {}; PS.save(); w.close(); best(); return false; } } });
  }
  /* список рая. часы у открытых партий идут */
  var OPEN = [[0, 2002, 9, 14, 21, 12, 88], [1, 2002, 11, 2, 23, 40, 301], [0, 2003, 1, 18, 20, 5, 71], [0, 2003, 3, 9, 22, 47, 64], [2, 2003, 5, 24, 1, 16, 840], [1, 2003, 8, 30, 22, 31, 266], [0, 2003, 10, 19, 23, 52, 59]];
  function run(ms) { var s = Math.floor(ms / 1000); return (s >= 86400 ? Math.floor(s / 86400) + T('d ', ' д ') : '') + PS.pad(Math.floor(s / 3600) % 24) + ':' + PS.pad(Math.floor(s / 60) % 60) + ':' + PS.pad(s % 60); }
  function board() {
    var e = PS.$('#grec'); if (!e) return; var L2 = OPEN.map(function (o) { return { who: 'static86', l: o[0], n: LV[o[0]].m - 1, d: G.dt(o[1], o[2], o[3]), t: Date.UTC(o[1], o[2] - 1, o[3], o[4] + 5, o[5]) - o[6] * 1000 }; }).concat(R.o.map(function (o) { return { me: 1, who: G.me(), l: o.l, n: o.n, d: G.day(o.t), t: o.t }; }));
    var done = LV.map(function (l, i) { return R.b[i] && { me: 1, who: G.me(), l: i, n: l.m - 1, d: G.day(R.b[i].d), s: R.b[i].t }; }).filter(Boolean);
    e.innerHTML = '<table class="gk-rec"><tr><th>' + T('who', 'кто') + '</th><th>' + T('board', 'поле') + '</th><th class="n">' + T('found', 'найдено') + '</th><th class="n">' + T('time', 'время') + '</th></tr>' + done.concat(L2).map(function (r) { return '<tr' + (r.me ? ' class="me"' : '') + '><td>' + PS.esc(r.who) + '</td><td>' + T(['beginner', 'intermed.', 'expert'], ['новичок', 'любитель', 'профи'])[r.l] + '</td><td class="n">' + r.n + '</td><td class="n"' + (r.t ? ' data-t="' + r.t + '"' : '') + '>' + (r.t ? run(Date.now() - r.t) : r.s + T(' sec', ' сек')) + '</td></tr>'; }).join('') + '</table>';
  }
  sc.iv(function () { PS.$$('#grec [data-t]').forEach(function (d) { d.textContent = run(Date.now() - d.dataset.t); }); }, 1000);
  /* часы. после «нет» не останавливаются */
  sc.iv(function () { if (document.hidden && st === 'run') { t = performance.now(); return; } var n = performance.now(); if (st === 'run') { tm = Math.min(999, tm + Math.min(1.2, (n - t) / 1000)); t = n; draw(); } else if (st === 'won' && !ended) { if (mine) tm = Math.min(999, (Date.now() - mine) / 1000); draw(); } }, 250);
  /* мышь и палец */
  function pt(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.width, (e.clientY - r.top) / r.height * c.height]; }
  function hit(e) { var p = pt(e), i = Math.floor((p[0] - 12) / 16), j = Math.floor((p[1] - 55) / 16), f = Math.floor(c.width / 2) - 13; if (p[1] > 12 && p[1] < 42 && p[0] > f - 2 && p[0] < f + 29) return { face: 1, k: -1 }; return i >= 0 && j >= 0 && i < W && j < H ? { k: id(i, j) } : null; }
  function live() { return st === 'new' || st === 'run'; }
  sc.on(c, 'contextmenu', function (e) { e.preventDefault(); });
  sc.on(c, 'pointerdown', function (e) {
    e.preventDefault(); shut(); var h = hit(e); if (!h) return; try { c.setPointerCapture(e.pointerId); } catch (q) {}
    if (h.face) { down = h; draw(); return; } if (!live()) return;
    if (e.button === 2) { if (down) { both = true; draw(); return; } flag(h.k); return; }
    down = h; both = e.button === 1 || !!(e.buttons & 2); face = 1; draw();
    if (e.pointerType !== 'mouse') { hold = 0; var me = down; sc.to(function () { if (down === me && !hold) { hold = 1; down = null; face = 3; flag(me.k); if (navigator.vibrate) try { navigator.vibrate(30); } catch (q) {} } }, 380); }
  });
  sc.on(c, 'pointermove', function (e) { if (!down || down.face) return; if (e.buttons === 3 && !both) { both = true; draw(); } var h = hit(e); if ((h ? h.k : -1) === down.k) return; down = h && !h.face ? { k: h.k, mv: 1 } : { k: -1, mv: 1 }; draw(); });
  sc.on(c, 'pointerup', function (e) {
    if (hold) { hold = 0; down = null; draw(); return; } if (!down) return; var h = hit(e), d = down, b = both; down = null; both = false;
    if (d.face) { if (h && h.face) { G.snd('click', .3); reset(); } draw(); return; } face = 3; if (!live()) return draw();
    if (h && h.k >= 0 && h.k === d.k) { if (b || (cell[h.k].o && (e.pointerType !== 'mouse' || e.detail > 1))) chord(h.k); else if (flagMode && !cell[h.k].o) flag(h.k); else open(h.k); } draw();
  });
  sc.on(c, 'dblclick', function (e) { var h = hit(e); if (h && h.k >= 0 && live()) { chord(h.k); draw(); } });
  sc.on(c, 'pointercancel', function () { down = null; both = false; if (live()) face = 3; draw(); });
  sc.on(document, 'keydown', function (e) { if (e.code === 'F2') { e.preventDefault(); reset(); } });
  /* меню */
  var menu = null; function shut() { if (menu) { menu.remove(); menu = null; } }
  function drop(at, l) {
    shut(); menu = PS.el('div', 'position:absolute;z-index:5;background:#c0c0c0;border:2px outset #fff;padding:2px;font:13px Hlv13,Arial;line-height:19px;min-width:150px;left:' + at + 'px;top:36px'); l.forEach(function (i) { if (!i) { menu.appendChild(PS.el('div', 'border-top:1px solid #808080;border-bottom:1px solid #fff;margin:3px 1px')); return; } var d = PS.el('div', 'padding:' + (narrow ? 6 : 0) + 'px 8px;white-space:nowrap;cursor:default', '<span style="display:inline-block;width:14px">' + (i[2] ? '&#8226;' : '') + '</span>' + i[0]); d.onmouseenter = function () { d.style.background = '#000080'; d.style.color = '#fff'; }; d.onmouseleave = function () { d.style.background = ''; d.style.color = ''; }; d.onclick = function () { shut(); i[1](); }; menu.appendChild(d); }); box.appendChild(menu);
  }
  sc.on(PS.$('.mm', box), 'click', function (e) {
    var m = e.target.closest('[data-m]'); if (!m) return shut(); if (menu) return shut();
    if (m.dataset.m === 'g') drop(2, [[T('New&nbsp;&nbsp;&nbsp;&nbsp;F2', 'Новая игра&nbsp;&nbsp;&nbsp;F2'), function () { reset(); }], 0].concat(NM.map(function (n, i) { return [n, function () { reset(i); }, i === lv]; }), [0, [T('Marks (?)', 'Метки (?)'), function () { marks = !marks; }, marks], 0, [T('Best Times...', 'Чемпионы...'), best]]));
    else drop(50, [[T('How to Play', 'Как играть'), function () { PS.win({ sc: sc, title: T('Minesweeper Help', 'Справка: Сапёр'), icon: 'info', w: 330, body: T('A number says how many mines touch that square. Left click opens, right click puts a flag. On a phone: tap to open, hold to flag.', 'Число говорит, сколько мин вокруг клетки. Левая кнопка открывает, правая ставит флажок. На телефоне: нажать, чтобы открыть, подержать, чтобы поставить флажок.') }); }], [T('About Minesweeper', 'О программе'), function () { PS.win({ sc: sc, title: T('About Minesweeper', 'О программе'), w: 300, body: T('Minesweeper<br>JavaScript version by static86<br>looks like theirs, works like theirs. I timed it.', 'Сапёр<br>версия на JavaScript, автор static86<br>выглядит как у них, работает как у них. Я засекал.') }); }]]);
  });
  sc.on(document, 'pointerdown', function (e) { if (menu && !box.contains(e.target)) shut(); });
  if (matchMedia('(pointer:coarse)').matches) { var pad = PS.el('div', '', ''); pad.className = 'pad'; var fb = PS.el('button', 'flex:0 1 190px', ''); fb.type = 'button'; fb.className = 'go'; var ft = function () { fb.innerHTML = flagMode ? T('TAP = FLAG', 'НАЖАТЬ = ФЛАЖОК') : T('TAP = OPEN', 'НАЖАТЬ = ОТКРЫТЬ'); fb.style.background = flagMode ? '#ff8' : ''; }; ft(); fb.onclick = function () { flagMode = !flagMode; ft(); }; pad.appendChild(fb); root.appendChild(pad); }
  var ic = PS.$('.mi', box).getContext('2d'); reset(lv); board();
  G.load(['faces']).then(function () { if (sc.dead) return; var y = x; x = ic; x.fillStyle = '#c0c0c0'; x.fillRect(0, 0, 16, 16); art(MN, 1, 2); x = y; draw(); });
  G.minesTest = { cells: function () { return cell; }, st: function () { return st; }, open: function (k) { open(k); draw(); }, first: function () { return first; } };
};
});
