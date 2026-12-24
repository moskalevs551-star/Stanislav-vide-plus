/* p_2v.js -- kevins page. the keygen, the server console, the poll. ryan fixed the semicolons */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$;
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

/* ---------- keygen ---------- */
PS.init.v2_key = function (sc) {
  var o = $('#v2o'), g = $('#v2g'), r = $('#v2r'), n = 0, busy = 0;
  var W = ['N00B', 'KEV1', 'PL5Z', 'W0RK', 'ASDF', 'QWER', 'MOM5', 'V4N5', 'GGGG', '1111', 'H3LP', 'C0M3', 'D00R', 'Y3T1'];
  var V = [T('invalid', 'не подошёл'), T('invalid', 'не подошёл'), T('invalid but close', 'не подошёл но почти'), T('worked for my cous', 'у двоюродного подош'), T('already used (tyler)', 'занят (тайлер)'), T('thats 5 letters. how', 'тут 5 букв. как'), T('invalid', 'не подошёл')];
  g.onclick = function () {
    if (busy) return; busy = 1; n++; A.sfx('hdd', { vol: .12, dur: 1.2 });
    var k = [pick(W), pick(W), pick(W), pick(W)].join('-'), i = 0, t = T('N00B KEYGEN v0.9b\nkey #', 'N00B KEYGEN v0.9b\nключ №') + n + '\n';
    var h = sc.iv(function () {
      i++; o.textContent = t + k.slice(0, i).replace(/[^-]$/, pick(['#', '%', '&', '?']));
      if (i < k.length) return; clearInterval(h); o.textContent = t + k + T('\nchecking...', '\nпроверяю...');
      sc.to(function () { o.textContent = t + k + '\n' + (n === 12 ? T('ok u can stop. its the same 14 words', 'всё хватит. там одни и те же 14 слов') : pick(V)); busy = 0; A.sfx('err', { vol: .1 }); }, 900);
    }, 55);
  };
  r.onclick = function () {
    PS.win({ sc: sc, title: 'ram.exe', icon: 'info', body: T('128 MB of RAM has been downloaded.<br>Please go to the store and pick it up.', '128 МБ памяти скачано.<br>Забрать можно в магазине.'), btn: ['OK'] });
  };
};

/* ---------- server console ---------- */
PS.init.v2_srv = function (sc) {
  var i = $('#v2c'), o = $('#v2co'), L = [T('type help', 'напиши help')], k = 0;
  var R = {
    help: 'status, map, users, kick, ban, say, god, noclip, reload, quit',
    status: T('players: 1. its me', 'игроков: 1. это я'),
    users: T('1. N00bMaster   2. N00bMaster (my moms comp)', '1. N00bMaster   2. N00bMaster (с маминого)'),
    god: T('god mode ON. (for me)', 'бессмертие ВКЛ. (у меня)'), noclip: T('ryan said its gray back there', 'рай говорит там всё серое'),
    reload: T('*click* *click*', '*щёлк* *щёлк*'), quit: T('u are already kinda quit', 'да ты и так как бы вышел'), exit: 'quit',
    map: T('de_dust. the other maps are on my other comp. i dont have another comp', 'de_dust. остальные карты на втором компе. второго компа у меня нет'),
    'sv_cheats 1': T('NO. (ok. dont tell tyler)', 'НЕТ. (ладно. тайлеру не говори)'), rush: 'B', 'rush b': T('which one is b', 'а б это которая'),
    rcon: T('rcon password is on a sticky note on the monitor', 'пароль rcon на бумажке на мониторе'), please: T('that only works on doors', 'это только для дверей')
  };
  function put(t) { L.push(t); L = L.slice(-7); o.textContent = L.join('\n'); }
  function go() {
    var v = i.value.trim().toLowerCase().replace(/\s+/g, ' '), m; i.value = ''; if (!v) return; put('] ' + v); A.sfx('key', { vol: .2 });
    if ((m = v.match(/^(kick|ban) (.+)/))) { put(/kev|n00b|кев/.test(m[2]) ? (++k > 1 ? T('AGAIN??', 'ОПЯТЬ??') : T('N00bMaster was kicked by console. HEY', 'N00bMaster кикнут консолью. ЭЙ')) : /mom|мам/.test(m[2]) ? T('cant. shes the one w/ the phone', 'нельзя. у неё телефон') : /tyler|slayer|тайл/.test(m[2]) ? T('already is', 'он и так') : T('player not found. try kevin', 'нет такого. попробуй kevin')); return; }
    if (/^say /.test(v)) { put('N00bMaster: ' + v.slice(4)); return; }
    put((R.hasOwnProperty(v) && R[v]) || T('unknown command: ', 'неизвестная команда: ') + v);
  }
  o.textContent = L.join('\n'); $('#v2cb').onclick = go;
  sc.on(i, 'keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
};

/* ---------- the 2000 poll: everybody votes yes ---------- */
PS.init.v2_fan = function (sc) {
  var b = $('#v2v'), t = $('#v2t'); if (!b) return;
  b.onclick = function () { S.v2v = (S.v2v || 0) + 1; PS.save(); t.textContent = T('Thank you! Your vote for YES has been counted.', 'Спасибо! Ваш голос "ДА" учтён.') + (S.v2v > 1 ? ' (' + S.v2v + 'x)' : ''); };
};
})();
