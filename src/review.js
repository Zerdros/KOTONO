import { lessons } from './data.js';
import { seenPages } from './chapter.js';
import { picture } from './art.js';

export function decks(progress) {
  const words = new Map();
  const kana = new Map();
  for (const p of seenPages(progress)) {
    if (p.word) words.set(p.word, [p.word, p.reading, p.title]);
    if (p.kana) kana.set(p.kana, [p.kana, p.sound]);
  }
  for (const lesson of lessons.filter(l => progress.completed.includes(l.id))) {
    for (const entry of lesson.words) if (!words.has(entry[0])) words.set(entry[0], entry);
    lesson.kana.forEach((sign,i) => {
      if (!kana.has(sign)) kana.set(sign, [sign, lesson.readings[i]]);
    });
  }
  return { words: [...words.values()], kana: [...kana.values()] };
}

export function review(app, progress) {
  const lists = decks(progress);
  let cards = [];
  let retry = [];
  let index = 0;
  let open = false;
  function show() {
    let content;
    if (!cards.length) {
      content = `<h1>Повторение</h1>
        ${Object.entries(lists).map(([id, entries]) => `<button class="secondary" data-review="${id}" ${entries.length ? '' : 'disabled'}>
          ${id === 'words' ? 'Слова' : 'Хирагана'} · ${entries.length}</button>`).join('')}
        ${!lists.kana.length ? '<p>Здесь появятся карточки, когда Кото откроет первую коробку.</p><button class="primary" data-play>К истории →</button>' : ''}`;
    } else if (index === cards.length) {
      content = `<h2>Круг завершён</h2><p>Знаю · ${index - retry.length} из ${index}</p>
        ${retry.length ? `<button class="primary" data-review="retry">Повторить трудные · ${retry.length}</button>` : ''}`;
    } else {
      const [sign, reading, meaning] = cards[index];
      content = `<div>Карточка ${index + 1} из ${cards.length}</div>
        <strong class="reading" lang="ja">${sign}</strong>
        ${open ? `<div class="solution">${meaning ? picture(sign) : ''}<h2>${reading}</h2><p>${meaning || ''}</p></div>
        <button class="secondary" data-review="again">Ещё раз</button>
        <button class="primary" data-review="known">Знаю →</button>` :
        '<button class="primary" data-review="flip">Показать ответ</button>'}`;
    }
    app.innerHTML = `<main class="content-shell exercise-shell"><button class="back" data-menu>← Меню</button>
      <section class="panel exercise-panel">${content}
      ${cards.length ? '<button class="back" data-review="list">Выбрать набор</button>' : ''}</section></main>`;
    window.scrollTo(0,0);
  }
  show();
  return action => {
    if (action === 'flip') open = true;
    else if (action === 'again' || action === 'known') {
      if (action === 'again') retry.push(cards[index]);
      index++;
      open = false;
    } else {
      cards = action === 'retry' ? retry : [...(lists[action] || [])];
      for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }
      retry = [];
      index = 0;
      open = false;
    }
    show();
  };
}
