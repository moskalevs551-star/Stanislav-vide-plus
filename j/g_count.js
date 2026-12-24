/* g_count.js -- COUNT WITH US. from the show. I built it from memory and danny says it is exactly like that. static86, 1/2003
   one two three four five. five pays 100. */
(function (f) { if (window.PS.g) f(); else (window.PS.gq = window.PS.gq || []).push(f); })(function () {
'use strict';
var PS = window.PS, S = PS.S, G = PS.g, T = PS.t, W = 480, H = 320;
var KIND = { star: ['star', 44, 44, 11, 12], bstar: ['bstar', 44, 44, 8, 6], apple: ['apple', 42, 40, 4, 5], gapple: ['gapple', 42, 40, 4, 5], sock: ['socks', 24, 27, 1, 0], duck: ['duck', 42, 38, 1, 0], chair: ['chair_s', 26, 38, 1, 0], can: ['can', 24, 34, 1, 0] };
var NAME = { star: ['STARS', 'ЗВЁЗДЫ'], bstar: ['BLUE STARS', 'СИНИЕ ЗВЁЗДЫ'], apple: ['APPLES', 'ЯБЛОКИ'], gapple: ['GREEN APPLES', 'ЗЕЛЁНЫЕ ЯБЛОКИ'], sock: ['SOCKS', 'НОСКИ'], duck: ['DUCKS', 'УТОК'], chair: ['CHAIRS', 'СТУЛЬЧИКИ'], can: ['CANS', 'БАНКИ'] };
var PAY = [0, 10, 20, 30, 40, 100], LV = [{ show: 1.5, ans: 4.2, n: 17 }, { show: 1.05, ans: 3.2, n: 17 }, { show: .7, ans: 2.4, n: 17 }];
var REC = [[['danny', 1222, 0, G.dt(2003, 1, 25)], ['static86', 1167, 0, G.dt(2003, 1, 25)], ['~*AsHLeY*~', 1082, 0, G.dt(2003, 2, 1)], ['jess', 977, 0, G.dt(2003, 2, 8)], ['SLAYER', 512, 0, G.dt(2003, 2, 1)]],
  [['danny', 1297, 0, G.dt(2003, 2, 22)], ['static86', 1142, 0, G.dt(2003, 2, 23)], ['jess', 1067, 0, G.dt(2003, 3, 2)], ['ShadowHunter', 947, 0, G.dt(2003, 3, 9)]],
  [['danny', 1372, 0, G.dt(2003, 3, 15)], ['static86', 1012, 0, G.dt(2003, 3, 16)], ['jess', 887, 0, G.dt(2003, 3, 22)]]];
PS.init.g_count = function (sc) {
  var g, L, no, sco, miss, cnt, ph, pt, items, ask, ans, streak, pops, bits, okA, cur, R = G.rec('count'), last = 0, bt, deck;
  R.b = R.b || {};
  /* честная колода: от одного до пяти, вперемешку */
  function shuffleDeck() { deck = []; for (var i = 0; i < 6; i++) deck = deck.concat([1, 2, 3, 4]); deck = PS.shuffle(deck); }
  function free(l, w, h) { for (var k = 0; k < 300; k++) { var x = PS.rand(66, W - 66 - w), y = PS.rand(66, 218 - h); if (l.every(function (q) { return Math.abs(q.x + q.w / 2 - x - w / 2) > (q.w + w) / 2 * (k < 200 ? .98 : .6) || Math.abs(q.y + q.h / 2 - y - h / 2) > (q.h + h) / 2 * (k < 200 ? .98 : .6); })) return [x, y]; } return [x, y]; }
  function round() {
    no++; if (!deck.length) shuffleDeck(); ans = deck.pop(); if (ans === last && deck.length && Math.random() < .7) { deck.unshift(ans); ans = deck.pop(); } last = ans; items = [];
    var mix = no > 12 ? 3 : no > 7 ? 2 : no > 3 ? 1 : 0, keys = Object.keys(KIND), a = no < 3 ? ['star', 'apple'][no - 1] : PS.pick(keys), o = [];
    if (mix === 1) o = [PS.pick(keys.filter(function (k) { return k !== a; }))]; if (mix >= 2) { var tw = { star: 'bstar', bstar: 'star', apple: 'gapple', gapple: 'apple' }; a = PS.pick(Object.keys(tw)); o = [tw[a]]; if (mix === 3) o.push(PS.pick(keys.filter(function (k) { return k !== a && k !== tw[a]; }))); }
    ask = a; var l = []; for (var i = 0; i < ans; i++) l.push(a); o.forEach(function (k) { for (var n = PS.ri(1, mix === 1 ? 3 : 4); n > 0; n--) l.push(k); });
    PS.shuffle(l).forEach(function (k, i) { var d = KIND[k], p = free(items, d[1], d[2]), sp = no > 9 ? 22 + g.lv * 26 : 0; items.push({ k: k, x: p[0], y: p[1], w: d[1], h: d[2], f: PS.ri(0, 9), t: i * .03, vx: PS.rand(-sp, sp), vy: PS.rand(-sp, sp) * .6 }); });
    ph = 'ask'; pt = 0; okA = 0; btns(false); hud(); G.snd('click', .25, 1.2);
  }
  function hud() { g.score(T('score: ', 'очки: ') + sco + ' &nbsp; ' + no + '/' + L.n + ' &nbsp; ' + (miss ? '<span style="color:#f66">' + new Array(miss + 1).join('X') + '</span>' : '')); }
  function btns(on) { PS.$$('button', bt).forEach(function (b) { b.disabled = !on; b.style.background = ''; }); }
  function answer(n) {
    if (g.st !== 'run' || (ph !== 'ans' && ph !== 'show') || n < 1 || n > 5) return; var b = PS.$$('button', bt)[n - 1]; cur = n;
    if (n === ans) { var q = ph === 'show' ? 1 : Math.max(0, 1 - pt / L.ans), v = PAY[n] + Math.round(q * 40) + Math.min(5, streak) * 5; streak++; cnt[n]++; sco += v; okA = 1; pops.push({ x: 240, y: 150, s: '+' + v, t: 0 }); G.snd('n' + n, .55); sc.to(function () { G.snd('ding', .25, 1.3 + Math.min(6, streak) * .08); }, 120); b.style.background = '#8d8'; for (var i = 0; i < 16; i++) bits.push({ x: 240, y: 150, vx: PS.rand(-190, 190), vy: PS.rand(-230, 30), c: PS.pick(['#ff0', '#f33', '#3af', '#6f6', '#fff']), t: PS.rand(.4, .9) }); }
    else { wrong(); b.style.background = '#e88'; }
    ph = 'res'; pt = 0; hud();
  }
  function wrong() { miss++; streak = 0; okA = 0; G.snd('err', .3, 1, .5); g.shake(4); }
  function done(out) {
    var m = R.b[g.lv], nb = sco > 0 && (!m || sco > m.p); R.n++; R.c = R.c || [0, 0, 0, 0, 0, 0]; cnt.forEach(function (v, i) { R.c[i] += v; }); if (nb) R.b[g.lv] = { p: sco, d: Date.now() }; PS.save(); table(); btns(false); if (!out) G.snd('cheer', .3, 1, 3);
    G.say([1, 2, 3, 4, 5].map(function (i) { return T(['', 'ones', 'twos', 'threes', 'fours', 'fives'][i], ['', 'единиц', 'двоек', 'троек', 'четвёрок', 'пятёрок'][i]) + ': ' + cnt[i]; }).join(' &nbsp;')); g.over([out ? T('STAY TUNED', 'НЕ ПЕРЕКЛЮЧАЙТЕСЬ') : T('GOOD COUNTING!!', 'ОТЛИЧНО СЧИТАЕШЬ!!'), T('score ', 'очки ') + sco, nb ? T('your best so far!', 'твой рекорд!') : out ? T('three misses', 'три промаха') : T('same time next Saturday', 'увидимся в субботу')]);
  }
  function table() { var a = REC[g ? g.lv : 0].map(function (r) { return r.slice(); }), m = R.b[g ? g.lv : 0]; if (m) { var me = [G.me(), m.p, 0, G.day(m.d)]; me.me = 1; a.push(me); } a.sort(function (p, q) { return q[1] - p[1]; }); G.table([T('who', 'кто'), T('score', 'очки'), T('fives', 'пятёрок'), ''], a); }
  function begin(gg, lv) { g = gg; L = LV[lv]; no = 0; sco = 0; miss = 0; streak = 0; cnt = [0, 0, 0, 0, 0, 0]; pops = []; bits = []; items = []; ph = 'none'; pt = 0; last = 0; shuffleDeck(); if (bt) btns(false); hud(); }
  function cur0(x, k) {   /* занавес: k = 1 закрыт */
    var c = G.img('curtain'), w = Math.round(46 + k * 194), i; if (!c.naturalWidth) return; x.fillStyle = '#7a0a0a';
    [0, 1].forEach(function (s) { x.save(); if (s) { x.translate(W, 0); x.scale(-1, 1); } for (i = 0; i < w; i += 14) { var d = Math.min(14, w - i); x.drawImage(c, 1, 8, 14, 20, i, 24, 14, 214); } x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(w - 4, 24, 4, 214); x.restore(); });
  }
  function draw(gg, x) {
    var i, c = G.img('curtain'); x.fillStyle = '#ffd84a'; x.fillRect(0, 0, W, 240); for (i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#ffe27a' : '#ffd040'; x.beginPath(); x.moveTo(240, 236); var a = Math.PI + i * Math.PI / 16; x.lineTo(240 + Math.cos(a) * 420, 236 + Math.sin(a) * 420); x.lineTo(240 + Math.cos(a + Math.PI / 16) * 420, 236 + Math.sin(a + Math.PI / 16) * 420); x.fill(); }
    x.fillStyle = '#2d58b8'; x.fillRect(0, 226, W, 60); for (i = 0; i < 9; i++) { x.fillStyle = '#254a9e'; x.fillRect(0, 230 + i * 7, W, 1); }
    if (ph === 'show' || ph === 'res' || (ph === 'ans' && pt < .001)) items.forEach(function (q) { var d = KIND[q.k], k = ph === 'show' ? Math.min(1, Math.max(0, (pt - q.t) / .12)) : 1; if (k <= 0) return; var f = d[3] > 1 ? (d[0] === 'apple' || d[0] === 'gapple' ? (Math.floor(g.t * 5 + q.f) % 14 < 4 ? Math.floor(g.t * 5 + q.f) % 14 : 0) : Math.floor(g.t * d[4] + q.f) % d[3]) : q.k === 'sock' ? q.f % 6 : 0, w = d[1] * k, h = d[2] * k; if (ph === 'res' && q.k !== ask) x.globalAlpha = .3; G.spr(x, d[0], f, d[1], Math.round(q.x + (d[1] - w) / 2), Math.round(q.y + (d[2] - h) / 2), Math.round(w), Math.round(h)); x.globalAlpha = 1; });
    if (ph === 'res') { var n = 0; items.forEach(function (q) { if (q.k !== ask) return; n++; if (pt > n * .16) { x.fillStyle = '#000'; x.fillRect(Math.round(q.x + q.w - 8), Math.round(q.y - 6), 16, 17); x.fillStyle = okA ? '#3c3' : '#f33'; x.fillRect(Math.round(q.x + q.w - 7), Math.round(q.y - 5), 14, 15); G.txt(x, String(n), Math.round(q.x + q.w), Math.round(q.y + 7), 'b', '#fff', 'center', 0); } }); }
    var k = ph === 'show' ? Math.max(0, 1 - pt / .14) : ph === 'ans' ? Math.min(1, pt / .16) : ph === 'res' ? Math.max(0, 1 - pt / .2) : 1; cur0(x, k);
    x.fillStyle = '#8a1010'; for (i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#a81414' : '#8a0c0c'; x.fillRect(i * 40, 0, 40, 30); x.fillRect(i * 40 + 4, 30, 32, 5); x.fillRect(i * 40 + 11, 35, 18, 3); } x.fillStyle = '#e8b830'; x.fillRect(0, 24, W, 3);
    G.txt(x, T('COUNT WITH US!', 'СОСЧИТАЙ С НАМИ!'), 240, 20, 'b', '#ffe', 'center'); G.txt(x, 'CLUB 5', 20, 19, 'b', '#ffd84a');
    x.fillStyle = '#111a3a'; x.fillRect(0, 286, W, 34); x.fillStyle = '#ffd84a'; x.fillRect(0, 286, W, 2);
    if (ph === 'ask' || ph === 'show' || ph === 'ans' || ph === 'res') { var nm = NAME[ask]; if (ph === 'ask') { G.txt(x, T('HOW MANY', 'СКОЛЬКО'), 240, 118, 'c', '#fff', 'center'); G.txt(x, T(nm[0], { bstar: 'СИНИХ ЗВЁЗД', star: 'ЖЁЛТЫХ ЗВЁЗД', apple: 'КРАСНЫХ ЯБЛОК', gapple: 'ЗЕЛЁНЫХ ЯБЛОК', sock: 'НОСКОВ', duck: 'УТОК', chair: 'СТУЛЬЧИКОВ', can: 'БАНОК' }[ask]) + '?', 240, 148, 'h', '#ff0', 'center'); var kd = KIND[ask]; G.spr(x, kd[0], 0, kd[1], 240 - (kd[1] >> 1), 164); } else G.txt(x, T(nm[0], nm[1]) + '?', 14, 308, 'b', '#ff0'); }
    if (ph === 'ans') { x.fillStyle = '#000'; x.fillRect(160, 298, 300, 10); x.fillStyle = pt > L.ans * .65 ? '#f33' : '#6f6'; x.fillRect(161, 299, Math.max(0, 298 * (1 - pt / L.ans)), 8); G.txt(x, T('press 1, 2, 3, 4 or 5', 'жми 1, 2, 3, 4 или 5'), 240, 150, 'c', '#fff', 'center'); }
    if (ph === 'res') G.txt(x, okA ? PS.t(['', 'ONE!', 'TWO!', 'THREE!', 'FOUR!', 'FIVE!'][ans], ['', 'ОДИН!', 'ДВА!', 'ТРИ!', 'ЧЕТЫРЕ!', 'ПЯТЬ!'][ans]) : T('IT WAS ', 'БЫЛО ') + ans, 460, 309, 'h', okA ? '#6f6' : '#f66', 'right');
    bits.forEach(function (p) { x.fillStyle = p.c; x.fillRect(Math.round(p.x), Math.round(p.y), 4, 4); }); pops.forEach(function (p) { G.txt(x, p.s, p.x, p.y - p.t * 40, 'h', '#fff', 'center'); });
    /* строчки телевизора */
    x.fillStyle = 'rgba(0,0,0,.09)'; for (i = 0; i < H; i += 3) x.fillRect(0, i, W, 1); x.fillStyle = 'rgba(255,255,255,.04)'; x.fillRect(0, (g.t * 46) % (H + 60) - 50, W, 44);
  }
  g = G.stage(sc, {
    w: W, h: H, title: T('COUNT WITH US!', 'СОСЧИТАЙ С НАМИ!'), lv: [T('LITTLE KIDS', 'МЛАДШАЯ'), T('BIG KIDS', 'СТАРШАЯ'), T('GROWN-UPS', 'ВЗРОСЛЫЕ')], load: ['star', 'bstar', 'apple', 'gapple', 'socks', 'duck', 'chair_s', 'can', 'curtain'],
    ready: function (gg) { begin(gg, 0); table(); }, level: function (gg, i) { begin(gg, i); table(); G.say(''); }, start: function (gg, i) { begin(gg, i); G.say(''); round(); },
    step: function (gg, dt) {
      pt += dt; bits = bits.filter(function (p) { p.t -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t > 0; }); pops = pops.filter(function (p) { p.t += dt; return p.t < .8; });
      if (ph === 'ask' && pt > (no < 4 ? 1.15 : .9)) { ph = 'show'; pt = 0; btns(true); }
      else if (ph === 'show') { items.forEach(function (q) { q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 60 || q.x > W - 60 - q.w) q.vx *= -1; if (q.y < 44 || q.y > 222 - q.h) q.vy *= -1; q.x = Math.max(60, Math.min(W - 60 - q.w, q.x)); q.y = Math.max(44, Math.min(222 - q.h, q.y)); }); if (pt > L.show * (no > 7 ? 1.15 : 1) + items.length * .05) { ph = 'ans'; pt = 0; } }
      else if (ph === 'ans' && pt > L.ans) { wrong(); ph = 'res'; pt = 0; hud(); }
      else if (ph === 'res' && pt > (okA ? .95 : 1.7)) { if (miss >= 3) return done(true); if (no >= L.n) return done(false); round(); }
    },
    key: function (gg, k, d) { var m = d && /^(?:Digit|Numpad)([1-9])$/.exec(k); if (m) answer(+m[1]); }, draw: draw
  });
  bt = PS.el('div', 'max-width:486px;margin:5px auto 0;display:table;width:100%;table-layout:fixed'); [1, 2, 3, 4, 5].forEach(function (n) { var d = PS.el('div', 'display:table-cell;padding:0 2px'), b = PS.el('button', 'width:100%;height:44px;font:bold 24px Comic24,\'Comic Sans MS\';padding:0;touch-action:none', String(n)); b.type = 'button'; b.disabled = true; sc.on(b, 'pointerdown', function (e) { e.preventDefault(); answer(n); }); d.appendChild(b); bt.appendChild(d); }); g.root.insertBefore(bt, PS.$('.gk-say', g.root));
  G.countTest = { ans: function () { return ans; }, ph: function () { return ph; }, answer: answer };
};
});
