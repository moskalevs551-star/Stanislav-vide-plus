/* first.js -- first ten minutes. one time for everybody, same order.
   «ryan?» присылает aim.js. здесь то, что после: он смотрит, как вы читаете, и один раз угадывает вашу руку. потом тишина */
(function () {
'use strict';
var PS = window.PS, S = PS.S, $$ = PS.$$, T = PS.t, G = PS.gsc; if (!G) return;
var st = S.fm = S.fm || { n: 0, t: 0 };
function ok() { var p = PS.page || {}; return !(document.hidden || S.flags.calm || S.flags.test || S.flesh || !p.name || p.name === 'index' || p.name === 'bagel' || (p.zone || 0) > 0); }
function busy() { var e = document.activeElement; return (e && /INPUT|TEXTAREA/.test(e.tagName) && e.value && e.type !== 'radio') || document.querySelector('.win.imw,.imw'); }
function step(n) { st.n = n; st.t = S.t; S.impop = Date.now(); PS.save(); }

/* ссылка, к которой идёт рука */
function links() { return $$('#main a[href], .menu a').filter(function (a) { var r = a.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && !/^(mailto|javascript)/.test(a.getAttribute('href')); }); }
var last = null;
function aimAt(x, y, vx, vy) {   /* куда рука приедет через полсекунды, если не остановится */
  var v = Math.hypot(vx, vy); if (v < .12) return null; var best = null, bd = 1e9;
  links().forEach(function (a) { var r = a.getBoundingClientRect(), cx = Math.max(r.left, Math.min(x, r.right)), cy = Math.max(r.top, Math.min(y, r.bottom)), dx = cx - x, dy = cy - y, d = Math.hypot(dx, dy); if (d < 24 || d > 210) return; if ((dx * vx + dy * vy) / (d * v) < .93) return; if (/>>|»|→/.test(a.textContent)) d *= .5; if (d < bd) { bd = d; best = a; } });
  return best;
}
function say(a) {
  if (st.n >= 3) return; step(3); var Z = PS.z, r = a.getBoundingClientRect();
  var w = PS.win({ sc: G, title: 'roshtapes - ' + T('Instant Message', 'Сообщение'), cls: 'imw icq', w: 230, snd: 0, x: Math.max(5, innerWidth / Z - 250), y: r.top > innerHeight / 2 ? 14 : innerHeight / Z - 170, btn: [T('Close', 'Закрыть')], body: '<div class="imt" style="height:48px"><b style="color:#00a">roshtapes:</b> ' + T('dont click it yet', 'не нажимай пока') + '</div>' });
  function hit(e) { if (!a.contains(e.target)) return; document.removeEventListener('click', hit, true); G.to(function () { var t = PS.$('.imt', w); if (t && w.parentNode) t.insertAdjacentHTML('beforeend', '<br><b style="color:#00a">roshtapes:</b> ok'); }, 900); }
  document.addEventListener('click', hit, true); G.to(function () { document.removeEventListener('click', hit, true); if (w.parentNode) w.remove(); }, 14000);
}
PS.first = { say: say, aimAt: aimAt, links: links, st: st };
document.addEventListener('pointermove', function (e) {
  if (e.pointerType === 'touch' || st.n !== 2 || S.t < 540) { last = null; return; }
  var n = performance.now(), l = last; if (l && n - l.t < 24) return; last = { x: e.clientX, y: e.clientY, t: n }; if (!l || n - l.t > 160 || !ok() || busy()) return;
  var a = aimAt(e.clientX, e.clientY, (e.clientX - l.x) / (n - l.t), (e.clientY - l.y) / (n - l.t)); if (a) say(a);
}, { passive: true });
/* на телефоне: палец остановил прокрутку рядом со ссылкой */
document.addEventListener('touchend', function () {
  if (st.n !== 2 || S.t < 540) return; var y0 = scrollY; setTimeout(function () { if (Math.abs(scrollY - y0) > 3 || !ok() || busy() || st.n !== 2) return; var m = innerHeight * .5, a = links().filter(function (x) { var r = x.getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - m) < 130; })[0]; if (a) say(a); }, 260);
}, { passive: true });

G.iv(function () {
  if (!ok() || busy() || !PS.im) return; var seen = Object.keys(S.pages || {}).length;
  if (st.n === 0 && S.imryan) { step(1); return; }                                                     /* «ryan?» уже был */
  if (st.n === 1 && S.t - st.t > 75 && seen >= 4 && S.t < 1500) { step(2); PS.im.pop('danny', [T('ur reading slow', 'ты медленно читаешь'), T('ryan reads fast', 'рай быстрее')]); return; }
  if (st.n === 1 && S.t >= 1500) step(2);
}, 5000);
})();
