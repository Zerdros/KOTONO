import { petals } from './art.js';
import { decks } from './review.js';
import { lessons } from './data.js';
import { chapterLength, walkLength } from './chapter.js';

const friends = [
  ['Юи', 'Умеет разговорить кого угодно. Собирает обёртки от конфет и знает, в какой пекарне после трёх продают тёплые булочки.'],
  ['Мио', 'Тихая художница. Рисует пассажиров трамвая на полях тетради и мечтает сделать свою первую мангу.'],
  ['Хару', 'После баскетбола бежит в зал автоматов. Уверен, что однажды побьёт городской рекорд в танцевальной игре.'],
  ['Рэн', 'Носит с собой плёночный фотоаппарат. Хочет поймать в кадре последний трамвай на фоне заката над бухтой.'],
];

export function gallery() {
  return `<main class="content-shell">
    <button class="back" data-menu>← Назад в меню</button>
    <h1 class="cast-title">Одноклассники Кото</h1>
    <div class="cast">${friends.map(([name, bio], i) => `
      <article class="panel">
        <div class="portrait" style="background-position:${i % 2 * 100}% ${i < 2 ? 0 : 100}%" role="img" aria-label="${name}"></div>
        <h2>${name}</h2><p>${bio}</p>
      </article>`).join('')}
    </div>
  </main>`;
}

export function menu(progress) {
  const learned = decks(progress);
  const studied = lessons.filter(l => progress.completed.includes(l.id));
  const percent = progress.storyDone ? 100 : Math.min(100, Math.floor(100 * progress.page / (chapterLength - 1)));
  const done = progress.quests.includes('walk');
  const second = done ? 100 : Math.min(100, Math.floor(100 * progress.walkPage / (walkLength - 1)));
  const action = done ? 'Вернуться в город' : progress.storyDone ? (progress.walkPage ? 'Продолжить главу 2' : 'Начать главу 2') : progress.page ? 'Продолжить главу' : 'Начать историю';
  return `<main class="start">${petals()}
    <section class="panel start-panel">
      <h1>KOTONO <i>Town</i></h1>
      <button class="primary" data-play>▶　${action}</button>
      <div class="shortcuts">
        <button class="secondary practice" data-practice>Повторение</button>
        <button class="secondary" data-notes>Тетрадь</button>
      </div>
      ${progress.storyDone ? `<div class="shortcuts">
        ${!done ? '<button class="secondary" data-nav="map">Карта</button>' : ''}
        <button class="secondary" data-nav="lessons">Уроки</button>
        <button class="secondary" data-nav="journal">Дневник</button>
        <button class="secondary" data-nav="wardrobe">Гардероб</button>
      </div>` : ''}
      <button class="secondary" data-cast><span class="faces" aria-hidden="true"></span>Персонажи</button>
      <h2>Мой прогресс</h2>
      <div>Первое утро дома <b>${percent}%</b></div>
      <progress value="${percent}" max="100" aria-label="Глава 1"></progress>
      <div>Альбом у моря <b>${second}%</b></div>
      <progress value="${second}" max="100" aria-label="Глава 2"></progress>
      <div>Уроки <b>${studied.length} / ${lessons.length}</b></div>
      <div>Знаки · Слова <b>${learned.kana.length} · ${learned.words.length}</b></div>
      <footer>Ур. ${1 + Math.floor(progress.xp / 100)}　★ ${progress.xp} XP <b>¥ ${progress.yen}</b></footer>
    </section>
  </main>`;
}
