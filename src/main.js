import { syncMotion } from './motion.js';
import { picture, petals } from './art.js';
import { review, decks } from './review.js';
let reviewAction, closeChapter;
import { menu, gallery } from './menu.js';
import { chapter, notebook } from './chapter.js';
import { locations, lessons, items, quests } from './data.js';
import { loadProgress, saveProgress, finishQuest, finishLesson, buyOrEquip } from './state.js';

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
  if (chapterDone() && finishQuest(progress, 'chapter', 100, 50)) notify('Глава завершена! +100 XP · +50 ¥');
  if (!saveProgress(progress)) notify('Сохранение недоступно в этом браузере.');
}
function navigate(next) {
  screen = next;
  exercise = null;
  dialogue = false;
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
const accessible = id => !['park','shop'].includes(id) || progress.route === id || complete(id);
function openLocation(id) {
  if (!accessible(id)) {
    if (!complete('umbrella')) return;
    finishQuest(progress, id);
    commit();
  }
  if (id === 'yui' && !complete('yui')) { notify('Познакомься с Юи на прогулке во второй главе.'); render(); return; }
  if (id === 'school' && !complete('walk')) {
    notify('Сначала пройди с Юи дорогу к школе во второй главе.');
    render();
    return;
  }
  location = id;
  if (id === 'school') { finishQuest(progress, 'school'); commit(); }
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
    <div class="stats"><span class="day">☀ <b>День ${complete('walk') ? 3 : 2}</b></span><div class="xp"><span>Ур. ${level} <b>${progress.xp} XP</b></span><progress max="100" value="${progress.xp % 100}" aria-label="Опыт до следующего уровня"></progress></div><span class="yen" aria-label="Игровые йены">¥ ${progress.yen}</span></div></header>`;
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
  if (!complete('umbrella')) return `<aside class="quest-card panel">
    <div class="eyebrow">Глава 03 · Ряд са</div><h2>Красный зонт</h2>
    <p>Кото и Юи хотят отправить маме открытку. Куда свернуть у остановки?</p>
    <button class="primary" data-play>${progress.umbrellaPage ? 'Продолжить' : 'Встретить Юи'} →</button></aside>`;
  const other = progress.route === 'shop' ? 'park' : 'shop';
  return `<aside class="quest-card panel"><div class="eyebrow">Глава 03 · Пройдена</div>
    <h2>Красный зонт</h2>${accessible(other) ? '<p>Обе дороги исследованы. В тетради новые слова.</p><button class="primary" data-practice>Повторить →</button>' :
    `<p>Осталась ещё одна дорога от остановки.</p><button class="primary" data-location="${other}">Открыть ${locations[other].name.toLowerCase()} →</button>`}</aside>`;
}
function mapScreen() {
  return `<main class="map-page"><div class="map-scene scene"><img src="./assets/town.webp" alt="Яркий японский город у моря в пиксельной графике">${petals()}<div class="map-caption"><b>Котоно</b><span>Весна</span></div>${Object.entries(locations).filter(([id]) => accessible(id)).map(([id, place]) => `<button class="pin ${id === 'yui' && !complete('yui') ? 'locked' : ''}" style="--x:${place.position[0]}%;--y:${place.position[1]}%" data-location="${id}"><span aria-hidden="true">${id === 'yui' && !complete('yui') ? '🔒' : place.icon}</span>${place.name}</button>`).join('')}</div>${questCard()}</main>`;
}
function locationScreen() {
  const place = locations[location];
  if (location === 'shop' || location === 'park') {
    const shop = location === 'shop';
    return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><h1>${place.name}</h1></div>
      <div class="location-grid"><div class="scene interior"><img src="./assets/${place.art}" alt="${place.name}"></div>
      <section class="panel location-panel"><div class="eyebrow">Глава 03</div>
      <h2>${shop ? 'Открытки у окна' : 'У пруда'}</h2>
      <p>${shop ? 'На витрине видна знакомая скамейка. На какой открытке спрятался зонт?' : 'На воде качаются утки, а у скамейки стоит красный зонт.'}</p>
      ${complete('umbrella') ? `<p>${shop ? 'かさ · ка-са — зонт' : 'いし · и-си — камень'}</p><button class="primary" data-lesson="sa">Повторить ряд са →</button>` : '<button class="primary" data-play>К истории →</button>'}
      </section></div></main>`;
  }
  const actions = {
    school: [['dialogue','Поговорить с Юи','46%', '53%'], ['school-lesson','Урок','81%', '27%']],
    home: [['wardrobe','Гардероб','87%', '31%'], ['journal','Тетрадь','25%', '60%']],
    yui: [['visit','Поговорить с Юи','27%', '52%']],
    boutique: [['wardrobe','Покупки','50%', '51%']],
  }[location];
  return `<main class="content-shell"><div class="location-heading"><button class="back" data-nav="map">← Карта</button><div><h1>${place.name}</h1></div><span class="location-clock">${location === 'home' ? '08:00' : location === 'school' ? '09:00' : '16:00'}</span></div><div class="location-grid"><div class="scene interior"><img src="./assets/${place.art}" alt="${place.name}, пиксельная локация">${actions.map(([action, label, x, y]) => `<button class="pin object" style="--x:${x};--y:${y}" data-action="${action}">${label}</button>`).join('')}</div><section class="panel location-panel">${location === 'school' ? schoolPanel() : location === 'yui' ? `<div class="eyebrow">В гостях</div><h2>Юи</h2><p lang="ja" class="japanese">Юи</p><p>Добро пожаловать! Рада, что ты пришла, Кото.</p><button class="primary wide" data-action="visit">Поговорить</button>` : location === 'home' ? `<div class="eyebrow">Твоя комната</div><h2>С возвращением, Кото!</h2><p>До школы ещё неделя. Можно повторить знаки.</p><button class="primary wide" data-nav="wardrobe">Открыть гардероб</button><button class="secondary wide" data-nav="journal">Открыть дневник</button>` : `<div class="eyebrow">Магазин</div><h2>Новый образ</h2><p>За уроки и задания ты получаешь игровые йены. Их можно потратить на предметы.</p><button class="primary wide" data-nav="wardrobe">Посмотреть одежду</button>`}</section></div></main>`;
}
function schoolPanel() {
  if (dialogue) return `<h2>Юи</h2><p>Помнишь цвет моего альбома?</p>
    <button class="answer" data-reply="wrong">いえ</button>
    <button class="answer" data-reply="correct">あお</button>`;
  return `<h2>До начала занятий</h2><p>Юи показывает Кото их будущий класс.</p>
    <button class="primary" data-action="dialogue">Поговорить с Юи</button>
    <button class="secondary" data-nav="lessons">Открыть тетрадь</button>`;
}
function lessonsScreen() {
  return `<main class="content-shell"><div class="section-heading"><div class="eyebrow">JLPT N5 · Азбука</div><h1>Уроки хираганы</h1><p>Изучай по пять символов за раз и закрепляй чтение в упражнениях.</p></div><div class="lesson-list">${lessons.map((lesson, index) => `<article class="panel lesson-card"><div class="lesson-glyph" lang="ja">${lesson.kana[0]}</div><div><span class="eyebrow">Урок ${String(index + 1).padStart(2, '0')} ${progress.completed.includes(lesson.id) ? '· ✓ Пройден' : ''}</span><h2>${lesson.title}</h2><p lang="ja">${lesson.kana.join('　')}</p></div><button class="${progress.completed.includes(lesson.id) ? 'secondary' : 'primary'}" data-lesson="${lesson.id}">${progress.completed.includes(lesson.id) ? 'Повторить' : 'Начать'} →</button></article>`).join('')}</div></main>`;
}
function exerciseScreen() {
  const lesson = lessons.find(entry => entry.id === exercise.id);
  let content;
  if (exercise.stage === 'study') content = `<h2>Запомни пять символов</h2><div class="kana-grid">${lesson.kana.map((kana, i) => `<div class="kana"><strong lang="ja">${kana}</strong><span>${lesson.readings[i]}</span></div>`).join('')}</div><h3>Первые слова</h3>${lesson.words.map(([word, reading, meaning]) => `<p class="word">${picture(word)}<strong lang="ja">${word}</strong><span>${reading}</span><span>${meaning}</span></p>`).join('')}<button class="primary wide" data-action="quiz">Проверить себя →</button>`;
  else if (exercise.stage === 'done') content = `<div class="success-mark">✿</div><h2>Урок завершён!</h2><p>${exercise.rewarded ? 'Ты получила 50 XP и 30 ¥.' : 'Ты повторила все пять знаков.'}</p><button class="primary wide" data-nav="lessons">К урокам →</button>`;
  else {
    const correct = lesson.readings[exercise.question];
    content = `<div class="exercise-progress"><span>Вопрос ${exercise.question + 1} из 5</span><progress max="5" value="${exercise.question + (exercise.answer === correct ? 1 : 0)}"></progress></div><h2>Выбери чтение символа</h2><div class="big-kana" lang="ja">${lesson.kana[exercise.question]}</div><div class="options">${exercise.options.map(option => `<button class="answer ${exercise.answer === option ? option === correct ? 'right' : 'wrong' : ''}" data-answer="${option}" ${exercise.answer === correct ? 'disabled' : ''}>${option}</button>`).join('')}</div><p class="feedback" aria-live="polite">${exercise.answer === null ? '&nbsp;' : exercise.answer === correct ? 'Правильно!' : 'Попробуй ещё раз.'}</p>${exercise.answer === correct ? `<button class="primary wide" data-action="next">${exercise.question === 4 ? 'Завершить' : 'Дальше'} →</button>` : ''}`;
  }
  return `<main class="content-shell exercise-shell"><button class="back" data-nav="lessons">← Уроки</button><section class="panel exercise-panel"><div class="eyebrow">Хирагана · ${lesson.title}</div>${content}</section></main>`;
}
function journalScreen() {
  return `<main class="content-shell"><div class="section-heading"><div class="eyebrow">Мой дневник</div><h1>История Кото</h1></div><div class="journal-grid"><section class="panel padded"><h2>Первое утро дома</h2>${questList()}<p>${chapterDone() ? 'Глава завершена!' : 'Глава в процессе'}</p></section><section class="panel padded"><h2>Знакомства</h2><p class="friend"><span>🌸</span><b>Юи</b><span>${complete('yui') ? 'Подруга · ♥' : 'Ещё не знакомы'}</span></p></section><section class="panel padded vocab"><h2>Слова из истории</h2><p>${notebook(progress)}</p><h2>Изученные символы</h2>${progress.completed.length ? lessons.filter(lesson => progress.completed.includes(lesson.id)).map(lesson => `<div class="kana-grid">${lesson.kana.map((kana, i) => `<div class="kana"><strong lang="ja">${kana}</strong><span>${lesson.readings[i]}</span></div>`).join('')}</div>`).join('') : '<p>Здесь появятся символы после первого урока.</p>'}</section></div></main>`;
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
  if (button.closest('.story')) return;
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
  if ('play' in data) {
    if (complete('umbrella')) return navigate('map');
    window.scrollTo(0, 0);
    closeChapter = chapter(app, progress, () => navigate('map'), showMenu);
    return;
  }
  if (!progress.storyDone) return;
  if (data.nav) return navigate(data.nav);
  if (data.location) return openLocation(data.location);
  if (data.lesson) return startLesson(data.lesson);
  if (data.reply) {
    if (data.reply === 'correct') { if (finishQuest(progress, 'yui', 30, 25)) notify('Новая подруга! +30 XP · +25 ¥'); else notify('Отлично!'); dialogue = false; commit(); }
    else notify('いえ читается «и-э» и означает «дом».');
  } else if (data.item) {
    const item = items.find(entry => entry.id === data.item);
    if (item && buyOrEquip(progress, item)) { notify(`${item.name} — выбрано`); commit(); }
  } else if (data.answer && exercise?.stage === 'quiz') exercise.answer = data.answer;
  else if (data.action) {
    switch (data.action) {
      case 'dialogue': dialogue = true; break;
      case 'school-lesson': return startLesson('a');
      case 'wardrobe': return navigate('wardrobe');
      case 'journal': return navigate('journal');
      case 'visit': notify('Юи зовёт тебя завтра на прогулку.'); break;
      case 'quiz': exercise.stage = 'quiz'; setQuestion(); break;
      case 'next': {
        if (exercise.question === 4) { exercise.rewarded = finishLesson(progress, exercise.id); exercise.stage = 'done'; commit(); }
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
