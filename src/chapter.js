import { fitStory } from './fit.js';
import { playClip, stopClip, examples, clipButton, studyButton, listeningCard, listeningText } from './voice.js';
import { newYear, vowelStrip } from './newYear.js';
import { christmas, winterId, winterArt, winterReport } from './christmas.js';
import { binding, boundBook, wishStrip, calendarBoots } from './binding.js';
import { arrival, arrivalScene, routeSlip } from './arrival.js';
import { onAir, fairScene, fairMap, tramNote } from './onAir.js';
import { album, albumScene } from './album.js';
import { blueKey } from './blueKey.js';
import { reflection as windowPages } from './reflection.js';
import { matsuriPages } from './matsuri.js';
import { shore } from './shore.js';
import { bus, busProps } from './bus.js';
import { tanabata, festivalTask } from './tanabata.js';
import { picnic, picnicPages, order, sequenceButtons } from './picnic.js';
import { parcel, photos } from './parcel.js';
import { milk } from './milk.js';
import { covers } from './covers.js';
import { prints } from './prints.js';
import { lunch } from './lunch.js';
import { routeMap, mayPages, mayReport, mayTitle } from './may.js';
import { book, bookplate } from './book.js';
import { tram, reflection, stars } from './tram.js';
import { rain } from './rain.js';
import { questionPages, compareQuestions } from './questions.js';
import { speechPages, speechCard, souvenir, sketches } from './speech.js';
import { firstDay, introduction } from './firstDay.js';
import { guests } from './people.js';
import { bridge } from './bridge.js';
import { pond, clues } from './pond.js';
import { sentences, mistake, puzzle, tileCount, alternative } from './grammar.js';
import { examPages, examResult } from './exam.js';
import { library } from './library.js';
import { lessons } from './data.js';
import { evening, groceries } from './days.js';
import { cardId, dueCards, grade, introduce } from './memory.js';
import { umbrella } from './umbrella.js';
import { stage } from './actors.js';
import { picture, petals } from './art.js';
import { finishQuest, finishLesson, saveProgress } from './state.js';

const scenes = {
  library: 'Городская библиотека · Читальный зал',
  atlas: 'У окна · Морской атлас',
  park: 'Парк у пруда',
  kitchen: '18:15 · Кухня',
  phone: '20:40 · Комната Кото',
  grocery: '09:00 · Продуктовый магазин',
  checkout: '09:25 · У кассы',
  morning: 'День 2 · Утро',
  town: 'У трамвайной остановки',
  meeting: 'Под сакурой',
  hill: 'Дорога к школе',
  return: 'Дорога обратно к морю',
  home: '08:10 · Комната Кото',
  desk: '10:20 · У письменного стола',
  evening: '17:40 · Комната Кото',
};
const pages = [];
let scene = 'home';
function page(title, text, next, extra = {}) {
  pages.push({ scene, title, text, next, ...(['Мама','Знакомые звёздочки','Снова дома'].includes(title) ? {guests:[7]} : {}), ...extra });
}
function ask(card, title, text, answers, correct, hint) {
  page(title, text, 'Дальше', { card, answers, correct, hint });
}
function sign(kana, sound, explanation) {
  page('Знак ' + kana, explanation, 'Запомнила', { kana, sound });
}
function word(kana, reading, meaning, text) {
  page(meaning, text, 'Дальше', { word: kana, reading });
}

page('Чужой потолок', 'Кото открыла глаза. Где светящиеся звёздочки над кроватью? Она уже потянулась за выключателем слева и нащупала холодную стену. Ах да. Они же вчера переехали.', 'Раздвинуть шторы');
page('За неделю до школы', '«Я Кото. Вчера мы с мамой приехали в этот городок у моря. Ровно через неделю я иду в старшую школу. Надо бы узнать, где она… Но сначала — где мои тапочки?»', 'Заглянуть под кровать');
page('Мама', '«Один тапочек у меня на кухне! Кото, поможешь разобрать коробки в своей комнате? Найди, пожалуйста, синий альбом с рисунками. Я хочу кое-что повесить над твоим столом».', 'Открыть первую коробку');
page('Маленькая Кото', 'Вместо альбома внутри плюшевый заяц и стопка карточек. «Мам, это я нарисовала?» — «Да! Я подписывала картинки, а ты читала. Попробуешь ещё раз?»', 'Перевернуть карточку');
page('Как читать карточки', 'Вместе с Кото начнём с хираганы. Это одна из японских азбук. На первых карточках каждому знаку соответствует один гласный звук. Читай слева направо. Под знаком есть две подсказки для одного звука — русскими и латинскими буквами. Нажми «Послушать знак» и повтори звук вслух.', 'Рассмотреть первый знак');
sign('い', 'и · i', 'Две отдельные черты. Произнеси короткое «и». Латинская i под знаком тоже обозначает этот звук.');
ask('k:い', 'Две черты', 'Как звучит い?', ['а', 'и', 'о'], 1, 'Посмотри на две черты. Это «и».');
sign('え', 'э · e', 'Короткий штрих сверху и длинная линия с изгибом внизу. Звук близок к русскому «э».');
ask('k:え', 'Найди «э»', 'Какой знак нарисован с коротким штрихом наверху?', ['え', 'い'], 0, 'У い две черты стоят рядом. Выбери другой знак.');
word('いえ', 'и-э · ie', 'Дом', 'На карточке дом с круглым окошком. Под ним い — «и» и え — «э». Произнеси оба звука подряд, не сливая их в один.');
ask('w:いえ', 'Дом с круглым окном', 'Какую подпись положить к картинке дома?', ['え', 'いえ', 'い'], 1, 'Начни с «и» и добавь «э».');
word('え', 'э · e', 'Рисунок', '«А вот и подсказка!» На одной из коробок всего один знак. Сам по себе え может означать «рисунок».');
ask('w:え', 'Коробка с рисунками', 'Какую коробку открыть, чтобы найти альбом?', ['いえ', 'え'], 1, 'Нужен один знак. Два знака いえ означают «дом».');
scene = 'desk';
page('Три альбома', 'В коробке три одинаковых свёртка из старых газет. На каждом бумажная полоска. «Мам, а какой из них синий?» — «Я подписала цвет. Поищи карточку с морем!»', 'Достать карточку с морем');
sign('あ', 'а · a', 'Произнеси «а». Заметь, как длинная черта проходит через петлю внизу.');
ask('k:あ', 'Первый звук', 'Как читается あ?', ['и', 'э', 'а'], 2, 'Вспомни первый звук слова «альбом».');
sign('お', 'о · o', 'Это «о». Сравни с あ. У お справа вверху есть отдельная маленькая черта.');
ask('k:お', 'Найди «о»', 'У какого знака отдельная черта справа вверху?', ['あ', 'お', 'え'], 1, 'У お маленькая черта справа, у え — над знаком.');
word('あお', 'а-о · ao', 'Синий цвет', 'Кото проводит пальцем по подписи под морем. Сначала あ — «а», потом お — «о». Вместе получается название синего цвета.');
ask('w:あお', 'Синий альбом', 'Какой свёрток развернуть?', ['いえ', 'え', 'あお'], 2, 'На нужной полоске написано «а-о».');
page('Знакомые звёздочки', 'Из синего альбома на колени Кото посыпались звёздочки с потолка старой комнаты. «Ты их сохранила!» Мама улыбнулась. «И рамку тоже. Посмотри, я положила записку в альбом».', 'Прочитать записку');
sign('う', 'у · u', 'Последний новый знак сегодня. Звук близок к «у». Произнеси его, почти не округляя губы.');
ask('k:う', 'На записке', 'Как читается う?', ['у', 'о', 'э'], 0, 'Вспомни «у» без сильного округления губ.');
word('うえ', 'у-э · ue', 'Верх, наверху', 'Рядом с рисунком шкафа мама написала うえ. Ты уже знаешь второй знак по слову «дом». Прочитай оба звука подряд.');
ask('w:うえ', 'Найди рамку', 'Где искать рамку, если рядом со шкафом написано うえ?', ['В нижнем ящике', 'На верхней полке', 'Под шкафом'], 1, 'У-э означает «верх». Посмотри повыше.');
scene = 'evening';
page('Место над столом', 'Мама помогла достать рамку. В альбоме нашлись два рисунка — старый дом с круглым окном и море, которое Кото когда-то видела во сне. «Выбирай, какой повесим».', 'Выбрать рисунок', { choice: ['Дом с круглым окном', 'Синее море'] });
page('Последняя коробка', '«Давай сложим карточки в конверт, — предложила мама. — Я буду называть слова, а ты найди подписи». Если захочешь освежить память, открой тетрадь.', 'Разложить карточки');
ask('w:いえ', 'Мама', '«Где у нас дом?»', ['あお', 'うえ', 'いえ'], 2, 'И-э. Две черты, затем знак с изгибом.');
ask('w:あお', 'Мама', '«А какой цвет у альбома?»', ['あお', 'うえ', 'いえ'], 0, 'Синий цвет читается «а-о».');
ask('w:うえ', 'Кото', '«А теперь я сама прочту うえ!»', ['и-э', 'у-э', 'а-о'], 1, 'Первый знак う читается «у».');
ask('w:え', 'Последняя карточка', 'На рисунке может быть что угодно. Как написать само слово «рисунок»?', ['いえ', 'え', 'あお'], 1, 'Для «рисунка» нужен один знак — «э».');
page('Снова дома', 'Вечером Кото выключила свет. Над кроватью одна за другой проступили зелёные звёздочки. Мама заглянула в комнату. «Ну как?» — «Теперь я точно знаю, где проснусь завтра».', 'Закончить день');
page('Первый день дома', 'Коробки разобраны, рисунок висит над столом. Ты познакомилась с пятью знаками и прочитала четыре слова. Они останутся в дневнике.', 'Открыть город');
const chapterLength = pages.length;

scene = 'morning';
page('Шесть дней до школы', 'За окном звякнул трамвай. Кото сунула вчерашние карточки в карман. «Мам, я до набережной! Хочу хоть раз увидеть, куда он уезжает».', 'Спуститься к морю');
scene = 'town';
page('На пустой скамейке', 'Трамвай уже скрылся за поворотом. На скамейке остался маленький альбом с наклейкой в виде рыбки. Ветер перелистывал страницы.', 'Поднять альбом');
ask('w:あお', 'Знакомый цвет', 'Обложка цвета неба. Вспомни, как подписать синий цвет.', ['いえ','あお','うえ'], 1, 'Произнеси «а-о». Найди сначала あ, потом お.');
page('Кто-то ищет альбом', 'За углом послышалось: «Где же я его оставила?» Кото обернулась. Две дорожки вели от остановки. На открытой странице — рисунок дерева и красной скамейки.', 'Прочитать подписи');
sign('か','ка · ka','К знакомому «а» добавился звук «к». Вместе — «ка». В хирагане для этого сочетания нужен всего один знак.');
ask('k:か', 'Первый слог', 'Как прочитать か?', ['а','ко','ка'], 2, 'Произнеси «к» и сразу «а».');
word('あか','а-ка · aka','Красный цвет','На полях две подписи. У синей полоски — あお, у красной — あか. Они начинаются одинаково. Сравни последние знаки.');
ask('w:あか', 'Выбери дорожку', 'Какая подпись у красной скамейки на рисунке?', ['あか','あお'], 0, 'Оба слова начинаются с あ. Для красного нужен слог «ка».');
sign('き','ки · ki','Теперь соедини «к» и «и». Получится «ки». У знака две короткие поперечные черты.');
word('き','ки · ki','Дерево','Под цветущей сакурой всего один знак. Как и вчерашнее え — «рисунок», он сам может быть целым словом.');
ask('w:き', 'Рядом со скамейкой', 'Что искать рядом с красной скамейкой, если подпись — き?', ['Дом','Дерево','Рисунок'], 1, 'Ки — дерево. Посмотри, откуда летят лепестки.');
page('Под сакурой', 'Девочка с розовой лентой заглядывала под скамейку. Кото трижды прошла мимо, репетируя первую фразу. Наконец решилась подойти. «Ты что-то потеряла?» — «Альбом! Синий, с красной рыбкой в уголке!»', 'Вернуть альбом');
scene = 'meeting';
page('Юи', '«Спасибо! Я Юи. Если бы ты знала, сколько остановок я уже обежала!» — «А я Кото. Мы только переехали. Ты рисуешь все скамейки в городе?»', 'Заглянуть в альбом');
page('Секретный путеводитель', '«Только те, где удобно есть булочки! А вообще я рисую дорогу до старшей школы. Боюсь заблудиться в первый день». Кото рассмеялась: «И я! Покажешь?»', 'Пойти вместе', { pause: 'Перед подъёмом к школе можно повторить карточки.' });
scene = 'hill';
sign('く','ку · ku','Дорожка делает резкий поворот. Юи обводит его на карте. Похож на く! Произнеси «ку», слегка расслабив губы.');
ask('k:く', 'У поворота','Какой знак читается «ку»?', ['き','か','く'], 2, 'Ищи знак в форме уголка.');
word('いく','и-ку · iku','Идти','Юи добавляет стрелку к школе. Под ней いく. «Пойдёшь со мной?» — «いく。 Пойду!» В разговоре с подругой хватит одного глагола. И так понятно, кто пойдёт.');
ask('w:いく', 'Стрелка на карте','Прочитай いく.', ['и-ку','ки-ку','и-ка'], 0, 'Сначала гласная い, затем уголок く.');
sign('け','кэ · ke','Соедини «к» и «э». Получается «кэ». Слева у け отдельная длинная черта, справа две пересекаются.');
ask('k:け', 'Четвёртый слог','Как читается け?', ['ку','кэ','ки'], 1, 'Вспомни гласную え и добавь перед ней «к».');
word('いけ','и-кэ · ike','Пруд','За поворотом блестит вода. «Здесь я всегда останавливаюсь посмотреть на рыбок». Сравни いく — идти и いけ — пруд.');
ask('w:いけ', 'Рыбка на обложке','Юи срисовала её в этом пруду. Найди подпись «пруд».', ['いく','いえ','いけ'], 2, 'Последний слог — «кэ», け.');
scene = 'return';
sign('こ','ко · ko','Две короткие линии. «Ко» — первый слог имени Кото! Теперь у каждой из пяти гласных есть пара со звуком «к».');
ask('k:こ', 'Имя Кото','С какого знака начинается имя Кото?', ['こ','か','き'], 0, 'Произнеси «ко». Ищи две линии одна над другой.');
word('こえ','ко-э · koe','Голос','У школьных ворот девочки повернули к морю. «Если бы я не услышала твой голос, до сих пор искала бы альбом», — сказала Юи. Сначала こ, затем знакомое え.');
ask('w:こえ', 'Услышать голос','Как прочитать こえ?', ['ка-э','ко-э','ко-и'], 1, 'Первый слог как в имени Кото, второй звучит как «э».');
page('Вторая страница', 'В углу Юи рисует лицо Кото и подписывает его かお — ка-о. Затем отрывает чистый лист. «Давай я нарисую тебе дорогу, а ты подпишешь места. Проверим, сможем ли мы дойти без подсказок!»', 'Взять карандаш', { word: 'かお', meaning: 'Лицо', reading: 'ка-о · kao' });
ask('w:いえ', 'Начало пути','С чего началась прогулка? Найди слово «дом».', ['いえ','いけ','いく'], 0, 'И-э. Здесь обе буквы обозначают гласные.');
ask('w:き', 'У остановки','Подпиши дерево рядом с красной скамейкой.', ['け','こ','き'], 2, 'Дерево — «ки».');
ask('w:いけ', 'За поворотом','Что нарисовать рядом со словом いけ?', ['Стрелку','Пруд','Дом'], 1, 'И-кэ. Здесь Юи рисовала рыбку.');
ask('w:いく', 'Последний штрих','Какая подпись означает «идти»?', ['いく','こえ','あか'], 0, 'В конце знак в форме поворота дороги.');
page('До завтра, Кото!', 'Юи подрисовала у скамейки две крошечные фигурки. «Завтра в десять здесь же? Принесу булочки». Кото сложила карту в карман. Теперь в городе было кому сказать «до завтра».', 'Сохранить карту');
page('Новая подруга', 'Юи отметила на карте свой дом. «Заходи в гости!» В тетради теперь весь ряд か・き・く・け・こ.', 'Открыть город', { pause:'Прочитай знак и две подписи Юи по памяти.', recall:['k:き','かお','こえ'] });

export const chapters = [
  { title: 'Первое утро дома', key: 'page', quest: 'chapter', lesson: 'a', pages: pages.slice(0, chapterLength) },
  { title: 'Альбом у моря', key: 'walkPage', quest: 'walk', lesson: 'ka', pages: pages.slice(chapterLength) },
  { title: 'Красный зонт', key: 'umbrellaPage', quest: 'umbrella', lesson: 'sa', pages: umbrella() },
  { title: 'До завтра', key: 'eveningPage', quest: 'evening', lesson: 'ta', pages: evening() },
  { title: 'Список покупок', key: 'groceryPage', quest: 'groceries', lesson: 'na', pages: groceries() },
];
const studied = chapters.flatMap(c => c.pages);
chapters.push(
  { title: 'Вперемешку', key:'examPage', quest:'exam', topic:'Контрольная по хирагане', pages: examPages(studied, 1) },
  { title: 'Атлас у окна', key:'libraryPage', quest:'atlas', topic:'Новые слова', pages: library() },
  { title: 'Записка для Юи', key:'sentencePage', quest:'sentences', topic:'Первые предложения', pages: sentences },
  { title: 'Звезда под скамейкой', key:'pondPage', quest:'pond', lesson:'ha', pages: pond },
  { title: 'Кошка над мостом', key:'bridgePage', quest:'bridgeTrip', lesson:'ma', pages: bridge },
  { title:'Один класс на троих', key:'firstDayPage', quest:'firstDay', lesson:'ya', pages:firstDay },
  { title:'Две строчки о себе', key:'speechPage', quest:'speech', topic:'Знакомство · Грамматика', pages:speechPages({}), personalize:speechPages },
  { title:'Один знак в конце', key:'questionsPage', quest:'questions', topic:'Вопросы с か', pages:questionPages({}), personalize:questionPages },
  { title:'Сухая скамейка', key:'rainPage', quest:'rain', lesson:'ra', pages:rain },
  { title:'В окне трамвая', key:'tramPage', quest:'photo', lesson:'wa', pages:tram },
  { title:'Чья это книга?', key:'bookPage', quest:'book', topic:'Тема высказывания · は', pages:book },
);
export const topic = c => c.topic || lessons.find(l => l.id === c.lesson).title;
const april = chapters.flatMap(c=>c.pages);
const maySection = progress => mayPages(april,{...progress.may,star:progress.star});
chapters.push({title:mayTitle,key:'mayPage',quest:'may',topic:'Контрольная · 46 знаков',pages:mayPages(april,{seed:1})});
chapters.push({title:'Чужой обед',key:'lunchPage',quest:'lunch',lesson:'ga',pages:lunch});
chapters.push({title:'Фотография с закрытыми глазами',key:'printsPage',quest:'prints',lesson:'za',pages:prints});
chapters.push({title:'Две похожие тетради',key:'coversPage',quest:'covers',lesson:'da',pages:covers});
chapters.push({title:'За молоком',key:'milkPage',quest:'milk',lesson:'ba',pages:milk});
chapters.push({title:'Коробка от бабушки',key:'parcelPage',quest:'parcel',lesson:'pa',pages:parcel});
chapters.push({title:'Пикник у окна',key:'picnicPage',quest:'picnic',topic:'Частица を · Действия',pages:picnic,personalize:picnicPages});
chapters.push({title:'Полоска лицом внутрь',key:'tanabataPage',quest:'tanabata',topic:'Маленькие ゃ・ゅ・ょ',pages:tanabata});
chapters.push({title:'На одну остановку раньше',key:'busPage',quest:'bus',topic:'Часы · Частица に',pages:bus});
chapters.push({title:'Домашнее задание у моря',key:'shorePage',quest:'shore',topic:'Где и куда · で и に',pages:shore});
chapters.push({title:'Салют со скамейки',key:'matsuriPage',quest:'matsuri',topic:'Маленькая っ · Ритм',pages:matsuriPages({}),personalize:matsuriPages});
chapters.push({title:'Место у окна',key:'windowPage',quest:'window',topic:'Долгие гласные · きょう и がっこう',pages:windowPages});
chapters.push({title:'Ключ на синем шнурке',key:'blueKeyPage',quest:'blueKey',topic:'Кто и что есть · います и あります',pages:blueKey});
chapters.push({title:'У меня уже есть планы',key:'albumPage',quest:'album',topic:'Вежливое отрицание · ません',pages:album});
chapters.push({title:'Пять минут тишины',key:'airPage',quest:'onAir',topic:'На слух · Время и место',pages:onAir});
chapters.push({title:'Одну остановку пешком',key:'arrivalPage',quest:'arrival',topic:'Вчера и завтра · ました',pages:arrival});
chapters.push({title:'Бумага для одного экземпляра',key:'bindingPage',quest:'binding',topic:'Просьба и приглашение · をください и ませんか',pages:binding});
chapters.push({title:'Под светящимися звёздами',key:'christmasPage',quest:'christmas',topic:'Хирагана · Рождественская проверка',pages:christmas});
chapters.push({title:'Пока мама загадывает желание',key:'newYearPage',quest:'newYear',topic:'Катакана · ア・イ・ウ・エ・オ',pages:newYear});
const counting = [['いち','ити'],['に','ни'],['さん','сан'],['よん','ён'],['ご','го'],['ろく','року'],['なな','нана'],['はち','хати'],['きゅう','кюу'],['じゅう','дзюу']];
function numberCards(pair) {
  const offset=(pair-1)*2;
  return '<div class="phrase-list">'+counting.slice(offset,offset+2).map(([ja,reading],i)=>
    `<button class="listen" data-listen="${ja}">${offset+i+1} · <span lang="ja">${ja}</span> · ${reading} ▶</button>`).join('')+'</div>';
}
const aprilDays = [1,2,3,3,4,4,5,5,6,7,8,8,9];
const script = chapters.flatMap(c => c.pages);
const vocabulary = new Map(script.filter(p => p.word).map(p=>['w:'+p.word,p]));
// The map points to the next scene, even when two chapters share a day.
export function storyDay(progress) {
  const index = activeChapter(progress);
  if (index < 0) return chapters.at(-1).pages.at(-1).day;
  const section = chapters[index];
  return section.pages[Math.min(progress[section.key],section.pages.length-1)].day ?? aprilDays[index];
}

export const activeChapter = progress => chapters.findIndex((c,i) =>
  i === 0 ? !progress.storyDone : !progress.quests.includes(c.quest));
const startOf = number => chapters.slice(0,number).reduce((sum,c) => sum + c.pages.length, 0);

export function seenPages(progress) {
  const current = activeChapter(progress);
  const end = current < 0 ? script.length : startOf(current) + Math.min(progress[chapters[current].key], chapters[current].pages.length - 1);
  return script.slice(0, Math.max(end, progress.furthest) + 1);
}

function pageCard(p) {
  if (p.kana) return [p.kana, p.sound];
  if (p.word) return [p.word, p.reading, p.meaning || p.title];
}

export function notebook(progress) {
  return seenPages(progress).map(p => {
    if (p.kana) return p.kana + ' — ' + p.sound;
    if (p.word) return picture(p.word) + p.word + ' · ' + p.reading + ' — ' + (p.meaning || p.title).toLowerCase();
    return '';
  }).filter(Boolean).join('<br>');
}

export function mayMistakes(progress) {
  if (!progress.quests.includes('may') || !progress.may) return [];
  return maySection(progress).filter(p=>p.card && Number.isInteger(progress.may.first[p.card]) &&
    progress.may.first[p.card]!==p.correct).map(p=>p.card);
}
export function savedMay(progress) {
  if (!progress.quests.includes('may') || !progress.may) return '';
  return '<section class="panel padded"><h2>3 мая · '+mayTitle+'</h2>'+mayReport(maySection(progress),progress.may)+'</section>';
}

export function examMistakes(progress) {
  if (!progress.quests.includes('exam') || progress.exam?.picks.length !== 20) return [];
  return examPages(studied, progress.exam.seed)
    .filter((p,i) => p.answers && progress.exam.picks[i-1] !== p.correct)
    .map(p => p.card);
}

export function savedExam(progress) {
  if (!progress.quests.includes('exam') || progress.exam?.picks.length !== 20) return '';
  return '<section class="panel padded"><h2>Контрольная по хирагане</h2>' +
    examResult(examPages(studied, progress.exam.seed), progress.exam.picks) + '</section>';
}

export function chapter(app, progress, onFinish, onMenu, preview = false, replay = null) {
  let warning = '';
  function persist() {
    warning = preview || saveProgress(progress) ? '' : 'Сохранение недоступно. Прогресс останется только до закрытия страницы.';
  }
  const current = replay ? chapters.findIndex(c => c.quest === replay) : activeChapter(progress);
  if (current < 0) return onFinish();
  const { key, title, lesson, quest, pages, personalize } = chapters[current];
  const may = quest==='may' && !replay;
  if (may && !progress.may) {
    progress.may={seed:Math.floor(Math.random()*4294967296),first:{}};
    persist();
  }
  const section = quest==='may' ? maySection(progress) : personalize ? personalize(progress) : pages;
  const winter = quest==='christmas' && !replay;
  function winterAttempt(p,correct){
    if (!winter || !p.group || Object.hasOwn(progress.winterFirst,winterId(p))) return;
    progress.winterFirst[winterId(p)]=correct;
    persist();
  }
  const exam = quest === 'exam';
  if (exam && !progress.exam) {
    progress.exam = { seed: Math.floor(Math.random() * 4294967296), picks: [] };
    persist();
  }
  const questions = exam ? examPages(studied, progress.exam.seed) : section;
  const start = startOf(current);
  const length = section.length;
  let missed = false;
  let mini = null;
  let reviewed = -1;
  function pending() {
    const entries = seenPages(progress).map(pageCard).filter(Boolean);
    const recall = questions[index-start].recall;
    if (recall) {
      const byId = new Map(entries.map(entry => [cardId(entry), entry]));
      return recall.map(key => byId.get(key.includes(':') ? key : 'w:'+key)).filter(Boolean);
    }
    const due = dueCards(progress, entries);
    // Keep a short optional recall break even during a single long sitting.
    const extra = entries.filter(c => !due.includes(c)).reverse();
    return [...due, ...extra].slice(0, 3);
  }
  let index = start + Math.min(progress[key], length - 1);
  const drills = section.filter(p => p.rule);
  if (replay) index = start + section.indexOf(drills[0]);
  let selected = [];
  let previousScene;
  let feedback = '';
  let taps = 0;
  let solved = false;
  function show() {
    const currentPage = questions[index - start];
    const base = quest==='album' ? albumScene(currentPage,progress) :
      quest==='onAir' ? fairScene(currentPage,progress) :
      quest==='arrival' ? arrivalScene(currentPage,progress) : currentPage;
    const recording = listeningText(base);
    const keepCaptions = recording &&
      app.querySelector('.bus-play details[open]')?.dataset?.clip === recording;
    const p = base.variant && progress[base.variant] ? {...base,text:base.other,...base.alternateScene} : base.confession && progress.toldAya ? {...base,text:base.confession} : base.detour && progress.walkWithMio ? {...base,...base.detour} : base.shared && progress.sharedPage ? {...base,...base.shared} : base.pudding && progress.pudding ? {...base,...base.pudding} : base.rest && progress.mathBreak ? {...base,...base.rest} : base.helped && progress.helpedHaru ? {...base,text:base.helped} : base;
    if (!replay && p.meet && finishQuest(progress, 'mio', 30, 25)) {
      feedback = 'Новое знакомство · Мио · +30 XP · +25 ¥';
      persist();
    }
    if (!replay && p.meetTeacher && finishQuest(progress, 'teacher')) persist();
    if (!replay && p.unlock && finishQuest(progress,p.unlock)) {
      feedback = p.unlock === 'shrine' ? 'На карте открыт храм.' : p.unlock === 'tram' ? 'На карте открыта старая остановка.' :
        p.unlock === 'lab' ? 'От остановки теперь можно пройти в фотолабораторию.' :
        'В школе открыта локация «' + (p.unlock === 'gym' ? 'Спортзал' : 'Крытая галерея') + '».';
      persist();
    }
    if (!replay && p.meetRen && finishQuest(progress,'ren',30,25)) {
      feedback = 'Новое знакомство · Рэн · +30 XP · +25 ¥';
      persist();
    }
    if (!replay && p.meetHaru && finishQuest(progress,'haru',30,25)) {
      feedback = 'Новое знакомство · Хару · +30 XP · +25 ¥';
      persist();
    }
    const entry = pageCard(p);
    if (entry && !progress.memory[cardId(entry)]) {
      introduce(progress, cardId(entry));
      persist();
    }
    const location = p.time || (quest === 'sentences' ? (p.scene === 'atlas' ? 'Вечер · Морской атлас' : 'Вечер · Комната Кото') : exam ? 'После обеда · Контрольная' : scenes[p.scene]);
    const time = current < aprilDays.length ? (aprilDays[current]+1)+' апреля · '+location.replace(/^День [24] · /,'') : location;
    const answer = may && p.card ? progress.may.first[p.card] : exam && p.answers ? progress.exam.picks[index-start-1] : undefined;
    if (may && p.answers && Number.isInteger(answer)) {
      solved = true;
      feedback = (answer===p.correct?'Верно! ':'Правильный ответ — ')+p.card.slice(2)+' · '+p.reading;
    }
    if (may && p.rule && !solved && progress.grammar[p.rule]) {
      selected=progress.grammar[p.rule].phrase.split(' ');
      solved=true;
    }
    if (exam) {
      solved = Number.isInteger(answer);
      feedback = solved ? (answer === p.correct ? 'Верно! ' : 'Правильный ответ — ') + p.answers[p.correct] : '';
    }
    const reviewCount = p.pause && reviewed !== index ? pending().length : 0;
    const basket = section.slice(0, index - start + Number(solved)).filter(q => q.buy);
    const sent = p.sent ? progress.grammar.time?.phrase.replaceAll(' ', '') : '';
    const messages = p.chat ? `<div class="messages">${sent ? `<div class="out"><b>Кото</b>${sent}。</div>` : ""}${p.chat.map(([who,msg]) =>
      `<div class="${who === 'Кото' ? 'out' : ''}"><b>${who}</b>${msg}</div>`).join('')}
      ${solved && p.sendShopping ? '<div class="out"><b>Кото · Отправлено</b>あした — завтра. Пойдём за покупками?</div>' : ''}</div>` : '';
    const notes = exam || may || winter ? null : notebook(progress);
    const changed = previousScene !== p.scene;
    previousScene = p.scene;
    const check = exam || may || winter;
    const phrase = p.rule && solved ? selected.join('')+(selected.at(-1)==='か'?'？':'') : '';
    const choices = p.answers || p.choice || p.envelope || p.match;
    const builder = p.rule ? puzzle(p, selected, solved, drills) : '';
    const pendingTask = ((p.beat || p.parts) && !solved) || (p.sequence && progress.picnicStep<order.length) || (p.trace && progress.roofStep<4) || (p.reflection && progress.reflections.length<5) || (p.rule && !solved);
    const canAdvance = !mini && !pendingTask && !(choices && !solved);
    const buttons = pendingTask ? '' : choices && !solved
      ? `<div class="picks ${choices.some(a=>a.length>9)?'wide-picks':''}">${choices.map((answer, i) => `<button class="answer${p.rack?' umbrella-pick':''}" data-pick="${i}">${p.rack ? ('<span class="sticker-name">'+answer+'</span>'+(i===3?'<i class="book-fish"></i>':['★','☂','♫','','☾'][i])) : answer}</button>`).join('')}</div>`
      : `<div class="next-bar"><button class="primary" data-forward>${replay ? (p === drills.at(-1) ? 'В дневник' : 'Следующая фраза') : p.next} →</button></div>`;
    app.innerHTML = `<main class="story content-shell${canAdvance ? ' can-advance' : ''}">
      <div class="location-heading"><button class="back" data-pause>← ${preview ? 'Главы' : replay ? 'Дневник' : 'Меню'}</button><span>Глава ${current+1} · ${title}</span>
        <button class="back" data-back ${(replay ? p === drills[0] : index === start) ? 'disabled' : ''}>← Назад</button></div>
      ${preview ? `<div class="qa-status">Тест · Сцена ${index-start+1} из ${length} · Без сохранения</div>` : ''}
      <progress value="${replay ? drills.indexOf(p)+1 : index - start + 1}" max="${replay ? drills.length : length}" aria-label="Прогресс главы"></progress>
      <div class="location-grid">
        <div class="scene interior ${p.scene} ${p.light || ''} ${changed ? 'arrival' : ''}">${stage(p, solved && (!(exam || may) || !p.answers || answer === p.correct), feedback, progress)}${current === 1 && p.scene !== 'morning' ? petals() : ''}</div>
        <section class="panel location-panel">
          <div class="eyebrow">${time}</div><h2>${p.title}</h2>
          ${may && p.leg && (p.card || p.rule) ? `<div class="may-leg">Конверт ${p.leg} из 3 ${[1,2,3].map(n=>'<i class="'+(n<=p.leg?'filled':'')+'"></i>').join('')}</div>` : ''}
          ${p.hear ? listeningCard(p.hear,{reading:p.reading}) : ''}
          ${may && p.result ? mayReport(section,progress.may) : ''}
          ${p.photo ? photos(p.photo,p.trace?progress.roofStep:-1) : ''}
          ${p.box ? '<div class="parcel-box" role="img" aria-label="Коробка, перевязанная шпагатом"></div>' : ''}
          ${p.paper || p.patched ? `<div class="math-page"><span>14 − (6 ${p.fixed?'−':' '} 2) ${p.fixed?'= 10':''}</span><i class="${p.patched?'duck-pin':'hole'}"></i></div>` : ''}
          ${p.drop ? '<div class="bridge-print" role="img" aria-label="Красный мост в капле воды"></div>' : ''}
          ${p.retryScene && missed && !solved ? '<div class="print-recap"><div class="bridge-print"></div><span>«Ух ты!» <button class="listen" data-listen="すごい">▶ すごい！</button></span><i class="paper-mail"></i><span>«Хорошая идея» <button class="listen" data-listen="いいね">▶ いいね。</button></span></div>' : ''}
          ${p.envelope ? '<div class="paper-mail">'+(solved ? p.envelope[p.correct] : '？')+'</div>' : ''}
          ${p.numbers ? numberCards(p.numbers) : ''}
          ${p.lines ? '<div class="phrase-list">'+p.lines.map(([ja,ru])=>`<button class="listen" data-listen="${ja}"><span lang="ja">▶ ${ja}</span> · ${ru}</button>`).join('')+'</div>' : ''}
          ${p.route ? routeMap(progress.star,p.route) : ''}
          ${p.milk ? '<div class="carton" role="img" aria-label="Пачка молока"></div>' : ''}
          ${p.duck ? '<div class="duck-map">⌂ · · · '+(progress.drops?'☂ ':'')+'<span>Утка · Навес Гэна</span></div>' : ''}
          ${p.covers ? '<div class="twin-books" role="img" aria-label="Слева рыбка, справа звезда"><i><span class="book-fish"></span></i><i>★</i></div>' : ''}
          ${p.handover ? '<div class="twin-books" role="img" aria-label="Передача тетради"><i>'+(p.word?'★':'<span class="book-fish"></span>')+'</i> → 🤲</div>' : ''}
          ${p.bento ? '<div class="lunch-boxes" role="img" aria-label="Две одинаковые коробки с синими резинками"><i></i><i></i></div>' : ''}
          ${p.signed ? bookplate(true) : ''}
          ${p.pastry ? '<div class="bun" role="img" aria-label="Горячая булочка из пекарни"><i></i></div>' : ''}
          ${p.vowelStrip ? vowelStrip() : ''}
          ${p.stampPicture ? picture(p.stampPicture) : ''}
          ${p.kana || p.word ? `<div class="flash">${picture(p.word)}<strong lang="ja">${p.partner ? p.kana+' ＝ '+p.partner : p.kana || p.word}</strong>${p.sound || p.reading}${studyButton(p.voice || p.kana || p.word,p.kana?'Послушать знак':'Послушать слово')}</div>` : ''}
          ${p.prompt ? `<div class="flash"><strong lang="ja">${p.prompt}</strong></div>` : ''}
          ${exam && index === start + length - 1 ? examResult(questions,progress.exam.picks) : ''}
          ${p.found && !replay ? `<div class="folds" aria-label="Рисунок · ${p.found} из 5">${clues.map((word,i) => `<span>${i<p.found ? picture(word) : '·'}</span>`).join('')}</div>` : ''}
          ${p.sketch ? sketches(p.sketch) : ''}
          ${p.speech ? speechCard(progress) : ''}
          ${p.gift ? souvenir(progress) : ''}
          ${p.reflection ? reflection(progress) : ''}
          ${p.stars ? '<strong>'+stars(progress)+'</strong>' : ''}
          ${p.track ? '<div class="ball-path" aria-label="Путь мяча от зала к скамейке"><span>Зал</span><span>Колонна</span><span>Скамейка</span><i></i></div>' : ''}
          ${p.guests ? guests(p.guests) : ''}
          ${p.roster ? `<div class="roster"><b>1-Б</b><span lang="ja">こと</span><span lang="ja">ゆい</span><span lang="ja">${p.together || solved ? 'みお' : '···'}</span></div>` : ''}
          ${p.intro ? introduction(progress, p.rehearse) : ''}
          ${messages}<p>${p.text}</p>
          ${check && p.answers && solved && (p.prompt || winter)
            ? listeningCard(winter?p.reviewClip:p.prompt,{review:true}) : examples(p,solved,sent)}
          ${festivalTask(p,solved,taps)}
          ${p.parts && !solved ? `<div class="mora-puzzle">
            <strong lang="ja" aria-live="polite">${p.parts.map((_,i)=>selected[i]||'＿').join(' · ')}</strong>
            ${p.pieces.map(piece=>`<button class="secondary" lang="ja" data-mora="${piece}">${piece}</button>`).join('')}
            <button class="secondary" data-mora="clear">Сначала</button></div>` : ''}
          ${busProps(p,quest==='bus' && !!feedback && !solved)}
          ${recording ? listeningCard(recording,{open:keepCaptions}) : ''}
          ${p.sequence ? sequenceButtons(p.sequence,progress.picnicStep) : ''}
          ${p.routeLog ? routeSlip(solved) : ''}
          ${p.tracing ? fairMap(solved) : ''}
          ${p.boots ? calendarBoots(progress.laceBoot) : ''}
          ${p.wishStrip ? wishStrip : ''}
          ${winter ? winterArt(p,solved) : ''}
          ${p.snowReport ? winterReport(progress) : ''}
          ${p.boundBook ? boundBook : ''}
          ${p.tramNote ? tramNote : ''}
          ${p.stem ? `<div class="verb-ending" lang="ja">${p.stem}<b>${solved?p.match[p.correct]:'…'}</b></div>` : ''}
          ${p.draftDots ? '<div class="draft-dots" aria-hidden="true"><i></i><i></i><i></i></div>' : ''}
          ${p.keyRack ? '<div class="key-rack" aria-hidden="true">'+['#cb3847','#2d6bcc','#369562'].map(color=>`<span style="--cord:${color}">${picture('かぎ')}</span>`).join('')+'</div>' : ''}
          ${p.omelet ? '<div class="picnic-egg" role="img" aria-label="Два ломтика омлета"></div>' : ''}
          ${p.routeTest ? '<div class="picnic-route">Галерея ─ '+(p.scene==='library'?'☂':'?')+' · · · Библиотека</div>' : ''}
          ${p.compare ? compareQuestions(p) : ''}
          ${p.illustration ? '<div class="flash illustration">'+picture(p.illustration)+'</div>' : ''}
          ${p.bookplate ? bookplate() : ''}
          ${p.compareTopic ? '<div class="topic-audio"><button class="listen" data-listen="はな">▶ <span lang="ja"><b>は</b>な</span></button><button class="listen" data-listen="わたしはことです">▶ <span lang="ja">わたし<b>は</b>ことです。</span></button></div>' : ''}
          ${p.translationNote ? '<details><summary>Показать перевод</summary>'+p.translationNote+'</details>' : ''}
          ${winter && p.group ? `<div class="snow-check">${p.group} · ${christmas.slice(0,index-start+1).filter(q=>q.group===p.group).length} из ${christmas.filter(q=>q.group===p.group).length}
            ${!solved && !p.rule ? '<button class="secondary" data-winter-help>Подсказка</button>' : ''}</div>` : ''}
          ${p.sample && !recording ? studyButton(p.sample,p.postcard || p.postTime ? undefined : `<span lang="ja">${p.sample}</span>`) : ''}
          ${builder}
          ${phrase ? (check ? listeningCard(phrase,{review:true}) : studyButton(phrase)) : ''}
          ${basket.length && p.scene === 'grocery' ? `<div class="basket">Корзина · ${basket.length}/3 ${basket.map(q=>picture(q.buy)).join('')}</div>` : ''}
          ${reviewCount ? `<small>${p.pause}</small><button class="secondary" data-mini="begin">Повторить · ${reviewCount}</button>` : ''}
          <div role="status">${feedback}</div><div class="audio-notice" aria-live="polite"></div><div role="alert">${warning}</div>
          ${may && p.answers && !solved ? `<div class="may-options ${p.kind==='Слова'?'words':''}" ${p.hear?'lang="ja"':''}>${buttons}</div>` : p.rack && !solved ? `<div class="umbrella-rack">${buttons}</div>` : buttons}
          ${notes ? `<details><summary>Моя тетрадь</summary><p>${notes}</p></details>` : ''}
        </section>
      </div></main>`;
    if (mini) {
      const [sign, reading, meaning] = mini.cards[mini.at];
      app.querySelector('.location-panel').innerHTML = `<div class="eyebrow">Повторение · ${mini.at + 1} из ${mini.cards.length}</div>
        <h2>${meaning ? 'Прочитай и вспомни значение' : 'Как звучит знак?'}</h2>
        <div class="flash"><strong lang="ja">${sign}</strong></div>
        ${mini.open ? `<div class="solution">${meaning ? picture(sign) : ''}<h2>${reading}</h2>${meaning || ''}${clipButton(sign)}</div>
        <button class="secondary" data-mini="again">Ещё раз</button><button class="primary" data-mini="known">Помню</button>` :
        '<button class="primary" data-mini="flip">Показать ответ</button>'}
        <div class="audio-notice" aria-live="polite"></div><button class="back" data-mini="end">К истории</button>`;
    }
    fitStory(app.firstElementChild,!!(selected.length || taps || missed || (p.trace && progress.roofStep) || (p.sequence && progress.picnicStep) || (p.reflection && progress.reflections.length)));
  }
  function handle(event) {
    const button = event.target.closest('button');
    if (!button) {
      const currentPage=questions[index-start];
      if (winter && currentPage.recording && event.target.closest('.bus-play summary')) winterAttempt(currentPage,false);
      if (may && currentPage.hear && event.target.closest('.may-hear summary') && progress.may.first[currentPage.card]===undefined) {
        (progress.may.listening ??= {})[currentPage.card]='text';
        persist();
      }
      return;
    }
    if (['data-pause','data-back','data-forward'].some(attr=>button.hasAttribute(attr))) stopClip();
    if (button.hasAttribute('data-pause')) {
      app.removeEventListener('click', handle);
      onMenu();
      return;
    }
    if (winter && button.hasAttribute('data-winter-help')) {
      const currentPage=questions[index-start];
      winterAttempt(currentPage,false);
      feedback=currentPage.hint+' Ответ: '+(currentPage.answers || currentPage.match)[currentPage.correct]+'.';
      show();
      return;
    }
    if (button.dataset.listen) {
      const status = app.querySelector('.audio-notice');
      status.textContent='';
      const audioPage=questions[index-start];
      const markListening = mode => {
        if (!may || !audioPage.hear || progress.may.first[audioPage.card] !== undefined) return;
        const log = progress.may.listening ??= {};
        if (log[audioPage.card] === 'text') return;
        log[audioPage.card] = mode;
        persist();
      };
      const unavailable = () => {
        markListening('text');
        winterAttempt(audioPage,false);
        if (listeningText(audioPage)) {
          const captions=app.querySelector('.bus-play details');
          if (captions && status.isConnected) captions.open=true;
          status.textContent='Запись недоступна. Прочитай субтитры.';
          return;
        }
        status.textContent = audioPage.hear ? 'Выбери знак для звука «'+audioPage.reading+'».' :
          'Не удалось воспроизвести запись. Нажми ещё раз.';
      };
      if (playClip(button,()=>markListening('heard'),unavailable)) return;
      return unavailable();
    }
    const action = button.dataset.mini;
    if (action || (mini && button.hasAttribute('data-back'))) {
      if (action === 'begin') mini = { cards: pending(), at: 0, open: false };
      else if (action === 'flip') mini.open = true;
      else if (action === 'known' || action === 'again') {
        grade(progress, cardId(mini.cards[mini.at]), action === 'known');
        persist();
        mini.open = false;
        mini.at++;
      } else mini = null;
      if (!mini || mini.at >= mini.cards.length) {
        reviewed = index;
        mini = null;
      }
      show();
      return;
    }
    if (button.hasAttribute('data-back')) {
      taps=0;
      missed = false;
      if (index === start || (replay && section[index-start] === drills[0])) return;
      if (replay) index = start + section.indexOf(drills[drills.indexOf(section[index-start])-1]);
      else {
        index--;
        progress[key] = index - start;
        persist();
      }
      solved = false;
      selected = [];
      feedback = '';
      show();
      window.scrollTo(0, 0);
      return;
    }
    const p = questions[index - start];
    if (p.parts && !solved) {
      const piece=button.dataset.mora;
      if (piece==='clear') {
        selected=[];
        feedback='';
      } else if (p.pieces.includes(piece)) {
        if (piece===p.parts[selected.length]) {
          selected.push(piece);
          solved=selected.length===p.parts.length;
          feedback=solved ? p.success : '';
        } else feedback=p.hint;
      }
      show();
      return;
    }
    if (p.beat && !solved) {
      if (button.dataset.beat==='tap' && taps<(p.rhythm ? 4 : 3)) {
        taps++;
        feedback='';
      } else if (button.dataset.beat==='check') {
        solved=taps===p.beat;
        feedback=p.rhythm ? (solved ? p.rhythm : p.rhythmHint+" Ещё раз послушай и попробуй снова.")
          : solved ? (p.beat===2?'き · や — два удара.':'きゃ — один удар!') : 'Посмотри на размер второго знака и попробуй снова.';
        taps=0;
      }
      show();
      return;
    }
    if (p.sequence && progress.picnicStep<order.length) {
      if (Number(button.dataset.step)===order[progress.picnicStep]) {
        progress.picnicStep++;
        persist();
        feedback=progress.picnicStep===order.length?'Всё по порядку. Можно отнести карту Эми.':'';
      } else feedback=['Начни с подготовки альбома.','Кто понёс альбом?','Что случилось с листами?','Чем Юи дополнила карту?'][progress.picnicStep];
      show();
      return;
    }
    if (p.trace && progress.roofStep<4) {
      if (Number(button.dataset.trace)===progress.roofStep) {
        progress.roofStep++;
        persist();
        show();
      }
      return;
    }
    if (p.reflection && button.dataset.reflect !== undefined) {
      const i = Number(button.dataset.reflect);
      if (Number.isInteger(i) && i>=0 && i<5 && !progress.reflections.includes(i)) progress.reflections.push(i);
      feedback = progress.reflections.length===5 ? 'Все пятеро в одном кадре!' : 'Найдено · '+progress.reflections.length+' из 5';
      persist();
      show();
      return;
    }
    if (p.reflection && progress.reflections.length<5) return;
    if (p.rule && !solved) {
      const { tile, build } = button.dataset;
      feedback = '';
      if (winter && (build==='hint' || (build==='check' && selected.length===tileCount(p)))) {
        winterAttempt(p,build==='check' && !mistake(p,selected));
      }
      if (may && (build==='hint' || (build==='check' && selected.length===tileCount(p)))) {
        progress.may.first[p.rule] ??= build==='check' && !mistake(p,selected);
        persist();
      }
      if (p.tokens.includes(tile)) {
        const swap = alternative(p,tile,selected);
        if (selected.includes(tile)) selected.splice(selected.indexOf(tile),1);
        else if (swap >= 0) selected[swap] = tile;
        else if (selected.length < tileCount(p)) selected.push(tile);
      } else if (build === 'reset') selected = [];
      else if (build === 'hint') {
        missed = true;
        feedback = p.hint;
      } else if (build === 'check' && selected.length === tileCount(p)) {
        feedback = mistake(p, selected);
        if (feedback) missed = true;
        else {
          solved = true;
          progress.grammar[p.rule] = { phrase: selected.join(' '), help: may ? !progress.may.first[p.rule] : missed };
          persist();
        }
      }
      show();
      return;
    }
    if (replay) {
      const next = drills[drills.indexOf(p)+1];
      if (!next) {
        app.removeEventListener('click', handle);
        return onFinish(warning);
      }
      index = start + section.indexOf(next);
      selected = [];
      solved = missed = false;
      feedback = '';
      show();
      window.scrollTo(0,0);
      return;
    }
    if ((p.envelope || p.match) && !solved) {
      solved = Number(button.dataset.pick) === p.correct;
      winterAttempt(p,solved);
      feedback = solved ? p.success : p.hint;
      show();
      return;
    }
    if (p.answers && !solved) {
      const pick = Number(button.dataset.pick);
      solved = pick === p.correct || pick === p.also;
      const alreadyGraded = winter && progress.winterGraded?.includes(p.card);
      winterAttempt(p,solved);
      if (may) progress.may.first[p.card] ??= Number(button.dataset.pick);
      if (exam) progress.exam.picks[index-start-1] = Number(button.dataset.pick);
      if (!missed && p.card && !alreadyGraded) {
        if (winter) progress.winterGraded.push(p.card);
        grade(progress, p.card, winter ? progress.winterFirst[winterId(p)] : solved);
        persist();
      }
      if (!solved) missed = true;
      const entry = vocabulary.get(p.card);
      const answer = p.answers[solved ? pick : p.correct];
      const details = entry ? [entry.word, entry.reading, entry.meaning || entry.title]
        .filter(v => !answer.toLowerCase().includes(v.toLowerCase())) : [];
      feedback = solved && p.also !== undefined ? 'Верно! '+answer+' — здесь подходят и どうも, и ありがとう.' : solved ? ['Верно! ' + answer, ...details].join(' · ') : p.hint;
      show();
      return;
    }
    if (index === start + length - 1) {
      app.removeEventListener('click', handle);
      const before = [progress.xp, progress.yen];
      if (current === 0) {
        finishQuest(progress, 'boxes');
        finishQuest(progress, 'picture', 30, 25);
      }
      if (current === 1) finishQuest(progress, 'yui', 30, 25);
      if (lesson) finishLesson(progress, lesson);
      finishQuest(progress, quest, 100, 50);
      if (current === 0) progress.storyDone = true;
      const reward = progress.xp === before[0] ? '' : `+${progress.xp-before[0]} XP · +${progress.yen-before[1]} ¥`;
      persist();
      onFinish([reward, warning].filter(Boolean).join(' · '));
      return;
    }
    if (p.bunChoice) {
      progress.may.bun=Number(button.dataset.pick);
      section[index-start+1]=maySection(progress)[index-start+1];
    }
    else if (p.storyChoice) progress[p.storyChoice]=button.dataset.pick==='1';
    else if (p.soloChoice) progress.mentionShop=button.dataset.pick==='1';
    else if (p.bookChoice) progress.quayFirst=button.dataset.pick==='1';
    else if (p.catChoice) progress.waitedForCat=button.dataset.pick==='1';
    else if (p.benchChoice) progress.sandalsOff=button.dataset.pick==='1';
    else if (p.shoreChoice) progress[p.shoreChoice] = Number(button.dataset.pick) === (p.shoreChoice==='shopFirst' ? 0 : 1);
    else if (p.ayaChoice) progress.toldAya = button.dataset.pick === '0';
    else if (p.wordGame) progress.helpedHaru = button.dataset.pick === '0';
    else if (p.helpChoice) progress.mathBreak = button.dataset.pick === '1';
    else if (p.puddingChoice) progress.pudding = button.dataset.pick === '1';
    else if (p.duckChoice) progress.drops = button.dataset.pick === '1';
    else if (p.shareChoice) progress.sharedPage = button.dataset.pick === '1';
    else if (p.lampChoice) progress.walkWithMio = button.dataset.pick === '1';
    else if (p.favoriteChoice) progress.favorite = Number(button.dataset.pick);
    else if (p.starChoice) progress.star = Number(button.dataset.pick);
    else if (p.choice) progress.picture = Number(button.dataset.pick);
    missed = false;
    const reply = progress.picture === 0
      ? 'В рамке теперь старый дом. «Из этого окна я махала тебе по утрам!»'
      : 'В рамке теперь синее море. «Прямо как вид из нашего нового окна!»';
    selected = [];
    index++;
    progress[key] = index - start;
    progress.furthest = Math.max(progress.furthest, index);
    feedback = p.choice && !p.storyChoice && !p.soloChoice && !p.bookChoice && !p.catChoice && !p.benchChoice && !p.shoreChoice && !p.bunChoice && !p.favoriteChoice && !p.starChoice && !p.lampChoice && !p.shareChoice && !p.puddingChoice && !p.duckChoice && !p.helpChoice && !p.wordGame && !p.ayaChoice ? reply : '';
    if (script[index].scene === 'park' && finishQuest(progress, 'park')) feedback = 'На карте открыт парк.';
    solved = false;
    persist();
    show();
    window.scrollTo(0, 0);
  }
  if (quest === 'bridgeTrip' && finishQuest(progress, 'bridge')) persist();
  if (quest === 'atlas' && finishQuest(progress, 'library')) persist();
  if (current === 4 && finishQuest(progress, 'grocery')) persist();
  app.addEventListener('click', handle);
  show();
  return () => { stopClip(); app.removeEventListener('click', handle); };
}
