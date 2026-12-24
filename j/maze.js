/* maze.js -- i did not write this one. it was in the folder with the date from october. static86
   ------------------------------------------------------------------------------------
   Свой мотор: лучи по отрезкам. Всё в футах, x на восток, y на юг, z вверх.
   Отрезок: { x0,y0,x1,y1, z0,z1, tex, tb (изнанка), one (только лицо), full (до потолка), a (вырезка), em (светится сам), off (убран) }.
   Кадр: пол и потолок строками, стены столбцами от дальних к ближним, потом линза (бочка, крен), шум матрицы и баланс белого.
   Комнаты описаны ниже функциями Z1..Z5, поломки страницы вокруг в разделе «страница», место гостя лежит в S.mz. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, $ = PS.$, T = PS.t, ROOT = PS.root, DIR = ROOT + 'img/maze/', CH = 9.1, PI = Math.PI, rand = PS.rand, ri = PS.ri;
var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

/* ---------- фактуры ---------- */
var TX = {}, ALPHA = /^(kit\d|sun|clock|radi|dent|arch|sofa|lampp|tv)$/;
function Tex(cv, alpha) { this.a = alpha; this.set(cv); }
Tex.prototype.set = function (cv) {
  var w = cv.width, h = cv.height, src = new Uint32Array(cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data.buffer); this.w = w; this.h = h; this.lv = [];
  while (1) {                                                      /* рядом с обычной картинкой лежит повёрнутая (d), её быстро читать столбцом */
    var d = new Uint32Array(w * h), x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) d[x * h + y] = src[y * w + x]; this.lv.push({ d: d, r: src, w: w, h: h });
    if (w <= 8 || h <= 8 || this.lv.length > 5) break; var W = w >> 1, H = h >> 1, n = new Uint32Array(W * H);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var q = y * 2 * w + x * 2, a = src[q], b = src[q + 1], c = src[q + w], e = src[q + w + 1];
      if (this.a) { var A1 = a >>> 24, A2 = b >>> 24, A3 = c >>> 24, A4 = e >>> 24, s = A1 + A2 + A3 + A4, k = s || 1; n[y * W + x] = ((s >> 2) << 24 | ((a >> 16 & 255) * A1 + (b >> 16 & 255) * A2 + (c >> 16 & 255) * A3 + (e >> 16 & 255) * A4) / k << 16 | ((a >> 8 & 255) * A1 + (b >> 8 & 255) * A2 + (c >> 8 & 255) * A3 + (e >> 8 & 255) * A4) / k << 8 | ((a & 255) * A1 + (b & 255) * A2 + (c & 255) * A3 + (e & 255) * A4) / k) >>> 0; }
      else { var rb = (a & 0xff00ff) + (b & 0xff00ff) + (c & 0xff00ff) + (e & 0xff00ff), gg = (a >> 8 & 255) + (b >> 8 & 255) + (c >> 8 & 255) + (e >> 8 & 255); n[y * W + x] = (0xff000000 | (rb >>> 2 & 0xff00ff) | (gg >> 2) << 8) >>> 0; } }
    src = n; w = W; h = H;
  }
};
function pot(n) { return Math.pow(2, Math.ceil(Math.log2(n))); }
function canv(w, h, fn) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d', { willReadFrequently: true }), c); return c; }
var OWN = {
  lockf: function () { return canv(64, 64, function (x) { x.fillStyle = '#8c8474'; x.fillRect(0, 0, 64, 64); for (var i = 0; i < 2600; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.08)'; x.fillRect(ri(0, 63), ri(0, 63), 1, 1); } }); },
  lockc: function () { return canv(128, 256, function (x) { x.fillStyle = '#c2beb2'; x.fillRect(0, 0, 128, 256); for (var i = 0; i < 3000; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.07)'; x.fillRect(ri(0, 127), ri(0, 255), 1, 1); } }); },
  black: function () { return canv(16, 16, function (x) { x.fillStyle = '#060505'; x.fillRect(0, 0, 16, 16); }); },
  blackc: function () { return canv(128, 256, function (x) { x.fillStyle = '#0a0908'; x.fillRect(0, 0, 128, 256); }); },
  noise: function () { return canv(64, 64, function (x) { x.fillStyle = '#667'; x.fillRect(0, 0, 64, 64); }); }
};
function load(names) {
  return Promise.all(names.map(function (n) {
    if (TX[n]) return TX[n].ok || 1; if (OWN[n]) { TX[n] = new Tex(OWN[n](), 0); return 1; }
    var t = TX[n] = {}; return (t.ok = new Promise(function (r) { var m = new Image(); m.onload = function () { TX[n] = new Tex(canv(pot(m.naturalWidth), pot(m.naturalHeight), function (x, c) { x.drawImage(m, 0, 0, c.width, c.height); }), ALPHA.test(n)); if (n === 'clock') TX.clock.img = m; r(1); }; m.onerror = function () { TX[n] = new Tex(OWN.black(), 0); r(0); }; m.src = DIR + n + '.webp'; }));
  }));
}

/* ---------- место: стены, вещи, лампы ---------- */
function World(w, h, ox, oy) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.seg = []; this.caps = []; this.lamps = []; this.doors = []; this.gw = Math.ceil(w / 2) + 1; this.gh = Math.ceil(h / 2) + 1; this.fm = new Uint8Array(this.gw * this.gh); this.cm = new Uint8Array(this.gw * this.gh); this.fl = ['carp']; this.cl = ['tile', 'tile2', 'vent', 'lockc', 'blackc']; this.G = Math.ceil(w / 4) + 1; this.GH = Math.ceil(h / 4) + 1; this.grid = []; for (var i = 0; i < this.G * this.GH; i++) this.grid.push([]); this.amb = .05; this.mark = 1; }
World.prototype = {
  s: function (x0, y0, x1, y1, z0, z1, tex, o) {
    o = o || {}; var g = { x0: x0 + this.ox, y0: y0 + this.oy, x1: x1 + this.ox, y1: y1 + this.oy, z0: z0, z1: z1, tn: tex, bn: o.back, one: o.one, full: o.full, a: o.a || ALPHA.test(tex), em: o.em || 0, tw: o.tw || 4, u0: o.u0 || 0, solid: !(o.nos || z0 > 4.4), nol: o.nol || o.a || z1 < 2 || z1 - z0 < 1.4, off: 0, m: 0, cap: o.cap || null, cells: [], flip: o.flip };
    g.len = Math.hypot(x1 - x0, y1 - y0); if (o.fit) g.tw = g.len; this.seg.push(g); this.put(g, o.pad || 0); return g;
  },
  put: function (g, pad) {                                          /* в клетки 4x4 фута, чтобы луч не перебирал всё подряд */
    g.cells.forEach(function (c) { var i = c.indexOf(g); if (i >= 0) c.splice(i, 1); }); g.cells = []; pad = pad || .02;
    var a = clamp(Math.min(g.x0, g.x1) - pad, 0, this.w) >> 2, b = clamp(Math.max(g.x0, g.x1) + pad, 0, this.w) >> 2, c = clamp(Math.min(g.y0, g.y1) - pad, 0, this.h) >> 2, d = clamp(Math.max(g.y0, g.y1) + pad, 0, this.h) >> 2, x, y; for (y = c; y <= d; y++) for (x = a; x <= b; x++) { var l = this.grid[y * this.G + x]; if (l) { l.push(g); g.cells.push(l); } }
  },
  /* ящик по центру, повёрнутый на a: спереди и с боков tex, сверху top */
  box: function (cx, cy, w, d, a, z0, z1, tex, top, o) {
    o = o || {}; var c = Math.cos(a), s = Math.sin(a), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (p) { return [cx + (p[0] * w * c - p[1] * d * s) / 2, cy + (p[0] * w * s + p[1] * d * c) / 2]; }), cap = null, r = [], i, q = {}; for (i in o) q[i] = o[i]; q.one = 1;
    if (top) { cap = { z: z1, tn: top, col: -1, t1: 0, t2: 0, cx: cx + this.ox, cy: cy + this.oy, c: c, s: s, w: w, d: d, fit: o.topfit, id: this.caps.length }; this.caps.push(cap); q.cap = cap; }
    for (i = 0; i < 4; i++) r.push(this.s(P[i][0], P[i][1], P[(i + 1) % 4][0], P[(i + 1) % 4][1], z0, z1, tex, q)); r.cap = cap; return r;
  },
  /* перегородка толщиной .45, у неё две стороны: A северная или западная, B южная или восточная */
  wall: function (x0, y0, x1, y1, A_, B_, o) {
    o = o || {}; var h = o.h || 8, t = .225, r = [], v = x0 === x1, a = Math.min(v ? y0 : x0, v ? y1 : x1), b = Math.max(v ? y0 : x0, v ? y1 : x1), c = v ? x0 : y0, e = { one: 1, full: h > 9, u0: o.u0, solid: 1 }, z = o.z0 || 0, E = o.end || 'post', me = this, cap = null; B_ = B_ || A_;
    if (h < 5.6) { cap = { z: h, tn: 'post', col: -1, cx: (v ? c : (a + b) / 2) + this.ox, cy: (v ? (a + b) / 2 : c) + this.oy, c: 1, s: 0, w: v ? .45 : b - a, d: v ? b - a : .45 }; this.caps.push(cap); e.cap = cap; }
    function q(p, k) { r.push(me.s(p[0], p[1], p[2], p[3], z, h, k, e)); }
    if (v) { q([c - t, b, c - t, a], A_); q([c - t, a, c + t, a], E); q([c + t, a, c + t, b], B_); q([c + t, b, c - t, b], E); } else { q([a, c - t, b, c - t], A_); q([b, c - t, b, c + t], E); q([b, c + t, a, c + t], B_); q([a, c + t, a, c - t], E); }
    return r;
  },
  /* стена до потолка, с проёмами [от, до] вдоль неё */
  hard: function (x0, y0, x1, y1, tex, gaps, o) {
    var v = x0 === x1, a = Math.min(v ? y0 : x0, v ? y1 : x1), b = Math.max(v ? y0 : x0, v ? y1 : x1), c = v ? x0 : y0, me = this, e = { full: 1 }; for (var k in o) e[k] = o[k];
    function q(p, r, z0) { if (r - p < .05) return; var u = { full: !z0, u0: p }; for (var k in e) if (k !== 'full') u[k] = e[k]; v ? me.s(c, p, c, r, z0 || 0, CH, tex, u) : me.s(p, c, r, c, z0 || 0, CH, tex, u); }
    (gaps || []).forEach(function (g) { q(a, g[0]); if (g[2]) q(g[0], g[1], g[2]); a = g[1]; }); q(a, b);
  },
  post: function (x, y, r, tex, h) { var i, P = [], n = 8; for (i = 0; i < n; i++) P.push([x + Math.cos((i - .5) * PI / 4) * r, y + Math.sin((i - .5) * PI / 4) * r]); for (i = 0; i < n; i++) this.s(P[i][0], P[i][1], P[(i + 1) % n][0], P[(i + 1) % n][1], 0, h || CH, tex || 'post', { one: 1, nol: 1 }); },
  /* плоская декорация: спереди картинка, сзади фанера той же формы */
  flat: function (cx, cy, w, a, z0, z1, tex, o) { o = o || {}; var c = Math.cos(a), s = Math.sin(a); o.fit = 1; return this.s(cx - c * w / 2, cy - s * w / 2, cx + c * w / 2, cy + s * w / 2, z0, z1, tex, o); },
  floor: function (x0, y0, x1, y1, tex) { var i = this.fl.indexOf(tex); if (i < 0) i = this.fl.push(tex) - 1; for (var y = (y0 + this.oy) >> 1; y < (y1 + this.oy) / 2; y++) for (var x = (x0 + this.ox) >> 1; x < (x1 + this.ox) / 2; x++) this.fm[y * this.gw + x] = i; },
  ceil: function (x0, y0, x1, y1, id) { for (var y = (y0 + this.oy) >> 2; y < (y1 + this.oy) / 4; y++) for (var x = (x0 + this.ox) >> 1; x < (x1 + this.ox) / 2; x++) this.cm[y * this.gw + x] = id; },
  lamp: function (x, y, i, o) { x += this.ox; y += this.oy; var hid = o === 1, X = x >> 1, Y = y >> 2, l = { x: hid ? x : X * 2 + 1, y: hid ? y : Y * 4 + 2, b: i === undefined ? 1 : i, i: 0, to: null, hid: hid }; if (this.lamps.length > 249) return l; this.lamps.push(l); if (!hid) this.cm[Y * this.gw + X] = 4 + this.lamps.length; return l; },
  chair: function (x, y, a, k, tex) {                               /* детский стул. a: куда смотрит */
    k = k || 1; tex = tex || 'wood'; var me = this, n0 = this.seg.length, c = Math.cos(a), s = Math.sin(a), o = { nol: 1, nos: 1, fit: 1 }, w = 1.05 * k, d = 1 * k; function p(f, r) { return [x + c * f - s * r, y + s * f + c * r]; }
    var st = this.box(x, y, d, w, a, .95 * k, 1.05 * k, tex, tex, { nol: 1 });
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (q) { var b = q[0] < 0, P = p(q[0] * d * .44, q[1] * w * .44), h = b ? 2.05 * k : .95 * k, r = .055 * k; me.s(P[0] - c * r, P[1] - s * r, P[0] + c * r, P[1] + s * r, 0, h, tex, o); me.s(P[0] + s * r, P[1] - c * r, P[0] - s * r, P[1] + c * r, 0, h, tex, o); });
    [[1.24, 1.42], [1.62, 1.96]].forEach(function (z) { var P = p(-d * .44, -w * .5), Q = p(-d * .44, w * .5); me.s(P[0], P[1], Q[0], Q[1], z[0] * k, z[1] * k, tex, o); });
    var h = { g: this.seg.slice(n0), cap: st.cap, x: x, y: y, a: a, w: this }; return h;
  },
  moveChair: function (h, x, y, a) { var c = Math.cos(a - h.a), s = Math.sin(a - h.a), X = h.x + this.ox, Y = h.y + this.oy, me = this; function q(px, py) { var u = px - X, v = py - Y; return [x + me.ox + u * c - v * s, y + me.oy + u * s + v * c]; } h.g.forEach(function (g) { var a = q(g.x0, g.y0), b = q(g.x1, g.y1); g.x0 = a[0]; g.y0 = a[1]; g.x1 = b[0]; g.y1 = b[1]; me.put(g); }); if (h.cap) { h.cap.cx = x + this.ox; h.cap.cy = y + this.oy; h.cap.c = Math.cos(a); h.cap.s = Math.sin(a); } h.x = x; h.y = y; h.a = a; },
  dents: function (x, y, a) { this.box(x, y, 1.3, 1.3, a || 0, 0, .012, 'black', 'dent', { nol: 1, nos: 1, topfit: 1 }); },
  door: function (hx, hy, a, tex, o) {                              /* петля в (hx, hy), a: направление полотна, пока закрыто */
    o = o || {}; var w = o.w || 3, g = this.s(hx, hy, hx + Math.cos(a) * w, hy + Math.sin(a) * w, 0, 6.8, tex, { fit: 1, pad: w + .1 }), d = { g: g, x: hx + this.ox, y: hy + this.oy, a: a, w: w, sw: o.sw || 1, o: 0, to: 0, can: o.can !== false, max: o.max || 1, W: this }; this.doors.push(d); return d;
  },
  /* одиннадцать футов между двумя дверями. d: 0 восток, 1 юг, 2 запад, 3 север */
  lock: function (x, y, d, out) {
    var D = [[1, 0], [0, 1], [-1, 0], [0, -1]][d], R = [-D[1], D[0]], me = this, k = { x: x, y: y, D: D, R: R, d: d, out: out }; function p(l, s) { return [x + D[0] * l + R[0] * s, y + D[1] * l + R[1] * s]; } k.p = p;
    function w(l0, s0, l1, s1, z0, z1, t, o) { var a = p(l0, s0), b = p(l1, s1); return me.s(a[0], a[1], b[0], b[1], z0, z1, t, o || { full: !z0 }); }
    w(0, -2, 11, -2, 0, CH, 'hall'); w(0, 2, 11, 2, 0, CH, 'hall'); [0, 11].forEach(function (l) { w(l, -2, l, -1.5, 0, CH, 'hall'); w(l, 1.5, l, 2, 0, CH, 'hall'); w(l, -1.5, l, 1.5, 6.8, CH, 'hall', { full: 0 }); });
    w(10.94, -1.25, 10.94, 1.25, 7.15, 8.09, 'exit', { fit: 1, em: .95, nol: 1 }); if (out) w(-.3, -1.25, -.3, 1.25, 7.15, 8.09, 'exit', { fit: 1, em: .95, nol: 1 });
    var a = Math.atan2(R[1], R[0]), h = p(0, -1.5), h2 = p(11, -1.5); k.A = this.door(h[0], h[1], a, 'doorx', { sw: -1 }); k.B = this.door(h2[0], h2[1], a, 'doorx', { sw: -1, can: !out }); if (!out) { w(-.55, -2, -.55, 2, 0, CH, 'ply', { full: 1 }); k.no = w(-.5, -1.1, -.5, 1.1, 4.2, 5.1, 'kit' + ri(1, 5), { fit: 1, nol: 1, nos: 1 }); }
    var c = p(5.5, 0); k.lamp = this.lamp(c[0], c[1], .8, 1); var q = p(0, -2), r = p(11, 2); this.floor(Math.min(q[0], r[0]), Math.min(q[1], r[1]), Math.max(q[0], r[0]), Math.max(q[1], r[1]), 'lockf'); this.ceil(Math.min(q[0], r[0]), Math.min(q[1], r[1]), Math.max(q[0], r[0]), Math.max(q[1], r[1]), 3); this[out ? 'out' : 'in'] = k; return k;
  },
  names: function () { var n = {}; this.seg.forEach(function (g) { n[g.tn] = 1; if (g.bn) n[g.bn] = 1; }); this.caps.forEach(function (c) { n[c.tn] = 1; }); this.fl.concat(this.cl).forEach(function (t) { n[t] = 1; }); n.lamp = n.ply = 1; return Object.keys(n); },
  bind: function () { this.seg.forEach(function (g) { g.tex = TX[g.tn]; g.tb = g.bn ? TX[g.bn] : null; }); this.caps.forEach(function (c) { c.tex = TX[c.tn]; }); this.FT = this.fl.map(function (n) { return TX[n]; }); this.CT = this.cl.map(function (n) { return TX[n]; }); },
  /* свет: у каждой лампы свой список мест, куда она достаёт. погасить лампу = вычесть список */
  light: function () {
    var W = this.w + 2, H = this.h + 2, n = W * H, me = this, L = [], i; this.LW = W; this.LH = H; this.seg.forEach(function (g) { g.ln = Math.max(2, Math.ceil(g.len / 1.5) + 1); g.l0 = n; n += g.ln * 2; L.push(g); }); this.L = new Float32Array(n);
    var big = this.seg.filter(function (g) { return !g.nol && !g.off && g.z1 > 3; }), ao = new Float32Array(W * H).fill(1);
    big.forEach(function (g) { if (g.z0 > .5) return; var x, y, ex = g.x1 - g.x0, ey = g.y1 - g.y0, q = ex * ex + ey * ey || 1; for (y = Math.max(0, Math.min(g.y0, g.y1) - 2 | 0); y < Math.min(H, Math.max(g.y0, g.y1) + 3); y++) for (x = Math.max(0, Math.min(g.x0, g.x1) - 2 | 0); x < Math.min(W, Math.max(g.x0, g.x1) + 3); x++) { var k = clamp(((x + .5 - g.x0) * ex + (y + .5 - g.y0) * ey) / q, 0, 1), d = Math.hypot(x + .5 - g.x0 - ex * k, y + .5 - g.y0 - ey * k), v = clamp(.72 + d * .18, 0, 1); if (v < ao[y * W + x]) ao[y * W + x] = v; } });
    this.lamps.forEach(function (l) {
      var I = [], V = [], R = 25, near = big.filter(function (g) { return Math.min(g.x0, g.x1) < l.x + 17 && Math.max(g.x0, g.x1) > l.x - 17 && Math.min(g.y0, g.y1) < l.y + 17 && Math.max(g.y0, g.y1) > l.y - 17; });
      function free(sx, sy, x, y, z) { for (var j = 0; j < near.length; j++) { var g = near[j], ex = g.x1 - g.x0, ey = g.y1 - g.y0, rx = x - sx, ry = y - sy, det = rx * ey - ry * ex; if (det > -1e-6 && det < 1e-6) continue; var t = ((g.x0 - sx) * ey - (g.y0 - sy) * ex) / det; if (t < .01 || t > .985) continue; var s = ((g.x0 - sx) * ry - (g.y0 - sy) * rx) / det; if (s < 0 || s > 1) continue; var h = CH - .05 + (z - CH) * t; if (h < g.z1 && h > g.z0) return 0; } return 1; }
      function vis(x, y, z) { return (free(l.x, l.y - 1.4, x, y, z) + free(l.x, l.y + 1.4, x, y, z)) / 2; }
      var x, y, d2, v; for (y = Math.max(0, l.y - R | 0); y < Math.min(H, l.y + R); y++) for (x = Math.max(0, l.x - R | 0); x < Math.min(W, l.x + R); x++) { d2 = (x + .5 - l.x) * (x + .5 - l.x) + (y + .5 - l.y) * (y + .5 - l.y); if (d2 > R * R) continue; v = (.15 / (1 + d2 / 170)) * (1 - d2 / (R * R)); if (d2 < 270) { var f = 81 / (81 + d2); v += f * f * (1 - d2 / 270) * vis(x + .5, y + .5, .1); } if (v > .003) { I.push(y * W + x); V.push(v * ao[y * W + x]); } }
      L.forEach(function (g) { var k, sd, nx = (g.y1 - g.y0) / (g.len || 1), ny = -(g.x1 - g.x0) / (g.len || 1), zm = (g.z0 + g.z1) / 2; if (zm > 6.5) zm = 6.5; for (k = 0; k < g.ln; k++) { var q = k / (g.ln - 1), px = g.x0 + (g.x1 - g.x0) * clamp(q, .03, .97), py = g.y0 + (g.y1 - g.y0) * clamp(q, .03, .97), dx = l.x - px, dy = l.y - py, d2 = dx * dx + dy * dy; if (d2 > R * R) continue; for (sd = 0; sd < (g.one ? 1 : 2); sd++) { var m = sd ? -1 : 1, v = .33 / (1 + d2 / 200) * (1 - d2 / (R * R)), dn = (dx * nx + dy * ny) * m, dz = CH - zm, r2 = d2 + dz * dz; if (g.a || g.nol) v += Math.pow(81 / (81 + d2), 2) * .55 * (d2 < 270 ? 1 - d2 / 270 : 0); else if (dn > 0 && d2 < 270) v += Math.min(1.1, 81 * dz * dn / (r2 * r2)) * (1 - d2 / 270) * vis(px + nx * m * .25, py + ny * m * .25, zm); if (v > .003) { I.push(g.l0 + sd * g.ln + k); V.push(v); } } } });
      l.I = Uint32Array.from(I); l.V = Float32Array.from(V); l.i = 0;
    });
    for (i = 0; i < n; i++) this.L[i] = this.amb; this.lamps.forEach(function (l) { me.set(l, l.b); });
  },
  set: function (l, v) { var d = v - l.i; if (d > -.004 && d < .004 && v) return; l.i = v; if (!l.I) return; for (var L = this.L, I = l.I, V = l.V, i = 0, n = I.length; i < n; i++) L[I[i]] += V[i] * d; },
  at: function (x, y) { x = clamp(x - .5, 0, this.LW - 2); y = clamp(y - .5, 0, this.LH - 2); var i = x | 0, j = y | 0, u = x - i, v = y - j, q = j * this.LW + i, L = this.L; return (L[q] * (1 - u) + L[q + 1] * u) * (1 - v) + (L[q + this.LW] * (1 - u) + L[q + this.LW + 1] * u) * v; },
  /* сколько перегородок между двумя точками */
  between: function (x0, y0, x1, y1) { var n = 0, rx = x1 - x0, ry = y1 - y0; this.seg.forEach(function (g) { if (g.off || g.nol || g.z1 < 6 || g.z0 > 1) return; var ex = g.x1 - g.x0, ey = g.y1 - g.y0, det = rx * ey - ry * ex; if (Math.abs(det) < 1e-9) return; var t = ((g.x0 - x0) * ey - (g.y0 - y0) * ex) / det, s = ((g.x0 - x0) * ry - (g.y0 - y0) * rx) / det; if (t > 0 && t < 1 && s >= 0 && s <= 1) n++; }); return n; }
};

/* ---------- камера ---------- */
function Cam(cv) { this.cv = cv; this.g = cv.getContext('2d', { alpha: false }); this.fov = 68; this.roll = 0; this.gain = 1; this.eye = 5.12; this.wb = [1, .985, .60]; this.dim = 1; this.sharp = 1; this.scale = 1; this.HT = new Float64Array(256); this.HU = new Float64Array(256); this.HG = new Array(256); this.size(320, 240); }
var NZ = new Int8Array(65536); (function () { for (var i = 0; i < 65536; i++) NZ[i] = (Math.random() + Math.random() + Math.random() - 1.5) * 84; })();
Cam.prototype = {
  size: function (w, h) {
    w = Math.round(w / 2) * 2; h = Math.round(h / 2) * 2; if (this.W === w && this.H === h) return; this.W = this.cv.width = w; this.H = this.cv.height = h; this.im = this.g.createImageData(w, h); this.out = new Uint32Array(this.im.data.buffer);
    this.BW = Math.ceil((w * 1.07 + h * .07) / 8) * 8; this.BH = Math.ceil((h * 1.07 + w * .07) / 2) * 2; this.buf = new Uint32Array(this.BW * this.BH); this.lut = new Uint32Array(w * h); this.lr = 9;
    var b = this.jp = new Int8Array(w * h), x, y, X, Y; for (Y = 0; Y < h; Y += 8) for (X = 0; X < w; X += 8) { var a = rand(-3, 3), p = rand(-3, 3), q = rand(-3, 3); for (y = Y; y < Math.min(h, Y + 8); y++) for (x = X; x < Math.min(w, X + 8); x++) { var nx = x / w - .5, ny = y / h - .5, r = nx * nx + ny * ny; b[y * w + x] = a + p * Math.cos((x - X + .5) * PI / 8) + q * Math.cos((y - Y + .5) * PI / 8) - r * r * 78; } }
  },
  lens: function () { if (Math.abs(this.roll - this.lr) < .0022) return; this.lr = this.roll; var W = this.W, H = this.H, BW = this.BW, BH = this.BH, c = Math.cos(this.roll), s = Math.sin(this.roll), R = 1 / (W * W / 4 + H * H / 4), l = this.lut, i = 0; for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var X = x - W / 2 + .5, Y = y - H / 2 + .5, f = 1 + .055 * (X * X + Y * Y) * R - .012, u = ((X * c + Y * s) * f + BW / 2) | 0, v = ((-X * s + Y * c) * f + BH / 2) | 0; l[i++] = clamp(v, 0, BH - 1) * BW + clamp(u, 0, BW - 1); } },
  tone: function () { var g = this.gain * this.dim, w = this.wb, k = Math.round(g * 90) + w[0] * 7e4 + w[1] * 5e5 + w[2] * 3e6; if (k === this.tk) return; this.tk = k; if (!this.TR) { this.TR = new Uint8Array(640); this.TG = new Uint8Array(640); this.TB = new Uint8Array(640); } for (var i = 0; i < 640; i++) { var v = Math.max(0, i - 192) / 255 * g, hi = clamp((v - .8) / .45, 0, 1); hi = hi * hi * (3 - 2 * hi); for (var c = 0; c < 3; c++) { var q = v * (w[c] + (1.12 - w[c]) * hi), o = q < .72 ? Math.pow(q, 1.06) : .706 + (1 - Math.exp(-(q - .72) * 3.0)) * .294; (c ? c === 1 ? this.TG : this.TB : this.TR)[i] = clamp(o * 255 + 3, 0, 255); } } },
  draw: function (Z, P, time) {
    var W = this.W, H = this.H, BW = this.BW, BH = this.BH, buf = this.buf, F = this.F = this.FF || W * 1.147, dx = Math.cos(P.a), dy = Math.sin(P.a), eye = this.eye + P.bob, hz = BH / 2 + Math.tan(P.v) * F + .5, L = Z.L, LW = Z.LW, LH = Z.LH, x, y, i, j, c, n;
    var fm = Z.fm, cm = Z.cm, gw = Z.gw, FT = Z.FT, CT = Z.CT, lamps = Z.lamps, lampT = TX.lamp, px = P.x, py = P.y, mx = Z.w - .01, my = Z.h - .01;
    function lit(X, Y) { if (X < .6 || Y < .6 || X > LW - 2 || Y > LH - 2) return 0; X -= .5; Y -= .5; var i = X | 0, j = Y | 0, u = X - i, v = Y - j, q = j * LW + i; return (L[q] * (1 - u) + L[q + 1] * u) * (1 - v) + (L[q + LW] * (1 - u) + L[q + LW + 1] * u) * v; }
    /* пол и потолок */
    for (y = 0; y < BH; y++) {
      var fl = y > hz, q = y * BW, d = fl ? eye * F / (y - hz + .001) : (CH - eye) * F / (hz - y + .001); if (d > 190) { buf.fill(0xff000000, q, q + BW); continue; }
      var st = d / F, X = px + d * dx + BW / 2 * st * dy, Y = py + d * dy - BW / 2 * st * dx, sx = -dy * st, sy = dx * st, lv = clamp(Math.log2(st * 64 * Math.sqrt(d / 6 + .4)) + .1, 0, 5) | 0, s0 = lit(X, Y), cell = -1, t, tw, th, ku, kv, data, lam = 0, off, sheen = fl ? 256 * (1.06 + .34 * clamp((d - 14) / 40, 0, 1)) : 262;
      for (i = 0; i < BW; i += 8) {
        var X2 = X + sx * 8, Y2 = Y + sy * 8, s1 = lit(X2, Y2), a = fl ? 1 - Math.exp(-s0 * 1.08) : .07 + .60 * (1 - Math.exp(-s0 * 1.1)), b = fl ? 1 - Math.exp(-s1 * 1.08) : .07 + .60 * (1 - Math.exp(-s1 * 1.1)); if (!fl) { if (s0 < .2) a *= s0 * 5; if (s1 < .2) b *= s1 * 5; } a *= sheen; b = (b * sheen - a) / 8;
        for (j = 0; j < 8; j++, a += b, X += sx, Y += sy) {
          if (X < 0 || Y < 0 || X > mx || Y > my) { buf[q + i + j] = 0xff000000; continue; }
          var ce = fl ? (Y >> 1) * gw + (X >> 1) : (Y >> 2) * gw + (X >> 1);
          if (ce !== cell) { cell = ce; if (fl) { t = FT[fm[ce]]; off = lv > t.lv.length - 1 ? t.lv.length - 1 : t.w < 200 && lv ? lv - 1 : lv; if (off > t.lv.length - 1) off = t.lv.length - 1; data = t.lv[off]; tw = data.w; th = data.h; ku = tw / 4; kv = th / 4; lam = 0; } else { var id = cm[ce]; lam = 0; if (id > 4) { lam = lamps[id - 5]; t = lampT; } else t = CT[id]; off = Math.min(lv, t.lv.length - 1); data = t.lv[off]; tw = data.w; th = data.h; ku = tw / 2; kv = th / 4; } data = data.r; }
          var p = data[(((Y * kv) | 0) & (th - 1)) * tw + (((X * ku) | 0) & (tw - 1))], s = lam ? 26 + 230 * lam.i | 0 : a | 0; if (s > 256) s = 256; buf[q + i + j] = 0xff000000 | ((p & 0xff00ff) * s >>> 8 & 0xff00ff) | ((p >>> 8 & 255) * s & 0xff00);
        } s0 = s1;
      }
    }
    /* стены */
    var G = Z.G, GH = Z.GH, grid = Z.grid, HT = this.HT, HU = this.HU, HG = this.HG, caps = Z.caps, touched = [];
    for (c = 0; c < BW; c++) {
      var k = (c + .5 - BW / 2) / F, rx = dx - dy * k, ry = dy + dx * k, cx = px >> 2, cy = py >> 2, ix = rx < 0 ? -1 : 1, iy = ry < 0 ? -1 : 1, ax = Math.abs(4 / rx), ay = Math.abs(4 / ry), tx = (rx < 0 ? px - cx * 4 : cx * 4 + 4 - px) / Math.abs(rx), ty = (ry < 0 ? py - cy * 4 : cy * 4 + 4 - py) / Math.abs(ry), tf = 1e9, mk = ++Z.mark, guard = 0; n = 0; touched.length = 0;
      while (guard++ < 120) {
        if (cx < 0 || cy < 0 || cx >= G || cy >= GH) break; var ls = grid[cy * G + cx];
        for (i = 0; i < ls.length; i++) {
          var g = ls[i]; if (g.m === mk || g.off) continue; g.m = mk; var ex = g.x1 - g.x0, ey = g.y1 - g.y0, det = rx * ey - ry * ex; if (det > -1e-7 && det < 1e-7) continue; var wx = g.x0 - px, wy = g.y0 - py, u = (wx * ry - wy * rx) / det; if (u < 0 || u > 1) continue; var tt = (wx * ey - wy * ex) / det; if (tt < .06 || tt > tf) continue;
          if (g.cap) { if (g.cap.col !== c) { g.cap.col = c; g.cap.t1 = tt; g.cap.t2 = 0; touched.push(g.cap); } else g.cap.t2 = tt; }
          if (g.one && det > 0) continue; if (g.full) tf = tt; if (n < 200) { for (j = n; j > 0 && HT[j - 1] < tt; j--) { HT[j] = HT[j - 1]; HU[j] = HU[j - 1]; HG[j] = HG[j - 1]; } HT[j] = tt; HU[j] = det < 0 ? u : -u - 1; HG[j] = g; n++; }
        }
        if (tf <= tx && tf <= ty) break; if (tx < ty) { cx += ix; tx += ax; } else { cy += iy; ty += ay; }
      }
      for (i = 0; i < touched.length; i++) { var o = touched[i]; if (!o.t2 || o.z > eye) continue; var ta = Math.min(o.t1, o.t2) + .0004; for (j = n; j > 0 && HT[j - 1] < ta; j--) { HT[j] = HT[j - 1]; HU[j] = HU[j - 1]; HG[j] = HG[j - 1]; } HT[j] = ta; HU[j] = Math.max(o.t1, o.t2); HG[j] = o; n++; }
      for (i = 0; i < n; i++) {
        tt = HT[i]; if (tt > tf) continue; g = HG[i]; var sc = F / tt, y0, y1, qq, dd, v, dv, ss;
        if (g.cx !== undefined) {                                   /* крышка: стол, сиденье, верх низкой стенки */
          y0 = Math.max(0, Math.ceil(hz + (eye - g.z) * F / HU[i])); y1 = Math.min(BH - 1, Math.floor(hz + (eye - g.z) * sc)); t = g.tex.lv[clamp(Math.log2(tt / F * 64) + .4, 0, g.tex.lv.length - 1) | 0]; ss = 256 * (1 - Math.exp(-lit(px + rx * tt, py + ry * tt) * 1.5)) | 0;
          for (y = y0; y <= y1; y++) { dd = (eye - g.z) * F / (y - hz); var qx = px + rx * dd - g.cx, qy = py + ry * dd - g.cy, a1 = qx * g.c + qy * g.s, b1 = -qx * g.s + qy * g.c; if (g.fit) { a1 = (a1 / g.w + .5) * t.w; b1 = (b1 / g.d + .5) * t.h; if (a1 < 0 || b1 < 0 || a1 >= t.w || b1 >= t.h) continue; } else { a1 = (a1 + 40) * 16; b1 = (b1 + 40) * 16; } p = t.r[((b1 | 0) & (t.h - 1)) * t.w + ((a1 | 0) & (t.w - 1))]; if (g.tex.a) { var al = p >>> 24; if (al < 20) continue; var B0 = buf[y * BW + c], m = 256 - al * .75 | 0; buf[y * BW + c] = 0xff000000 | ((B0 & 0xff00ff) * m >>> 8 & 0xff00ff) | ((B0 >>> 8 & 255) * m & 0xff00); continue; } buf[y * BW + c] = 0xff000000 | ((p & 0xff00ff) * ss >>> 8 & 0xff00ff) | ((p >>> 8 & 255) * ss & 0xff00); }
          continue;
        }
        var fr = HU[i] >= 0, us = fr ? HU[i] : -HU[i] - 1, yt = hz - (g.z1 - eye) * sc, yb = hz - (g.z0 - eye) * sc; if (yb <= 0 || yt >= BH) continue; var bk = !fr && g.tb, TT = bk ? g.tb : g.tex, tl = TT.lv[clamp(Math.log2(TT.h / (g.z1 - g.z0) / sc) + .45, 0, TT.lv.length - 1) | 0];
        var pu = ((fr !== !!g.flip ? 1 - us : us) * g.len + g.u0) / (bk && !g.a ? 4 : g.tw); pu -= Math.floor(pu); var co = Math.min(tl.w - 1, pu * tl.w | 0) * tl.h, li = us * (g.ln - 1), l0 = li | 0, lb = g.l0 + (fr || g.one ? 0 : g.ln) + l0, lq = L[lb] + ((l0 + 1 < g.ln ? L[lb + 1] : L[lb]) - L[lb]) * (li - l0); ss = 256 * (1 - Math.exp(-lq * 1.55)); if (g.em && !bk) ss = Math.max(ss, 256 * g.em); ss = ss > 256 ? 256 : ss < 0 ? 0 : ss | 0;
        y0 = Math.max(0, Math.ceil(yt)); y1 = Math.min(BH, Math.ceil(yb)); dv = tl.h / (yb - yt); v = (y0 - yt) * dv; dd = tl.d; qq = y0 * BW + c;
        if (g.a) { var AL = g.tex.lv[Math.min(g.tex.lv.length - 1, TT.lv.indexOf(tl))], ply = bk ? tl : null; if (ply) { var a2 = (fr !== !!g.flip ? 1 - us : us), ac = Math.min(AL.w - 1, a2 * AL.w | 0) * AL.h, av = AL.h / (yb - yt); for (y = y0; y < y1; y++, qq += BW, v += dv) { if ((AL.d[ac + Math.min(AL.h - 1, (y - yt) * av | 0)] >>> 24) < 110) continue; p = dd[co + ((v | 0) & (tl.h - 1))]; buf[qq] = 0xff000000 | ((p & 0xff00ff) * ss >>> 8 & 0xff00ff) | ((p >>> 8 & 255) * ss & 0xff00); } } else for (y = y0; y < y1; y++, qq += BW, v += dv) { p = dd[co + ((v | 0) & (tl.h - 1))]; if ((p >>> 24) < 110) continue; buf[qq] = 0xff000000 | ((p & 0xff00ff) * ss >>> 8 & 0xff00ff) | ((p >>> 8 & 255) * ss & 0xff00); } }
        else for (y = y0; y < y1; y++, qq += BW, v += dv) { p = dd[co + ((v | 0) & (tl.h - 1))]; buf[qq] = 0xff000000 | ((p & 0xff00ff) * ss >>> 8 & 0xff00ff) | ((p >>> 8 & 255) * ss & 0xff00); }
      }
    }
    this.finish(time);
  },
  finish: function (time) {
    this.lens(); this.tone(); var o = this.out, l = this.lut, b = this.buf, R = this.TR, G = this.TG, B = this.TB, jp = this.jp, n = o.length, r1 = this.still ? 77 : Math.random() * 65536 | 0, r2 = this.still ? 9000 : Math.random() * 65536 | 0, r3 = this.still ? 31000 : Math.random() * 65536 | 0, sh = this.still ? 0 : ((time / 140 | 0) * 1237 % (n >> 4)) * 8, na = clamp(.085 + this.gain * .06, .1, .5), W = this.W;
    for (var i = 0; i < n; i++) { var c = b[l[i]], m = NZ[(i + r1) & 65535] * na, j = i + sh; if (j >= n) j -= n; m += jp[i] * .5 + jp[j] * .5 + 192; o[i] = 0xff000000 | B[((c >> 16 & 255) + m + NZ[(i * 3 + r3) & 65535] * na * .7) | 0] << 16 | G[((c >> 8 & 255) + m) | 0] << 8 | R[((c & 255) + m + NZ[(i * 5 + r2) & 65535] * na * .5) | 0]; }
    this.g.putImageData(this.im, 0, 0);
  }
};
/* ---------- этажи ---------- */
/* туда зовёт дверь, если гость заблудился */
World.prototype.goal = function () { return this.out ? [this.out.x, this.out.y] : [120, 35]; };
function lamps(Z, xs, ys, i) { ys.forEach(function (y) { xs.forEach(function (x) { Z.lamp(x, y, i); }); }); }
World.prototype.near = function (x, y) { var X = x + this.ox, Y = y + this.oy, b = null, d = 1e9; this.lamps.forEach(function (l) { var q = Math.hypot(l.x - X, l.y - Y); if (q < d) { d = q; b = l; } }); return b; };
World.prototype.kit = function (n, x, y, v) { this.flat(x, y, 3.3, v ? PI / 2 : 0, 4.5, 5.74, 'kit' + n, { nos: 1, nol: 1 }); };
var ON = function (a, v) { a.forEach(function (g) { g.off = v ? 0 : 1; }); };

/* 1. второй этаж большого магазина: длинный зал с аркадой и зал с витринами */
function Z1(G) {
  var Z = new World(150, 86, 1.3, 11.55), i, O = [74.3, 81.6, 90.5, 99.5, 108.4, 117.3, 125.9, 135.2], C; Z.from = [143.6, 48, PI - .0942, -.138];
  Z.hard(65, 0, 145, 0, 'end'); Z.hard(145, 0, 145, 64, 'end'); Z.hard(109, 64, 145, 64, 'side'); Z.hard(65, 64, 100.6, 64, 'side'); Z.hard(65, 0, 65, 64, 'end', [[34.5, 39, 8]]);
  Z.hard(100.6, 64, 100.6, 67.4, 'olive'); Z.hard(109, 64, 109, 67.4, 'olive'); Z.hard(100.6, 67.4, 109, 67.4, 'olive'); Z.box(104.8, 66.3, 8.4, 2, 0, 0, 1, 'green', 'green');
  Z.wall(129.6, 41.5, 129.6, 48, 'chev'); Z.wall(129.6, 53.5, 129.6, 64, 'dots'); Z.flat(129.86, 45.95, .25, PI / 2, .87, 1.33, 'outlet', { nos: 1, nol: 1 }); Z.flat(129.88, 59.35, 9.1, PI / 2, .84, .98, 'rail', { nos: 1, nol: 1 });
  Z.wall(87.7, 53.3, 87.7, 58.4, 'strp'); Z.wall(87.7, 58.4, 87.7, 64, 'flow'); Z.flat(87.98, 59.1, 9.2, PI / 2, .84, .98, 'rail', { nos: 1, nol: 1 });
  Z.wall(77.6, 42.4, 96, 42.4, 'olive'); Z.wall(124, 41.5, 137, 41.5, 'feath'); Z.wall(65, 20, 68, 20, 'feath');
  O.forEach(function (x, i) { var n = O[i + 1] || 145; Z.box(x, 21.3, .9, .9, 0, 0, CH, 'post', 0, { nol: 1 }); Z.wall(x + .45, 21.3, n - (O[i + 1] ? .45 : 0), 21.3, 'end', 'end', { h: 3.5 }); Z.s(x + .4, 21.3, n - .4, 21.3, 6, 8, 'arch', { fit: 1, nos: 1 }); });
  [76, 92, 110, 124].forEach(function (x) { Z.post(x, x > 120 ? 36 : 45, .45); }); Z.flat(73, 63.6, 5.6, PI, .1, 3.1, 'radi', { nol: 1 }); Z.box(73, 63.8, 5.6, .5, 0, .2, .3, 'black');
  Z.flat(65.27, 36.75, 2.5, PI / 2, 8.06, 9, 'exit', { em: .9, nol: 1 });
  lamps(Z, [71, 85, 99, 113, 127, 141], [12, 26, 40, 54], 1); Z.near(141, 54).b = .22; Z.near(141, 40).b = .22; C = Z.near(127, 54); Z.lamp(105, 66, .4, 1);
  Z.hard(0, 0, 65, 0, 'hall', [[1.5, 4.5, 6.8]]); Z.hard(0, 0, 0, 64, 'hall'); Z.hard(0, 64, 65, 64, 'hall');
  Z.wall(0, 30, 18, 30, 'grey', 'navy'); Z.wall(0, 40, 18, 40, 'navy', 'red'); Z.floor(0, 30, 18, 40, 'carpb'); Z.wall(2, 18, 14, 18, 'grey'); Z.wall(14, 12, 14, 18, 'grey');
  Z.wall(42, 42, 42, 64, 'lux', 'strp'); Z.floor(24, 44, 42, 64, 'carpv'); Z.wall(24, 46, 24, 50, 'plaid', 'end'); Z.wall(24, 53, 24, 64, 'plaid', 'end'); Z.wall(24, 50, 24, 53, 'plaid', 'end', { z0: 6.8 }); Z.door(24, 50, PI / 2, 'door', { sw: 1 }); Z.floor(0, 40, 24, 64, 'carpr'); Z.floor(44, 46, 65, 64, 'carpw');
  Z.floor(56, 24, 65, 30, 'black'); Z.wall(56, 24, 56, 30, 'ply', 'ply', { h: 4 }); [24, 30].forEach(function (y) { Z.box(60.5, y, 9, .2, 0, 0, .35, 'post', 'post'); Z.s(56, y, 65, y, 2.95, 3.08, 'black', { nol: 1 }); Z.s(56, y, 65, y, 1.5, 1.6, 'black', { nol: 1 }); for (i = 56; i < 66; i += 3) Z.s(i, y, i + .12, y, 0, 3, 'black', { nol: 1 }); });
  [[30, 50], [36, 55], [31, 59], [50, 52], [57, 56], [8, 47], [15, 55], [10, 35], [48, 12], [38, 16]].forEach(function (p) { Z.dents(p[0], p[1], p[0] / 7); });
  [20, 34, 50].forEach(function (x, i) { Z.post(x, 21.5, .45); Z.post(x, 43 - (i === 1 ? 3 : 0), .45); }); lamps(Z, [9, 23, 37, 51], [6, 22, 46, 58], .92); Z.flat(24, 4, 2.5, PI / 2, 7.1, 8.04, 'exit', { em: .9, nol: 1 }); Z.lock(3, 0, 3, 1);
  Z.src = function (x, y) { return x > 66 ? [64, 37] : [3, -3]; };
  Z.tick = function (x, y, dt) {
    if (x < 61) G.stage(1);
    G.once('a', x < 114, function () { C.to = 0; G.snd('flick', 127, 54, { vol: .5, at: 2.05, dur: .4 }); });
    G.once('b', Math.hypot(x - 73, y - 62) < 9, function () { [0, .62, 1.24].forEach(function (d) { G.snd('knock', 73, 64, { vol: .55, at: 1, dur: .2, rate: .5, low: 520, delay: d }); }); });
    G.once('c', G.ev.a && G.idle > .5 && G.spree > 5 && x > 66 && x < 118, function () { var p = G.behind(9); G.step(p[0], p[1], .5); });
    G.once('d', x < 58, function () { Z.near(71, 40).to = 0; G.snd('flick', 71, 40, { vol: .4, at: 2.65, dur: .4 }); });
    /* за фальшстеной улица */
    var e = x > 116 ? clamp((x - 116) / 28, 0, 1) * (y < 41 ? 1 : .6) : 0; G.loop('wind', e * .13, 420); G.once('e', x > 139 && y < 40, function () { G.snd('train', 160, 20, { vol: .5, at: 3, dur: 14, low: 330 }); });
  };
  return Z;
}

/* 2. тот же угол, снятый ещё раз по памяти */
function Z2(G) {
  var Z = new World(146, 64, 13, 2), i, D = [], shut, n = 0, acc = 0, last = 0, Q = [1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1], k = 0; Z.lock(131, 34, 2, 0);
  Z.hard(120, 8, 120, 60, 'end', [[32.5, 35.5, 6.8]]); Z.hard(0, 8, 120, 8, 'olive'); Z.hard(0, 60, 120, 60, 'side'); Z.hard(0, 8, 0, 60, 'end', [[48.5, 51.5, 6.8]]); Z.wall(60, 18, 120, 18, 'olive', 'side');
  Z.wall(105, 18, 105, 28.5, 'dots'); Z.wall(105, 34, 105, 40.5, 'chev'); Z.flat(105.26, 36.38, .3, PI / 2, .87, 1.33, 'outlet', { nos: 1, nol: 1 }); Z.flat(105.28, 22.7, 9.1, PI / 2, .84, .98, 'rail', { nos: 1, nol: 1 }); Z.wall(105, 40.5, 120, 40.5, 'feath');
  shut = Z.wall(105, 28.5, 105, 34, 'chev'); ON(shut, 0); Z.wall(62, 18, 62, 23.4, 'flow'); Z.wall(62, 23.4, 62, 28.7, 'strp'); Z.flat(62.28, 22.8, 9.2, PI / 2, .84, .98, 'rail', { nos: 1, nol: 1 });
  Z.wall(44, 16, 44, 24, 'chev'); Z.wall(44, 30, 44, 60, 'chev'); Z.flat(44.26, 32.38, .3, PI / 2, 4.9, 5.36, 'outlet', { nos: 1, nol: 1 }); Z.wall(22, 8, 22, 40, 'dots'); Z.wall(22, 42.6, 22, 60, 'dots'); Z.flat(22.28, 34.6, 9.1, PI / 2, 2.4, 2.54, 'rail', { nos: 1, nol: 1 }); Z.flat(22.26, 45, .3, PI / 2, .87, 1.33, 'outlet', { nos: 1, nol: 1 });
  Z.wall(70, 46, 92, 46, 'olive', 'feath'); Z.wall(92, 46, 92, 60, 'flow', 'strp'); Z.wall(44, 44, 58, 44, 'strp', 'flow'); Z.wall(8, 18, 22, 18, 'feath'); [76, 92].forEach(function (x) { Z.post(x, 38, .45); }); Z.post(33, 22, .45); Z.post(33, 46, .45);
  lamps(Z, [112, 98, 84, 70, 54, 32, 10], [28, 41, 54], 1); lamps(Z, [54, 76, 98], [12], .8); Z.lamp(114, 12, .55); Z.near(112, 28).b = 0; Z.near(10, 54).b = .5;
  for (i = 0; i < 11; i++) Z.dents(86 + i * 2.7, 13, 0); Z.chair(86 + 11 * 2.7, 13, 0, 1); Z.flat(.28, 50, 2.5, PI / 2, 7.15, 8.09, 'exit', { em: .9, nol: 1 }); Z.flat(33, 41, 2.5, PI / 2, 7.1, 8.04, 'exit', { em: .9, nol: 1 }); Z.lock(0, 50, 2, 1);
  Z.src = function (x, y) { return x > 44 ? [42, 27] : x > 22 ? [20, 41] : [-3, 50]; };
  Z.re = function (e) { if (e.shut) ON(shut, 1); };
  Z.tick = function (x, y, dt) {
    G.stage(2);
    /* за перегородкой расставляют стулья. гость встал, и там встали */
    if (k < Q.length && y > 18.4 && x < 110 && x > 45) { acc += G.v * dt; if (acc > 2.7) { acc = 0; if (Q[k++]) { G.snd('knock', 86 + n * 2.7, 13, { vol: 1.7, at: [.5, .74, 1, 1.27][n % 4], dur: .22, rate: rand(.52, .58), low: 900 }); n++; } } } else if (y < 18 && x < 100) k = 99;
    G.once('shut', x < 41 && !G.sees(105, 31), function () { ON(shut, 1); G.snd('scrape', 100, 31, { vol: 2.4, at: 5.85, dur: 2.3, rate: .7, low: 500 }); });
    G.once('dip', x < 48 && y > 20 && y < 34, function () { var l = Z.near(54, 28); l.dip = 1.4; });
    G.once('chair', y < 18 && x > 104, function () { Z.near(98, 12).to = 0; G.snd('flick', 98, 12, { vol: .7, at: 2.05, dur: .25 }); });
    G.once('step', G.idle > .45 && G.spree > 6 && x < 60, function () { var p = G.behind(7); G.step(p[0], p[1], .55); G.step(p[0], p[1], .4, .62); });
  };
  return Z;
}

/* 3. коридор */
function Z3(G) {
  var Z = new World(224, 40, 13, 15), i, L = [], N = [], M = 22, was = -1, kn = 0; Z.lock(-11, 3, 0, 0); Z.amb = .035;
  Z.wall(0, 0, 198, 0, 'ply', 'chev'); Z.wall(0, 6, 198, 6, 'dots', 'ply'); Z.hard(0, -14, 0, 22, 'drape', [[1.5, 4.5, 6.8]]); Z.hard(198, -14, 198, 22, 'drape', [[1.5, 4.5, 6.8]]); Z.hard(0, -14, 198, -14, 'drape'); Z.hard(0, 22, 198, 22, 'drape');
  [.08, 197.92].forEach(function (x) { Z.s(x, 0, x, 1.5, 0, 8, 'end', { nol: 1 }); Z.s(x, 4.5, x, 6, 0, 8, 'end', { nol: 1 }); });
  for (i = 0; i < 9; i++) { L.push(Z.lamp(i * M + 10, 3, i < 4 ? 1 : 0)); N.push(Z.lamp(i * M + 10, -7, 0)); if (i < 8) Z.flat(i * M + 19, 3, 2.5, PI / 2, 7, 7.94, 'exit', { em: .9, nol: 1 }); Z.s(i * M + 13.4, .27, i * M + 16.4, .27, 0, 6.8, 'door', { fit: 1, nos: 1, nol: 1 }); Z.flat(i * M + 6, 5.74, .3, 0, .87, 1.33, 'outlet', { nos: 1, nol: 1 }); }
  Z.flat(197.8, 3, 2.5, PI / 2, 7.05, 7.99, 'exit', { em: .9, nol: 1 }); Z.lock(198, 3, 0, 1); Z.src = function () { return [205, 3]; };
  function go(m, now) { L.forEach(function (l, i) { var r = i - m, v = r < -1 ? 0 : r <= 3 ? 1 : G.ev.loop >= 4 ? 1 : 0; if (now) { Z.set(l, v); l.to = null; } else if (l.to === null ? l.i !== v : l.to !== v) { l.to = v; if (!v && r === -2) G.snd('flick', i * M + 10, 3, { vol: 1.1, at: 2.05, dur: .3 }); } }); }
  Z.re = function () { go((G.P.x - Z.ox) / M | 0, 1); };
  Z.tick = function (x, y, dt) {
    var e = G.ev, m = clamp(x / M | 0, 0, 8); e.loop = e.loop || 0; if (x < 0 || x > 198) return; if (x > 14) G.stage(3);
    if (x > M * 4.6 && e.loop < 4) { G.P.x -= M; e.loop++; e.away = 1; m--; L.forEach(function (l, i) { l.to = null; Z.set(l, L[i + 1] ? L[i + 1].i : 0); }); N.forEach(function (l, i) { l.to = null; Z.set(l, N[i + 1] ? N[i + 1].i : 0); }); }
    if (e.away && x < M * 2.4 && Math.cos(G.P.a) < -.3 && G.v > 1) { G.P.x -= M; e.away = 0; e.loop = Math.min(e.loop, 2); m--; go(m, 1); }
    if (m !== was) { was = m; go(m); }
    if (e.loop >= 2) N.forEach(function (l, i) { var v = i === m + 1 && G.v > 2 ? .9 : 0; if ((l.to === null ? l.i : l.to) !== v) { l.to = v; G.snd('click', i * M + 10, -7, { vol: .5, low: 1500 }); } });
    G.after = e.loop >= 3 ? 0 : e.loop;                              /* сколько шагов сзади делают после твоих */
    G.once('eleven', e.loop >= 3, function () { G.say('still 11 lol', 'всё ещё 11 лол'); });
    kn -= dt; var dx = (x - 14.9) % M; if (kn < 0 && y < 2.6 && Math.abs(dx) < 1.6 && (G.hit || (e.loop === 2 && !e.kn))) { e.kn = 1; kn = 4; G.snd('knockw', x, -1, { vol: .7, at: .11, dur: 1.15, low: 1400 }); }
  };
  return Z;
}

/* 4. то, что строили для передачи */
function Z4(G) {
  var Z = new World(114, 90, 1, 1), i, tv, scr, plate, four, clk, twelve, tl, ring = 0, t = 0, bl, o; Z.fl = ['conc']; Z.amb = .03; Z.lock(8, 85, 3, 0);
  Z.hard(0, 0, 100, 0, 'drape'); Z.hard(0, 0, 0, 74, 'drape'); Z.hard(0, 74, 100, 74, 'drape', [[6.5, 9.5, 6.8]]); Z.hard(100, 0, 100, 74, 'drape', [[30.5, 33.5, 6.8]]); Z.hard(52, 0, 52, 74, 'drape', [[27, 37]]);
  /* спальня */
  Z.wall(2, 58, 18, 58, 'feath', 'ply'); Z.wall(18, 45, 18, 58, 'feath', 'ply'); Z.wall(2, 45, 2, 58, 'ply', 'feath'); Z.kit(1, 10, 58.28); Z.kit(1, 18.28, 52, 1); Z.floor(2, 46, 18, 58, 'carpb');
  Z.box(6.4, 54.2, 3.5, 6.6, 0, .3, 1.2, 'wood', 'wood'); Z.box(6.4, 54.2, 3.4, 6.5, 0, 1.2, 1.85, 'matt', 'matt', { nol: 1 }); Z.box(6.4, 56.5, 2.4, 1.3, 0, 1.85, 2.2, 'end', 'end', { nol: 1 }); Z.box(6.4, 57.55, 3.6, .22, 0, 0, 3.4, 'wood', 'wood', { nol: 1 });
  Z.flat(12.8, 57.72, 4, 0, 3.1, 7.1, 'window', { em: .12, nos: 1, nol: 1 }); clk = Z.flat(17.72, 50.5, 1.2, PI / 2, 5.5, 6.7, 'clock', { nos: 1, nol: 1 }); bl = Z.lamp(10, 49, 1);
  /* кухня */
  Z.wall(48, 44, 48, 62, 'end', 'ply'); Z.wall(30, 44, 48, 44, 'ply', 'end'); Z.wall(30, 62, 48, 62, 'end', 'ply'); Z.kit(3, 39, 62.28); Z.kit(3, 48.28, 53, 1); Z.kit(3, 39, 43.72); Z.floor(30, 44, 48, 62, 'carpw'); Z.flat(47.72, 53, 9, -PI / 2, 0, 8, 'kitchen', { nol: 1 }); Z.lamp(40, 53, 1);
  function table(x, y, w, d, top) { var b = Z.box(x, y, w, d, 0, 2.2, 2.46, 'wood', top, { nol: 1, topfit: 1 }), q = { nol: 1, nos: 1, fit: 1 }; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) { var X = x + p[0] * (w / 2 - .2), Y = y + p[1] * (d / 2 - .2); Z.s(X - .1, Y, X + .1, Y, 0, 2.2, 'wood', q); Z.s(X, Y - .1, X, Y + .1, 0, 2.2, 'wood', q); }); return b.cap; }
  plate = table(39, 53, 5.4, 2.8, 'plate3'); Z.chair(39, 50.6, PI / 2, 1.45); Z.chair(36.9, 55.4, -PI / 2, 1.45); Z.chair(41.1, 55.4, -PI / 2, 1.45); four = Z.chair(35.1, 53, 0, 1.45); ON(four.g, 0);
  /* гостиная */
  Z.wall(4, 14, 22, 14, 'ply', 'red'); Z.wall(4, 14, 4, 34, 'ply', 'red'); Z.wall(22, 14, 22, 34, 'red', 'ply'); Z.kit(4, 22.28, 24, 1); Z.kit(4, 13, 13.72); Z.floor(4, 14, 22, 34, 'carpr'); Z.flat(13, 17.4, 6.6, PI, 0, 3.3, 'sofa', { back: 'ply' }); Z.flat(13, 28, 2.7, 0, 0, 2.7, 'tv', { back: 'ply' });
  scr = Z.flat(13.3, 27.96, 1.34, 0, 1.22, 2.3, 'noise', { em: 1, one: 1, nos: 1, nol: 1 }); tl = Z.lamp(13, 25.5, .3, 1); Z.lamp(16, 20, .22);
  /* прихожая */
  Z.wall(28, 14, 32, 14, 'ply', 'hall'); Z.wall(35, 14, 46, 14, 'ply', 'hall'); Z.wall(32, 14, 35, 14, 'ply', 'hall', { z0: 6.8 }); Z.wall(28, 14, 28, 34, 'ply', 'hall'); Z.wall(46, 14, 46, 34, 'hall', 'ply'); Z.kit(2, 27.72, 24, 1); Z.kit(2, 46.28, 24, 1); Z.door(32, 14, 0, 'door', { sw: 1 }); Z.s(30, 11.4, 37, 11.4, 0, 8, 'ply'); Z.kit(2, 33.5, 11.5); Z.floor(28, 14, 46, 34, 'carp'); Z.flat(38.6, 18, 1.45, PI, 0, 5.8, 'lampp', { back: 'ply' }); Z.lamp(37, 22, .55); Z.lamp(38.6, 19, .35, 1);
  /* студия */
  for (i = 0; i < 12; i++) { o = (110 + i * 12.73) * PI / 180; var h = Z.chair(83 + Math.cos(o) * 11, 32 + Math.sin(o) * 11, o + PI, 1); if (i === 5) twelve = h; } ON(twelve.g, 0);
  Z.flat(92, 32, 7, -PI / 2, .08, 7.08, 'sun', { back: 'ply' }); Z.wall(95.5, 9, 95.5, 27.4, 'navy', 'ply'); Z.wall(95.5, 36.6, 95.5, 55, 'navy', 'ply'); Z.kit(5, 95.78, 23, 1); Z.kit(5, 95.78, 41, 1); Z.lamp(80, 33, 1); Z.lamp(90, 25, .8); Z.lamp(90, 41, .8);
  Z.lamp(24, 65, .45); Z.lamp(24, 41, .5); Z.lamp(38, 39, .4); Z.lamp(60, 33, .35); Z.lamp(8, 66, .6); Z.lock(100, 32, 0, 1);
  function dial() { if (!TX.clock.img) return; var d = new Date(Date.now() - 42e4), a = (d.getHours() % 12 + d.getMinutes() / 60) * PI / 6, b = d.getMinutes() * PI / 30; TX.clock.set(canv(128, 128, function (x) { x.drawImage(TX.clock.img, 0, 0); x.strokeStyle = '#181410'; x.lineCap = 'butt'; [[a, 26, 6], [b, 41, 4]].forEach(function (h) { x.lineWidth = h[2]; x.beginPath(); x.moveTo(64 - Math.sin(h[0]) * 8, 64 + Math.cos(h[0]) * 8); x.lineTo(64 + Math.sin(h[0]) * h[1], 64 - Math.cos(h[0]) * h[1]); x.stroke(); }); })); }
  Z.src = function (x, y) { return y > 44 ? [24, 43] : x < 52 ? [50, 32] : [98, 32]; };
  Z.re = function (e) { dial(); if (e.plate) { plate.tex = TX.plate4; ON(four.g, 1); } if (e.twelve) ON(twelve.g, 1); if (e.tv) { scr.off = 1; Z.set(tl, 0); } };
  Z.need = ['plate4'];
  Z.tick = function (x, y, dt) {
    var e = G.ev, d; t += dt; G.stage(4); if (t > 20) { t = 0; dial(); }
    if (!e.tv) { G.tick8(function () { var l = TX.noise.lv, i, a, v; for (i = 0; i < l.length; i++) for (a = l[i].d, v = 0; v < a.length; v++) { var q = Math.random() * 255 | 0; a[v] = 0xff000000 | q << 16 | q << 8 | q; } }); if (Math.random() < dt * 1.6) tl.to = rand(.2, .42); d = Math.hypot(x - 13, y - 27); G.loop('static', d < 40 ? .3 / (1 + d * d / 60) : 0, Z.between(x + Z.ox, y + Z.oy, 14, 28) ? 900 : 9000); if (d < 7.5 && y < 27.5) { e.tv = 1; scr.off = 1; tl.to = 0; G.loop('static', 0); G.snd('tvoff', 13, 28, { vol: .8 }); } }
    /* кровать стоит, дома вокруг нет */
    d = Math.hypot(x - 17, y - 50.5); G.loop('clock', d < 24 ? 3.4 / (1 + d * d / 40) : 0, 6000);
    G.once('bed', x > 3 && x < 14 && y > 47.5 && y < 57, function () { G.wait(.9, function () { bl.to = 0; G.hush = 1; G.snd('flick', 10, 49, { vol: .6, at: 2.05, dur: .25 }); G.wait(3.2, function () { bl.to = 1; G.hush = 0; }); }); });
    G.once('eat', x > 32 && x < 46 && y > 46 && y < 61, function () { G.say('thats where we eat', 'тут мы едим'); });
    if (!e.plate && e.eat && (y < 42 || x > 54 || x < 26) && !G.sees(39, 53)) { e.plate = 1; plate.tex = TX.plate4; ON(four.g, 1); }
    /* звонит, пока не подойдёшь */
    d = Math.hypot(x - 38.6, y - 18); if (!e.ring && d < 34 && y < 45 && x > 20 && x < 52) { ring -= dt; if (ring < 0) { ring = 3.05; G.ph = G.snd('phone', 38.6, 18, { vol: .75, at: .05, dur: 2.2 }); } if (d < 6 && G.sees(38.6, 18)) { e.ring = 1; if (G.ph) G.ph.stop(); G.snd('pickup', 38.6, 18, { vol: .6, at: .05, dur: .5 }); } }
    G.once('hear', x > 24 && x < 50 && y < 40 && G.ft > 330, function () { G.wait(3, function () { G.say('i can hear u walking up there lol', 'слышу как ты там ходишь лол'); }); });
    G.once('song', x > 60, function () { G.dies = 1; });
    if (!e.twelve && x > 81 && !G.sees(72.1, 33.2)) { e.twelve = 1; ON(twelve.g, 1); G.wait(.5, function () { G.snd('knock', 72, 33, { vol: .8, at: 1, dur: .25, rate: .56, low: 1200 }); }); }
  };
  return Z;
}

/* 5. только лампы. потом лес */
function Z5(G) {
  var Z = new World(194, 76, 13, 2), i, W = [], mural, ajar, ch = [], fall = -1, fl, hl, end, Q = ['chev', 'dots', 'flow', 'strp', 'feath', 'end'], seq = null, st = 0; Z.lock(-11, 35, 0, 0); Z.need = ['ply'];
  Z.hard(0, 0, 0, 70, 'end', [[33.5, 36.5, 6.8]]); Z.hard(0, 0, 120, 0, 'end'); Z.hard(0, 70, 120, 70, 'end'); Z.hard(120, 0, 120, 70, 'end', [[33.5, 36.5, 6.8]]);
  [[14, 22, 14, 48], [27, 6, 27, 28], [27, 44, 27, 64], [39, 24, 39, 47], [51, 8, 51, 30], [51, 41, 51, 62], [64, 22, 64, 42], [76, 36, 76, 58], [76, 6, 76, 24], [88, 22, 88, 48], [101, 8, 101, 30], [101, 40, 101, 64], [32, 14, 46, 14], [57, 52, 70, 52], [81, 13, 95, 13], [81, 57, 95, 57]].forEach(function (p, i) { W = W.concat(Z.wall(p[0], p[1], p[2], p[3], Q[i % 6], Q[(i + 2) % 6])); });
  [[20, 35], [45, 52], [58, 16], [70, 62], [94, 35], [110, 20], [110, 50]].forEach(function (p) { Z.post(p[0], p[1], .5); }); lamps(Z, [8, 22, 36, 50, 64, 78, 92, 106, 116], [8, 21, 34, 48, 62], .95); fl = Z.lamps.slice(1);
  Z.flat(119.9, 35, 2.5, PI / 2, 7.15, 8.09, 'exit', { em: .95, nol: 1 }); ajar = Z.door(120, 33.5, PI / 2, 'door', { sw: 1 }); ajar.o = ajar.to = .16; ajar.keep = 1;
  Z.hard(120, 26, 136, 26, 'green'); Z.hard(120, 44, 136, 44, 'green'); Z.hard(120.1, 26, 120.1, 44, 'green', [[33.5, 36.5, 6.8]]); Z.floor(120, 26, 136, 44, 'leaves'); Z.ceil(120, 26, 136, 44, 4); mural = Z.s(136, 44, 136, 26, 0, CH, 'forest', { full: 1, fit: 1, em: .3 }); hl = Z.lamp(129, 35, 1.5, 1);
  Z.hard(136, 18, 164, 18, 'drape'); Z.hard(136, 52, 164, 52, 'drape'); Z.hard(136, 18, 136, 26, 'drape'); Z.hard(136, 44, 136, 52, 'drape'); Z.hard(164, 18, 164, 52, 'drape', [[33, 37]]); Z.floor(136, 18, 176, 52, 'conc'); Z.ceil(136, 18, 176, 52, 4);
  Z.hard(164, 33, 175, 33, 'hall'); Z.hard(164, 37, 175, 37, 'hall'); Z.hard(175, 33, 175, 37, 'hall', [[33.5, 36.5, 6.8]]); Z.s(177, 32, 177, 38, 0, CH, 'black', { full: 1 }); end = Z.door(175, 33.5, PI / 2, 'door', { sw: 1, can: false }); Z.flat(174.92, 35, 2.5, PI / 2, 7.1, 8.04, 'onair', { em: 1, nol: 1 });
  for (i = 0; i < 12; i++) ch.push(Z.chair(150, i < 6 ? 21.3 + i * 2.15 : 37.95 + (i - 6) * 2.15, 0, 1)); var h1 = Z.lamp(150, 34, 0), h2 = Z.lamp(170, 35, .25, 1);
  function turn() { W.forEach(function (g) { g.tex = TX.ply; g.tb = null; }); } function fell() { mural.off = 1; Z.floor(122, 26, 136, 44, 'ply'); Z.FT = Z.fl.map(function (n) { return TX[n]; }); Z.set(h1, .95); Z.set(hl, .35); }
  Z.src = function () { return null; };
  Z.re = function (e) { if (e.dark) { turn(); G.silent = 1; G.stage(6); } if (e.fell) fell(); };
  Z.tick = function (x, y, dt) {
    var e = G.ev, P = G.P; G.stage(5);
    if (!e.dark && x > 57 && x < 112) { e.dark = 1; G.P.lockd = 0; seq = fl.filter(function (l) { return l.y < 74 && l.x < 133; }).sort(function (a, b) { return Math.hypot(b.x - P.x, b.y - P.y) - Math.hypot(a.x - P.x, a.y - P.y); }); st = 0; }
    if (seq) {
      var a = st; st += dt; seq.forEach(function (l, i) { var q = i / seq.length * 2.7; if (a <= q && st > q) { Z.set(l, 0); l.to = null; if (i % 4 === 0 || i > seq.length - 6) G.snd('flick', l.x - Z.ox, l.y - Z.oy, { vol: .4, at: 2.05, dur: .25 }); } });
      if (a < 3 && st >= 3) { G.silent = 1; A.quiet(.1); G.wait(.5, function () { turn(); G.snd('scrape', x + 20, y - 12, { vol: 1.7, at: 5.85, dur: 1.4, rate: .6, low: 700 }); G.snd('scrape', x - 14, y + 20, { vol: 1.7, at: 7.3, dur: 1.2, rate: .55, low: 600 }); }); }
      if (st > 6.2) { seq.forEach(function (l) { Z.set(l, l.b); }); seq = null; G.stage(6); G.wait(5, function () { G.say('i cant hear u anymore. where are u', 'я тебя больше не слышу. ты где'); }); G.wait(16, function () { G.say('Thank you for taking your shoes off.\u00a0 The floor is new.', 'Спасибо, что разулись.\u00a0 Пол новый.', 1); }); }
    }
    if (x > 119 && !e.fell) G.loop('wind2', .16 * clamp((x - 119) / 4, 0, 1), 5000);
    if (x > 120 && x < 136 && !e.fell && x > 128.6 && fall < 0) { fall = 0; }
    if (fall >= 0 && !e.fell) {
      fall += dt; var k = clamp(fall / .52, 0, 1), an = k * k * PI / 2, lx = Math.max(x + .5, 136 - Math.sin(an) * 7.4); mural.z1 = Math.max(.15, CH * Math.cos(an)); mural.x0 = mural.x1 = lx + Z.ox; Z.put(mural); if (fall > .1) Z.set(h1, .95);
      if (k >= 1) { e.fell = 1; fell(); G.loop('wind2', 0); A.quiet(.05); var q = S.flags.calm ? .35 : 1; A.sfx('slam', { vol: q, at: .3 }); A.sfx('boom', { vol: q }); A.sfx('slam2', { vol: q, at: .4, rate: .6 }); A.sfx('slam', { vol: q * .8, at: .3, delay: .07, rate: .7 }); G.flash = .16; G.shake = 1; G.save(); }
    }
    if (e.fell && !e.turned && x > 157 && !G.sees(150, 30) && !G.sees(150, 40)) { e.turned = 1; ch.forEach(function (c) { Z.moveChair(c, c.x, c.y, PI); }); }
    if (x > 163) { G.left = clamp(Math.round(174.4 - x), 0, 11); if (x > 172.6 && !e.end) { e.end = 1; end.to = 1; G.snd('handle', 175, 35, { vol: .9, at: 2.2, dur: 1.8 }); G.snd('creak2', 175, 35, { vol: .5, at: 3.4, dur: 1.4 }); G.done(); } } else G.left = 11;
  };
  return Z;
}
var ZONES = [Z1, Z2, Z3, Z4, Z5];
/* ---------- гость ---------- */
/* шаги в записях разной громкости: [секунда, множитель] */
var ST = [[.52, 1.4], [.8, 1.5], [1.04, 1], [1.28, 2.7], [1.53, 2], [3.07, 2.1], [3.29, 1.3]], FAR = [[3.49, 2.4], [4.18, 1.3], [5.62, 1.9], [9.27, 1.9], [12.18, 1], [13.64, 1.5], [15.04, 1.1], [17.18, 1.3], [19.28, 1.1]];
function Game(sc, cv, site) {
  var G = this, M = S.mz, cam = this.cam = new Cam(cv), K = this.K = {}, Z = null, nx = null, prep = 0, W = [], turn = 0, vx = 0, vy = 0, sd = 0, ta = 0, stand = 0, side = 1, oq = [], t8 = 0, pan = null, mt = 0, gap = 0, mus = 0, sav = 0, slow = 0, lastN = 0, zoom = 1.548, now = 0, cost = 12, dead = 0, lost = 0;
  G.P = { x: 0, y: 0, a: 0, v: 0, bob: 0 }; G.ev = {}; G.ft = 0; G.idle = 0; G.spree = 0; G.v = 0; G.after = 0; G.left = 11; G.z = 0; G.site = site; G.sc = sc; G.lvl = 0;
  G.once = function (k, c, fn) { if (c && !G.ev[k]) { G.ev[k] = 1; lost = 0; if (!S.flags.calm || k === 'song') fn(); } };
  G.wait = function (s, fn) { W.push({ t: s, fn: fn }); };
  G.stage = function (n) { if (n > G.lvl) { G.lvl = n; site.stage(n); } };
  G.say = function (en, ru, bear) { site.say(T(en, ru), bear); };
  G.rel = function (x, y) { var dx = x + Z.ox - G.P.x, dy = y + Z.oy - G.P.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - G.P.a; return { d: d, a: Math.atan2(Math.sin(a), Math.cos(a)) }; };
  G.sees = function (x, y) { var r = G.rel(x, y); return Math.abs(r.a) < Math.atan(cam.W / 2 / cam.F) + .12 && (r.d < 5 || Z.between(G.P.x, G.P.y, x + Z.ox, y + Z.oy) === 0); };
  G.behind = function (d) { return [G.P.x - Z.ox - Math.cos(G.P.a) * d, G.P.y - Z.oy - Math.sin(G.P.a) * d]; };
  /* звук из точки: дальше тише, за перегородкой глуше, слева или справа */
  G.snd = function (n, x, y, o) { var r = G.rel(x, y), w = Z.between(G.P.x, G.P.y, x + Z.ox, y + Z.oy), q = {}; for (var k in o) q[k] = o[k]; q.vol = (o.vol || .5) * Math.min(1, 9 / (r.d + 4)) * (w ? .78 : 1); q.pan = clamp(Math.sin(r.a) * .85, -.85, .85); if (w) q.low = Math.min(o.low || 9e3, w > 1 ? 700 : 1300); return A.sfx(n, q); };
  G.step = function (x, y, v, dl) { var f = PS.pick(FAR); G.snd('steps', x, y, { vol: v * 1.9 * f[1], at: f[0], dur: .42, low: 900, delay: dl || .02 }); };
  G.loop = function (n, v, hz) { v = v < .004 || G.hush ? 0 : v; var a = A.amb[n]; if (!v && !a) return; if (a && a.lv !== undefined && Math.abs(a.lv - v) < .004 && a.hz === hz) return; if (a && G.tm - (a.tm || 0) < .18 && v) return; a = A.ambient(n, v, .25) || A.amb[n]; if (a) { a.lv = v; a.hz = hz; a.tm = G.tm; if (hz && a.f) a.f.frequency.value = hz; } };
  G.tick8 = function (fn) { if (G.tm - t8 > .09) { t8 = G.tm; fn(); } }; G.tm = 0;
  G.use = function () { G.hit = 1; Z.doors.forEach(function (d) { if (d.can && Math.hypot((d.x + Math.cos(d.a) * d.w / 2) - G.P.x, (d.y + Math.sin(d.a) * d.w / 2) - G.P.y) < 4.2) d.want = 1; }); };
  G.save = function (img) { if (!Z || dead) return; M = S.mz = { z: G.z, x: +(G.P.x - Z.ox).toFixed(2), y: +(G.P.y - Z.oy).toFixed(2), a: +G.P.a.toFixed(3), ft: Math.round(G.ft), st: G.lvl, ev: G.ev, i: img || (S.mz && S.mz.i) || 0, n: (S.mz && S.mz.n) || 0 }; PS.save(); };
  G.done = function () { dead = 1; PS.flag('mazeDone', (S.flags.mazeDone || 0) + 1); S.mz = null; PS.save(); free(); G.fade = 0; sc.to(function () { PS.go(PS.lr + 'room.html'); }, 1900); };
  G.make = function (n) { var w = ZONES[n](G); return load(w.names().concat(w.need || [])).then(function () { w.bind(); w.light(); return w; }); };
  G.enter = function (w, n) { Z = w; G.zone = w; G.z = n; lost = 0; nx = null; prep = 0; cam.tk = 0; G.w = w; };
  G.start = function (from) {
    var n = from ? from.z : 0; return G.make(n).then(function (w) { G.enter(w, n); var P = G.P; if (from) { G.ev = from.ev || {}; G.ft = from.ft || 0; P.x = from.x + w.ox; P.y = from.y + w.oy; P.a = from.a; P.v = 0; zoom = 1; G.lvl = 0; if (w.re) w.re(G.ev); G.stage(from.st || 0); } else { P.x = w.from[0] + w.ox; P.y = w.from[1] + w.oy; P.a = w.from[2]; P.v = w.from[3]; cam.roll = .0506; if (w.re) w.re({}); } G.fit(); });
  };
  /* размер кадра: примерно 320 на 240 точек, какой бы ни была рамка */
  G.fit = function () { var r = site.box(), k = Math.sqrt([1e5, 72e3, 48e3][slow] / (r.w * r.h)), w = r.w * k, h = r.h * k; if (w > 440) { h *= 440 / w; w = 440; } if (h > 440) { w *= 440 / h; h = 440; } cam.size(w, h); };

  /* управление */
  var coarse = matchMedia('(pointer:coarse)').matches, drag = null; function mine() { return document.pointerLockElement === cv; } function free() { if (mine()) document.exitPointerLock(); } sc.add(free);
  sc.on(document, 'keydown', function (e) { if (!G.run || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.altKey || e.metaKey) return; K[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (/Space|KeyE|Enter/.test(e.code) && !/^(A|BUTTON)$/.test(e.target.tagName)) G.use(); });
  sc.on(document, 'keyup', function (e) { K[e.code] = 0; }); sc.on(window, 'blur', function () { for (var k in K) K[k] = 0; });
  sc.on(document, 'mousemove', function (e) { if (coarse || !(mine() || e.target === cv)) return; G.P.a += clamp(e.movementX || 0, -160, 160) * .0024; G.P.v = clamp(G.P.v - clamp(e.movementY || 0, -160, 160) * .0021, -.62, .62); });
  sc.on(cv, 'pointerdown', function (e) { if (e.pointerType === 'mouse') { cv.focus(); if (mine()) { G.use(); return; } if (cv.requestPointerLock) { var q = cv.requestPointerLock(); if (q && q.catch) q.catch(function () {}); } return; } drag = { x: e.clientX, y: e.clientY, t: Date.now(), m: 0, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  sc.on(cv, 'pointermove', function (e) { if (!drag || drag.id !== e.pointerId) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; G.P.a -= dx * .0062; G.P.v = clamp(G.P.v + dy * .0045, -.62, .62); drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); });
  ['pointerup', 'pointercancel'].forEach(function (n) { sc.on(cv, n, function () { if (drag && Date.now() - drag.t < 260 && drag.m < 8) G.use(); drag = null; }); });

  function blocked(x, y) {                                           /* выталкиваем кружок из стен */
    for (var it = 0; it < 4; it++) { var hit = 0, a = clamp(x - 1, 0, Z.w) >> 2, b = clamp(x + 1, 0, Z.w) >> 2, c = clamp(y - 1, 0, Z.h) >> 2, d = clamp(y + 1, 0, Z.h) >> 2; for (var j = c; j <= d; j++) for (var i = a; i <= b; i++) { var l = Z.grid[j * Z.G + i]; if (l) for (var k = 0; k < l.length; k++) { var g = l[k]; if (g.off || !g.solid || g.open) continue; var ex = g.x1 - g.x0, ey = g.y1 - g.y0, q = clamp(((x - g.x0) * ex + (y - g.y0) * ey) / (ex * ex + ey * ey || 1), 0, 1), dx = x - g.x0 - ex * q, dy = y - g.y0 - ey * q, r = Math.hypot(dx, dy); if (r < .82) { if (r < 1e-4) { dx = 1; dy = 0; r = 1; } x += dx / r * (.822 - Math.min(r, .82)); y += dy / r * (.822 - Math.min(r, .82)); hit = 1; } } } if (!hit) break; } return [x, y];
  }
  function doors(dt) {
    Z.doors.forEach(function (d) {
      var cx = d.x + Math.cos(d.a) * d.w / 2, cy = d.y + Math.sin(d.a) * d.w / 2, r = Math.hypot(cx - G.P.x, cy - G.P.y), f = ((cx - G.P.x) * Math.cos(G.P.a) + (cy - G.P.y) * Math.sin(G.P.a)) / (r || 1); if (d === (Z.out || {}).B) return;
      if (d.can && d.to < 1 && r < 4.2 && f > .55 && (d.want || (r < 3 && G.v > 1))) { if (d === (Z['in'] || {}).A && !d.want) return; d.to = 1; d.g.open = 1; G.snd('creak2', cx - Z.ox, cy - Z.oy, { vol: .34, at: 3.4, dur: 1.7, rate: rand(.85, 1.05) }); if (G.after < 0) G.after = 0; } d.want = 0;
      if (d.to === 1 && !d.keep && r > 7 && d !== (Z.out || {}).A) { d.to = 0; }
      if (d.o !== d.to) { var up = d.to > d.o; d.o = up ? Math.min(d.to, d.o + dt * 1.25) : Math.max(d.to, d.o - dt * 2.6); var a = d.a + d.sw * d.o * 1.72; d.g.x1 = d.x + Math.cos(a) * d.w; d.g.y1 = d.y + Math.sin(a) * d.w; if (!d.o) { d.g.open = 0; G.snd('slam2', cx - Z.ox, cy - Z.oy, { vol: .55, at: .38, low: 1600 }); } }
    });
    Z.doors.forEach(function (d) { if (d.keep && !d.ini) { d.ini = 1; var a = d.a + d.sw * d.o * 1.72; d.g.x1 = d.x + Math.cos(a) * d.w; d.g.y1 = d.y + Math.sin(a) * d.w; } });
    /* одиннадцать футов: первая дверь закрылась, можно подменить всё остальное */
    var o = Z.out; if (!o) return; var X = G.P.x - Z.ox - o.x, Y = G.P.y - Z.oy - o.y, l = X * o.D[0] + Y * o.D[1], s = X * o.R[0] + Y * o.R[1], n = G.z + 1;
    if (!prep && Math.hypot(X, Y) < 46) { prep = 1; G.make(n).then(function (w) { if (!sc.dead) nx = w; }); }
    if (Math.abs(s) < 2 && l > 2.7 && l < 11 && o.A.to === 1) o.A.to = 0;
    if (Math.abs(s) < 2 && l > 1.2 && l < 11 && o.A.o === 0 && nx) { var w = nx, i = w['in'], p = i.p(l, s); G.enter(w, n); G.ev = {}; G.after = 0; G.hush = 0; G.P.a += (i.d - o.d) * PI / 2; G.P.x = p[0] + w.ox; G.P.y = p[1] + w.oy; if (w.re) w.re({}); i.lamp.dip = .5; A.quiet(.6); if (n >= 3) PS.flag('still', 1); G.save(); sc.to(function () { if (ZONES[n + 1]) load(ZONES[n + 1](G).names()); }, 3000); }
  }
  function bulbs(dt) { Z.lamps.forEach(function (l) { if (l.to !== null) { l.q = (l.q || 0) + dt; if (l.q > .16) { Z.set(l, l.to); l.to = null; l.q = 0; } else Z.set(l, l.to < l.i ? l.i * .82 : l.to * .3); } if (l.dip) { l.dip -= dt; if (l.dip <= 0) { l.dip = 0; Z.set(l, l.b); } else Z.set(l, l.b * (Math.sin(l.dip * 9) > 0 ? .25 : .8)); } }); }
  /* далёкая мелодия (старый вальс, src/tools/make_bkmusic.py): играет где-то за стенами. bk0..bk3 по этажам: чем дальше зашёл, тем хуже её помнят */
  function tune(k, at) { A.music('bk' + k, { vol: .001, fade: 2.5, force: 1, at: at || 0 }); var m = A.cur; if (!m) return null; m.g.disconnect(); pan = A.ctx.createStereoPanner ? A.ctx.createStereoPanner() : null; if (pan) { m.g.connect(pan); pan.connect(A.mus); } else m.g.connect(A.mus); m.bk = k; mus = 1; return m; }
  function song(dt) {
    if (!A.ctx) return; var s = Z.src && !G.over && !G.silent ? Z.src(G.P.x - Z.ox, G.P.y - Z.oy) : null, m = A.cur, z = G.z, k = clamp(z, 0, 3);
    if (!mus && s) m = tune(k, rand(0, 60)); if (m && m.bk != null && s && m.bk !== k) m = tune(k, m.e.currentTime || 0);
    if (!m || m.bk == null) return; if (!s) { if (mus === 1) { mus = 0; A.music(null, { fade: 2.5 }); site.track(''); } return; } mt += dt; if (mt < .22) return; var st = mt; mt = 0;
    var r = G.rel(s[0], s[1]), w = Z.between(G.P.x, G.P.y, s[0] + Z.ox, s[1] + Z.oy), v = clamp(.74 - r.d * .0052, .28, .7), rate = [1, .985, .96, .93][k]; if (pan) A.ramp(pan.pan, clamp(Math.sin(r.a) * .7, -.7, .7), .2);
    rate += Math.sin(G.tm * (.5 + k * .3)) * [.001, .006, .014, .024][k]; gap -= st; if (k >= 1 && gap < 0) gap = Math.random() < [0, .04, .1, .16][k] ? rand(.15, .3 + k * .35) : -.01; if (k >= 1 && gap > 0) v *= .12;
    if (G.dies) { G.dies += st; rate = Math.max(.07, .93 - G.dies * .17); v = Math.max(0, .5 - G.dies * .08); if (G.dies > 6) { G.over = 1; mus = 2; A.music(null, { fade: .4 }); site.track(''); return; } }
    try { m.e.playbackRate = rate; } catch (e) {} A.ramp(m.g.gain, G.hush ? 0 : v, gap > 0 ? .08 : .3); m.f.frequency.value = clamp((w ? 2200 : 5200) - r.d * 16 - w * 160, 950, 6000); site.track(k);
  }
  G.frame = function (n) {
    if (dead > 1) return false; if (!Z || document.hidden) { now = n; return; } if (n - now < (cost < 9 ? 12 : 30)) return; var dt = Math.min(.09, (n - now) / 1000), P = G.P, i, t0 = performance.now(); now = n; G.tm += dt;
    var f = (K.ArrowUp || K.KeyW ? 1 : 0) - (K.ArrowDown || K.KeyS ? 1 : 0), s = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0), t = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0); if (drag && Date.now() - drag.t > 260) f = 1; if (dead) f = s = 0;
    ta += (t * 1.9 - ta) * Math.min(1, dt * 9); P.a += ta * dt; var sp = 6.1 * (f && s ? .72 : 1) * (f < 0 ? .7 : 1), wx = (Math.cos(P.a) * f - Math.sin(P.a) * s) * sp, wy = (Math.sin(P.a) * f + Math.cos(P.a) * s) * sp, e = Math.min(1, dt * 8); vx += (wx - vx) * e; vy += (wy - vy) * e;
    var ox = P.x, oy = P.y, q = blocked(P.x + vx * dt, P.y + vy * dt), mv = Math.hypot(q[0] - ox, q[1] - oy); P.x = q[0]; P.y = q[1]; G.v = mv / dt; G.ft += mv; if (G.v < .8) { G.idle += dt; if (G.idle > .3 && !stand) { stand = 1; if (G.after > 0 && G.spree > 2.5) for (i = 0; i < G.after; i++) { var b = G.behind(8 - i * 1.5); G.step(b[0], b[1], .5, .28 + i * .55); } } if (G.idle > 1.6) G.spree = 0; } else { G.idle = 0; stand = 0; G.spree += dt; sd += mv; if (sd > 2.65) { sd = 0; side = -side; var ss = PS.pick(ST); if (!G.silent) A.sfx('run', { vol: .17 * ss[1], at: ss[0], dur: .2, rate: .72, low: 620, pan: side * .12 }); } }
    P.bob = Math.sin(sd / 2.65 * PI) * .055 * Math.min(1, G.v / 5) - (G.shake || 0) * Math.sin(G.tm * 47) * .09; if (G.shake) G.shake = Math.max(0, G.shake - dt * 2.2);
    zoom += ((G.live ? 1 : 1.548) - zoom) * Math.min(1, dt * 1.1); cam.FF = zoom * Math.min(cam.H * .988, cam.W * .95); if (G.live) cam.roll += ([.012, -.02, .016, -.026, .01][G.z] + Math.sin(G.tm * .21) * (.004 + G.z * .003) - cam.roll) * Math.min(1, dt * .8);
    doors(dt); bulbs(dt); G.hit0 = G.hit; if (Z.tick && !dead) Z.tick(P.x - Z.ox, P.y - Z.oy, dt); if (G.hit0) G.hit = 0; for (i = W.length - 1; i >= 0; i--) if ((W[i].t -= dt) <= 0) { var w = W.splice(i, 1)[0]; w.fn(); }
    /* камера сама подбирает яркость, в темноте вытягивает и шумит */
    var ex = clamp(1.05 / (.42 + Z.at(P.x, P.y) * .4 + Z.at(P.x + Math.cos(P.a) * 14, P.y + Math.sin(P.a) * 14) * .42), .82, 1.75); G.ex = G.ex === undefined ? ex : G.ex + (ex - G.ex) * Math.min(1, dt * .9); cam.gain = G.ex + (G.flash > 0 ? 2.6 : 0); if (G.flash > 0) G.flash -= dt; if (G.fade !== undefined) cam.dim = Math.max(0, 1 - (G.fade += dt) / 1.6);
    var wb = [[1, .985, .60], [1, .985, .60], [1, .97, .57], [.99, .96, .74], [.98, 1, .66]][G.z]; for (i = 0; i < 3; i++) cam.wb[i] += (wb[i] - cam.wb[i]) * Math.min(1, dt * .6);
    cam.draw(Z, P, n); G.loop('hum', G.silent ? 0 : clamp(Z.at(P.x, P.y) * .17, .02, .2), 5200); song(dt); site.tick(G, dt); lost += dt; if (lost > 70 && G.z !== 2 && !G.hush) { lost = 25; var gl = Z.goal(); G.snd('creak', gl[0], gl[1], { vol: 4, dur: 3.2, rate: .8 }); }
    sav += dt; if (sav > 4 && !dead) { sav = 0; G.save(); }
    /* слабая машина: кадр поменьше, ход тот же */
    cost += (performance.now() - t0 - cost) * .06; if (cost > 25 && slow < 2 && G.tm > 3 && n - lastN > 3000) { slow++; lastN = n; cost = 16; G.fit(); }
  };
  G.kill = function () { try { if (Z && !dead && G.live) G.save(cv.toDataURL('image/jpeg', .55)); } catch (e) { G.save(); } dead = 2; }; sc.add(function () { ['hum', 'wind', 'wind2', 'static', 'clock'].forEach(function (n) { if (A.amb[n]) A.ambient(n, 0, .3); }); if (A.cur && A.cur.bk != null) A.music(null, { fade: .3 }); });
}
/* ---------- страница вокруг ----------
   0 обычная, с меню; 1 часы встали, опрос пуст; 2 правой колонки нет, меню теряет пункты и путает слова, счётчик считает футы;
   3 чужой язык, шрифт сползает, курсор отстаёт; 4 обои вместо фона, вывесок нет; 5 только картинка; 6 тихо, осталось 11 */
function Site(sc, b) {
  var me = {}, fr = null, oth = null, n = 0, done = 0, clock = 0, ft = -1, hop = 0, box = $('#mzs', b), say = $('#mzn', b), cnt = $('#mzf2', b), last = '', q = [], typing = 0, lang2 = 0, cur = null, mx = 0, my = 0, cx = 0, cy = 0, tr = -1, st = '';
  function $$(s) { return fr ? PS.$$(s, fr) : []; } function one(s) { return fr ? $(s, fr) : null; } function label(a) { for (var i = a.childNodes.length - 1; i >= 0; i--) if (a.childNodes[i].nodeType === 3 && a.childNodes[i].nodeValue.trim()) return a.childNodes[i]; return null; }
  function status(t) { if (t !== st) { st = t; PS.status(t); } } sc.add(function () { PS.status(T('Done', 'Готово')); var s = $('#st'); if (s) s.style.cssText = ''; });
  /* рамку берём у соседней страницы, чтобы меню было такое же, как везде */
  function grab(root, list) { if (location.protocol === 'file:' || !list.length) return Promise.resolve(null); return fetch(root + list[0]).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) { var d = new DOMParser().parseFromString(h, 'text/html'); if (!$('#page #main', d)) return grab(root, list.slice(1)); d.u = root + list[0]; return d; }).catch(function () { return grab(root, list.slice(1)); }); }
  me.frame = function () {
    var L = ['photos.html', 'games.html', 'search.html', 'videos.html'];
    return grab(PS.lr, L).then(function (d) {
      if (sc.dead) return; var h = $('#mzh'); if (!d) { h.className = 'on'; return; }
      PS.$$('link[rel=stylesheet]', d).forEach(function (l) { var f = new URL(l.getAttribute('href'), d.u).href; if (!PS.$$('link[rel=stylesheet]').some(function (x) { return x.href === f; })) { var k = document.createElement('link'); k.rel = 'stylesheet'; k.href = f; document.head.appendChild(k); } });
      PS.$$('#page a[href], #page img[src], #page [background]', d).forEach(function (x) { ['href', 'src', 'background'].forEach(function (a) { var v = x.getAttribute(a); if (v && v[0] !== '#' && !/^(\w+:|\/\/)/.test(v)) x.setAttribute(a, new URL(v, d.u).href); }); });
      fr = document.createElement('div'); [].slice.call($('#page', d).childNodes).forEach(function (c) { fr.appendChild(document.adoptNode(c)); }); var m = one('#main'); m.innerHTML = ''; h.parentNode.insertBefore(fr, h); m.appendChild(b); h.remove(); document.body.className = (d.body.className + ' mzp').trim();
      PS.digits(S.cnt, one('#counter')); var o = one('#ohio'), k = function () { if (o && n < 1) { var t = PS.ohio(); o.textContent = PS.pad(t.getHours()) + ':' + PS.pad(t.getMinutes()) + ':' + PS.pad(t.getSeconds()); } }; k(); sc.iv(k, 1000); var p = one('#poll button'); if (p) p.onclick = function () { PS.go(PS.lr + 'poll.html'); };
      sc.to(function () { grab(ROOT + (PS.ru ? '' : 'ru/'), [d.u.replace(PS.lr, '')]).then(function (x) { oth = x; }); }, 2500);
    });
  };
  me.box = function () { var r = box.getBoundingClientRect(); return { w: Math.max(40, r.width), h: Math.max(30, r.height) }; };
  me.size = function () { if (!b.classList.contains('live')) return; if (n >= 5) { box.style.height = ''; return; } var w = box.parentNode.clientWidth; box.style.height = Math.min(w * .75, (innerHeight - 90) / PS.z) + 'px'; };
  me.live = function () { b.classList.add('live'); me.size(); box.scrollIntoView({ block: 'center' }); };
  var ST = {
    1: function () { var p = one('#poll'); if (p) PS.$$('label', p).forEach(function (l) { l.style.visibility = 'hidden'; }); gone(1); },
    2: function () { $$('.col3 .box').forEach(function (x, i) { sc.to(function () { x.style.visibility = 'hidden'; }, 900 + i * 2600); }); sc.to(function () { var c = one('.col3'); if (c && n > 1) { c.style.display = 'none'; me.size(); } }, 15e3); var y = one('#youare'), o = one('#onl'), t = one('#tick'); if (y) y.textContent = T('You have walked', 'Вы прошли'); if (o) { o.parentNode.textContent = T('feet', 'футов'); } if (t) t.setAttribute('scrollamount', '1'); gone(3); },
    3: function () { hop = 1; lag(); gone(2); },
    4: function () { document.body.style.background = 'url(' + ROOT + 'img/t/wallpaper.gif)'; if (fr) fr.classList.add('mz4'); var t = one('#tick'), a = one('#banner'); if (t) t.textContent = Array(9).join('EXIT 11 FT \u00a0 \u00a0 \u00a0 '); if (a) a.style.visibility = 'hidden'; $$('.menu a').slice(1).forEach(function (a, i) { var l = label(a); if (l) l.nodeValue = i < 5 ? 'KIT ' + (i + 1) : ''; if (i > 4) a.style.visibility = 'hidden'; }); $$('.box>.h').forEach(function (h) { h.textContent = '11'; }); },
    5: function () { document.body.style.background = '#000'; b.classList.add('full'); document.body.classList.add('mzfull'); var bar = $('#bar'); b.style.bottom = (bar ? bar.getBoundingClientRect().height / PS.z : 0) + 'px'; box.style.height = ''; scrollTo(0, 0); },
    6: function () { b.classList.add('hush'); if (cur) cur.style.display = 'none'; }
  };
  me.stage = function (k) { for (; n < k;) { n++; if (ST[n]) ST[n](); } me.size(); if (me.fit) me.fit(); };
  function gone(k) { var a = $$('.menu a').filter(function (x, i) { return i && x.style.visibility !== 'hidden'; }); while (k-- > 0 && a.length > 5) { var i = ri(0, a.length - 1); a[i].style.visibility = 'hidden'; a.splice(i, 1); } }
  function mix() { var a = $$('.menu a').filter(function (x, i) { return i && x.style.visibility !== 'hidden'; }); if (a.length < 2) return; a = PS.shuffle(a); var p = label(a[0]), r = label(a[1]); if (p && r) { var t = p.nodeValue; p.nodeValue = r.nodeValue; r.nodeValue = t; } }
  /* соседняя страница на чужом языке, слова с неё проступают сюда */
  function leak() {
    if (!oth) return; var S1 = ['.menu a', '.box>.h', '.foot .s', '#youare', '#momok'], s = S1[lang2++ % 7 < 4 ? 0 : ri(1, 4)], a = $$(s), o = PS.$$(s, oth), i = ri(s === '.menu a' ? 1 : 0, a.length - 1), p = a[i] && label(a[i]), r = o[i] && label(o[i]); if (p && r) p.nodeValue = r.nodeValue;
    if (a[i]) { a[i].style.position = 'relative'; a[i].style.top = rand(0, Math.min(5, lang2 * .3)) + 'px'; a[i].style.letterSpacing = rand(-.4, Math.min(3, lang2 * .16)) + 'px'; if (lang2 % 3 === 0) a[i].style.fontFamily = PS.pick(['Times New Roman', 'Courier New', 'Arial Narrow']) + ', serif'; }
    if (oth && lang2 === 5) { var c = $('#mzt', b); if (c) c.textContent = PS.ru ? 'behind' : 'сзади'; }
  }
  function lag() { if (matchMedia('(pointer:coarse)').matches || cur) return; cur = PS.el('img', 'position:fixed;left:0;top:0;width:12px;height:19px;z-index:99999;pointer-events:none;display:none;transform-origin:0 0'); cur.src = ROOT + 'img/d/cur.gif'; cur.alt = ''; sc.node(cur); sc.on(document, 'pointermove', function (e) { if (e.pointerType !== 'mouse' || document.pointerLockElement) return; mx = e.clientX; my = e.clientY; if (cur.style.display === 'none') { cur.style.display = ''; cx = mx; cy = my; document.body.classList.add('mznc'); } }); }
  me.track = function (z) { if (z === tr) return; tr = z; var t = $('#trk'), s = 'beautiful_ohio.wav'; if (t) t.textContent = '\u266B ' + (z === '' ? T('(silence)', '(тишина)') : s.slice(0, Math.max(1, Math.ceil(s.length * [1, 1, .6, .25][z])))); };
  /* братья подписывают фотки снизу */
  me.say = function (t, bear) { q.push([t, bear]); if (!typing) next(); };
  function next() { var x = q.shift(); if (!x || sc.dead) { typing = 0; return; } typing = 1; say.className = x[1] ? 'be' : ''; say.innerHTML = x[1] ? '' : '<b>' + T('danny', 'дэнни') + ':</b> '; var s = document.createElement('span'), i = 0; say.appendChild(s); (function k() { s.textContent = x[0].slice(0, ++i); sc.to(i < x[0].length ? k : function () { sc.to(next, 7e3); }, i < x[0].length ? (x[1] ? 55 : rand(35, 120)) : 10); })(); }
  me.tick = function (G, dt) {
    var f = Math.floor(G.ft); if (n >= 2 && n < 6 && f !== ft && f % 2 === 0) { ft = f; PS.digits(f, n < 5 ? one('#counter') : cnt); if (f - done > 34) { done = f; if (n === 2) { gone(1); mix(); } if (n === 3) { leak(); if (Math.random() < .4) gone(1); mix(); } } if (n === 3 && f - hop > 9) { hop = f; leak(); } }
    if (n === 6 && G.left !== ft) { ft = G.left; PS.digits(ft, cnt); }
    if (n >= 2) status(n === 6 && !G.left ? T('Done', 'Готово') : T('(' + (n === 6 ? G.left : 11) + ' items remaining) Downloading picture kit_' + clamp(G.z, 1, 4) + '.jpg...', '(Осталось: ' + (n === 6 ? G.left : 11) + ') Загрузка рисунка kit_' + clamp(G.z, 1, 4) + '.jpg...'));
    if (cur && cur.style.display !== 'none') { var k = Math.min(1, dt * (n > 3 ? 3.2 : 5)); cx += (mx - cx) * k; cy += (my - cy) * k; cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px) scale(' + PS.z + ')'; cur.style.visibility = document.pointerLockElement ? 'hidden' : ''; }
  };
  sc.on(window, 'resize', function () { me.size(); if (me.fit) me.fit(); });
  return me;
}

/* ---------- вход: обычная фотка, на которую можно нажать ---------- */
/* roshtapes.com/backrooms */
PS.init.mz_door = function () { location.replace(PS.lr + 'maze.html'); };
PS.init.maze2 = function (sc) {
  var b = $('#mzb'), pic = $('#mzp', b), cv = $('#mzc', b); if (!b || !cv) return; if (S.mz && !(S.mz.z >= 0 && S.mz.z < ZONES.length)) S.mz = null;
  var site = Site(sc, b), G = PS._mz = new Game(sc, cv, site), M = S.mz, ready = null, on = 0; site.fit = function () { if (G.w) G.fit(); };
  if (M) { if (M.i) pic.src = M.i; $('#mzn', b).innerHTML = '<b>' + T('danny', 'дэнни') + ':</b> ' + T('i kept ur place lol', 'я место запомнил лол'); $('#mzr', b).style.display = ''; }
  site.frame().then(function () { if (!sc.dead && pic.complete) PS.load56(pic, 900, 14); });
  function get() { return ready || (ready = G.start(M)); } sc.to(get, 700);
  function open() {
    if (on) return; on = 1; A.unlock(); A.sfx('click', { vol: .4 }); PS.flag('maze', 1); cv.style.cursor = 'progress'; b.classList.add('wait');
    get().then(function () { if (sc.dead) return; b.classList.remove('wait'); cv.style.cursor = ''; site.live(); G.run = 1; G.fit(); if (!M) G.cam.still = 1; sc.raf(G.frame); sc.to(function () { G.cam.still = 0; G.live = 1; }, M ? 0 : 1100); cv.focus({ preventScroll: true }); $('#mzn', b).innerHTML = matchMedia('(pointer:coarse)').matches ? T('drag on the picture to look. hold the button to walk.', 'води пальцем по картинке, чтоб смотреть. держи кнопку, чтоб идти.') : T('arrow keys or WASD to walk, mouse to look. click the picture to hold the mouse, Esc lets it go.', 'ходить стрелками или WASD, смотреть мышкой. нажми на картинку, чтоб мышка держалась, Esc отпускает.'); var hp = $('#mzn', b).textContent; sc.to(function () { if ($('#mzn', b).textContent === hp) $('#mzn', b).textContent = ''; }, 4e4); if (!M) sc.to(function () { site.say(T('go where the music is. its louder by the door', 'иди туда где музыка. у двери она громче')); }, 14e3); });
  }
  sc.on(pic, 'click', open); sc.on(pic, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  sc.on($('#mzr', b), 'click', function (e) { e.preventDefault(); e.stopPropagation(); S.mz = null; G.kill(); S.mz = null; PS.save(); PS.go(location.href, false); });
  PS.$$('[data-k]', b).forEach(function (x) { var k = x.getAttribute('data-k'), up = function () { G.K[k] = 0; x.classList.remove('dn'); }; sc.on(x, 'pointerdown', function (e) { e.preventDefault(); G.K[k] = 1; x.classList.add('dn'); try { x.setPointerCapture(e.pointerId); } catch (q) {} if (!on) open(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { sc.on(x, n, up); }); sc.on(x, 'contextmenu', function (e) { e.preventDefault(); }); });
  sc.on(window, 'pagehide', function () { G.kill(); }); sc.add(function () { G.kill(); });
};
})();
