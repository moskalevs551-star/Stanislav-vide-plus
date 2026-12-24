/* base.js -- static86, 2003
   ОБЩАЯ ПАМЯТЬ САЙТА: гостевая, форум, чат, счётчик, кто сейчас тут.
   база записывает всех, кто пишет. дэнни, твоих сообщений в ней почему-то нет. разберусь */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, FX = PS.fx, $ = PS.$, $$ = PS.$$, pick = PS.pick, rand = PS.rand, I = FX.img;

/* адрес общей базы. пусто: всё живёт только у гостя в браузере */
var U = 'https://roshtapes-default-rtdb.europe-west1.firebasedatabase.app/';

var home = /^(localhost|127\.|\[::1\])/.test(location.hostname) || location.protocol === 'file:', on = !!U;
try { var dbg = home && localStorage.getItem('roshdb'); if (home) { if (/^http/.test(dbg || '')) U = dbg; on = !!U && !!dbg; } } catch (e) { on = false; }
if (!S.sid) { S.sid = Math.random().toString(36).slice(2, 10); PS.save(); }
var X = PS.db = { on: on, people: [] }, me = Math.random().toString(36).slice(2, 10), beatAt = 0;
function nop() {}
function req(p, m, b) {
  if (!on) return Promise.reject('нет базы');
  var c = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, 8000);
  return fetch(U + p, { method: m || 'GET', body: b === undefined ? undefined : JSON.stringify(b), signal: c ? c.signal : undefined, cache: 'no-store' }).then(function (r) { clearTimeout(t); if (!r.ok) throw r.status; return r.json(); });
}
function rows(o) { return Object.keys(o || {}).sort().map(function (k) { var v = o[k] || {}; v.k = k; return v; }).filter(function (v) { return v.t; }); }
X.get = function (p) { return req(p + '.json'); };
X.list = function (p, n) { return req(p + '.json?orderBy=%22$key%22&limitToLast=' + n).then(rows); };
X.push = function (p, o) { o.s = S.sid; o.d = { '.sv': 'timestamp' }; return req(p + '.json', 'POST', o).then(function (r) { return r && r.name; }); };
X.inc = function (p) { return req(p + '.json', 'PUT', { '.sv': { increment: 1 } }).then(function (v) { return typeof v === 'number' ? v : X.get(p); }); };
/* живой поток: первая порция это прошлое, дальше по одному */
X.live = function (p, n, sc, cb) {
  if (!on || !window.EventSource) return false;
  var e = new EventSource(U + p + '.json?orderBy=%22$key%22&limitToLast=' + n), seen = {}, first = true;
  function h(ev) {
    var m; try { m = JSON.parse(ev.data); } catch (x) { return; } if (!m) return;
    var o = {}; if (m.path === '/') o = m.data || {}; else { var k = m.path.slice(1); if (k.indexOf('/') < 0 && m.data) o[k] = m.data; }
    var L = rows(o).filter(function (v) { return !seen[v.k]; }); L.forEach(function (v) { seen[v.k] = 1; }); if (L.length || first) cb(L, first); first = false;
  }
  e.addEventListener('put', h); e.addEventListener('patch', h); sc.add(function () { e.close(); }); return true;
};

/* ---------- мама читает ---------- */
var BAD = ['(?:на|по|о|ни|до|а|от|за|при|не)?ху[йеёяюи][а-яё]*', '[а-яё]*пизд[а-яё]*', '(?:на|за|вы|у|про|до|подъ|разъ|съ|въ|отъ|объ|пере|по|не|ни|при|о|долбо|долба)?[её]б(?:[аеиоуыёюялнт][а-яё]*)?(?![а-яё])', 'бля(?:[тд][а-яё]*)?(?![а-яё])', 'сук(?:а|и|у|е|ой|ам|ами|ах)(?![а-яё])', 'муд(?:ак|ач|оз|ил)[а-яё]*', 'п[ие]д[оа]р[а-яё]*', 'пидр[а-яё]*', 'г[ао]ндон[а-яё]*', 'залуп[а-яё]*', 'шлюх[а-яё]*', 'дроч[а-яё]*', 'ниг(?:ер|г)[а-яё]*', 'жид(?:ы|а|у|ов|ам|ами)?(?![а-яё])', 'чурк[а-яё]*', '(?:mother)?fuck[a-z]*', 'shit[a-z]*', 'bitch[a-z]*', 'cunt[a-z]*', 'nigg[a-z]*', 'fag(?:got)?s?(?![a-z])', 'bl[iy]a[td][a-z]*', 'suka(?![a-z])'].map(function (s) { return new RegExp('(^|[^а-яёa-z])(' + s + ')', 'gi'); });
function ink(n) { return new Array(Math.min(12, n) + 1).join('█'); }
X.clean = function (t) {
  t = String(t == null ? '' : t).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(/([\u0300-\u036f]{2})[\u0300-\u036f]+/g, '$1');
  t = t.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, PS.t('[email removed. Ryan]', '[почту закрасил. Рай]')).replace(/(?:https?:\/\/|www\.)\S+|(?:^|[^\S])[\w-]+\.(?:com|ru|net|org|gg|me|io|xyz|kz|tk|cc|info|site|online|top|shop|club|link)(?![a-zа-яё])\S*/gi, PS.t(' [link removed. Ryan]', ' [ссылку убрал. Рай]')).replace(/(?:\+?\d[\s()\-]{0,2}){9,}/g, function (m) { return ink(m.length); }).replace(/(^|\s)@[a-z0-9_.]{4,}/gi, function (m, a) { return a + ink(6); });
  BAD.forEach(function (r) { t = t.replace(r, function (m, a, b) { return a + ink(b.length); }); });
  return t.trim();
};
/* под именами хозяев гости не ходят */
X.who = function (n) { n = X.clean(n).slice(0, 24) || PS.t('Anonymous', 'Аноним'); return /^(r[o0]sh\s*tapes|static\s*86|д[эе]нни|danny|р[аэ]й(ан)?|ryan|bear\s*(5|five)|медведь|админ|admin|webmaster|moderator|модератор)$/i.test(n.trim()) ? n + PS.t(' (guest)', ' (гость)') : n; };
PS.no = function () { return S.no || 1568; };

/* ---------- гостевая ---------- */
var sentAt = 0;
function fast(ms) { if (Date.now() - sentAt < ms) { PS.win({ title: PS.t('Tyler Protection', 'Защита от Тайлера'), icon: 'err', body: PS.t('Slow down. Wait a few seconds and try again.', 'Не так быстро. Подождите немного и отправьте ещё раз.') }); return true; } sentAt = Date.now(); return false; }
/* то, что прошло через базу, берём из базы; остальное помнит только этот компьютер */
function merge(G, L) { return G.concat(L.filter(function (e) { return !(G.ok && e.k); })).sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); }); }
PS.init.guestbook = function (sc) {
  var g = $('#gb'), wait = on && g.insertBefore(PS.el('div', 'text-align:center;padding:4px', '<span class="xs gr">' + PS.t('please wait, loading new entries...', 'подождите, загружаются новые записи...') + '</span>'), g.firstChild);
  function add(e) { var d = PS.el('div', '', '<div class="b" style="word-break:break-word"><b class="y">' + PS.esc(e.n) + '</b> <span class="xs gr">' + (e.c ? '(' + PS.esc(e.c) + ') ' : '') + PS.esc(e.d) + '</span><br>' + PS.esc(e.t) + '</div>'); d.className = 'box gbe'; g.insertBefore(d, g.firstChild); }
  function draw(G) { if (sc.dead) return; if (wait) wait.remove(); merge(G, S.gb || []).forEach(add); var x = $('#gbx'); if (x) x.textContent = 47 + G.length; }
  X.list('gb', 150).then(function (L) { L = L.map(function (e) { return { n: X.who(e.n), c: X.clean(e.c), t: X.clean(e.t), d: PS.today(new Date(e.d)), ts: e.d, k: e.k }; }); L.ok = 1; draw(L); }).catch(function () { draw([]); });
  $('#gbf').onsubmit = function (e) {
    e.preventDefault(); var n = $('#gbn').value.trim() || PS.t('Anonymous', 'Аноним'), c = $('#gbc').value.trim(), t = $('#gbt').value.trim(); if (!t || fast(6000)) return false; if (n !== PS.t('Anonymous', 'Аноним')) S.nick = n.slice(0, 20); S.said.push(t.slice(0, 90)); S.said = S.said.slice(-30);
    var o = { n: n, c: c, t: t, d: PS.today(), ts: Date.now() }; (S.gb = S.gb || []).push(o); S.gb = S.gb.slice(-30); PS.save(); add(o); $('#gbt').value = ''; A.sfx('click', { vol: .4 }); X.push('gb', { n: n, c: c, t: t }).then(function (k) { o.k = k; PS.save(); }).catch(nop);
    if (!S.flags.calm) sc.to(function () { var r = { n: PS.depth() >= 2 && Math.random() < .5 ? n : 'RoshTapes', c: '', d: PS.today(), t: '', ts: Date.now() }; r.t = r.n === n ? PS.t('this is me too. ', 'это тоже я. ') + t.split(' ').slice(0, 4).join(' ') : pick(PS.t(['THANKS FOR SIGNING!!! nobody signed in a while', 'whoa a real person. where are you from? were kinda closed but you can stay', 'i read it. ryan would of read it too'], ['СПАСИБО ЧТО ЗАШЁЛ!!! давно никто не писал', 'ого, живой. ты откуда? тут вообще-то закрыто, но ты сиди', 'прочитал. рай тоже прочитал бы'])); A.sfx('key', { vol: .25 }); S.gb.push(r); PS.save(); add(r); }, rand(5000, 9000)); return false;
  };
};

/* ---------- форум ---------- */
function fpost(n, t, d) { var L = $$('.fp'), l = L[L.length - 1], r = l.cloneNode(true); r.style.opacity = ''; $('b', r).textContent = n; var im = $('img', r); if (im) im.src = I('d/av_' + (n === 'RoshTapes' ? 'roshta' : 'x') + '.gif'); $('.xs', r.cells[0]).innerHTML = n === 'RoshTapes' ? PS.t('Head Honcho', 'Самый главный') : PS.t('Guest', 'Гость'); $('.gr', r.cells[1]).textContent = d; var f = $('.ft', r); f.textContent = t; f.style.wordBreak = 'break-word'; l.after(r); return r; }
PS.act.freply = function (b) {
  if ($('#frt')) return; var d = PS.el('div', 'text-align:left;padding:6px;border:2px ridge #46c;background:#003', PS.t('Name', 'Имя') + ': <input id="frn" size="18" maxlength="20" value="' + PS.esc(S.nick || '') + '"><br><textarea id="frt" cols="58" rows="3" maxlength="300" style="margin:4px 0"></textarea><br><button type="button" id="frs">' + PS.t('Post Reply', 'Отправить') + '</button>'); b.parentNode.appendChild(d); $('#frt').focus();
  $('#frs').onclick = function () {
    var n = $('#frn').value.trim() || PS.t('Guest', 'Гость'), t = $('#frt').value.trim(), k = document.body.dataset.t, o; if (!t || fast(6000)) return; if (n !== PS.t('Guest', 'Гость')) S.nick = n; S.said.push(t.slice(0, 90)); S.said = S.said.slice(-30); S.fr = S.fr || {}; o = [n, t, PS.today(), Date.now(), '']; (S.fr[k] = S.fr[k] || []).push(o); S.fr[k] = S.fr[k].slice(-14); PS.save(); d.remove(); fpost(n, t, o[2]); A.sfx('click', { vol: .4 }); X.push('f/' + k, { n: n, t: t }).then(function (x) { o[4] = x; PS.save(); }).catch(nop);
    if (S.flags.calm) return; PS.sc.to(function () { var r = pick(k === 't1' ? PS.t(['how many do YOU remember?', 'thats what i said. five!!'], ['а ты сколько помнишь?', 'вот и я говорю, пять!!']) : k === 't5' ? PS.t(['thanks. ur the first one who ever answered me here', 'im looking too'], ['спасибо. ты первый, кто мне тут ответил', 'я тоже ищу']) : PS.t(['whoa this thread is alive', 'nobody posted here in forever', 'ryan would lock this but hes not here'], ['ого, тема живая', 'давно тут никто не писал', 'рай бы закрыл тему, но рая нет'])); S.fr[k].push(['RoshTapes', r, PS.today(), Date.now(), '']); PS.save(); A.sfx('key', { vol: .25 }); fpost('RoshTapes', r, PS.today()); }, rand(6000, 11000));
  };
};
PS.init.thread = function (sc) {
  var k = document.body.dataset.t, M = ((S.fr || {})[k] || []).map(function (p) { return { n: p[0], t: p[1], d: p[2], ts: p[3] || 0, k: p[4] }; });
  function draw(G) { if (!sc.dead) merge(G, M).forEach(function (e) { fpost(e.n, e.t, e.d); }); }
  X.list('f/' + k, 60).then(function (L) { L = L.map(function (e) { return { n: X.who(e.n), t: X.clean(e.t), d: PS.today(new Date(e.d)), ts: e.d, k: e.k }; }); L.ok = 1; draw(L); }).catch(function () { draw([]); });
  if (k === 't5' && !S.flags.calm) sc.to(function () { var r = fpost('RoshTapes', '', PS.today()); A.sfx('key', { vol: .3 }); FX.type(sc, $('.ft', r), PS.t('is somebody reading this right now?', 'кто-то читает это сейчас?'), 8); }, 16000);
};

/* ---------- опрос: голоса настоящие ---------- */
var poll0 = PS.init.poll;
PS.init.poll = function (sc) {
  if (poll0) poll0(sc); var v = S.flags.poll, p = v && !S.flags.pollk && on ? X.inc('poll/' + (v === '4' ? 4 : 5)).then(function () { PS.flag('pollk', 1); }).catch(nop) : Promise.resolve();
  p.then(function () { return X.get('poll'); }).then(function (o) { if (sc.dead || !o) return; var a = 31 + (o[4] || 0), b = 416 + (o[5] || 0); $('#p4t').textContent = a; $('#p5t').textContent = b; $('#pt').textContent = a + b; }).catch(nop);
};

/* ---------- кто сейчас тут ---------- */
function onl() { var e = $('#onl'); if (e) e.textContent = PS.t('on the site now: ', 'сейчас на сайте: ') + (X.people.length + 1); }
function beat() {
  if (!on || document.hidden) return; beatAt = Date.now(); var w = ((PS.page && PS.page.name) || '').slice(0, 24);
  req('on/' + me + '.json', 'PUT', { n: (S.nick || PS.t('Guest', 'Гость') + PS.no()).slice(0, 24), w: w, d: { '.sv': 'timestamp' } }).then(function (r) { return req('on.json?orderBy=%22d%22&startAt=' + (r.d - 95000) + '&limitToLast=60'); }).then(function (o) {
    var was = X.people.length; X.people = Object.keys(o || {}).filter(function (k) { return k !== me; }).map(function (k) { return { n: X.who(o[k].n), w: o[k].w || '' }; }); onl(); if (X.onpeople) X.onpeople(X.people);
    var same = X.people.filter(function (p) { return p.w === w; }).length; if (X.people.length > was) { A.sfx('msg', { vol: .14 }); PS.status(same ? PS.t('On this page right now: ', 'На этой странице сейчас: ') + (same + 1) : PS.t('Somebody just came in', 'Кто-то зашёл на сайт')); }
  }).catch(nop);
}
X.beat = beat;
var enter = PS.enter; PS.enter = function () { enter(); onl(); if (PS.fresh !== undefined || beatAt) { if (Date.now() - beatAt > 12000) beat(); } };
if (on) addEventListener('pagehide', function () { try { navigator.sendBeacon(U + 'on/' + me + '.json?x-http-method-override=DELETE'); } catch (e) {} });
document.addEventListener('DOMContentLoaded', function () {
  onl(); if (!on) return; if (Date.now() - beatAt > 5000) beat(); setInterval(beat, 40000);
  (PS.fresh ? X.inc('hits') : X.get('hits')).then(function (v) { if (typeof v !== 'number') return; S.cnt = 1567 + v; if (!S.no) S.no = S.cnt; PS.save(); if (!document.body.dataset.year) PS.digits(S.cnt, $('#counter')); }).catch(nop);
});
})();
