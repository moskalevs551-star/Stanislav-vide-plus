/* tapes.js -- the vcr from room 2. it works better than the new one. jess, 11/2019
   play is real time. ff and rew are ff and rew. it does not stop where you'd think */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, FX = PS.fx, $ = PS.$, $$ = PS.$$, rand = PS.rand, IMG = PS.root + 'img/tapes/';
var M = S.tp = S.tp || { o: [], z: {} };
var sec = function (s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; }, hms = function (s) { var g = s < 0 ? '-' : ''; s = Math.abs(Math.floor(s)); return g + Math.floor(s / 3600) + ':' + PS.pad(Math.floor(s / 60) % 60) + ':' + PS.pad(s % 60); };
/* saturdays. then second saturdays. one monday */
function date(n) { var d; if (n < 116) return new Date(1991, 8, 7 + 7 * (n - 1)); if (n === 235) return new Date(2003, 10, 10); d = new Date(1993, 11 + n - 116, 1); d.setDate(8 + (6 - d.getDay() + 7) % 7); return d; }
function fmt(d) { return PS.ru ? PS.pad(d.getDate()) + '.' + PS.pad(d.getMonth() + 1) + '.' + d.getFullYear() : (d.getMonth() + 1) + '/' + d.getDate() + '/' + d.getFullYear(); }

/* ---------- snow, made once ---------- */
var NZ;
function snow() { if (NZ) return NZ; NZ = []; for (var i = 0; i < 6; i++) { var c = document.createElement('canvas'), w = c.width = 210, h = c.height = 160, x = c.getContext('2d'), d = x.createImageData(w, h), v = 0; for (var k = 0; k < d.data.length; k += 4) { if (Math.random() < .62) v = Math.random() * 255; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); NZ.push(c); } return NZ; }
var PICS = {};
function pic(n) { if (/^(black|bars|none)$/.test(n)) return null; if (!PICS[n]) { PICS[n] = new Image(); PICS[n].src = n.indexOf('/') > 0 ? PS.root + 'img/' + n : IMG + n.replace(/2$/, function (q) { return n === 'chair2' ? '' : q; }) + '.jpg'; } return PICS[n]; }

/* ---------- the tube ---------- */
function Tube(sc, cv) {
  var x = cv.getContext('2d'), W = cv.width, H = cv.height, b = document.createElement('canvas'), y = b.getContext('2d'), n = 0, last = 0, N = snow();
  var o = { mode: 'off', pic: 'black', dbl: 0, err: 0, under: '', cue: 0, lum: 1, zoom: 0, sn: .1, osd: '', bar: null, roll: 0, vid: null, crop: 1 };
  b.width = W; b.height = H;
  function shot(name, dx, dy, a) {
    if (name === 'bars') { ['#a8a8a8', '#a8a800', '#00a8a8', '#00a800', '#a800a8', '#a80000', '#0000a8'].forEach(function (c, i) { y.fillStyle = c; y.fillRect(i * W / 7 + dx, 0, W / 7 + 1, H); }); y.fillStyle = '#101010'; y.fillRect(W * .16 + dx, H * .36, W * .68, H * .26); y.fillStyle = '#e8e8e0'; y.font = 'bold 16px Hlv16, Arial'; y.textAlign = 'center'; y.fillText(T('PLEASE STAND BY', 'НЕ ПЕРЕКЛЮЧАЙТЕСЬ'), W / 2 + dx, H * .47); y.font = '11px Hlv11, Arial'; y.fillText('CABLE 5', W / 2 + dx, H * .56); y.textAlign = 'left'; return; }
    var i = o.vid || pic(name); if (!i || !(o.vid ? i.readyState > 1 : i.complete && i.naturalWidth)) return;
    var z = 1.05 + o.zoom, iw = o.vid ? i.videoWidth : i.naturalWidth, ih = (o.vid ? i.videoHeight : i.naturalHeight) * o.crop, sw = o.crop < 1 ? iw * o.crop : iw; y.globalAlpha = a; y.save(); if (name === 'chair2') { y.translate(W, 0); y.scale(-1, 1); }
    y.drawImage(i, 0, 0, sw, ih, (W - W * z) / 2 + dx, (H - H * z) / 2 + dy, W * z, H * z); y.restore(); y.globalAlpha = 1;
  }
  function draw() {
    var i, s, h, e = o.err, c = o.cue; n++; x.globalAlpha = 1;
    if (o.mode === 'off') { x.fillStyle = '#050606'; x.fillRect(0, 0, W, H); return; }
    if (o.mode === 'blue') { x.fillStyle = '#1212a4'; x.fillRect(0, 0, W, H); x.globalAlpha = .05; x.drawImage(N[n % 6], 0, 0, W, H); x.globalAlpha = 1; osd(); lines(); return; }
    y.fillStyle = '#060606'; y.fillRect(0, 0, W, H);
    shot(o.pic, Math.sin(n * .31) * .5, n % 71 < 2 ? 2 : 0, o.lum); if (o.dbl) shot(o.pic, 24 + Math.sin(n * .05) * 2, -3, .42); if (o.under && e > 5) shot(o.under, 0, 0, .16 + (e - 5) * .08);
    y.fillStyle = 'rgba(0,0,0,' + (Math.random() * .07) + ')'; y.fillRect(0, 0, W, H);
    var r = o.roll > 0 ? Math.floor(o.roll * 26) % H : 0; if (o.roll > 0) o.roll--;
    for (i = 0; i < H; i += 5) { s = Math.sin(i * .09 + n * .21) * .45 + (Math.random() < .015 + e * .012 ? rand(-9, 9) : 0) + (c ? Math.sin(i * .04 + n) * 3 : 0); x.drawImage(b, 0, i, W, 5, s, (i + r) % H, W, 5); if (s > 0) { x.fillStyle = '#060606'; x.fillRect(0, (i + r) % H, s, 5); } }
    x.globalAlpha = o.sn + e * .02; x.drawImage(N[n % 6], 0, 0, W, H);
    var k = c ? 4 : Math.min(4, Math.ceil(e / 2)); for (i = 0; i < k; i++) { h = c ? 13 : 5 + e * 5; s = c ? (i * H / 4 + n * 2.3 * c) % (H + 20) - 10 : (n * 2.6 + i * 83) % (H + 80) - 40; if (s < -10) s += H + 20 * (c ? 1 : 0); x.globalAlpha = c ? .75 : .62; x.drawImage(N[(n + i) % 6], 0, 0, 90, 12, -8, s, W + 16, h); x.globalAlpha = .8; x.drawImage(b, 0, Math.max(0, Math.min(H - 6, s + h)), W, 6, rand(6, 26), s + h, W, 6); }
    x.globalAlpha = .8; x.drawImage(b, 0, H - 9, W, 9, 22, H - 9, W, 9); x.globalAlpha = .55; x.drawImage(N[(n * 2) % 6], 0, 0, 120, 8, 0, H - 8, W, 8);
    x.globalAlpha = .6; x.fillStyle = '#fff'; for (i = 0; i < 3; i++) if (Math.random() < .16 + e * .05) x.fillRect(rand(0, W), rand(0, H), rand(3, 34), 1);
    x.globalAlpha = 1; osd(); lines();
  }
  function lines() { x.fillStyle = 'rgba(0,0,0,.16)'; for (var i = 0; i < H; i += 2) x.fillRect(0, i, W, 1); }
  function put(t, a, q) { x.font = 'bold 16px Cour16, "Courier New", monospace'; x.fillStyle = '#000'; x.fillText(t, a + 2, q + 2); x.fillStyle = '#f2f2f2'; x.fillText(t, a, q); }
  function osd() { if (o.osd) put(o.osd, 24, 34); if (o.bar != null) { put('TRACKING', 24, H - 42); x.fillStyle = '#000'; x.fillRect(24, H - 36, 164, 12); x.fillStyle = '#f2f2f2'; for (var i = 0; i <= 18; i++) x.fillRect(27 + i * 8.6, H - (i === o.bar + 9 ? 35 : 32), 4, i === o.bar + 9 ? 10 : 4); } }
  sc.raf(function (t) { if (t - last < 62) return; last = t; draw(); }); return o;
}
/* ---------- the green numbers ---------- */
var SG = [119, 36, 93, 109, 46, 107, 123, 37, 127, 111];
function Clock(cv) {
  var x = cv.getContext('2d'), was = ''; return function (t, m, rec) {
    if (t + m + rec === was) return; was = t + m + rec; x.fillStyle = '#060707'; x.fillRect(0, 0, cv.width, cv.height); var p = 20, w = 18, h = 36, y = 24;
    for (var i = 0; i < t.length; i++) { var c = t[i]; if (c === ':') { x.fillStyle = '#54e6cf'; x.fillRect(p + 1, y + 10, 4, 4); x.fillRect(p + 1, y + 24, 4, 4); p += 11; continue; } var s = c === '-' ? 8 : c === ' ' ? 0 : SG[+c], R = [[3, 0, w - 6, 4], [0, 3, 4, 14], [w - 4, 3, 4, 14], [3, 16, w - 6, 4], [0, 19, 4, 14], [w - 4, 19, 4, 14], [3, h - 4, w - 6, 4]]; R.forEach(function (q, k) { x.fillStyle = s & (1 << k) ? '#54e6cf' : '#0b1514'; x.fillRect(p + q[0], y + q[1], q[2], q[3]); }); p += w + 7; }
    x.font = 'bold 13px Hlv13, Arial'; x.fillStyle = '#54e6cf'; x.fillText(m, 190, 34); if (rec) { x.fillStyle = '#ff3a22'; x.fillText('REC', 190, 58); } else { x.fillStyle = '#23504a'; x.fillText('VHS', 190, 58); }
  };
}
function fitset(sc) { function f() { var e = $('#tset'), w = document.documentElement.clientWidth; if (e) e.style.zoom = innerWidth < 780 ? Math.min(1, (w - 4) / 470) : 1; } f(); sc.on(window, 'resize', f); }

/* ---------- one tape ---------- */
PS.init.tape = function (sc) {
  var q = new URLSearchParams(location.search).get('n') || '', n = +q || 0, X = PS.tapes || {}, t = X[n], pap = $('#tpap'); fitset(sc);
  if (q === 'visit' && M.o.length > 4) { visit(sc); return; }
  if (!t) { PS.go(PS.lr + 'tapes/index.html' + (n > 0 && n < 413 ? '#t' + n : ''), false); return; }
  if (M.o.indexOf(n) < 0) { M.o.push(n); PS.save(); }
  var ks = Object.keys(X).map(Number), at = ks.indexOf(n), L = [], P = t.t.split(' + '), dur = sec(P[0]), tail = P[1] ? sec(P[1]) : 0;
  t.x.trim().split('\n').forEach(function (s) { var m = /^(\d\d:\d\d) (.*)$/.exec(s), f = [], p = '', b; if (!m) return; b = m[2].replace(/\s*\{([^}]*)\}/g, function (_, c) { if (c[0] === '=') p = c.slice(1); else f.push(c.split(' ')); return ''; }); L.push({ t: n < 116 && m[1] === '11:56' ? 3360 : sec(m[1]), c: m[1], b: b, f: f, p: p }); });
  document.title = n + ' / 19-0611';
  /* paper */
  $('#tpnav').innerHTML = (at > 0 ? '<a href="' + PS.lr + 'tape.html?n=' + ks[at - 1] + '">&lt;&lt; ' + ks[at - 1] + '</a>' : '') + ' &nbsp; <a href="' + PS.lr + 'tapes/index.html#t' + n + '">' + T('shelf', 'полка') + '</a> &nbsp; ' + (at < ks.length - 1 ? '<a href="' + PS.lr + 'tape.html?n=' + ks[at + 1] + '">' + ks[at + 1] + ' &gt;&gt;</a>' : '');
  function row(a, b) { return '<tr><td class="k">' + a + '</td><td>' + b + '</td></tr>'; }
  var lab = PS.esc(t.l); if (t.ch) lab = lab.replace(/(CHANNEL|КАНАЛ)/, '<a href="' + PS.lr + 'yt/index.html">$1</a>');
  function sheet() {
    var z = M.z[n] && t.z ? '<div class="tl tz"><span class="tc">+0:40</span><span class="tb">' + t.z.split(' / ').map(PS.esc).join('<br>') + '</span></div>' : '';
    pap.innerHTML = '<div class="tpn">' + n + '</div><table class="tpf" cellpadding="0" cellspacing="0">' + row(T('date', 'дата'), fmt(date(n))) + row(T('length', 'длина'), t.t) + row(T('label', 'наклейка'), lab) + row(T('condition', 'состояние'), PS.esc(t.c)) + (n > 115 && n < 205 ? row(T('mfr.', 'завод'), 'lot 2001') : '') + '</table>' +
      '<div class="tpx">' + L.map(function (l, i) { return '<div class="tl"><a href="#" class="tc" data-i="' + i + '">' + l.c + '</a><span class="tb">' + PS.esc(l.b) + '</span></div>'; }).join('') + z + '</div>' + (t.j ? '<div class="tpj">' + PS.esc(t.j).replace(/\n\n/g, '<br><br>') + '</div>' : '');
    $$('.tpx a.tc', pap).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); e.stopPropagation(); seek(Math.max(0, L[+a.dataset.i].t - 4)); }; });
  }
  sheet();
  /* deck */
  var tube = Tube(sc, $('#tcv')), clk = Clock($('#tdsp')), st = { m: 'load', pos: sec(t.k), trk: 0, to: null, rate: 0 }, off = [0, 1, -2, 0, 2, -1, 0][n % 7], loop = null, run = 0, off40 = 0, osdT = 0, barT = 0, on = 1, prev, evil = 0;
  tube.dbl = t.dbl || 0; tube.under = n < 116 ? 'desk' : n < 205 ? 'stools' : n < 279 ? 'curtain' : 'bunk'; L.forEach(function (l) { if (l.p) pic(l.p); }); pic(t.p); pic(tube.under);
  function say(s, ms) { tube.osd = s; clearTimeout(osdT); if (ms) osdT = sc.to(function () { tube.osd = ''; }, ms); }
  function hush() { if (loop) { loop.stop(); loop = null; } A.ambient('vhs_play_loop', 0, .2); A.ambient(room(), 0, .2); }
  function room() { return n < 116 ? 'studio_empty_large' : n < 176 ? 'hum' : 'pcfan'; }
  function go(m) {
    if (evil) return; var w = st.m; hush(); st.m = m; tube.cue = 0;
    if (m === 'play') { tube.mode = 'play'; tube.roll = w === 'stop' || w === 'load' ? 9 : 0; say('PLAY  \u25BA', 3200); if (w === 'stop' || w === 'load') A.sfx('vhs_startup', { vol: .3 }); A.ambient('vhs_play_loop', .11, 1.5); if (!t.dbl) A.ambient(room(), n < 116 ? .16 : .1, 2.5); else A.ambient('hum', .14, 2); }
    if (m === 'ff' || m === 'rew') { tube.mode = 'play'; tube.cue = m === 'ff' ? 1 : -1; st.rate = 20; say(m === 'ff' ? 'FF  \u25BA\u25BA' : 'REW  \u25C4\u25C4', 0); if (m === 'rew') A.sfx('vhs_rewind_start', { vol: .25, dur: 1.4 }); loop = A.sfx(m === 'ff' ? 'vhs_cue_loop' : 'vhs_rewind_loop', { vol: .2, loop: true }); }
    if (m === 'stop') { A.sfx('vhs_stop', { vol: .4 }); tube.mode = 'blue'; say('STOP  \u25A0', 2600); st.to = null; run = 0; }
  }
  function seek(s) { if (st.m === 'load' || !on) return; st.to = s; if (Math.abs(st.pos - s) < 2) { st.pos = s; go('play'); return; } go(s > st.pos ? 'ff' : 'rew'); st.rate = Math.max(30, Math.abs(st.pos - s) / 1.7); st.fix = 1; }
  function out() { st.m = 'load'; hush(); tube.mode = 'blue'; say('EJECT', 0); A.sfx('vhs_eject', { vol: .45 }); sc.to(function () { PS.go(PS.lr + 'tapes/index.html#t' + n); }, 1700); }
  function key(k) {
    if (k !== 'trk') A.sfx('click', { vol: .3 }); if (evil) return;
    if (k === 'pow') { on = !on; if (!on) { if (st.m !== 'load') { hush(); st.m = 'stop'; } tube.mode = 'off'; A.sfx('crtoff', { vol: .3 }); } else { tube.mode = 'blue'; A.sfx('crton', { vol: .25 }); say('STOP  \u25A0', 2600); } return; }
    if (!on || st.m === 'load') return; st.fix = 0; st.to = null;
    if (k === 'stop') { if (st.m === 'stop') out(); else go('stop'); }
    if (k === 'play' && st.m !== 'play') { if (st.pos >= dur + tail) { go('rew'); return; } go('play'); }
    if (k === 'ff' && st.m !== 'ff') { if (st.pos < dur - 6) go('ff'); else A.sfx('vhs_rewind_stop', { vol: .25, dur: .6 }); }
    if (k === 'rew' && st.m !== 'rew') { if (st.pos > 0) go('rew'); else A.sfx('vhs_rewind_stop', { vol: .25, dur: .6 }); }
  }
  function trk(d) { if (!on || evil) return; A.sfx('click', { vol: .22 }); st.trk = Math.max(-9, Math.min(9, st.trk + d)); tube.bar = st.trk; clearTimeout(barT); barT = sc.to(function () { tube.bar = null; }, 2400); }
  $$('[data-k]').forEach(function (b) { sc.on(b, 'click', function (e) { e.preventDefault(); e.stopPropagation(); var k = b.dataset.k; if (k === 't-') trk(-1); else if (k === 't+') trk(1); else key(k); }); });
  function at_(p) { var r = t.p; L.forEach(function (l) { if (l.p && l.t <= p) r = l.p; }); return r; }
  function tail_() { if (!t.z || M.z[n]) return; M.z[n] = 1; PS.save(); var y = scrollY; sheet(); scrollTo(0, y); var e = $('.tz .tb', pap); if (e) { var s = t.z.replace(/ \/ /g, '\n'); e.style.whiteSpace = 'pre-wrap'; FX.type(sc, e, s, 13); } }
  prev = performance.now();
  sc.iv(function () {
    var now = performance.now(), d = Math.min(1, (now - prev) / 1000), a = st.pos; prev = now; if (evil) return;
    if (st.m === 'play') st.pos += d;
    else if (st.m === 'ff' || st.m === 'rew') { if (!st.fix) st.rate = Math.min(210, st.rate * (1 + d * 1.1)); st.pos += d * st.rate * (st.m === 'ff' ? 1 : -1); if (st.to != null && (st.m === 'ff' ? st.pos >= st.to : st.pos <= st.to)) { st.pos = st.to; st.to = null; st.fix = 0; go('play'); } else if (st.m === 'ff' && st.pos >= dur - 6) { st.pos = dur - 6; go('stop'); } else if (st.m === 'rew' && st.pos <= 0) { if (n === 5 && !S.flags.tp5 && !S.flags.calm) { below(); return; } st.pos = 0; A.sfx('vhs_rewind_stop', { vol: .35 }); go('stop'); } }
    if (st.m === 'play') {
      L.forEach(function (l) { if (l.t > a && l.t <= st.pos) l.f.forEach(function (f) { if (l.t < dur || n === 412) A.sfx(f[0], { vol: +f[1] || .3, dur: +f[2] || 7, low: /^c_|^radio/.test(f[0]) ? 1500 : 5200 }); }); });
      if (a < dur && st.pos >= dur) { A.ambient(room(), 0, .2); if (!tail) A.sfx('static', { vol: .05, dur: .5 }); }
      if (tail && a < dur + 40 && st.pos >= dur + 40) { if (t.zs) { var z = t.zs.split(' '); A.sfx(z[0], { vol: +z[1], dur: +z[2] || 11, low: 2600 }); } A.ambient('wind_under_door', .06, .4); tail_(); }
      if (st.pos >= dur + (tail || 9)) { st.pos = dur + tail; A.ambient('wind_under_door', 0, .2); if (n === 412) { hush(); st.m = 'load'; tube.mode = 'blue'; tube.osd = ''; A.sfx('vhs_eject', { vol: .45 }); clk('     ', '', 0); return; } go('stop'); sc.to(function () { if (st.m === 'stop') go('rew'); }, 2600); }
    }
    if (st.m === 'play' || tube.cue) { var p = st.pos, k = at_(p); tube.lum = 1; if (p >= dur) { k = 'black'; tube.sn = .05; if (tail && p >= dur + 40) { k = 'door'; tube.lum = .16; tube.sn = .2; } } else tube.sn = k === 'black' ? .06 : .1; tube.pic = k; }
    if (n === 187) { var dk = st.m === 'play' && st.pos >= 2470 && st.pos < 2510 ? 1 : 0; if (dk !== off40) { off40 = dk; pap.style.visibility = $('#tpnav').style.visibility = dk ? 'hidden' : ''; } }
    tube.err = st.m === 'play' ? Math.abs(st.trk - off) + (tube.roll > 0 ? 3 : 0) : 0;
    if (n === 116 && st.m === 'stop' && st.pos < dur) st.pos += d;   /* i know. i had it looked at */
    if (st.m !== 'load') clk(hms(st.pos), st.m === 'play' ? '\u25BA' : st.m === 'ff' ? '\u25BA\u25BA' : st.m === 'rew' ? '\u25C4\u25C4' : '', n === 235 && st.m === 'play' && st.pos >= 3151);
  }, 100);
  /* tape 5 has something in front of it */
  function below() {
    evil = 1; hush(); tube.cue = 0; tube.osd = ''; tube.err = 4; tube.pic = 'mask'; pic('mask2'); tube.lum = 0; tube.sn = .05; var s = 0, h = A.sfx('cass_rewind_dying', { vol: .22, dur: 9 });
    var iv = sc.iv(function () { s += .1; clk(hms(-s * 1.4 - 1), '\u25C4', 0); if (s > 5) { tube.lum = Math.min(.75, (s - 5) / 11); tube.zoom = Math.max(0, (s - 5) * .035); tube.err = Math.max(0, 4 - (s - 5) * .5); } if (s > 14.2) { clearInterval(iv); h.stop(); hit(); } }, 100);
    function hit() {
      S.flags.tp5 = 1; PS.save(); var l = FX.layer(sc, 'background:#000;overflow:hidden', '<canvas width="320" height="252" style="width:100%;height:100%;display:block"></canvas>'), s2 = new PS.Scope(), u = Tube(s2, $('canvas', l)); sc.add(function () { s2.end(); }); u.mode = 'play'; u.pic = 'mask2'; u.sn = .16; u.err = 2; u.zoom = .1; A.sfx('jump2', { vol: .8 });
      var z = sc.iv(function () { u.zoom += .09; }, 60); sc.to(function () { u.pic = 'black'; clearInterval(z); }, 950);
      sc.to(function () { s2.end(); l.remove(); tube.zoom = 0; tube.lum = 1; tube.err = 0; tube.mode = 'blue'; st.pos = 0; evil = 0; out(); }, 3400);
    }
  }
  /* it goes in by itself. the tab is broken off, so it plays by itself */
  tube.mode = 'blue'; A.sfx('vhs_insert', { vol: .4 }); clk(hms(st.pos), '', 0); sc.to(function () { A.sfx('vhs_load', { vol: .35 }); }, 900); sc.to(function () { if (on && st.m === 'load') { go('play'); st.trk = 0; } }, 2700);
  sc.on(document, 'keydown', function (e) { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === ' ') { e.preventDefault(); key(st.m === 'play' ? 'stop' : 'play'); } });
};

/* ---------- the one that isn't on the list ---------- */
var SEEN = { index: ['reads the warning. clicks it anyway', 'читает предупреждение. всё равно нажимает'], home: ['reads the front page', 'читает главную'], guestbook: ['reads the guestbook. scrolls down for a while', 'читает гостевую. долго листает вниз'], bagel: ['reads about the dog', 'читает про собаку'], danny: ['reads the danny page', 'читает страницу дэнни'], ryan: ['reads the ryan page', 'читает страницу рая'], photos: ['looks at the pictures', 'смотрит фотки'], 'photos_house': ['looks at the house', 'смотрит дом'], house: ['walks around the house', 'ходит по дому'], blog_2003: ['reads 2003', 'читает 2003-й'], blog_2001: ['reads 2001', 'читает 2001-й'], suspended: ['reloads. reloads. reloads', 'обновляет. обновляет. обновляет'], maze: ['goes in', 'заходит'], bear5: ['looks at the bear', 'смотрит на медведя'], cam7: ['watches camera 7', 'смотрит седьмую камеру'], club5: ['reads about the show', 'читает про передачу'], videos: ['puts a tape in', 'ставит кассету'], tapes: ['goes through somebody\'s box', 'роется в чужой коробке'], poll: ['votes', 'голосует'], quiz: ['takes the test', 'проходит тест'], under: ['looks under it', 'заглядывает под низ'], mirror: ['looks in the mirror page', 'смотрит в зеркало'], tapes_index: ['stands at the shelf', 'стоит у полки'], tape: ['takes one off the shelf', 'снимает одну с полки'], tv: ['turns on the tv', 'включает телевизор'], room: ['sits down', 'садится'] };
function visit(sc) {
  document.title = '19-0611'; $('#tpnav').innerHTML = '<a href="' + PS.lr + 'tapes/index.html">' + T('shelf', 'полка') + '</a>';
  var pap = $('#tpap'), tube = Tube(sc, $('#tcv')), clk = Clock($('#tdsp')), t0 = S.t, busy = Date.now(), quiet = 0, lastL = '', on = 1, cnt = 0;
  var K = Object.keys(S.pages).filter(function (k) { return SEEN[k]; }).slice(0, 12), h = [];
  h.push([0, T('[V] sits down', '[П] садится')]); K.forEach(function (k, i) { h.push([(i + .6) / (K.length + 1) * t0, '[' + T('V', 'П') + '] ' + T(SEEN[k][0], SEEN[k][1])]); });
  pap.innerHTML = '<div class="tpn">' + T('Visit', 'Визит') + '</div><table class="tpf" cellpadding="0" cellspacing="0"><tr><td class="k">' + T('date', 'дата') + '</td><td>' + fmt(new Date()) + '</td></tr><tr><td class="k">' + T('length', 'длина') + '</td><td id="vlen">' + hms(t0) + '</td></tr><tr><td class="k">' + T('label', 'наклейка') + '</td><td>&nbsp;</td></tr><tr><td class="k">' + T('condition', 'состояние') + '</td><td>' + T('still warm', 'ещё тёплая') + '</td></tr></table><div class="tpx" id="vx"></div>';
  var box = $('#vx'); function add(t, s) { if (s === lastL) return; lastL = s; cnt++; box.insertAdjacentHTML('beforeend', '<div class="tl"><span class="tc">' + hms(t) + '</span><span class="tb">' + PS.esc(s) + '</span></div>'); while (box.children.length > 60) box.removeChild(box.children[13]); }
  h.forEach(function (l) { add(l[0], l[1]); });
  var V = '[' + T('V', 'П') + '] ', now = function () { return S.t; };
  tube.pic = 'chair'; tube.mode = 'blue'; pic('chair'); A.sfx('vhs_insert', { vol: .4 }); sc.to(function () { tube.mode = 'play'; tube.osd = ''; tube.roll = 9; A.ambient('vhs_play_loop', .1, 1.5); A.ambient('pcfan', .1, 2); add(now(), V + T('puts this one on', 'ставит эту')); }, 2600);
  sc.to(function () { add(now(), T('the chair is turned around. it faces the camera now', 'стул развёрнут. теперь он лицом к камере')); }, 9000);
  sc.to(function () { add(now(), T('[D], off: is it on', '[Д], не в кадре: он включён')); }, 41000); sc.to(function () { add(now(), T('[male, polite], off: It is.  Let them read', '[мужской, вежливый], не в кадре: Включён.  Не мешайте читать')); }, 44000);
  function act(s) { var q = Date.now() - busy; busy = Date.now(); if (quiet) { quiet = 0; add(now(), T('chair', 'стул')); A.sfx('chair_creak_vintage', { vol: .16, dur: 2.2, low: 2400 }); } else if (s && q > 3500) add(now(), s); }
  sc.on(window, 'pointermove', function () { act(); }); sc.on(window, 'scroll', function () { act(V + T('leans in', 'наклоняется ближе')); }); sc.on(window, 'keydown', function () { act(V + T('touches the keys', 'трогает клавиши')); });
  sc.on(document, 'visibilitychange', function () { if (document.hidden) add(now(), V + T('gets up', 'встаёт')); else { quiet = 0; busy = Date.now(); add(now(), V + T('sits back down', 'садится обратно')); } });
  sc.iv(function () { $('#vlen').textContent = hms(now()); clk(hms(now()), '', 1); var q = Math.floor((Date.now() - busy) / 1000); if (!document.hidden && q === 14) { quiet = 1; add(now(), V + T('is quiet', 'молчит')); } if (!document.hidden && q === 75) add(now(), V + T('is quiet, 1 min', 'молчит, 1 мин')); }, 1000); clk(hms(now()), '', 1);
  $$('[data-k]').forEach(function (b) { sc.on(b, 'click', function (e) { e.preventDefault(); A.sfx('click', { vol: .3 }); var k = b.dataset.k; if (k === 'stop') { if (on) { on = 0; tube.mode = 'blue'; tube.osd = 'STOP  \u25A0'; add(now(), V + T('presses stop', 'нажимает стоп')); } else { A.sfx('vhs_eject', { vol: .45 }); sc.to(function () { PS.go(PS.lr + 'tapes/index.html'); }, 1500); } } if (k === 'play' && !on) { on = 1; tube.mode = 'play'; tube.osd = ''; } if (k === 'rew') add(now(), V + T('tries to go back', 'пробует вернуться')); if (k === 'ff') add(now(), V + T('tries to see how it ends', 'пробует посмотреть, чем кончится')); }); });
}

/* ---------- the shelf ---------- */
var ST = [T('stuck|taped over. cooking show|label only|box, no tape|snapped|stuck|mold. dont play it|runs. no picture, no sound|taped over. bowling|wont come out|stuck|spliced, snapped again|sand in it|label only|taped over. somebodys wedding|stuck|just the organ|chewed|stuck to the one next to it|label only', 'застряла|поверх кулинарная передача|одна наклейка|коробка без кассеты|порвана|застряла|плесень. не ставить|крутится. ни картинки, ни звука|поверх боулинг|не вынимается|застряла|склеили, опять порвалась|внутри песок|одна наклейка|поверх чья-то свадьба|застряла|один орган|зажевало|прилипла к соседней|одна наклейка').split('|'),
  T('quiet. all of it|stuck|crayons, 60 min|hes asleep for this one|wont come out|quiet|same as the one before|stuck|im not putting this one up|he hums|quiet, then lunch|stuck|cartoon in the next room. there is no next room|quiet|hes fine. not putting this one up', 'тихо. вся|застряла|мелки, 60 мин|на этой спит|не вынимается|тихо|как предыдущая|застряла|эту не выложу|поёт себе под нос|тихо, потом обед|застряла|мультик в соседней комнате. соседней комнаты нет|тихо|с ним всё нормально. эту не выложу').split('|'),
  T('keys|stuck|not this one|theyre asleep|keys, soup|stuck|wont come out|private. its nothing bad. its private|they argue about a sock|keys', 'клавиши|застряла|эту нет|спят|клавиши, суп|застряла|не вынимается|личное. ничего плохого. просто личное|спорят из-за носка|клавиши').split('|'),
  T('room|room|stuck|room. chair, once|room|room|wont come out|room, keys|room|stuck|same room', 'комната|комната|застряла|комната. один раз стул|комната|комната|не вынимается|комната, клавиши|комната|застряла|та же комната').split('|')];
PS.init.tp_shelf = function (sc) {
  var w = $('#shf'), X = {}, c; '1 5 12 18 31 40 42 60 71 72 83 94 107 113 114 115 116 117 118 122 125 128 134 142 146 152 163 167 176 187 199 202 205 206 212 222 224 226 230 232 233 234 235 236 238 239 250 262 263 267 271 278 279 282 297 337 377 405 411 412'.split(' ').forEach(function (n) { X[n] = 1; });
  for (var r = 0; r < 16; r++) { var d = PS.el('div'), bg = IMG + PS.lang + '/r' + PS.pad(r) + '.jpg', s = ''; d.className = 'shr'; d.style.backgroundImage = 'url(' + bg + ')'; for (var i = 0; i < 26; i++) { var n = r * 26 + i + 1; if (n > 412) break; s += '<a href="' + (X[n] ? PS.lr + 'tape.html?n=' + n : '#') + '" id="t' + n + '" data-n="' + n + '" style="left:' + i * 30 + 'px;background:url(' + bg + ') -' + i * 30 + 'px -7px"></a>'; } d.innerHTML = s; w.appendChild(d); }
  if (M.o.length > 4) { var v = PS.el('a'); v.href = PS.lr + 'tape.html?n=visit'; v.className = 'shv'; v.style.left = 23 * 30 + 'px'; v.innerHTML = '<img src="' + IMG + PS.lang + '/visit.jpg" width="30" height="152" alt="" class="noslow">'; $$('.shr')[15].appendChild(v); }
  c = $('#shc'); c.textContent = T('opened: ' + M.o.length + ' of 412', 'открыто: ' + M.o.length + ' из 412');
  var tag = null; sc.on(w, 'click', function (e) {
    var a = e.target.closest('a[data-n]'); if (!a) return; var n = +a.dataset.n; if (X[n]) { A.sfx('vhs_case_out', { vol: .45 }); return; } e.preventDefault(); e.stopPropagation();
    var L = ST[n < 116 ? 0 : n < 205 ? 1 : n < 279 ? 2 : 3]; if (tag) tag.remove(); tag = PS.el('div', '', PS.esc(L[(n * 7 + Math.floor(n / 26) * 3) % L.length])); tag.className = 'sht'; a.parentNode.appendChild(tag); var x = Math.max(2, Math.min(778 - tag.offsetWidth, a.offsetLeft - 8)); tag.style.left = x + 'px'; a.classList.remove('no'); void a.offsetWidth; a.classList.add('no'); A.sfx('vhs_case_in', { vol: .25, rate: 1.5, dur: .3 }); var me = tag; sc.to(function () { me.remove(); }, 2600);
  });
  if (/^#t\d+$/.test(location.hash)) { var g = $(location.hash); if (g) g.scrollIntoView({ block: 'center' }); }
};

/* ==================== THE BOX. static86, 11/2003. dads tapes, our vcr. everybody on these is allowed to be on the internet, i asked ==================== */
var BX = {
  8: { p: 'p/1v_carpet.jpg', c: [[2, T('(carpet)', '(ковёр)')], [6, T('(dad: linda, is he walking? is that walking?)', '(папа: линда, он идёт? это считается, что идёт?)')], [12, T('(carpet)', '(ковёр)')], [17, T('(mom: gary. is it on?)', '(мама: гэри. она включена?)')], [20, T('(dad: no)', '(папа: нет)')]] },
  9: { p: 'p/cake.jpg', c: [[2, T('(mom: blow, honey. blow. no)', '(мама: дуй, солнышко. дуй. нет)')], [6, T('(a very small thud)', '(очень маленький шлепок)')], [9, T('(dad: well, he likes it)', '(папа: ну, ему нравится)')]] },
  10: { p: 'p/1v_door3.jpg', c: [[2, T('(dad: say hi to your brother)', '(папа: поздоровайся с братом)')], [6, T('(ryan: he\'s really small)', '(рай: он очень маленький)')], [10, T('(ryan: is that all of him)', '(рай: это он весь?)')], [14, T('(mom: gary, turn it off)', '(мама: гэри, выключи)')], [18, T('(dad: in a minute)', '(папа: сейчас)')]] },
  11: { p: 'p/1v_carpet.jpg', c: [[2, T('(ryan: four feet. I measured)', '(рай: метр двадцать. я измерил)')], [7, T('(clapping. it\'s him. he\'s clapping for himself)', '(хлопают. это он. он хлопает сам себе)')], [12, T('(again)', '(ещё раз)')]] },
  12: { p: 'p/ced2.jpg', c: [[2, T('(dad: forty minutes)', '(папа: сорок минут)')], [7, T('(dad: forty minutes, folks)', '(папа: сорок минут, граждане)')], [13, T('(ryan: you have to be 48 inches)', '(рай: надо быть сорок восемь дюймов)')], [17, T('(dad: so eat your peas)', '(папа: вот и ешь горошек)')]] },
  13: { p: 'p/snow3.jpg', c: [[2, T('(shovel)', '(лопата)')], [7, T('(danny, inside, on the glass: hi)', '(дэнни из дома, через стекло: привет)')], [11, T('(dad: HI)', '(папа: ПРИВЕТ)')], [15, T('(shovel)', '(лопата)')]] },
  14: { p: 'none', c: [[2, T('(a hockey game. it\'s 5 to 1. it\'s not us)', '(хоккей. пять один. не наши)')], [8, T('(for one second, grandpa\'s kitchen)', '(на одну секунду дедушкина кухня)')], [11, T('(hockey)', '(хоккей)')]] },
  15: { p: 'p/hal3.jpg', c: [[2, T('(ryan: beep)', '(рай: бип)')], [4, T('(danny: bip)', '(дэнни: бип)')], [7, T('(mom: which one of you is the big robot)', '(мама: кто из вас большой робот?)')], [11, T('(danny: me)', '(дэнни: я)')]] },
  16: { p: 'curtain', c: [[2, T('(a teacher: and this is Ryan. Ryan is a tree)', '(учительница: а это райан. райан у нас дерево)')], [7, T('(danny, in the third row: ROSH!!!)', '(дэнни, третий ряд: РОШ!!!)')], [10, T('(danny: ROSH!!! HI ROSH!!!)', '(дэнни: РОШ!!! РОШ ПРИВЕТ!!!)')], [14, T('(my line)', '(моя реплика)')], [17, T('(mom, laughing: shh. shh. he sees you)', '(мама, смеётся: тш. тш. он тебя видит)')]] },
  17: { p: 'xmas', c: [[2, T('(paper)', '(бумага)')], [5, T('(danny: it\'s a TRUCK)', '(дэнни: это ГРУЗОВИК)')], [9, T('(mom: gary, get in it for once)', '(мама: гэри, встань сам хоть раз)')], [13, T('(dad: who\'s gonna hold it)', '(папа: а держать кто будет)')], [17, T('(camera goes on the couch. it\'s crooked. everybody\'s in it)', '(камеру ставят на диван. криво. зато в кадре все)')]] },
  18: { p: 'p/cake.jpg', c: [[2, T('(ryan: one, two, three, four)', '(рай: раз, два, три, четыре)')], [6, T('(one try)', '(с одного раза)')], [8, T('(dad: look at that. lungs)', '(папа: ты посмотри. вот это лёгкие)')], [12, T('(danny: again)', '(дэнни: ещё)')]] },
  19: { p: 'p/lake2.jpg', c: [[2, T('(wind)', '(ветер)')], [9, T('(dad, yelling: IT\'S WINDY)', '(папа, кричит: ТУТ ВЕТЕР)')], [14, T('(wind)', '(ветер)')]], w: 1 },
  20: { p: 'p/bed.jpg', c: [[2, T('(dad: what are you)', '(папа: ты кто?)')], [5, T('(danny: a bear)', '(дэнни: медведь)')], [8, T('(dad: what do bears say)', '(папа: а что говорят медведи?)')], [11, T('(danny: goodnight)', '(дэнни: спокойной ночи)')], [16, T('(dad: okay. night, bear)', '(папа: ладно. спи, медведь)')]] },
  21: { p: 'p/1v_carpet.jpg', c: [[2, T('(ryan: testing. okay. what time is it)', '(рай: проверка. так. который час)')], [7, T('(ryan: sit. good)', '(рай: сидеть. молодец)')], [12, T('(ryan: it says sixty-one minutes. That\'s enough)', '(рай: пишет, шестьдесят одна минута. хватит)')]] }
};
PS.init.tapes = function (sc) {
  var box = $('#tbox'), set = $('#bxset'), nt = $('#tnote'), cap = $('#bxcap'), tube = Tube(sc, $('#bxc')), clk = Clock($('#bxd')), cur = 0, pos = 0, m = '', V = null, tm = [], idle0 = nt.textContent, strange = 0;
  tube.mode = 'blue'; clk('12:00', '', 0); function fit() { set.style.zoom = innerWidth < 780 ? Math.min(1, (document.documentElement.clientWidth - 10) / 436) : 1; } fit(); sc.on(window, 'resize', fit);
  function clr() { tm.forEach(clearTimeout); tm = []; }
  function stopv() { if (V) { V.pause(); V.removeAttribute('src'); V.load(); V = null; tube.vid = null; tube.crop = 1; } }
  function eject() { clr(); stopv(); if (!cur) return; cur = 0; m = ''; tube.mode = 'blue'; tube.osd = ''; cap.innerHTML = '&nbsp;'; clk('12:00', '', 0); A.ambient('vhs_play_loop', 0, .2); A.ambient('wind', 0, .3); A.sfx('vhs_eject', { vol: .4 }); $$('.vhs.on').forEach(function (e) { e.classList.remove('on'); }); nt.textContent = idle0; }
  $$('.vhs').forEach(function (t) { sc.on(t, 'click', function () {
    var i = +t.dataset.i; if (cur === i) return; if (cur) { clr(); stopv(); } $$('.vhs.on').forEach(function (e) { e.classList.remove('on'); }); t.classList.add('on'); cur = i; pos = 0; m = 'load'; strange = 0; cap.innerHTML = '&nbsp;'; tube.mode = 'blue'; tube.osd = ''; A.music(null); A.sfx('vhs_insert', { vol: .4 }); set.scrollIntoView({ block: 'nearest' }); tm.push(sc.to(play, 2500));
  }); });
  function play() {
    var b = BX[cur]; m = 'play'; tube.mode = 'play'; tube.roll = 9; tube.osd = 'PLAY  \u25BA'; tm.push(sc.to(function () { tube.osd = ''; }, 2600)); A.sfx('vhs_startup', { vol: .25 }); A.ambient('vhs_play_loop', .1, 1); A.ambient('wind', b && b.w ? .3 : 0, .5); clr2();
    if (cur === 7) { ours(); return; }
    tube.pic = b.p; tube.crop = b.p.indexOf('p/') === 0 ? .82 : 1; tube.sn = b.p === 'none' ? .5 : .09; b.c.forEach(function (c) { if (c[0] >= pos) tm.push(sc.to(function () { cap.textContent = c[1]; }, (c[0] - pos) * 1000)); });
  }
  function clr2() { cap.innerHTML = '&nbsp;'; }
  /* not ours */
  function ours() {
    var v = V = document.createElement('video'); PS.flag('svp', 1); v.src = PS.root + 'a/v/svp.mp4'; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous'; if (A.ctx) { try { var g = A.ctx.createGain(); g.gain.value = .7; A.ctx.createMediaElementSource(v).connect(g); g.connect(A.fx); } catch (e) {} } v.play().catch(function () {}); tube.vid = v; tube.crop = 1; tube.sn = .07; A.ambient('vhs_play_loop', 0, .5);
    v.onended = function () { S.flags.svp = 2; PS.save(); eject(); var e = $('.vx'); if (e) e.style.visibility = 'hidden'; nt.textContent = T('there were fifteen tapes in here a minute ago', 'минуту назад кассет было пятнадцать'); };
  }
  var prev = performance.now(); sc.iv(function () {
    var n = performance.now(), d = Math.min(1, (n - prev) / 1000); prev = n; if (m === 'play') pos += d; else if (m === 'ff') pos += d * 30; else if (m === 'rew') { pos = Math.max(0, pos - d * 40); if (!pos) { tube.cue = 0; play(); } }
    if (V) { var c = V.currentTime; if (c > 34 && strange === 0) { strange = 1; cap.textContent = T('danny: thats not us. i dont know this guy', 'дэнни: это не мы. я не знаю этого человека'); } if (c > 78 && strange === 1) { strange = 2; cap.textContent = T('danny: look at the year on it', 'дэнни: посмотри какой там год'); } if (c > 118 && strange === 2) { strange = 3; cap.textContent = T('danny: turn it off', 'дэнни: выключи'); } if (Math.random() < .004) { tube.err = 5; tm.push(sc.to(function () { tube.err = 0; }, rand(400, 1300))); } }
    if (cur && m) clk(hms(V ? V.currentTime : pos), m === 'play' ? '\u25BA' : m === 'ff' ? '\u25BA\u25BA' : m === 'rew' ? '\u25C4\u25C4' : '', 0);
  }, 200);
  $$('[data-b]').forEach(function (b) { sc.on(b, 'click', function (e) {
    e.preventDefault(); e.stopPropagation(); A.sfx('click', { vol: .3 }); if (!cur || m === 'load') return; var k = b.dataset.b;
    if (V) { if (k === 'stop') eject(); if (k === 'rew') V.currentTime = Math.max(0, V.currentTime - 12); if (k === 'ff') V.currentTime = Math.min(V.duration - 1 || 0, V.currentTime + 12); return; }
    if (k === 'stop') { if (m === 'stop') eject(); else { m = 'stop'; clr(); clr2(); tube.mode = 'blue'; tube.cue = 0; tube.osd = 'STOP  \u25A0'; A.ambient('vhs_play_loop', 0, .2); A.sfx('vhs_stop', { vol: .35 }); } }
    if (k === 'play' && m !== 'play') { clr(); tube.cue = 0; play(); }
    if (k === 'ff' || k === 'rew') { clr(); clr2(); m = k; tube.mode = 'play'; tube.cue = k === 'ff' ? 1 : -1; tube.osd = k === 'ff' ? 'FF  \u25BA\u25BA' : 'REW  \u25C4\u25C4'; A.sfx(k === 'ff' ? 'vhs_cue_loop' : 'vhs_rewind_start', { vol: .2, dur: 3 }); }
  }); });
};
/* after you've seen the one with no label it gets into other places. ryan: i do not know why. i put it back in the box */
if (PS.events) PS.events.push({ id: 'svp-window', d: 0, w: 14, max: 4, kind: 't', on: function () { return !!S.flags.svp && !S.flags.calm; }, run: function (sc) {
  var w = PS.win({ title: T('RealPlayer: untitled', 'RealPlayer: без названия'), w: 268, btn: null, snd: 0, body: '<canvas width="240" height="180" style="display:block;background:#000;margin:-8px 0 0 -4px"></canvas>' }), s2 = new PS.Scope(), u = Tube(s2, $('canvas', w)), v = document.createElement('video'), x = $('.ttl i', w);
  function end() { s2.end(); v.pause(); v.removeAttribute('src'); w.remove(); } v.src = PS.root + 'a/v/svp.mp4'; v.playsInline = true; v.crossOrigin = 'anonymous'; v.currentTime = rand(20, 150); if (A.ctx) { try { var g = A.ctx.createGain(); g.gain.value = .2; A.ctx.createMediaElementSource(v).connect(g); g.connect(A.fx); } catch (e) {} } v.play().catch(function () {}); u.mode = 'play'; u.vid = v; A.duck(.1, 12000); sc.add(end); if (x) x.onclick = end; sc.to(end, 11000);
} });
})();
