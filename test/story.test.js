import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadProgress, saveProgress } from '../src/state.js';
import { cardId, dueCards, introduce, grade } from '../src/memory.js';

globalThis.Image = class {};
globalThis.window = { scrollTo() {} };
const { chapter, activeChapter, chapters } = await import('../src/chapter.js');
const { decks, review } = await import('../src/review.js');
const { previewProgress, checkCode } = await import('../src/admin.js');
const { examPages } = await import('../src/exam.js');
const studied = chapters.slice(0,5).flatMap(c => c.pages);
const { menu } = await import('../src/menu.js');

function storage(initial) {
  let save = JSON.stringify(initial);
  globalThis.localStorage = { getItem: () => save, setItem: (_, value) => { save = value; } };
  return loadProgress();
}
function screen() {
  return {
    addEventListener(_, fn) { this.handle = fn; },
    removeEventListener() { this.handle = null; },
    querySelector() { return this.panel = {}; },
    click(key = 'forward', value = '') {
      assert.match(this.innerHTML + this.panel?.innerHTML, new RegExp('data-' + key));
      const button = { dataset: { [key]: String(value) }, hasAttribute: attr => attr === 'data-' + key };
      this.handle({ target: { closest: () => button } });
    },
  };
}

test('Весь сюжет с нуля, все чтения введены, ошибки, паузы и сохранения', () => {
  let progress = storage();
  const app = screen();
  const signs = new Set(), cards = new Set();
  for (const [i, section] of chapters.entries()) {
    assert.equal(activeChapter(progress), i);
    assert.ok(menu(progress).includes(section.title));
    let finished = false;
    const start = () => chapter(app, progress, () => { finished = true; }, () => {});
    start();
    assert.equal(progress.quests.includes('grocery'), i >= 4);
    const exam = section.quest === 'exam';
    const pages = exam ? examPages(studied,progress.exam.seed) : section.pages;
    for (const [j, page] of pages.entries()) {
      assert.equal(progress[section.key], j);
      assert.ok(app.innerHTML.includes(page.title));
      if (page.kana) {
        signs.add(page.kana);
        cards.add('k:' + page.kana);
      }
      if (page.word) cards.add('w:' + page.word);
      for (const sign of JSON.stringify(page).match(/[ぁ-ゖ]/gu) || []) assert.ok(signs.has(sign), page.title + ' ' + sign);
      if (i === 2) {
        assert.ok(!page.choice);
        if (j === 2) assert.ok(progress.quests.includes('park'));
      }
      if (page.pause) {
        app.click('mini','begin');
        assert.ok(app.panel.innerHTML.includes('Показать ответ'));
        app.click('mini','flip');
        app.click('mini','known');
        app.click('mini','end');
        app.click('pause');
        progress = loadProgress();
        start();
        assert.equal(progress[section.key], j);
      }
      if (page.answers) {
        assert.ok(cards.has(page.card), page.title);
        app.click('pick', (page.correct + 1) % page.answers.length);
        if (exam) {
          assert.ok(app.innerHTML.includes('Правильный ответ'));
          assert.ok(!app.innerHTML.includes('data-pick'));
        } else {
          assert.ok(app.innerHTML.includes(page.hint));
          app.click('pick', page.correct);
        }
        assert.ok(progress.memory[page.card].hard);
        if (page.buy) assert.ok(app.innerHTML.includes('Корзина'));
      }
      if (j === section.pages.length - 1) {
        const xp = progress.xp;
        app.click('back');
        if (!exam && section.pages[j-1].answers) app.click('pick',section.pages[j-1].correct);
        app.click();
        assert.equal(progress.xp, xp);
      }
      if (page.choice) app.click('pick', 0);
      else app.click();
    }
    assert.ok(finished);
    progress = loadProgress();
    assert.equal(decks(progress).kana.length, Math.min(25,5 * (i+1)));
  }
  assert.equal(activeChapter(progress), -1);
  assert.equal(progress.completed.length, 5);
  assert.equal(decks(progress).words.length, 37);
  assert.ok(menu(progress).includes('В город'));
});

test('Старое сохранение из магазина переносится в парк без потери страницы или опыта', () => {
  const saved = { story:'home', storyDone:true, xp:450, route:'shop', umbrellaPage:12, quests:['walk'] };
  const progress = storage(saved);
  assert.equal(activeChapter(progress), 2);
  assert.equal(progress.xp,450);
  assert.ok(progress.quests.includes('park'));
  assert.ok(!progress.quests.includes('grocery'));
  const app = screen();
  chapter(app, progress);
  assert.match(app.innerHTML,/park.webp/);
  assert.equal(progress.umbrellaPage,12);
  saved.quests.push('umbrella');
  assert.equal(activeChapter(storage(saved)),3);
});

test('Раздельные карточки, расписание, приоритет ошибок, ранние повторы', () => {
  const progress = storage();
  const kana = ['て','тэ'], word = ['て','тэ','Рука'];
  const id = cardId(word);
  introduce(progress, id, 0);
  introduce(progress, cardId(kana), 0);
  grade(progress, id, true, 100);
  assert.equal(progress.memory[id].due,600000);
  assert.equal(dueCards(progress, [kana,word],599999).length,0);
  for (const interval of [1,3,7,14,30,30]) {
    const now = progress.memory[id].due;
    grade(progress, id, true, now);
    assert.equal(progress.memory[id].due, now + 86400000 * interval);
  }
  grade(progress, id, false, 700000);
  saveProgress(progress);
  assert.deepEqual(dueCards(loadProgress(), [kana,word],700001),[word,kana]);
  grade(progress, id, true, 700002);
  assert.equal(progress.memory[id].due,1300002);
});

test('Короткий круг, повтор ошибок и обратная карточка', () => {
  const progress = storage({story:'home',storyDone:true,quests:['walk','umbrella']});
  const app = screen();
  const action = review(app, progress);
  action('due');
  assert.match(app.innerHTML,/1 из 5/);
  for (let i=0;i<5;i++) { action('flip'); action(i ? 'known' : 'again'); }
  action('retry');
  assert.match(app.innerHTML,/1 из 1/);
  action('flip');
  action('known');
  assert.ok(Object.keys(loadProgress().memory).length === 5);
  const single = storage({story:'home',page:9});
  grade(single, 'w:いえ', true);
  review(app, single)('words');
  assert.match(app.innerHTML,/Вспомни слово/);
});

test('Контрольная использует десять разных знаков и десять слов без нового материала', () => {
  const pages = examPages(studied, 129);
  assert.deepEqual(pages,examPages(studied,129));
  assert.notDeepEqual(pages,examPages(studied,130));
  const questions = pages.filter(q => q.prompt);
  assert.equal(questions.length,20);
  assert.equal(new Set(questions.map(q => q.card)).size,20);
  assert.equal(questions.filter(q => q.card.startsWith('k:')).length,10);
  for (const q of questions) {
    assert.equal(new Set(q.answers).size,4);
    assert.ok(q.answers[q.correct]);
    assert.ok(studied.some(p => (p.kana || p.word) === q.prompt));
  }
});

test('После перезапуска и возврата первый ответ не меняется', () => {
  const progress = storage(previewProgress(5));
  const app = screen();
  chapter(app,progress,()=>{},()=>{});
  app.click();
  const question = app.innerHTML;
  assert.ok(!question.includes('Моя тетрадь'));
  app.click('pick',2);
  const answered = app.innerHTML;
  app.click('pause');
  const next = loadProgress();
  chapter(app,next,()=>{},()=>{});
  assert.equal(app.innerHTML.replace('arrival',''),answered.replace('arrival',''));
  app.click();
  app.click('back');
  assert.deepEqual(next.exam.picks,[2]);
  assert.ok(!app.innerHTML.includes('data-pick'));
});

test('Тестовый запуск любой главы не меняет основную партию', async () => {
  const original = storage({story:'home',page:12,xp:99});
  const app = screen();
  assert.equal(await checkCode('wrong'),false);
  for (const [n,c] of chapters.entries()) {
    const progress = previewProgress(n, c.pages.length-2);
    assert.equal(activeChapter(progress), n);
    const stop = chapter(app,progress,()=>{},()=>{},true);
    if (app.innerHTML.includes('data-pick')) app.click('pick',0);
    app.click();
    assert.ok(progress.quests.includes(c.quest));
    stop();
    assert.deepEqual(loadProgress(),original);
  }
});

test('Библиотека открывается после контрольной и добавляет только шесть слов', () => {
  const progress = storage(previewProgress(6));
  const section = chapters[6];
  assert.ok(!section.pages.some(p => p.kana));
  assert.equal(section.pages.filter(p => p.word).length,6);
  assert.equal(decks(progress).words.length,31);
  chapter(screen(),progress);
  assert.ok(loadProgress().quests.includes('library'));
});
