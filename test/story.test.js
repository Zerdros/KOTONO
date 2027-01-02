import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadProgress, saveProgress } from '../src/state.js';
import { cardId, dueCards, introduce, grade } from '../src/memory.js';

globalThis.Image = class {};
globalThis.window = { scrollTo() {} };
const { chapter, activeChapter, chapters, savedExam, storyDay } = await import('../src/chapter.js');
const { decks, review } = await import('../src/review.js');
const { previewProgress, checkCode } = await import('../src/admin.js');
const { examPages } = await import('../src/exam.js');
const {mayPages,mayReport} = await import('../src/may.js');
const april=chapters.slice(0,16).flatMap(c=>c.pages);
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
      const button = { classList:{add(){},remove(){}}, setAttribute(){}, removeAttribute(){}, dataset: { [key]: String(value) }, hasAttribute: attr => attr === 'data-' + key };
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
    const pages = exam ? examPages(studied,progress.exam.seed) : section.quest==='may' ? mayPages(april,{...progress.may,star:progress.star}) : section.pages;
    for (const [j, page] of pages.entries()) {
      assert.equal(progress[section.key], j);
      assert.ok(app.innerHTML.includes(page.title));
      if (page.kana) {
        signs.add(page.kana);
        cards.add('k:' + page.kana);
      }
      if (page.roster) cards.add('w:こと');
      if (page.word) cards.add('w:' + page.word);
      if (page.rule) {
        for (const token of page.tokens) assert.ok(cards.has("w:"+token) || cards.has("k:"+token));
        for (const token of page.answersInOrder[0].split(" ")) app.click("tile", token);
        app.click("build","check");
        assert.ok(app.innerHTML.includes(page.success));
      }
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
        if (exam || section.quest==='may') {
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
      if (page.reflection) for (let n=0;n<5;n++) app.click('reflect',n);
      if (page.parts) {
        app.click('mora',page.parts.at(-1));
        assert.ok(app.innerHTML.includes(page.hint));
        app.click('mora',page.parts[0]);
        app.click('mora','clear');
        for(const piece of page.parts) app.click('mora',piece);
        assert.ok(app.innerHTML.includes(page.success));
      }
      if (page.beat) {
        app.click('beat','check');
        assert.ok(app.innerHTML.includes('попробуй снова'));
        for(let n=0;n<page.beat;n++) app.click('beat','tap');
        app.click('beat','check');
      }
      if (page.sequence) for(const step of [1,2,3,0]) app.click('step',step);
      if (page.trace) for(let k=0;k<4;k++)app.click('trace',k);
      if (page.envelope || page.match) {
        app.click('pick',1-page.correct);
        assert.ok(app.innerHTML.includes(page.hint));
        app.click('pick',page.correct);
        assert.ok(app.innerHTML.includes(page.success));
      }
      if (page.choice) app.click('pick', 0);
      else app.click();
    }
    assert.ok(finished);
    progress = loadProgress();
    assert.equal(decks(progress).kana.length, chapters.slice(0,i+1).flatMap(c=>c.pages).filter(p=>p.kana).length);
  }
  assert.equal(activeChapter(progress), -1);
  assert.equal(progress.completed.length, 15);
  assert.equal(progress.xp,4400);
  assert.equal(progress.yen,2445);
  assert.equal(decks(progress).words.length, 153);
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
    assert.equal(activeChapter(progress), n);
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

test('Закладка на итогах, назад и выход не завершают главу раньше времени', () => {
  const app = screen();
  for (const [i,c] of chapters.entries()) {
    const last = previewProgress(i,c.pages.length-1);
    if (c.quest === "may") last.may = { seed: 1, first: {} };
    if (c.quest === "exam") last.exam = { seed: 1, picks: Array(20).fill(0) };
    const progress = storage(last);
    chapter(app,progress,()=>{},()=>{});
    app.click('back');
    app.click('pause');
    const resumed = loadProgress();
    assert.equal(activeChapter(resumed), i);
    assert.equal(resumed[c.key], c.pages.length-2);
    assert.equal(resumed.xp,0);
  }
});

test('Контрольная видна в дневнике только после завершения и сохраняет ошибки', () => {
  const progress = previewProgress(5,21);
  const picks = examPages(studied,42).filter(p=>p.answers).map(p=>p.correct);
  picks[0] = (picks[0]+1)%4;
  progress.exam = { seed:42,picks };
  storage(progress);
  const app = screen();
  chapter(app,progress,()=>{});
  assert.equal(savedExam(progress),'');
  app.click();
  assert.match(savedExam(loadProgress()), /19 из 20/);
  assert.match(savedExam(loadProgress()), /Стоит повторить/);
});

test('Сбой записи на контрольной не скрывается обратной связью', () => {
  const progress = previewProgress(5,0);
  globalThis.localStorage = { setItem(){ throw Error('quota'); } };
  const app = screen();
  chapter(app,progress,()=>{});
  app.click();
  app.click('pick',0);
  assert.match(app.innerHTML,/Сохранение недоступно/);
  assert.match(app.innerHTML,/Верно!|Правильный ответ/);
});

test('Сборка, удаление, подсказка, второй порядок слов и повтор без награды', () => {
  const app = screen();
  const progress = storage({...previewProgress(7,12),quests:[...previewProgress(7).quests,'sentences'],xp:800});
  let finished = false;
  chapter(app,progress,()=>{finished = true;},()=>{},false,'sentences');
  const collect = phrase => {
    for (const token of phrase.split(' ')) app.click('tile',token);
    app.click('build','check');
  };
  collect('え の かに');
  assert.match(app.innerHTML,/Сейчас в конце/);
  app.click('build','reset');
  app.click('tile','え');
  app.click('tile','え');
  collect('かに の え');
  app.click();
  app.click('build','hint');
  collect('いけ に いく');
  app.click();
  app.click('back');
  app.click('build','hint');
  collect('いけ に いく');
  app.click();
  collect('いけ に あした いく');
  app.click();
  assert.ok(finished);
  const saved = loadProgress();
  assert.equal(saved.grammar.no.help,true);
  assert.equal(saved.grammar.ni.help,true);
  assert.deepEqual(saved.grammar.time,{phrase:'いけ に あした いく',help:false});
  assert.equal(saved.sentencePage,12);
  assert.equal(saved.xp,800);
});

test('Пруд открывается на сохранении 0.2.0, вводит весь ряд ха и шесть иллюстрированных слов', async () => {
  const { picture } = await import('../src/art.js');
  const { lessons } = await import('../src/data.js');
  const old = previewProgress(8);
  delete old.pondPage;
  old.grammar.time = {phrase:'あした いけ に いく',help:false};
  const progress = storage(old);
  assert.equal(activeChapter(progress),8);
  assert.equal(progress.pondPage,0);
  assert.equal(decks(progress).words.length,37);
  const pages = chapters[8].pages;
  const lesson = lessons.find(l=>l.id==='ha');
  assert.deepEqual(pages.filter(p=>p.kana).map(p=>p.kana),lesson.kana);
  assert.deepEqual(pages.filter(p=>p.kana).map(p=>p.sound.split(' · ')[1]),lesson.readings);
  for (const sign of lesson.kana) assert.ok(pages.some(p=>p.card==='k:'+sign));
  const vocabulary = pages.filter(p=>p.word);
  assert.deepEqual(vocabulary.map(p=>p.word),['はな','ひと','ふね','へい','ほし','はし']);
  for (const {word} of vocabulary) {
    assert.ok(picture(word));
    assert.ok(pages.some(p=>p.card==='w:'+word));
  }
  const app = screen();
  progress.pondPage = pages.findIndex(p=>p.pause);
  chapter(app,progress,()=>{},()=>{});
  app.click('mini','begin');
  for (const word of ['はな','ひと','ふね']) {
    assert.ok(app.panel.innerHTML.includes(word));
    app.click('mini','flip');
    app.click('mini','known');
  }
  app.click();
  const saved = loadProgress();
  assert.equal(saved.pondPage,progress.pondPage);
  assert.equal(saved.grammar.time.phrase,old.grammar.time.phrase);
});

test('Две главы сохраняют отдельные сборки, у пруда можно повторить ровно шесть слов', async () => {
  const { grammarNotes } = await import('../src/grammar.js');
  const old = previewProgress(8,chapters[8].pages.length-1);
  old.grammar.no = { phrase:'かに の え', help:false };
  const progress = storage(old);
  const app = screen();
  chapter(app,progress,()=>{});
  app.click();
  const xp = progress.xp;
  let done = false;
  chapter(app,progress,()=>{done=true;},()=>{},false,'pond');
  for (const phrase of ['いけ に いく','ふね の え','はし に あした いく']) {
    for (const token of phrase.split(' ')) app.click('tile',token);
    app.click('build','check');
    app.click();
  }
  assert.ok(done);
  const saved = loadProgress();
  assert.equal(saved.xp,xp);
  const notes = grammarNotes(saved);
  for (const phrase of ['かにのえ','ふねのえ','はしにあしたいく。','data-replay="pond"','data-replay="sentences"']) assert.ok(notes.includes(phrase));
  assert.ok(!notes.includes('ふねのえ。'));
  const action = review(app,saved);
  action('pond');
  assert.match(app.innerHTML,/Карточка 1 из 6/);
});

test('Десятая глава открывает мост, знакомит с Мио один раз и сохраняет закладку', () => {
  const old = previewProgress(9);
  delete old.bridgePage;
  const progress = storage(old);
  const app = screen();
  assert.equal(activeChapter(progress),9);
  assert.match(menu(progress),/Глава 10 · Ряд ма/);
  assert.equal(progress.bridgePage,0);
  assert.equal(decks(progress).words.length,43);
  progress.bridgePage = chapters[9].pages.findIndex(p=>p.meet)-1;
  chapter(app,progress,()=>{},()=>{});
  assert.ok(progress.quests.includes('bridge'));
  assert.ok(!progress.quests.includes('mio'));
  assert.match(app.innerHTML,/aria-label="Мио"/);
  app.click();
  const xp = progress.xp;
  assert.ok(xp>0);
  assert.ok(loadProgress().quests.includes('mio'));
  app.click('back');
  app.click();
  app.click('pause');
  assert.equal(loadProgress().xp,xp);
  assert.equal(loadProgress().bridgePage,progress.bridgePage);
});

test('Выбор と вместо の заменяет частицу на месте и сохраняет результат', () => {
  const pages = chapters[9].pages;
  const progress = storage(previewProgress(9,pages.findIndex(p=>p.rule==='bridgeChoice')));
  const app = screen();
  chapter(app,progress,()=>{});
  for (const token of ['ねこ','の','くも']) app.click('tile',token);
  app.click('build','check');
  assert.match(app.innerHTML,/Нужно перечислить/);
  assert.ok(!progress.grammar.bridgeChoice);
  app.click('tile','と');
  app.click('build','check');
  assert.match(app.innerHTML,/ねことくも/);
  assert.deepEqual(loadProgress().grammar.bridgeChoice,{phrase:'ねこ と くも',help:true});
});

test('У моста есть все пять знаков ма, шесть иллюстраций и отдельная тренировка', async () => {
  const { picture } = await import('../src/art.js');
  const pages = chapters[9].pages;
  assert.deepEqual(pages.filter(p=>p.kana).map(p=>p.sound.split(' · ')[1]),['ma','mi','mu','me','mo']);
  for (const k of 'まみむめも') assert.ok(pages.some(p=>p.card==='k:'+k));
  assert.deepEqual(pages.filter(p=>p.word).map(p=>p.word),['まち','うみ','みみ','むし','め','くも']);
  for (const {word} of pages.filter(p=>p.word)) {
    assert.ok(picture(word));
    assert.ok(pages.some(p=>p.card==='w:'+word));
  }
  const progress = storage(previewProgress(9,pages.length-1));
  const app = screen();
  chapter(app,progress,()=>{});
  app.click();
  const action = review(app,progress);
  action('bridge');
  assert.match(app.innerHTML,/Карточка 1 из 6/);
  const xp = progress.xp;
  let completed = false;
  chapter(app,progress,()=>{completed=true;},()=>{},false,'bridgeTrip');
  for (const p of pages.filter(p=>p.rule)) {
    assert.ok(!app.innerHTML.includes('undefined'));
    for (const token of p.answersInOrder[0].split(' ')) app.click('tile',token);
    app.click('build','check');
    app.click();
  }
  assert.ok(completed);
  assert.equal(loadProgress().xp,xp);
  assert.equal(loadProgress().grammar.bridgePair.phrase,'まち と うみ');
});

test('1-Б открывается после моста со старым сохранением, новые герои остаются в галерее', async () => {
  const { gallery } = await import('../src/menu.js');
  const { people } = await import('../src/people.js');
  const old = previewProgress(10);
  delete old.firstDayPage;
  const progress = storage(old);
  assert.equal(activeChapter(progress),10);
  assert.equal(progress.firstDayPage,0);
  assert.equal(decks(progress).words.length,49);
  for (const [name] of people) {
    assert.ok(gallery().includes(name));
    assert.ok(!menu(progress).includes(name));
  }
  assert.match(gallery(),/Классный руководитель 1-Б/);
});

test('Карточку можно изменить перед переменой, рисунок из первой главы сохраняется', () => {
  const pages = chapters[10].pages;
  const progress = storage({...previewProgress(10,pages.findIndex(p=>p.favoriteChoice)), picture:1});
  const app = screen();
  chapter(app,progress,()=>{},()=>{});
  app.click('pick',2);
  assert.match(app.innerHTML,/data-listen="こと。ほしとつき。"/);
  assert.equal(loadProgress().favorite,2);
  app.click('back');
  app.click('pick',0);
  assert.match(app.innerHTML,/ねことえ/);
  assert.equal(loadProgress().favorite,0);
  assert.equal(loadProgress().picture,1);
});

test('Отдельный урок や・ゆ・よ завершается после третьего вопроса', async t => {
  storage(previewProgress(10));
  const app = screen();
  const stubs = {
    document: {querySelector:()=>app,querySelectorAll:()=>[]},
    matchMedia: ()=>({matches:true,addEventListener(){}}),
    MutationObserver: class {observe(){}},
    cancelAnimationFrame(){},
    history:{state:null},
    window:{scrollTo(){},addEventListener(){}},
  };
  for (const [key,value] of Object.entries(stubs)) {
    const original = globalThis[key];
    t.after(()=>{if(original===undefined) delete globalThis[key]; else globalThis[key]=original;});
    globalThis[key]=value;
  }
  await import('../src/main.js');
  function click(key,value) {
    assert.ok(app.innerHTML.includes('data-'+key+'="'+value+'"'),value);
    const button={dataset:{[key]:value},closest:()=>null,hasAttribute:()=>false};
    app.handle({target:{closest:()=>button}});
  }
  click('nav','lessons');
  click('lesson','ya');
  click('action','quiz');
  for (const [i,answer] of ['ya','yu','yo'].entries()) {
    assert.ok(app.innerHTML.includes('Вопрос '+(i+1)+' из 3'));
    click('answer',answer);
    click('action','next');
  }
  assert.match(app.innerHTML,/Урок завершён/);
  assert.ok(loadProgress().completed.includes('ya'));
});

test('От карточки до выступления и дневника — три выбора, оба порядка, повтор без награды', async () => {
  const { speechPages, souvenir } = await import('../src/speech.js');
  const { grammarNotes } = await import('../src/grammar.js');
  const { favorites } = await import('../src/firstDay.js');
  for (const [i,[pair]] of favorites.entries()) {
    const app = screen();
    const progress = storage(previewProgress(10,chapters[10].pages.findIndex(p=>p.favoriteChoice)));
    chapter(app,progress,()=>{},()=>{});
    app.click('pick',i);
    app.click();
    app.click();
    const saved = loadProgress();
    assert.equal(activeChapter(saved),11);
    assert.equal(saved.favorite,i);
    const pages = speechPages(saved);
    assert.equal(pages.length,chapters[11].pages.length);
    chapter(app,saved,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(pair));
    const [a,b] = pair.split('と');
    const drills = pages.filter(p=>p.rule);
    function solve(page,order=0) {
      for (const token of page.answersInOrder[order].split(' ')) {
        assert.ok(app.innerHTML.includes('data-tile="'+token+'"'));
        app.click('tile',token);
      }
      app.click('build','check');
      assert.ok(app.innerHTML.includes(page.success));
    }
    for (const [n,page] of pages.entries()) {
      if (page.rule==='myLikes') {
        app.click('pause');
        const resumed=loadProgress();
        assert.equal(resumed.speechPage,n);
        chapter(app,resumed,()=>{},()=>{});
        for (const token of [a,'が',b,'と','すき','です']) app.click('tile',token);
        app.click('build','check');
        assert.match(app.innerHTML,/Поставь が перед/);
        app.click('build','reset');
        solve(page,1);
      } else if (page.rule) solve(page);
      if (page.answers) app.click('pick',page.correct);
      if (page.speech) assert.ok(app.innerHTML.includes('data-listen="ことです。'+b+'と'+a+'がすきです。"'));
      if (page.gift) assert.ok(app.innerHTML.includes(souvenir(saved)));
      app.click();
    }
    const done = loadProgress();
    assert.equal(activeChapter(done),12);
    assert.ok(done.grammar.myLikes.help);
    assert.ok(grammarNotes(done).includes(b+'と'+a+'がすきです。'));
    assert.ok(souvenir(done).includes(['Ая','Сота','Акари'][i]));
    const xp=done.xp, yen=done.yen;
    chapter(app,done,()=>{},()=>{},false,'speech');
    for (const page of drills) {solve(page);app.click();}
    assert.equal(loadProgress().xp,xp);
    assert.equal(loadProgress().yen,yen);
    assert.ok(grammarNotes(loadProgress()).includes(pair+'がすきです。'));
    assert.equal(loadProgress().favorite,i);
  }
});

test('До контрольной у каждого знака и слова есть вопрос или короткое повторение', () => {
  const seen = new Set(), practiced = new Set();
  for (const p of studied) {
    if (p.kana) seen.add('k:'+p.kana);
    if (p.word) seen.add('w:'+p.word);
    const ids = (p.recall || []).map(k=>k.includes(':') ? k : 'w:'+k);
    if (p.card) ids.push(p.card);
    for (const id of ids) {
      assert.ok(seen.has(id),p.title+' · '+id);
      practiced.add(id);
    }
  }
  assert.equal(seen.size,56);
  assert.deepEqual(practiced,seen);
});

test('Школьная неделя занимает семь дней, затем один день на обе части знакомства', async () => {
  const { storyDay } = await import('../src/chapter.js');
  assert.deepEqual(chapters.map((_,n)=>storyDay(previewProgress(n))),[1,2,3,3,4,4,5,5,6,7,8,8,9,9,23,24,32,44,56,59,66,76,87,97,118,125,137,156,170,184,199,225,253,266,276]);
  const done=previewProgress(11);
  done.quests.push('speech');
  assert.equal(storyDay(done),9);
});

test('Вчерашняя переписка не отправляет сообщение о покупках повторно', () => {
  for (const n of [3,4]) {
    const pages = chapters[n].pages;
    const j = pages.findIndex(p=>p.card==='w:あした');
    const app = screen();
    chapter(app,storage(previewProgress(n,j)),()=>{},()=>{});
    app.click('pick',pages[j].correct);
    assert.equal(app.innerHTML.includes('Кото · Отправлено'),n===3);
  }
});

test('В повторении контрольной остаются только реальные ошибки, результат не меняется',async () => {
  const { examMistakes } = await import('../src/chapter.js');
  const progress = previewProgress(6);
  const questions = examPages(studied,93).filter(q=>q.answers);
  progress.exam = { seed:93, picks:questions.map((q,i)=>(q.correct+Number(i<2))%4) };
  storage(progress);
  const app = screen();
  const action = review(app,progress);
  assert.match(app.innerHTML,/Ошибки контрольной · 2/);
  action('exam');
  for (let j=1;j<=2;j++) {
    assert.ok(app.innerHTML.includes('Карточка '+j+' из 2'));
    action('flip');
    action('known');
  }
  assert.deepEqual(examMistakes(loadProgress()),questions.slice(0,2).map(p=>p.card));
  assert.match(savedExam(loadProgress()),/18 из 20/);
});

test('Разбор доступен после решения, покрывает все варианты и использует фактический порядок', async () => {
  const { practiceSets, puzzle } = await import('../src/grammar.js');
  for (const favorite of [0,1,2]) {
    for (const {drills} of practiceSets({favorite})) for (const p of drills) {
      assert.doesNotMatch(puzzle(p,[],false,drills),/Как устроена фраза|undefined/);
      for (const phrase of p.answersInOrder) {
        const html=puzzle(p,phrase.split(' '),true,drills);
        assert.match(html,/Как устроена фраза/);
        assert.doesNotMatch(html,/undefined/);
        assert.deepEqual([...html.matchAll(/<b lang="ja">([^<]+)<\/b>/g)].map(m=>m[1]),phrase.split(' '));
      }
    }
  }
});

test('Репетиция по карточке о себе показывает ровно два слова, включая え как рисунок', () => {
  for (const favorite of [0,1,2]) {
    const app=screen();
    chapter(app,storage({...previewProgress(11,1),favorite}),()=>{},()=>{});
    assert.match(app.innerHTML,/Повторить · 2/);
    app.click('mini','begin');
    app.click('mini','flip');
    app.click('mini','known');
    app.click('mini','flip');
    if (!favorite) assert.match(app.panel.innerHTML,/Рисунок/);
  }
});

test('Глава 13 продолжает все три встречи, восстанавливает сцену и вопросы, не дублирует награду', async () => {
  const { questionPages } = await import('../src/questions.js');
  const { grammarNotes } = await import('../src/grammar.js');
  const { storyDay } = await import('../src/chapter.js');
  for (const [favorite,[place,name,noun]] of [
    ['schoolgate','Ая Фудзии','ねこ'],['greenhouse','Сота Мори','やま'],['radio','Акари Иноуэ','ほし'],
  ].entries()) {
    const old = {...previewProgress(12),favorite};
    delete old.questionsPage;
    let progress = storage(old);
    assert.equal(activeChapter(progress),12);
    assert.equal(storyDay(progress),9);
    assert.equal(progress.questionsPage,0);
    assert.ok(menu(progress).includes(place+'.webp'));
    const app = screen();
    const pages = questionPages(progress);
    assert.equal(pages.length,chapters[12].pages.length);
    const start = () => chapter(app,progress,()=>{},()=>{});
    start();
    function solve(p) {
      for (const token of p.answersInOrder[0].split(' ')) {
        assert.ok(app.innerHTML.includes('data-tile="'+token+'"'));
        app.click('tile',token);
      }
      app.click('build','check');
      assert.ok(app.innerHTML.includes(p.success));
    }
    for (const [j,p] of pages.entries()) {
      if (p.scene===place) {
        assert.ok(app.innerHTML.includes(name));
        assert.ok(app.innerHTML.includes(place+'.webp'));
      }
      if (p.compare) {
        assert.ok(app.innerHTML.includes(p.compare+'か？'));
        assert.ok(app.innerHTML.includes('<mark>か</mark>'));
      }
      if (p.rule==='askFriend') {
        app.click('back');
        solve(pages[j-1]);
        app.click();
        app.click('pause');
        progress=loadProgress();
        assert.equal(progress.questionsPage,j);
        start();
        for (const token of [noun,'が','すき','か','です']) app.click('tile',token);
        app.click('build','check');
        assert.match(app.innerHTML,/Последней поставь か/);
        app.click('build','reset');
      }
      if (p.rule) solve(p);
      if (p.answers) app.click('pick',p.correct);
      app.click();
    }
    progress=loadProgress();
    assert.equal(activeChapter(progress),13);
    assert.equal(storyDay(progress),9);
    assert.equal(progress.grammar.askFriend.phrase,noun+' が すき です か');
    assert.ok(progress.grammar.askFriend.help);
    assert.ok(grammarNotes(progress).includes(noun+'のえですか。'));
    assert.equal(decks(progress).words.filter(([word])=>word==='はい').length,1);
    const {xp,yen}=progress;
    chapter(app,progress,()=>{},()=>{},false,'questions');
    for (const p of pages.filter(p=>p.rule)) {solve(p);app.click();}
    assert.equal(loadProgress().xp,xp);
    assert.equal(loadProgress().yen,yen);
    assert.equal(loadProgress().favorite,favorite);
    assert.equal(loadProgress().grammar.askFriend.help,false);
  }
});

test('Старое сохранение, неделя в дневнике и знакомство с Хару без повторной награды', async () => {
  const {storyDay} = await import('../src/chapter.js');
  const old = previewProgress(13);
  delete old.rainPage;
  const progress = storage(old);
  const app = screen();
  assert.equal(progress.rainPage,0);
  assert.equal(storyDay(progress),9);
  chapter(app,progress,()=>{},()=>{});
  for (let i=0;i<4;i++) app.click();
  assert.equal(storyDay(loadProgress()),16);
  app.click('back');
  assert.equal(storyDay(loadProgress()),9);
  const pages = chapters[13].pages;
  const meet = storage(previewProgress(13,pages.findIndex(p=>p.unlock==='covered')));
  chapter(app,meet,()=>{},()=>{});
  assert.ok(meet.quests.includes('covered'));
  app.click();
  app.click();
  assert.match(app.innerHTML,/data-haru data-pose="1"/);
  assert.ok(meet.quests.includes('haru'));
  const {xp,yen}=meet;
  app.click('back');
  app.click();
  assert.deepEqual([loadProgress().xp,loadProgress().yen],[xp,yen]);
  assert.equal(pages.filter(p=>p.rule).length,4);
  const gym = storage(previewProgress(13,pages.findIndex(p=>p.unlock==='gym')));
  chapter(app,gym,()=>{},()=>{});
  assert.ok(gym.quests.includes('gym'));
  gym.quests.push('rain');
  review(app,gym)('covered');
  assert.match(app.innerHTML,/Карточка 1 из 5/);
});

test('Карта школы, обе локации и урок ряда ра', async t => {
  const done = previewProgress(13,chapters[13].pages.length-1);
  done.quests.push('rain','haru','covered','gym');
  storage(done);
  const app = screen();
  const stubs = {
    document: {querySelector:()=>app,querySelectorAll:()=>[]},
    matchMedia: ()=>({matches:true,addEventListener(){}}),
    MutationObserver: class {observe(){}},
    cancelAnimationFrame(){},
    history:{state:null},
    window:{scrollTo(){},addEventListener(){}},
  };
  for (const [key,value] of Object.entries(stubs)) {
    const original = globalThis[key];
    t.after(()=>{if(original===undefined) delete globalThis[key]; else globalThis[key]=original;});
    globalThis[key]=value;
  }
  await import('../src/main.js?ra');
  function click(key,value) {
    assert.ok(app.innerHTML.includes('data-'+key+'="'+value+'"'),value);
    const button={dataset:{[key]:value},closest:()=>null,hasAttribute:()=>false};
    app.handle({target:{closest:()=>button}});
  }

  click('nav','map');
  click('location','school');
  click('location','gym');
  assert.match(app.innerHTML,/data-replay="rain"/);
  click('location','school');
  click('location','covered');
  assert.match(app.innerHTML,/data-deck="covered"/);
  click('lesson','ra');
  click('action','quiz');
  for (const answer of ['ra','ri','ru','re','ro']) {
    click('answer',answer);
    click('action','next');
  }
  assert.match(app.innerHTML,/Урок завершён/);
  assert.ok(loadProgress().completed.includes('ra'));
});

test('24 апреля — старое сохранение, награда Рэна, отпечаток и независимый выбор звезды', async () => {
  const {storyDay}=await import('../src/chapter.js');
  const pages=chapters[14].pages;
  const old=previewProgress(14);
  delete old.tramPage;
  delete old.reflections;
  const progress=storage(old);
  assert.equal(storyDay(progress),23);
  assert.equal(progress.tramPage,0);
  assert.deepEqual(progress.reflections,[]);
  const app=screen();
  const start=p=>chapter(app,p,()=>{},()=>{});
  progress.tramPage=pages.findIndex(p=>p.unlock==='tram');
  start(progress);
  assert.ok(progress.quests.includes('tram'));
  app.click();
  assert.match(app.innerHTML,/data-ren/);
  assert.ok(progress.quests.includes('ren'));
  const {xp,yen}=progress;
  app.click('back');
  app.click();
  assert.deepEqual([progress.xp,progress.yen],[xp,yen]);
  progress.tramPage=pages.findIndex(p=>p.unlock==='lab');
  start(progress);
  assert.ok(progress.quests.includes('lab'));
  progress.tramPage=pages.findIndex(p=>p.reflection);
  start(progress);
  for (const i of [3,0,3]) app.click('reflect',i);
  assert.doesNotMatch(app.innerHTML,/data-forward/);
  const resumed=loadProgress();
  assert.deepEqual(resumed.reflections,[3,0]);
  start(resumed);
  for (const i of [2,1,4]) app.click('reflect',i);
  assert.match(app.innerHTML,/data-forward/);
  resumed.tramPage=pages.findIndex(p=>p.starChoice);
  resumed.picture=0;
  start(resumed);
  app.click('pick',1);
  assert.match(app.innerHTML,/у фотолаборатории/);
  assert.equal(loadProgress().picture,0);
  assert.equal(loadProgress().star,1);
  app.click();
  app.click();
  const done=loadProgress();
  assert.equal(activeChapter(done),15);
  assert.equal(storyDay(done),24);
  assert.equal(decks(done).kana.length,48);
  review(app,done)('lab');
  assert.match(app.innerHTML,/Карточка 1 из 2/);
});

test('Уроки совпадают с 46 базовыми знаками, чтениями и иллюстрациями', async () => {
  const {lessons}=await import('../src/data.js');
  const {picture}=await import('../src/art.js');
  const {basicKana:signs}=await import('../src/data.js');
  assert.equal(signs.join(''),'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん');
  for(const l of lessons){
    const pages=chapters.find(c=>c.lesson===l.id).pages;
    assert.deepEqual(new Set(pages.map(p=>p.kana||p.revisit).filter(Boolean)),new Set(l.kana));
    l.kana.forEach((sign,i)=>assert.equal(pages.find(p=>(p.kana||p.revisit)===sign).sound.split(' · ')[1].split(' ')[0],l.readings[i]));
    for(const [w] of l.words) assert.ok(picture(w),w);
  }
  for(const p of chapters.flatMap(c=>c.pages)) {
    if(p.word) assert.ok(picture(p.word),p.word);
    if(p.answers) assert.ok(p.answers[p.correct] && new Set(p.answers).size===p.answers.length,p.title);
  }
});

test('Некорректный предмет, урок и повторяющиеся номера отражений отбрасываются',()=>{
  const p=storage({...previewProgress(14),unlocked:['bad'],equipped:{hair:'uniform',clothing:'bad'},completed:['wa','bad'],reflections:[0,0,5,-1,'1',2]});
  assert.deepEqual(p.owned,[]);
  assert.deepEqual(p.displayed,[]);
  assert.equal(p.equipped,undefined);
  assert.deepEqual(p.completed,['wa']);
  assert.deepEqual(p.reflections,[0,2]);
});

test('Размеры листов персонажей и пропорции фонов соответствуют отрисовке',async()=>{
  const {readFileSync,readdirSync}=await import('node:fs');
  const dir=new URL('../assets/',import.meta.url);
  const sheets={actors:[1774,887],coast:[1536,510],friends:[1254,1254],words:[1254,1254],classmates:[1254,1254],uniforms:[1254,1254],mio:[1254,1254],people:[1536,1024],townfolk:[1536,1024]};
  const files=readdirSync(dir).filter(f=>f.endsWith('.webp'));
  for(const name of Object.keys(sheets)) assert.ok(files.includes(name+'.webp'));
  for(const file of files){
    const data=readFileSync(new URL(file,dir));
    const format=data.toString('ascii',12,16);
    assert.ok(['VP8 ','VP8X'].includes(format),file);
    const [w,h]=format==='VP8X' ? [data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1] : [data.readUInt16LE(26),data.readUInt16LE(28)];
    const sheet=sheets[file.slice(0,-5)];
    if(sheet) assert.deepEqual([w,h],sheet,file);
    else assert.ok(w>=760 && h>=500 && Math.abs(w/h-1.5)<.01,file);
  }
});

test('Покупка в лавке, комната, остановка, фотолаборатория и чтение を как o', async t => {
  const done = previewProgress(14,chapters[14].pages.length-1);
  done.quests.push('ren','lab','tram','photo');
  storage(done);
  const app = screen();
  const stubs = {
    document: {querySelector:()=>app,querySelectorAll:()=>[]},
    matchMedia: ()=>({matches:true,addEventListener(){}}),
    MutationObserver: class {observe(){}},
    cancelAnimationFrame(){},
    history:{state:null},
    window:{scrollTo(){},addEventListener(){}},
  };
  for (const [key,value] of Object.entries(stubs)) {
    const original = globalThis[key];
    t.after(()=>{if(original===undefined) delete globalThis[key]; else globalThis[key]=original;});
    globalThis[key]=value;
  }
  await import('../src/main.js?wa');
  function click(key,value) {
    assert.ok(app.innerHTML.includes('data-'+key+'="'+value+'"'),value);
    const button={dataset:{[key]:value},closest:()=>null,hasAttribute:()=>false};
    app.handle({target:{closest:()=>button}});
  }


  click('nav','map');
  click('location','boutique');
  assert.match(app.innerHTML,/Комната Кото/);
  click('item','stars');
  click('nav','map');
  click('location','home');
  assert.match(app.innerHTML,/class="decor"/);
  click('nav','room');
  click('item','stars');
  assert.doesNotMatch(app.innerHTML,/class="decor"/);
  app.handle({target:{closest:()=>({dataset:{menu:''},hasAttribute:()=>false,closest:()=>null})}});
  click('nav','map');
  click('location','tram');
  click('location','lab');
  assert.match(app.innerHTML,/data-deck="lab"/);
  assert.match(app.innerHTML,/data-replay="photo"/);
  click('lesson','wa');
  click('action','quiz');
  for (const answer of ['wa','o','n']) {
    click('answer',answer);
    click('action','next');
  }
  assert.match(app.innerHTML,/Урок завершён/);
  assert.ok(loadProgress().completed.includes('wa'));
});

test('Глава 16 · старое сохранение, выходные и обе пятые звёзды', async () => {
  const { storyDay } = await import('../src/chapter.js');
  const pages = chapters[15].pages;
  for (const [star,place] of ['у остановки','у фотолаборатории'].entries()) {
    const old = {...previewProgress(15), star};
    delete old.bookPage;
    const progress = storage(old);
    assert.equal(activeChapter(progress),15);
    assert.equal(progress.bookPage,0);
    assert.equal(storyDay(progress),24);
    progress.bookPage = pages.findIndex(p=>p.stars);
    saveProgress(progress);
    const resumed = loadProgress();
    assert.equal(storyDay(resumed),27);
    const app = screen();
    chapter(app,resumed,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(place));
    resumed.bookPage = pages.length-1;
    chapter(app,resumed,()=>{},()=>{});
    app.click('back');
    assert.match(app.innerHTML,/Первый читатель _+/);
    app.click();
    app.click();
    assert.equal(activeChapter(loadProgress()),16);
    assert.equal(storyDay(loadProgress()),32);
  }
});

test('Глава 16 · произношение は, разбор, повторение без наград', async t => {
  const { grammarNotes } = await import('../src/grammar.js');
  const pages = chapters[15].pages;
  const {clips}=await import('../src/voice-index.js');
  const played=mockRecordings(t);
  const progress = storage(previewProgress(15,pages.findIndex(p=>p.compareTopic)));
  const app = screen();
  chapter(app,progress,()=>{},()=>{});
  for (const phrase of ['はな','わたしはことです']) {
    assert.ok(app.innerHTML.includes('data-listen="'+phrase+'"'));
    app.click('listen',phrase);
  }
  progress.quests.push('book');
  const initial = [progress.xp,progress.yen,progress.bookPage];
  let finished = false;
  chapter(app,progress,()=>{finished=true;},()=>{},false,'book');
  for (const p of pages.filter(p=>p.rule)) {
    if (p.rule==='bookTopic') {
      for (const w of p.tokens) app.click('tile',w);
      app.click('build','check');
      assert.match(app.innerHTML,/Начни с темы/);
      app.click('build','reset');
    }
    for (const w of p.answersInOrder[0].split(' ')) app.click('tile',w);
    app.click('build','check');
    assert.doesNotMatch(app.innerHTML,/undefined/);
    if (p.rule==='bookLikes') app.click('listen','わたしははながすきです');
    app.click();
  }
  assert.ok(finished);
  assert.deepEqual(played.map(a=>a.id),['はな','わたしはことです','わたしははながすきです'].map(text=>clips[text]));
  assert.deepEqual([progress.xp,progress.yen,progress.bookPage],initial);
  const notes = grammarNotes(loadProgress());
  assert.match(notes,/わたしははながすきです。/);
  assert.match(notes,/data-replay="book"/);
});

test('Старая одежда компенсируется один раз, покупки не меняют опыт',async()=>{
  const {collect} = await import('../src/state.js');
  const p=storage({...previewProgress(15),owned:undefined,displayed:undefined,xp:2000,yen:20,unlocked:['bob','uniform','cardigan','casual','ponytail','casual','bad']});
  assert.equal(p.yen,310);
  assert.equal(collect(p,'print'),true);
  assert.equal(p.yen,10);
  assert.equal(collect(p,'cat'),false);
  assert.equal(collect(p,'casual'),false);
  assert.deepEqual(p.displayed,['print']);
  assert.ok(collect(p,'print'));
  assert.deepEqual(p.displayed,[]);
  saveProgress(p);
  const resumed=loadProgress();
  assert.ok(collect(resumed,'print'));
  assert.deepEqual(resumed.displayed,['print']);
  assert.equal(resumed.yen,10);
  assert.equal(resumed.xp,2000);
});

test('До знакомства нет подарка или снимка, после покупки история остаётся',async()=>{
  const {collect} = await import('../src/state.js');
  const {room,album} = await import('../src/room.js');
  const p=storage({story:'home',xp:2200,yen:600});
  assert.equal(collect(p,'candy'),false);
  assert.equal(collect(p,'print'),false);
  assert.doesNotMatch(album(p),/Коллекция Юи|Шестой луч/);
  p.quests.push('walk');
  assert.ok(collect(p,'candy'));
  assert.equal(collect(p,'candy'),false);
  assert.equal(p.yen,450);
  assert.match(album(p),/Лимон пополам/);
  assert.ok(collect(p,'stars'));
  assert.match(room(p),/class="decor"/);
  assert.ok(collect(p,'stars'));
  assert.doesNotMatch(room(p),/class="decor"/);
});

test('Сезон зависит от дня истории, просмотр галереи не меняет его',async()=>{
  const {stage} = await import('../src/actors.js');
  const {seasonFor,seasonGallery} = await import('../src/seasons.js');
  for(const [day,season] of [[1,'spring'],[60,'spring'],[61,'summer'],[152,'summer'],[153,'autumn'],[243,'autumn'],[244,'winter'],[334,'spring']]) {
    assert.equal(seasonFor(day),season);
    assert.equal((seasonGallery(season).match(/data-still/g)||[]).length,5);
    assert.ok(stage({day,scene:'bridge',uniform:true}).includes('data-season-look="'+season+'" data-street="true"'));
  }
  assert.match(stage({day:244,scene:'classroom',uniform:true}),/data-street="false"/);
  assert.match(stage(chapters[15].pages.at(-1)),/data-season-look="spring"/);
});

test('К концу апреля доступны 46 базовых знаков, две формы с дакутэном и 65 слов', () => {
  const pages = chapters.slice(0,15).flatMap(c => c.pages);
  const known = new Set(pages.map(p => p.kana).filter(Boolean));
  assert.deepEqual(known,new Set('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがで'));
  assert.equal(new Set([...pages,...chapters[15].pages].map(p => p.word).filter(Boolean)).size,65);
  for (const p of chapters[15].pages) {
    for (const sign of JSON.stringify(p).match(/[ぁ-ん]/gu) || []) assert.ok(known.has(sign),sign);
  }
});

test('Майские конверты · 46 разных знаков, однозначный звук и девять известных слов', async()=>{
  const {basicKana}=await import('../src/data.js');
  const expected=new Set(basicKana);
  const words=new Set(april.filter(p=>p.word).map(p=>p.word));
  const orders=new Set();
  for(let seed=0;seed<60;seed++){
    const run=mayPages(april,{seed});
    const kana=run.filter(p=>p.kind==='Знаки');
    const chosen=run.filter(p=>p.kind==='Слова').map(p=>p.prompt);
    assert.deepEqual(new Set(kana.map(p=>p.card.slice(2))),expected);
    assert.deepEqual([1,2,3].map(n=>kana.filter(p=>p.leg===n).length),[16,15,15]);
    assert.equal(kana.filter(p=>p.hear).length,23);
    assert.equal(new Set(chosen).size,9);
    assert.ok(chosen.every(w=>words.has(w)));
    assert.equal(run.filter(p=>p.rule).length,6);
    for(const p of run.filter(p=>p.answers)){
      assert.equal(new Set(p.answers).size,4);
      assert.equal(p.answers[p.correct],p.hear || p.reading);
      assert.ok(!(p.answers.includes('お') && p.answers.includes('を')));
    }
    orders.add(kana.map(p=>p.card).join());
  }
  assert.equal(orders.size,60);
});

test('3 мая · обе звезды, первая ошибка, подсказка, выход, повтор и два варианта булочки',async()=>{
  const {mayMistakes,savedMay}=await import('../src/chapter.js');
  for(const star of [0,1]){
    const old=previewProgress(16);
    old.star=star;old.picture=1-star;
    old.exam={seed:123,picks:Array(20).fill(0)};
    let progress=storage(old);
    const app=screen();
    const open=()=>chapter(app,progress,()=>{},()=>{});
    const reload=()=>{app.click('pause');progress=loadProgress();open()};
    open();
    const seed=progress.may.seed;
    const run=mayPages(april,{seed,star});
    const first=run.find(p=>p.answers);
    const audio=run.find(p=>p.hear);
    const word=run.find(p=>p.kind==='Слова');
    for(const [i,p] of run.entries()){
      assert.equal(progress.mayPage,i);
      if(p.signed)assert.match(app.innerHTML,/Первый читатель · Мама Кото/);
      if(p.title==='Пятая звезда')assert.ok(app.innerHTML.includes(star?'lab.webp':'tram-summer.webp'));
      if(p===audio){
        app.click('listen',p.hear);
        assert.ok(app.panel.textContent.includes(p.reading));
      }
      if(p.answers){
        const wrong=p===first || p===word;
        app.click('pick',(p.correct+Number(wrong))%4);
        if(wrong){
          reload();
          assert.equal(progress.may.seed,seed);
          assert.match(app.innerHTML,/Правильный ответ/);
          assert.doesNotMatch(app.innerHTML,/data-pick/);
          app.click('back');app.click();
          assert.match(app.innerHTML,/Правильный ответ/);
        }
      }
      if(p.rule){
        if(p.rule==='mayTopic'){app.click('build','hint');reload()}
        for(const t of p.answersInOrder[0].split(' '))app.click('tile',t);
        app.click('build','check');
        reload();
        assert.ok(app.innerHTML.includes(p.success));
      }
      if(p.bunChoice){
        app.click('pick',star);
        reload();
        assert.ok(app.innerHTML.includes(star?'Кото разделила':'А я думала'));
        continue;
      }
      if(p.result){
        assert.equal(savedMay(progress),'');
        assert.ok(app.innerHTML.includes(mayReport(run,progress.may)));
      }
      app.click();
    }
    progress=loadProgress();
    assert.equal(activeChapter(progress),17);
    assert.equal(progress.star,star);
    assert.equal(progress.picture,1-star);
    assert.equal(progress.may.bun,star);
    assert.deepEqual(progress.exam,old.exam);
    assert.deepEqual(mayMistakes(progress),[first.card,word.card]);
    const report=savedMay(progress);
    assert.match(report,/45 из 46/);
    assert.match(report,/8 из 9/);
    assert.match(report,/5 из 6/);
    const action=review(app,progress);
    action('may');
    assert.match(app.innerHTML,/Карточка 1 из 2/);
    action('flip');action('known');action('flip');action('known');
    chapter(app,progress,()=>{},()=>{},false,'may');
    for(const p of run.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');app.click();
    }
    assert.equal(savedMay(loadProgress()),report);
    assert.equal(loadProgress().xp,100);
    assert.equal(loadProgress().yen,170);
  }
});

test('Контуры Юи и Кото · зазоры между прядями прозрачны, глаза и воротник целы',async()=>{
  const {cleanOutline}=await import('../src/actors.js');
  for(const row of [0,1]){
    const pixels=new Uint8ClampedArray(444*444*4);
    const offset=(x,y)=>(y*444+x)*4;
    const gaps=row ? [[112,247],[312,201],[381,155]] : [[76,205],[333,166],[191,254]];
    const highlights=[[212,164],[220,301]];
    for(const [x,y] of [...gaps,...highlights]){
      for(let v=-7;v<=7;v++)for(let u=-7;u<=7;u++){
        const frame=Math.max(Math.abs(u),Math.abs(v))===7;
        pixels.set(frame?[28,21,40,241]:[171,178,192,238],offset(x+u,y+v));
      }
    }
    cleanOutline(pixels,row);
    for(const [x,y] of gaps){
      assert.equal(pixels[offset(x,y)+3],0);
      assert.equal(pixels[offset(x-7,y)+3],255);
    }
    for(const [x,y] of highlights)assert.equal(pixels[offset(x,y)+3],255);
  }
});

test('15 мая · старое сохранение, карточки за обедом и повтор без второй награды',()=>{
  const old=previewProgress(17);
  delete old.lunchPage;
  old.may={seed:431,first:{'k:あ':0},bun:1};
  const progress=storage(old), app=screen();
  assert.equal(activeChapter(progress),17);
  assert.equal(progress.lunchPage,0);
  assert.equal(decks(progress).words.length,65);
  const pages=chapters[17].pages;
  assert.equal(pages.map(p=>p.kana||p.revisit).join(''),'がぎぐげご');
  assert.ok(pages.every(p=>p.day===44 && p.time.startsWith('15 мая')));
  progress.lunchPage=pages.findIndex(p=>p.word==='ありがとう');
  saveProgress(progress);
  const resumed=loadProgress();
  assert.equal(resumed.lunchPage,progress.lunchPage);
  assert.equal(decks(resumed).kana.filter(([k])=>k==='が').length,1);
  assert.deepEqual(decks(resumed).words.slice(-6).map(([w])=>w),['かぎ','ごはん','たまご','りんご','ごめんね','ありがとう']);
  resumed.lunchPage=pages.length-1;
  chapter(app,resumed,()=>{},()=>{});
  app.click();
  const after=loadProgress();
  assert.ok(after.quests.includes('lunch'));
  review(app,after)('lunch');
  assert.match(app.innerHTML,/Карточка 1 из 6/);
  chapter(app,after,()=>{},()=>{},false,'lunch');
  for(const p of pages.filter(p=>p.rule)){
    for(const word of p.answersInOrder[0].split(' ')) app.click('tile',word);
    app.click('build','check');
    assert.doesNotMatch(app.innerHTML,/undefined/);
    app.click();
  }
  const done=loadProgress();
  assert.deepEqual(done.may,old.may);
  assert.deepEqual([done.xp,done.yen,done.lunchPage],[150,200,pages.length-1]);
});

test('27 мая · старое сохранение, две развязки, возврат к выбору и повторение у Тиё',()=>{
  const {pages}=chapters[18];
  assert.ok(pages.every(p=>p.day===56 && p.time.startsWith('27 мая')));
  assert.equal(pages.map(p=>p.kana).join(''),'ざじずぜぞ');
  assert.equal(pages.filter(p=>p.envelope).length,2);
  assert.equal(pages.filter(p=>p.rule).length,5);
  const fork=pages.findIndex(p=>p.lampChoice);
  assert.ok(pages.slice(fork).every(p=>!p.kana && !p.word && !p.rule && !p.answers));
  for (const option of [0,1]) {
    const old=previewProgress(18),app=screen();
    delete old.printsPage;
    old.picture=1;
    old.star=0;
    const player=storage(old);
    assert.equal(player.printsPage,0);
    assert.equal(decks(player).words.length,71);
    player.printsPage=pages.findIndex(p=>p.retryScene);
    chapter(app,player,()=>{},()=>{});
    app.click('pick',0);
    assert.match(app.innerHTML,/print-recap/);
    app.click('pause');
    player.printsPage=fork;
    chapter(app,player,()=>{},()=>{});
    app.click('pick',1-option);
    app.click('back');
    app.click('pick',option);
    app.click('pause');
    const resumed=loadProgress();
    assert.equal(resumed.walkWithMio,Boolean(option));
    assert.deepEqual([resumed.picture,resumed.star,resumed.printsPage],[1,0,fork+1]);
    chapter(app,resumed,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(option?'Первый фонарь':'До завтра, Мио'));
    app.click();
    assert.ok(app.innerHTML.includes(option?'18:57':'18:38'));
    assert.ok(app.innerHTML.includes(option?'Ещё до одного фонаря':'Ответ с того берега'));
    app.click();
    const done=loadProgress();
    assert.ok(done.quests.includes('prints'));
    assert.equal(done.walkWithMio,Boolean(option));
    review(app,done)('prints');
    assert.match(app.innerHTML,/Карточка 1 из 5/);
    chapter(app,done,()=>{},()=>{},false,'prints');
    for (const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      app.click();
    }
    const after=loadProgress();
    assert.deepEqual([after.xp,after.yen,after.walkWithMio],[150,200,Boolean(option)]);
  }
});

test('30 мая · обе благодарности, личная страница и повторение без дубликата で',()=>{
  const {pages}=chapters[19],app=screen();
  assert.ok(pages.every(p=>p.day===59 && p.time.startsWith('30 мая')));
  assert.equal(pages.map(p=>p.kana||p.revisit).join(''),'だぢづでど');
  assert.equal(pages.filter(p=>p.rule).length,5);
  for(const shared of [false,true]){
    const old=previewProgress(19);
    delete old.coversPage;
    old.walkWithMio=!shared;
    const player=storage(old);
    assert.equal(player.coversPage,0);
    player.coversPage=pages.findIndex(p=>p.shareChoice);
    chapter(app,player,()=>{},()=>{});
    app.click('pick',Number(shared));
    app.click('pause');
    const resumed=loadProgress();
    assert.equal(resumed.sharedPage,shared);
    assert.equal(resumed.walkWithMio,!shared);
    chapter(app,resumed,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(shared?'Три раза':'В другой раз'));
    app.click('pause');
    resumed.coversPage=pages.findIndex(p=>p.also!==undefined);
    chapter(app,resumed,()=>{},()=>{});
    app.click('pick',shared?2:0);
    assert.ok(app.innerHTML.includes(shared?'Верно! ありがとう':'Верно! どうも'));
    assert.equal(decks(resumed).kana.filter(([k])=>k==='で').length,1);
    review(app,resumed)('covers');
    assert.match(app.innerHTML,/Карточка 1 из 4/);
  }
});

test('6 июня · обе покупки, метка навеса, сохранение и повторение у Гэна',()=>{
  const {pages}=chapters[20];
  assert.ok(pages.every(p=>p.day===66 && p.time.startsWith('6 июня')));
  assert.equal(pages.map(p=>p.kana).join(''),'ばびぶべぼ');
  assert.equal(pages.filter(p=>p.rule).length,5);
  for(const option of [0,1]){
    const old=previewProgress(20),app=screen();
    delete old.milkPage;
    old.picture=1;
    const player=storage(old);
    assert.equal(player.milkPage,0);
    player.milkPage=pages.findIndex(p=>p.puddingChoice);
    chapter(app,player,()=>{},()=>{});
    app.click('pick',option);
    app.click('pause');
    const resumed=loadProgress();
    assert.equal(resumed.pudding,Boolean(option));
    chapter(app,resumed,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(option?'ложку':'Монетки'));
    app.click('pause');
    resumed.milkPage=pages.findIndex(p=>p.duckChoice);
    chapter(app,resumed,()=>{},()=>{});
    app.click('pick',1-option);
    app.click('pause');
    const done=loadProgress();
    assert.deepEqual([done.drops,done.picture,done.yen],[!option,1,120]);
    review(app,done)('milk');
    assert.match(app.innerHTML,/Карточка 1 из 3/);
  }
});

test('План 4.2 · апрельские даты и возвращение к остановке',()=>{
  const app=screen();
  for(const [index,date] of [2,3,4,4,5,5,6,6,7,8,9,9,10].entries()){
    const close=chapter(app,previewProgress(index),()=>{},()=>{},true);
    assert.ok(app.innerHTML.includes(date+' апреля · '));
    close();
  }
  assert.ok(chapters[1].pages.some(p=>p.text.includes('трижды прошла мимо')));
  assert.equal(chapters[15].pages.at(-1).scene,'evening');
  assert.deepEqual(chapters.slice(17,21).flatMap(c=>c.pages.map(p=>p.numbers).filter(Boolean)),[1,2,3,4]);
  assert.equal(chapters[19].pages.find(p=>p.lines).lines.length,4);
  assert.ok(chapters[20].pages.some(p=>p.sample==='すみません。だれのかさですか。'));
});
test('Майская карта · четыре точки, текстовая подсказка не даёт балл за слух',()=>{
  const run=mayPages(april,{seed:7,star:1});
  assert.deepEqual(run.filter(p=>p.route).map(p=>p.route),[1,2,3,4]);
  const [a,b]=run.filter(p=>p.hear);
  const old={seed:7,first:{[a.card]:a.correct,[b.card]:b.correct}};
  assert.match(mayReport(run,old),/без подсказки · нет данных/);
  const saved=storage({...previewProgress(16),may:{...old,listening:{[a.card]:'heard',[b.card]:'text'}}});
  assert.match(mayReport(run,saved.may),/без подсказки · 1 из 1/);
});

test('16 июня · сохранение кальки, два ответа маме и повторение без второй награды',()=>{
  const {pages}=chapters[21];
  assert.ok(pages.every(p=>p.day===76 && p.time.startsWith('16 июня')));
  assert.equal(pages.filter(p=>p.kana).map(p=>p.kana).join(''),'ぱぴぷぺぽ');
  assert.equal(pages.filter(p=>p.hear).length,7);
  for (const option of [0,1]){
    const old=previewProgress(21),app=screen();
    delete old.parcelPage;
    delete old.roofStep;
    old.picture=1;
    const player=storage(old);
    assert.equal(player.parcelPage,0);
    player.parcelPage=pages.findIndex(p=>p.trace);
    chapter(app,player,()=>{},()=>{});
    app.click('trace',2);
    assert.equal(player.roofStep,0);
    app.click('trace',0);app.click('trace',1);app.click('pause');
    const resumed=loadProgress();
    assert.equal(resumed.roofStep,2);
    chapter(app,resumed,()=>{},()=>{});
    app.click('trace',2);app.click('trace',3);app.click();
    assert.match(app.innerHTML,/Один и тот же угол/);
    app.click('pause');
    resumed.parcelPage=pages.findIndex(p=>p.helpChoice);
    chapter(app,resumed,()=>{},()=>{});
    app.click('pick',option);app.click('pause');
    const end=loadProgress();
    assert.equal(end.mathBreak,Boolean(option));
    assert.equal(end.picture,1);
    chapter(app,end,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(option?'Пять минут':'На двоих'));
    while (!end.quests.includes('parcel')) app.click();
    const done=loadProgress();
    review(app,done)('parcel');
    assert.match(app.innerHTML,/Карточка 1 из 4/);
    chapter(app,done,()=>{},()=>{},false,'parcel');
    for (const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');app.click();
    }
    const after=loadProgress();
    assert.deepEqual([after.xp,after.yen,after.mathBreak],[150,200,Boolean(option)]);
  }
});

test('Пикник сохраняет выбор Хару и маршрут, а повторение не дублирует награду',()=>{
  const {pages,personalize}=chapters[22];
  assert.ok(pages.every(p=>p.day===87 && p.time.startsWith('27 июня')));
  for(const favorite of [0,1,2]) for(const option of [0,1]){
    const old=previewProgress(22),app=screen();
    delete old.picnicStep;
    delete old.picnicPage;
    const player=storage({...old,favorite,picture:1});
    assert.equal(player.picnicPage,0);
    player.picnicPage=pages.findIndex(p=>p.wordGame);
    chapter(app,player,()=>{},()=>{});
    app.click('pick',option);app.click('pause');
    const resumed=loadProgress();
    assert.equal(resumed.helpedHaru,option===0);
    assert.equal(resumed.picture,1);
    chapter(app,resumed,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(option?'терпеливо ждала':'показала на почтовый'));
    app.click('pause');
    resumed.picnicPage=pages.findIndex(p=>p.title==='Подсказка на повороте');
    chapter(app,resumed,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(['Ая вынула','Сота постучал','Акари достала'][favorite]));
    app.click('pause');
    resumed.picnicPage=pages.findIndex(p=>p.sequence);
    chapter(app,resumed,()=>{},()=>{});
    app.click('step',0);
    assert.equal(resumed.picnicStep,0);
    app.click('step',1);app.click('step',2);app.click('pause');
    const end=loadProgress();
    assert.equal(end.picnicStep,2);
    chapter(app,end,()=>{},()=>{});
    app.click('step',3);app.click('step',0);app.click();
    app.click();app.click('pick',1);app.click();app.click();app.click();
    const done=loadProgress();
    assert.ok(done.quests.includes('picnic'));
    review(app,done)('picnic');
    assert.match(app.innerHTML,/Карточка 1 из 4/);
    chapter(app,done,()=>{},()=>{},false,'picnic');
    for(const p of personalize(done).filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');app.click();
    }
    const after=loadProgress();
    assert.deepEqual([after.xp,after.yen,after.favorite],[100,170,favorite]);
  }
});

test('7 июля · оба ответа Ае, сохранение звезды у лампы и повторение без второй награды',async()=>{
  const {decor}=await import('../src/room.js');
  const {pages}=chapters[23];
  assert.ok(pages.every(p=>p.day===97 && p.time.startsWith('7 июля')));
  const times=pages.map(p=>p.time.split(' · ')[1]);
  assert.deepEqual(times,[...times].sort());
  assert.deepEqual(pages.filter(p=>p.kana).map(p=>p.voice),['きゃ','きゅ','きょ']);
  assert.deepEqual(pages.filter(p=>p.beat).map(p=>p.beat),[2,1]);
  for(const option of [0,1]){
    const app=screen(),old=previewProgress(23);
    delete old.tanabataPage;
    const player=storage({...old,picture:1,star:0});
    assert.equal(player.tanabataPage,0);
    assert.ok(!decor(player).includes('Бумажная звезда Аи'));
    player.tanabataPage=pages.findIndex(p=>p.ayaChoice);
    chapter(app,player,()=>{},()=>{});
    app.click('pick',option);app.click('pause');
    const resumed=loadProgress();
    assert.equal(resumed.toldAya,option===0);
    assert.equal(resumed.picture,1);
    assert.equal(resumed.star,0);
    chapter(app,resumed,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(option?'скамейки':'последней цифры'));
    app.click('pause');
    resumed.tanabataPage=pages.length-2;
    chapter(app,resumed,()=>{},()=>{});
    app.click();
    assert.match(app.innerHTML,/Бумажная звезда Аи/);
    app.click();
    const done=loadProgress();
    assert.match(decor(done),/Бумажная звезда Аи/);
    review(app,done)('tanabata');
    assert.match(app.innerHTML,/Карточка 1 из 4/);
    chapter(app,done,()=>{},()=>{},false,'tanabata');
    for(const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');app.click();
    }
    const after=loadProgress();
    assert.deepEqual([after.xp,after.yen,after.toldAya],[100,170,!option]);
  }
});

test('28–29 июля · кассета, билет после ошибки, рассвет и повторение без второй награды',()=>{
  const {pages}=chapters[24], app=screen(), old=previewProgress(24);
  delete old.busPage;
  const player=storage(old);
  assert.equal(player.busPage,0);
  assert.equal(storyDay(player),118);
  assert.deepEqual(pages.filter(p=>p.recording).map(p=>p.recording),['ごじにいきます。','うみにいきます。']);
  player.busPage=pages.findIndex(p=>p.recording);
  chapter(app,player,()=>{},()=>{});
  for(const p of pages.filter(p=>p.recording)){
    assert.ok(app.innerHTML.includes('Показать текст'));
    assert.ok(!app.innerHTML.includes('bus-ticket'));
    app.click('pick',1-p.correct);
    assert.ok(app.innerHTML.includes('05:00 · Отправление'));
    app.click('pick',p.correct);
    app.click();
  }
  app.click('pause');
  player.busPage=pages.findIndex(p=>p.day===119)-1;
  chapter(app,player,()=>{},()=>{});
  assert.equal(storyDay(player),118);
  app.click();app.click('pause');
  const next=loadProgress();
  assert.equal(storyDay(next),119);
  chapter(app,next,()=>{},()=>{});
  assert.match(app.innerHTML,/04:30 · Рассвет/);
  app.click('back');
  assert.equal(storyDay(next),118);
  app.click('pause');
  next.busPage=pages.length-1;
  chapter(app,next,()=>{},()=>{});
  app.click();
  const done=loadProgress();
  assert.equal(storyDay(done),125);
  review(app,done)('bus');
  assert.match(app.innerHTML,/Карточка 1 из 5/);
  chapter(app,done,()=>{},()=>{},false,'bus');
  for(const p of pages.filter(p=>p.rule)){
    if(p.rule==='busTime')assert.match(app.innerHTML,/во сколько/);
    if(p.rule==='busSea')assert.match(app.innerHTML,/куда/);
    for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
    app.click('build','check');app.click();
  }
  assert.deepEqual([loadProgress().xp,loadProgress().yen],[100,170]);
});

function mockRecordings(t,autoEnd=true){
  const players=[];
  globalThis.Audio=class {
    constructor(url){this.id=url.match(/ja\/(\d+)\.mp3/)[1]; players.push(this);}
    play(){if(autoEnd)this.onended();}
    pause(){this.paused=true;}
  };
  t.after(()=>delete globalThis.Audio);
  return players;
}

test('Кассета · только записи MP3, при сбое доступны субтитры',async t=>{
  const {clips}=await import('../src/voice-index.js');
  const app=screen(), player=storage(previewProgress(24));
  const players=mockRecordings(t), status={isConnected:true}, captions={open:false};
  app.querySelector=selector=>selector==='.bus-play details'?captions:status;
  const pages=chapters[24].pages;
  player.busPage=pages.findIndex(p=>p.recording);
  chapter(app,player,()=>{},()=>{});
  for(const p of pages.filter(p=>p.recording)){
    assert.ok(app.innerHTML.includes('data-listen="'+p.recording+'"'));
    app.click('listen',p.recording);
    assert.equal(captions.open,false);
    app.click('pick',p.correct);app.click();
  }
  assert.deepEqual(players.map(p=>p.id),[clips['ごじにいきます。'],clips['うみにいきます。']]);
  app.click('back');
  delete globalThis.Audio;
  app.click('listen','うみにいきます。');
  assert.equal(captions.open,true);
  assert.equal(players.length,2);
});

test('При смене вопроса кассета останавливается, запоздалая ошибка не раскрывает ответ',t=>{
  const app=screen(), pages=chapters[24].pages;
  const index=pages.findIndex(p=>p.recording);
  const player=storage(previewProgress(24,index));
  const notice={isConnected:true},captions={open:false,dataset:{clip:pages[index].recording}};
  const feedback={textContent:'Ответ'};
  app.querySelector=selector=>({
    '.audio-notice':notice,
    '[role=status]':feedback,
    '.bus-play details':captions,
    '.bus-play details[open]':captions.open?captions:null,
  })[selector];
  const players=mockRecordings(t,false);
  chapter(app,player,()=>{},()=>{});
  app.click('listen',pages[index].recording);
  captions.open=true;
  app.click('pick',pages[index].correct);
  const lateError=players[0].onerror;
  assert.match(app.innerHTML,/data-clip="[^"]+" open/);
  app.click();
  assert.doesNotMatch(app.innerHTML,/data-clip="[^"]+" open/);
  captions.open=false;
  assert.ok(players[0].paused);
  lateError();
  assert.equal(captions.open,false);

  app.click('listen',pages[index+1].recording);
  players[1].onerror();
  assert.equal(captions.open,true);
  assert.equal(feedback.textContent,'Ответ');
  assert.match(notice.textContent,/субтитры/);
});

test('Японская озвучка · все главы, варианты диалогов и файлы MP3',async()=>{
  const {clips}=await import('../src/voice-index.js');
  const {examples}=await import('../src/voice.js');
  const {readFileSync,readdirSync}=await import('node:fs');
  const dir=new URL('../assets/ja/',import.meta.url);
  const files=new Set(Object.values(clips).map(id=>id+'.mp3'));
  assert.deepEqual(files,new Set(readdirSync(dir).filter(name=>name.endsWith('.mp3'))));
  for(const name of files){
    const bytes=readFileSync(new URL(name,dir));
    assert.ok(bytes.length>1000 && (bytes[0]===255 || bytes.toString('ascii',0,3)==='ID3'),name);
  }
  for(const [i,c] of chapters.entries()){
    for(const favorite of [0,1,2]){
      let audible=false;
      for(const p of c.personalize?.({favorite})??c.pages){
        const samples=[p.word,p.voice,p.kana,p.sample,p.recording,p.hear,...(p.lines||[]).map(l=>l[0])];
        for(const a of p.answersInOrder||[]) samples.push(a.replaceAll(' ','')+(a.endsWith(' か')?'？':''));
        if(p.answers){
          assert.equal(examples(p,false),'');
          samples.push(p.card.slice(2));
        }
        for(const s of samples.filter(Boolean)){
          assert.ok(clips[s],(i+1)+' · '+s);
          audible=true;
        }
      }
      assert.ok(audible,c.title);
    }
  }
  assert.equal(clips['お'],clips['を']);
  assert.equal(clips['きゃ'],clips['ゃ']);
  assert.notEqual(clips['きゃ'],clips['きや']);
});

test('Запись играет только по нажатию, прерывается при уходе и не требует голосов устройства',async t=>{
  const players=[];
  globalThis.Audio=class {
    constructor(url){this.url=url;players.push(this);}
    play(){this.played=true;return Promise.resolve();}
    pause(){this.paused=true;}
  };
  t.after(()=>delete globalThis.Audio);
  const app=screen(), pages=chapters[24].pages;
  const player=storage(previewProgress(24,pages.findIndex(p=>p.recording)));
  chapter(app,player,()=>{},()=>{});
  assert.equal(players.length,0);
  const button={dataset:{listen:'ごじにいきます。'},classList:{add(){},remove(){}},setAttribute(){},removeAttribute(){},hasAttribute:()=>false};
  const play=()=>app.handle({target:{closest:()=>button}});
  play();
  assert.match(players[0].url,/assets\/ja\/\d+\.mp3\?v=mao-1$/);
  assert.equal(players[0].played,true);
  play();
  assert.equal(players.length,1);
  app.click('pick',1);
  assert.equal(players[0].paused,undefined);
  app.click('pause');
  assert.equal(players[0].paused,true);
});

test('Запоздавшая загрузка не перебивает новую фразу и не запускает звук после выхода',async t=>{
  const {playClip,stopClip}=await import('../src/voice.js');
  const pending=[],started=[];
  const oldFetch=globalThis.fetch;
  globalThis.fetch=()=>new Promise(resolve=>pending.push(value=>resolve({ok:true,arrayBuffer:async()=>value})));
  globalThis.Audio=class {};
  globalThis.AudioContext=class {
    state='running';
    decodeAudioData(data){return data;}
    createBufferSource(){
      return {connect(){},disconnect(){},stop(){},start(){started.push(this.buffer);}};
    }
  };
  t.after(()=>{
    stopClip();
    globalThis.fetch=oldFetch;
    delete globalThis.Audio;
    delete globalThis.AudioContext;
  });
  const play=listen=>playClip({dataset:{listen},classList:{add(){},remove(){}},setAttribute(){},removeAttribute(){}});
  const tick=()=>new Promise(resolve=>setImmediate(resolve));
  play('あ');
  play('あお');
  play('あお');
  assert.equal(pending.length,2);
  pending[1](2);
  await tick();
  pending[0](1);
  await tick();
  assert.deepEqual(started,[2]);
  stopClip();
  play('あか');
  stopClip();
  pending[2](3);
  await tick();
  assert.deepEqual(started,[2]);
});

test('Цельные записи сохраняют паузы и частицы, даже если в тексте есть пробелы',async()=>{
  const {examples}=await import('../src/voice.js');
  const buttons=page=>Array.from(examples(page,true).matchAll(/data-listen="([^"]+)"/g),m=>m[1]);
  assert.deepEqual(buttons({text:'В ねこ の え три части.'}),['ねこのえ']);
  assert.deepEqual(buttons({text:'«すみません。だれのかさですか»'}),['すみません。だれのかさですか。']);
  assert.deepEqual(buttons({text:'«あ、どうも»',sample:'あ、どうも。'}),[]);
  assert.deepEqual(buttons({text:'はい、すきです。'}),['はい、すきです。']);
});

test('При выборе другой записи звучащая фраза доигрывает, выход очищает очередь',async t=>{
  const {playClip,stopClip}=await import('../src/voice.js');
  const sounds=[];
  globalThis.Audio=class {
    constructor(url){this.url=url;sounds.push(this);}
    play(){return Promise.resolve();}
    pause(){this.paused=true;}
  };
  t.after(()=>{stopClip();delete globalThis.Audio;});
  const play=listen=>playClip({dataset:{listen},isConnected:true,classList:{add(){},remove(){}},setAttribute(){},removeAttribute(){}});
  play('あ');
  await Promise.resolve();
  play('あお');
  play('あか');
  assert.equal(sounds.length,1);
  assert.ok(!sounds[0].paused);
  sounds[0].onended();
  assert.match(sounds[1].url,/003\.mp3/);
  await Promise.resolve();
  play('あ');
  const ended=sounds[1].onended;
  stopClip();
  ended();
  assert.equal(sounds.length,2);
});

test('4 августа · выбор маршрута, рисунка и ответа Мио сохраняется после перезагрузки',async()=>{
  const {shoreMemory}=await import('../src/shore.js');
  const pages=chapters[25].pages;
  for(const pick of [0,1]){
    const old=previewProgress(25);
    delete old.shorePage;
    const player=storage(old),app=screen();
    assert.equal(player.shorePage,0);
    assert.equal(storyDay(player),125);
    for(const [i,p] of pages.entries()){
      if(!p.shoreChoice)continue;
      player.shorePage=i;
      chapter(app,player,()=>{},()=>{});
      app.click('pick',1-pick);
      app.click('back');
      app.click('pick',pick);
      app.click('pause');
      const saved=loadProgress();
      chapter(app,saved,()=>{},()=>{});
      assert.ok(app.innerHTML.includes((p.shoreChoice==='shopFirst'?!pick:pick)?pages[i+1].other:pages[i+1].text));
      app.click('pause');
    }
    player.shorePage=pages.length-1;
    chapter(app,player,()=>{},()=>{});
    app.click();
    const done=loadProgress();
    assert.equal(activeChapter(done),26);
    assert.match(shoreMemory(done),pick?/придвинули подушки/:/рассказала Мио/);
    review(app,done)('shore');
    assert.match(app.innerHTML,/Карточка 1 из 6/);
    chapter(app,done,()=>{},()=>{},false,'shore');
    for(const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      assert.ok(app.innerHTML.includes(p.success));
      app.click();
    }
    assert.deepEqual([loadProgress().xp,loadProgress().yen],[100,170]);
  }
});

test('16 августа · три встречи, два решения у скамейки и повторение без второй награды',async()=>{
  const {matsuriMemory}=await import('../src/matsuri.js');
  const section=chapters[26];
  for(const [favorite,name] of ['Ая','Сота','Акари'].entries()){
    for(const pick of [0,1]){
      const old={...previewProgress(26),favorite};
      delete old.matsuriPage;
      const player=storage(old),app=screen(),pages=section.personalize(player);
      assert.equal(player.matsuriPage,0);
      assert.equal(storyDay(player),137);
      assert.deepEqual(pages.filter(p=>p.beat).map(p=>p.beat),[2,3,3]);
      const times=pages.map(p=>p.time.split(' · ')[1]);
      assert.deepEqual(times,[...times].sort());
      player.matsuriPage=pages.findIndex(p=>p.match);
      chapter(app,player,()=>{},()=>{});
      assert.ok(app.innerHTML.includes(name));
      app.click('pick',2-favorite);
      assert.ok(app.innerHTML.includes(pages[player.matsuriPage].success));
      app.click('pause');
      const i=pages.findIndex(p=>p.benchChoice);
      player.matsuriPage=i;
      chapter(app,player,()=>{},()=>{});
      app.click('pick',1-pick);
      app.click('back');
      app.click('pick',pick);
      app.click('pause');
      const saved=loadProgress();
      chapter(app,saved,()=>{},()=>{});
      assert.ok(app.innerHTML.includes(pick?pages[i+1].other:pages[i+1].text));
      app.click('pause');
      saved.matsuriPage=pages.length-1;
      chapter(app,saved,()=>{},()=>{});
      app.click();
      const done=loadProgress();
      assert.equal(activeChapter(done),27);
      assert.ok(matsuriMemory(done).includes(name));
      assert.match(matsuriMemory(done),pick?/перепутала/:/за руку/);
      review(app,done)('matsuri');
      assert.match(app.innerHTML,/Карточка 1 из 7/);
      chapter(app,done,()=>{},()=>{},false,'matsuri');
      for(const p of pages.filter(p=>p.rule)){
        for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
        app.click('build','check');
        assert.ok(app.innerHTML.includes(p.success));
        app.click();
      }
      assert.deepEqual([loadProgress().xp,loadProgress().yen],[100,170]);
    }
  }
});

test('4 сентября · дежурство Юи, долгие гласные и письмо подруге',()=>{
  const {pages}=chapters[27];
  const times=pages.map(p=>p.time.split(' · ')[1]);
  assert.deepEqual(times,[...times].sort());
  assert.deepEqual(pages.filter(p=>p.parts).map(p=>p.parts),[['きょ','う'],['が','っ','こ','う']]);
  assert.deepEqual(pages.filter(p=>p.label).map(p=>p.answersInOrder[0]),['まつり の しゃしん','はなび の え']);
  for(const sandalsOff of [true,false]){
    const old={...previewProgress(27),sandalsOff};
    delete old.windowPage;
    const player=storage(old),app=screen();
    assert.equal(player.windowPage,0);
    assert.equal(storyDay(player),156);
    player.windowPage=pages.findIndex(p=>p.variant==='sandalsOff');
    chapter(app,player,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(sandalsOff?'мои сандалии':'протянула Юи руку'));
    app.click('pause');
    player.windowPage=pages.findIndex(p=>p.parts?.length===4);
    chapter(app,player,()=>{},()=>{});
    app.click('mora','が');
    app.click('back');
    app.click();
    for(const piece of ['が','っ','こ','う'])app.click('mora',piece);
    assert.ok(app.innerHTML.includes('が · っ · こ · う'));
    app.click();
    app.click('pause');
    const saved=loadProgress();
    assert.equal(pages[saved.windowPage].rule,'windowGo');
    saved.windowPage=pages.findIndex(p=>p.title==='Вложение');
    chapter(app,saved,()=>{},()=>{});
    assert.match(app.innerHTML,/はなびのえ/);
    app.click('pick',1);
    for(const p of pages.filter(p=>p.label)){
      app.click();
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      assert.ok(app.innerHTML.includes(p.success));
    }
    app.click('pause');
    saved.windowPage=pages.length-1;
    chapter(app,saved,()=>{},()=>{});
    app.click();
    const done=loadProgress();
    assert.equal(activeChapter(done),28);
    assert.equal(done.grammar.windowSketch.phrase,'はなび の え');
    review(app,done)('window');
    assert.match(app.innerHTML,/Карточка 1 из 5/);
    chapter(app,done,()=>{},()=>{},false,'window');
    for(const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      assert.ok(app.innerHTML.includes(p.success));
      app.click();
    }
    assert.deepEqual([loadProgress().xp,loadProgress().yen],[100,170]);
  }
});

test('18 сентября · Нао, выбор у скамейки и глаголы для вещей, растений и животных',async()=>{
  const {keyMemory}=await import('../src/blueKey.js');
  const {mistake}=await import('../src/grammar.js');
  const {pages}=chapters[28];
  const times=pages.map(p=>p.time.split(' · ')[1]);
  assert.deepEqual(times,[...times].sort());
  assert.deepEqual(pages.filter(p=>p.recording).map(p=>p.recording),
    ['そうたくんはいますか？','かぎがあります。','ねこがいます。']);
  for(const p of pages.filter(p=>p.rule)){
    const tokens=p.answersInOrder[0].split(' ');
    assert.equal(mistake(p,tokens),'');
    const bad=tokens.map(t=>t==='あります'?'います':t==='います'?'あります':t);
    assert.ok(mistake(p,bad));
  }
  for(const pick of [0,1]){
    const old=previewProgress(28);
    delete old.blueKeyPage;
    const player=storage(old),app=screen();
    assert.equal(player.blueKeyPage,0);
    assert.equal(storyDay(player),170);
    for(const [i,p] of pages.entries()){
      if(!p.recording)continue;
      player.blueKeyPage=i;
      chapter(app,player,()=>{},()=>{});
      assert.ok(!Object.hasOwn(p,"speaker"));
      assert.match(app.innerHTML,/Аудирование/);
      assert.ok(app.innerHTML.includes('data-clip="'+p.recording+'"'));
      assert.ok(!app.innerHTML.includes('Норико'));
      app.click('pick',1-p.correct);
      assert.ok(app.innerHTML.includes(p.hint));
      app.click('pick',p.correct);
      assert.ok(app.innerHTML.includes(p.success));
      app.click('pause');
    }
    const i=pages.findIndex(p=>p.catChoice);
    player.blueKeyPage=i;
    chapter(app,player,()=>{},()=>{});
    app.click('pick',1-pick);
    app.click('back');
    app.click('pick',pick);
    app.click('pause');
    const saved=loadProgress();
    assert.equal(saved.waitedForCat,Boolean(pick));
    chapter(app,saved,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(pick?pages[i+1].other:pages[i+1].text));
    app.click();
    assert.ok(app.innerHTML.includes('lap.webp'));
    app.click('pause');
    saved.blueKeyPage=pages.length-1;
    chapter(app,saved,()=>{},()=>{});
    app.click();
    const done=loadProgress();
    assert.equal(activeChapter(done),29);
    assert.match(keyMemory(done),pick?/тихо ждали/:/пошуршала/);
    review(app,done)('blueKey');
    assert.match(app.innerHTML,/Карточка 1 из 5/);
    chapter(app,done,()=>{},()=>{},false,'blueKey');
    for(const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      assert.ok(app.innerHTML.includes(p.success));
      assert.doesNotMatch(app.innerHTML,/что нравится\?|undefined/);
      app.click();
    }
    assert.deepEqual([loadProgress().xp,loadProgress().yen],[100,170]);
  }
});

test('2–3 октября · сообщение, время для Юи и два варианта выставочного стенда',async()=>{
  const {albumMemory}=await import('../src/album.js');
  const {mistake}=await import('../src/grammar.js');
  const {pages}=chapters[29];
  const times=pages.map(p=>p.day+' '+p.time.split(' · ')[1]);
  assert.deepEqual(times,[...times].sort());
  assert.deepEqual([...new Set(pages.map(p=>p.day))],[184,185]);
  for(const [id,bad] of [['albumPrivate','しゃしん を みせます'],['albumEmpty','しゃしん を ありません'],['albumBook','ほん を よみます']]){
    const p=pages.find(page=>page.rule===id);
    assert.ok(mistake(p,bad.split(' ')));
    assert.equal(mistake(p,p.answersInOrder[0].split(' ')),'');
  }
  for(const ask of [0,1])for(const objects of [0,1]){
    const old=previewProgress(29);
    delete old.albumPage;
    const player=storage(old),app=screen();
    assert.equal(player.albumPage,0);
    const i=pages.findIndex(p=>p.storyChoice==='rehearse');
    player.albumPage=i;
    chapter(app,player,()=>{},()=>{});
    app.click('pick',1-ask);
    app.click('back');
    app.click('pick',ask);
    app.click('pause');
    const saved=loadProgress();
    chapter(app,saved,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(pages[i].choice[ask]));
    app.click('pause');
    saved.albumPage=pages.findIndex(p=>p.day===185)-1;
    chapter(app,saved,()=>{},()=>{});
    assert.equal(storyDay(saved),184);
    app.click();
    assert.equal(storyDay(saved),185);
    app.click('back');
    assert.equal(storyDay(saved),184);
    app.click('pause');
    saved.albumPage=pages.findIndex(p=>p.storyChoice==='showObjects');
    chapter(app,saved,()=>{},()=>{});
    app.click('pick',1-objects);
    app.click('back');
    app.click('pick',objects);
    const file=objects?'belongings.webp':'silhouettes.webp';
    assert.ok(app.innerHTML.includes(file));
    app.click();
    app.click('pause');
    const next=loadProgress();
    chapter(app,next,()=>{},()=>{});
    assert.ok(app.innerHTML.includes('album-board'));
    assert.ok(app.innerHTML.includes(file));
    assert.ok(app.innerHTML.includes(pages.at(-1).text));
    app.click();
    const done=loadProgress();
    assert.equal(activeChapter(done),30);
    assert.equal(storyDay(done),199);
    assert.equal(done.rehearse,Boolean(ask));
    assert.equal(done.showObjects,Boolean(objects));
    assert.ok(albumMemory(done).includes(file));
    review(app,done)('album');
    assert.match(app.innerHTML,/Карточка 1 из 5/);
    chapter(app,done,()=>{},()=>{},false,'album');
    for(const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      assert.ok(app.innerHTML.includes(p.success));
      assert.doesNotMatch(app.innerHTML,/undefined|связывает это слово с しゃしん/);
      app.click();
    }
    assert.deepEqual([loadProgress().xp,loadProgress().yen],[100,170]);
  }
});

test('17 октября · эфиры Акари, оба разворота, калька и повторение без новой награды',async()=>{
  const {announcements,fairMemory}=await import('../src/onAir.js');
  const {pages}=chapters[30];
  const times=pages.map(p=>p.time.split(' · ')[1]);
  assert.deepEqual(times,[...times].sort());
  assert.equal(announcements.length,2);
  assert.deepEqual(pages.filter(p=>p.recording).map(p=>p.recording),announcements.flatMap(line=>[line,line]));
  assert.match(announcements[0],/さんじに、きょうしつで.*ねこのえ/);
  assert.match(announcements[1],/しゃしんをみせません。よじに、こうどうで/);
  for(const line of announcements)assert.ok(fairMemory.includes('data-listen="'+line+'"'));
  for(const showObjects of [false,true]){
    const old={...previewProgress(30),showObjects};
    delete old.airPage;
    const player=storage(old),app=screen();
    assert.equal(player.airPage,0);
    assert.equal(storyDay(player),199);
    player.airPage=pages.findIndex(p=>p.festivalSpread);
    chapter(app,player,()=>{},()=>{});
    assert.ok(app.innerHTML.includes(showObjects?'belongings.webp':'silhouettes.webp'));
    app.click('pause');
    for(const [i,p] of pages.entries()){
      if(!p.recording && !p.tracing)continue;
      player.airPage=i;
      chapter(app,player,()=>{},()=>{});
      if(p.recording){
        assert.ok(app.innerHTML.includes('data-clip="'+p.recording+'"'));
        assert.doesNotMatch(app.innerHTML,/Реплика ·/);
        assert.match(app.innerHTML,/Аудирование/);
      }
      app.click('pick',(p.correct+1)%p.match.length);
      assert.ok(app.innerHTML.includes(p.hint));
      app.click('pick',p.correct);
      assert.ok(app.innerHTML.includes(p.success));
      if(p.tracing)assert.match(app.innerHTML,/fair-map aligned/);
      app.click();
      app.click('back');
      app.click('pause');
      assert.equal(loadProgress().airPage,i);
    }
    player.airPage=pages.length-1;
    chapter(app,player,()=>{},()=>{});
    app.click();
    const done=loadProgress();
    assert.equal(activeChapter(done),31);
    assert.equal(done.showObjects,showObjects);
    review(app,done)('onAir');
    assert.match(app.innerHTML,/Карточка 1 из 5/);
    chapter(app,done,()=>{},()=>{},false,'onAir');
    for(const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      assert.ok(app.innerHTML.includes(p.success));
      assert.doesNotMatch(app.innerHTML,/undefined/);
      if(p.rule==='airTime')assert.match(app.innerHTML,/во сколько/);
      if(p.rule==='airRoom')assert.match(app.innerHTML,/куда направляемся/);
      if(p.rule==='airMap')assert.match(app.innerHTML,/где проходит показ/);
      app.click();
    }
    assert.deepEqual([loadProgress().xp,loadProgress().yen],[100,170]);
  }
});

test('12 ноября · два ракурса, вчера и завтра, разговор с Юи и самостоятельная прогулка',async()=>{
  const {arrivalMemory,arrivalScene}=await import('../src/arrival.js');
  const {mistake}=await import('../src/grammar.js');
  const {pages}=chapters[31];
  for(const [rule,bad] of [['arrivalYesterday','きのう えき に いきます'],['arrivalTomorrow','あした えき に いきました'],['arrivalMap','ちず を みます']]){
    const p=pages.find(page=>page.rule===rule);
    assert.ok(mistake(p,bad.split(' ')));
    assert.equal(mistake(p,p.answersInOrder[0].split(' ')),'');
  }
  for(const mentionShop of [false,true])for(const quayFirst of [false,true]){
    const old=previewProgress(31);
    delete old.arrivalPage;
    let player=storage(old);
    const app=screen();
    assert.equal(player.arrivalPage,0);
    assert.equal(storyDay(player),225);
    const times=pages.map(p=>arrivalScene(p,{quayFirst}).time.split(' · ')[1]);
    assert.deepEqual(times,[...times].sort());
    player.arrivalPage=pages.findIndex(p=>p.compareStop);
    chapter(app,player,()=>{},()=>{});
    for(const name of ['fromSchool.webp','fromTram.webp'])assert.ok(app.innerHTML.includes(name));
    app.click('pause');
    for(const [key,value] of [['soloChoice',mentionShop],['bookChoice',quayFirst]]){
      const i=pages.findIndex(p=>p[key]);
      player.arrivalPage=i;
      chapter(app,player,()=>{},()=>{});
      app.click('pick',Number(!value));
      app.click('back');
      app.click('pick',Number(value));
      app.click('pause');
      player=loadProgress();
      chapter(app,player,()=>{},()=>{});
      assert.equal(player.arrivalPage,i+1);
      if(key==='soloChoice')assert.ok(app.innerHTML.includes(value?pages[i+1].other:pages[i+1].text));
      else assert.ok(app.innerHTML.includes(value?'quay.webp':'oldBooks.webp'));
      app.click('pause');
    }
    player.arrivalPage=pages.length-1;
    chapter(app,player,()=>{},()=>{});
    app.click();
    const done=loadProgress();
    assert.equal(activeChapter(done),32);
    assert.equal(done.mentionShop,mentionShop);
    assert.equal(done.quayFirst,quayFirst);
    assert.match(arrivalMemory(done),quayFirst?/маяку/:/Дочитала мангу/);
    assert.match(arrivalMemory(done),/みぎ →/);
    assert.doesNotMatch(arrivalMemory(done),/Место для снимка/);
    assert.match(arrivalMemory(done),quayFirst?/закладкой/:/маме/);
    review(app,done)('arrival');
    assert.match(app.innerHTML,/Карточка 1 из 8/);
    chapter(app,done,()=>{},()=>{},false,'arrival');
    for(const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      assert.ok(app.innerHTML.includes(p.success));
      assert.doesNotMatch(app.innerHTML,/undefined/);
      app.click();
    }
    assert.deepEqual([loadProgress().xp,loadProgress().yen],[100,170]);
  }
});

test('Встреча после дежурства и обещание Акари сохраняются при возврате',async()=>{
  const {reflectionMemory}=await import('../src/reflection.js');
  for(const pick of [0,1]){
    const app=screen();
    const meet=chapters[27].pages.findIndex(p=>p.storyChoice==='meetKiosk');
    const player=storage(previewProgress(27,meet));
    chapter(app,player,()=>{},()=>{});
    app.click('pick',1-pick);
    app.click('back');
    app.click('pick',pick);
    app.click('pause');
    const saved=loadProgress();
    assert.equal(saved.meetKiosk,Boolean(pick));
    chapter(app,saved,()=>{},()=>{});
    assert.match(app.innerHTML,pick?/к киоску с метлой/:/в дверях появилась Юи/);
    assert.match(reflectionMemory(saved),pick?/у киоска/:/у двери класса/);
    app.click('pause');
    const scene=chapters[30].pages.findIndex(p=>p.variant==='rehearse');
    const fair=storage({...previewProgress(30,scene),rehearse:Boolean(pick)});
    chapter(app,fair,()=>{},()=>{});
    assert.match(app.innerHTML,pick?/Как утром на репетиции/:/Кото постучала/);
    app.click('pause');
    const evening=chapters[31].pages.findIndex(p=>p.variant==='quayFirst');
    const home=storage({...previewProgress(31,evening),quayFirst:Boolean(pick)});
    chapter(app,home,()=>{},()=>{});
    assert.match(app.innerHTML,pick?/только до середины/:/до последней страницы/);
    app.click('pause');
  }
});

test('10 декабря · приглашение Ае, обе версии календаря, зимний дневник и повторение',async()=>{
  const {bindingMemory}=await import('../src/binding.js');
  const {mistake,grammarNotes}=await import('../src/grammar.js');
  const {stage}=await import('../src/actors.js');
  const {picture}=await import('../src/art.js');
  const {pages}=chapters[32];
  const times=pages.map(p=>p.time.split(' · ')[1]);
  assert.deepEqual(times,[...times].sort());
  assert.ok(pages.every(p=>p.day===253 && p.time.startsWith('10 декабря')));
  assert.match(stage(pages[0]),/data-season-look="winter" data-street="true"/);
  assert.match(stage(pages.find(p=>p.scene==='kitchen')),/data-street="false"/);
  assert.equal(pages.filter(p=>p.word).length,7);
  for(const p of pages.filter(p=>p.word))assert.ok(picture(p.word));
  const drills=pages.filter(p=>p.rule);
  assert.equal(drills.length,6);
  assert.deepEqual(pages.filter(p=>p.recording).map(p=>p.correct),[1,0,0]);
  for(const p of drills)assert.equal(mistake(p,[]),p.hint);
  for(const pick of [0,1]){
    const app=screen();
    const old={...previewProgress(32),toldAya:Boolean(pick)};
    delete old.bindingPage;
    const player=storage(old);
    assert.equal(activeChapter(player),32);
    assert.equal(player.bindingPage,0);
    assert.equal(storyDay(player),253);
    player.bindingPage=pages.findIndex(p=>p.storyChoice==='laceBoot');
    chapter(app,player,()=>{},()=>{});
    app.click('pick',1-pick);
    app.click('back');
    app.click('pick',pick);
    app.click('pause');
    const saved=loadProgress();
    assert.equal(saved.laceBoot,Boolean(pick));
    chapter(app,saved,()=>{},()=>{});
    assert.match(app.innerHTML,pick?/с бантом/:/со следами на снегу/);
    app.click('pause');
    saved.bindingPage=pages.findIndex(p=>p.folded);
    chapter(app,saved,()=>{},()=>{});
    assert.match(app.innerHTML,/paper-star/);
    app.click();
    assert.match(app.innerHTML,/первым позвал меня/);
    app.click();
    assert.match(app.innerHTML,pick?/боюсь услышать отказ/:/вырезать, принести/);
    app.click('pause');
    saved.bindingPage=pages.length-1;
    chapter(app,saved,()=>{},()=>{});
    app.click();
    const done=loadProgress();
    assert.equal(activeChapter(done),33);
    assert.match(bindingMemory(done),/23 декабря/);
    review(app,done)('binding');
    assert.match(app.innerHTML,/Карточка 1 из 7/);
    chapter(app,done,()=>{},()=>{},false,'binding');
    for(const p of drills){
      assert.doesNotMatch(app.innerHTML,/undefined/);
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      assert.ok(app.innerHTML.includes(p.success));
      assert.doesNotMatch(app.innerHTML,/undefined/);
      app.click();
    }
    assert.doesNotMatch(grammarNotes(done),/undefined/);
    assert.deepEqual([loadProgress().xp,loadProgress().yen],[100,170]);
  }
});

test('Все главы · кнопки звука без привязки к персонажу и одна кассета на задание',async()=>{
  const {clips}=await import('../src/voice-index.js');
  const app=screen();
  for(const [n,c] of chapters.entries()){
    const progress=storage(previewProgress(n));
    if(c.quest==='may')progress.may={seed:1,first:{}};
    if(c.quest==='exam')progress.exam={seed:1,picks:[]};
    for(const [i,p] of c.pages.entries()){
      assert.ok(!Object.hasOwn(p,'speaker'),p.title);
      progress[c.key]=i;
      const close=chapter(app,progress,()=>{},()=>{});
      const html=app.innerHTML;
      assert.doesNotMatch(html,/Слушать Кото|Кото читает вслух|Читает Кото|Повторить с Кото|Реплика ·|▶ Кото ·|Послушать Мио/);
      for(const [,text] of html.matchAll(/data-listen="([^"]+)"/g)){
        assert.ok(clips[text],c.title+' · '+p.title+' · '+text);
      }
      if(p.hear || p.recording || p.listening || p.beat || p.parts){
        assert.equal((html.match(/data-listen="/g)||[]).length,1,p.title);
        assert.equal((html.match(/class="bus-tape"/g)||[]).length,1,p.title);
        assert.match(html,/Аудирование/);
        assert.match(html,/Показать (чтение|текст)/);
        assert.doesNotMatch(html,/<details[^>]* open/);
        if(p.recording && c.quest!=='bus'){
          app.click('pick',(p.correct+1)%(p.match||p.answers).length);
          assert.doesNotMatch(app.innerHTML,/bus-ticket/);
        }
      }
      if(p.kana || p.word)assert.match(html,/study-play/);
      close();
    }
  }
});

test('Контрольные · чтение открывается после ответа, аудирование доступно сразу',()=>{
  for(const n of [5,16]){
    const c=chapters[n],app=screen();
    const progress=storage(previewProgress(n));
    progress.exam={seed:1,picks:[]};
    progress.may={seed:1,first:{}};
    for(const [i,p] of c.pages.entries()){
      if(!p.answers)continue;
      progress[c.key]=i;
      const close=chapter(app,progress,()=>{},()=>{});
      if(p.hear)assert.match(app.innerHTML,/may-hear/);
      else assert.doesNotMatch(app.innerHTML,/data-listen=/);
      app.click('pick',p.correct);
      assert.equal((app.innerHTML.match(/class="bus-tape"/g)||[]).length,1,p.title);
      assert.ok(app.innerHTML.includes('data-listen="'+(p.hear||p.prompt)+'"'),p.title);
      close();
    }
  }
});

test('23–25 декабря · 18 заданий без новых карточек, оба ответа Юи и итог с подсказками',async()=>{
  const {winterTasks,winterId,christmasMemory}=await import('../src/christmas.js');
  const {stage}=await import('../src/actors.js');
  const {grammarNotes}=await import('../src/grammar.js');
  const {pages}=chapters[33];
  assert.deepEqual([...new Set(pages.map(p=>p.day))],[266,267,268]);
  assert.deepEqual(pages.map(p=>p.time),pages.map(p=>p.time).sort());
  assert.ok(pages.every(p=>!p.kana && !p.word));
  assert.equal(new Set(winterTasks.map(winterId)).size,18);
  assert.deepEqual(['Чтение','Смысл слов','Фразы','На слух'].map(g=>winterTasks.filter(p=>p.group===g).length),[8,5,3,2]);
  assert.match(stage(pages.find(p=>p.scene==='bridge')),/data-season-look="winter" data-street="true"/);
  for(const help of [false,true]){
    const old=previewProgress(33);
    delete old.christmasPage;
    delete old.winterFirst;
    delete old.winterGraded;
    const player=storage(old),app=screen();
    assert.equal(player.christmasPage,0);
    let done=false;
    chapter(app,player,()=>{done=true;},()=>{});
    for(const [i,p] of pages.entries()){
      assert.equal(player.christmasPage,i);
      assert.equal(storyDay(player),p.day);
      if(p.rule){
        if(help)app.click('build','hint');
        for(const word of p.answersInOrder[0].split(' '))app.click('tile',word);
        app.click('build','check');
      }
      if(p.answers || p.match){
        if(help && p.recording)app.handle({target:{closest:query=>query==='.bus-play summary'}});
        else if(help)app.click('winter-help');
        app.click('pick',p.correct);
      }
      if(p.answers)assert.ok(app.innerHTML.includes('data-listen="'+p.reviewClip+'"'),p.title);
      if(p.title==='На шесть минут раньше')assert.match(app.innerHTML,help?/Обернись/:/читательскому билету/);
      if(p.group)assert.equal(loadProgress().winterFirst[winterId(p)],!help,p.title);
      if(p.choice)app.click('pick',Number(help));
      else app.click();
    }
    assert.ok(done);
    const saved=loadProgress();
    assert.equal(activeChapter(saved),34);
    assert.equal(storyDay(saved),276);
    assert.equal(saved.snowCasual,help);
    assert.equal(saved.winterGraded.length,13);
    const diary=christmasMemory(saved);
    assert.match(diary,help?/0 из 8/:/8 из 8/);
    assert.match(diary,help?/うん、いいよ。/:/もちろん！/);
    assert.doesNotMatch(grammarNotes(saved),/undefined/);
    review(app,saved)('christmas');
    assert.match(app.innerHTML,/Карточка 1 из 13/);
    chapter(app,saved,()=>{},()=>{},false,'christmas');
    for(const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      app.click();
    }
    assert.deepEqual(loadProgress().winterFirst,saved.winterFirst);
    assert.equal(loadProgress().xp,player.xp);
  }
});

test('Открытка Юи · японский звук всех ответов и сохранение места в главе 34',async()=>{
  const {clips}=await import('../src/voice-index.js');
  const {winterArt,christmasMemory}=await import('../src/christmas.js');
  const {pages}=chapters[33];
  assert.equal(pages.length,45);
  for(const p of pages.filter(p=>p.answers)){
    assert.ok(clips[p.reviewClip],p.title);
    if(p.card.startsWith('w:'))assert.equal(p.reviewClip,p.card.slice(2));
  }
  const old=previewProgress(33,23);
  old.winterFirst={'w:あした':false,'k:ね':true};
  old.winterGraded=['w:あした','k:ね'];
  const saved=storage(old),app=screen();
  chapter(app,saved,()=>{},()=>{});
  assert.equal(saved.christmasPage,23);
  assert.match(app.innerHTML,/Третье окошко/);
  assert.match(app.innerHTML,/открыто 2 из 5/);
  app.click('pick',2);
  assert.match(app.innerHTML,/открыто 3 из 5/);
  assert.deepEqual(loadProgress().winterFirst,{...old.winterFirst,'w:いっしょに':true});
  assert.match(winterArt(pages[37]),/Яблочный пирог Аи/);
  assert.match(christmasMemory(saved),/ごじにはしにいきます。/);
});

test('2 января · обе версии подарка, две азбуки, сохранение, награда и повторение',async()=>{
  const {vowels,newYearMemory}=await import('../src/newYear.js');
  const {clips}=await import('../src/voice-index.js');
  const {grammarNotes}=await import('../src/grammar.js');
  const {pages}=chapters[34];
  assert.equal(pages.filter(p=>p.kana).map(p=>p.kana).join(''),'アイウエオ');
  assert.equal(pages.filter(p=>p.word).length,5);
  assert.deepEqual(pages.map(p=>p.time),pages.map(p=>p.time).sort());
  assert.equal(new Date(Date.UTC(2025,3,pages[0].day+1)).toISOString().slice(0,10),'2026-01-02');
  for(const [k,h] of vowels){
    assert.equal(clips[k],clips[h]);
    const q=pages.find(p=>p.card==='k:'+k);
    assert.equal(q.answers[q.correct],h);
  }
  for(const pocket of [false,true]){
    const old=previewProgress(34);
    delete old.newYearPage;
    old.memory['k:あ']={hard:false,level:3,due:12345};
    const player=storage(old),app=screen();
    assert.equal(activeChapter(player),34);
    let finish=0;
    chapter(app,player,()=>finish++,()=>{});
    for(const [i,p] of pages.entries()){
      assert.equal(player.newYearPage,i);
      assert.equal(storyDay(player),276);
      if(p.answers || p.match)app.click('pick',p.correct);
      if(p.rule){
        for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
        app.click('build','check');
      }
      if(p.variant)assert.ok(app.innerHTML.includes(pocket?p.other:p.text));
      if(p.choice)app.click('pick',Number(pocket));
      else app.click();
    }
    const saved=loadProgress();
    assert.equal(finish,1);
    assert.equal(saved.pocketPig,pocket);
    assert.ok(saved.quests.includes('shrine'));
    assert.equal(activeChapter(saved),-1);
    assert.equal(saved.xp,100);
    assert.equal(saved.yen,170);
    assert.deepEqual(saved.memory['k:あ'],old.memory['k:あ']);
    for(const [k] of vowels)assert.ok(saved.memory['k:'+k]);
    assert.match(newYearMemory(saved),pocket?/кармане/:/ладони/);
    assert.doesNotMatch(grammarNotes(saved),/undefined/);
    const practice=review(app,saved);
    assert.match(app.innerHTML,/Катакана · 5/);
    practice('katakana');
    assert.match(app.innerHTML,/Карточка 1 из 5/);
    assert.match(app.innerHTML,/>[アイウエオ]<\/strong>/);
    practice('newYear');
    assert.match(app.innerHTML,/Карточка 1 из 5/);
    chapter(app,saved,()=>{},()=>{},false,'newYear');
    for(const p of pages.filter(p=>p.rule)){
      for(const token of p.answersInOrder[0].split(' '))app.click('tile',token);
      app.click('build','check');
      app.click();
    }
    assert.equal(loadProgress().xp,100);
  }
});

test('Сезонные виды зависят от даты сцены, весенние воспоминания сохраняются',async()=>{
  const {backdropFor}=await import('../src/seasons.js');
  const {stage}=await import('../src/actors.js');
  const {existsSync}=await import('node:fs');
  for(const day of [1,32,87,156,199,253,268,276]){
    for(const name of ['school','town','tram','lab','park','grocery','library','bridge','yui','gym','covered','radio']){
      const file=backdropFor(name,day);
      assert.ok(existsSync(new URL('../assets/'+file+'.webp',import.meta.url)),file);
    }
  }
  assert.deepEqual([1,76,199,276].map(d=>backdropFor('town',d)),['town','town-summer','town-autumn','town-winter']);
  assert.match(stage(chapters[33].pages.find(p=>p.scene==='bridge')),/bridge-winter.webp/);
  assert.match(stage(chapters[9].pages.find(p=>p.scene==='bridge')),/bridge.webp/);
  assert.match(stage(chapters[34].pages[0]),/room-winter.webp/);
  assert.match(stage(chapters[34].pages.find(p=>p.scene==='kitchen')),/kitchen-morning.webp/);
  assert.match(stage(chapters[34].pages.find(p=>p.scene==='stalls')),/data-season-look="winter" data-street="true"/);
});
