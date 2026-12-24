/* core.js -- static86, 2003
   PAGE CHANGES, PLAYER, COUNTER. danny if you are reading this: DO NOT TOUCH. */
(function () {
'use strict';
var PS = window.PS = { init: {}, rnd: Math.random };
var ROOT = PS.root = document.currentScript.src.replace(/j\/core\.js.*$/, ''), VER = (/\?v=\w+/.exec(document.currentScript.src) || [''])[0];
/* два языка: PS.t('hello', 'привет'). страницы лежат в PS.lr, картинки и звуки в PS.root */
PS.ru = document.documentElement.lang === 'ru'; PS.lang = PS.ru ? 'ru' : 'en'; PS.lr = ROOT + (PS.ru ? 'ru/' : '');
PS.t = function (en, ru) { return PS.ru ? ru : en; };
var T = PS.t, KEY = 'rosh', FILE = location.protocol === 'file:';

/* ---------- мелочи ---------- */
PS.$ = function (q, r) { return (r || document).querySelector(q); };
PS.$$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
PS.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
PS.rand = function (a, b) { return a + Math.random() * (b - a); };
PS.ri = function (a, b) { return Math.floor(PS.rand(a, b + 1)); };
PS.pad = function (n, k) { n = String(n); while (n.length < (k || 2)) n = '0' + n; return n; };
PS.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
PS.el = function (tag, css, html) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; };
PS.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
PS.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

/* ---------- масштаб: сайт рисовали под монитор 800x600, на больших показываем ближе ---------- */
PS.z = 1;
PS.fit = function () {
  var w = innerWidth, h = innerHeight, d = devicePixelRatio || 1, z = 1, best = 9, s;
  if (w >= 1100) {
    for (s = 1; s < 10; s++) { var k = 780 * s / d / w; if (k >= .58 && k <= .84 && h / (s / d) > 380 && Math.abs(k - .7) < best) { best = Math.abs(k - .7); z = s / d; } }
    if (best === 9) z = Math.max(1, Math.min(4, Math.round(w * .7 / 780 * d * 4) / 4 / d));
  }
  PS.z = z; document.documentElement.style.setProperty('--z', z);
};
PS.fit(); addEventListener('resize', PS.fit);
/* старые браузеры отдают размеры без учёта zoom, поправляем */
document.addEventListener('DOMContentLoaded', function () {
  var t = document.createElement('div'); t.style.cssText = 'position:absolute;visibility:hidden;width:100px;height:1px;zoom:2'; document.body.appendChild(t); var r = t.getBoundingClientRect().width; t.remove(); if (r > 150) return;
  var g = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { var b = g.call(this), z = this.closest('#page,#bar,.win,.icq,.zz') ? PS.z : 1; return z === 1 ? b : new DOMRect(b.left * z, b.top * z, b.width * z, b.height * z); };
});

/* ---------- память ---------- */
var S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
var D0 = { first: Date.now(), last: 0, visits: 0, n: 0, t: 0, cnt: 1567, pages: {}, flags: {}, seen: {}, said: [], nick: '', mute: 0, vol: .7, big: 0 };
for (var k in D0) if (!(k in S)) S[k] = D0[k];
PS.S = S;
PS.save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
PS.flag = function (f, v) { if (v === undefined) return S.flags[f]; if (S.flags[f] !== v) { S.flags[f] = v; PS.save(); } return v; };
PS.wipe = function () { localStorage.removeItem(KEY); sessionStorage.clear(); };
PS.name = function (d) { return S.nick || d || T('guest', 'гость'); };
PS.mins = function () { return S.t / 60; };

/* how deep: 0 normal site, 5 nowhere further */
PS.depth = function () {
  if (S.flags.calm) return 0;
  var d = 0, p = Object.keys(S.pages).length, n = S.n, m = PS.mins();
  if (p >= 6 || n >= 9 || m > 6) d = 1;
  if (p >= 14 || n >= 22 || (m > 14 && p >= 9)) d = 2;
  if (p >= 25 || S.flags.priv || S.flags.ring8) d = 3;
  if (p >= 40 || S.flags.cam47 || S.flags.meat) d = 4;
  if (S.flags.still) d = 5;
  return Math.max(d, S.flags.minDepth || 0);
};

/* ---------- область страницы: всё, что запустили, само остановится при уходе ---------- */
function Scope() { this.f = []; this.dead = false; }
Scope.prototype = {
  to: function (fn, ms) { var s = this, id = setTimeout(function () { if (!s.dead) fn(); }, ms); this.f.push(function () { clearTimeout(id); }); return id; },
  iv: function (fn, ms) { var id = setInterval(fn, ms); this.f.push(function () { clearInterval(id); }); return id; },
  on: function (el, ev, fn, o) { if (!el) return; el.addEventListener(ev, fn, o); this.f.push(function () { el.removeEventListener(ev, fn, o); }); },
  raf: function (fn) { var s = this, on = true; function l(t) { if (!on || s.dead) return; if (fn(t) === false) return; requestAnimationFrame(l); } requestAnimationFrame(l); var stop = function () { on = false; }; this.f.push(stop); return stop; },
  add: function (fn) { this.f.push(fn); return fn; },
  node: function (n, p) { (p || document.body).appendChild(n); this.f.push(function () { n.remove(); }); return n; },
  end: function () { this.dead = true; while (this.f.length) { try { this.f.pop()(); } catch (e) {} } }
};
PS.Scope = Scope;
PS.sc = new Scope();

/* ---------- звук ---------- */
var A = PS.au = { ctx: null, buf: {}, cur: null, amb: {}, rate: 1 };
var TRK = PS.tracks = {};
A.unlock = function () {
  if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return true; }
  var C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
  var c = A.ctx = new C(), l = c.createDynamicsCompressor();
  l.threshold.value = -9; l.knee.value = 6; l.ratio.value = 14; l.attack.value = .002; l.release.value = .18;
  A.master = c.createGain(); A.master.gain.value = S.mute ? 0 : S.vol;
  A.out = c.createGain(); A.out.connect(l); l.connect(A.master); A.master.connect(c.destination);
  A.mus = c.createGain(); A.mus.connect(A.out); A.amg = c.createGain(); A.amg.connect(A.out); A.fx = c.createGain(); A.fx.connect(A.out);
  c.resume && c.resume();
  if (A.want) { var w = A.want; A.want = null; A.music(w.n, w.o); }
  if (A.wantA) { var x = A.wantA; A.wantA = null; for (var i in x) A.ambient(i, x[i]); }
  return true;
};
function ramp(p, v, t) { var n = A.ctx.currentTime; p.cancelScheduledValues(n); p.setValueAtTime(p.value, n); p.linearRampToValueAtTime(v, n + (t || .05)); }
A.ramp = ramp;
var BL = {};
function blob(src) { if (FILE) return Promise.resolve(src); return BL[src] || (BL[src] = fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return URL.createObjectURL(b); })); }
function strm(src, loop, dest) {
  var e = new Audio(); e.loop = loop; e.preload = 'auto'; e.preservesPitch = false; e.mozPreservesPitch = false; e.webkitPreservesPitch = false;
  var g = A.ctx.createGain(), f = A.ctx.createBiquadFilter(), o = { e: e, g: g, f: f, dead: 0 }; g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 18000;
  A.ctx.createMediaElementSource(e).connect(f); f.connect(g); g.connect(dest);
  blob(src).then(function (u) { if (o.dead) return; e.src = u; e.playbackRate = o.rate || 1; if (o.at) e.currentTime = o.at; e.play().catch(function () {}); }).catch(function () {});
  o.kill = function () { o.dead = 1; e.pause(); e.removeAttribute('src'); }; return o;
}
A.music = function (n, o) {
  o = o || {};
  if (!A.ctx) { A.want = n ? { n: n, o: o } : null; A.title(n); return; }
  if (A.cur && A.cur.n === n && !o.force) { return; }
  var old = A.cur; A.cur = null;
  if (old) { ramp(old.g.gain, 0, o.fade || .8); setTimeout(old.kill, (o.fade || .8) * 1000 + 80); }
  A.title(n);
  if (!n || S.stop) return;
  var m = strm(ROOT + 'a/m/' + n + '.mp3', o.loop !== false, A.mus); m.n = n; m.rate = o.rate || 1; m.at = o.at || 0;
  ramp(m.g.gain, o.vol == null ? .42 : o.vol, o.fade || 1.2); A.cur = m;
};
A.title = function (n) { var t = PS.$('#trk'); if (t) t.innerHTML = n ? '&#9835; ' + PS.esc(TRK[n] || n + '.xm') : T('&#9835; (silence)', '&#9835; (тишина)'); };
/* музыка плывёт, как на жёваной плёнке */
A.bend = function (r, sec) {
  var m = A.cur; if (!m) return; var a = m.e.playbackRate, t0 = performance.now(), d = (sec || 1) * 1000;
  (function s() { if (A.cur !== m) return; var k = Math.min(1, (performance.now() - t0) / d); try { m.e.playbackRate = Math.max(.07, a + (r - a) * k); } catch (e) {} if (k < 1) setTimeout(s, 40); })();
};
A.muffle = function (hz, sec) { if (A.cur) A.cur.f.frequency.linearRampToValueAtTime(hz, A.ctx.currentTime + (sec || 1)); };
A.duck = function (lvl, ms) { if (!A.ctx) return; ramp(A.mus.gain, lvl, .15); setTimeout(function () { if (A.ctx) ramp(A.mus.gain, 1, 2.5); }, ms); };
A.ambient = function (n, vol, fade) {
  if (!A.ctx) { (A.wantA = A.wantA || {})[n] = vol; return; }
  var a = A.amb[n];
  if (!vol) { if (a) { delete A.amb[n]; ramp(a.g.gain, 0, fade || 2); setTimeout(a.kill, (fade || 2) * 1000 + 100); } return; }
  if (!a) { a = A.amb[n] = strm(ROOT + 'a/s/' + n + '.mp3', true, A.amg); }
  ramp(a.g.gain, vol, fade || 3); return a;
};
A.quiet = function (fade) { for (var n in A.amb) A.ambient(n, 0, fade || 2); A.wantA = null; };
A.load = function (n) {
  if (A.buf[n]) return Promise.resolve(A.buf[n]);
  return fetch(ROOT + 'a/s/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (b) { return A.ctx.decodeAudioData(b); }).then(function (b) { A.buf[n] = b; return b; });
};
/* синий экран без сигнала: ролик 10 минут по кругу, со звуком. включается сам при щёлканье каналов (заказчик, 24.12) */
PS.nosigNow = function () { return Math.random() < .12; };
PS.nosig = function (sc, vol) {
  var v = document.createElement('video'), h = { v: v, stop: function () { if (h.dead) return; h.dead = 1; v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } };
  v.playsInline = true; v.loop = true; v.preload = 'auto'; v.src = ROOT + 'a/v/nosig.mp4'; v.volume = vol;
  if (A.ctx) try { var g = A.ctx.createGain(); g.gain.value = vol; v.volume = 1; A.ctx.createMediaElementSource(v).connect(g); g.connect(A.fx); } catch (e) {}
  v.play().catch(function () { v.muted = true; v.play().catch(function () {}); }); sc.add(h.stop); return h;
};
/* щелчок канала и кассеты только один сразу: новый глушит прежний, не накладываются (заказчик, 24.12) */
var ONE = { chan: 'tv', tvoff: 'tv', crton: 'tv', crtoff: 'tv', tape_in: 'vcr', tape_btn: 'vcr', click: 'click' }, now1 = {};
A.sfx = function (n, o) {
  o = o || {}; if (!A.ctx) return { stop: function () {} };
  var h = { stop: function (q) { h.dead = 1; q = q > 0 ? q : .12; if (h.s) { try { ramp(h.g.gain, 0, q); h.s.stop(A.ctx.currentTime + q + .03); } catch (e) {} } } };
  if (ONE[n] && !o.loop) { if (now1[ONE[n]]) now1[ONE[n]].stop(.02); now1[ONE[n]] = h; }
  A.load(n).then(function (b) {
    if (h.dead) return; var c = A.ctx, s = c.createBufferSource(), g = c.createGain(), last = g; s.buffer = b; s.playbackRate.value = o.rate || 1; s.loop = !!o.loop; g.gain.value = o.vol == null ? .6 : o.vol;
    s.connect(g); if (c.createStereoPanner && o.pan) { var p = c.createStereoPanner(); p.pan.value = o.pan; g.connect(p); last = p; }
    if (o.low) { var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.low; last.connect(f); last = f; }
    last.connect(A.fx); var t0 = c.currentTime + (o.delay || 0); s.start(t0, o.at || 0); if (o.dur) { var t1 = t0 + o.dur, fd = Math.min(.15, o.dur * .35); g.gain.setValueAtTime(g.gain.value, t1 - fd); g.gain.linearRampToValueAtTime(0, t1); s.stop(t1 + .01); } h.s = s; h.g = g; if (o.end) s.onended = o.end;
  }).catch(function () {});
  return h;
};
['pointerdown', 'keydown', 'touchend'].forEach(function (e) { document.addEventListener(e, function () { A.unlock(); }, true); });

/* ---------- окна Windows ---------- */
PS.win = function (o) {
  var Z = PS.z, vw = innerWidth / Z, vh = innerHeight / Z, wx = o.x == null ? Math.max(8, (vw - (o.w || 320)) / 2 + PS.ri(-60, 60)) : o.x, wy = o.y == null ? Math.max(10, vh * .3 + PS.ri(-60, 60)) : o.y, w = PS.el('div', 'left:' + wx + 'px;top:' + wy + 'px;' + (o.w ? 'width:' + o.w + 'px;' : ''));
  w.className = 'win ' + (o.cls || '');
  w.innerHTML = '<div class="ttl">' + (o.nox ? '' : '<i>x</i>') + (o.title || '') + '</div><div class="bd">' + (o.icon ? '<img src="' + ROOT + 'img/d/ico_' + o.icon + '.gif" width="32" height="32" align="left" style="margin:0 12px 6px 0">' : '') + (o.body || '') + '<div style="clear:both"></div></div>' +
    (o.btn === null ? '' : '<div class="bt">' + (o.btn || ['OK']).map(function (b) { return '<button type="button">' + b + '</button>'; }).join('') + '</div>');
  var sc = o.sc || PS.sc; sc.node(w); var wr = w.getBoundingClientRect(), ww = wr.width / Z, wh = wr.height / Z; if (wx + ww > vw - 3) w.style.left = (wx = Math.max(3, vw - ww - 5)) + 'px'; if (wy + wh > vh - 34) w.style.top = (wy = Math.max(3, vh - wh - 40)) + 'px';
  w.close = function (v) { if (!w.parentNode) return; w.remove(); if (o.on) o.on(v); };
  PS.$$('.bt button', w).forEach(function (b, i) { b.onclick = function () { if (o.press && o.press(i, w, b) === false) return; w.close(i); }; });
  var x = PS.$('.ttl i', w); if (x) x.onclick = function () { w.close(-1); };
  var t = PS.$('.ttl', w); t.style.touchAction = 'none'; t.onpointerdown = function (e) { if (e.target.tagName === 'I') return; var dx = e.clientX / Z - (parseFloat(w.style.left) || 0), dy = e.clientY / Z - (parseFloat(w.style.top) || 0); function mv(v) { w.style.left = v.clientX / Z - dx + 'px'; w.style.top = v.clientY / Z - dy + 'px'; } function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); } addEventListener('pointermove', mv); addEventListener('pointerup', up); };
  if (o.snd !== 0) A.sfx(o.snd || 'ding', { vol: .35 });
  return w;
};
PS.status = function (t) { var s = PS.$('#st'); if (s) s.textContent = t; };

/* ---------- переходы без перезагрузки, чтобы музыка не обрывалась ---------- */
var busy = false, hist = [];
/* стили: у каждой страницы свои. новые дожидаемся (до 2,5 с), чужие выключаем, чтобы вид одной страницы не лез в другую */
function styles(d, url) {
  var L = PS.$$('link[rel=stylesheet]', d).map(function (l) { return new URL(l.getAttribute('href'), url).href; }), W = [];
  L.forEach(function (f) { if (PS.$$('link[rel=stylesheet]').some(function (x) { return x.abs === f; })) return; W.push(new Promise(function (ok) { var n = document.createElement('link'); n.rel = 'stylesheet'; n.href = n.abs = f; n.media = 'not all'; n.onload = n.onerror = ok; document.head.appendChild(n); setTimeout(ok, 2500); })); });
  return Promise.all(W).then(function () { return function () { PS.$$('link[rel=stylesheet]').forEach(function (x) { x.media = L.indexOf(x.abs) < 0 ? 'not all' : 'all'; }); }; });
}
/* адреса без .html: /home, /ring/jess/. PS.nice делает из адреса красивый, PS.file обратно имя файла: home.html, ring/jess/index.html ('' если это не страница сайта) */
PS.nice = function (u) { if (FILE || u.indexOf(ROOT)) return u; var m = /^([^?#]*)([^]*)$/.exec(u); return m[1].replace(/\/index\.html$/, '/').replace(/\.html$/, '') + m[2]; };
PS.file = function (u) { u = String(u).replace(/[?#][^]*$/, ''); if (u.indexOf(PS.lr) || (!PS.ru && u.indexOf(ROOT + 'ru/') === 0)) return ''; u = u.slice(PS.lr.length); return /(^|\/)$/.test(u) ? u + 'index.html' : /\.html$/.test(u) ? u : /\.[^\/]*$/.test(u) ? '' : u + '.html'; };
function neat(a) { if (FILE || !a || !/\.html([?#]|$)/.test(a.getAttribute('href') || '')) return; var n = PS.nice(a.href); if (n !== a.href) a.href = n; }
PS.tidy = function (r) { PS.$$('a[href]', r).forEach(neat); };
['pointerover', 'pointerdown', 'focusin'].forEach(function (n) { document.addEventListener(n, function (e) { neat(e.target.closest && e.target.closest('a[href]')); }, true); });   // ссылки, которые скрипты дописали позже
try { if (PS.nice(location.href) !== location.href) history.replaceState(history.state, '', PS.nice(location.href)); } catch (e) {}
function at() { return location.pathname + location.search; }
var here = at();
PS.$$('link[rel=stylesheet]').forEach(function (x) { x.abs = x.href; });   // запомнить полный адрес сразу: после pushState относительный считается уже от другой папки
PS.go = function (url, push, y) {
  url = PS.nice(new URL(url, location.href).href);
  if (FILE) { location.href = url; return; }
  if (busy) return; busy = true; PS.status(T('Opening page ', 'Открывается страница ') + url.replace(PS.lr, 'http://roshtapes.com/') + '...'); document.documentElement.style.cursor = 'progress';
  var u = url.split('#');
  fetch(u[0], { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : fetch(PS.lr + '404.html').then(function (q) { return q.text(); }); }).then(function (h) {
    var nv = (/core\.js(\?v=\w+)/.exec(h) || [])[1]; if (nv && nv !== VER) { location.href = url; return; }   /* сайт обновился, пока вкладка была открыта */
    var d = new DOMParser().parseFromString(h, 'text/html'), np = d.getElementById('page'); if (!np) throw 0;
    return styles(d, url).then(function (dress) {
    if (push !== false) try { history.replaceState(Object.assign({}, history.state, { y: scrollY }), ''); } catch (e) {}
    PS.leave(); if (push !== false) { hist.push(location.href); history.pushState({}, '', url); } here = at(); dress();
    var ic = d.querySelector('link[rel*=icon]'), oc = document.querySelector('link[rel*=icon]'); if (ic && oc) { ic = new URL(ic.getAttribute('href'), url).href; if (oc.getAttribute('href') !== ic) oc.href = ic; }
    var b = document.body; b.className = d.body.className; b.removeAttribute('style'); [].slice.call(b.attributes).forEach(function (a) { if (/^data-/.test(a.name)) b.removeAttribute(a.name); }); [].slice.call(d.body.attributes).forEach(function (a) { if (a.name !== 'class') b.setAttribute(a.name, a.value); });
    document.title = d.title; PS.$('#page').replaceWith(document.adoptNode(np));
    var t = u[1] && document.getElementById(u[1]); if (t) t.scrollIntoView(); else scrollTo(0, 0);
    busy = false; document.documentElement.style.cursor = ''; PS.enter(); if (y) scrollTo(0, y);
    });
  }).catch(function () { busy = false; location.href = url; });
};
document.addEventListener('click', function (e) {
  here = at(); if (e.defaultPrevented || e.button || e.ctrlKey || e.shiftKey || e.metaKey) return;
  var mh = innerWidth < 780 && e.target.closest && e.target.closest('.mbox>.h'); if (mh) { mh.parentNode.classList.toggle('open'); A.sfx('click', { vol: .3 }); return; }
  var act = e.target.closest && e.target.closest('[data-act]'); if (act && PS.act[act.dataset.act]) { if (act.tagName === 'A') e.preventDefault(); PS.act[act.dataset.act](act, e); return; }
  var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download')) return;
  var h = a.getAttribute('href'); if (h === '#') { e.preventDefault(); return; } if (h[0] === '#') return;
  if (!PS.file(a.href)) return;
  e.preventDefault(); A.sfx('click', { vol: A.cur ? .3 : .42 }); if (PS.hook && PS.hook(a) === false) return; PS.go(a.href);
});
addEventListener('popstate', function (e) { if (at() === here) { var t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); else if (!location.hash) scrollTo(0, 0); return; } PS.go(location.href, false, e.state && e.state.y); });
PS.act = {
  back: function () { history.back(); },
  ringrnd: function () { var r = ['ring/slayer/', 'ring/ashley/', 'ring/n00b/', 'ring/shadow/', 'ring/jess/', 'ring/josh/', 'ring/beth/', 'ring/brandon/', 'ring/erin/', 'ring/chad/', 'ring/nicole/']; PS.go(PS.lr + PS.pick(r) + 'index.html'); },
  dot: function () { PS.go(PS.lr + '_private/index.html'); },
  lang: function () { var to = PS.ru ? 'en' : 'ru', p = location.href.replace(PS.lr, ''); try { localStorage.setItem('roshlang', to); } catch (e) {} location.href = ROOT + (to === 'ru' ? 'ru/' : '') + p; }
};

/* ---------- нижняя рамка ---------- */
function bar() {
  if (PS.$('#bar')) return; var b = PS.el('div'); b.id = 'bar'; S.mute = S.stop = 0;      /* кнопок больше нет: кто когда-то выключил звук, иначе не включил бы */
  b.innerHTML = '<button type="button" id="b-play" title="play">&#9658;</button><button type="button" id="b-stop" title="stop">&#9632;</button><button type="button" id="b-snd">' + T('sound', 'звук') + '</button><span class="f" id="trk">&#9835;</span><span class="f" id="st">' + T('Done', 'Готово') + '</span>';
  document.body.appendChild(b);
  PS.$('#b-play').onclick = function () { S.stop = 0; var p = PS.page; A.unlock(); if (A.cur) return; if (p.music) A.music(p.music, { force: 1 }); else PS.status(T('nothing to play', 'играть нечего')); };
  PS.$('#b-stop').onclick = function () { S.stop = 1; A.music(null); PS.save(); if (PS.fire) PS.fire('musicstop'); };
  PS.$('#b-snd').onclick = function () { S.mute = S.mute ? 0 : 1; if (A.ctx) ramp(A.master.gain, S.mute ? 0 : S.vol, .1); this.style.textDecoration = S.mute ? 'line-through' : ''; PS.save(); };
}

/* ---------- общие штуки на страницах ---------- */
PS.digits = function (n, el) { if (el) el.innerHTML = PS.pad(n, 6).split('').map(function (c) { return '<img src="' + ROOT + 'img/n/' + (/\d/.test(c) ? c : 'x') + '.gif" width="15" height="20" alt="' + c + '">'; }).join(''); };
PS.ohio = function () { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })); };
PS.hl2 = function () { var d = Date.now() - Date.UTC(2003, 8, 30, 4), s = Math.floor(d / 1000); return '-' + Math.floor(s / 86400) + T(' days ', ' дн. ') + PS.pad(Math.floor(s / 3600) % 24) + ':' + PS.pad(Math.floor(s / 60) % 60) + ':' + PS.pad(s % 60); };
PS.today = function (d) { d = d || new Date(); if (!PS.ru) return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); return d.getDate() + ' ' + ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'][d.getMonth()] + ' ' + d.getFullYear(); };
PS.load56 = function (img, ms, steps) { return img.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: ms, easing: 'steps(' + (steps || 14) + ')', fill: 'backwards' }); };
/* sticker of the day. danny drew all of them. one a day, same one on every page */
var STK = [['p01_cereal', 127, 98, 'breakfast', 'завтрак'], ['p02_skate', 116, 101, 'skating', 'на скейте'], ['p03_snow', 126, 94, 'snowball', 'снежок'], ['p04_sleep', 137, 93, '5 more minutes', 'ещё 5 минут'], ['p05_remote', 129, 103, 'my turn', 'моя очередь'], ['p06_pc', 126, 90, 'on the internet', 'в интернете'], ['p07_candle', 97, 119, 'power is out', 'света нет'], ['p08_space', 135, 95, 'lost in space', 'потерялся в космосе'], ['p09_bus', 139, 107, 'bus', 'автобус'], ['p10_hi', 93, 136, 'BEAR 5', 'BEAR 5'], ['p11_bagel', 117, 108, 'bagel', 'Бейгл'], ['p12_bone', 133, 91, 'his bone', 'его косточка'], ['p13_sockdog', 135, 92, 'he got my sock', 'он стащил носок'], ['p14_aroo', 94, 124, 'aroooo', 'аууу'], ['p15_lambda', 111, 91, 'crowbar', 'лом'], ['p16_helmet', 96, 106, 'big green guy', 'большой зелёный'], ['p17_pizza', 113, 92, 'pizza', 'пицца'], ['p18_toaster', 122, 91, 'flying toaster', 'летающий тостер'], ['p19_coaster', 140, 104, 'cedar point', 'сидар поинт'], ['p20_snowman', 95, 129, 'snowman', 'снеговик'], ['p21_pumpkin', 111, 96, 'pumpkin', 'тыква'], ['p22_chair', 138, 101, 'chair number 5', 'стул номер 5'], ['p23_cake', 117, 119, 'cake', 'торт'], ['p24_fridge', 106, 136, 'no milk', 'нет молока'], ['p25_door', 96, 139, 'my door', 'моя дверь'], ['p26_tv', 117, 102, 'nothing is on', 'ничего нет'], ['p27_vhs', 139, 93, 'ROSH TAPES', 'ROSH TAPES'], ['p28_track', 139, 112, 'loop of fire', 'огненная петля'], ['p29_modem', 126, 91, 'evil modem', 'злой модем'], ['p30_soda', 92, 124, 'zap', 'зап'], ['p31_dino', 140, 94, 'dino', 'динозавр'], ['p32_ufo', 106, 131, 'they took my sock', 'они забрали мой носок'], ['p33_sock', 93, 112, 'lost sock', 'потерян носок'], ['p34_bunk', 134, 109, 'our room', 'наша комната'], ['p35_bulb', 91, 121, 'lights out', 'свет кончился'], ['p36_pad', 130, 90, 'player 2', 'второй игрок'], ['g01_snowday', 185, 43, 'snow day', 'снежный день'], ['g02_bagelrules', 193, 51, 'Bagel rules', 'Бейгл рулит'], ['g03_ohio', 176, 34, 'Ohio', 'Огайо'], ['g04_club5', 155, 35, 'Club 5', 'Клуб 5'], ['g05_roshtapes', 199, 51, 'RoshTapes', 'RoshTapes'], ['g06_bear5', 161, 41, 'BEAR 5', 'BEAR 5'], ['g07_noschool', 187, 38, 'no school', 'школы нет'], ['g08_summer', 199, 35, 'summer 2003', 'лето 2003'], ['g09_keepout', 152, 43, 'keep out', 'не входить'], ['g10_static86', 180, 32, 'static86', 'static86']];
PS.stick = function (el, mw, mh) { var k = STK[Math.floor((PS.ohio().getTime()) / 864e5) % STK.length], q = Math.min(1, mw / k[1], mh / k[2]), i = PS.$('img', el), s = PS.$('span', el), t = T(k[3], k[4]); if (!i) return; i.width = Math.round(k[1] * q); i.height = Math.round(k[2] * q); i.alt = t; i.src = ROOT + 'img/s/paint/' + k[0] + '.gif'; if (s) s.textContent = '"' + t + '"'; };
function common() {
  var sc = PS.sc; PS.digits(S.cnt, PS.$('#counter')); var sd = PS.$('.sod'); if (sd) PS.stick(sd, 118, 112);
  var o = PS.$('#ohio'); if (o) { var tk = function () { var d = PS.ohio(); o.textContent = PS.pad(d.getHours()) + ':' + PS.pad(d.getMinutes()) + ':' + PS.pad(d.getSeconds()); }; tk(); sc.iv(tk, 1000); }
  var h = PS.$('#hl2'); if (h) { var hk = function () { h.textContent = PS.hl2(); }; hk(); sc.iv(hk, 1000); }
  var p = PS.$('#poll'); if (p) { PS.$('button', p).onclick = function () { var v = PS.$('input:checked', p); if (!v) { PS.win({ title: T('Poll', 'Опрос'), body: T('Pick an answer first.', 'Сначала выберите вариант.'), icon: 'info' }); return; } PS.flag('poll', v.value); PS.go(PS.lr + 'poll.html'); }; }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {} else if (PS.slow) PS.slow(sc); else PS.$$('#page img').forEach(function (i) { if (i.id !== 'banner' && i.height > 58 && i.width > 58) PS.load56(i, PS.rand(120, S.n < 4 ? 1100 : 480), 10); });
}
PS.need = function (list) { return Promise.all((list || '').split(/\s+/).filter(Boolean).map(function (f) { if (f === 'corpus') f = 'corpus_' + PS.lang; var id = 'js-' + f; if (document.getElementById(id)) return document.getElementById(id).ok; var s = document.createElement('script'); s.id = id; s.src = ROOT + 'j/' + f + '.js' + VER; s.ok = new Promise(function (r) { s.onload = s.onerror = r; }); document.head.appendChild(s); return s.ok; })); };

/* music stops by itself sometimes?? not in my code. only on some computers. TODO find out */
function hushed(p) {
  if (S.flags.calm || p.zone > 0 || !p.music || p.name === 'music' || p.name === 'bagel') return false; if (S.hush > 0) { S.hush--; return true; }
  if (S.hushgap > 0) { S.hushgap--; return false; } var d = PS.depth(); if (Math.random() >= [0, .1, .3, .5, .7, .8][d]) return false; S.hush = PS.ri(1, 1 + d); S.hushgap = PS.ri(2, 4); return true;
}
PS.leave = function () { if (PS.onleave) { try { PS.onleave(); } catch (e) {} PS.onleave = null; } PS.sc.end(); PS.sc = new Scope(); };
PS.enter = function () {
  var d = document.body.dataset, p = PS.page = { name: d.page || '', zone: +d.zone || 0, music: d.music || '', amb: d.amb || '' };
  S.n++; p.first = !S.pages[p.name]; S.pages[p.name] = (S.pages[p.name] || 0) + 1; S.pvt = S.pnt || ''; S.pnt = document.title; S.last = Date.now(); PS.save();
  bar(); common(); PS.status(T('Done', 'Готово'));
  if (hushed(p)) { p.hush = 1; p.music = p.amb = ''; A.music(null, { fade: PS.depth() >= 2 ? .08 : .5 }); }
  else if (d.music !== undefined) A.music(p.music, p.music ? undefined : { fade: PS.depth() >= 2 ? .08 : .5 }); else if (p.zone > 0) A.music(null, { fade: 2.5 });
  var keep = {}; p.amb.split(/\s+/).filter(Boolean).forEach(function (x) { var y = x.split(':'); keep[y[0]] = 1; A.ambient(y[0], +(y[1] || .3)); });
  for (var n in A.amb) if (!keep[n]) A.ambient(n, 0, p.hush || d.music === '' ? .25 : 2.5);
  var sc = PS.sc;
  PS.need((d.need || '') + (S.flags.svp ? ' tapes' : '') + (S.flags.lastend ? ' after' : '')).then(function () { if (sc.dead) return; (d.init || '').split(/\s+/).filter(Boolean).forEach(function (i) { if (PS.init[i]) try { PS.init[i](sc); } catch (e) { console.error(e); } }); if (PS.marks && !S.flesh) PS.marks(sc); if (PS.director) PS.director(sc); PS.tidy(); });
  PS.tidy();
};
PS.init.splash = function (sc) { sc.on(PS.$('#enter'), 'click', function (e) { A.unlock(); if (!PS.dial) { A.sfx('modem', { vol: .22, dur: 2.6 }); return; } e.preventDefault(); var h = this.href; PS.dial(function () { PS.go(h); }); }); };

/* ---------- запуск ---------- */
document.addEventListener('DOMContentLoaded', function () {
  var ses = 0; try { ses = sessionStorage.getItem('ps'); sessionStorage.setItem('ps', '1'); } catch (e) {}
  if (!ses || Date.now() - S.last > 18e5) { S.visits++; PS.gap = S.last ? Date.now() - S.last : 0; PS.fresh = true; S.cnt += 1 + (PS.gap > 36e5 ? 1 + Math.min(9, Math.floor(PS.gap / 864e5)) : 0); PS.back = PS.gap > 36e5; }
  setInterval(function () { if (!document.hidden) { S.t++; if (S.t % 5 === 0) { S.last = Date.now(); PS.save(); } } }, 1000);
  PS.enter();
});
})();
