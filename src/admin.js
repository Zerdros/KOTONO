import { favorites } from './firstDay.js';
import { chapters, chapter } from './chapter.js';
import { loadProgress } from './state.js';

// Local QA switch only. No account, server permissions or saved session.
export async function checkCode(code) {
  if (typeof code !== 'string' || !/^[0-9]{6}$/.test(code)) return false;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2,'0')).join('') ===
    '6460662e217c7a9f899208dd70a2c28abdea42f128666a9b78e6c0c064846493';
}

export function previewProgress(number, page = 0) {
  const progress = loadProgress({ getItem: () => null });
  progress.storyDone = number > 0;
  for (const previous of chapters.slice(0, number)) {
    progress.quests.push(previous.quest);
    if (previous.lesson) progress.completed.push(previous.lesson);
    progress[previous.key] = previous.pages.length - 1;
  }
  progress[chapters[number].key] = page;
  if (chapters[number].personalize || chapters[number].pages[page]?.intro) progress.favorite = 0;
  return progress;
}

export function openAdmin(app, onExit, verify = checkCode) {
  let stopChapter;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  function close() {
    stopChapter?.();
    controller.abort();
  }
  function display(content) {
    app.innerHTML = `<main class="content-shell qa">
      <button class="back" data-exit>← Выйти в меню</button>${content}</main>`;
    window.scrollTo(0,0);
  }
  let selected = 0;
  function list() {
    const c = chapters[selected];
    display(`<div class="section-heading"><div class="eyebrow">Тест · Без сохранения</div>
      <h1>Проверка глав</h1><p>Можно начать с любой сцены. Ответы и награды не меняют прогресс игры.</p></div>
      <section class="panel padded chapter-picker">
        <label>Глава<select data-chapter>${chapters.map((entry,i)=>
          `<option value="${i}" ${i===selected?'selected':''}>${i+1}. ${entry.title}</option>`).join('')}</select></label>
        <label>Сцена<select data-scene>${c.pages.map((p,j)=>
          `<option value="${j}">${j+1}. ${p.title}</option>`).join('')}</select></label>
        ${c.quest==='may' ? '<select aria-label="Пятая звезда" data-star><option>У остановки</option><option>У фотолаборатории</option></select>' : ''}
        ${c.personalize ? `<label>Выбор Кото<select data-favorite>${favorites.map(([,ru],j)=>`<option value="${j}">${ru}</option>`).join('')}</select></label>` : ''}
        <button class="primary" data-launch="${selected}">Открыть главу ${selected+1} →</button></section>`);
  }
  app.addEventListener('change', event => {
    if (!unlocked || !event.target.matches('[data-chapter]')) return;
    selected = Number(event.target.value);
    list();
  }, options);
  display(`<form class="panel padded qa-login">
    <h1>Проверка глав</h1><label for="access-code">Тестовый PIN · только просмотр без сохранения</label>
    <input id="access-code" type="password" inputmode="numeric" autocomplete="off" required pattern="[0-9]{6}" maxlength="6">
    <div role="alert"></div><button class="primary" type="submit">Войти</button></form>`);
  const form = app.querySelector('form');
  let unlocked = false;
  const input = form.querySelector('input');
  input.focus();
  form.addEventListener('submit',async event => {
    event.preventDefault();
    if (!globalThis.crypto?.subtle) {
      form.querySelector('[role=alert]').textContent = 'Для входа открой игру через localhost или HTTPS.';
      return;
    }
    const check = verify(input.value);
    input.value = '';
    const ok = await check;
    if (controller.signal.aborted || !form.isConnected) return;
    if (ok) {
      unlocked = true;
      list();
    }
    else {
      form.querySelector('[role=alert]').textContent = 'Неверный PIN. Попробуй ещё раз.';
      input.focus();
    }
  }, options);
  app.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-exit')) {
      close();
      onExit();
    } else if (button.hasAttribute('data-launch') && unlocked) {
      const n = Number(button.dataset.launch);
      const page = Number(button.parentElement.querySelector('[data-scene]').value);
      const progress = previewProgress(n,page);
      const favorite = button.parentElement.querySelector('[data-favorite]');
      const star=button.parentElement.querySelector('[data-star]');
      if (star) progress.star=star.selectedIndex;
      if (favorite) progress.favorite = Number(favorite.value);
      stopChapter = chapter(app, progress, list, list, true);
      window.scrollTo(0,0);
    }
  }, options);
  return close;
}
