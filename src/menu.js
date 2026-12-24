import { decks } from './review.js';
import { lessons } from './data.js';
import { chapterLength, walkLength, umbrellaLength } from './chapter.js';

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
  const chapters = [
    ['Первое утро дома', progress.page, chapterLength, progress.storyDone],
    ['Альбом у моря', progress.walkPage, walkLength, progress.quests.includes('walk')],
    ['Красный зонт', progress.umbrellaPage, umbrellaLength, progress.quests.includes('umbrella')],
  ];
  const current = chapters.findIndex(c => !c[3]);
  const active = current === -1 ? 2 : current;
  const [title, page] = chapters[active];
  const action = current === -1 ? 'В город' : page ? 'Продолжить' : active ? 'Начать главу' : 'Начать историю';
  return `<main class="start">
    <header class="coast">
      <div class="balance">Ур. ${1 + Math.floor(progress.xp / 100)} <span>★ ${progress.xp} XP</span> ¥ ${progress.yen}</div>
      <h1>KOTONO<i>Town</i></h1>
    </header>
    <div class="dashboard">
      <section class="panel journey">
        <div class="cover cover-${active === 2 && progress.route === 'shop' ? 'shop' : active}" aria-hidden="true"></div>
        <div class="chapter-info">
          <div class="eyebrow">Глава 0${active+1} · ${current === -1 ? 'Пройдена' : ['Гласные','Ряд ка','Ряд са'][active]}</div>
          <h2>${title}</h2>
          <button class="primary" data-play>▶　${action}</button>
        </div>
      </section>
      <section class="panel record">
        <h2>Мой прогресс</h2>
        ${chapters.map(([name, index, length, done], i) => {
          const value = done ? 100 : Math.min(99, Math.floor(100 * index / (length - 1)));
          return `<div class="chapter-meter"><span>${name}</span>
            <progress value="${value}" max="100" aria-label="Глава ${i+1}"></progress><b>${value}%</b></div>`;
        }).join('')}
        <footer>Знаки <b>${learned.kana.length}</b> Слова <b>${learned.words.length}</b> Уроки <b>${progress.completed.length}/${lessons.length}</b></footer>
      </section>
      <nav class="shelf" aria-label="Разделы">
        <button class="secondary" data-practice><span>↻</span>Повторение</button>
        <button class="secondary" data-notes><span>✎</span>Тетрадь</button>
        <button class="secondary" data-cast><span class="faces" aria-hidden="true"></span>Персонажи</button>
        ${progress.storyDone ? `<button class="secondary" data-nav="map">Карта</button>
          <button class="secondary" data-nav="lessons">Уроки</button>
          <button class="secondary" data-nav="journal">Дневник</button>
          <button class="secondary" data-nav="wardrobe">Гардероб</button>` : ''}
      </nav>
    </div>
  </main>`;
}
