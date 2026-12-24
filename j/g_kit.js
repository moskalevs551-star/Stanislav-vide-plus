/* g_kit.js -- the boring part. every game on this page uses it so I only have to fix things once. static86, 2003
   danny: if you break this you break ALL of them */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, G = PS.g = {}, IMG = {};
S.gm = S.gm || {};
G.rec = function (k) { return S.gm[k] || (S.gm[k] = { n: 0 }); };
G.img = function (n) { var i = IMG[n]; if (!i) { i = IMG[n] = new Image(); i.src = PS.root + 'img/gm/' + n + '.gif'; } return i; };
G.F = { s: '13px Hlv13,Arial', b: 'bold 13px Hlv13,Arial', c: '15px Comic15,"Comic Sans MS"', h: 'bold 24px Comic24,"Comic Sans MS"', m: '13px Cour13,"Courier New"', M: 'bold 16px Cour16,"Courier New"' };
G.load = function (l) {
  var w = l.map(function (n) { var i = G.img(n); return new Promise(function (r) { if (i.complete && i.naturalWidth) return r(); i.addEventListener('load', r); i.addEventListener('error', r); }); });
  if (document.fonts && document.fonts.load) for (var k in G.F) w.push(document.fonts.load(G.F[k], 'Aя1').catch(function () {}));
  return Promise.race([Promise.all(w), PS.wait(5000)]);
};
/* кадр из полоски */
G.spr = function (x, n, i, fw, dx, dy, dw, dh) { var m = G.img(n); if (!m.naturalWidth) return; var h = m.naturalHeight; x.drawImage(m, i * fw, 0, fw, h, dx, dy, dw || fw, dh || h); };
G.txt = function (x, s, px, py, f, col, al, sh) { x.font = G.F[f || 's']; x.textAlign = al || 'left'; x.textBaseline = 'alphabetic'; px = Math.round(px); py = Math.round(py); if (sh !== 0) { x.fillStyle = sh || '#000'; x.fillText(s, px + 1, py + 1); x.fillText(s, px + 2, py + 2); } x.fillStyle = col || '#fff'; x.fillText(s, px, py); };
G.snd = function (n, vol, rate, dur, at) { return A.sfx(n, { vol: vol == null ? .4 : vol, rate: rate || 1, dur: dur, at: at }); };
G.dt = function (y, m, d) { y = PS.pad(y % 100); return PS.ru ? PS.pad(d) + '.' + PS.pad(m) + '.' + y : m + '/' + d + '/' + y; };
G.day = function (t) { var d = new Date(t); return G.dt(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
G.clk = function (s, k) { var m = Math.floor(s / 60), q = s - m * 60; return m + ':' + (q < 10 ? '0' : '') + q.toFixed(k == null ? 1 : k); };
G.me = function () { return PS.name(T('you', 'ты')); };
G.say = function (t, dan) { var e = PS.$('.gk-say'); if (e) { e.className = 'gk-say' + (dan ? ' d' : ''); e.innerHTML = t; } };
/* таблица рекордов: rows [[кто, ..., дата]], me: номер строки гостя */
G.table = function (head, rows, cls) {
  var e = PS.$('#grec'); if (!e) return;
  e.innerHTML = '<table class="gk-rec"><tr>' + head.map(function (h, i) { return '<th' + (i && i < head.length - 1 ? ' class="n"' : '') + '>' + h + '</th>'; }).join('') + '</tr>' + rows.map(function (r) { return '<tr' + (r.me ? ' class="me"' : '') + '>' + r.map(function (v, i) { return '<td class="' + (i === r.length - 1 ? 'dt' : i ? 'n' : '') + '">' + (i ? v : PS.esc(v)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
};
var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* сцена: холст, уровни, пауза, конец. o: { w, h, lv: [...], load: [...], start(g, lv), step(g, dt), draw(g, x), idle(g, x), key(g, code, down), down(g, x, y, e), move, up, hint } */
G.stage = function (sc, o) {
  var root = PS.$('#gk'), g = { st: 'load', lv: 0, t: 0, root: root }, shk = 0, last = 0, lastD = 0, overAt = 0, title = [], K = {};
  var top = PS.el('div'), c = document.createElement('canvas'), say = PS.el('div'); top.className = 'gk-top'; say.className = 'gk-say'; c.width = o.w; c.height = o.h; top.style.width = (o.w + 6) + 'px'; top.style.maxWidth = '100%';
  g.c = c; var x = g.x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  top.innerHTML = '<button type="button" class="gk-r gk-p">' + T('PAUSE', 'ПАУЗА') + '</button>' + (o.lv || []).map(function (l, i) { return '<button type="button" class="gk-l" data-i="' + i + '">' + l + '</button>'; }).join('') + '<span class="gk-sc"></span>';
  root.innerHTML = ''; root.appendChild(top); root.appendChild(c); root.appendChild(say);
  if (say && o.hello) say.innerHTML = o.hello;
  var lv = PS.$$('.gk-l', top), pb = PS.$('.gk-p', top), sb = PS.$('.gk-sc', top);
  g.score = function (t) { if (g._s !== t) { g._s = t; sb.innerHTML = t; } };
  function mark() { lv.forEach(function (b, i) { b.className = 'gk-l' + (i === g.lv ? ' on' : ''); }); pb.disabled = g.st !== 'run' && g.st !== 'pause'; pb.textContent = g.st === 'pause' ? T('GO ON', 'ДАЛЬШЕ') : T('PAUSE', 'ПАУЗА'); }
  g.setLv = function (i) { g.lv = i; if (o.level) o.level(g, i); g.st = 'idle'; mark(); paint(); };
  g.start = function () { if (g.st === 'load') return; A.unlock(); g.t = 0; g.st = 'run'; K = {}; shk = 0; o.start(g, g.lv); mark(); };
  g.over = function (l) { g.st = 'over'; overAt = performance.now(); title = l || []; K = {}; mark(); if (o.end) o.end(g); paint(); };
  g.pause = function () { if (g.st !== 'run' || o.nopause) return; g.st = 'pause'; K = {}; if (o.paused) o.paused(g, 1); mark(); paint(); };
  g.resume = function () { if (g.st !== 'pause') return; g.st = 'run'; last = performance.now(); if (o.paused) o.paused(g, 0); mark(); };
  g.shake = function (n) { if (!calm) shk = Math.max(shk, n); };
  g.key = function (k) { return !!K[k]; };
  function veil(l) { x.fillStyle = 'rgba(0,0,0,.66)'; x.fillRect(0, 0, o.w, o.h); var y = o.h / 2 - (l.length - 1) * 12 - 4; l.forEach(function (s, i) { var h = i === 0; G.txt(x, s, o.w / 2, y + (h ? 0 : 6), h ? 'h' : i === l.length - 1 ? 's' : 'c', h ? '#ff0' : i === l.length - 1 ? '#8cf' : '#fff', 'center'); y += h ? 28 : 21; }); }
  var tap = matchMedia('(pointer:coarse)').matches, go = tap ? T('tap to start', 'нажми, чтобы начать') : T('click or press SPACE', 'клик или пробел');
  function paint() {
    if (sc.dead) return; x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false;
    if (shk > .3) { x.translate(Math.round(PS.rand(-shk, shk)), Math.round(PS.rand(-shk, shk))); }
    if (g.st === 'idle' && o.idle) o.idle(g, x); else if (g.st !== 'load') o.draw(g, x);
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (g.st === 'load') { x.fillStyle = '#000'; x.fillRect(0, 0, o.w, o.h); G.txt(x, T('loading...', 'загрузка...'), o.w / 2, o.h / 2, 's', '#8cf', 'center'); }
    if (g.st === 'idle') veil((o.title ? [].concat(o.title) : ['']).concat([go]));
    if (g.st === 'pause') veil([T('PAUSED', 'ПАУЗА'), go.replace('start', 'go on').replace('начать', 'продолжить')]);
    if (g.st === 'over' && !o.ownover) veil(title.concat([performance.now() - overAt > 700 ? go : ' ']));
  }
  g.paint = paint;
  sc.raf(function (n) {
    var dt = Math.min(.05, (n - last) / 1000); last = n; shk *= .86;
    if (g.st === 'run') { g.t += dt; o.step(g, dt); if (sc.dead) return false; paint(); lastD = n; }
    else if (n - lastD > 90) { lastD = n; if (g.st !== 'pause') paint(); }
  });
  function press() { if (g.st === 'idle' || (g.st === 'over' && performance.now() - overAt > 700)) { g.start(); return true; } if (g.st === 'pause') { g.resume(); return true; } return g.st !== 'run'; }
  g.press = press;
  /* указатель в точках холста */
  function pt(e) { var r = c.getBoundingClientRect(), bw = c.clientLeft * r.width / c.offsetWidth || 0; return [(e.clientX - r.left - bw) / (r.width - 2 * bw) * o.w, (e.clientY - r.top - bw) / (r.height - 2 * bw) * o.h]; }
  sc.on(c, 'pointerdown', function (e) { if (e.button > 0) return; e.preventDefault(); if (press()) return; var p = pt(e); try { c.setPointerCapture(e.pointerId); } catch (q) {} if (o.down) o.down(g, p[0], p[1], e); });
  sc.on(c, 'pointermove', function (e) { if (o.move && (g.st === 'run' || g.st === 'idle')) { var p = pt(e); o.move(g, p[0], p[1], e); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { sc.on(c, n, function (e) { if (o.up) { var p = pt(e); o.up(g, p[0], p[1], e); } }); });
  sc.on(c, 'contextmenu', function (e) { e.preventDefault(); });
  sc.on(document, 'keydown', function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.code;
    if ((k === 'KeyP' || k === 'Escape') && (g.st === 'run' || g.st === 'pause') && !o.nopause) { e.preventDefault(); if (g.st === 'run') g.pause(); else g.resume(); return; }
    if (g.st !== 'run') { if ((k === 'Space' || k === 'Enter') && e.target.tagName !== 'BUTTON' && seen()) { e.preventDefault(); if (!e.repeat) press(); } return; }
    if (/^(Arrow|Space)/.test(k)) e.preventDefault(); if (!K[k] || o.repeat) { K[k] = 1; if (o.key) o.key(g, k, true, e); }
  });
  sc.on(document, 'keyup', function (e) { if (K[e.code]) { K[e.code] = 0; if (o.key) o.key(g, e.code, false, e); } });
  function seen() { var r = c.getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight - 40; }
  sc.on(document, 'visibilitychange', function () { if (document.hidden) g.pause(); }); sc.on(window, 'blur', function () { g.pause(); });
  lv.forEach(function (b) { b.onclick = function () { this.blur(); G.snd('click', .3); g.setLv(+this.dataset.i); }; }); pb.onclick = function () { this.blur(); if (g.st === 'run') g.pause(); else g.resume(); };
  paint(); mark();
  G.load(o.load || []).then(function () { if (sc.dead) return; g.st = 'idle'; if (o.ready) o.ready(g); if (o.level) o.level(g, g.lv); mark(); paint(); });
  return g;
};
/* кнопки под холстом для пальца */
G.pad = function (sc, g, l) {
  var d = PS.el('div'); d.className = 'pad'; l.forEach(function (b) { var q = PS.el('button', '', b[0]); q.type = 'button'; if (b[3]) q.className = 'go'; sc.on(q, 'pointerdown', function (e) { e.preventDefault(); if (g.press && g.press()) return; b[1](); }); if (b[2]) ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { sc.on(q, n, b[2]); }); d.appendChild(q); }); g.root.appendChild(d); return d;
};
/* файлы грузятся вразнобой: кто пришёл раньше, ждёт здесь */
(PS.gq || []).forEach(function (f) { f(); }); PS.gq = [];
})();
