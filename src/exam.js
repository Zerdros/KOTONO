export const count = 20;

// A saved seed keeps both the prompts and the answer positions stable on reload.
export function examPages(source, seed) {
  function shuffle(items) {
    const pool = [...items];
    for (let i = pool.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = Math.floor(seed / 4294967296 * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  }
  const signs = source.filter(p => p.kana);
  const words = source.filter(p => p.word);
  const mixed = shuffle([...shuffle(signs).slice(0,count/2), ...shuffle(words).slice(0,count/2)]);
  const questions = mixed.map((p,i) => {
    const value = q => q.kana ? q.sound.split(' · ')[0] : q.meaning || q.title;
    const pool = p.kana ? signs : words;
    const correct = value(p);
    const others = shuffle([...new Set(pool.map(value))].filter(v => v !== correct)).slice(0,3);
    const answers = shuffle([correct,...others]);
    return { scene: 'desk', title: 'Вопрос ' + (i+1) + ' из ' + count,
      text: p.kana ? 'Как звучит этот знак?' : 'Что означает это слово?',
      prompt: p.kana || p.word, card: p.kana ? 'k:'+p.kana : 'w:'+p.word,
      answers, correct: answers.indexOf(correct), next: i+1 === count ? 'К результатам' : 'Дальше' };
  });
  return [
    { scene:'desk', title:'Вперемешку', text:'После обеда Кото высыпала на стол карточки из пяти конвертов. «Посмотрим, что я помню без тетради!» Впереди 10 знаков хираганы и 10 слов. Засчитывается первый ответ. Ошибки вернутся в повторении.', next:'Перемешать карточки' },
    ...questions,
    { scene:'desk', title:'Итоги контрольной', text:'Телефон звякнул. Юи прислала адрес городской библиотеки. «Завтра покажу тебе одно место у окна!»', next:'Открыть карту' },
  ];
}

export function examResult(questions, picks) {
  const missed = questions.filter((p,i) => p.answers && picks[i-1] !== p.correct);
  return `<div class="exam-result"><b>С первой попытки · ${count-missed.length} из ${count}</b>
    ${missed.length ? '<h3>Стоит повторить</h3>' + missed.map(q =>
      `<div><strong lang="ja">${q.prompt}</strong> — ${q.answers[q.correct]}</div>`).join('') :
      '<p>Все карточки верны!</p>'}</div>`;
}
