/* walk.js -- goes from photo to photo like myst but free. static86, 11/2003
   danny: arrows = walk. DO NOT walk in it at night. it gets the time from your computer
   ----------------------------------------------------------------------------------
   движок прогулок по фотографиям. карта лежит в w_ИМЯ.js:
   (PS.walks = PS.walks || {}).woods = {      // именно так: файлы грузятся вразнобой
     dir: 'walk/woods/', start: 'road1', step: 'leaves', amb: { crick: .2 }, stamp: '10.26.2003', torch: 0, echo: .1,
     look: { grain: .10, vig: .5, sway: 1, dark: 0 },              // зерно, виньетка, дрожь рук, темнота 0..1
     nodes: { road1: {
       img: 'road1' (или функция g => имя), txt: ['en', 'ru'] (или функция g => [en, ru]), go: { f: 'road2', b: 'gate', l: 'road1l', r: 'road1r' },
       hs: [{ r: [x, y, w, h] доли 0..1, to: 'node' | say: ['en','ru'] | take: 'key' | sfx: 'creak' | run: g => {}, need: 'key', no: ['locked','заперто'], when: g => bool, once: 1 }],
       spr: [{ img: 'far1', x: .5, y: .6, h: .2, a: .8, dim: .5, blur: 1, when: g => bool }],   // вырезка ПРЕДМЕТА из фото (стул, лампа, ботинки). Медведя и людей в кадр не вклеивать никогда
       torch: 1, dark: .4, amb: { hum: .2 }, step: 'gravel', on: g => {} } },
     move: (g, from, to, dir) => {},  tick: (g, sec) => {},  ends: { home: ['en', 'ru'] } }
   страница: <canvas id="walk" data-w="woods" width="480" height="360">, <div id="wtxt">, <div id="winv">, need="walk w_woods", init="walk" */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, $ = PS.$, T = PS.t, rand = PS.rand, ri = PS.ri;
PS.walks = PS.walks || {};
var CUR = { f: 'n-resize', b: 's-resize', l: 'w-resize', r: 'e-resize' };
function say2(v) { return v == null ? '' : typeof v === 'string' ? v : PS.ru ? v[1] : v[0]; }

PS.init.walk = function (sc) {
  var c = $('#walk'); if (!c) return; var name = c.dataset.w, M = PS.walks[name]; if (!M) return;
  var x = c.getContext('2d'), W = c.width, H = c.height, out = $('#wtxt'), inv = $('#winv'), IM = {}, look = M.look || {}, busy = false, last = 0, tr = null, typ = 0, ptr = { x: .5, y: .5, tx: .5, ty: .5, on: false }, kill = [];
  var all = S.walk = S.walk || {}, sv = all[name] = all[name] || { at: M.start, inv: [], f: {}, n: 0, seen: {}, best: 0 };
  if (!M.nodes[sv.at]) sv.at = M.start;

  /* ---- картинки: грузим эту и соседние ---- */
  function img(n) { if (!n) return null; if (IM[n]) return IM[n]; var i = new Image(); i.src = FX.img(M.dir + n + (/\.\w+$/.test(n) ? '' : '.jpg')); IM[n] = i; return i; }
  function val(v) { return typeof v === 'function' ? v(g) : v; }
  function node() { return M.nodes[sv.at]; }
  function near(nd) { var L = []; for (var k in nd.go || {}) L.push(val(nd.go[k])); (nd.hs || []).forEach(function (h) { if (h.to) L.push(val(h.to)); }); L.forEach(function (n) { var q = M.nodes[n]; if (q) { img(val(q.img)); (q.spr || []).forEach(function (s) { img(s.img); }); } }); }

  /* ---- зерно: четыре готовые плитки, меняются по кругу ---- */
  var GR = [0, 1, 2, 3].map(function () { var q = document.createElement('canvas'); q.width = q.height = 160; var y = q.getContext('2d'), d = y.createImageData(160, 160); for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = v; d.data[i + 1] = v * rand(.9, 1); d.data[i + 2] = v; d.data[i + 3] = 255; } y.putImageData(d, 0, 0); return q; });
  var vg = document.createElement('canvas'); vg.width = W; vg.height = H; (function () { var y = vg.getContext('2d'), r = y.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .66), v = look.vig == null ? .5 : look.vig; r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,' + v + ')'); y.fillStyle = r; y.fillRect(0, 0, W, H); })();
  var tc = document.createElement('canvas'); tc.width = W; tc.height = H; var ty = tc.getContext('2d');

  /* ---- один кадр: k приближение, ox сдвиг, lum свет ---- */
  function shot(nd, k, cx, cy, ox, lum, t) {
    var i = img(val(nd.img)); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); if (!i || !i.complete || !i.naturalWidth) return false;
    var sw = look.sway == null ? 1 : look.sway, z = 1.035 * k, dx = Math.sin(t / 1700) * 2.2 * sw + Math.sin(t / 610) * .8 * sw, dy = Math.sin(t / 2300 + 1) * 1.8 * sw + (g.jolt || 0) * rand(-1, 1), w = W * z, h = H * z, X = -(w - W) * cx + dx + ox * W, Y = -(h - H) * cy + dy;
    /* фото любой формы режется по центру под кадр 4:3 */
    var iw = i.naturalWidth, ih = i.naturalHeight, r = Math.max(W / iw, H / ih), cw = W / r, ch = H / r; x.drawImage(i, (iw - cw) / 2, (ih - ch) / 2, cw, ch, X, Y, w, h);
    (nd.spr || []).forEach(function (s) { if (s.when && !s.when(g)) return; var p = img(s.img); if (!p || !p.naturalWidth) return; var ph = (val(s.h) || .3) * h, pw = ph * p.naturalWidth / p.naturalHeight, px = X + val(s.x) * w - pw / 2, py = Y + val(s.y) * h - ph; x.save(); x.globalAlpha = s.a == null ? 1 : val(s.a); x.filter = 'brightness(' + (s.dim == null ? .7 : val(s.dim)) + ')' + (s.blur ? ' blur(' + s.blur + 'px)' : ''); x.drawImage(p, px, py, pw, ph); x.restore(); });
    if (g.over) g.over(x, W, H, t);
    var dk = nd.dark == null ? look.dark || 0 : val(nd.dark), to = nd.torch == null ? M.torch : val(nd.torch); if (g.dead) to = 0;
    if (to || dk) {
      ty.globalCompositeOperation = 'source-over'; ty.clearRect(0, 0, W, H); ty.fillStyle = 'rgba(0,0,4,' + (to ? Math.max(dk, .93) : dk) + ')'; ty.fillRect(0, 0, W, H);
      if (to) { var fl = g.flick && Math.random() < g.flick ? rand(.1, .5) : 1, tx0 = ptr.x * W, ty0 = ptr.y * H, R = H * (typeof to === 'number' && to !== 1 ? to : .46), q = ty.createRadialGradient(tx0, ty0, R * .08, tx0, ty0, R); q.addColorStop(0, 'rgba(0,0,0,' + .97 * fl + ')'); q.addColorStop(.45, 'rgba(0,0,0,' + .72 * fl + ')'); q.addColorStop(1, 'rgba(0,0,0,0)'); ty.globalCompositeOperation = 'destination-out'; ty.fillStyle = q; ty.fillRect(0, 0, W, H); }
      x.drawImage(tc, 0, 0);
    }
    if (lum < 1) { x.fillStyle = 'rgba(0,0,0,' + (1 - lum) + ')'; x.fillRect(0, 0, W, H); }
    x.drawImage(vg, 0, 0); return true;
  }
  function stamp() { if (!M.stamp) return; x.font = 'bold ' + Math.round(H * .042) + 'px Cour13,"Courier New",monospace'; x.textAlign = 'right'; x.fillStyle = 'rgba(255,120,20,.85)'; x.shadowColor = '#f40'; x.shadowBlur = 3; x.fillText(val(M.stamp), W - 12, H - 12); x.shadowBlur = 0; }
  function grain(n) { var a = look.grain == null ? .1 : look.grain; if (!a) return; x.save(); x.globalAlpha = a + (g.bad || 0); x.globalCompositeOperation = 'overlay'; x.fillStyle = x.createPattern(GR[n % 4], 'repeat'); x.translate(-ri(0, 60), -ri(0, 60)); x.fillRect(0, 0, W + 60, H + 60); x.restore(); }

  /* ---- то, что видит карта ---- */
  var g = { s: sv, f: sv.f, sc: sc, map: M, echo: M.echo || 0, flick: 0, jolt: 0, bad: 0, over: null, dead: false,
    has: function (i) { return sv.inv.indexOf(i) >= 0; },
    take: function (i) { if (!g.has(i)) { sv.inv.push(i); bag(); keep(); } }, drop: function (i) { sv.inv = sv.inv.filter(function (q) { return q !== i; }); bag(); keep(); },
    say: function (v, ms) { var s = say2(v), id = ++typ, i = 0; out.textContent = ''; (function k() { if (sc.dead || id !== typ) return; out.textContent = s.slice(0, i += 2); if (i < s.length + 2) sc.to(k, 34); })(); if (ms) sc.to(function () { if (id === typ) out.textContent = ''; }, ms); },
    go: function (to, dir) { move(to, dir || 'f'); }, jump: function (to) { sv.at = to; arrive(''); },
    sfx: function (n, o) { return A.sfx(n, o); }, hold: function (ms) { busy = true; sc.to(function () { busy = false; }, ms); },
    /* погасло на миг, и за это время что-то поменялось */
    blink: function (fn, ms) { busy = true; tr = { t0: performance.now(), d: ms || 700, kind: 'dark', mid: fn }; },
    shake: function (v, ms) { g.jolt = v; sc.to(function () { g.jolt = 0; }, ms || 500); },
    end: function (id) { if (g.dead) return; g.dead = busy = true; PS.flag('walk_' + name, id); (sv.ends = sv.ends || {})[id] = 1; sv.best++; var a = performance.now(), mine = sv; tr = { t0: a, d: 2600, kind: 'out' }; g.quiet(2); sc.to(function () { if (sv !== mine) return; var e = (M.ends || {})[id]; out.innerHTML = '<div class="c">' + PS.esc(say2(e)).replace(/\n/g, '<br>') + '<br><br><button type="button" id="wagain">' + T('walk again', 'пройти ещё раз') + '</button></div>'; $('#wagain').onclick = function () { fresh(); }; }, 2700); keep(); if (M.done) M.done(g, id); },
    quiet: function (s) { for (var n in g.am) A.ambient(n, 0, s || 1); g.am = {}; }, am: {}, img: img, ptr: ptr, cv: c };
  PS.walkg = g;
  function keep() { PS.save(); }
  function bag() { if (inv) inv.innerHTML = sv.inv.map(function (i) { var o = (M.items || {})[i] || {}; return (o.img ? '<img src="' + FX.img(M.dir + o.img) + '" height="40" style="border:2px inset #888;margin:2px" alt="" title="' + PS.esc(say2(o.name) || i) + '">' : '<span class="s" style="border:2px inset #888;padding:2px 6px;margin:2px">' + PS.esc(say2(o.name) || i) + '</span>'); }).join(' '); }
  function fresh() { var e = sv.ends, b = sv.best; sv = all[name] = g.s = { at: M.start, inv: [], f: {}, n: 0, seen: {}, best: b, ends: e }; g.f = sv.f; g.dead = busy = false; tr = null; g.jolt = 0; g.over = null; g.flick = g.bad = 0; g.echo = M.echo || 0; bag(); if (M.reset) M.reset(g); arrive(''); }

  /* ---- звук места и шаги ---- */
  function air(nd) { var want = {}, k, src = [M.amb || {}, nd.amb || {}]; src.forEach(function (o) { for (k in o) want[k] = val(o[k]); }); for (k in g.am) if (!want[k]) A.ambient(k, 0, 1.6); for (k in want) if (want[k]) A.ambient(k, want[k], 1.6); g.am = want; }
  sc.add(function () { g.quiet(.6); });
  function feet(n, nd) {
    var s = (nd && nd.step) || M.step || 'steps', set = Array.isArray(s) ? s : [s], v = M.stepv || .3; for (var i = 0; i < n; i++) (function (i) { sc.to(function () { A.sfx(PS.pick(set), { vol: v * rand(.8, 1.1), rate: rand(.92, 1.08), pan: i % 2 ? .12 : -.12, dur: M.stepd || .45, at: Array.isArray(s) ? 0 : M.stepat ? PS.pick(M.stepat) : 0 }); }, i * 300); })(i);
    /* ты уже остановился. лишний шаг */
    if (!S.flags.calm && Math.random() < g.echo) sc.to(function () { A.sfx(PS.pick(set), { vol: v * .55, rate: .88, pan: rand(-.8, .8), dur: M.stepd || .45, low: 1700, at: Array.isArray(s) ? 0 : M.stepat ? PS.pick(M.stepat) : 0 }); if (M.heard) M.heard(g); }, n * 300 + ri(420, 900));
  }

  /* ---- ходьба ---- */
  function move(to, dir, at) {
    if (busy || g.dead) return; to = val(to); if (!to || !M.nodes[to]) return; var from = sv.at, nd = node(); busy = true; g.last = dir; var turn = dir === 'l' || dir === 'r'; if (!turn) feet(M.steps || 2, nd);
    tr = { t0: performance.now(), d: turn ? 420 : 760, kind: turn ? 'turn' : 'walk', dir: dir, from: nd, cx: at ? at[0] : .5, cy: at ? at[1] : .55, mid: function () { sv.at = to; if (!turn) { sv.n++; g.echo = Math.min(.55, g.echo + .008); } if (M.move) M.move(g, from, to, dir); arrive(from); } }; img(val(M.nodes[to].img));
  }
  function arrive(from) { var nd = node(), first = !sv.seen[sv.at]; sv.seen[sv.at] = (sv.seen[sv.at] || 0) + 1; air(nd); near(nd); var s = say2(val(nd.txt)); if (s) g.say(s); else { typ++; out.textContent = ''; } if (nd.on) nd.on(g, from, first); keep(); cursor(); }
  function dirAt(px, py) { var go = node().go || {}; if (px < .17 && go.l) return 'l'; if (px > .83 && go.r) return 'r'; if (py > .86 && go.b) return 'b'; return go.f ? 'f' : go.b && py > .7 ? 'b' : null; }
  function hot(px, py) { return (node().hs || []).filter(function (h) { return !(h.when && !h.when(g)) && !(h.once && sv.f['h_' + sv.at + (node().hs.indexOf(h))]) && px >= h.r[0] && px <= h.r[0] + h.r[2] && py >= h.r[1] && py <= h.r[1] + h.r[3]; })[0]; }
  function touch(h, px, py) {
    if (h.need && !g.has(h.need)) { A.sfx(h.nosfx || 'handle', { vol: .3 }); g.say(h.no || ['locked', 'заперто']); return; }
    if (h.once) sv.f['h_' + sv.at + node().hs.indexOf(h)] = 1; if (h.sfx) A.sfx(h.sfx, { vol: h.vol || .4 }); if (h.take) g.take(h.take); if (h.say) g.say(val(h.say)); if (h.run) h.run(g); if (h.to) move(h.to, h.dir || 'f', [px, py]); keep(); cursor();
  }
  function act(px, py) { if (busy || g.dead) return; var h = hot(px, py); if (h) { touch(h, px, py); return; } var d = dirAt(px, py); if (d) move(node().go[d], d, d === 'f' ? [px, Math.max(.4, py)] : null); }
  function cursor() { if (g.dead) { c.style.cursor = 'default'; return; } var h = hot(ptr.tx, ptr.ty), d = dirAt(ptr.tx, ptr.ty); c.style.cursor = h ? 'pointer' : d ? CUR[d] : 'default'; PS.$$('button[data-d]', pad).forEach(function (b) { b.disabled = !(node().go || {})[b.dataset.d]; }); }
  function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }

  /* ---- управление: мышь, стрелки, палец ---- */
  var pad = PS.el('div'); pad.className = 'pad'; pad.innerHTML = '<button type="button" data-d="l">&#9668;</button><button type="button" data-d="f">&#9650;</button><button type="button" data-d="b">&#9660;</button><button type="button" data-d="r">&#9658;</button>'; c.parentNode.insertBefore(pad, c.nextSibling);
  PS.$$('button', pad).forEach(function (b) { sc.on(b, 'click', function () { var q = (node().go || {})[b.dataset.d]; if (q) move(q, b.dataset.d); }); });
  c.style.touchAction = 'none'; var dn = null;
  sc.on(c, 'pointermove', function (e) { var p = pos(e); ptr.tx = p[0]; ptr.ty = p[1]; ptr.on = true; if (!busy) cursor(); });
  sc.on(c, 'pointerdown', function (e) { var p = pos(e); ptr.tx = p[0]; ptr.ty = p[1]; dn = { x: e.clientX, y: e.clientY, t: Date.now() }; if (e.pointerType !== 'mouse') try { c.setPointerCapture(e.pointerId); } catch (q) {} });
  sc.on(c, 'pointerup', function (e) { if (!dn) return; var far = Math.hypot(e.clientX - dn.x, e.clientY - dn.y); if (far < 12 && Date.now() - dn.t < 700) { var p = pos(e); act(p[0], p[1]); } dn = null; });
  sc.on(document, 'keydown', function (e) { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; var d = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }[e.code]; if (!d) return; if (/Arrow/.test(e.code)) e.preventDefault(); if (e.repeat) return; var q = (node().go || {})[d]; if (q) move(q, d); });

  /* ---- кадры: 15 в секунду, больше дешёвая камера и не умеет ---- */
  var n = 0, sec = performance.now();
  sc.raf(function (t) {
    if (t - last < 64) return; last = t; n++; ptr.x += (ptr.tx - ptr.x) * .3; ptr.y += (ptr.ty - ptr.y) * .3; if (M.tick && t - sec > 1000) { sec = t; if (!busy) M.tick(g, sv.sec = (sv.sec || 0) + 1); }
    if (tr) {
      var k = Math.min(1, (t - tr.t0) / tr.d), h = tr.kind;
      if (h === 'walk') { var half = k < .62; if (half) { var q = k / .62, bob = Math.sin(q * Math.PI * 2) * .012, back = tr.dir === 'b'; shot(tr.from, back ? 1 : 1 + q * .34, tr.cx, Math.max(0, Math.min(1, tr.cy + bob)), 0, 1 - Math.pow(q, 2.2), t); } else { if (tr.mid) { tr.mid(); tr.mid = null; } var u = (k - .62) / .38; shot(node(), 1 + (1 - u) * .03, .5, .5, 0, .1 + .9 * u, t); } }
      else if (h === 'turn') { var s = tr.dir === 'l' ? 1 : -1; if (k < .5) shot(tr.from, 1, .5, .5, s * k * 1.7, 1 - k * 1.2, t); else { if (tr.mid) { tr.mid(); tr.mid = null; } shot(node(), 1, .5, .5, -s * (1 - k) * 1.1, .4 + k * .6, t); } }
      else if (h === 'dark') { if (k > .4 && tr.mid) { tr.mid(); tr.mid = null; } shot(node(), 1, .5, .5, 0, k < .3 ? 1 - k / .3 : k < .6 ? 0 : (k - .6) / .4, t); }
      else if (h === 'out') shot(node(), 1 + k * .08, .5, .5, 0, 1 - k, t);
      if (k >= 1 && !(tr && tr.t0 > t)) { if (h !== 'out') { tr = null; busy = false; cursor(); } }
    } else shot(node(), 1, .5, .5, 0, 1, t);
    if (!(g.dead && tr && t - tr.t0 > tr.d)) { stamp(); grain(n); }
  });
  bag(); if (M.reset) M.reset(g, 1); arrive('');
  var rs = $('#wreset'); if (rs) rs.onclick = function (e) { e.preventDefault(); fresh(); };
};
})();
