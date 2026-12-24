import { test } from 'node:test';
import assert from 'node:assert/strict';
import { umbrella } from '../src/umbrella.js';
import { loadProgress } from '../src/state.js';

globalThis.Image = class {};
globalThis.window = { scrollTo() {} };
const { chapter, chapterLength, walkLength } = await import('../src/chapter.js');
const { decks } = await import('../src/review.js');

for (const route of ['shop', 'park']) {
  test(route + ' — развилка, сохранение, ответы, награда', () => {
    let save;
    globalThis.localStorage = { getItem: () => save, setItem: (_, value) => { save = value; } };
    let progress = { ...loadProgress(), storyDone: true, page: chapterLength - 1,
      walkPage: walkLength - 1, quests: ['walk'], completed: ['a','ka'] };
    let finished = false;
    const app = {
      addEventListener(_, fn) { this.handle = fn; },
      removeEventListener() { this.handle = null; },
      click(key = 'forward', value = '') {
        assert.match(this.innerHTML, new RegExp('data-' + key));
        const button = { dataset: { [key]: String(value) }, hasAttribute: attr => attr === 'data-' + key };
        this.handle({ target: { closest: () => button } });
      },
    };
    const start = () => chapter(app, progress, () => { finished = true; }, () => {});
    start();
    app.click();
    app.click('pick', Number(route === 'shop'));
    app.click('back');
    app.click('pick', Number(route === 'park'));
    app.click('pause');
    progress = loadProgress();
    assert.equal(progress.route, route);
    assert.equal(progress.umbrellaPage, 2);
    start();
    const known = new Set(decks(progress).kana.map(([k]) => k));
    for (const page of umbrella(route).slice(2)) {
      assert.ok(app.innerHTML.includes(page.title));
      if (page.kana) known.add(page.kana);
      for (const k of page.word || '') assert.ok(known.has(k));
      if (page.answers) {
        app.click('pick', (page.correct + 1) % page.answers.length);
        assert.ok(app.innerHTML.includes(page.hint));
        app.click('pick', page.correct);
      }
      if (page.title === 'Красный зонт') {
        app.click('back');
        app.click();
      }
      app.click();
    }
    assert.ok(finished);
    assert.deepEqual(progress.completed, ['a','ka','sa']);
    assert.ok(progress.quests.includes('umbrella'));
    assert.equal(progress.xp, 150);
    assert.equal(decks(loadProgress()).kana.length, 15);
    assert.equal(decks(loadProgress()).words.length, 16);
  });
}
