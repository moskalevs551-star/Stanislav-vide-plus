/* news page + front door. ryan. the filter took me ten minutes, the button is taking longer */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$;

/* ---------- blog/2003 ---------- */
PS.init.a1_2003 = function (sc) {
  var all = $('#blog'), day = $('#a1day'), box = all && all.parentNode, n = 0; if (!all) return;
  function mark(k) { $$('#a1f a').forEach(function (a) { a.style.color = (a.dataset.a1f || '') === k ? '#fff' : ''; a.style.textDecoration = (a.dataset.a1f || '') === k ? 'none' : ''; }); }
  function filter(k) { all.className = 'b' + (k ? ' ' + k : ''); mark(k); }
  $$('#a1f a').forEach(function (a) { sc.on(a, 'click', function (e) { e.preventDefault(); list(); filter(a.dataset.a1f || ''); }); });
  function list() { day.style.display = 'none'; box.style.display = ''; }
  function empty() {
    /* one day, one page. nothing in the file for this one */
    box.style.display = 'none'; day.style.display = ''; window.scrollTo(0, Math.max(0, day.offsetTop - 60)); PS.status(T('Done', 'Готово'));
    A.sfx('hdd', { vol: n ? .12 : .25, dur: 1.2 }); n++;
    A.music(null, { fade: 1.2 }); sc.to(function () { A.ambient('pcfan', 0, 3); }, 1800);
  }
  sc.on($('#a1next'), 'click', function (e) { e.preventDefault(); empty(); });
  sc.on($('#a1same'), 'click', function (e) { e.preventDefault(); empty(); });
  sc.on($('#a1back'), 'click', function (e) { e.preventDefault(); list(); var x = $('#nov9'); if (x) x.scrollIntoView(); });
  mark('');
  var h = location.hash; if (h === '#nov10') empty(); else if (h === '#danny') filter('fd'); else if (h === '#ryan') filter('fr');
  var l = $('#last'); if (!l || S.flags.calm || !window.IntersectionObserver) return;
  var io = new IntersectionObserver(function (x) { if (x[0].isIntersecting && !l.d) { l.d = 1; sc.to(function () { A.music(null, { fade: 4 }); PS.flag('read13', 1); }, 5000); } }, { threshold: .4 });
  io.observe(l); sc.add(function () { io.disconnect(); });
};
/* ---------- front door ---------- */
PS.init.a1_index = function (sc) {
  var ct = $('#a1ct'), pl = $('#a1pl'), ld = $('#a1ld'), ns = $('#a1ns'), n = 0; if (!ct) return;
  /* the tape doesn't rewind when you leave */
  function tick() { var t = S.t || 0; ct.textContent = 'SP ' + Math.floor(t / 3600) + ':' + PS.pad(Math.floor(t / 60) % 60) + ':' + PS.pad(t % 60); }
  tick(); sc.iv(tick, 1000);
  function noise(ms) { ns.style.display = 'block'; sc.to(function () { ns.style.display = 'none'; }, ms); }
  noise(420);
  function file() {
    n++; ld.textContent = T('loading file ', 'загружаю файл ') + n + T(' of 12', ' из 12');
    if (n < 12) sc.to(file, n === 11 ? 900 : PS.ri(90, 330)); else sc.to(function () { ld.textContent = T('12 files loaded.', 'Загружено файлов: 12.'); sc.to(ask, 1100); }, 420);
  }
  function ask() {
    if (S.asked && S.asked.index) return;
    var w = PS.every(sc, { w: ['the front door', 'вход'], id: 'index', title: 'RoshTapes', pre: T('12 files loaded.', 'Загружено файлов: 12.') }), r = $('.a1i').getBoundingClientRect(); if (!w) return;
    if (innerWidth < 780) { var lb = $('.a1lb').getBoundingClientRect(); w.style.top = Math.max(10, Math.min(innerHeight / PS.z - 182, lb.bottom / PS.z + 6)) + 'px'; return; }
    w.style.left = Math.max(4, r.left / PS.z + 452) + 'px'; w.style.top = Math.min(innerHeight / PS.z - 190, r.top / PS.z + 452) + 'px';
  }
  sc.to(file, 700);
  if (S.visits > 2 && !S.flags.calm && Math.random() < .3) sc.to(function () { pl.innerHTML = 'REC &#9679;'; sc.to(function () { pl.innerHTML = 'PLAY &#9658;'; noise(200); }, 5000); }, PS.ri(9000, 16000));
};
})();
