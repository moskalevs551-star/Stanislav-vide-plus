/* fx.js -- всякие эффекты. static86, 10/2003
   половину функций тут писал не я. стиль мой. даты стоят будущие. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx = {}, R = PS.root;
function I(p) { return R + 'img/' + p; }
FX.img = I;
/* ---------- слои ---------- */
FX.layer = function (sc, css, html) { var e = PS.el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:9700;' + (css || ''), html || ''); return sc.node(e); };
/* текстовые узлы страницы, которые видно и можно тихо подменить */
FX.texts = function (min, root) {
  var w = document.createTreeWalker(root || PS.$('#page'), NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return n.nodeValue.trim().length >= (min || 3) && p && !/^(SCRIPT|STYLE|TEXTAREA|OPTION|BUTTON)$/.test(p.tagName) && !p.closest('[data-nofx]') ? 1 : 2; } }), a = [], n;
  while ((n = w.nextNode())) a.push(n); return a;
};
FX.visible = function (el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
FX.seenNode = function (min) { return PS.pick(FX.texts(min).filter(function (n) { return FX.visible(n.parentNode); })); };
FX.swap = function (re, to) { var h = FX.texts(2).filter(function (n) { return re.test(n.nodeValue); }); if (!h.length) return null; var n = PS.pick(h), o = n.nodeValue; n.nodeValue = o.replace(re, to); return { n: n, o: o }; };
FX.type = function (sc, el, txt, cps, done) { var i = 0; (function s() { if (sc.dead) return; el.textContent = txt.slice(0, i++); if (i <= txt.length) sc.to(s, 1000 / (cps || 14) * PS.rand(.5, 1.7)); else if (done) done(); })(); };
FX.erase = function (sc, n, cps, done) { (function s() { if (sc.dead) return; n.nodeValue = n.nodeValue.slice(0, -1); if (n.nodeValue.length) sc.to(s, 1000 / (cps || 30)); else if (done) done(); })(); };
/* ---------- помехи: мало пикселей, 15 кадров в секунду, без мельтешения ---------- */
FX.noise = function (sc, o) {
  o = o || {}; var c = PS.el('canvas', 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:' + (o.z || 9690) + ';pointer-events:none;image-rendering:auto;opacity:' + (o.a || .2) + ';mix-blend-mode:' + (o.mix || 'screen')); c.width = 200; c.height = 140; sc.node(c, o.p);
  var x = c.getContext('2d'), d = x.createImageData(200, 140), t = 0; sc.raf(function (n) { if (n - t < 66) return; t = n; for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); });
  if (o.ms) sc.to(function () { c.remove(); }, o.ms); return c;
};
/* экран погас, как старый монитор */
FX.crtoff = function (sc, done) {
  var p = PS.$('#page'); A.sfx('crtoff', { vol: .5 }); var a = p.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(1,.006)', filter: 'brightness(4)', offset: .6 }, { transform: 'scale(0,.004)', filter: 'brightness(6)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' }); sc.add(function () { a.cancel(); });
  sc.to(function () { if (done) done(function () { a.cancel(); A.sfx('crton', { vol: .4 }); p.animate([{ transform: 'scale(1,.01)', filter: 'brightness(3)' }, { transform: 'none', filter: 'brightness(1)' }], { duration: 300 }); }); }, 430);
};
/* курсор второго посетителя */
FX.cursor = function (sc, x, y) { var c = PS.el('img', 'position:fixed;z-index:9650;pointer-events:none;width:12px;height:19px;left:' + x + 'px;top:' + y + 'px;transition:left .9s cubic-bezier(.3,.1,.3,1),top .9s cubic-bezier(.4,0,.3,1)'); c.src = I('d/cur.gif'); sc.node(c); c.go = function (nx, ny, ms) { c.style.transitionDuration = (ms || 900) + 'ms'; c.style.left = nx + 'px'; c.style.top = ny + 'px'; }; return c; };
FX.mouse = { x: innerWidth / 2, y: innerHeight / 2, t: Date.now() };
addEventListener('mousemove', function (e) { FX.mouse.x = e.clientX; FX.mouse.y = e.clientY; FX.mouse.t = Date.now(); }, { passive: true });
/* ---------- фигура: длинный силуэт на канвасе, бежит или стоит ---------- */
FX.figure = function (x, cx, foot, h, ph, o) {
  o = o || {}; var s = Math.sin(ph), c = Math.cos(ph), K = o.c || '#020304'; x.save(); x.fillStyle = x.strokeStyle = K; x.lineCap = 'round'; x.lineJoin = 'round';
  function L(p, w) { x.lineWidth = Math.max(1, w); x.beginPath(); x.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }
  var hip = foot - h * .5, nk = foot - h * .86;
  [-1, 1].forEach(function (g) { L([cx + g * h * .03, hip, cx + g * h * (.05 + .12 * s * g), foot - h * .25, cx + g * h * (.03 + .16 * s * g), foot + h * .02 * c * g], h * .042); L([cx + g * h * .09, nk + h * .02, cx + g * h * (.17 + .06 * c), foot - h * .56, cx + g * h * (.13 - .11 * s * g), foot - h * .24], h * .03); });
  x.beginPath(); x.moveTo(cx - h * .1, nk); x.lineTo(cx + h * .1, nk); x.lineTo(cx + h * .055, hip + h * .03); x.lineTo(cx - h * .055, hip + h * .03); x.fill(); x.fillRect(cx - h * .02, nk - h * .05, h * .04, h * .08);
  x.beginPath(); x.ellipse(cx, foot - h * .94, h * .06, h * .088, 0, 0, 7); x.fill();
  if (o.crown !== false) for (var i = 0; i < 5; i++) { x.beginPath(); x.moveTo(cx + (i - 2) * h * .028 - h * .016, foot - h); x.lineTo(cx + (i - 2) * h * .032, foot - h * 1.085); x.lineTo(cx + (i - 2) * h * .028 + h * .016, foot - h); x.fill(); }
  if (o.eyes) { x.fillStyle = o.eyes; [-1, 1].forEach(function (g) { x.beginPath(); x.ellipse(cx + g * h * .025, foot - h * .955, h * .009, h * .008, 0, 0, 7); x.fill(); }); }
  x.restore();
};
/* ---------- страница показывает свой код ---------- */
FX.source = function (sc, ms, notes) {
  var h = PS.$('#page').innerHTML.replace(/\n\s*\n/g, '\n').slice(0, 9000).split('\n'), l = FX.layer(sc, 'background:#fff;color:#000;overflow:hidden;font:13px Cour13,monospace;line-height:16px;white-space:pre;padding:6px'), out = [];
  h.forEach(function (s, i) { out.push(PS.esc(s.slice(0, 190)).replace(/(&lt;\/?)([a-z0-9]+)/g, '$1<span style="color:#800">$2</span>').replace(/(&quot;[^&]*&quot;)/g, '<span style="color:#00c">$1</span>')); if (notes && i % 6 === 4 && notes.length) out.push('<span style="color:#080">&lt;!-- ' + PS.esc(notes.shift()) + ' --&gt;</span>'); });
  l.innerHTML = out.join('\n'); if (ms) sc.to(function () { l.remove(); }, ms); return l;
};
/* таблица стилей отвалилась */
FX.nocss = function (sc, ms, done) { var L = PS.$$('link[rel=stylesheet]'); L.forEach(function (l) { l.disabled = true; }); var back = sc.add(function () { L.forEach(function (l) { l.disabled = false; }); }); sc.to(function () { back(); if (done) done(); }, ms); };
/* буквы осыпаются */
FX.fall = function (sc, sel, done) {
  var t = FX.texts(4, sel).filter(function (n) { return FX.visible(n.parentNode); }).slice(0, 26), b = [];
  t.forEach(function (n) { var s = PS.el('span'); s.innerHTML = PS.esc(n.nodeValue).split(/( )/).map(function (w) { return w === ' ' ? ' ' : '<i style="display:inline-block;font-style:inherit">' + w + '</i>'; }).join(''); n.replaceWith(s); PS.$$('i', s).forEach(function (i) { b.push(i); }); });
  b = b.slice(0, 420).map(function (e) { var r = e.getBoundingClientRect(); return { e: e, y: 0, v: 0, r: 0, w: PS.rand(-3, 3), d: PS.rand(0, 2200), f: innerHeight - r.bottom - PS.rand(26, 60) }; }); var t0 = performance.now(), end = false;
  sc.raf(function (n) { var go = 0; b.forEach(function (o) { if (n - t0 < o.d) { go++; return; } if (o.y >= o.f) return; go++; o.v += .55; o.y = Math.min(o.f, o.y + o.v); o.r += o.w; o.e.style.transform = 'translateY(' + o.y + 'px) rotate(' + o.r + 'deg)'; }); if (!go && !end) { end = true; if (done) done(b); return false; } });
};
/* текст портится: память */
FX.garble = function (s, k, voc) {
  var w = s.split(' '), o = []; for (var i = 0; i < w.length; i++) { var q = Math.random(), x = w[i]; if (q < k * .1 && o.length) o.push(o[o.length - 1]); else if (q < k * .2 && i + 1 < w.length) { var t = w[i]; w[i] = w[i + 1]; w[i + 1] = t; x = w[i]; } else if (q < k * .34 && voc) x = PS.pick(voc); else if (q < k * .44) x = x.slice(0, Math.max(1, Math.floor(x.length * .6))); else if (q < k * .5 && k > .5) continue; o.push(x); } return o.join(' ');
};
FX.VOC = 'брат лето сайт каникулы огонь медведь дом комната коридор кровать тарелка счётчик Бейгл мама школа фотка кадр два раз пять дверь торт корона'.split(' ');
/* ---------- выглядывает из-за края ---------- */
FX.peek = function (sc, src, w, side, hold, done) {
  var g = side === 'right' ? 1 : -1, e = PS.el('img', 'position:fixed;z-index:9600;pointer-events:none;width:' + w + 'px;bottom:' + PS.ri(30, 120) + 'px;' + side + ':0;transform:translateX(' + 104 * g + '%);filter:brightness(.55);transition:transform 2.6s ease-in-out'); e.src = src; sc.node(e);
  sc.to(function () { e.style.transform = 'translateX(' + 52 * g + '%)'; }, 60); sc.to(function () { e.style.transition = 'transform .35s ease-in'; e.style.transform = 'translateX(' + 110 * g + '%)'; if (done) done(); }, 2700 + (hold || 2500)); sc.to(function () { e.remove(); }, 3500 + (hold || 2500)); return e;
};
/* ---------- ICQ ---------- */
FX.icq = function (sc, who, txt, o) {
  o = o || {}; PS.$$('.icq').forEach(function (x) { x.remove(); }); var w = PS.el('div', 'position:fixed;right:10px;bottom:32px;width:230px;z-index:9550;background:#d4e8d4;border:2px outset #fff;color:#000;font:11px Hlv11,Arial;line-height:14px', '<div style="background:#1a6b1a;color:#fff;padding:2px 4px;font-weight:bold"><img src="' + I('g/icq_flower.gif') + '" width="14" height="14" align="left" style="margin-right:4px">' + PS.esc(who) + '<span style="float:right;cursor:default" class="x">x</span></div><div style="padding:6px;min-height:30px" class="t"></div><div style="padding:2px 6px 6px;text-align:right"><button type="button" style="font:11px Hlv11">' + (o.b || 'Закрыть') + '</button></div>');
  w.className = 'icq'; sc.node(w); PS.$('.t', w).textContent = txt; A.sfx('msg', { vol: .5 }); var c = function () { w.remove(); if (o.on) o.on(); }; PS.$('button', w).onclick = c; PS.$('.x', w).onclick = c; if (o.ms !== 0) sc.to(function () { w.remove(); }, o.ms || 14000); return w;
};
})();
