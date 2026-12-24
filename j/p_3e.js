/* p_3e.js: access_log. the rest of these pages don't need a script. -- dave */
(function () {
'use strict';
var PS = window.PS, S = PS.S, $ = PS.$, pad = PS.pad;
/* время Огайо, как во всём журнале: -0500 зимой, -0400 летом */
function ohio(ms) {
  var o = {}; try {
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZoneName: 'short' }).formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
  } catch (e) { return new Date(ms).toUTCString(); }
  return o.day + '/' + o.month + '/' + o.year + ':' + pad(+o.hour % 24) + ':' + o.minute + ':' + o.second + ' ' + (/D/.test(o.timeZoneName) || /-4/.test(o.timeZoneName) ? '-0400' : '-0500');
}
function row(who, name, ms, req, n) { return PS.esc(who + ' ' + name + ' [' + ohio(ms) + '] "' + req + '" 200 ' + n); }
function len(p) { var h = 7, i; for (i = 0; i < p.length; i++) h = (h * 31 + p.charCodeAt(i)) % 48611; return 2048 + h; }
PS.init.e3_alog = function (sc) {
  var box = $('#e3now'), me = '/_logs/access.html'; if (!box) return;
  var P = Object.keys(S.pages || {}).filter(function (p) { return !/_logs/.test(p); }).slice(-9), now = Date.now(), t = now, L = [], who = (S.nick || '-').replace(/\s+/g, '_').slice(0, 16), H = 'guest-1568';
  P = P.map(function (p) { return '/' + p.replace(/\.html$/, '').replace(/^_?[^_]+(_.*)?$/, function (m) { return m.charAt(0) + m.slice(1).replace(/_/g, '/'); }) + '.html'; });
  for (var i = P.length - 1; i >= 0; i--) { var n = len(P[i]); t -= 41000 + n % 97000; L.unshift([t, H, who, P[i], n]); if (i % 3 === 1) L.splice(1, 0, [t + 3000 + n % 5000, '555-0105', 'roshtapes', P[i], n]); }
  L.push([now, H, who, me, 11842]);
  box.innerHTML = L.map(function (r) { return row(r[1], r[2], r[0], 'GET ' + r[3], r[4]); }).join('\n') + '\n';
  if (S.flags.calm) return;
  sc.to(function () { box.innerHTML += row('555-0105', 'roshtapes', Date.now(), 'GET ' + me, 11842) + '\n'; }, 21000);
};
})();
