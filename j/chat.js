/* chat.js -- #harlow. room 1.0, BagelBot 1.3. static86, 11/06/03
   he counts one, two, three, four, four. i have looked at that line for two nights. the line is fine
   -----------------------------------------------------------------------------------------------------
   Общая комната. Живые люди через base.js (X.live, X.push('chat'), X.who, X.clean), рядом бот Рая и Дэнни.
   Дэнни отвечает мозгами из мессенджера (aim_en / aim_ru, PS.im.find), сначала своими строчками из OWN.
   S.chat строки прошлых разов, S.cu какие варианты уже были, S.cq что гость сказал сам, S.codd какие странности видел (по одной за визит) */
(function () {
'use strict';
var PS = window.PS, S = PS.S, A = PS.au, T = PS.t, $ = PS.$, pick = PS.pick, rand = PS.rand, L0 = PS.ru ? 1 : 0;
var BLUE = '#8cf', ORANGE = '#fa0', SYS = '#7a7';

/* ---------- smileys: code or :name: ---------- */
var SM = { ':)': 'smile', ':-)': 'smile', ':D': 'grin', ':-D': 'grin', ':(': 'sad', ':-(': 'sad', ';)': 'wink', ';-)': 'wink', ':P': 'tongue', ':p': 'tongue', '8)': 'cool', ':O': 'eek', ':o': 'eek', ':\'(': 'cry', '>:(': 'mad', ':?': 'huh', ':X': 'zip', ':x': 'zip', 'XD': 'rofl' },
  NAMES = 'alien banghead blush cool crazy cry eek fire ghost grin happy headbang hello hi huh lol look love mad nerd no party pirate puke pumpkin rage robot rofl rolleyes rootbeer sad shifty sick sign sleep smile spin tongue typing vampire wave wink yes zip zombie'.split(' '),
  BIG = ' banghead blush cry eek fire ghost happy headbang hello party pirate puke rage rofl rootbeer sign sleep typing vampire wave ',
  ROW = [':)', ':D', ';)', ':P', '8)', ':(', ':\'(', '>:(', ':O', ':?', ':X', ':lol:', ':love:', ':wave:', ':alien:', ':ghost:', ':pumpkin:'],
  SRE = new RegExp('(^|\\s)(' + Object.keys(SM).sort(function (a, b) { return b.length - a.length; }).map(function (k) { return PS.esc(k).replace(/[()?|]/g, '\\$&'); }).join('|') + ')(?=$|[\\s.,!?])', 'g');
function smile(n, code) { var z = BIG.indexOf(' ' + n + ' ') < 0 ? 15 : 19; return '<img src="' + PS.root + 'img/s/smile/sm_' + n + '.gif" width="' + z + '" height="' + z + '" alt="' + PS.esc(code) + '" title="' + PS.esc(code) + '" class="noslow">'; }
function text(t) {
  return PS.esc(t).replace(/:([a-z]{2,10}):/g, function (m, n) { return NAMES.indexOf(n) < 0 ? m : smile(n, m); })
    .replace(SRE, function (m, a, k) { k = k.replace('&gt;', '>'); return a + smile(SM[k], k); }).replace(/  /g, '&nbsp; ');
}

/* ---------- BagelBot 1.3. thirty one words ---------- */
var BOT = [
 [/^\W*(hi|hello|hey|yo|sup)\b|прив|здрав|здаро|здоров|хай/, [['Woof.', 'That means hello. It also means the other things.'], ['Hello. I am BagelBot. I am a dog.'], ['Hello again. I did not go anywhere. I am a text file.']], [['Гав.', 'Это значит привет. Всё остальное тоже.'], ['Здравствуйте. Я BagelBot. Я собака.'], ['Ещё раз привет. Я никуда не уходил. Я текстовый файл.']]],
 [/good (boy|dog|girl)|хорош(ий|ая) (пес|мальчик|собак|бот)|молодец/, function () { S.cgood = (S.cgood || 0) + 1; return T('Thank you. That is good boy number ' + S.cgood + '.', 'Спасибо. Это «молодец» номер ' + S.cgood + '.'); }],
 [/bad (boy|dog|bot)|плох(ой|ая)/, [['I am going under the table. There is no table. I am going under line 12.']], [['Я пошёл под стол. Стола нет. Я пошёл под строчку 12.']]],
 [/\bsit\b|сидеть|сядь/, [['I am sitting.'], ['Still sitting.'], ['I was sitting before you said it. I would like that written down.']], [['Сижу.'], ['Всё ещё сижу.'], ['Я сидел ещё до того, как вы сказали. Прошу записать.']]],
 [/\bstay\b|место!|стоять|ждать/, [['Staying.', 'Ryan, how do I stop staying.']], [['Стою.', 'Рай, а как перестать стоять.']]],
 [/roll over|play dead|\bpaw\b|дай лапу|лапу|умри|кувырок/, [['That is in version 1.4.'], ['I put my paw on the enter key.', '', 'Like that.']], [['Это будет в версии 1.4.'], ['Я положил лапу на Enter.', '', 'Вот так.']]],
 [/speak|bark|woof|голос|гав/, [['bagel.wav not found.', 'Woof, then.'], ['Woof. That one was free.']], [['bagel.wav не найден.', 'Тогда гав.'], ['Гав. Этот бесплатно.']]],
 [/fetch|\bball\b|stick|апорт|мяч|палк/, [['404. Ball not found.', 'I looked under the couch.'], ['I brought you a different one.', 'You are welcome.']], [['404. Мяч не найден.', 'Под диваном смотрел.'], ['Я принёс другой.', 'Не за что.']]],
 [/walk|leash|outside|гулять|прогул|погуля/, [['WALK.', 'WALK WALK WALK.', 'Ryan, please take that word out.'], ['It has been two nights and nobody has gone anywhere.']], [['ГУЛЯТЬ.', 'ГУЛЯТЬ ГУЛЯТЬ ГУЛЯТЬ.', 'Рай, убери, пожалуйста, это слово.'], ['Уже два вечера говорят «гулять», и никто не идёт.']]],
 [/\bcats?\b|kitty|whiskers|кошк|(^|\s)кот(ы|а|у|ик|ов)?(?![а-я])|мистер ус/, [['ERROR 1: cat.'], ['I have nothing to say about that. ERROR 1.']], [['ОШИБКА 1: кот.'], ['Мне нечего об этом сказать. ОШИБКА 1.']]],
 [/squirrel|белк/, [['WHERE.']], [['ГДЕ.']]],
 [/joke|funny|шутк|анекдот|смешн/, [['What do you call a dog with no legs?', 'It does not matter. He is not coming.'], ['Knock knock.', 'This is the part where I bark at the door.'], ['I am out of jokes. There were two.']], [['Как зовут собаку без лап?', 'Не важно. Она всё равно не придёт.'], ['Тук-тук.', 'Тут я обычно лаю на дверь.'], ['Шутки кончились. Их было две.']]],
 [/mail(man)?|почтальон/, [['He comes every day and I chase him away every day. It is working.']], [['Он приходит каждый день, и каждый день я его прогоняю. Работает.']]],
 [/food|pizza|treat|bone|hungry|sandwich|\beat|dinner|(^|\s)ед[аыу]|есть хо|пицц|кост|вкусн|голод|бутер|ужин/, [['Yes.', 'Whatever it is, yes.'], ['You can put it on the keyboard.']], [['Да.', 'Что бы это ни было, да.'], ['Можно класть прямо на клавиатуру.']]],
 [/who (are|r) (yo)?u|your name|what are you|кто ты|ты кто|как (тебя )?зовут|ты что такое/, [['BagelBot, version 1.3.', 'In 1.2 I bit people.']], [['BagelBot, версия 1.3.', 'В 1.2 я кусался.']]],
 [/\b(bot|robot|real|computer)\b|(^|\s)бот|робот|настоящ|программ/, [['I am a dog. It says so in line 12.']], [['Я собака. Так написано в строчке 12.']]],
 [/ryan|static|(^|\s)ра(й|я|ю|ем|йан)(?![а-я])|кто .*(сделал|написал)|who made/, [['Ryan made me. It took two nights and one pizza.', 'I smelled the pizza.'], ['He is away. It says back in 5.']], [['Меня сделал Рай. Ушло два вечера и одна пицца.', 'Пиццу я понюхал.'], ['Его нет на месте. Написано: вернусь через 5.']]],
 [/bagel|бейгл/, [['That is me. There is also a real one. He sheds.']], [['Это я. Есть ещё настоящий. Он линяет.']]],
 [/school|homework|школ|уроки|домашк/, [['I ate it.']], [['Я её съел.']]],
 [/weather|\brain|\bsnow|погод|дожд|снег/, [['That is thunder. Or the mailman. I bark at both.']], [['Это гром. Или почтальон. Я лаю на обоих.']]],
 [/how old|\bage\b|сколько тебе|лет тебе/, [['I am 1.3.', 'In dog that is 9.1.']], [['Мне 1.3.', 'По-собачьи это 9.1.']]],
 [/what (year|day|time)|какой (сейчас )?год|какой день|который час|сколько времени/, [['2003. Ryan typed that in by hand.']], [['2003. Рай вписал это руками.']]],
 [/\b(bye|cya|gtg|night)\b|пока(?![а-я])|спокойн|ухожу|мне пора/, [['Already? I just sat down.']], [['Уже? Я только сел.']]],
 [/lol|haha|lmao|лол|хаха|ахах/, [['Woof woof. That is me laughing.'], ['I do not get it either.']], [['Гав-гав. Это я смеюсь.'], ['Я тоже не понял.']]],
 [/thank|спасиб/, [['You are welcome. For what.']], [['Не за что. А за что.']]],
 [/help|помо/, [['I can sit. I can count. That is the list.']], [['Я умею сидеть. Умею считать. Это весь список.']]],
 [/\d/, [['That is a big number. I go up to five.'], ['I can count too. Tell me to count.']], [['Большое число. Я до пяти.'], ['Я тоже умею считать. Скажите: считай.']]],
 [/\?\s*$/, [['I do not know. I am a dog.'], ['Can you ask it in dog.'], ['Yes. No. Walk.'], ['Ryan would know. He is out.']], [['Не знаю. Я собака.'], ['А по-собачьи спросить можно?'], ['Да. Нет. Гулять.'], ['Рай бы знал. Его нет.']]]
];
var BOTIDLE = [[['I know 31 words and that was none of them.'], ['Did you mean: WALK?'], ['Woof.'], ['I am writing that down.', 'I ate the paper.'], ['Ryan says if I do not understand I should nod.', 'I am nodding.'], ['Interesting. Is it food.'], ['I heard you. I am choosing not to come.']],
 [['Я знаю 31 слово, и это не они.'], ['Вы имели в виду: ГУЛЯТЬ?'], ['Гав.'], ['Записываю.', 'Я съел бумажку.'], ['Рай сказал: не понял, кивай.', 'Киваю.'], ['Интересно. Это еда?'], ['Я слышал. Просто не иду.']]][L0];

/* ---------- roshtapes: his own lines for this room, the rest he knows from TownTalk ---------- */
var OWN = [{
 bot: [['the bots the other guy lol', 'im the one who cant spell'], ['ask him to count then ask me', 'ull see']],
 who: [['danny', 'this is our room. well its everybodys. we made it tho']],
 bagel: [['ryan says he ate a whole sub one time', 'i wouldve let him'], ['the bots named after him', 'the bot doesnt smell tho']],
 school: [['were doing the planets', 'i got saturn. its the one w the hat'], ['the teacher gave us a pop quiz', 'n then somebody pulled the fire alarm. it was rad']],
 hl: [['ryan had a clock on the page for when it comes out', 'it got to 0 n then it just kept going lol'], ['i know the whole 1st one', 'the science guys r so bad at not dying']],
 mom: [['she does nites', 'dont swear in here she always knows']],
 dad: [['hes in the truck', 'he gets ohio n indiana n sometimes the good ones']],
 door: [['which one', 'mines just a regular door'], ['tylers dads garage is the loudest one on the whole street']],
 room: [['mines small', 'i got everything where i can reach it']],
 year: [{ q: 'year' }],
 bear: [['ryan made him a whole page', 'dont count the pictures in it kevins still going'], ['which one. theres a drawing one n a tv one']],
 count: [['thats ryans thing', 'i just wait till hes done lol'], ['u sound like the bot'], ['ok ok', 'u forgot missisipi']],
 five: [['see that wasnt hard', 'the bot cant do that one']],
 tyler: [['hes mad about the server', 'he owes ryan 11 dollars so']],
 ashley: [['shes nice', 'she built our house in the sims n she forgot my door lol']],
 kevin: [['kevin types like hes fallin off somethi', 'see']],
 mike: [['he just says ya', 'one time he said nm n everybody stopped']],
 jess: [['she can tell whos typing by the noise', 'i type real quiet now']],
 sp: [['kennys the best one', 'nobody asks him anything']],
 food: [['the grilled cheese in the machine is bogus', 'i mean ryan told me'], ['i put chips in the sandwich. IN it']],
 weather: [{ go: 'wx' }],
 lol: [['lol'], ['i know right']],
 hi: [['hi'], ['hi hi'], ['oh hey']],
 bye: [['already', 'ok. leave the page up tho. its nicer'], ['ok bye', 'come back when theres a commercial']],
 cuss: [['ryan has a list for that', 'theres like 2 guys on it n 1 is tyler']],
 no: [['ok lol'], ['fine']], yes: [['rad'], ['ok good']]
}, {
 bot: [['бот это вон тот лол', 'а я тот который с ошибками'], ['попроси его посчитать а потом меня', 'увидиш']],
 who: [['дэнни', 'это наша комната. ну она общая но сделали мы']],
 bagel: [['рай говорит он один раз целый сэндвич сожрал', 'я бы ему разрешил'], ['бота в честь него назвали', 'только бот не пахнет']],
 school: [['мы проходим планеты', 'мне дали сатурн. это который в шляпе'], ['учитель дал контрольную', 'а потом кто то нажал пожарную тревогу. клёво было']],
 hl: [['у рая на странице часы были сколько осталось до второй', 'дошли до 0 и дальше пошли лол'], ['я первую всю наизусть знаю', 'учёные так плохо умеют не умирать']],
 mom: [['она в ночную', 'тут не ругайся она всегда узнаёт']],
 dad: [['он в рейсе', 'ему дают огайо индиану и иногда хорошие']],
 door: [['какая', 'у меня просто дверь. обычная'], ['у тайлерова папы гараж самый громкий на улице']],
 room: [['у меня маленькая', 'зато до всего рукой достать можно']],
 year: [{ q: 'year' }],
 bear: [['рай ему целую страницу сделал', 'только картинки в нём не считай. кевин вон до сих пор'], ['а какой. есть который рисунок а есть который по телику']],
 count: [['это рай у нас считает', 'я просто жду пока закончит лол'], ['ты прям как бот'], ['ну ну', 'слишком быстро']],
 five: [['ну вот ничего же сложного', 'а бот не может']],
 tyler: [['он из за сервера злится', 'он раю 11 баксов должен так что']],
 ashley: [['она добрая', 'она нас в симсах построила а мне дверь забыла лол']],
 kevin: [['кевин пишет как будто откуда то пада', 'вот так']],
 mike: [['он говорит только ага', 'один раз сказал ниче и все замолчали']],
 jess: [['она по звуку узнаёт кто печатает', 'я теперь тихо печатаю']],
 sp: [['кенни лучший', 'его никто ни о чём не спрашивает']],
 food: [['горячий сыр из автомата гадость', 'ну мне рай рассказывал'], ['я чипсы кладу прям в бутерброд. ВНУТРЬ']],
 weather: [{ go: 'wx' }],
 lol: [['лол'], ['ну да']],
 hi: [['привет'], ['привет привет'], ['о привет']],
 bye: [['уже', 'ладно. страничку не закрывай. так лучше'], ['ну пока', 'приходи когда реклама будет']],
 cuss: [['у рая для таких список', 'там 2 человека и 1 из них тайлер']],
 no: [['ладно лол'], ['ну ок']], yes: [['клёво'], ['ну хорошо']]
}][L0];
var IDLE = [['its quiet in here', 'the bot fell asleep i think', 'mikes been idle since like tuesday', 'ashley said brb in october', 'ok ill go first. best sandwich is the star one', 'i did the orange part of this page', 'u can put smileys. the pumpkins the best one', 'tyler wrote GO BROWNS in here like 40 times. ryan cut it out', 'jess was in here n we didnt say anything for an hour. it was nice', 'did u know the bot barks at the mail link'],
 ['тихо тут', 'бот кажется уснул', 'майк молчит уже где то со вторника', 'эшли в октябре сказала щас вернусь', 'ну я первый. лучший бутерброд это который звёздочкой', 'оранжевое на этой странице это я делал', 'тут смайлики есть. тыква самая лучшая', 'тайлер раз 40 написал ВПЕРЁД БРАУНС. рай вырезал', 'джесс тут была и мы час молчали. хорошо было', 'а бот на ссылку с почтой лает']][L0];
/* одна странность за визит, чем глубже, тем дальше по списку */
var ODD = [
 [1, 'line', ['somebody was in here before u. they didnt say anything. they just stayed like an hour', 'до тебя тут кто то был. ничего не писал. просто сидел где то час']],
 [2, 'erase'],
 [2, 'static'],
 [3, 'bear'],
 [3, 'line2', ['he reads these after. he fixes the spelling', 'он это потом читает. и ошибки исправляет']],
 [4, 'line3', ['was that ur chair or mine', 'это твой стул скрипнул или мой']],
 [5, 'line4', ['if i stop typing just leave it up ok. i can still see it', 'если я перестану писать ты просто не закрывай. мне и так видно']]
];

PS.init.chat = function (sc) {
  var log = $('#log'), us = $('#users'), inp = $('#ci'), ty = $('#chty'), X = PS.db, F = S.flags, d = PS.depth();
  var nick = S.nick || T('Guest', 'Гость') + PS.no(), sent = 0, heard = 0, began = 0, idle = 0, said = 0, busy = 0, held = null, pend = null, D = null, dan = null, lastSay = Date.now(), visit = [], count4 = 0, botn = 0;
  var ASLEEP = !!F.calm, TWO = F.lastend === 2 && !F.calm;
  function away() { return ASLEEP || TWO || (S.imnh && Date.now() - S.imnh < 7e5) || (PS.im && PS.im.st && D && PS.im.st('danny') !== 'on'); }
  var here = false, mode = 'bot', bearLeft = 0, bearT = 0;     /* mode: bot, dan, bear */
  S.cu = S.cu || {}; S.cq = S.cq || []; S.codd = S.codd || {};
  if (S.chatv !== 2) { S.chat = []; S.chatv = 2; PS.save(); }
  var old = $('#chold'); if (old) old.scrollTop = 1e6;

  /* ---------- строки ---------- */
  function put(html, q) { var e = PS.el('div', '', html); log.appendChild(e); while (log.children.length > 140) log.firstChild.remove(); log.scrollTop = 1e6; if (!q) A.sfx('msg', { vol: .2 }); return e; }
  function sys(t, q) { return put('<span style="color:' + SYS + '">*** ' + PS.esc(t) + '</span>', q === undefined ? 1 : q); }
  function line(n, t, c, q, tm) {
    var e = put((tm ? '<span style="color:#676">[' + tm + ']</span> ' : '') + '<b style="color:' + (c || '#9cf') + '">' + PS.esc(n) + ':</b> ' + text(t), q);
    if (!q) { S.chat = (S.chat || []).concat([[n, t, c || '']]).slice(-60); S.chatd = Date.now(); PS.save(); } return e;
  }
  function others() { return X.people.filter(function (p) { return p.w === 'chat'; }); }
  function ulist() {
    var L = [[nick, '#fff']]; others().slice(0, 12).forEach(function (p) { L.push([p.n, '#9cf']); });
    if (mode === 'bear') L.push(['Rosh Tapes', BLUE]); else if (here) L.push(['roshtapes', BLUE]);
    L.push(['BagelBot', ORANGE]); if (mode === 'bear' && !TWO) L.push([T('roshtapes (food)', 'roshtapes (ем)'), '#777']); else if (!here && mode !== 'bear') L.push([T('roshtapes (off)', 'roshtapes (нет)'), '#777']);
    L.push([T('static86 (away)', 'static86 (вышел)'), '#777']);
    us.innerHTML = L.map(function (u) { return '<span style="color:' + u[1] + '">' + PS.esc(u[0]) + '</span>'; }).join('<br>');
  }
  function typing(n) { ty.innerHTML = n ? PS.esc(n) + T(' is typing...', ' печатает...') : '&nbsp;'; }

  /* ---------- говорят по очереди: пауза, печатает, строка ---------- */
  var W = { bot: ['BagelBot', ORANGE, 16, 30], dan: ['roshtapes', BLUE, 60, 95], bear: ['Rosh Tapes', BLUE, 58, 64] };
  function say(w, L, done) {
    if (!L || !L.length) { if (done) done(); return; } busy++; L = L.slice(); var who = W[w], first = 1;
    function end() { typing(0); busy--; lastSay = Date.now(); if (done) done(); if (held !== null && !busy) { var h = held; held = null; reply(h); } }
    (function next() {
      if (!L.length) { end(); return; } var m = L.shift(), x;
      if (m === null || m === undefined || m === false) return next();
      if (typeof m === 'number') { sc.to(next, m); return; }
      if (typeof m === 'function') { x = m(PS.im.ctx('danny')); if (x) L = [].concat(x, L); return next(); }
      if (Array.isArray(m)) { L = m.concat(L); return next(); }
      if (typeof m === 'object') {
        if (m.ty) { typing(who[0]); sc.to(function () { typing(0); sc.to(next, m.gap || 1500); }, m.ty); return; }
        if (m.sys) { sys(m.sys); sc.to(next, 700); return; }
        if (m.set) { S.mem[m.set] = m.v; PS.save(); return next(); }
        if (m.snd) { A.sfx(m.snd, { vol: m.vol || .3, low: m.low, dur: m.dur }); return next(); }
        if (m.old) { x = m.old; put('<span style="color:#676">[' + (PS.ru ? PS.pad(x[2]) + '.' + PS.pad(x[1]) + '.' : PS.pad(x[1]) + '/' + PS.pad(x[2]) + '/') + String(x[0]).slice(2) + ']</span> <b style="color:' + BLUE + '">' + PS.esc(x[6] || who[0]) + ':</b> ' + text(x[5])); sc.to(next, 700); return; }
        if (m.im) { typing(who[0]); sc.to(function () { typing(0); put('<b style="color:' + who[1] + '">' + who[0] + ':</b> <img class="ch-p noslow" src="' + PS.root + 'img/s/paint/' + m.im + '.gif" alt="">').querySelector('img').onload = function () { log.scrollTop = 1e6; }; sc.to(next, 900); }, 2600); return; }
        if (m.go) { L = L.concat(node(m.go)); return next(); }
        if (m.q === 'year') { pend = { year: 1 }; L = L.concat(T(['the page says 2003', 'whats it say by u'], ['на странице 2003', 'а у вас сколько'])); return next(); }
        return next();
      }
      if (m === '') { line(who[0], ' ', who[1]); sc.to(next, 900); return; }
      sc.to(function () { typing(who[0]); sc.to(function () { typing(0); line(who[0], m, who[1]); if (w === 'bear') bearSaid = m; sc.to(next, rand(400, 1100)); }, Math.min(6500, 400 + m.length * rand(who[2], who[3]))); }, first ? rand(500, 1400) : 100); first = 0;
    })();
  }
  var bearSaid = '';
  /* его вопросы те же, что в TownTalk, только без кнопок */
  function node(k) { var N = dan && dan.talk && dan.talk[k]; if (!N) return []; (S.imk.danny = S.imk.danny || {})[k] = 1; pend = N; var L = typeof N.say === 'function' ? N.say(PS.im.ctx('danny')) : N.say; return [].concat(L); }
  /* по кругу, пока не кончатся */
  function own(key, L) { var i = S.cu[key] || 0; if (!L || i >= L.length) return null; S.cu[key] = i + 1; var x = L[i]; return Array.isArray(x) ? x : [x]; }
  function round(key, L) { var i = S.cu[key] || 0; S.cu[key] = i + 1; return L[i % L.length]; }
  function bag(key, L) { var B = S.cu[key]; if (!Array.isArray(B) || !B.length) B = PS.shuffle(L.map(function (_, i) { return i; })); var i = B.shift(); S.cu[key] = B; PS.save(); return L[i % L.length]; }

  /* ---------- живые люди ---------- */
  function show(m) { var x = new Date(m.d), was = Date.now() - m.d > 5e7, h = x.getHours(); line(X.who(m.n), X.clean(m.t), '#9cf', 1, was ? (PS.ru ? x.getDate() + '.' + PS.pad(x.getMonth() + 1) : (x.getMonth() + 1) + '/' + x.getDate()) : (PS.ru ? h : h % 12 || 12) + ':' + PS.pad(x.getMinutes())); }
  function recv(L, first) {
    L = L.filter(function (m) { return m.s !== S.sid; });
    if (first) { L = L.slice(-14); if (L.length) { sys(T('people wrote in here before you', 'до вас тут писали')); L.forEach(show); } start(); return; }
    if (!L.length) return; L.forEach(show); A.sfx('msg', { vol: .24 }); heard = Date.now();
    if (mode === 'dan' && here && !busy && !F.ch_other) { PS.flag('ch_other', 1); sc.to(function () { if (!busy && here) say('dan', T(['who r u talking to', 'i just see u n the bot'], ['а ты с кем говориш', 'у меня тут только ты и бот'])); }, 2600); }
  }
  X.onpeople = function () { if (began) ulist(); }; sc.add(function () { X.onpeople = null; });

  /* ---------- прошлый раз ---------- */
  if (S.chat && S.chat.length) {
    var dd = new Date(S.chatd || Date.now()); sys(T('last time you were here, ', 'прошлый раз, ') + PS.today(dd)); S.chat.forEach(function (h) { line(h[0], h[1], h[2], 1); });
    if (d >= 3 && here0() && Date.now() - S.chatd > 36e5) { line('roshtapes', T('hello', 'алё'), BLUE, 1); line('roshtapes', T('ok ill wait', 'ладно я подожду'), BLUE, 1); }
    if (d >= 1 && here0() && Date.now() - S.chatd > 36e5) { var t2 = new Date(+dd + 157 * 6e4), h2 = t2.getHours(); sys((PS.ru ? h2 : h2 % 12 || 12) + ':' + PS.pad(t2.getMinutes()) + (PS.ru ? '' : h2 < 12 ? ' AM' : ' PM') + T(', roshtapes has left the room', ', roshtapes вышел из комнаты')); }
  }
  function here0() { return F.ch_dan && !ASLEEP && !TWO; }
  if (X.on) put('<span style="color:#c96">*** ' + T('Everybody who comes in here can read what you type. No last names, no addresses, no phone numbers!! Mom checks.', 'Всё, что вы пишете, видят все, кто сюда зайдёт. Фамилию, адрес и телефон не писать!! Мама проверяет.') + '</span>', 1);

  /* сначала база, потом свои */
  var brain = (PS.im && PS.im.load ? PS.im.load() : Promise.resolve()).then(function () { D = PS.im && PS.im.D; dan = D && D.b.danny; });
  if (!X.live('chat', 30, sc, recv)) start(); else sc.to(function () { start(); }, 3500);
  function start() {
    if (began) return; began = 1;
    sc.to(function () {
      $('#con').textContent = T('[connected]', '[на связи]'); sys(T('You are in #harlow as ', 'Вы вошли в #harlow как ') + nick); ulist(); X.beat();
      brain.then(function () {
        if (sc.dead) return; S.chatn = (S.chatn || 0) + 1; PS.save();
        if (TWO) { mode = 'bear'; bearLeft = 1e9; ulist(); return; }
        if (F.ch_dan && !away()) { here = true; mode = 'dan'; ulist(); if (held === null) hello(); return; }
        if (held === null && !busy) say('bot', S.chatn > 1 ? round('bothi', T([['You came back. I did not move.'], ['Woof. It is you.']], [['Вы вернулись. Я с места не сходил.'], ['Гав. Это вы.']])) : T(['Woof. Hello. I am BagelBot.', 'I can sit and I can count.'], ['Гав. Здравствуйте. Я BagelBot.', 'Умею сидеть и считать.']));
      });
    }, 1300);
  }
  function hello() {
    var q = S.cq.filter(function (x) { return x[1] !== S.visits; })[0], L;
    if (F.three) L = T(['hi. ur side is ready'], ['привет. твоя половина готова']);
    else if (!S.imryan) { S.imryan = 1; L = T(['ryan?', 9000, 'oh. hi'], ['рай?', 9000, 'а. привет']); }
    else if (q && S.chatn > 1) { S.cq.splice(S.cq.indexOf(q), 1); L = T(['hey ur back', 'last time u said "' + q[0] + '"', 'i was thinking about that'], ['о ты опять тут', 'в тот раз тут было "' + q[0] + '"', 'я про это думал']); }
    else L = bag('danhi', T([['hi'], ['hi. ur just in time', 'the bot was telling a joke. it was the leg one'], ['oh good its u'], ['hey', 'its been just me n the bot']], [['привет'], ['привет. ты вовремя', 'бот шутку рассказывал. про лапы'], ['о хорошо что ты'], ['привет', 'а то тут я да бот']]));
    say('dan', L);
  }
  /* Дэнни заходит: сказали «пять», позвали или просто прошло время */
  function enter(L) {
    if (here || away()) return false; here = true; mode = 'dan'; PS.flag('ch_dan', 1); busy++;
    sc.to(function () { sys(T('roshtapes has entered the room', 'roshtapes вошёл в комнату'), 0); ulist(); busy--; if (L) say('dan', L); else hello(); }, 1800); return true;
  }
  function leave(t) { here = false; mode = 'bot'; pend = null; sys(T('roshtapes has left the room', 'roshtapes вышел из комнаты')); ulist(); if (t) say('bot', t); }

  /* ---------- бот ---------- */
  function bot(t) {
    var q = t.toLowerCase().replace(/ё/g, 'е'), i, L; botn++;
    if (/\bcount(ing)?\b|(^|\s|по|со)счита|(^|\s)счет(?![а-я])|1\s*,?\s*2\s*,?\s*3|one,? two|раз,? два/.test(q)) {
      count4++; say('bot', ASLEEP ? T(['One.', 'Two.', 'Three.', 'Four.', 'Five.'], ['Один.', 'Два.', 'Три.', 'Четыре.', 'Пять.']) : count4 % 2 ? T(['One.', 'Two.', 'Three.', 'Four.', 'Four.', 'Good boy, me.'], ['Один.', 'Два.', 'Три.', 'Четыре.', 'Четыре.', 'Молодец я.']) : T(['One.', 'Two.', 'Four.', 'Three.', 'Four.', 'I had it this morning.'], ['Один.', 'Два.', 'Четыре.', 'Три.', 'Четыре.', 'Утром получалось.'])); return;
    }
    if (/^\W*(5|five|пять|пятый)\W*$/.test(q)) { if (count4 && enter(T(['ya', 'its 5. i keep telling him'], ['ну да', '5. я ему сто раз говорил']))) return; say('bot', T(['Is that one after four? Ryan never told me.'], ['Это которое после четырёх? Рай мне не говорил.'])); return; }
    if (/danny|roshtapes|anybody|anyone|дэнни|денни|дени|кто.?нибудь|есть кто/.test(q) && enter()) return;
    if (/bear|медвед/.test(q)) { say('bot', T(['That word is not on my list.'], ['Этого слова нет в моём списке.'])); return; }
    L = null; for (i = 0; i < BOT.length && !L; i++) if (BOT[i][0].test(q)) { L = BOT[i][1]; L = typeof L === 'function' ? [L()] : round('b' + i, L0 ? BOT[i][2] : L); }
    say('bot', L || bag('bidle', BOTIDLE), function () { if (botn >= 5 && !here) enter(botn > 5 || S.imryan ? T(['hi', 'dont mind him hes only 1.3'], ['привет', 'ты на него не обижайся он ещё 1.3']) : null); });
  }

  /* ---------- Дэнни ---------- */
  function key(q) { for (var i = 0; i < D.q.length; i++) if (D.q[i][1].test(q)) { var k = D.q[i][0]; if (OWN[k] || (dan.a && dan.a[k])) return k; } return ''; }
  function rule(q) { return (dan.rules || []).some(function (r) { return r[0].test(q); }); }
  function talk(t) {
    var c = PS.im.ctx('danny', t), k, L = null, i, N = pend, q = c.q; c.n = S.imc.danny = (S.imc.danny || 0) + 1; said++;
    if (/^\W*(5|five|пять|пятый)\W*$/.test(q)) { say('dan', own('five', OWN.five) || T(['5', 'lol'], ['5', 'лол'])); return; }
    k = key(q);
    if (k === 'nothome') { S.imnh = Date.now(); PS.save(); say('dan', T(['...', { ty: 4000 }, { ty: 2500 }, 'ryan said that one time', 'i didnt like it'], ['...', { ty: 4000 }, { ty: 2500 }, 'рай так один раз сказал', 'мне не понравилось']), function () { (function go(ms) { sc.to(function () { if (!here) return; if (busy) go(1500); else leave(); }, ms); })(9000); }); return; }
    if (N && N.year) {
      pend = null; var y = /\b(19|20)\d\d\b/.exec(q);
      if (y) { y = +y[0]; say('dan', y === 2003 ? T(['ok good', 'same'], ['ну хорошо', 'такой же']) : y > 2003 ? T(['whoa', 'thats like ' + (y - 2003) + ' more', 'did half life 2 come out'], ['ого', 'это на ' + (y - 2003) + ' больше', 'а халф лайф 2 вышла']) : T(['i was in that one', 'it was ok'], ['я в таком был', 'нормальный был'])); if (y > 2003) pend = { hl: 1 }; return; }
    } else if (N && N.hl) {
      pend = null; if (/yes|yeah|ya\b|yep|it did|да|ага|вышла|конечно/.test(q)) { say('dan', T(['WHOA', 'dont tell me how it ends. ryans gotta play it first'], ['ОГО', 'не говори чем кончается. рай должен первый пройти'])); return; }
      if (/\bno|nope|not yet|нет|неа|еще/.test(q)) { say('dan', T(['i knew it lol'], ['так и знал лол'])); return; }
    } else if (N) {
      pend = null; for (i = 0; i < (N.opt || []).length; i++) if (N.opt[i][1] && N.opt[i][1].test(q)) { L = N.opt[i][2]; L = typeof L === 'function' ? L(t, c) : L; break; }
      if (!L && N.free) L = N.free(t, c); if (L) { say('dan', [].concat(L)); return; }
    }
    if (dan.on) L = dan.on(t, c, c.n);
    if (!L && k === 'count' && odd('bear')) { bearIn(); return; }
    if (!L && !rule(q) && k) L = own('d' + k, OWN[k]); if (!L && k === 'count') L = round('cnt', T([['ur too fast lol'], ['ryan does it slower']], [['слишком быстро лол'], ['рай медленнее считает']]));
    if (!L) L = PS.im.find('danny', t, c);
    L = L ? [].concat(L) : [T('huh', 'а')];
    say('dan', L, function () { after(t); });
  }
  /* что ещё он скажет сам: вопрос, старая фраза гостя или сегодняшняя странность */
  function after(t) {
    if (!here || mode !== 'dan' || pend || busy) return;
    if (said >= 5 && said % 2 && oddNow()) return;
    if (said % 4 === 0 && dan.next) for (var i = 0; i < dan.next.length; i++) { var k = dan.next[i], N = dan.talk[k]; if (k === 'nick' && S.nick) continue; if (/^(knock|he)$/.test(k) || !N || (S.imk.danny || {})[k] || (N.on && !N.on(PS.im.ctx('danny')))) continue; sc.to(function () { if (here && !busy && mode === 'dan' && !pend) { var L = node(k); if (!(N.opt || N.free)) pend = null; say('dan', L); } }, rand(2500, 5000)); return; }
    if (said === 7 && visit.length) { var q = visit.shift(); sc.to(function () { if (here && !busy && mode === 'dan') say('dan', T(['wait go back', '"' + q + '"', 'what did u mean by that one'], ['погоди назад', '"' + q + '"', 'а это ты про что было'])); }, rand(3000, 6000)); }
  }

  /* ---------- странности: одна за визит ---------- */
  var today = null, done = 0;
  (function () { var L = ODD.filter(function (o) { return o[0] <= d; }), n = L.filter(function (o) { return !S.codd[o[1]]; }); today = n[0] || (L.length && Math.random() < .5 ? pick(L) : null); })();
  function bearok() { return D && D.b.tapes && d >= 3 && !ASLEEP && !F.three && Date.now() - (S.imbearoff || 0) > 864e5 && Date.now() - (S.cbear || 0) > 864e5; }
  function odd(n) { return n === 'bear' ? bearok() && !done : today && today[1] === n && !done; }
  function mark(n) { done = 1; S.codd[n || today[1]] = Date.now(); PS.save(); }
  function oddNow() {
    if (!today || done || ASLEEP) return false; var n = today[1];
    if (today[2]) { mark(); sc.to(function () { if (here && !busy && mode === 'dan') say('dan', [today[2][L0]]); }, rand(4000, 9000)); return true; }
    if (n === 'static') { mark(); sc.to(function () { sys(T('static86 is back', 'static86 вернулся'), 0); sc.to(function () { sys(T('static86 is away: Back in 5.', 'static86 нет на месте: Вернусь через 5.')); if (here && !busy) say('dan', T(['did he say anything'], ['он что нибудь сказал?'])); }, 14000); }, rand(5000, 9000)); return true; }
    if (n === 'bear' && bearok()) { bearIn(); return true; }
    return false;
  }
  /* стёр и не отправил */
  var peak = 0; sc.on(inp, 'input', function () { var n = inp.value.length; if (n > peak) peak = n; if (n === 0) { if (peak >= 12 && odd('erase') && here && !busy && mode === 'dan') { mark(); sc.to(function () { if (here && !busy) say('dan', T(['u had something there', 'n then u took it out'], ['у тебя там чтото было', 'а потом пропало'])); }, 2600); } peak = 0; } });

  /* ---------- два пробела. сам не заговаривает ---------- */
  function bearIn() {
    mark('bear'); S.cbear = Date.now(); PS.save(); say('dan', T(['oh. brb food'], ['ой. я есть']), function () {
      here = false; mode = 'bear'; bearLeft = PS.ri(3, 4); bearT = Date.now(); pend = null; busy++; sys(T('roshtapes is away: food', 'roshtapes нет на месте: ем')); ulist();
      sc.to(function () { busy--; sys(T('Rosh Tapes has entered the room', 'Rosh Tapes вошёл в комнату')); bearT = Date.now(); if (held !== null) { var h = held; held = null; reply(h); } }, 5000);
    });
  }
  function bearOut(L) {
    if (TWO || mode !== 'bear') return; bearLeft = 0; say('bear', L || [], function () { mode = 'gone'; sc.to(function () { sys(T('Rosh Tapes has left the room', 'Rosh Tapes вышел из комнаты')); ulist(); sc.to(function () { here = true; mode = 'dan'; sys(T('roshtapes is back', 'roshtapes вернулся')); ulist(); say('dan', round('bearafter', dan.after)); }, rand(9000, 15000)); }, 1800); });
  }
  function bear(t) {
    var c = PS.im.ctx('tapes', t), B = D.b.bear, L; bearT = Date.now(); c.n = S.cbearn = (S.cbearn || 0) + 1; c.last = bearSaid;
    if (!bearSaid) L = typeof B.hi === 'function' ? B.hi(c) : B.hi; else L = PS.im.find('tapes', t, c) || PS.im.find('danny', '', c);
    L = [].concat(L || []).filter(function (x) { return typeof x === 'string' || typeof x === 'number'; }); if (!L.length) L = [T('Please go on.', 'Продолжайте, пожалуйста.')];
    if (--bearLeft <= 0) say('bear', L, function () { sc.to(function () { bearOut(round('bearbye', B.bye)); }, 2500); }); else say('bear', L);
  }

  /* ---------- ответ ---------- */
  function reply(t) {
    if (/^\s*iamhere\s*$/i.test(t)) { sys(T('Presence confirmed.', 'Присутствие подтверждено.')); sc.to(function () { PS.go(PS.lr + 'visitors/index.html#you'); }, 1600); return; }
    if (busy || !D) { held = t; if (!D) brain.then(function () { if (held !== null && !busy && !sc.dead) { var h = held; held = null; if (D) reply(h); else bot(h); } }); return; }
    var q = D.norm(t);
    if (D.yo && D.yo.test(q)) { if (here && dan.yo) { var L = dan.yo(); if (L) say('dan', L); } sc.to(function () { if (PS.callYo) PS.callYo(sc); }, 3200); return; }
    if (mode === 'gone') return;
    if (mode === 'bear') { bear(t); return; }
    if (here && /bagelbot|\bbot\b.{0,8}(sit|count|speak|stay)|бейглбот|(^|\s)бот.{0,8}(сид|счит|голос)/.test(q)) { bot(t); return; }
    if (here) talk(t); else bot(t);
  }
  function out() {
    function go() { sys(T('You have left the room.', 'Вы вышли из комнаты.')); sc.to(function () { PS.go(PS.lr + 'home.html'); }, 700); }
    if (others().length) { go(); return; }
    PS.win({ sc: sc, title: '#harlow', icon: 'ask', body: T('No one else is here. Close the room?', 'Больше тут никого нет. Закрыть комнату?'), btn: [T('OK', 'ОК'), T('Cancel', 'Отмена')], on: function (i) {
      if (i !== 0 && i !== 1) return; PS.agree('chat', ['No one else is here. Close the room?', 'Больше тут никого нет. Закрыть комнату?'], i === 0 ? ['OK', 'ОК'] : ['Cancel', 'Отмена'], i === 0); if (i === 0) go();
    } });
  }
  $('#chout').onclick = out;
  function cmd(c, a) {
    c = c.toLowerCase();
    if (/^(nick|ник)$/.test(c) && a) {
      var o = nick, taken = X.who(a) !== X.clean(a).slice(0, 24); nick = S.nick = X.clean(a).slice(0, 20) || nick; PS.save(); sys(o + T(' is now ', ' теперь ') + nick); ulist();
      if (taken) { if (here) say('dan', T(['hey thats taken', 'u can be the other one'], ['эй это занято', 'ну будеш второй'])); else if (mode === 'bot') say('bot', T(['I already have one of those.'], ['Такой у меня уже есть.'])); }
    } else if (/^(who|кто)$/.test(c)) {
      sys(nick + T(': here', ': тут')); others().forEach(function (p) { sys(p.n + T(': here', ': тут')); }); if (here) sys('roshtapes' + T(': here', ': тут')); if (mode === 'bear') sys('Rosh Tapes' + T(': here', ': тут')); sys('BagelBot' + T(': asleep', ': спит')); sys(T('static86: away, "Back in 5."', 'static86: нет на месте, "Вернусь через 5."'));
    } else if (/^(leave|quit|exit|part|bye|выйти|выход|уйти)$/.test(c)) out();
    else sys(T('/nick name, /who, /leave', '/ник имя, /кто, /выйти'));
  }
  $('#cf').onsubmit = function (e) {
    e.preventDefault(); var t = inp.value.trim(), m; if (!t) return false; peak = 0; idle = 0; lastSay = Date.now();
    if ((m = /^\/(\S+)\s*(.*)$/.exec(t))) { inp.value = ''; cmd(m[1], m[2]); return false; }
    if (Date.now() - sent < 700) return false; sent = Date.now(); inp.value = ''; line(nick, t, '#fff');
    var q = D ? D.norm(t) : '';
    if (D && D.real && D.real.test(q)) { pend = null; sc.to(function () { sys(D.realsay); }, 400); return false; }          /* это уже не игра */
    if (D && D.dirty && D.dirty.test(q)) { sc.to(function () { sys(D.dirtysay); }, 500); return false; }
    X.push('chat', { n: nick.slice(0, 24), t: t.slice(0, 160) }).catch(function () {});
    S.said.push(t.slice(0, 90)); S.said = S.said.slice(-30);
    if (here && !pend && t.length > 14 && t.length < 60 && !/[?"]/.test(t) && X.clean(t) === t) { visit.push(t); if (S.cq.length < 6) S.cq.push([t, S.visits]); } PS.save();
    if (Date.now() - heard > 9e4 || Math.random() < .35) reply(t); return false;
  };
  /* смайлики под строкой */
  var sm = $('#chsm'); sm.innerHTML = ROW.map(function (c) { return '<a href="#" data-c="' + PS.esc(c) + '">' + smile(SM[c] || c.replace(/:/g, ''), c) + '</a>'; }).join(' ');
  sc.on(sm, 'click', function (e) { var a = e.target.closest('a'); if (!a) return; e.preventDefault(); inp.value = (inp.value.replace(/\s+$/, '') + ' ' + a.dataset.c + ' ').replace(/^\s+/, '').slice(0, 160); inp.focus(); });

  /* молчат: он тоже иногда что-нибудь скажет. не больше четырёх раз подряд */
  sc.iv(function () {
    if (document.hidden || busy || inp.value) return; var q = Date.now() - lastSay;
    if (mode === 'bear' && !TWO && Date.now() - bearT > 75000) { bearOut(null); return; }
    if (mode === 'dan' && here && q > 42000 + idle * 25000 && idle < 4) { idle++; if (idle === 2 && oddNow()) return; pend = null; say('dan', [bag('idle', IDLE)]); }
  }, 5000);
};
})();
