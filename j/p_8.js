/* p_8.js -- it learns. */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$, NB = '.\u00a0 ', ROWS = 220;
/* что он успел прочитать про того, кто читает. говорит об этом как о себе */
var LIKE = { bagel: ['the page about the dog', 'страница про собаку'], danny: ['the page about the younger brother', 'страница младшего брата'], ryan: ['the page about the older brother', 'страница старшего брата'], photos: ['the photographs', 'фотографии'], games: ['the games', 'игры'], guestbook: ['the guestbook', 'гостевая книга'], music: ['the music', 'музыка'], maze: ['the yellow rooms', 'жёлтые комнаты'], jokes: ['the jokes', 'шутки'], videos: ['the tapes', 'кассеты'], webcam: ['the camera in the bedroom', 'камера в спальне'], home: ['the first page', 'первая страница'], tv: ['the television', 'телевизор'], house: ['the map of the house', 'карта дома'], stickers: ['the stickers', 'наклейки'], halflife: ['the game about the scientist', 'игра про учёного'] };
function like() { var k = Object.keys(LIKE).filter(function (p) { return (S.pages[p] || 0) > 1; }).sort(function (a, b) { return S.pages[b] - S.pages[a]; })[0]; return k ? LIKE[k] : null; }

function learned() {
  var o = [], h = new Date().getHours(), l = like(), r = S.room;
  o.push(innerWidth >= innerHeight ? T('There is a window in front of me' + NB + 'It is wider than it is tall.', 'Передо мной окно' + NB + 'Оно шире, чем выше.') : T('There is a window in front of me' + NB + 'It is taller than it is wide, and it fits in a hand.', 'Передо мной окно' + NB + 'Оно выше, чем шире, и помещается в руке.'));
  o.push(h >= 22 || h < 5 ? T('It is late where I am.', 'Там, где я, уже поздно.') : h < 12 ? T('It is morning where I am.', 'Там, где я, сейчас утро.') : h < 18 ? T('It is afternoon where I am.', 'Там, где я, сейчас день.') : T('It is evening where I am.', 'Там, где я, сейчас вечер.'));
  if (r && r.win && r.cha) o.push(T('In my room: ' + r.win[0] + '; ' + r.cha[0] + '.', 'В моей комнате: ' + r.win[1] + '; ' + r.cha[1] + '.'));
  if (S.mute) o.push(T('I keep the sound off.', 'Звук у меня выключен.'));
  if (l) o.push(T('I have gone back to ' + l[0] + ' more than once.', 'Больше одного раза я открывал вот что: ' + l[1] + '.'));
  if (S.visits > 1) o.push(T('I go away and then I come back.', 'Я ухожу, а потом возвращаюсь.'));
  return o;
}
PS.init.e8 = function (sc) {
  var pg = document.body.dataset.p8, o = S.e8 = S.e8 || { v: 0, px: 0, st: 0 }, calm = S.flags.calm; PS.flag('ring8', 1);
  if (o.l !== pg) { o.v++; o.l = pg; } PS.save(); sc.add(function () { PS.save(); });
  /* снимок качается, на какой бы его странице вы ни были */
  if (o.px < ROWS) sc.iv(function () { if (document.hidden || o.px >= ROWS) return; o.px++; if (o.px % 8 === 0) PS.save(); if (pg === 'index') paint(); }, o.v > 2 ? 250 : 370);
  var l = calm ? null : like();
  if (pg === 'hobby') { if (l && o.v > 2) $('#e8o').textContent = T(', and ' + l[0], ', а ещё ' + l[1]); return; }
  if (pg === 'family') { if (!calm && o.v > 3) $('#e8f').innerHTML = T('There is one place left over' + NB + 'It is by the screen' + NB + 'It is being used.', 'Одно место осталось' + NB + 'Оно у экрана' + NB + 'Сейчас там сидят.'); return; }
  if (pg !== 'index') return;
  if (!calm) {
    var L = learned().slice(0, Math.max(0, o.v - 1)); if (L.length) $('#e8x').textContent = '\u00a0 ' + L.join('\u00a0 ');
    if (o.v >= 5) { if (S.nick) { $('#e8n').textContent = S.nick; document.title = T(S.nick + "'s Page", 'Страница: ' + S.nick); } else $('#e8n').textContent = T('Eric for now', 'пока Эрик'); }
  }
  /* это я */
  var c = $('#e8c'), x = c.getContext('2d'), me = new Image(), gone = new Image(), cap = $('#e8cap'), ph = o.st ? 'gone' : 'load', t0 = 0, lt = 0;
  me.src = PS.root + 'img/p/8_me.jpg'; gone.src = PS.root + 'img/p/8_gone.jpg'; me.onload = gone.onload = paint;
  function fur(z, dy) { if (!me.naturalWidth) return; var h = 480 / z, w = h * 180 / 220; x.drawImage(me, 330 - w / 2, 215 - h / 2 + (dy || 0), w, h, 0, 0, 180, 220); }
  function paint() {
    if (sc.dead) return;
    if (ph === 'gone') { x.fillStyle = '#000'; x.fillRect(0, 0, 180, 220); if (gone.naturalWidth) x.drawImage(gone, 70, 8, 210, 257, 0, 0, 180, 220); cap.textContent = T('This is where I was.', 'Здесь я был.'); return; }
    if (ph !== 'load') return; fur(1.15); x.fillStyle = '#c4c4c4'; x.fillRect(0, o.px, 180, ROWS - o.px);
    if (o.px < ROWS) { x.strokeStyle = '#808080'; x.strokeRect(.5, o.px + .5, 179, ROWS - o.px); PS.status(T('(1 item remaining) Downloading picture me.jpg...', '(остался 1 элемент) Загружается рисунок me.jpg...')); }
    else { ph = 'here'; PS.status(T('Done', 'Готово')); t0 = performance.now(); if (!calm) A.ambient('breath_mask', .1, 7); }
  }
  paint();
  sc.raf(function (n) { if (ph !== 'here' || calm || n - lt < 70) return; lt = n; var k = Math.sin((n - t0) / 1050); fur(1.165 + k * .018, k * 1.6); });
  function touch() {
    if (ph !== 'here' || performance.now() - t0 < 2500) return; o.st = 1; PS.save(); if (calm) { ph = 'gone'; paint(); return; }
    ph = 'out'; A.quiet(.08); x.fillStyle = '#000'; x.fillRect(0, 0, 180, 220); cap.textContent = '\u00a0';
    sc.to(function () {
      var v = PS.fx.layer(sc, 'background:#000;overflow:hidden;z-index:9900'), i = PS.el('img', 'position:absolute;left:-14%;top:-14%;width:128%;height:128%;object-fit:cover;max-width:none'); i.src = me.src; v.appendChild(i);
      i.animate([{ transform: 'scale(1.5) translateY(3%)', filter: 'brightness(.55)' }, { transform: 'scale(1.72) translateY(0)', filter: 'brightness(1.25)', offset: .2 }, { transform: 'scale(1.66) translateY(-1%)', filter: 'brightness(1.1)', offset: .6 }, { transform: 'scale(1.85) translateY(-5%)', filter: 'brightness(.8)' }], { duration: 1900, easing: 'ease-out', fill: 'forwards' });
      A.sfx('boom', { vol: .7 }); A.sfx('breath_mask', { vol: .85, rate: .8, dur: 2 }); if (navigator.vibrate) try { navigator.vibrate(300); } catch (e) {}
      sc.to(function () { v.remove(); ph = 'gone'; paint(); sc.to(function () { A.sfx('chair_concrete', { vol: .3, low: 1200, dur: 5, pan: -.6 }); }, 1400); }, 1750);
    }, 2700);
  }
  sc.on(c, 'pointerenter', touch); sc.on(c, 'pointerdown', touch);
};
})();
