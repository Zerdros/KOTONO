import { speechPages } from './speech.js';
import { firstDay } from './firstDay.js';
import { bridge } from './bridge.js';
import { pond } from './pond.js';

// Each exercise uses only words taught before the borrowed atlas.
export const sentences = [
  { scene:'evening', title:'Звезда на полях', text:'Кото приложила голубую закладку к карте бухты. Из-под неё выглянул нарисованный краб. Вместо одной клешни у него была звезда. «Юи точно видела его раньше!»', next:'Достать карандаши' },
  { scene:'atlas', title:'Краб со звездой', text:'Кото срисовала краба на обороте чека, рядом с булочками в кедах. Как подписать рисунок по-японски? В магазине Юи уже показывала такой фокус с кошкой.', next:'Вспомнить подпись', pause:'Можно освежить в памяти три карточки.' },
  { scene:'atlas', title:'Рисунок краба', text:'Вспомни ねこのえ — рисунок кошки. Частица の (но) связывает два слова. Сначала укажи, кого нарисовали, а в конце назови сам предмет.',
    rule:'no', label:true, tokens:['え','かに','の'], answersInOrder:['かに の え'], hint:'Начни с かに (краб). Между ним и え (рисунок) поставь の.',
    success:'Получилась подпись к рисунку. В обычной записи пробелы между словами исчезают.', next:'Показать маме' },
  { scene:'evening', title:'Ещё один рисунок', text:'Мама узнала краба сразу. «А где рыбки, про которых ты мне рассказывала?» Кото перелистала альбом. Точно! В парке они с Юи так увлеклись зонтом, что забыли нарисовать рыбок.', next:'Найти пруд на карте' },
  { scene:'evening', title:'Одного слова мало', text:'«Завтра пойдёшь рисовать?» — «いく。 Пойду!» Мама улыбнулась. «А куда?» Кото нашла на своей первой карте маленькое синее пятно. Пруд — いけ. А как сказать «к пруду»?', next:'Узнать про に' },
  { scene:'evening', title:'Куда идём?', text:'Поставь に (ни) сразу после места. Получится いけに — к пруду. Само действие いく (идти) в этой фразе будет в конце. Кото провела пальцем по нарисованной дорожке.', next:'Попробовать самой' },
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

const gloss = { 'こと':'Кото','です':'вежливо','ねこ':'кошка','すき':'нравится','が':'что нравится?','ほし':'звезда', 'やま':'гора', 'まち':'городок','うみ':'море','くも':'облако','と':'и', 'ふね':'лодка', 'かに':'краб', 'の':'связь', 'え':'рисунок', 'いけ':'пруд', 'に':'куда?', 'いく':'идти' };
export function alternative(p, word, selected) {
  if (!p.pair) return -1;
  return selected.findIndex(w => (w === 'の' && word === 'と') || (w === 'と' && word === 'の'));
}
export const tileCount = p => p.answersInOrder[0].split(' ').length;
export const practiceSets = progress => [
  { quest:'sentences', title:'Записка для Юи', drills:sentences.filter(p => p.rule) },
  { quest:'pond', title:'Звезда под скамейкой', drills:pond.filter(p => p.rule) },
  { quest:'bridgeTrip', title:'Кошка над мостом', drills:bridge.filter(p => p.rule) },
  { quest:'firstDay', title:'Один класс на троих', drills:firstDay.filter(p=>p.rule) },
  { quest:'speech', title:'Две строчки о себе', drills:speechPages(progress).filter(p=>p.rule) },
];
export function mistake(p, tokens) {
  if (p.answersInOrder.includes(tokens.join(' '))) return '';
  if (p.tokens.includes('です')) {
    if (p.tokens.includes('こと')) return 'Назови себя. Сначала имя, потом です.';
    if (tokens.at(-1) !== 'です' || tokens.at(-2) !== 'すき') return 'Проверь конец фразы. Сначала すき, затем です.';
    if (tokens.at(-3) !== 'が') return 'Поставь が перед すき. Оно отмечает то, что нравится.';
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
  const tile = (word, remove) => `<button class="tile" data-tile="${word}" ${!remove && selected.length === size && alternative(p, word, selected) < 0 ? 'disabled' : ''} aria-label="${remove ? 'Убрать' : alternative(p, word, selected) >= 0 ? 'Заменить частицу на' : 'Добавить'} ${word}"><span lang="ja">${word}</span>${remove || p.hideGloss ? '' : '<small>'+gloss[word]+'</small>'}</button>`;
  return `<div class="puzzle"><small>Сборка · ${drills.indexOf(p)+1} из ${drills.length}</small>
    ${solved ? `<div class="assembled" lang="ja">${selected.join('')}${p.label ? '' : '。'}</div><p>${p.success}</p>` :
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
      `<div><strong lang="ja">${progress.grammar[p.rule].phrase.replaceAll(' ','')}${p.label?'':'。'}</strong> — ${p.title}
      <br><small>${progress.grammar[p.rule].help ? 'С помощью · стоит повторить' : 'Самостоятельно'}</small></div>`).join('')}
      ${progress.quests.includes(quest) ? `<button class="secondary" data-replay="${quest}">Собрать фразы ещё раз</button>` : ''}</section>`;
  }).join('');
}
