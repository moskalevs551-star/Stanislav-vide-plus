/* noise.js -- звуки дома. я их не записывал. static86 */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, $ = PS.$, pick = PS.pick, rand = PS.rand;
function ev(id, d, w, max, on, run) { PS.events.push({ id: id, d: d, w: w, max: max, kind: 't', on: on, run: run }); }
var any = function () { return true; }, side = function () { return pick([-.9, .9]); };

ev('n-train', 1, 3, 2, any, function () { A.duck(.35, 16000); A.sfx('train', { vol: .22, low: 1400, pan: side(), dur: 15 }); });
ev('n-handle', 2, 5, 2, any, function (sc) { A.duck(.08, 9000); A.sfx('handle', { vol: .5, pan: side(), low: 3000 }); sc.to(function () { PS.status('заперто'); }, 5200); });
ev('n-whisper', 2, 6, 3, any, function () { A.duck(.12, 8000); A.sfx(pick(['whisper', 'whisper2', 'childwhisp']), { vol: .32, pan: side() }); });
ev('n-stairs', 2, 6, 2, any, function (sc) {   /* поднимается из подвала, три раза ближе */
  A.duck(.05, 21000); A.sfx('stairs', { vol: .16, low: 700, pan: -.9 }); sc.to(function () { A.sfx('stairs', { vol: .32, low: 1400, pan: -.7 }); }, 6500); sc.to(function () { A.sfx('stairs2', { vol: .5, low: 3200, pan: -.4, dur: 6 }); }, 12500); sc.to(function () { PS.status('дверь подвала открыта'); }, 19500);
});
ev('n-mbox', 2, 5, 2, any, function () { A.duck(.05, 17000); A.sfx(pick(['mboxd', 'mbox1', 'toy2']), { vol: .2, low: 2200, pan: side(), dur: 15 }); });
ev('n-radio', 2, 5, 2, any, function (sc) { A.duck(.04, 20000); var t = $('#trk'), o = t.innerHTML; A.sfx('radio', { vol: .1, dur: 3 }); A.sfx('mbradio', { vol: .24, delay: 2.4, dur: 15 }); t.textContent = '♪ 3.47 MHz'; sc.to(function () { t.innerHTML = o; }, 19000); });
ev('n-sob', 3, 5, 2, any, function () { A.duck(.03, 16000); A.sfx('sob', { vol: .3, low: 620, pan: side() }); });
ev('n-heart', 3, 5, 2, any, function (sc) { A.duck(.05, 15000); var h = A.sfx('heart', { vol: .5, low: 900, dur: 14 }); [72, 81, 96, 47].forEach(function (n, i) { sc.to(function () { PS.status('пульс: ' + n); }, 1500 + i * 3400); }); sc.add(function () { h.stop(); }); });
ev('n-brother', 3, 8, 1, any, function (sc) {   /* 1902 год, «мой брат джон и я» */
  A.music(null, { fade: 3 }); var t = $('#trk'); sc.to(function () { var h = A.sfx('c_brother_john', { vol: .8, low: 3000, at: 8, dur: 34 }); t.textContent = '♪ 1902 - My Brother John and I'; sc.add(function () { h.stop(); }); }, 3000); sc.to(function () { A.sfx('stairs2', { vol: .5, low: 1500, pan: .8, dur: 5 }); }, 30000); sc.to(function () { A.title(null); }, 37000);
});
ev('n-absent', 3, 6, 1, any, function (sc) { A.music(null, { fade: 3 }); var t = $('#trk'); sc.to(function () { var h = A.sfx('c_absent_brothers', { vol: .3, low: 2200, at: 10, dur: 32 }); t.textContent = '♪ 1906 - Here\'s to Our Absent Brothers'; sc.add(function () { h.stop(); }); }, 3000); sc.to(function () { A.title(null); }, 36000); });
ev('n-far', 4, 4, 1, any, function () { A.duck(.02, 12000); A.sfx('scream', { vol: .3, low: 800, pan: side(), delay: 2 }); });
ev('n-swing', 1, 9, 2, function (p) { return p.name === 'photos_snow' || p.name === 'photo'; }, function () { A.sfx('swing', { vol: .3, low: 2400, pan: .6, dur: 14 }); });

/* глубже музыка на обычных страницах подменяется: Рай писал и другое */
var DARK = ['r_eerie', 'r_creepy', 'r_again', 'r_archive', 'r_noend', 'r_fade', 'r_notathome', 'r_sleeper', 'ghostwall', 'melanch', 'alone', 'r_same', 'r_ghost', 'forest', 'r_null'];
DARK.forEach(function (n) { if (!PS.tracks[n]) PS.tracks[n] = n.indexOf('r_') ? n + '.xm' : 'static86 - ' + n.slice(2) + '.it'; });
var music = A.music; A.music = function (n, o) { if (n && !(o && o.force) && !S.flags.calm && PS.depth() >= 3 && DARK.indexOf(n) < 0 && Math.random() < .3 + PS.depth() * .06) n = pick(DARK); return music.call(A, n, o); };
/* в годах после 2003 старые песни про брата */
var y0 = PS.init.yearly; PS.init.yearly = function (sc) { y0(sc); var y = +document.body.dataset.year, h, m = { 2005: 'c_absent_brothers', 2007: 'c_brother_john', 2011: 'c_lullaby', 2013: 'c_goodnight_waltz', 2018: 'c_funny_to_me', 2023: 'c_lullaby', 2025: 'c_absent_brothers' }[y]; if (m) sc.to(function () { h = A.sfx(m, { vol: .2, low: 2400 - (y - 2004) * 70, rate: 1 - (y - 2004) * .017, at: 7, dur: 60 }); }, 2500); sc.add(function () { if (h) h.stop(); }); };
})();
