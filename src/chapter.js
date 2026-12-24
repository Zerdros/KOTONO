import { finishQuest, finishLesson, saveProgress } from './state.js';

const scenes = {
  home: ['home', '08:10 · Комната Кото'],
  desk: ['home', '10:20 · У письменного стола'],
  evening: ['home', '17:40 · Комната Кото'],
};
const pages = [];
let scene = 'home';
function page(title, text, next, extra = {}) {
  pages.push({ scene, title, text, next, ...extra });
}
function ask(title, text, answers, correct, hint) {
  page(title, text, 'Дальше', { answers, correct, hint });
}
function sign(kana, sound, explanation) {
  page('Знак ' + kana, explanation, 'Запомнила', { kana, sound });
}
function word(kana, reading, meaning, text) {
  page(meaning, text, 'Дальше', { word: kana, reading });
}

page('Чужой потолок', 'Кото открыла глаза. Где светящиеся звёздочки над кроватью? Она уже потянулась за выключателем слева и нащупала холодную стену. Ах да. Они же вчера переехали.', 'Раздвинуть шторы');
page('За неделю до школы', '«Я Кото. Вчера мы с мамой приехали в этот городок у моря. Ровно через неделю я иду в старшую школу. Надо бы узнать, где она… Но сначала — где мои тапочки?»', 'Заглянуть под кровать');
page('Мама', '«Один тапочек у меня на кухне! Кото, поможешь разобрать коробки в своей комнате? Найди, пожалуйста, синий альбом с рисунками. Я хочу кое-что повесить над твоим столом».', 'Открыть первую коробку');
page('Маленькая Кото', 'Вместо альбома внутри плюшевый заяц и стопка карточек. «Мам, это я нарисовала?» — «Да! Я подписывала картинки, а ты читала. Попробуешь ещё раз?»', 'Перевернуть карточку');
page('Как читать карточки', 'Вместе с Кото начнём с хираганы. Это одна из японских азбук. На первых карточках каждому знаку соответствует один гласный звук. Будем читать слева направо.', 'Рассмотреть первый знак');
sign('い', 'и · i', 'Две отдельные черты. Произнеси короткое «и». Латинская i под знаком тоже обозначает этот звук.');
ask('Две черты', 'Как звучит い?', ['а', 'и', 'о'], 1, 'Посмотри на две черты. Это «и».');
sign('え', 'э · e', 'Короткий штрих сверху и длинная линия с изгибом внизу. Звук близок к русскому «э».');
ask('Найди «э»', 'Какой знак нарисован с коротким штрихом наверху?', ['え', 'い'], 0, 'У い две черты стоят рядом. Выбери другой знак.');
word('いえ', 'и-э · ie', 'Дом', 'На карточке дом с круглым окошком. Под ним い — «и» и え — «э». Произнеси оба звука подряд, не сливая их в один.');
ask('Дом с круглым окном', 'Какую подпись положить к картинке дома?', ['え', 'いえ', 'い'], 1, 'Начни с «и» и добавь «э».');
word('え', 'э · e', 'Рисунок', '«А вот и подсказка!» На одной из коробок всего один знак. Сам по себе え может означать «рисунок».');
ask('Коробка с рисунками', 'Какую коробку открыть, чтобы найти альбом?', ['いえ', 'え'], 1, 'Нужен один знак. Два знака いえ означают «дом».');
scene = 'desk';
page('Три альбома', 'В коробке три одинаковых свёртка из старых газет. На каждом бумажная полоска. «Мам, а какой из них синий?» — «Я подписала цвет. Поищи карточку с морем!»', 'Достать карточку с морем');
sign('あ', 'а · a', 'Произнеси «а». Заметь, как длинная черта проходит через петлю внизу.');
ask('Первый звук', 'Как читается あ?', ['и', 'э', 'а'], 2, 'Вспомни первый звук слова «альбом».');
sign('お', 'о · o', 'Это «о». Сравни с あ. У お справа вверху есть отдельная маленькая черта.');
ask('Найди «о»', 'У какого знака отдельная черта справа вверху?', ['あ', 'お', 'え'], 1, 'У お маленькая черта справа, у え — над знаком.');
word('あお', 'а-о · ao', 'Синий цвет', 'Кото проводит пальцем по подписи под морем. Сначала あ — «а», потом お — «о». Вместе получается название синего цвета.');
ask('Синий альбом', 'Какой свёрток развернуть?', ['いえ', 'え', 'あお'], 2, 'На нужной полоске написано «а-о».');
page('Знакомые звёздочки', 'Из синего альбома на колени Кото посыпались звёздочки с потолка старой комнаты. «Ты их сохранила!» Мама улыбнулась. «И рамку тоже. Посмотри, я положила записку в альбом».', 'Прочитать записку');
sign('う', 'у · u', 'Последний новый знак сегодня. Звук близок к «у». Произнеси его, почти не округляя губы.');
ask('На записке', 'Как читается う?', ['у', 'о', 'э'], 0, 'Вспомни «у» без сильного округления губ.');
word('うえ', 'у-э · ue', 'Верх, наверху', 'Рядом с рисунком шкафа мама написала うえ. Ты уже знаешь второй знак по слову «дом». Прочитай оба звука подряд.');
ask('Найди рамку', 'Где искать рамку, если рядом со шкафом написано うえ?', ['В нижнем ящике', 'На верхней полке', 'Под шкафом'], 1, 'У-э означает «верх». Посмотри повыше.');
scene = 'evening';
page('Место над столом', 'Мама помогла достать рамку. В альбоме нашлись два рисунка — старый дом с круглым окном и море, которое Кото когда-то видела во сне. «Выбирай, какой повесим».', 'Выбрать рисунок', { choice: ['Дом с круглым окном', 'Синее море'] });
page('Последняя коробка', '«Давай сложим карточки в конверт, — предложила мама. — Я буду называть слова, а ты найди подписи». Если захочешь освежить память, открой тетрадь.', 'Разложить карточки');
ask('Мама', '«Где у нас дом?»', ['あお', 'うえ', 'いえ'], 2, 'И-э. Две черты, затем знак с изгибом.');
ask('Мама', '«А какой цвет у альбома?»', ['あお', 'うえ', 'いえ'], 0, 'Синий цвет читается «а-о».');
ask('Кото', '«А теперь я сама прочту うえ!»', ['и-э', 'у-э', 'а-о'], 1, 'Первый знак う читается «у».');
ask('Последняя карточка', 'Как подписать рисунок в рамке?', ['いえ', 'え', 'あお'], 1, 'Для «рисунка» нужен один знак — «э».');
page('Снова дома', 'Вечером Кото выключила свет. Над кроватью одна за другой проступили зелёные звёздочки. Мама заглянула в комнату. «Ну как?» — «Теперь я точно знаю, где проснусь завтра».', 'Закончить день');
page('Первый день дома', 'Коробки разобраны, рисунок висит над столом. Ты выучила пять знаков и прочитала четыре слова. Они останутся в дневнике.', 'Открыть город');
export const chapterLength = pages.length;

export function notebook(index) {
  return pages.slice(0, index + 1).map(p => {
    if (p.kana) return p.kana + ' — ' + p.sound;
    if (p.word) return p.word + ' · ' + p.reading + ' — ' + p.title.toLowerCase();
    return '';
  }).filter(Boolean).join('<br>');
}

export function chapter(app, progress, onFinish, onMenu) {
  let index = Math.min(progress.page, pages.length - 1);
  let feedback = '';
  let solved = false;
  function show() {
    const p = pages[index];
    const [image, time] = scenes[p.scene];
    const notes = notebook(index);
    const choices = p.answers || p.choice;
    const buttons = choices && !solved
      ? choices.map((answer, i) => `<button class="answer" data-pick="${i}">${answer}</button>`).join('')
      : `<button class="primary" data-forward>${p.next} →</button>`;
    app.innerHTML = `<main class="story content-shell">
      <div class="location-heading"><button class="back" data-pause>← Меню</button><span>Глава 1 · Первое утро дома</span></div>
      <progress value="${index + 1}" max="${pages.length}" aria-label="Прогресс главы"></progress>
      <div class="location-grid">
        <div class="scene interior ${p.scene}"><img src="./assets/${image}.webp" alt="${time}"></div>
        <section class="panel location-panel">
          <div class="eyebrow">${time}</div><h2>${p.title}</h2>
          ${p.kana || p.word ? `<div class="flash"><strong lang="ja">${p.kana || p.word}</strong>${p.sound || p.reading}</div>` : ''}
          <p>${p.text}</p>
          <div role="status">${feedback}</div>${buttons}
          ${notes ? `<details><summary>Моя тетрадь</summary><p>${notes}</p></details>` : ''}
        </section>
      </div></main>`;
  }
  function handle(event) {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-pause')) {
      app.removeEventListener('click', handle);
      onMenu();
      return;
    }
    const p = pages[index];
    if (p.answers && !solved) {
      solved = Number(button.dataset.pick) === p.correct;
      feedback = solved ? 'Верно! ' + p.answers[p.correct] : p.hint;
      show();
      return;
    }
    if (index === pages.length - 1) {
      app.removeEventListener('click', handle);
      progress.storyDone = true;
      saveProgress(progress);
      onFinish();
      return;
    }
    if (p.choice) progress.picture = Number(button.dataset.pick);
    const reply = progress.picture === 0
      ? 'В рамке теперь старый дом. «Из этого окна я махала тебе по утрам!»'
      : 'В рамке теперь синее море. «Прямо как вид из нашего нового окна!»';
    index++;
    progress.page = index;
    feedback = p.choice ? reply : '';
    solved = false;
    if (index === pages.length - 1) {
      const before = [progress.xp, progress.yen];
      finishQuest(progress, 'boxes');
      finishQuest(progress, 'picture', 30, 25);
      finishLesson(progress, 'a');
      finishQuest(progress, 'chapter', 100, 50);
      feedback = `+${progress.xp - before[0]} XP · +${progress.yen - before[1]} ¥`;
    }
    if (!saveProgress(progress)) feedback += ' Сохранение недоступно.';
    show();
    window.scrollTo(0, 0);
  }
  app.addEventListener('click', handle);
  show();
}
