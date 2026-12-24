/* p_2d.js -- plays jess's tapes. she asked me to make it not do anything else. static86 */
(function () {
'use strict';
var PS = window.PS, A = PS.au, T = PS.t, $$ = PS.$$;
/* n: how long, s. p: name, start, volume, from, how long, left-right, low pass, speed, loop */
var TAPES = {
  tyler: { n: 18, p: [['tv_behind_wall', 0, .5, 0, 18, -.6, 2600, 1], ['tv_behind_wall', .7, .3, 0, 17, .6, 1100, 1]] },
  mike: { n: 12, p: [['clock', 0, 1.3, 19, 12, -.5, 6000, 1, 1], ['clock', 4, 2, 19, 8, .5, 6000, .93, 1]] },
  house: { n: 31, p: [['house', 0, 1.5, 0, 31, 0, 1600, 1], ['stairs2', 21.6, .3, 9.44, .5, .25, 900, .92]] },
  street: { n: 20, p: [['dogfar', .5, .16, 0, 4, .7, 1800, 1], ['breaker_main_on', 4.4, .5, 0, 2.6, 0, 2600, 1], ['fridge', 5.6, .3, 0, 14, -.5, 3000, 1], ['fridge', 5.9, .2, 6, 14, .6, 2200, .93], ['cheer', 6.1, .2, 0, 10, .1, 2600, 1], ['clap_far', 10, .4, 0, 7, -.4, 3000, 1]] }
};
PS.init.d2_sounds = function (sc) {
  var on = null;
  function clk(s) { return '0:' + (s < 10 ? '0' : '') + s; }
  function show(b, s) {
    b.querySelector('.jlt').textContent = clk(s) + ' / ' + clk(TAPES[b.dataset.k].n);
    b.querySelector('button').textContent = on && on.b === b ? T('stop', 'стоп') : T('play', 'играть');
  }
  function stop() {
    if (!on) return;
    var o = on; on = null;
    o.h.forEach(function (h) { h.stop(); });
    A.sfx('mc_stop', { vol: .3 }); show(o.b, 0);
  }
  $$('.sn').forEach(function (b) {
    show(b, 0);
    sc.on(b.querySelector('button'), 'click', function () {
      var was = on && on.b === b, d = TAPES[b.dataset.k];
      stop(); if (was) return;
      A.unlock(); A.sfx('mc_play_stop', { vol: .3 });
      on = { b: b, t: Date.now() + 500, h: d.p.map(function (x) {
        return A.sfx(x[0], { delay: .5 + x[1], vol: x[2], at: x[3], dur: x[4], pan: x[5], low: x[6], rate: x[7], loop: x[8] });
      }) };
      show(b, 0);
    });
  });
  sc.f.push(function () { if (on) on.h.forEach(function (h) { h.stop(); }); on = null; });
  sc.iv(function () {
    if (!on) return;
    var s = Math.max(0, Math.floor((Date.now() - on.t) / 1000));
    if (s >= TAPES[on.b.dataset.k].n) stop(); else show(on.b, s);
  }, 250);
};
})();
