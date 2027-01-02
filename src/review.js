import { winterTasks } from './christmas.js';
import { clipButton } from './voice.js';
import { dueCards, grade, cardId } from './memory.js';
import { saveProgress } from './state.js';
import { lessons } from './data.js';
import { seenPages, chapters, examMistakes, mayMistakes } from './chapter.js';
import { picture } from './art.js';

export function decks(progress) {
  const words = new Map();
  const kana = new Map();
  for (const p of seenPages(progress)) {
    if (p.word) words.set(p.word, [p.word, p.reading, p.meaning || p.title]);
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
  const all = [...lists.kana, ...lists.words];
  const katakana=lists.kana.filter(([k])=>/^[ァ-ヶ]/u.test(k));
  if(katakana.length){
    lists.kana=lists.kana.filter(([k])=>!/^[ァ-ヶ]/u.test(k));
    lists.katakana=katakana;
  }
  const mistakes = new Set(examMistakes(progress));
  const mayErrors = new Set(mayMistakes(progress));
  const due = () => dueCards(progress, all);
  let warning = '';
  let cards = [];
  let retry = [];
  let index = 0;
  let open = false;
  function show() {
    let content;
    if (!cards.length) {
      const count = due().length;
      const next = Math.min(...all.map(c => progress.memory[cardId(c)]?.due ?? Infinity));
      const delay = Math.max(1, Math.ceil((next - Date.now()) / 60000));
      const wait = delay < 60 ? delay + ' мин' : delay < 1440 ? Math.ceil(delay/60) + ' ч' : Math.ceil(delay/1440) + ' дн';
      content = `<h1>Повторение</h1>
        ${count ? `<p>Пора повторить · ${count}. Сначала трудные карточки.</p>
          <button class="primary" data-review="due">Короткий круг · ${Math.min(5,count)}</button>` :
          all.length ? `<p>Всё повторено. Следующая карточка примерно через ${wait}.</p>` : ''}
        ${all.length ? '<small>Первая проверка через 10 минут. Если помнишь, следующая через день, затем через 3, 7, 14 и 30 дней. Свободная тренировка доступна всегда.</small>' : ''}
        ${mayErrors.size ? `<button class="secondary" data-review="may">Майская прогулка · ошибки (${mayErrors.size})</button>` : ''}
        ${mistakes.size ? `<button class="secondary" data-review="exam">Ошибки контрольной · ${mistakes.size}</button>` : ''}
        ${Object.entries(lists).map(([id, entries]) => `<button class="secondary" data-review="${id}" ${entries.length ? '' : 'disabled'}>
          ${id === 'words' ? 'Слова' : id === 'katakana' ? 'Катакана' : 'Хирагана'} · ${entries.length}</button>`).join('')}
        ${!lists.kana.length ? '<p>Здесь появятся карточки, когда Кото откроет первую коробку.</p><button class="primary" data-play>К истории →</button>' : ''}`;
    } else if (index === cards.length) {
      content = `<h2>Круг завершён</h2><p>Знаю · ${index - retry.length} из ${index}</p>
        ${retry.length ? `<button class="primary" data-review="retry">Повторить трудные · ${retry.length}</button>` :
          due().length ? '<button class="primary" data-review="due">Следующий круг →</button>' : '<p>На сейчас всё. Карточки вернутся по расписанию.</p>'}`;
    } else {
      const [sign, reading, meaning] = cards[index];
      const reverse = meaning && progress.memory[cardId(cards[index])]?.level % 2 === 1;
      content = `<div>Карточка ${index + 1} из ${cards.length}</div>
        <p>${reverse ? 'Вспомни слово по-японски' : meaning ? 'Прочитай и вспомни значение' : 'Как звучит знак?'}</p>
        ${reverse ? `<h2>${meaning}</h2>` : `<strong class="reading" lang="ja">${sign}</strong>`}
        ${open ? `<div class="solution">${reverse ? `<strong class="reading" lang="ja">${sign}</strong>` : ''}${meaning ? picture(sign) : ''}<h2>${reading}</h2><p>${meaning || ''}</p>${clipButton(sign)}</div>
        <button class="secondary" data-review="again">Ещё раз</button>
        <button class="primary" data-review="known">Знаю →</button>` :
        '<button class="primary" data-review="flip">Показать ответ</button>'}`;
    }
    app.innerHTML = `<main class="content-shell exercise-shell"><button class="back" data-menu>← Меню</button>
      <section class="panel exercise-panel">${warning}${content}
      ${cards.length ? '<button class="back" data-review="list">Выбрать набор</button>' : ''}</section></main>`;
    window.scrollTo(0,0);
  }
  show();
  return action => {
    if (action === 'flip') open = true;
    else if (action === 'again' || action === 'known') {
      grade(progress, cardId(cards[index]), action === 'known');
      warning = saveProgress(progress) ? '' : '<p>Сохранение недоступно.</p>';
      if (action === 'again') retry.push(cards[index]);
      index++;
      open = false;
    } else {
      const chapterSet = { newYear:'newYear', library:'atlas', pond:'pond', bridge:'bridgeTrip', classroom:'firstDay', covered:'rain', lab:'photo', lunch:'lunch', prints:'prints', covers:'covers', milk:'milk', parcel:'parcel', picnic:'picnic', tanabata:'tanabata', bus:'bus', shore:'shore', matsuri:'matsuri', window:'window', blueKey:'blueKey', album:'album', onAir:'onAir', arrival:'arrival', binding:'binding' }[action];
      if (action === 'christmas') {
        const ids = new Set(winterTasks.map(p=>p.card).filter(Boolean));
        cards = all.filter(c=>ids.has(cardId(c)));
      } else if (action === 'may') cards = all.filter(c => mayErrors.has(cardId(c)));
      else if (action === 'exam') cards = all.filter(c => mistakes.has(cardId(c)));
      else if (chapterSet) {
        const words = chapters.find(c => c.quest === chapterSet).pages.map(p => p.word).filter(Boolean);
        cards = lists.words.filter(([w]) => words.includes(w));
      } else cards = action === 'due' ? due().slice(0,5) : action === 'retry' ? retry : [...(lists[action] || [])];
      if (action !== 'due') for (let i = cards.length - 1; i > 0; i--) {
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
