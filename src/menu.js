import { sceneFrame } from './art.js';
import { levelOf } from './room.js';
import { seasonFor, seasonGallery } from './seasons.js';
import { meeting } from './questions.js';
import { castGroup, people, portrait } from './people.js';
import { decks } from './review.js';
import { lessons } from './data.js';
import { dueCards } from './memory.js';
import { chapters, activeChapter, storyDay, topic } from './chapter.js';

const friends = [
  ['Юи', 'Умеет разговорить кого угодно. Собирает обёртки от конфет и знает, в какой пекарне после трёх продают тёплые булочки.'],
  ['Мио', 'Тихая художница. Рисует пассажиров трамвая на полях тетради и мечтает сделать свою первую мангу.'],
  [people[14][0], people[14][2]],
  [people[15][0], people[15][2]],
];

export function gallery(season='spring') {
  return `<main class="content-shell">
    <button class="back" data-menu>← Назад в меню</button>
    <h1 class="cast-title">Персонажи</h1>${seasonGallery(season)}<h2 class="cast-title">Друзья Кото</h2>
    <div class="cast">${friends.map(([name, bio], i) => `
      <article class="panel">
        ${i >= 2 ? portrait(i+12) : `<div class="portrait" style="background-position:${i * 100}% 0" role="img" aria-label="${name}"></div>`}
        <h2>${name}</h2><p>${bio}</p>
      </article>`).join('')}
    </div>
    ${castGroup('Ещё трое из 1-Б',[0,1,2])}
    ${castGroup('Классный руководитель и студсовет',[6,3,4])}
    ${castGroup('Семья Кото',[7,10])}
    ${castGroup('В городе',[5,8,9,11,12,13])}
  </main>`;
}

export function menu(progress) {
  const learned = decks(progress);
  const due = dueCards(progress, [...learned.kana, ...learned.words]).length;
  const current = activeChapter(progress);
  const active = current === -1 ? chapters.length - 1 : current;
  const { title, key } = chapters[active];
  const page = progress[key];
  const action = current === -1 ? 'В город' : page ? 'Продолжить' : active ? 'Начать главу' : 'Начать историю';
  return `<main class="start">
    <header class="coast ${seasonFor(storyDay(progress))}">
      <div class="balance">Ур. ${levelOf(progress.xp)} <span>★ ${progress.xp} XP</span> ¥ ${progress.yen}</div>
      <h1>KOTONO<i>Town</i></h1>
    </header>
    <div class="dashboard">
      <section class="panel journey">
        <div class="cover cover-${active}" ${chapters[active].quest==='questions' ? `style="background:url(./assets/${meeting(progress).scene}.webp) center / cover"` : ''} aria-hidden="true">${active===0 ? sceneFrame(0) : ''}</div>
        <div class="chapter-info">
          <div class="eyebrow">Глава ${String(active+1).padStart(2,'0')} · ${current === -1 ? 'Пройдена' : topic(chapters[active])}</div>
          <h2>${title}</h2>
          <button class="primary" data-play>▶　${action}</button>
        </div>
      </section>
      <button class="qa-link" data-admin>Проверить главы 1–${chapters.length} →</button>
      <section class="panel record">
        <div class="meter-controls">
          <button data-meter="-1" aria-label="Предыдущая глава">‹</button>
          <b>Мой прогресс · <span>${active+1}</span> / ${chapters.length}</b>
          <button data-meter="1" aria-label="Следующая глава">›</button>
        </div>
        <h2>Мой прогресс</h2><small>Проценты показывают, сколько сюжета пройдено.</small>
        ${chapters.map(({title: name, key, pages}, i) => {
          const index = progress[key], length = pages.length;
          const done = current === -1 || current > i;
          const value = done ? 100 : Math.min(99, Math.floor(100 * index / (length - 1)));
          return `<div class="chapter-meter${i===active ? ' current-meter' : ''}"><span>${name}</span>
            <progress value="${value}" max="100" aria-label="Глава ${i+1}"></progress><b>${value}%</b></div>`;
        }).join('')}
        <footer>Знаки <b>${learned.kana.length}</b> Слова <b>${learned.words.length}</b> Уроки <b>${progress.completed.length}/${lessons.length}</b></footer>
      </section>
      <nav class="shelf" aria-label="Разделы">
        <button class="secondary" data-practice><span>↻</span>Повторение${due ? ' · ' + due : ''}</button>
        <button class="secondary" data-notes><span>✎</span>Тетрадь</button>
        <button class="secondary" data-cast><span class="faces" aria-hidden="true"></span>Персонажи</button>
        ${progress.storyDone ? `<button class="secondary" data-nav="map">Карта</button>
          <button class="secondary" data-nav="lessons">Уроки</button>
          <button class="secondary" data-nav="journal">Дневник</button>
          <button class="secondary" data-nav="room">Комната</button>` : ''}
      </nav>
    </div>
  </main>`;
}
