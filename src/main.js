import { bookplate } from './book.js';
import { stars } from './tram.js';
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
import { chapter, savedExam, storyDay, notebook, activeChapter, chapters, topic } from './chapter.js';
import { locations, lessons, items, quests } from './data.js';
import { loadProgress, saveProgress, finishLesson, buyOrEquip } from './state.js';

const app = document.querySelector('#app');
const progress = loadProgress();
let screen = 'map';
let location = 'school';
let dialogue = false;
let exercise = null;
let notice = '';
let noticeTimer;
const nav = [['map','⌖','Карта'], ['lessons','▤','Уроки'], ['journal','▧','Дневник'], ['wardrobe','♧','Гардероб']];
const selected = slot => items.find(item => item.id === progress.equipped[slot]);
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
  covered:{ name:'Крытая галерея', text:'У самой скамейки по-прежнему сухо. Вспомни пять слов из альбома Кото.' },
  gym:{ name:'Спортзал', text:'Хару проверил шнурки на обоих кедах. До тренировки можно повторить фразы.' },
};
const accessible = id => complete(id) || (!Object.hasOwn(wings,id) && !['park','grocery','library','bridge','tram','lab'].includes(id));
function openLocation(id) {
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
  const level = Math.floor(progress.xp / 100) + 1;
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
    <h2>Чья это книга?</h2><p>Путеводитель ждёт первого читателя в библиотеке.</p><button class="secondary" data-nav="journal">Дневник</button>
    <button class="primary" data-practice>Повторить →</button></aside>`;
  const prompts = ['','','Юи зовёт в парк нарисовать открытку для мамы.', 'На кухне пахнет ужином. Маме нужна помощь.', 'Юи ждёт у продуктового магазина. Не забудь список!', 'Вспомни 10 знаков и 10 слов из первых пяти глав.', 'Юи ждёт у окна в городской библиотеке.', 'Кто нарисовал звезду на карте? Подпиши рисунок и ответь Юи.', 'Юи ждёт у пруда. Загляни под скамейку и найди синюю звезду.', 'Юи ждёт у красного моста. Возьми альбом для новой страницы путеводителя.', 'Первый день в школе. Юи и Мио ждут у моста с тремя булочками.', 'Классный час в 1-Б. Представься и расскажи о том, что любишь.', meeting(progress).plan, storyDay(progress)===9 ? (progress.rainPage < 2 ? 'После уроков верни атлас в библиотеку вместе с Юи.' : 'Обсуди с мамой новый маршрут для путеводителя.') : '17 апреля. Помоги Хару найти кед и отметь на карте сухой путь.',complete('lab') ? '24 апреля. Посмотри, кто попал в кадр Рэна.' : '24 апреля. Хару ждёт у ворот. Пора на старую остановку!', storyDay(progress)===24 ? '25 апреля. Мама ждёт ответа на вчерашний вопрос.' : '28 апреля. Подпиши путеводитель вместе с друзьями.'];
  const { title, key } = chapters[current];
  return `<aside class="quest-card panel"><div class="eyebrow">Глава ${String(current+1).padStart(2,'0')} · ${topic(chapters[current])}</div>
    <h2>${title}</h2><p>${prompts[current]}</p>
    <button class="primary" data-play>${progress[key] ? 'Продолжить' : 'Начать главу'} →</button></aside>`;
}
function mapScreen() {
  return `<main class="map-page"><div class="map-scene scene"><img src="./assets/town.webp" alt="Яркий японский город у моря в пиксельной графике">${petals()}<div class="map-caption"><b>Котоно</b><span>Весна</span></div>${Object.entries(locations).filter(([id]) => accessible(id)).map(([id, place]) => `<button class="pin ${id === 'yui' && !complete('yui') ? 'locked' : ''}" style="--x:${place.position[0]}%;--y:${place.position[1]}%" data-location="${id}"><span aria-hidden="true">${id === 'yui' && !complete('yui') ? '🔒' : place.icon}</span>${place.name}</button>`).join('')}</div>${questCard()}</main>`;
}
function locationScreen() {
  if (location==='tram' || location==='lab') {
    const lab = location==='lab';
    const name = lab ? 'Фотолаборатория' : 'Старая остановка';
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><h1>${name}</h1></div>
      <div class="location-grid"><div class="scene interior"><img src="./assets/${location}.webp" alt="${name}"></div>
      <section class="panel location-panel">${lab ? guests([9]) : complete('ren') ? guests([15]) : ''}
      ${complete('lab') ? `<button class="secondary" data-location="${lab?'tram':'lab'}">${lab?'К остановке':'В фотолабораторию'} →</button>` : ''}
      ${complete('photo') ? `<p>${stars(progress)}</p><button class="primary" data-lesson="wa">Повторить わ・を・ん</button>
      <button class="secondary" data-deck="lab">Два слова из фотолаборатории</button>
      <button class="secondary" data-replay="photo">Собрать фразы</button>` : '<button class="primary" data-play>К истории →</button>'}</section></div></main>`;
  }
  if (Object.hasOwn(wings,location)) {
    const wing = wings[location];
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-location="school">← Школа</button><h1>${wing.name}</h1></div>
      <div class="location-grid"><div class="scene interior"><div class="stage outside" style="background:url(./assets/${location}.webp) center / cover"></div></div>
      <section class="panel location-panel">${complete('haru') ? guests([14]) : ''}
      ${complete('rain') ? `<p>${wing.text}</p><button class="primary" data-lesson="ra">Повторить ряд ра</button>
        ${location==='covered' ? '<button class="secondary" data-deck="covered">Пять слов из галереи</button>' : '<button class="secondary" data-replay="rain">Собрать фразы</button>'}` :
        '<button class="primary" data-play>Вернуться к истории</button>'}</section></div></main>`;
  }
  const place = locations[location];
  if (location === 'bridge') {
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><h1>Красный мост</h1></div>
      <div class="location-grid"><div class="scene interior"><img src="./assets/bridge.webp" alt="Красный мост над ручьём у моря"></div>
      <section class="panel location-panel"><div class="eyebrow">Глава 10</div><h2>Кошка над мостом</h2>
      ${complete('bridgeTrip') ? '<p>Здесь Мио поставила третью звезду в путеводителе.</p><button class="primary" data-lesson="ma">Повторить ряд ма</button><button class="secondary" data-deck="bridge">Шесть слов у моста</button><button class="secondary" data-replay="bridgeTrip">Собрать фразы</button>' : '<button class="primary" data-play>К истории →</button>'}
      </section></div></main>`;
  }
  if (location === 'library') {
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><h1>Библиотека</h1></div>
      <div class="location-grid"><div class="scene interior"><img src="./assets/library.webp" alt="Читальный зал у моря"></div>
      <section class="panel location-panel"><div class="eyebrow">Глава 07</div><h2>Атлас у окна</h2>
      ${complete('atlas') ? '<p>Загляни в атлас и вспомни названия морских обитателей.</p><button class="primary" data-deck="library">Повторить шесть слов</button>' : '<button class="primary" data-play>К истории →</button>'}
      ${complete('book') ? '<h2>Чья это книга?</h2><button class="secondary" data-replay="book">Повторить фразы с は</button>' : complete('photo') ? '<button class="primary" data-play>Глава 16 · Чья это книга?</button>' : ''}
      </section></div></main>`;
  }
  if (location === 'grocery' || location === 'park') {
    const market = location === 'grocery';
    const pondVisit = !market && complete('sentences');
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><h1>${place.name}</h1></div>
      <div class="location-grid"><div class="scene interior"><img src="./assets/${place.art}" alt="${place.name}"></div>
      <section class="panel location-panel"><div class="eyebrow">Глава ${market ? '05' : pondVisit ? '09' : '03'}</div>
      <h2>${market ? 'Под полосатым навесом' : 'У пруда'}</h2>
      <p>${market ? 'Здесь Кото и Юи выбирают продукты к ужину.' : pondVisit ? (complete('pond') ? 'Здесь Кото и Юи начали рисовать общий путеводитель.' : 'Юи оставила для Кото подсказку под скамейкой.') : 'На воде качаются утки, а у скамейки стоит красный зонт.'}</p>
      ${market ? guests([5]) : ''}
      ${pondVisit ? (complete('pond') ? '<button class="primary" data-lesson="ha">Повторить ряд ха →</button><button class="secondary" data-deck="pond">Шесть слов у пруда</button><button class="secondary" data-replay="pond">Собрать фразы</button>' : '<button class="primary" data-play>К звезде под скамейкой →</button>') : ''}
      ${complete(market ? 'groceries' : 'umbrella') ? `<p>${market ? 'きのこ · ки-но-ко — гриб' : 'いし · и-си — камень'}</p><button class="primary" data-lesson="${market ? 'na' : 'sa'}">Повторить ряд ${market ? 'на' : 'са'} →</button>` : '<button class="primary" data-play>К истории →</button>'}
      </section></div></main>`;
  }
  const actions = {
    school: [['dialogue','Поговорить с Юи','46%', '53%'], ['school-lesson','Урок','81%', '27%']],
    home: [['wardrobe','Гардероб','87%', '31%'], ['journal','Тетрадь','25%', '60%']],
    yui: [['visit','Поговорить с Юи','27%', '52%']],
    boutique: [['wardrobe','Покупки','50%', '51%']],
  }[location];
  return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><div><h1>${place.name}</h1></div><span class="location-clock">День ${storyDay(progress)}</span></div><div class="location-grid"><div class="scene interior"><img src="./assets/${place.art}" alt="${place.name}, пиксельная локация">${actions.map(([action, label, x, y]) => `<button class="pin object" style="--x:${x};--y:${y}" data-action="${action}">${label}</button>`).join('')}</div><section class="panel location-panel">${location === 'school' ? schoolPanel() : location === 'yui' ? `<div class="eyebrow">В гостях</div><h2>Юи</h2><p>Добро пожаловать! Рада, что ты пришла, Кото.</p><button class="primary wide" data-action="visit">Поговорить</button>` : location === 'home' ? `<div class="eyebrow">Твоя комната</div><h2>С возвращением, Кото!</h2><p>${storyDay(progress) >= 24 ? (storyDay(progress)+1)+' апреля. До майских выходных осталось совсем немного' : storyDay(progress) === 23 ? '24 апреля. У моря уже совсем тепло' : storyDay(progress) === 16 ? '17 апреля. Неделя пролетела незаметно' : storyDay(progress) === 9 ? 'Сегодня второй день в школе' : storyDay(progress) === 8 ? 'Сегодня первый день в школе' : 'До школы ещё ' + ['','один день','два дня','три дня','четыре дня','пять дней','шесть дней','семь дней'][8-storyDay(progress)]}. Можно повторить знаки.</p><button class="primary wide" data-nav="wardrobe">Открыть гардероб</button><button class="secondary wide" data-nav="journal">Открыть дневник</button>` : `<div class="eyebrow">Магазин</div><h2>Новый образ</h2><p>За уроки и задания ты получаешь игровые йены. Их можно потратить на предметы.</p><button class="primary wide" data-nav="wardrobe">Посмотреть одежду</button>`}</section></div></main>`;
}
function schoolPanel() {
  if (dialogue) return `<h2>Юи</h2><p>Помнишь цвет моего альбома?</p>
    <button class="answer" data-reply="wrong">いえ</button>
    <button class="answer" data-reply="correct">あお</button>`;
  if (complete('firstDay')) return `<h2>Класс 1-Б · ${storyDay(progress)>=23 ? (storyDay(progress)+1)+' апреля' : storyDay(progress)===16 ? '17 апреля' : complete('questions') ? 'После занятий' : complete('speech') ? 'Второй день' : progress.speechPage ? 'Классный час' : 'Перемена'}</h2>${guests([6])}
    ${Object.entries(wings).filter(([id])=>complete(id)).map(([id,w])=>`<button class="secondary" data-location="${id}">${w.name} →</button>`).join('')}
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
  if (exercise.stage === 'study') content = `<h2>Запомни знаки · ${lesson.kana.length}</h2><p>На проверке выбери чтение латинскими буквами.</p><div class="kana-grid">${lesson.kana.map((kana, i) => `<div class="kana"><strong lang="ja">${kana}</strong><span>${readings.get(kana) || lesson.readings[i]}</span></div>`).join('')}</div><h3>Первые слова</h3>${lesson.words.map(([word, reading, meaning]) => `<p class="word">${picture(word)}<strong lang="ja">${word}</strong><span>${reading}</span><span>${meaning}</span></p>`).join('')}<button class="primary wide" data-action="quiz">Проверить себя →</button>`;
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
function journalScreen() {
  return `<main class="content-shell"><div class="section-heading"><div class="eyebrow">Мой дневник</div><h1>История Кото</h1></div><div class="journal-grid">${complete('questions') ? guidePage() : ''}${introduction(progress)}${complete('speech') ? souvenir(progress) : ''}${complete('book') ? bookplate() : ''}${grammarNotes(progress)}${savedExam(progress)}<section class="panel padded"><h2>Первое утро дома</h2>${questList()}<p>${chapterDone() ? 'Глава завершена!' : 'Глава в процессе'}</p></section><section class="panel padded"><h2>Знакомства</h2>${complete('photo') ? '<p>'+stars(progress)+'</p>' : ''}${complete('ren') ? guests([15]) : ''}${complete('lab') ? guests([9]) : ''}${complete('haru') ? guests([14]) : ''}${complete('atlas') ? guests([8]) : ''}${complete('teacher') ? guests([6]) : ''}<p class="friend"><span>🌸</span><b>Юи</b><span>${complete('yui') ? 'Подруга · ♥' : 'Ещё не знакомы'}</span></p><p class="friend"><span>✎</span><b>Мио</b><span>${complete('mio') ? 'Художница · ♥' : 'Ещё не знакомы'}</span></p></section><section class="panel padded vocab"><h2>Слова из истории</h2><p>${notebook(progress)}</p><h2>Пройденные ряды</h2>${progress.completed.length ? lessons.filter(lesson => progress.completed.includes(lesson.id)).map(lesson => `<div class="kana-grid">${lesson.kana.map((kana, i) => `<div class="kana"><strong lang="ja">${kana}</strong><span>${readings.get(kana) || lesson.readings[i]}</span></div>`).join('')}</div>`).join('') : '<p>Здесь появятся символы после первого урока.</p>'}</section></div></main>`;
}
function wardrobeScreen() {
  return `<main class="content-shell"><div class="section-heading"><div class="eyebrow">Мой образ · ¥ ${progress.yen}</div><h1>Гардероб</h1><p>Выбирай одежду и причёски за игровые йены.</p></div><div class="wardrobe-grid"><div class="scene outfit-preview"><img src="./assets/home.webp" alt="Кото в своей комнате"><div class="outfit-label">${selected('clothing').name} · ${selected('hair').name}</div></div><section class="panel padded"><p class="muted">Смена экипировки сохраняется в профиле. Иллюстрация пока показывает стартовую форму.</p>${['clothing','hair'].map(slot => `<h2>${slot === 'clothing' ? 'Одежда' : 'Причёски'}</h2><div class="item-list">${items.filter(item => item.slot === slot).map(item => { const owned = progress.unlocked.includes(item.id); const equipped = progress.equipped[slot] === item.id; return `<article class="item"><span class="item-icon" style="--item-color:${item.color}">${item.icon}</span><div><b>${item.name}</b><small>${equipped ? 'Надето' : owned ? 'В гардеробе' : `¥ ${item.price}`}</small></div><button class="secondary" data-item="${item.id}" ${equipped || (!owned && progress.yen < item.price) ? 'disabled' : ''}>${equipped ? '✓' : owned ? 'Надеть' : 'Купить'}</button></article>`; }).join('')}</div>`).join('')}</section></div></main>`;
}
function render() {
  const view = { map: mapScreen, location: locationScreen, lessons: lessonsScreen, exercise: exerciseScreen, journal: journalScreen, wardrobe: wardrobeScreen }[screen];
  app.innerHTML = `${header()}${view()}<nav class="mobile-nav" aria-label="Основные разделы">${navigation()}</nav><div id="toast" class="toast" role="status" ${notice ? '' : 'hidden'}>${notice}</div>`;
}
app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.closest('.story, .qa')) return;
  if (button.hasAttribute('data-admin')) {
    closeChapter = openAdmin(app, showMenu);
    return;
  }
  if (button.dataset.deck) {
    reviewAction = review(app, progress);
    return reviewAction(button.dataset.deck);
  }
  const data = button.dataset;
  if ('notes' in data) {
    const { words, kana } = decks(progress);
    app.innerHTML = `<main class="content-shell exercise-shell">
      <button class="back" data-menu>← Меню</button>
      <section class="panel exercise-panel">
        <h2>Моя тетрадь</h2>
        ${kana.length ? `<div class="kana-grid">${kana.map(([sign, sound]) =>
          `<div class="kana"><strong lang="ja">${sign}</strong>${sound}</div>`).join('')}</div>`
          : '<p>Здесь появятся первые знаки из истории Кото.</p>'}
        ${words.map(([word, reading, meaning]) =>
          `<p class="word">${picture(word)}<strong lang="ja">${word}</strong><span>${reading}</span><span>${meaning}</span></p>`).join('')}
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
    if (item && buyOrEquip(progress, item)) { notify(`${item.name} — выбрано`); commit(); }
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
      case 'wardrobe': return navigate('wardrobe');
      case 'journal': return navigate('journal');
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
