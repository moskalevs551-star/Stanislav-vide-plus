/* p_1d.js -- half-life console, the mp3 page, the downloads. static86 */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, $$ = PS.$$;

/* ---------- half-life: the console kevin keeps asking about ---------- */
PS.init.d1_hl = function (sc) {
  var i = $('#con'), o = $('#conout'), L = [], n = 0;
  var R = {
    god: 'godmode ON', noclip: 'noclip ON', notarget: 'notarget ON', 'sv_cheats 1': 'ok', 'sv_cheats 0': T('coward', 'слабак'),
    'impulse 101': T('all weapons. shame: also all weapons', 'всё оружие. и весь стыд'), kill: T('static86 died.<br>that solved nothing', 'static86 погиб.<br>и ничего не решил'),
    quit: T('no', 'нет'), exit: T('also no', 'тоже нет'), status: 'hostname: maple_st<br>map: ohio_house<br>players: 1 active (5 max)', version: 'protocol 46, build 1600', 'sv_gravity 100': T('ok. mind the ceiling', 'ок. осторожно, потолок'),
    'give item_suit': T('you already have a jacket', 'куртка у тебя уже есть'), help: T('kevin. read the page', 'кевин. прочитай страницу'), please: T('that is not a command', 'это не команда'), 'map ohio_house': T('loading. get off the phone', 'загружаю. положите трубку')
  };
  function put(h) { L.push(h); L = L.slice(-9); o.innerHTML = L.join('<br>'); }
  function go() {
    var v = i.value.trim().toLowerCase().replace(/\s+/g, ' '); i.value = ''; if (!v) return;
    put('] ' + PS.esc(v)); put(R[v] || T('Unknown command: ', 'Неизвестная команда: ') + PS.esc(v)); A.sfx('key', { vol: .2 });
    if (v === 'noclip' && !n) { n = 1; sc.to(function () { put('<span style="color:#fd8">RoshTapes: ' + T('what wall lol', 'какая стена лол') + '</span>'); }, 5200); }
    if (v === 'map ohio_house') sc.to(function () { PS.go(PS.lr + 'house.html'); }, 1100);
  }
  $('#cong').onclick = go; sc.on(i, 'keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
};

/* ---------- music ---------- */
PS.init.d1_music = function (sc) {
  var hs = [], tm = [], n = 0, bt = null;
  function quiet() { hs.forEach(function (h) { h.stop(); }); hs = []; tm.forEach(clearTimeout); tm = []; if (bt) { bt.innerHTML = '&#9658;'; bt = null; } }
  $$('.pl').forEach(function (b) {
    b.onclick = function () {
      var t = b.dataset.t, same = bt === b; quiet(); if (same) { A.music(null, { fade: .4 }); return; }
      PS.tracks[t] = 'static86 - ' + b.closest('tr').cells[1].textContent; S.stop = 0; bt = b; b.innerHTML = '&#9632;'; A.music(t, { force: 1, vol: b.dataset.b ? .3 : .5 });
      if (b.dataset.b) { hs.push(A.sfx('static', { vol: .11, loop: true, low: 2600 })); (function round() { tm.push(sc.to(function () { [0, .62, 1.24].forEach(function (d) { hs.push(A.sfx('knockw', { vol: .13, low: 620, pan: -.35, dur: .2, delay: d })); }); round(); }, 31000)); })(); }
    };
  });
  /* grandma's record. it is eighty five years old, be nice */
  $('#ohio78').onclick = function () {
    quiet(); S.ohio = (S.ohio || 0) + 1; PS.save(); var k = Math.min(9, S.ohio - 1); A.music(null, { fade: .3 });
    hs.push(A.sfx(['c_ohio_a', 'c_ohio_b', 'c_ohio_c', 'c_ohio_d'][k % 4], { vol: .5, rate: 1 - k * .045, low: 6500 - k * 620 })); $('#ohn').textContent = T('times played: ', 'проиграно раз: ') + S.ohio;
    if (S.ohio === 9) sc.to(function () { PS.go(PS.lr + 'blog/2004.html'); }, 26000);
  };
  sc.add(quiet);
};

/* ---------- downloads: everything in here is a real file and it is really ours ---------- */
var SM = 'smile happy grin lol rofl headbang banghead sleep eek cool mad rage sick puke wave crazy vampire alien fire rootbeer wink tongue sad cry huh rolleyes blush sign yes no zip love nerd pirate robot pumpkin ghost zombie spin typing party shifty look hi hello'.split(' ').map(function (n) { return 's/smile/sm_' + n + '.gif'; });
var PT = 'p01_cereal p02_skate p03_snow p04_sleep p05_remote p06_pc p07_candle p08_space p09_bus p10_hi p11_bagel p12_bone p13_sockdog p14_aroo p15_lambda p16_helmet p17_pizza p18_toaster p19_coaster p20_snowman p21_pumpkin p22_chair p23_cake p24_fridge p25_door p26_tv p27_vhs p28_track p29_modem p30_soda p31_dino p32_ufo p33_sock p34_bunk p35_bulb p36_pad'.split(' ').map(function (n) { return 's/paint/' + n + '.gif'; });
var BT = '486 56k 800x600 antiaol any bear5 cable5 cheats club5 construction cs ctrld dreamcast email guestbook halflife halo hamsters html im midi monitor noframes nospam notepad sk8 svp top50 winamp y2k'.split(' ').map(function (n) { return 's/blink/bt_' + n + '.gif'; });
function day() { var d = new Date(); return PS.ru ? PS.pad(d.getDate()) + '.' + PS.pad(d.getMonth() + 1) + '.' + d.getFullYear() : PS.pad(d.getMonth() + 1) + '/' + PS.pad(d.getDate()) + '/' + d.getFullYear(); }
var TXT = {
  readme: function () { return T([
    'ROSHTAPES FILE PAGE', '===================', 'last changed: ' + day(), '',
    'README FIRST (nobody ever does)', '',
    '1. Everything here is free. If you paid for it, someone owes you money.',
    '2. The zips are pictures. Unzip them, right click, wallpaper. That\'s it.',
    '3. No viruses. I check. Danny also checks, by opening things.',
    '4. The smileys are for your page, not for your homework.',
    '5. Put our button up and we put yours up. That is the whole economy.',
    '6. If something is broken tell us in the guestbook. Say WHAT is broken.',
    '   "it dont work" is not a bug report, Tyler.', '',
    'Q: Why is it so slow?', 'A: Somebody at your house is on the phone.', '',
    'Q: Can I have the map of your house?', 'A: No. You can walk around in it on the web version.', '',
    'Q: Is there more?', 'A: There is always more, it is just not finished.', '', '-- static86', ''
  ], [
    'ФАЙЛЫ С ROSHTAPES', '=================', 'последнее изменение: ' + day(), '',
    'ПРОЧТИ МЕНЯ (никто никогда не читает)', '',
    '1. Всё бесплатно. Если вы заплатили, вам кто-то должен денег.',
    '2. В архивах картинки. Распаковать, правая кнопка, обои. Всё.',
    '3. Вирусов нет. Я проверяю. Дэнни тоже проверяет: он всё открывает.',
    '4. Смайлики для вашей страницы, а не для сочинения.',
    '5. Вы ставите нашу кнопку, мы вашу. Это вся экономика.',
    '6. Если что-то сломалось, пишите в гостевую. Пишите, ЧТО сломалось.',
    '   "не пашет" это не описание ошибки, Тайлер.', '',
    'В: Почему так медленно?', 'О: Кто-то у вас дома говорит по телефону.', '',
    'В: А можно карту вашего дома?', 'О: Нет. Походить можно на странице.', '',
    'В: А ещё есть?', 'О: Ещё есть всегда, просто не доделано.', '', '-- static86', '']); },
  timer: function () { return T(['HALF-LIFE 2 COUNTDOWN, by static86. paste it before </body>', 'it goes below zero on purpose now. do not mail me about it', ''], ['ОТСЧЁТ ДО HALF-LIFE 2, static86. вставить перед </body>', 'он теперь идёт ниже нуля специально. не надо мне об этом писать', '']).concat([
    '<b id="hl2"></b>', '<script language="JavaScript"><!--', 'var d = new Date("September 30, 2003 00:00:00");', 'function hl2() {', '  var s = Math.floor((d - new Date()) / 1000), m = "";', '  if (s < 0) { s = -s; m = "-"; }',
    '  document.getElementById("hl2").innerHTML = m + Math.floor(s / 86400) + " days " +', '    Math.floor(s / 3600) % 24 + ":" + Math.floor(s / 60) % 60 + ":" + s % 60;', '  setTimeout("hl2()", 1000);', '}', 'hl2();', '//--></' + 'script>', '']); },
  excuse: function () { return T([
    'EXCUSE NOTE GENERATOR (print it, circle one from each line)', '', 'Dear Mrs. / Mr. / Coach ______________,', '', 'Please excuse my son / daughter / Tyler', '',
    'from   [ ] gym   [ ] the mile   [ ] square dancing   [ ] all of it', '', 'because he/she',
    '  [ ] has a fever of ____ (do NOT write 107)', '  [ ] was up all night with a sick dog / modem', '  [ ] is allergic to the rope', '  [ ] rode the Magnum nine times and is still riding it', '',
    'Thank you for your understanding.', '', 'Sincerely,', 'My Mom', '', '(danny: dont sign it "my mom" that is how they got kevin)', ''
  ], [
    'ЗАПИСКА ДЛЯ УЧИТЕЛЯ (распечатать, в каждой строке обвести одно)', '', 'Уважаемый(ая) ______________,', '', 'прошу освободить моего сына / дочь / Тайлера', '',
    'от   [ ] физры   [ ] кросса   [ ] народных танцев   [ ] всего', '', 'потому что он(а)',
    '  [ ] болеет, температура ____ (НЕ писать 42)', '  [ ] всю ночь сидел(а) с больной собакой / модемом', '  [ ] имеет аллергию на канат', '  [ ] девять раз прокатился(ась) на "Магнуме" и до сих пор едет', '',
    'Спасибо за понимание.', '', 'С уважением,', 'Моя Мама', '', '(дэнни: не подписывайте "моя мама" кевина так и поймали)', '']); },
  away: function () { return T([
    'AWAY MESSAGES. take one leave one', '', 'gone to eat. its meatloaf. if im not back by 7 it won', 'i am not here. this is a machine. beep', 'mom is on the phone so technically neither of us is here', 'walking the dog. correction. the dog is walking me',
    'BRB, or, if the show is good, not BRB', 'homework (lol)', 'shower. yes i take those', 'if this is tyler you still owe my brother 11 dollars', 'sleeping. do not type loud', 'im here i just dont feel like it', 'away. leave a message after the picture of the guy',
    'cutting the grass. all of it. pray for me', 'at the lake. it is still there', 'phone line is wet. if it rains im not ignoring u', 'be right back after these messages', ''
  ], [
    'СТАТУСЫ "МЕНЯ НЕТ". возьми один, оставь один', '', 'ушёл есть. там рулет. если до 7 не вернусь, он победил', 'меня нет. это автомат. пии', 'мама на телефоне, так что технически нас обоих нет', 'гуляю с собакой. поправка. собака гуляет со мной',
    'скоро вернусь, а если передача хорошая, то нескоро', 'уроки (лол)', 'моюсь. да, я это делаю', 'если это тайлер, ты до сих пор должен моему брату 11 долларов', 'сплю. не печатайте громко', 'я тут, просто неохота', 'нет на месте. оставьте сообщение после картинки с дядькой',
    'стригу траву. всю. молитесь за меня', 'на озере. оно на месте', 'линия намокла. если дождь, я вас не игнорю', 'вернёмся после рекламы', '']); },
  cheats: function () { return T(['CHEATS, the whole page as a text so you can print it', 'and hide it in your math book'], ['ЧИТЫ, вся страница текстом, чтобы распечатать', 'и спрятать в учебник']).concat(['', 'HALF-LIFE   -console, sv_cheats 1, god, noclip, notarget, impulse 101', 'DOOM        IDDQD  IDKFA  IDCLIP', 'QUAKE III   \\devmap, \\god, \\give all', 'THPS 3      YOHOMIES', T('RE 2        controls screen, on AUTO, hold R1, square x10', 'RE 2        экран управления, на AUTO держать R1, квадрат x10'), T('RCT         rename a guest MELANIE WARN', 'RCT         переименовать гостя в MELANIE WARN'), '']); }
};
var F = {
  readme: ['readme.txt', TXT.readme], bagel: ['bagel_wallpaper.jpg', 'p/1d_bagel800.jpg'], lake: ['lake_wallpaper.jpg', 'p/1d_lake800.jpg'], stick: ['danny_stickers.zip', PT], smile: ['smileys.zip', SM], butt: ['buttons.zip', BT],
  bark: ['bagel.mp3', '../a/s/dogfar.mp3'], timer: ['hl2_timer.txt', TXT.timer], cheats: ['cheats.txt', TXT.cheats], away: ['away_messages.txt', TXT.away], excuse: ['excuse_note.txt', TXT.excuse], kevin: ['New_Folder.zip', []]
};
function get(p) { return fetch(new URL(PS.root + 'img/' + p, location.href).href).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Uint8Array(b); }); }
function bytes(k) { var s = F[k][1]; if (s === null) return Promise.resolve(new Uint8Array(0)); if (typeof s === 'function') return Promise.resolve(new TextEncoder().encode((PS.ru ? '\ufeff' : '') + s().join('\r\n'))); if (Array.isArray(s)) return Promise.all(s.map(get)).then(function (L) { return zip(L.map(function (b, i) { return [s[i].split('/').pop(), b]; })); }); return get(s); }
var CT = null; function crc(b) { var c, i, k; if (!CT) { CT = []; for (i = 0; i < 256; i++) { c = i; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CT[i] = c >>> 0; } } c = -1; for (i = 0; i < b.length; i++) c = CT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function zip(L) {
  var d = new Date(), tm = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, dt = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate(), out = [], dir = [], at = 0, ds = 0;
  function rec(sig, f) { var a = [], i; sig.concat(f).forEach(function (x) { for (i = 0; i < x[1]; i++) a.push((x[0] / Math.pow(256, i)) & 255); }); return new Uint8Array(a); }
  L.forEach(function (e) { var nm = new TextEncoder().encode(e[0]), b = e[1], c = crc(b), com = [[20, 2], [0, 2], [0, 2], [tm, 2], [dt, 2], [c, 4], [b.length, 4], [b.length, 4], [nm.length, 2], [0, 2]], h = rec([[0x04034b50, 4]], com), q = rec([[0x02014b50, 4], [20, 2]], com.concat([[0, 2], [0, 2], [0, 2], [0, 4], [at, 4]])); out.push(h, nm, b); dir.push(q, nm); at += h.length + nm.length + b.length; ds += q.length + nm.length; });
  var end = rec([[0x06054b50, 4]], [[0, 2], [0, 2], [L.length, 2], [L.length, 2], [ds, 4], [at, 4], [0, 2]]), all = out.concat(dir, [end]), n = all.reduce(function (s, x) { return s + x.length; }, 0), r = new Uint8Array(n), p = 0; all.forEach(function (x) { r.set(x, p); p += x.length; }); return r;
}
PS.d1zip = zip; PS.d1bytes = bytes;
function save(name, b) { var ty = /\.txt$/.test(name) ? 'text/plain' : /\.zip$/.test(name) ? 'application/zip' : /\.gif$/.test(name) ? 'image/gif' : /\.mp3$/.test(name) ? 'audio/mpeg' : 'image/jpeg', u = URL.createObjectURL(new Blob([b], { type: ty })), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 20000); }
PS.act.d1dl = function (a) {
  var k = a.dataset.f, sc = PS.sc, nm = k === 'all' ? 'roshtapes_all.zip' : F[k][0], w = PS.win({ sc: sc, title: T('File Download', 'Загрузка файла'), w: 310, snd: 0, btn: [T('Cancel', 'Отмена')], on: function () { off = 1; }, body: '<div class="nx"><b>' + nm + '</b></div>' + T('from roshtapes', 'с roshtapes') + '<div style="border:2px inset #fff;background:#fff;height:14px;margin:8px 0"><div id="d1pb" style="background:#000080;height:14px;width:0"></div></div><span id="d1pt">0%</span>' }), p = 0, off = 0, bar = $('#d1pb', w), tx = $('#d1pt', w), got = null;
  A.sfx('hdd', { vol: .2, dur: 1.4 });
  (k === 'all' ? Promise.all(Object.keys(F).map(function (q) { return bytes(q).then(function (b) { return [F[q][0], b]; }); })).then(zip) : bytes(k)).then(function (b) { got = b; }).catch(function () { tx.textContent = T('Transfer interrupted. somebody picked up the phone', 'Обрыв. кто-то снял трубку'); off = 1; });
  (function step() { if (off) return; p = Math.min(p + PS.ri(5, 17), got ? 100 : 97); bar.style.width = p + '%'; tx.textContent = p + '%'; if (p >= 100) { off = 1; save(nm, got); tx.textContent = T('Done. ', 'Готово. ') + (got.length < 1024 ? got.length + T(' bytes', ' байт') : Math.round(got.length / 1024) + T(' KB', ' КБ')); $('.bt button', w).textContent = 'OK'; return; } sc.to(step, 170); })();
};
})();
