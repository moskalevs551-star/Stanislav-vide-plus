/* noise.js -- звуки дома. я их не записывал. static86 */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, $ = PS.$, pick = PS.pick, rand = PS.rand;
function ev(id, d, w, max, on, run) { PS.events.push({ id: id, d: d, w: w, max: max, kind: 't', on: on, run: run }); }
var any = function (p) { return !/^(tape|videos|tv$)/.test(p && p.name || ''); }   /* у телевизора и кассет своих шагов и дверей не слышно */, side = function () { return pick([-.9, .9]); };

ev('n-train', 1, 3, 2, any, function () { A.duck(.35, 16000); A.sfx('train', { vol: .22, low: 1400, pan: side(), dur: 15 }); });
ev('n-handle', 2, 5, 2, any, function (sc) { A.duck(.08, 9000); A.sfx('handle', { vol: .5, pan: side(), low: 3000 }); sc.to(function () { PS.status(PS.t('not locked', 'не заперто')); }, 5200); });
ev('n-whisper', 2, 6, 3, any, function () { A.duck(.12, 8000); A.sfx(pick(['whisper', 'whisper2', 'childwhisp']), { vol: .32, pan: side() }); });
ev('n-stairs', 2, 6, 2, any, function (sc) {   /* поднимается из подвала, три раза ближе */
  A.duck(.05, 21000); A.sfx('stairs', { vol: .16, low: 700, pan: -.9 }); sc.to(function () { A.sfx('stairs', { vol: .32, low: 1400, pan: -.7 }); }, 6500); sc.to(function () { A.sfx('stairs2', { vol: .5, low: 3200, pan: -.4, dur: 6 }); }, 12500); sc.to(function () { PS.status(PS.t('basement door is open', 'дверь подвала открыта')); }, 19500);
});
ev('n-radio', 2, 5, 2, any, function (sc) { A.duck(.04, 20000); var t = $('#trk'), o = t.innerHTML; A.sfx('radio', { vol: .1, dur: 3 }); A.sfx('mbradio', { vol: .24, delay: 2.4, dur: 15 }); t.textContent = '♪ 3.47 MHz'; sc.to(function () { t.innerHTML = o; }, 19000); });
ev('n-sob', 3, 5, 2, any, function () { A.duck(.03, 16000); A.sfx('sob', { vol: .3, low: 620, pan: side() }); });
ev('n-heart', 3, 5, 2, any, function (sc) { A.duck(.05, 15000); var h = A.sfx('heart', { vol: .5, low: 900, dur: 14 }); [72, 81, 96, 47].forEach(function (n, i) { sc.to(function () { PS.status(PS.t('pulse: ', 'пульс: ') + n); }, 1500 + i * 3400); }); sc.add(function () { h.stop(); }); });
ev('n-far', 4, 4, 1, any, function () { A.duck(.02, 12000); A.sfx('scream', { vol: .3, low: 800, pan: side(), delay: 2 }); });
ev('n-swing', 1, 9, 2, function (p) { return p.name === 'photos_snow' || p.name === 'photo'; }, function () { A.sfx('swing', { vol: .3, low: 2400, pan: .6, dur: 14 }); });

/* глубже музыка на обычных страницах подменяется: Рай писал и другое */
var DARK = ['r_eerie', 'r_creepy', 'r_again', 'r_archive', 'r_noend', 'r_fade', 'r_notathome', 'r_sleeper', 'ghostwall', 'melanch', 'alone', 'r_same', 'r_ghost', 'forest', 'r_null'];
DARK.forEach(function (n) { if (!PS.tracks[n]) PS.tracks[n] = n.indexOf('r_') ? n + '.xm' : 'static86 - ' + n.slice(2) + '.it'; });
var music = A.music; A.music = function (n, o) { if (n && !(o && o.force) && !S.flags.calm && (PS.page || {}).name !== 'bagel' && PS.depth() >= 3 && DARK.indexOf(n) < 0 && Math.random() < .3 + PS.depth() * .06) n = pick(DARK); return music.call(A, n, o); };
})();
