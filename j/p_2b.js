/* p_2b.js -- the sparkles, the cat quiz and the kid in the bathroom. for ashley
   ryan made this. if it breaks tell him, not me!! */
(function () {
'use strict';
var PS = window.PS, S = PS.S, T = PS.t, $ = PS.$, $$ = PS.$$;

/* sparkles behind the mouse */
PS.init.b2b_sparkle = function (sc) {
  var t = 0, C = ['#f6c', '#fff', '#fc6', '#c6f'];
  sc.on(document, 'mousemove', function (e) {
    if (Date.now() - t < 70) return; t = Date.now();
    var s = PS.el('div', 'position:fixed;pointer-events:none;z-index:9300;left:' + (e.clientX - 6 + Math.random() * 16) + 'px;top:' + (e.clientY + 4 + Math.random() * 10) + 'px;color:' + C[Math.random() * 4 | 0] + ';font:16px Tms16', '*');
    document.body.appendChild(s);
    if (!s.animate) { sc.to(function () { s.remove(); }, 700); return; }
    s.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(46px)', opacity: 0 }], 900).onfinish = function () { s.remove(); };
  });
};

/* which of my cats r u */
var R = {
  w: ['YOU R MR WHISKERS!!', 'ТЫ МИСТЕР УС!!', 'u r big & u r important. ppl have said no 2 u ur whole life & u never noticed. u dont knock. ur best subject is breakfast. ur 2nd best subject is ur other breakfast', 'ты большой и важный. тебе всю жизнь говорят нельзя, а ты думаешь это тебя так зовут. ты не стучишься. твой любимый предмет завтрак. второй любимый предмет второй завтрак'],
  p: ['YOU R PRINCESS!!', 'ТЫ ПРИНЦЕССА!!', 'u r pretty & u know. u have lived here longer than the couch. ppl say u r mean but u r just busy. some day u will move 2 columbus & act like it was ur idea', 'ты красивая и в курсе. ты живёшь тут дольше чем диван. все думают ты злая а ты просто занята. однажды ты переедешь в колумбус и сделаешь вид что это ты так решила'],
  u: ['YOU R PUMPKIN!!', 'ТЫ ТЫКОВКА!!', 'u r a scaredy cat & thats OK. things u r scared of: the mailman, foil, the toaster when its off, ur brother. but if somebody is crying u r the 1st one there. u get stuck in stuff. alot', 'ты трусишка и это НОРМАЛЬНО. ты боишься: почтальона, фольгу, выключенный тостер, своего брата. зато если кто то плачет ты приходишь первая. ты часто застреваешь. ну очень часто'],
  t: ['YOU R TACO!!', 'ТЫ ТАКО!!', 'nobody knows what u did but its on the floor now. u have 1 thought & its having the best day of its life. u r not allowed on the counter. u r on the counter', 'никто не знает что ты сделал но оно уже на полу. у тебя одна мысль и у неё сегодня лучший день в жизни. тебе нельзя на стол. ты на столе']
};
PS.init.b2b_cats = function (sc) {
  PS.init.b2b_sparkle(sc);
  var f = $('#cq'), out = $('#cr'), n = 0;
  sc.on($('#cgo'), 'click', function () {
    var c = { w: 0, p: 0, u: 0, t: 0 }, q = $$('table', f).length, a = $$('input:checked', f), best = 'w', k;
    out.style.display = '';
    if (a.length < q) { out.innerHTML = '<b>' + T('u skipped 1!! or ' + (q - a.length) + '. cats skip stuff 2 but i cant count it', 'что то пропущено!! осталось: ' + (q - a.length) + '. коты тоже всё пропускают но мне так не посчитать') + '</b>'; return; }
    a.forEach(function (i) { c[i.value]++; });
    for (k in c) if (c[k] > c[best]) best = k;
    var was = S.flags.b2b_cat; n++; PS.flag('b2b_cat', best);
    out.innerHTML = '<b class="big">' + T(R[best][0], R[best][1]) + '</b><br>' + PS.esc(T(R[best][2], R[best][3])) +
      (n === 3 ? '<br><br><i>' + T('ok this is ur 3rd time. who r u TRYING 2 get', 'так это уже третий раз. а кем ты хочешь быть то') + '</i>' : was && was !== best ? '<br><br><i>' + T('thats not what u got last time. princess does that 2', 'в прошлый раз было по другому. принцесса тоже так делает') + '</i>' : '');
    out.scrollIntoView({ block: 'nearest' });
  });
  /* he lets u do it 3 times */
  var p = 0, L = [['prrrr', 'мррр'], ['prrrrrrrrr', 'мррррррррр'], ['prr. ok.', 'мрр. хватит.'], ['OW!! that was 1 too many. he told u', 'АЙ!! это был лишний раз. он предупреждал'], ['(hes licking the spot where u were)', '(вылизывает место где была твоя рука)'], ['(he forgot who u r. u can go again)', '(он забыл кто ты. можно ещё)']];
  sc.on($('#pet'), 'click', function () { $('#pt').textContent = T.apply(null, L[p]); p = (p + 1) % L.length; });
};

/* the box office. he has an answer 4 everything */
PS.init.b2b_ticket = function (sc) {
  PS.init.b2b_sparkle(sc);
  var i = 0, L = [
    ['thats for the LINE. the show is more', 'это за ОЧЕРЕДЬ. само шоу дороже'],
    ['ok u r in the line', 'всё вы в очереди'],
    ['the giraffe is b4 u', 'перед вами жираф'],
    ['do u have ur tikit', 'а белет у вас есть'],
    ['thats not a tikit thats a quarter', 'это не белет это деньги'],
    ['one tikit. dont bend it', 'один белет. не мять'],
    ['its intermission', 'щас антракт'],
    ['ok its starting. close ur eyes', 'начинаем. закройте глаза'],
    ['*FLUSH* ta daaaaa', '*шум унитаза* та дааам'],
    ['tips r in the cup', 'чаевые в стаканчик'],
    ['we r closed. my mom is home', 'закрыто. мама пришла']];
  sc.on($('#tk'), 'click', function () { $('#ts').textContent = T.apply(null, L[i]); $('#tc').textContent = '$' + ((i + 1) * .25).toFixed(2); if (++i >= L.length) { $('#tk').disabled = true; } });
};
})();
