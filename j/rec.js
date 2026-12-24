/* rec.js -- LITTLE PLAYER for the recordings. static86, 2003
   how to put one on a page:
     need: rec      init: rec
     <div class="rec" data-rec="dad_snow" data-t="message 1 (Dad)" data-sub="I can't get back in // and it's starting to snow."></div>
   data-rec  a/r/NAME.mp3
   data-t    what it says in the blue strip
   data-sub  the words. they show up while he talks. // is a new line, [door] is a noise. other language after |
   data-skin rp (gray, default) or wm (the shiny one)
   the numbers in CUE are when each word starts, in seconds. a program made them, do not type in there */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$;
/*CUE*/var CUE = {"modem_callers":[17.86,[1.54,3.15,5.04,5.17,5.49,5.59,5.71,6.73,8.42,8.59,8.75,8.95,10.19,10.31,10.59,10.69,10.83,11.93,12.27,12.35,12.47,13.71,15.54,15.54,15.71,15.93,16.07]],
"machine_takes":[12.03,[0.1,1.46,1.87,1.97,2.11,4.34,5.82,6.05,6.51,6.81,7.03,9.59,9.8,9.92,10.02]],
"dad_school":[4.86,[1.96,2.21,2.29]],
"dad_snow":[9.43,[2.96,3.1,3.4,3.5,3.74,4.0,4.16,4.36,4.62,4.84,6.6]],
"dad_back":[6.55,[2.7,2.78,2.88,3.0,3.14,3.28,3.42,3.58,3.76,3.96]],
"shoe":[19.58,[0.9,1.07,1.23,1.37,3.81,4.12,4.24,6.72,7.45,7.79,8.05,10.65,10.84,11.0,11.14,13.58,13.95,14.11,17.17,17.36,17.5]],
"supper":[6.24,[2.36,2.53,2.75,2.93,3.11,3.29,3.49]],
"weather_dunno":[16.03,[0.99,1.21,1.55,1.91,3.51,3.67,3.85,4.35,6.47,7.47,7.69,7.83,8.05,8.27,8.75,8.91,9.09,9.19,9.57,9.63,9.73,9.91,9.97,10.15,10.37,10.53,10.75,10.97,11.19,12.63,12.63,12.79,13.01,13.25,13.45,13.75,13.83,14.05,14.15,14.27,14.39]],
"school_film":[15.43,[0.96,1.06,1.3,1.76,1.96,2.2,3.56,3.74,3.98,4.22,4.58,4.76,4.9,5.2,5.64,5.84,6.0,6.12,6.2,6.4,6.9,7.28,7.46,7.62,8.99,9.17,9.37,9.53,9.81,10.05,10.19,10.39,10.53,10.69,11.83,12.01,12.35,12.59,12.81,13.19,13.53]],
"fair_play":[21.99,[0.86,1.0,1.58,2.62,4.06,4.3,4.6,4.84,5.1,8.3,8.72,8.86,9.0,9.48,10.04,10.32,10.46,11.88,12.42,12.58,13.1,13.38,13.62,14.66,14.84,15.1,15.24,15.7,16.74,18.24,18.34,18.52,18.72,18.96,19.16,19.38,19.64,19.88,20.1]],
"tv_watch":[13.14,[1.26,1.52,1.68,1.92,2.12,2.32,2.5,2.7,2.94,3.16,3.7,3.76,3.98,4.2,4.56,4.78,5.28,5.68,6.02,7.16,7.4,7.92,8.28,8.76,9.06,9.84,9.88,10.06,10.26,10.54,10.72,10.72]],
"tyler_note":[11.45,[1.52,2.01,2.09,2.17,2.33,2.57,2.67,2.85,3.01,3.17,6.64,7.19,7.37,7.49,7.76,8.04,8.22,8.38,8.57,8.75]],
"taxes_tape":[12.32,[3.28,3.28,3.51,3.67,3.93,4.15,7.98,7.98,8.13,8.27,8.65,8.95,9.13,9.35,9.47]],
"earth_control":[10.84,[1.11,1.25,1.99,2.23,2.81,2.85,3.03,3.29,3.83,4.01,4.19,4.45,5.09,5.37,6.17,6.39,7.09,7.19]],
"altitude":[11.7,[0.76,1.03,1.45,1.73,2.42,3.11,3.13,3.45,3.59,4.17,6.27,7.26,7.6,7.86,8.43,9.0,9.04,9.32,9.5,10.12]],
"wavs":[13.36,[0.06,0.06,0.44,2.44,2.44,2.99,3.15,3.41,3.65,3.75,5.75,5.75,6.24,6.84,6.88,7.06,7.32,8.58,8.58,8.8,8.92,9.1,9.28,9.68,10.5,10.64,10.88,11.4,11.72]],
"cannot_complete":[10.42,[0.1,4.18,4.36,4.66,5.06,5.32,5.72,6.04,6.84,7.02,7.34,7.54,7.78,8.14,8.38]],
"radio_1109":[10.32,[0.86,1.23,1.51,1.75,2.05,2.31,2.57,2.83,7.29,7.54,7.68,7.96,8.1,8.24,8.4]],
"radio_1111":[10.17,[1.84,2.19,2.35,2.95,3.27,3.41,6.34,6.97,7.07,7.31,7.63,7.79,7.93,8.05]],
"am_weather":[15.26,[0.44,0.48,0.64,1.14,1.76,2.14,4.68,4.92,5.3,5.56,5.74,5.86,5.98,6.2,6.46,6.78,7.06,7.28,7.44,7.94,8.44,8.52,8.88,9.14,9.28,9.52,9.72,10.89,11.06,11.28,11.64,11.9,12.14,12.32,12.46,12.66,12.96,13.34,13.62,13.86,14.04]],
"am_play":[22.54,[0.86,1.03,1.19,1.39,1.63,1.81,2.11,2.25,2.39,3.79,4.02,4.18,4.48,4.74,4.86,6.56,9.04,9.31,9.47,9.73,9.97,10.07,12.41,12.6,12.8,13.32,13.64,14.94,15.13,15.33,15.55,17.29,20.27,20.4,20.54,20.72]],
"am_reading":[41.39,[0.46,0.61,0.73,1.05,1.29,1.45,2.41,2.63,2.75,2.93,3.15,3.41,3.55,3.77,3.99,4.07,6.07,6.53,6.81,7.17,7.81,8.19,9.83,10.29,10.61,11.99,12.21,12.47,12.81,12.93,13.81,14.17,14.47,14.73,14.93,15.07,15.31,15.63,15.87,18.07,18.07,18.31,18.53,18.93,19.17,19.41,19.61,21.09,21.45,21.77,22.29,22.45,22.87,23.97,24.25,24.57,25.07,25.39,25.79,26.29,27.23,27.39,27.61,27.87,28.13,28.29,28.63,28.91,29.09,30.45,30.53,30.85,31.15,31.27,31.45,33.05,33.23,33.41,33.69,34.05,34.59,35.81,35.89,36.07,36.25,36.49,37.51,37.95,38.07,38.17,38.35,38.69,38.87,39.01,39.25,39.53,39.67]],
"blotter":[23.36,[0.14,0.3,0.64,1.34,1.62,2.76,3.22,3.34,3.54,3.78,4.82,4.88,5.68,6.48,6.49,6.5,6.72,7.12,7.34,7.52,7.66,7.92,8.26,8.86,9.18,9.58,9.82,10.12,10.4,10.58,11.0,12.24,12.4,12.72,13.2,13.58,13.92,14.14,14.54,14.98,15.26,15.52,15.78,15.98,17.28,17.36,17.58,17.74,17.92,18.39,18.86,18.88,19.06,19.3,19.48,19.58,19.76,20.14,21.12,21.94]],
"marv_machine":[9.77,[0.81,0.99,1.17,1.49,1.63,1.79,1.89,2.15,2.37,3.13,3.73,4.03,4.41,5.81,5.85,5.99,6.09,6.25,6.45,7.27,7.37,7.97]],
"marv_mic":[10.35,[1.97,2.37,2.87,3.15,3.51,3.59,4.25,4.51,4.81,5.25,5.97,6.63,6.95,7.23,7.47,7.65,8.25,8.39,8.51,8.67]],
"story_tape":[18.81,[1.28,1.43,1.55,1.69,1.87,2.03,2.23,2.39,2.77,3.77,4.03,4.93,5.11,6.09,6.23,6.57,7.03,7.29,7.83,8.11,8.33,8.65,8.79,11.26,11.41,11.59,11.83,12.01,12.25,12.41,12.65,13.39,13.55,13.77,13.97,14.17,14.47,14.67,14.93,15.03,16.07,16.31,16.51,16.69]],
"school_pa":[13.12,[1.55,1.95,2.11,2.29,2.49,2.59,4.29,4.46,4.62,4.78,5.02,5.16,5.4,5.68,5.92,6.16,8.27,8.5,8.58,8.84,9.1,9.22,9.36,9.76,10.16,10.56,10.76,10.76]],
"kevin_brenda":[4.94,[1.5,1.93,2.05,2.23,2.41]],
"dave_calls":[12.53,[2.26,2.88,3.51,4.11,4.43,4.55,4.85,5.01,5.31,5.57,7.94,8.28,8.48,8.7,8.88,9.12,9.34,9.5,9.73,9.96,10.18,10.4]],
"why_words":[20.14,[0.06,0.14,0.3,0.48,1.2,1.2,1.38,1.46,1.74,2.04,4.74,5.38,5.9,6.8,7.08,7.58,7.9,8.24,8.74,10.18,12.09,12.3,12.72,13.2,13.98,14.76,15.38,15.6,16.2,16.2]]};/*END*/
var CSS = '.rec{width:300px;max-width:100%;margin:8px auto;text-align:left;clear:both}' +
'.rec *{box-sizing:border-box}' +
'.rec .rb{position:relative;width:300px;height:74px;background:url(#rp.gif) no-repeat;-webkit-user-select:none;user-select:none}' +
'.rec .rt{position:absolute;left:9px;top:4px;width:282px;height:15px;overflow:hidden;white-space:nowrap;font:bold 11px Hlv11,Arial,sans-serif;line-height:15px;color:#fff}' +
'.rec .rv{position:absolute;left:8px;top:25px}' +
'.rec .rl{position:absolute;left:106px;top:27px;width:112px;height:14px;overflow:hidden;white-space:nowrap;font:11px Hlv11,Arial,sans-serif;line-height:14px;color:#7f9}' +
'.rec .rm{position:absolute;right:9px;top:27px;height:14px;font:13px Cour13,"Courier New",monospace;line-height:14px;color:#7f9}' +
'.rec .rb button{position:absolute;padding:0;margin:0;border:0!important;box-shadow:none!important;background:url(#rp_b.gif) no-repeat;background-color:transparent!important;cursor:pointer;-webkit-appearance:none;appearance:none;min-width:0;touch-action:manipulation}' +
'.rec .rb .b1{left:5px;top:48px;width:26px;height:22px}.rec .rb .b2{left:32px;top:48px;width:26px;height:22px;background-position:-52px 0}' +
'.rec .rb .b1.on{background-position:-26px 0}.rec .rb .b1:active{background-position:0 -22px}.rec .rb .b1.on:active{background-position:-26px -22px}.rec .rb .b2:active{background-position:-52px -22px}' +
'.rec .rb button:focus-visible{outline:1px dotted #000;outline-offset:-4px}' +
'.rec .rk{position:absolute;left:63px;top:48px;width:195px;height:22px;touch-action:none;cursor:pointer}.rec .rk i{position:absolute;left:0;top:4px;width:11px;height:16px;background:url(#rp_t.gif)}' +
'.rec .rs{display:none;width:300px;max-width:100%;margin-top:2px;max-height:72px;overflow:hidden;background:#000;color:#e8f4e8;border:2px inset #ccc;padding:4px 7px 5px;font:13px Hlv13,Arial,sans-serif;line-height:16px}' +
'.rec.open .rs{display:block}.rec .rs.end{overflow-y:auto}.rec .rs div{min-height:16px}.rec .rs span{visibility:hidden}.rec .rs span.v{visibility:visible}.rec .rs .n{color:#8a9;font-style:italic}' +
'.rec.wm .rb{height:88px;background-image:url(#wm.gif)}.rec.wm .rt{left:14px;top:5px;width:272px}.rec.wm .rv{left:15px;top:28px}.rec.wm .rl{left:112px;top:31px;width:104px;color:#8ce}.rec.wm .rm{right:16px;top:31px;color:#cef}' +
'.rec.wm .rb button{background-image:url(#wm_b.gif)}.rec.wm .rb .b1{left:10px;top:55px;width:30px;height:30px}.rec.wm .rb .b2{left:44px;top:55px;width:30px;height:30px;background-position:-60px 0}.rec.wm .rb .b1.on{background-position:-30px 0}.rec.wm .rb .b1:active{background-position:0 -30px}.rec.wm .rb .b1.on:active{background-position:-30px -30px}.rec.wm .rb .b2:active{background-position:-60px -30px}' +
'.rec.wm .rk{left:80px;top:58px;width:184px;height:24px}.rec.wm .rk i{width:13px;height:13px;top:6px;background-image:url(#wm_t.gif)}.rec.wm .rs{background:#02102c;color:#dbeaff;border-color:#8ab}' +
'@media (max-width:320px){.rec .rb{left:-4px}}';
var BUF = {}, now = null, last = null;
function css() { if ($('#rec-css')) return; var s = document.createElement('style'); s.id = 'rec-css'; s.textContent = CSS.replace(/#(\w+\.gif)/g, PS.root + 'img/rec/$1'); document.head.appendChild(s); }
function mmss(t) { t = Math.max(0, Math.floor(t + .02)); return Math.floor(t / 60) + ':' + PS.pad(t % 60); }
function load(n) { return BUF[n] ? Promise.resolve(BUF[n]) : fetch(PS.root + 'a/r/' + n + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { var p = A.ctx.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); }).then(function (b) { return (BUF[n] = b); }); }

/* words -> spans with a time on each one */
function split(s) { return s.split(/\s*\/\/\s*/).map(function (l) { return l.match(/\[[^\]]*\]|[^\s\[]+/g) || []; }); }
function words(sub, name, dur) {
  var p = sub.split('|'), en = split(p[0]), my = PS.ru && p[1] ? split(p[1]) : en, c = CUE[name] && CUE[name][1], all = 0, i = 0;
  en.forEach(function (l) { all += l.length; }); if (!c || c.length !== all) { c = []; for (var k = 0; k < all; k++) c.push(.2 + (dur - .6) * k / Math.max(1, all)); }
  var out = [];
  if (my.length === en.length) my.forEach(function (l, n) { var m = en[n].length; out.push(l.map(function (w, j) { return [w, c[i + Math.min(m - 1, Math.floor(j * m / l.length))] || 0]; })); i += m; });
  else { var q = 0, tot = my.reduce(function (a, l) { return a + l.length; }, 0); my.forEach(function (l) { out.push(l.map(function (w) { return [w, c[Math.min(all - 1, Math.floor(q++ * all / tot))]]; })); }); }
  return out;
}

function build(el, sc) {
  if (el.done) return; el.done = 1;
  var name = el.dataset.rec, wm = el.dataset.skin === 'wm', dur = CUE[name] ? CUE[name][0] : 0, pos = 0, st = 'stop', src = null, t0 = 0, buf = null, stopRaf = null, drag = false, tail = 0, ducked = false, tok = 0;
  if (wm) el.classList.add('wm');
  el.innerHTML = '<div class="rb"><div class="rt"></div><canvas class="rv" width="92" height="' + (wm ? 20 : 17) + '"></canvas><div class="rl"></div><div class="rm"></div><button type="button" class="b1"></button><button type="button" class="b2"></button><div class="rk"><i></i></div></div>' + (el.dataset.sub ? '<div class="rs" aria-live="off"></div>' : '');
  var b1 = $('.b1', el), b2 = $('.b2', el), rk = $('.rk', el), th = $('.rk i', el), lab = $('.rl', el), tim = $('.rm', el), box = $('.rs', el), cv = $('canvas', el), g = cv.getContext('2d'), wk = wm ? 171 : 184, sp = [], pk = [];
  $('.rt', el).textContent = el.dataset.t || name + '.rm'; b1.title = T('play', 'слушать'); b2.title = T('stop', 'стоп'); b1.setAttribute('aria-label', b1.title); b2.setAttribute('aria-label', b2.title);
  function say(t) { lab.textContent = t; }
  function draw() { var d = Math.max(dur, .01), p = Math.min(1, pos / d); if (!drag) th.style.left = Math.round(p * wk) + 'px'; tim.textContent = mmss(pos) + (dur ? '/' + mmss(dur) : ''); }
  function sub(all) {
    if (!box) return; var on = null; sp.forEach(function (s) { var v = all || s.t <= pos + .06; if (v !== s.v) { s.v = v; s.e.className = (s.n ? 'n ' : '') + (v ? 'v' : ''); } if (v) on = s; });
    if (on && box.scrollHeight > box.clientHeight) { var p = on.e.parentNode, y = on.e.offsetTop - box.offsetTop - 34; box.scrollTop = Math.max(0, y); }
  }
  function fill() {
    if (!box) return; box.innerHTML = ''; sp = [];
    words(el.dataset.sub, name, dur || 5).forEach(function (l) { var d = document.createElement('div'); l.forEach(function (w, i) { var e = document.createElement('span'); e.textContent = (i ? ' ' : '') + w[0]; d.appendChild(e); sp.push({ e: e, t: w[1], v: null, n: w[0][0] === '[' }); }); box.appendChild(d); }); sub();
  }
  /* bars. twenty lines of math and i still like looking at it more than at the song */
  var an = null, fr = null;
  function bars(live) {
    var H = cv.height, n = 15, i, y; g.clearRect(0, 0, 92, H);
    if (live && an) an.getByteFrequencyData(fr);
    for (i = 0; i < n; i++) {
      var a = 0; if (live && an) { var lo = Math.floor(Math.pow(i / n, 1.5) * 74) + 1, hi = Math.floor(Math.pow((i + 1) / n, 1.5) * 74) + 2; for (y = lo; y < hi; y++) a = Math.max(a, fr[y]); }
      var h = Math.round(Math.max(0, a - 70) / 185 * H * 1.25); h = Math.min(H, h); pk[i] = Math.max(h, (pk[i] || 0) - .35);
      for (y = 0; y < h; y += 2) { g.fillStyle = wm ? (y > H * .6 ? '#bff' : y > H * .3 ? '#5bf' : '#26c') : (y > H * .72 ? '#f63' : y > H * .5 ? '#fd4' : '#2c5'); g.fillRect(i * 6 + 1, H - y - 1, 5, 1); }
      var q = Math.round(pk[i]); if (q > 0 || live) { g.fillStyle = wm ? '#fff' : '#9fb'; g.fillRect(i * 6 + 1, Math.min(H - 1, H - q - 1), 5, 1); }
    }
  }
  function duck(on) { if (!A.ctx) return; if (on) { A.duck(.06, Math.max(500, (dur - pos) * 1000 + 400)); ducked = true; } else if (ducked) { ducked = false; A.ramp(A.mus.gain, 1, 2.5); } }
  function kill() { tok++; if (src) { var s = src; src = null; try { A.ramp(s.g.gain, 0, .04); s.b.stop(A.ctx.currentTime + .06); if (s.t) s.t.stop(A.ctx.currentTime + .06); } catch (e) {} } if (stopRaf) { stopRaf(); stopRaf = null; } }
  function rest(s) { b1.classList.toggle('on', s === 'play'); b1.title = s === 'play' ? T('pause', 'пауза') : T('play', 'слушать'); b1.setAttribute('aria-label', b1.title); st = s; }
  function pause() { kill(); rest('pause'); say(T('Paused', 'Пауза')); duck(false); bars(); if (now === me) now = null; }
  function halt(end) { kill(); rest('stop'); pos = 0; draw(); say(end ? T('Done', 'Конец') : T('Stopped', 'Остановлено')); duck(false); pk = []; bars(); if (now === me) now = null; if (box) { sub(end); if (end) box.classList.add('end'); else { sp.forEach(function (s) { s.v = null; }); sub(); box.scrollTop = 0; } } tail = 0; }
  var me = { pause: pause, el: el };
  function run() {
    var c = A.ctx, b = c.createBufferSource(), gn = c.createGain(), my = ++tok; b.buffer = buf; gn.gain.value = .9; b.connect(gn); an = c.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .72; fr = new Uint8Array(an.frequencyBinCount); gn.connect(an); an.connect(A.out);
    dur = buf.duration; if (pos >= dur - .05) pos = 0; src = { b: b, g: gn }; b.start(0, pos); t0 = c.currentTime - pos;
    rest('play'); say(S.mute ? T('Playing (sound off)', 'Играет (без звука)') : T('Playing', 'Играет')); duck(true); if (box) box.classList.remove('end');
    /* sometimes the end is not the end */
    if (tail === 0) { tail = -1; if (PS.depth() >= 3 && !PS.flag('rec_tail') && dur > 4 && Math.random() < .4) load('_room').then(function (r) { if (my !== tok || !src) return; var at = t0 + dur - .25; if (at < c.currentTime + .05) return; PS.flag('rec_tail', 1); var x = c.createBufferSource(); x.buffer = r; x.connect(gn); x.start(at); src.t = x; tail = r.duration - .3; }).catch(function () {}); }
    var seen = 0;
    stopRaf = sc.raf(function (t) {
      if (my !== tok) return false; var p = c.currentTime - t0; if (!drag) pos = p; if (t - seen > 40) { seen = t; draw(); if (pos < dur + .2) sub(); bars(1); if (ducked && A.mus.gain.value > .3) A.ramp(A.mus.gain, .06, .2); }
      if (p >= dur + Math.max(0, tail)) { halt(true); return false; }
    });
  }
  function play() {
    if (!A.unlock()) { say(T('No sound card?', 'Нет звуковой карты?')); return; }
    if (now && now !== me) now.pause(); now = me; el.classList.add('open'); var my = ++tok; if (pos === 0 && box) { sp.forEach(function (s) { s.v = null; }); sub(); box.scrollTop = 0; }
    if (buf) { run(); return; }
    rest('play'); say(T('Connecting...', 'Соединение...')); var pc = 0, ok = null, bad = false;
    load(name).then(function (b) { ok = b; }).catch(function () { bad = true; });
    (function step() { if (my !== tok) return; if (bad) { rest('stop'); say(T('File not found', 'Файл не найден')); now = null; return; } pc = Math.min(ok ? 100 : 91, pc + PS.ri(9, 24)); say(T('Buffering ', 'Буфер ') + pc + '%'); if (ok && pc >= 100) { buf = ok; dur = ok.duration; sc.to(function () { if (my === tok) run(); }, 90); } else sc.to(step, PS.ri(60, 130)); })();
  }
  sc.on(b1, 'click', function () { if (st === 'play') { if (src) pause(); else { kill(); rest('stop'); say(T('Stopped', 'Остановлено')); now = null; } } else play(); });
  sc.on(b2, 'click', function () { halt(false); });
  function at(e) { var r = rk.getBoundingClientRect(), k = (e.clientX - r.left) / r.width * 195; return Math.max(0, Math.min(1, (k - 6) / wk)); }
  sc.on(rk, 'pointerdown', function (e) { if (!dur) return; drag = true; try { rk.setPointerCapture(e.pointerId); } catch (x) {} mv(e); });
  function mv(e) { if (!drag) return; var k = at(e); pos = k * dur; th.style.left = Math.round(k * wk) + 'px'; tim.textContent = mmss(pos) + '/' + mmss(dur); }
  sc.on(rk, 'pointermove', mv);
  function up() { if (!drag) return; drag = false; if (st === 'play' && src) { var p = pos; kill(); pos = Math.min(p, dur - .1); tail = -1; run(); } sub(); draw(); }
  sc.on(rk, 'pointerup', up); sc.on(rk, 'pointercancel', up);
  sc.add(function () { kill(); if (ducked && A.ctx) A.ramp(A.mus.gain, 1, .5); if (now === me) now = null; });
  fill(); draw(); say(T('Ready', 'Готов')); bars();
}
PS.init.rec = function (sc) { css(); $$('.rec[data-rec]').forEach(function (e) { build(e, sc); }); };
})();
