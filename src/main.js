import { playClip, stopClip, clipButton } from './voice.js';
import { newYearMemory } from './newYear.js';
import { christmasMemory } from './christmas.js';
import { bindingMemory } from './binding.js';
import { arrivalMemory } from './arrival.js';
import { fairMemory } from './onAir.js';
import { albumMemory } from './album.js';
import { keyMemory } from './blueKey.js';
import { reflectionMemory } from './reflection.js';
import { matsuriMemory } from './matsuri.js';
import { shoreMemory } from './shore.js';
import { busMemory } from './bus.js';
import { festivalMemory } from './tanabata.js';
import { picnicMemory } from './picnic.js';
import { parcelMemory } from './parcel.js';
import { seasonFor, backdropFor } from './seasons.js';
import { room, roomView, album, levelOf } from './room.js';
import { bookplate } from './book.js';
import { stars, reflection } from './tram.js';
import { meeting } from './questions.js';
import { souvenir } from './speech.js';
import { introduction } from './firstDay.js';
import { guests } from './people.js';
import { grammarNotes, practiceSets } from './grammar.js';
import { openAdmin } from './admin.js';
import { syncMotion } from './motion.js';
import { picture, petals } from './art.js';
import { review, decks } from './review.js';
let reviewAction, closeChapter;
import { menu, gallery } from './menu.js';
import { grade, introduce } from './memory.js';
import { chapter, savedMay, savedExam, storyDay, notebook, activeChapter, chapters, topic } from './chapter.js';
import { locations, lessons, items, quests } from './data.js';
import { loadProgress, saveProgress, finishLesson, collect } from './state.js';

const app = document.querySelector('#app');
const progress = loadProgress();
let screen = 'map';
let location = 'school';
let dialogue = false;
let exercise = null;
let notice = '';
let noticeTimer;
const nav = [['map','⌖','Карта'], ['lessons','▤','Уроки'], ['journal','▧','Дневник'], ['room','♧','Комната']];
const complete = id => progress.quests.includes(id);
const chapterDone = () => quests.every(quest => complete(quest.id));

function notify(message) {
  notice = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice = ''; const toast = document.querySelector('#toast'); if (toast) toast.hidden = true; }, 3500);
}
function commit() {
  if (!saveProgress(progress)) notify('Сохранение недоступно в этом браузере.');
}
function navigate(next) {
  screen = next;
  exercise = null;
  dialogue = false;
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
const wings = {
  radio:{ name:'Радиорубка', text:'У микрофона лежат записи Акари.' },
  covered:{ name:'Крытая галерея', text:'У самой скамейки по-прежнему сухо. Вспомни пять слов из альбома Кото.' },
  gym:{ name:'Спортзал', text:'Хару проверил шнурки на обоих кедах. До тренировки можно повторить фразы.' },
};
const accessible = id => id==='radio' ? complete('onAir') : complete(id) || (!Object.hasOwn(wings,id) && !['park','grocery','library','bridge','tram','lab','shrine'].includes(id));
function openLocation(id) {
  if (id==='boutique') return navigate('room');
  if (!accessible(id)) return;
  if (id === 'yui' && !complete('yui')) { notify('Познакомься с Юи на прогулке во второй главе.'); render(); return; }
  if (id === 'school' && !complete('walk')) {
    notify('Сначала пройди с Юи дорогу к школе во второй главе.');
    render();
    return;
  }
  location = id;
  navigate('location');
}
function startLesson(id) {
  const lesson = lessons.find(entry => entry.id === id);
  if (!lesson) return;
  const previous = lessons[lessons.indexOf(lesson) - 1];
  if (previous && !progress.completed.includes(previous.id)) {
    notify('Сначала пройди урок «' + previous.title + '».');
    render();
    return;
  }
  for (const sign of lesson.kana) introduce(progress, 'k:' + sign);
  for (const [word] of lesson.words) introduce(progress, 'w:' + word);
  saveProgress(progress);
  exercise = { id, stage: 'study', question: 0, answer: null, options: [] };
  screen = 'exercise';
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function setQuestion() {
  const lesson = lessons.find(entry => entry.id === exercise.id);
  const correct = lesson.readings[exercise.question];
  const distractors = lesson.readings.filter(reading => reading !== correct).sort(() => Math.random() - .5).slice(0, 3);
  exercise.options = [correct, ...distractors].sort(() => Math.random() - .5);
  exercise.answer = null;
}
function header() {
  const level = levelOf(progress.xp);
  return `<header class="topbar"><button class="brand" data-menu aria-label="KOTONO Town — меню"><span class="brand-flower">✿</span><span>KOTONO<em>Меню</em></span></button>
    <nav class="desktop-nav" aria-label="Основные разделы">${navigation()}</nav>
    <div class="stats"><span class="day">☀ <b>День ${storyDay(progress)}</b></span><div class="xp"><span>Ур. ${level} <b>${progress.xp} XP</b></span><progress max="100" value="${progress.xp % 100}" aria-label="Опыт до следующего уровня"></progress></div><span class="yen" aria-label="Игровые йены">¥ ${progress.yen}</span></div></header>`;
}
function navigation() {
  const active = screen === 'location' ? 'map' : screen === 'exercise' ? 'lessons' : screen;
  return nav.map(([id, icon, name]) => `<button data-nav="${id}" ${id === active ? 'aria-current="page" class="active"' : ''}><span aria-hidden="true">${icon}</span>${name}</button>`).join('');
}
function questList() {
  return `<ul class="quest-list">${quests.map(quest => `<li class="${complete(quest.id) ? 'done' : ''}"><span class="checkbox">${complete(quest.id) ? '✓' : ''}</span>${quest.text}</li>`).join('')}</ul>`;
}
function questCard() {
  if (!complete('walk')) return `<aside class="quest-card panel">
    <div class="eyebrow">Глава 02</div><h2>Альбом у моря</h2>
    <p>Пора узнать, куда уходит зелёный трамвай.</p>
    <button class="primary" data-play>${progress.walkPage ? 'Продолжить прогулку' : 'Выйти из дома'} →</button></aside>`;
  const current = activeChapter(progress);
  if (current < 0) return `<aside class="quest-card panel"><div class="eyebrow">Все главы пройдены</div>
    <h2>${chapters.at(-1).title}</h2><p>В дневнике сохранились записи Кото. Можно повторить слова и собрать фразы из пройденных глав.</p><button class="secondary" data-nav="journal">Дневник</button>
    <button class="primary" data-practice>Повторить →</button></aside>`;
  const prompts = ['','','Юи зовёт в парк нарисовать открытку для мамы.', 'На кухне пахнет ужином. Маме нужна помощь.', 'Юи ждёт у продуктового магазина. Не забудь список!', 'Вспомни 10 знаков и 10 слов из первых пяти глав.', 'Юи ждёт у окна в городской библиотеке.', 'Кто нарисовал звезду на карте? Подпиши рисунок и ответь Юи.', 'Юи ждёт у пруда. Загляни под скамейку и найди синюю звезду.', 'Юи ждёт у красного моста. Возьми альбом для новой страницы путеводителя.', 'Первый день в школе. Юи и Мио ждут у моста с тремя булочками.', 'Классный час в 1-Б. Представься и расскажи о том, что любишь.', meeting(progress).plan, storyDay(progress)===9 ? (progress.rainPage < 2 ? 'После уроков верни атлас в библиотеку вместе с Юи.' : 'Обсуди с мамой новый маршрут для путеводителя.') : '17 апреля. Помоги Хару найти кед и отметь на карте сухой путь.',complete('lab') ? '24 апреля. Посмотри, кто попал в кадр Рэна.' : '24 апреля. Хару ждёт у ворот. Пора на старую остановку!', storyDay(progress)===24 ? '25 апреля. Мама ждёт ответа на вчерашний вопрос.' : '28 апреля. Подпиши путеводитель вместе с друзьями.', '3 мая. Пройди с мамой по карте и вспомни все 46 основных знаков.', '15 мая. Большая перемена в 1-Б. Чей обед достался Хару?', '27 мая. После уроков загляни к Тиё за снимками Рэна.', '30 мая. После уроков Юи зовёт Кото к себе домой.', '6 июня. После школы зайди к Гэну за молоком и загляни к Эми.', '16 июня. Забери на почте коробку от бабушки Фуми.', '27 июня. За окном ливень, а Хару зовёт на пикник.', '7 июля. После уроков загляни на торговую улицу. Сегодня Танабата!', storyDay(progress)===119 ? '29 июля. Встреться с друзьями у моста и поезжай к морю.' : '28 июля. Узнай у Норико, во сколько завтра отправляется автобус.'];
  const { title, key } = chapters[current];
  return `<aside class="quest-card panel"><div class="eyebrow">Глава ${String(current+1).padStart(2,'0')} · ${topic(chapters[current])}</div>
    <h2>${title}</h2><p>${prompts[current] ?? chapters[current].pages[progress[key]]?.time ?? chapters[current].pages[0].time}</p>
    <button class="primary" data-play>${progress[key] ? 'Продолжить' : 'Начать главу'} →</button></aside>`;
}
function mapScreen() {
  const season = seasonFor(storyDay(progress));
  const seasonName = {spring:'Весна',summer:'Лето',autumn:'Осень',winter:'Зима'}[season];
  return `<main class="map-page"><div class="map-scene scene"><img src="./assets/${backdropFor('town',storyDay(progress))}.webp" alt="Яркий японский город у моря в пиксельной графике">${season==='spring' && storyDay(progress)<30?petals():''}<div class="map-caption"><b>Котоно</b><span>${seasonName}</span></div>${Object.entries(locations).filter(([id]) => accessible(id)).map(([id, place]) => `<button class="pin ${id === 'yui' && !complete('yui') ? 'locked' : ''}" style="--x:${place.position[0]}%;--y:${place.position[1]}%" data-location="${id}"><span aria-hidden="true">${id === 'yui' && !complete('yui') ? '🔒' : id==='grocery' && typeof progress.drops==='boolean' ? '<i class="duck-pin"></i>' : place.icon}</span>${place.name}</button>`).join('')}</div>${questCard()}</main>`;
}
function locationScreen() {
  const day=storyDay(progress);
  const art=backdropFor(location,day)+'.webp';
  if(location==='shrine')return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><h1>Храм на холме</h1></div>
    <div class="location-grid"><div class="scene interior"><img src="./assets/shrine.webp" alt="Ворота храма над морем"></div>
    ${complete('newYear')?newYearMemory(progress):'<section class="panel location-panel"><button class="primary" data-play>Продолжить прогулку</button></section>'}</div></main>`;

  if (location==='tram' || location==='lab') {
    const lab = location==='lab';
    const name = lab ? 'Фотолаборатория' : 'Старая остановка';
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><h1>${name}</h1></div>
      <div class="location-grid"><div class="scene interior"><img src="./assets/${art}" alt="${name}"></div>
      <section class="panel location-panel">${lab ? guests([9]) : complete('ren') ? guests([15]) : ''}
      ${lab && complete('prints') ? '<button class="primary" data-lesson="za">Повторить ряд дза</button><button class="secondary" data-deck="prints">Пять карточек у Тиё</button><button class="secondary" data-replay="prints">Фразы из главы 19</button>' : lab && complete('lunch') ? '<button class="primary" data-play>За отпечатками Рэна →</button>' : ''}
      ${complete('lab') ? `<button class="secondary" data-location="${lab?'tram':'lab'}">${lab?'К остановке':'В фотолабораторию'} →</button>` : ''}
      ${complete('photo') ? `<p>${stars(progress)}</p><button class="primary" data-lesson="wa">Повторить わ・を・ん</button>
      <button class="secondary" data-deck="lab">Два слова из фотолаборатории</button>
      <button class="secondary" data-replay="photo">Собрать фразы</button>` : '<button class="primary" data-play>К истории →</button>'}</section></div></main>`;
  }
  if (location==='radio') return `<main class="content-shell"><div class="location-heading"><button class="back" data-location="school">← Школа</button><h1>Радиорубка</h1></div>
    <div class="location-grid"><div class="scene interior"><img src="./assets/${art}" alt="Радиорубка с видом на море"></div>
    <section class="panel location-panel">${guests([0])}<p>${wings.radio.text}</p>
    <button class="primary" data-deck="onAir">Слова из эфира</button>
    <button class="secondary" data-replay="onAir">Собрать объявления</button></section></div></main>`;
  if (Object.hasOwn(wings,location)) {
    const wing = wings[location];
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-location="school">← Школа</button><h1>${wing.name}</h1></div>
      <div class="location-grid"><div class="scene interior"><div class="stage outside" style="background:url(./assets/${art}) center / cover"></div></div>
      <section class="panel location-panel">${complete('haru') ? guests([14]) : ''}
      ${complete('rain') ? `<p>${wing.text}</p><button class="primary" data-lesson="ra">Повторить ряд ра</button>
        ${location==='covered' ? '<button class="secondary" data-deck="covered">Пять слов из галереи</button>' : '<button class="secondary" data-replay="rain">Собрать фразы</button>'}` :
        '<button class="primary" data-play>Вернуться к истории</button>'}</section></div></main>`;
  }
  const place = locations[location];
  if (location === 'bridge') {
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><h1>Красный мост</h1></div>
      <div class="location-grid"><div class="scene interior"><img src="./assets/${art}" alt="Красный мост над ручьём у моря"></div>
      <section class="panel location-panel"><div class="eyebrow">Глава 10</div><h2>Кошка над мостом</h2>
      ${complete('bridgeTrip') ? '<p>Здесь Мио поставила третью звезду в путеводителе.</p><button class="primary" data-lesson="ma">Повторить ряд ма</button><button class="secondary" data-deck="bridge">Шесть слов у моста</button><button class="secondary" data-replay="bridgeTrip">Собрать фразы</button>' : '<button class="primary" data-play>К истории →</button>'}
      </section></div></main>`;
  }
  if (location === 'library') {
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><h1>Библиотека</h1></div>
      <div class="location-grid"><div class="scene interior"><img src="./assets/${art}" alt="Читальный зал у моря"></div>
      <section class="panel location-panel"><div class="eyebrow">Глава 07</div><h2>Атлас у окна</h2>
      ${complete('atlas') ? '<p>Загляни в атлас и вспомни названия морских обитателей.</p><button class="primary" data-deck="library">Повторить шесть слов</button>' : '<button class="primary" data-play>К истории →</button>'}
      ${complete('book') ? '<h2>Чья это книга?</h2><button class="secondary" data-replay="book">Повторить фразы с は</button>' : complete('photo') ? '<button class="primary" data-play>Глава 16 · Чья это книга?</button>' : ''}
      </section></div></main>`;
  }
  if (location === 'grocery' || location === 'park') {
    const market = location === 'grocery';
    const pondVisit = !market && complete('sentences');
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><h1>${place.name}</h1></div>
      <div class="location-grid"><div class="scene interior"><img src="./assets/${art}" alt="${place.name}"></div>
      <section class="panel location-panel"><div class="eyebrow">Глава ${market ? (complete('covers')?'21':'05') : pondVisit ? '09' : '03'}</div>
      <h2>${market ? 'Под полосатым навесом' : 'У пруда'}</h2>
      ${market && complete('milk') ? '<div class="duck-map">⌂ · · · '+(progress.drops?'☂ ':'')+'<span>Утка · Навес Гэна</span></div><button class="primary" data-lesson="ba">Ряд ба</button><button class="secondary" data-deck="milk">Три карточки у Гэна</button><button class="secondary" data-replay="milk">Повторить фразы</button>' : market && complete('covers') ? '<button class="primary" data-play>За молоком →</button>' : ''}
      <p>${market ? (complete('covers') ? 'Под навесом у входа можно переждать дождь.' : 'Здесь Кото и Юи выбирают продукты к ужину.') : pondVisit ? (complete('pond') ? 'Здесь Кото и Юи начали рисовать общий путеводитель.' : 'Юи оставила для Кото подсказку под скамейкой.') : 'На воде качаются утки, а у скамейки стоит красный зонт.'}</p>
      ${market ? guests([5]) : ''}
      ${pondVisit ? (complete('pond') ? '<button class="primary" data-lesson="ha">Повторить ряд ха →</button><button class="secondary" data-deck="pond">Шесть слов у пруда</button><button class="secondary" data-replay="pond">Собрать фразы</button>' : '<button class="primary" data-play>К звезде под скамейкой →</button>') : ''}
      ${complete(market ? 'groceries' : 'umbrella') ? `<p>${market ? 'きのこ · ки-но-ко — гриб' : 'いし · и-си — камень'}</p><button class="primary" data-lesson="${market ? 'na' : 'sa'}">Повторить ряд ${market ? 'на' : 'са'} →</button>` : '<button class="primary" data-play>К истории →</button>'}
      </section></div></main>`;
  }
  const actions = {
    school: [['dialogue','Поговорить с Юи','46%', '53%'], ['school-lesson','Урок','81%', '27%']],
    yui: [['visit','Поговорить с Юи','27%', '52%']],
  }[location];
  return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><div><h1>${place.name}</h1></div><span class="location-clock">День ${storyDay(progress)}</span></div><div class="location-grid">${location==='home' ? roomView(progress,day) : `<div class="scene interior"><img src="./assets/${art}" alt="${place.name}, пиксельная локация">${actions.map(([action, label, x, y]) => `<button class="pin object" style="--x:${x};--y:${y}" data-action="${action}">${label}</button>`).join('')}</div>`}<section class="panel location-panel">${location === 'school' ? schoolPanel() : location === 'yui' ? `<div class="eyebrow">В гостях</div><h2>Юи</h2><p>Добро пожаловать! Рада, что ты пришла, Кото.</p><button class="primary wide" data-action="visit">Поговорить</button>${complete('covers') ? '<button class="secondary" data-lesson="da">Ряд да</button><button class="secondary" data-deck="covers">Слова и реплики у Юи</button><button class="secondary" data-replay="covers">Собрать фразы</button>' : complete('prints') ? '<button class="primary" data-play>Две похожие тетради →</button>' : ''}` : `<div class="eyebrow">Твоя комната</div><h2>С возвращением, Кото!</h2><p>${storyDay(progress)>=30 ? monthDay(storyDay(progress)) : storyDay(progress) >= 24 ? (storyDay(progress)+1)+' апреля. До майских выходных осталось совсем немного' : storyDay(progress) === 23 ? '24 апреля. У моря уже совсем тепло' : storyDay(progress) === 16 ? '17 апреля. Неделя пролетела незаметно' : storyDay(progress) === 9 ? 'Сегодня второй день в школе' : storyDay(progress) === 8 ? 'Сегодня первый день в школе' : 'До школы ещё ' + ['','один день','два дня','три дня','четыре дня','пять дней','шесть дней','семь дней'][8-storyDay(progress)]}. Можно повторить знаки.</p><button class="primary wide" data-nav="room">Украсить комнату</button><button class="secondary wide" data-nav="journal">Открыть дневник</button>`}</section></div></main>`;
}
function monthDay(day) {
  const date = new Date(Date.UTC(2025,3,day+1));
  return date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'});
}
function schoolPanel() {
  if (dialogue) return `<h2>Юи</h2><p>Помнишь цвет моего альбома?</p>
    <button class="answer" data-reply="wrong">いえ</button>
    <button class="answer" data-reply="correct">あお</button>`;
  if (complete('firstDay')) return `<h2>Класс 1-Б · ${storyDay(progress)>=30 ? monthDay(storyDay(progress)) : storyDay(progress)>=23 ? (storyDay(progress)+1)+' апреля' : storyDay(progress)===16 ? '17 апреля' : complete('questions') ? 'После занятий' : complete('speech') ? 'Второй день' : progress.speechPage ? 'Классный час' : 'Перемена'}</h2>${guests([6])}
    ${Object.entries(wings).filter(([id])=>accessible(id)).map(([id,w])=>`<button class="secondary" data-location="${id}">${w.name} →</button>`).join('')}
    ${complete('lunch') ? '<button class="primary" data-lesson="ga">Повторить ряд га</button><button class="secondary" data-deck="lunch">Слова и реплики за обедом</button><button class="secondary" data-replay="lunch">Собрать фразы за обедом</button>' : complete('may') ? '<button class="primary" data-play>Чужой обед →</button>' : ''}
    ${complete('questions') && !complete('rain') ? '<button class="primary" data-play>Сухая скамейка →</button>' : ''}
    ${complete('speech') ? (complete('questions') ? '<button class="primary" data-replay="questions">Собрать вопросы с か</button>' : '<button class="primary" data-play>Второй день в школе →</button>') : ''}
    ${complete('speech') ? '<button class="secondary" data-replay="speech">Повторить выступление</button>' : '<button class="primary" data-play>К знакомству с классом →</button>'}
    <button class="primary" data-lesson="ya">Повторить ряд я</button>
    <button class="secondary" data-deck="classroom">Шесть слов</button>
    <button class="secondary" data-replay="firstDay">Собрать фразы</button>
    <button class="secondary" data-nav="journal">Карточка Кото</button>`;
  if (complete('bridgeTrip')) return '<h2>Первый день в школе</h2><button class="primary" data-play>К истории →</button>';
  return `<h2>У школьных ворот</h2><p>Кото и Юи нашли школу. Списки классов появятся в первый учебный день.</p>

    <button class="secondary" data-nav="lessons">Открыть тетрадь</button>`;
}
function lessonsScreen() {
  return `<main class="content-shell"><div class="section-heading"><div class="eyebrow">JLPT N5 · Азбука</div><h1>Уроки хираганы</h1><p>Это отдельная тренировка чтения. В сюжете Кото знакомится с теми же рядами. Повторить их можно в любое время.</p></div><div class="lesson-list">${lessons.map((lesson, index) => {
    const locked = index > 0 && !progress.completed.includes(lessons[index-1].id);
    return `<article class="panel lesson-card"><div class="lesson-glyph" lang="ja">${locked ? '·' : lesson.kana[0]}</div><div><span class="eyebrow">Урок ${String(index + 1).padStart(2, '0')} ${progress.completed.includes(lesson.id) ? '· ✓ Пройден' : ''}</span><h2>${lesson.title}</h2>${locked ? `<p>Сначала пройди урок «${lessons[index-1].title}»</p>` : `<p lang="ja">${lesson.kana.join('　')}</p>`}</div><button class="${progress.completed.includes(lesson.id) ? 'secondary' : 'primary'}" data-lesson="${lesson.id}" ${locked ? 'disabled' : ''}>${locked ? 'Закрыто' : progress.completed.includes(lesson.id) ? 'Повторить →' : 'Начать →'}</button></article>`;
  }).join('')}</div></main>`;
}
const readings = new Map(chapters.flatMap(c => c.pages.filter(p => p.kana).map(p => [p.kana, p.sound])));
function exerciseScreen() {
  const lesson = lessons.find(entry => entry.id === exercise.id);
  let content;
  if (exercise.stage === 'study') content = `<h2>Запомни знаки · ${lesson.kana.length}</h2><p>На проверке выбери чтение латинскими буквами.</p><div class="kana-grid">${lesson.kana.map((kana, i) => `<div class="kana"><strong lang="ja">${kana}</strong><span>${readings.get(kana) || lesson.readings[i]}</span>${clipButton(kana,true)}</div>`).join('')}</div><h3>Первые слова</h3>${lesson.words.map(([word, reading, meaning]) => `<p class="word">${picture(word)}<strong lang="ja">${word} ${clipButton(word,true)}</strong><span>${reading}</span><span>${meaning}</span></p>`).join('')}<button class="primary wide" data-action="quiz">Проверить себя →</button>`;
  else if (exercise.stage === 'done') content = `<div class="success-mark">✿</div><h2>Урок завершён!</h2><p>${exercise.rewarded ? 'Ты получила 50 XP и 30 ¥.' : 'Ты повторила весь ряд.'}</p><button class="primary wide" data-nav="lessons">К урокам →</button>`;
  else {
    const correct = lesson.readings[exercise.question];
    content = `<div class="exercise-progress"><span>Вопрос ${exercise.question + 1} из ${lesson.kana.length}</span><progress max="${lesson.kana.length}" value="${exercise.question + (exercise.answer === correct ? 1 : 0)}"></progress></div><h2>Выбери чтение символа</h2><div class="big-kana" lang="ja">${lesson.kana[exercise.question]}</div><div class="options">${exercise.options.map(option => `<button class="answer ${exercise.answer === option ? option === correct ? 'right' : 'wrong' : ''}" data-answer="${option}" ${exercise.answer === correct ? 'disabled' : ''}>${option}</button>`).join('')}</div><p class="feedback" aria-live="polite">${exercise.answer === null ? '&nbsp;' : exercise.answer === correct ? 'Правильно!' : 'Попробуй ещё раз.'}</p>${exercise.answer === correct ? `<button class="primary wide" data-action="next">${exercise.question + 1 === lesson.kana.length ? 'Завершить' : 'Дальше'} →</button>` : ''}`;
  }
  return `<main class="content-shell exercise-shell"><button class="back" data-nav="lessons">← Уроки</button><section class="panel exercise-panel"><div class="eyebrow">Хирагана · ${lesson.title}</div>${content}</section></main>`;
}
function guidePage() {
  const route = meeting(progress);
  return `<section class="panel padded guide-page"><h2>Путеводитель · ${route.place}</h2>
    <img src="./assets/${route.scene}.webp" alt="${route.place}">
    ${guests([route.guest])}<p>${route.result}</p>
    <button class="secondary" data-replay="questions">Повторить вопросы с か</button></section>`;
}
function printMemory() {
  const end = progress.walkWithMio
    ? 'Провожали друг друга от фонаря до фонаря и снова вышли к Тиё.'
    : 'Дважды попрощались у моста. А потом Мио сфотографировала меня на воображаемый фотоаппарат.';
  return `<section class="panel padded"><h2>27 мая · У Тиё</h2>
    <div class="bridge-print" role="img" aria-label="Мост в капле воды"></div>
    <p>В альбом вклеили отражение моста. Два личных снимка остались в конверте Мио.</p><p>${end}</p></section>`;
}
function journalScreen() {
  return `<main class="content-shell"><div class="section-heading"><div class="eyebrow">Мой дневник</div><h1>История Кото</h1></div><div class="journal-grid">${complete('newYear') ? newYearMemory(progress) : ''}${complete('christmas') ? christmasMemory(progress) : ''}${complete('binding') ? bindingMemory(progress) : ''}${complete('arrival') ? arrivalMemory(progress) : ''}${complete('onAir') ? fairMemory : ''}${complete('album') ? albumMemory(progress) : ''}${complete('blueKey') ? keyMemory(progress) : ''}${complete('window') ? reflectionMemory(progress) : ''}${complete('matsuri') ? matsuriMemory(progress) : ''}${complete('shore') ? shoreMemory(progress) : ''}${complete('bus') ? busMemory() : ''}${complete('tanabata') ? festivalMemory(progress) : ''}${complete('picnic') ? picnicMemory(progress) : ''}${complete('parcel') ? parcelMemory(progress) : ''}${album(progress)}${complete('milk') ? '<section class="panel padded"><h2>6 июня · За молоком</h2><p>Вернулась за молоком. Гэн уже держал пачку наготове. '+(progress.pudding?'Поделилась пудингом с Юи.':'Мелочь осталась в кармане.')+'</p><div class="duck-map">⌂ · · · '+(progress.drops?'☂ ':'')+'<span>Утка · Навес Гэна</span></div></section>' : ''}${complete('covers') ? '<section class="panel padded"><h2>30 мая · У Юи</h2><p>'+(progress.sharedPage ? 'Показала Юи рисунок остановки. Она тоже дважды проходила мимо!' : 'Рисунок пока оставила себе. До сих пор не знаю, сколько печений мы съели.')+' Договорились спрашивать, прежде чем открывать чужую тетрадь.</p></section>' : ''}${complete('prints') ? printMemory() : ''}${complete('questions') ? guidePage() : ''}${introduction(progress)}${complete('speech') ? souvenir(progress) : ''}${complete('book') ? bookplate(complete('may') || progress.mayPage>0)+'<section class="panel padded"><h2>Снимок для пятерых</h2>'+reflection({reflections:[0,1,2,3,4]})+'<p>Спрятала снимок Рэна в дневник. Первую страницу путеводителя пока оставили пустой.</p></section>' : ''}${grammarNotes(progress)}${savedMay(progress)}${savedExam(progress)}<section class="panel padded"><h2>Первое утро дома</h2>${questList()}<p>${chapterDone() ? 'Глава завершена!' : 'Глава в процессе'}</p></section><section class="panel padded"><h2>Знакомства</h2>${complete('photo') ? '<p>'+stars(progress)+'</p>' : ''}${complete('ren') ? guests([15]) : ''}${complete('lab') ? guests([9]) : ''}${complete('haru') ? guests([14]) : ''}${complete('atlas') ? guests([8]) : ''}${complete('teacher') ? guests([6]) : ''}<p class="friend"><span>🌸</span><b>Юи</b><span>${complete('yui') ? 'Подруга · ♥' : 'Ещё не знакомы'}</span></p><p class="friend"><span>✎</span><b>Мио</b><span>${complete('mio') ? 'Художница · ♥' : 'Ещё не знакомы'}</span></p></section><section class="panel padded vocab"><h2>Слова из истории</h2><p>${notebook(progress)}</p><h2>Пройденные ряды</h2>${progress.completed.length ? lessons.filter(lesson => progress.completed.includes(lesson.id)).map(lesson => `<div class="kana-grid">${lesson.kana.map((kana, i) => `<div class="kana"><strong lang="ja">${kana}</strong><span>${readings.get(kana) || lesson.readings[i]}</span>${clipButton(kana,true)}</div>`).join('')}</div>`).join('') : '<p>Здесь появятся символы после первого урока.</p>'}</section></div></main>`;
}
function render() {
  const view = { map: mapScreen, location: locationScreen, lessons: lessonsScreen, exercise: exerciseScreen, journal: journalScreen, room: () => room(progress,storyDay(progress)) }[screen];
  app.innerHTML = `${header()}${view()}<nav class="mobile-nav" aria-label="Основные разделы">${navigation()}</nav><div id="toast" class="toast" role="status" ${notice ? '' : 'hidden'}>${notice}</div>`;
}
app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.closest('.story, .qa')) return;
  if (button.dataset.listen) {
    const failed=()=>{
      let message=app.querySelector('.clip-error');
      if(!message){
        message=document.createElement('span');
        message.className='clip-error';
        message.setAttribute('role','status');
        button.after(message);
      }
      message.textContent='Не удалось воспроизвести запись. Нажми ещё раз.';
    };
    app.querySelector('.clip-error')?.remove();
    if(!playClip(button,null,failed)) failed();
    return;
  }
  if (!button.dataset.answer && !['flip','known','again'].includes(button.dataset.review)) stopClip();
  if (button.hasAttribute('data-admin')) {
    closeChapter = openAdmin(app, showMenu);
    return;
  }
  if (button.dataset.deck) {
    reviewAction = review(app, progress);
    return reviewAction(button.dataset.deck);
  }
  const data = button.dataset;
  if (data.meter) {
    const meters = [...app.querySelectorAll('.chapter-meter')];
    const current = meters.findIndex(el=>el.classList.contains('current-meter'));
    const index = (meters.length + current + Number(data.meter)) % meters.length;
    meters[current].classList.remove('current-meter');
    meters[index].classList.add('current-meter');
    app.querySelector('.meter-controls span').textContent=index+1;
    return;
  }
  if ('roof' in data) {
    button.parentElement.querySelector('[role=status]').textContent = data.roof==='1' ? 'Да! На месте мастерской теперь магазин Гэна.' : 'Сравни плоскую середину крыши со старым снимком.';
    return;
  }
  if ('notes' in data) {
    const { words, kana } = decks(progress);
    app.innerHTML = `<main class="content-shell exercise-shell">
      <button class="back" data-menu>← Меню</button>
      <section class="panel exercise-panel">
        <h2>Моя тетрадь</h2>
        <details><summary>Японская озвучка · ▶</summary><p>Нажми кнопку звука рядом со знаком, словом или фразой. В заданиях на слух открой текст, если не можешь включить звук. Маленькие ゃ・ゅ・ょ звучат в сочетаниях きゃ・きゅ・きょ. Маленькую っ послушай в слове きって.</p>
        <small>Голос · <a href="https://hub.aivis-project.com/aivm-models/a59cb814-0083-4369-8542-f51a29e72af7">AivisSpeech: まお</a> · ふつー</small></details>
        ${kana.length ? `<div class="kana-grid">${kana.map(([sign, sound]) =>
          `<div class="kana"><strong lang="ja">${sign}</strong>${sound}${clipButton(sign,true)}</div>`).join('')}</div>`
          : '<p>Здесь появятся первые знаки из истории Кото.</p>'}
        ${words.map(([word, reading, meaning]) =>
          `<p class="word">${picture(word)}<strong lang="ja">${word} ${clipButton(word,true)}</strong><span>${reading}</span><span>${meaning}</span></p>`).join('')}
        <button class="primary" data-practice>Повторение →</button>
      </section></main>`;
    window.scrollTo(0,0);
    return;
  }
  if ('practice' in data) {
    reviewAction = review(app, progress);
    return;
  }
  if (data.review) return reviewAction(data.review);
  if ('menu' in data) {
    if (history.state?.gallery) history.back();
    else showMenu();
    return;
  }
  if (data.season && history.state?.gallery) {
    app.innerHTML = gallery(data.season);
    return;
  }
  if ('cast' in data) {
    history.pushState({gallery: true}, '', '#characters');
    app.innerHTML = gallery();
    window.scrollTo(0, 0);
    return;
  }
  if (practiceSets(progress).some(set => set.quest === data.replay) && complete(data.replay)) {
    const leave = message => {
      if (message) notify(message);
      navigate('journal');
    };
    closeChapter = chapter(app, progress, leave, leave, false, data.replay);
    window.scrollTo(0,0);
    return;
  }
  if ('play' in data) {
    if (activeChapter(progress) < 0) return navigate('map');
    window.scrollTo(0, 0);
    closeChapter = chapter(app, progress, message => { if (message) notify(message); navigate('map'); }, showMenu);
    return;
  }
  if (!progress.storyDone) return;
  if (data.nav) return navigate(data.nav);
  if (data.location) return openLocation(data.location);
  if (data.lesson) return startLesson(data.lesson);
  if (data.reply) {
    if (data.reply === 'correct') { notify('Отлично!'); dialogue = false; }
    else notify('いえ читается «и-э» и означает «дом».');
  } else if (data.item) {
    const item = items.find(entry => entry.id === data.item);
    if (item && collect(progress, item.id)) { notify(item.id==='candy'?'В дневнике появилась история «Лимон пополам»':item.name+(progress.displayed.includes(item.id)?' · добавлено':' · убрано')); commit(); }
  } else if (data.answer && exercise?.stage === 'quiz') {
    const lesson = lessons.find(l => l.id === exercise.id);
    if (exercise.answer === null) {
      grade(progress, 'k:' + lesson.kana[exercise.question], data.answer === lesson.readings[exercise.question]);
      saveProgress(progress);
    }
    exercise.answer = data.answer;
  }
  else if (data.action) {
    switch (data.action) {
      case 'dialogue': dialogue = true; break;
      case 'school-lesson': return navigate('lessons');
      case 'visit': notify('Юи показывает новую страницу своего альбома.'); break;
      case 'quiz': exercise.stage = 'quiz'; setQuestion(); break;
      case 'next': {
        if (exercise.question + 1 === lessons.find(l=>l.id === exercise.id).kana.length) { exercise.rewarded = finishLesson(progress, exercise.id); exercise.stage = 'done'; commit(); }
        else { exercise.question++; setQuestion(); }
        break;
      }
    }
  }
  render();
});
function showMenu() {
  clearTimeout(noticeTimer);
  notice = '';
  app.innerHTML = menu(progress);
  window.scrollTo(0, 0);
}
function restoreMenuRoute() {
  stopClip();
  closeChapter?.();
  if (history.state?.gallery) app.innerHTML = gallery();
  else showMenu();
  window.scrollTo(0, 0);
}
window.addEventListener('popstate', restoreMenuRoute);
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && history.state?.gallery) history.back();
});
restoreMenuRoute();

// The app replaces its screen on navigation. Keep a single animation clock.
new MutationObserver(syncMotion).observe(app, { childList: true });
syncMotion();
