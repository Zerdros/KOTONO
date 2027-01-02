import { clipButton } from './voice.js';
import { newYear } from './newYear.js';
import { christmas } from './christmas.js';
import { binding } from './binding.js';
import { arrival } from './arrival.js';
import { onAir } from './onAir.js';
import { album } from './album.js';
import { blueKey } from './blueKey.js';
import { reflection as windowPages } from './reflection.js';
import { matsuriPages } from './matsuri.js';
import { shore } from './shore.js';
import { bus } from './bus.js';
import { tanabata } from './tanabata.js';
import { picnicPages } from './picnic.js';
import { parcel } from './parcel.js';
import { milk } from './milk.js';
import { covers } from './covers.js';
import { prints } from './prints.js';
import { lunch } from './lunch.js';
import { mayDrills, mayTitle } from './may.js';
import { book } from './book.js';
import { tram } from './tram.js';
import { rain } from './rain.js';
import { questionPages } from './questions.js';
import { speechPages } from './speech.js';
import { firstDay } from './firstDay.js';
import { bridge } from './bridge.js';
import { pond } from './pond.js';

// Each exercise uses only words taught before the borrowed atlas.
export const sentences = [
  { scene:'evening', title:'Звезда на полях', text:'Кото приподняла прозрачный лист. Краб со звездой на клешне поднялся вместе с ним. На закладке была точно такая же звезда. «Юи точно видела его раньше!»', next:'Достать карандаши' },
  { scene:'atlas', title:'Краб со звездой', text:'Кото срисовала краба на обороте чека, рядом с булочками в кедах. Как подписать рисунок по-японски? В магазине Юи уже показывала такой фокус с кошкой.', next:'Вспомнить подпись', pause:'Можно освежить в памяти три карточки.' },
  { scene:'atlas', title:'Рисунок краба', text:'Вспомни ねこのえ — рисунок кошки. Частица の (но) связывает два слова. Сначала укажи, кого нарисовали, а в конце назови сам предмет.',
    rule:'no', label:true, tokens:['え','かに','の'], answersInOrder:['かに の え'], hint:'Начни с かに (краб). Между ним и え (рисунок) поставь の.',
    success:'Получилась подпись к рисунку. В обычной записи пробелы между словами исчезают.', next:'Показать маме' },
  { scene:'evening', title:'Ещё один рисунок', text:'Мама узнала краба сразу. «А где рыбки, про которых ты мне рассказывала?» Кото перелистала альбом. Точно! В парке они с Юи так увлеклись зонтом, что забыли нарисовать рыбок.', next:'Найти пруд на карте' },
  { scene:'evening', title:'Одного слова мало', text:'«Завтра пойдёшь рисовать?» — «いく。 Пойду!» Мама улыбнулась. «А куда?» Кото нашла на своей первой карте маленькое синее пятно. Пруд — いけ. А как сказать «к пруду»?', next:'Узнать про に' },
  { scene:'evening', title:'Куда идём?', text:'В слове にく (мясо) знак に был частью слова. Здесь に (ни) — отдельная частица. Поставь её сразу после места. Получится いけに — к пруду. Само действие いく (идти) в этой фразе будет в конце. Кото провела пальцем по нарисованной дорожке.', next:'Попробовать самой' },
  { scene:'evening', title:'Пойду к пруду', text:'Собери ответ маме. Покажи, куда собирается Кото, и добавь действие.',
    rule:'ni', tokens:['いく','に','いけ'], answersInOrder:['いけ に いく'], hint:'Сначала いけ (пруд), сразу за ним に. В конце поставь いく (идти).',
    success:'Это уже целое предложение! Из разговора понятно, кто идёт, поэтому Кото может опустить «я».', next:'Открыть сообщение' },
  { scene:'phone', title:'Сообщение от Юи', chat:[['Юи','Нашла звезду?'],['Кото','Да! У краба вместо клешни.'],['Юи','В парке есть ещё одна. Какие планы на завтра?']],
    text:'Кото набрала «Пойду к пруду» и остановилась. Вдруг Юи решит, что она выходит прямо сейчас? Надо добавить одно слово из их первой переписки.', next:'Вспомнить слово' },
  { scene:'phone', title:'Какой день?', text:'Какое слово из первой переписки с Юи означает «завтра»?', card:'w:あした', answers:['した','あした','つき'], correct:1, hint:'Начни с あ. Без него получится «внизу».', next:'Добавить время' },
  { scene:'phone', title:'Когда и куда', text:'あした (завтра) можно поставить в начале фразы. После «завтра» частица не нужна. Оставь に рядом с местом, куда пойдёт Кото.', next:'Ответить Юи' },
  { scene:'phone', title:'Завтра пойду к пруду', chat:[['Юи','Какие планы на завтра?']], text:'Собери сообщение без переводов на карточках. Если запутаешься, открой подсказку.',
    rule:'time', hideGloss:true, tokens:['に','いく','あした','いけ'], answersInOrder:['あした いけ に いく','いけ に あした いく'], hint:'Начни с あした (завтра). Затем собери «к пруду» и добавь いく.',
    success:'Юи поняла, когда и куда ты пойдёшь.', next:'Прочитать ответ' },
  { scene:'phone', sent:true, title:'Два карандаша', chat:[['Юи','Я тоже приду! Захвачу карандаши.'],['Юи','И поищи завтра звезду под скамейкой. Только не подглядывай в атлас!']],
    text:'Кото положила в сумку альбом. Потом подумала и добавила два ластика. В прошлый раз Юи стёрла свой почти целиком, пока рисовала одну булочку.', next:'Закрыть альбом' },
  { scene:'evening', title:'Записка для Юи', text:'Кото переписала три подсказки в свою тетрадь. の связывает слова, に указывает цель движения, а いく завершает фразу. В дневнике можно посмотреть свои ответы и ещё раз собрать предложения.', next:'Открыть карту' },
];

const gloss = {
  'これ':'вот это','どこ':'где',
  'かみ':'бумага','ふうとう':'конверт','ください':'дайте, пожалуйста','としょかん':'библиотека',
  'いっしょに':'вместе','いきません':'не пойду', 'えき':'станция','まえ':'перед','きのう':'вчера','いきました':'ходила','みました':'посмотрела','みます':'смотрю', 'さんじ':'три часа','よじ':'четыре часа','こうどう':'актовый зал','きょうしつ':'класс', 'みせます':'покажу','みせません':'не покажу','よみません':'не буду читать','ありません':'нет вещи', 'かぎ':'ключ','あります':'есть · вещи, растения','います':'есть · люди, животные', 'まつり':'праздник','がっこう':'школа', 'はなび':'фейерверк', 'みせ':'лавка','で':'где?','うち':'дом', 'ごじ':'пять часов','いきます':'еду, иду', 'しゃしん':'фотография','おちゃ':'чай', 'を':'объект · о','かきます':'рисую','よみます':'читаю', 'さんぽ':'прогулка','えんぴつ':'карандаш', 'かばん':'сумка','べんとう':'обед с собой','かさ':'зонт', 'だれ':'кто', 'みず':'вода','ちず':'карта', 'たまご':'яйцо','りんご':'яблоко', 'わたし':'я','は':'тема · ва', 'ほん':'книга','そら':'небо', 'とり':'птица','はる':'весна','しろ':'белый','あお':'синий', 'か':'вопрос','はな':'цветы', 'あした':'завтра','はし':'мост','つき':'луна', 'こと':'Кото','です':'вежливо','ねこ':'кошка','すき':'нравится','が':'что нравится?','ほし':'звезда', 'やま':'гора', 'まち':'городок','うみ':'море','くも':'облако','と':'и', 'ふね':'лодка', 'かに':'краб', 'の':'связь', 'え':'рисунок', 'いけ':'пруд', 'に':'куда?', 'いく':'идти' };
const existence = tokens => tokens.includes('います') || tokens.includes('あります') || tokens.includes('ありません');
const exactTime = tokens => tokens.some(t=>['さんじ','よじ','ごじ','ろくじ'].includes(t));
const glossFor = (word,tokens) => word==='いきません' && tokens.includes('か') ? 'приглашение с か' : word==='が' && existence(tokens) ? 'кто или что есть?' : word==='に' && exactTime(tokens) ? 'во сколько?' : gloss[word];
function explain(tokens) {
  let rule;
  if (tokens.includes('どこ')) rule = 'Частица は читается «ва» и выделяет тему. После неё どこ значит «где», а ですか завершает вежливый вопрос.';
  else if (tokens.includes('ください')) rule = 'Сначала назови предмет. Частица を отмечает, что ты просишь, а ください делает просьбу вежливой.';
  else if (tokens.includes('いきません')) rule = (tokens.includes('に') ? 'Частица に отмечает место назначения. ' : 'いっしょに означает «вместе». ') + 'В конце いきませんか звучит как приглашение. Без か получилось бы «не пойду».';
  else if (tokens.includes('としょかん') && tokens.includes('いきました')) rule = 'После きのう частица не нужна. Частица に отмечает цель движения, а ました указывает на прошлое.';
  else if (tokens.includes('まえ')) rule = 'Частица の связывает ориентир с まえ. Получается место перед станцией.';
  else if (tokens.includes('えき') && tokens.includes('に')) rule = 'После станции に показывает, куда направляется человек. После слов «вчера» и «завтра» здесь частица не нужна. ' +
    (tokens.includes('きのう') ? 'Вчерашняя поездка уже состоялась, поэтому いきました.' : 'Слово あした задаёт будущее время. Для плана подходит いきます.');
  else if (tokens.includes('みました')) rule = 'Частица を отмечает то, на что смотрели. Для прошедшего времени у みます меняем ます на ました.';
  else if (tokens.includes('ありません')) rule = 'Частица が отмечает то, чего нет. В слове あります меняем ます на ません. Получается ありません.';
  else if (tokens.includes('で') && tokens.includes('みせます')) rule = 'Частица で показывает, где проходит показ. Перед を стоит то, что показывают. В конце ставим みせます.';
  else if (tokens.some(t=>['みせます','みせません','よみません'].includes(t))) rule =
    'Частица を (о) отмечает то, что читаем или показываем. ' +
    (tokens.at(-1).endsWith('ません') ? 'Окончание ません делает фразу отрицательной.' : 'Окончание ます оставляет фразу утвердительной.');
  else if (existence(tokens)) rule = 'Частица が отмечает того, кто здесь есть, или то, что здесь есть. ' +
    (tokens.includes('います') ? 'Для людей и животных выбираем います.' : 'Для предметов и растений выбираем あります.') +
    (tokens.includes('か') ? ' Частица か в конце превращает сообщение в вопрос.' : '');
  else if (tokens.includes('で')) rule = 'Частица で отмечает место действия, а を — то, что читаем или рисуем.';
  else if (tokens.includes('いきます')) rule = (exactTime(tokens)
    ? tokens[0]+' — '+gloss[tokens[0]]+'. Частица に после точного времени отвечает на вопрос «во сколько?».'
    : tokens[0]+' — '+gloss[tokens[0]]+'. Частица に показывает, куда направляемся.') + ' いきます — вежливая форма いく.' + (tokens.includes('か')?' В конце вопроса добавляем か.':'');
  else if (tokens.includes('しゃしん')) rule = tokens[0]+' — '+gloss[tokens[0]]+'. Частица の связывает это слово с しゃしん и уточняет, что изображено на снимке.';
  else if (tokens.includes('を')) rule = 'После того, что читаем или рисуем, ставим を (о). Затем идёт действие.' + (tokens.includes('か')?' Частица か после глагола превращает фразу в вопрос.':'');
  else if (tokens.includes('は')) {
    rule = 'Частица は после わたし показывает, о ком речь. Читаем её «ва». ';
    if (!tokens.includes('が')) rule += 'Дальше идут имя и вежливое です. Когда понятно, кто говорит, достаточно ことです。';
    else if (tokens.includes('はな')) rule += 'После темы ставим はな (цветы) и が. Первый знак слова はな читаем «ха».';
    else rule += 'После темы назови то, что нравится. Здесь это '+tokens[2]+' ('+gloss[tokens[2]]+'). За ним ставим が и すきです.';
  }
  else if (tokens.includes('の') && tokens.includes('ほん')) rule = 'Перед の стоит владелец, после — вещь. わたしの значит «мой» или «моя».';
  else if (tokens.includes('だれ') && tokens.includes('えんぴつ')) rule = 'だれの — чей. После の укажи предмет えんぴつ. В конце вопроса поставь ですか.';
  else if (tokens.includes('だれ') && tokens.includes('かさ')) rule = 'だれの спрашивает, кому принадлежит вещь. После の назови саму вещь かさ, затем добавь ですか.';
  else if (tokens.includes('だれ')) rule = 'だれ — кто. С частицей の спрашиваем о владельце. Предмет уже понятен, поэтому после だれの достаточно ですか.';
  else if (tokens.at(-1)==='か') rule = (tokens.includes('の')
    ? 'の соединяет два слова в подпись. Добавь です, чтобы сказать, что на рисунке.'
    : 'Перед が стоит то, что нравится. Сочетание すきです завершает утверждение.') +
    ' Частица か после です превращает его в вопрос. В ответе か убираем.';
  else if (tokens.includes('が')) rule = tokens.includes('と')
    ? 'と соединяет два названия. После всей пары ставим が, затем すきです — «мне нравится».'
    : 'Перед が назови то, что нравится. Заверши фразу вежливым すきです.';
  else if (tokens.includes('です')) rule = 'При знакомстве достаточно имени и です. Из ситуации уже понятно, что ты говоришь о себе.';
  else if (tokens.includes('に')) rule = 'に идёт сразу после места, куда направляется Кото. Действие いく стоит в конце.' +
    (tokens.includes('あした') ? ' Слово あした можно поставить перед местом или после に.' : '');
  else if (tokens.includes('と')) rule = 'と значит «и». Оно соединяет два равноправных названия.';
  else rule = 'В конце стоит え — рисунок. Слово перед の подсказывает, что на нём изображено.';
  return `<details class="parse"><summary>Как устроена фраза</summary>
    <div>${tokens.map(t=>`<span><b lang="ja">${t}</b><small>${glossFor(t,tokens)}</small></span>`).join('')}</div>
    <p>${rule}</p></details>`;
}

export function alternative(p, word, selected) {
  if (!p.pair && !p.particleChoice) return -1;
  return selected.findIndex(w => (w === 'の' && word === 'と') || (w === 'と' && word === 'の'));
}
export const tileCount = p => p.answersInOrder[0].split(' ').length;
export const practiceSets = progress => [
  { quest:'sentences', title:'Записка для Юи', drills:sentences.filter(p => p.rule) },
  { quest:'pond', title:'Звезда под скамейкой', drills:pond.filter(p => p.rule) },
  { quest:'bridgeTrip', title:'Кошка над мостом', drills:bridge.filter(p => p.rule) },
  { quest:'firstDay', title:'Один класс на троих', drills:firstDay.filter(p=>p.rule) },
  { quest:'speech', title:'Две строчки о себе', drills:speechPages(progress).filter(p=>p.rule) },
  { quest:'questions', title:'Один знак в конце', drills:questionPages(progress).filter(p=>p.rule) },
  { quest:'rain', title:'Сухая скамейка', drills:rain.filter(p=>p.rule) },
  { quest:'photo', title:'В окне трамвая', drills:tram.filter(p=>p.rule) },
  { quest:'book', title:'Чья это книга?', drills:book.filter(p=>p.rule) },
  { quest:'may', title:mayTitle, drills:mayDrills },
  { quest:'lunch', title:'Чужой обед', drills:lunch.filter(p=>p.rule) },
  { quest:'prints', title:'Фотография с закрытыми глазами', drills:prints.filter(p=>p.rule) },
  { quest:'covers', title:'Две похожие тетради', drills:covers.filter(p=>p.rule) },
  { quest:'milk', title:'За молоком', drills:milk.filter(p=>p.rule) },
  { quest:'parcel', title:'Коробка от бабушки', drills:parcel.filter(p=>p.rule) },
  { quest:'picnic', title:'Пикник у окна', drills:picnicPages(progress).filter(p=>p.rule) },
  { quest:'tanabata', title:'Полоска лицом внутрь', drills:tanabata.filter(p=>p.rule) },
  { quest:'bus', title:'На одну остановку раньше', drills:bus.filter(p=>p.rule) },
  { quest:'shore', title:'Домашнее задание у моря', drills:shore.filter(p=>p.rule) },
  { quest:'matsuri', title:'Салют со скамейки', drills:matsuriPages(progress).filter(p=>p.rule) },
  { quest:'window', title:'Место у окна', drills:windowPages.filter(p=>p.rule) },
  { quest:'blueKey', title:'Ключ на синем шнурке', drills:blueKey.filter(p=>p.rule) },
  { quest:'album', title:'У меня уже есть планы', drills:album.filter(p=>p.rule) },
  { quest:'onAir', title:'Пять минут тишины', drills:onAir.filter(p=>p.rule) },
  { quest:'arrival', title:'Одну остановку пешком', drills:arrival.filter(p=>p.rule) },
  { quest:'binding', title:'Бумага для одного экземпляра', drills:binding.filter(p=>p.rule) },
  { quest:'newYear', title:'Пока мама загадывает желание', drills:newYear.filter(p=>p.rule) },
  { quest:'christmas', title:'Под светящимися звёздами', drills:christmas.filter(p=>p.rule) },
];
export function mistake(p, tokens) {
  if (p.answersInOrder.includes(tokens.join(' '))) return '';
  if (p.rule.startsWith('newYear') || p.rule.startsWith('snow') || p.rule.startsWith('binding') || p.rule.startsWith('arrival') || p.rule.startsWith('air') || p.rule.startsWith('album') || existence(p.tokens) || p.rule.startsWith('fair') || p.rule.startsWith('window')) return p.hint;
  if (p.tokens.includes('いきます') || p.rule==='busView' || p.rule==='wishPhoto') return p.hint;
  if (p.rule==='myBook') return 'Сначала владелец わたし, затем の и сама вещь.';
  if (p.tokens.includes('を')) return p.hint;
  if (p.tokens.includes('は')) {
    if (tokens[0]!=='わたし' || tokens[1]!=='は') return 'Начни с темы わたし и сразу поставь после неё частицу は (ва).';
    return p.tokens.includes('が') ? 'После темы назови то, что нравится, затем поставь が. Закончи сочетанием すきです.' : 'После темы назови имя, затем поставь です.';
  }
  if (p.tokens.includes('か')) {
    if (tokens.at(-1) !== 'か') return 'Проверь, что получился вопрос. Последней поставь か.';
    if (tokens.at(-2) !== 'です') return 'В конце вопроса нужны две карточки подряд — です и か.';
    if (p.tokens.includes('が')) {
      if (tokens[1] !== 'が') return 'Поставь が сразу после того, что нравится. Она нужна и в вопросе.';
      return 'Сначала назови то, что нравится. Поставь すき перед ですか.';
    }
    if (p.rule==='parcelWhose') return 'Начни с だれの, затем назови карандаш えんぴつ.';
    if (p.rule==='milkWhose') return 'Начни с だれの, затем назови зонт かさ.';
    if (p.rule==='coversWhose') return 'Начни с だれ и поставь の сразу после него.';
    return 'Сначала собери подпись. Между предметом и рисунком え поставь の. Затем добавь ですか.';
  }
  if (p.particleChoice && tokens.includes('と')) return 'と перечисляет два предмета. Нужен рисунок одного предмета. Нажми на の, чтобы заменить と.';
  if (p.tokens.includes('です')) {
    if (p.tokens.includes('こと')) return 'Назови себя. Сначала имя, потом です.';
    if (tokens.at(-1) !== 'です' || tokens.at(-2) !== 'すき') return 'Проверь конец фразы. Сначала すき, затем です.';
    if (tokens.at(-3) !== 'が') return 'Поставь が перед すき. Оно отмечает то, что нравится.';
    if (!p.tokens.includes('と')) return 'Поставь が сразу после того, что нравится.';
    if (tokens[1] !== 'と') return 'Поставь と между двумя названиями.';
    return 'Сверь порядок слов с рисунками. Сначала море, затем звёзды.';
  }
  if (p.pair) {
    if (tokens.includes('の')) return 'Нужно перечислить два предмета. Нажми на と («и»), чтобы заменить の. Поставь と между названиями.';
    if (tokens[1] !== 'と') return 'Поставь と между двумя названиями.';
    return 'Так тоже можно сказать, но в подписи нужен другой порядок. Начни с ' + p.answersInOrder[0].split(' ')[0] + '.';
  }
  if (p.label) return tokens[1] !== 'の' ? 'Поставь の между двумя словами.' : 'Сейчас в конце стоит название того, что нарисовали. Поставь え (рисунок) в конец.';
  if (tokens.at(-1) !== 'いく') return 'Какая карточка обозначает действие? Перенеси её в конец.';
  return 'Поставь に сразу после места, к которому идёт Кото.';
}

export function puzzle(p, selected, solved, drills) {
  const size = tileCount(p);
  const tile = (word, remove) => `<button class="tile" data-tile="${word}" ${!remove && selected.length === size && alternative(p, word, selected) < 0 ? 'disabled' : ''} aria-label="${remove ? 'Убрать' : alternative(p, word, selected) >= 0 ? 'Заменить частицу на' : 'Добавить'} ${word}"><span lang="ja">${word}</span>${remove || p.hideGloss ? '' : '<small>'+glossFor(word,p.tokens)+'</small>'}</button>`;
  return `<div class="puzzle"><small>Сборка · ${drills.indexOf(p)+1} из ${drills.length}</small>
    ${solved ? `<div class="assembled" lang="ja">${selected.join('')}${p.label ? '' : '。'}</div><p>${p.success}</p>${explain(selected)}` :
    `<div class="slots">${selected.map(w=>tile(w,true)).join('')}${'<span>·</span>'.repeat(size-selected.length)}</div>
     <div class="bank">${p.tokens.filter(w=>!selected.includes(w)).map(w=>tile(w,false)).join('')}</div>
     <small>Нажми на карточку, чтобы добавить или убрать её.</small>
     <div class="tools"><button class="secondary" data-build="reset">Заново</button><button class="secondary" data-build="hint">Подсказка</button></div>
     <button class="primary" data-build="check" ${selected.length === size ? '' : 'disabled'}>Проверить</button>`}</div>`;
}

export function grammarNotes(progress) {
  return practiceSets(progress).map(({quest,title,drills}) => {
    const entries = drills.filter(p => progress.grammar[p.rule]);
    if (!entries.length) return '';
    return `<section class="panel padded"><h2>Фразы · ${title}</h2>${entries.map(p=>
      `<div><strong lang="ja">${progress.grammar[p.rule].phrase.replaceAll(' ','')}${p.label?'':'。'}</strong> ${clipButton(progress.grammar[p.rule].phrase.replaceAll(' ','')+(progress.grammar[p.rule].phrase.endsWith(' か')?'？':''),true)} — ${p.translation || p.title}
      <br><small>${progress.grammar[p.rule].help ? 'С помощью · стоит повторить' : 'Самостоятельно'}</small>${explain(progress.grammar[p.rule].phrase.split(' '))}</div>`).join('')}
      ${progress.quests.includes(quest) ? `<button class="secondary" data-replay="${quest}">Собрать фразы ещё раз</button>` : ''}</section>`;
  }).join('');
}
