import { basicKana as alphabet } from './data.js';

// Keep the order of the source lists stable across saves.
export const mayTitle = 'Мама идёт первой';
const series = [16,15,15];
export const mayDrills = [
  ['mayTopic','Строка для связи','На внутренней стороне обложки — «Я Кото». Восстанови полную фразу с «я».','わたし は こと です','После わたし поставь частицу темы は. Дальше имя и です.','Мама проводит пальцем по имени. «Точно наша книга».','Я Кото'],
  ['mayQuestion','Вопрос на полях','Мама читает вопрос из анкеты. «Тебе нравятся книги?» Собери его в вежливой форме.','ほん が すき です か','Отметь книги частицей が. После すきです нужна вопросительная частица か.','«はい、すきです。 Особенно если мне разрешают писать на полях».','Тебе нравятся книги?'],
  ['mayFlowers','Мамин ответ','Рядом с закладкой мама хочет написать «Я люблю цветы». Начни с «я».','わたし は はな が すき です','Сначала わたしは, затем はな и が. В конце поставь すきです.','Два は рядом. Мама произнесла их по-разному — «ва» и «ха».','Я люблю цветы'],
  ['mayBird','Первая подпись','Мама нашла первый ориентир на вывеске. Подпиши «рисунок птицы».','とり の え','Начни с птицы とり. Перед え поставь の.','Птица нарисована на стене, которую из трамвая совсем не видно.','Рисунок птицы'],
  ['mayPair','За поворотом','Вторая подпись — «мост и море». Перечисли их в этом порядке.','はし と うみ','Между мостом はし и морем うみ поставь と.','Сначала переходим мост. Только с другого берега видно море.','Мост и море'],
  ['mayPond','Последняя стрелка','Мама ведёт пальцем по карте. Куда теперь? Собери «Пойду к пруду».','いけ に いく','После пруда いけ поставь に. Закончи действием いく.','«Правильно, к пруду!» Мама первой замечает знакомую скамейку.','Пойду к пруду'],
].map(([rule,title,text,phrase,hint,success,translation],i)=>({
  rule,title,text,hint,success,translation,label:i===3||i===4,pair:i===4,particleChoice:i===3,
  tokens:[...phrase.split(' ').reverse(),...(i===3?['と']:i===4?['の']:[])],
  answersInOrder:[phrase],hideGloss:true,
}));

export function mayPages(source, { seed, star, bun }) {
  function shuffle(list) {
    const copy = [...list];
    for (let i=copy.length-1;i>0;i--) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const j=Math.floor(seed/4294967296*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  const byKana = new Map(source.filter(p=>p.kana).map(p=>[p.kana,p]));
  const signs = shuffle(alphabet.map(k=>byKana.get(k)));
  const words = source.filter(p=>p.word);
  const review = shuffle(words).slice(0,9);
  const pages = [];
  let scene='morning', time='08:15 · Дома', leg=0;
  const page=(title,text,extra={})=>pages.push({
    day:32,time:'3 мая · '+time,scene,solo:true,leg,title,text,next:'Дальше',...extra,
  });
  const talk=(title,text,extra)=>page(title,text,{guests:[7],...extra});
  function drill(i) {
    const d=mayDrills[i];
    page(d.title,d.text,{...d,tokens:shuffle(d.tokens)});
  }
  const notes=[
    'Мама выбрала дорожку вдоль ограды. Что написано на карточке?',
    '«Не подглядывай в карту!» Кото заглянула в конверт. Как перевести слово?',
    'Что значит слово на обороте? Мама вдруг замедлила шаг.',
    'Второй конверт зацепился за угол карты. Прочитай выпавшую карточку.',
    'Кото спрятала улыбку. Мама снова повернула карту. Что значит слово?',
    '«Ещё одно, пока я ищу мост». Как переводится эта подпись?',
    'От ветра загнулся уголок карточки. Что здесь написано?',
    'Мама считает ступеньки вслух. Кото читает про себя. Что значит слово?',
    'Вот и последняя подпись. Как её перевести?',
  ];
  function card(target,pool,reverse,number) {
    const sign=target.kana || target.word;
    const meaning=q=>q.kana ? q.sound.split(' · ')[0] : q.meaning || q.title;
    const value=q=>reverse ? q.kana : meaning(q);
    // お and を are homophones. Never ask a listener to distinguish them by ear.
    const options=shuffle(pool).filter(q=>meaning(q)!==meaning(target));
    const unique=new Map(options.map(q=>[meaning(q),value(q)]));
    const correct=value(target);
    const others=[...unique.values()].slice(0,3);
    const answers=shuffle([correct,...others]);
    const title=target.kana ? 'Знак '+number+' из '+series[leg-1] : 'Слово '+number+' из 3';
    page(title,reverse?'Послушай и выбери знак.':target.kana?'Как читается этот знак отдельно?':notes[(leg-1)*3+number-1],{
      card:(target.kana?'k:':'w:')+sign,answers,correct:answers.indexOf(correct),
      prompt:reverse?null:sign,hear:reverse?sign:null,reading:meaning(target),
      hint:'Правильный ответ — '+correct, kind:target.kana?'Знаки':'Слова',
    });
  }
  function round(start) {
    for(let i=0;i<series[leg-1];i++) {
      card(signs[start+i], signs, (start+i)%2===1, i+1);
      if ([4,9,14].includes(i)) {
        const n=(i+1)/5;
        card(review[(leg-1)*3+n-1],words,false,n);
      }
    }
  }
  talk('Ещё пять минут','Кото со следом подушки на щеке выглянула в прихожую. Мама уже стояла в кроссовках. «Мам, ещё пять минут…» — «Ты уже два раза просила. Я пока научилась завязывать шнурки одной рукой». На обоих кроссовках красовались двойные узлы.');
  scene='library'; time='09:05 · Библиотека';
  page('Первая читательница','Эми достала папку с пятью звёздами. Мама расписалась в пустой строке и спрятала карандаш за ухо. «Сегодня я веду. Только не подсказывай, ладно?» — «うん！» Кото кивнула.',{guests:[8],signed:true,sample:'うん',translationNote:'Ага!'});
  talk('Три конверта','«А ты пока проверь себя». В маминых конвертах все 46 основных знаков и девять знакомых слов. По дороге соберём шесть фраз. Учитывается первая попытка. Можно прерваться в любой момент.',{route:1,next:'Открыть первый конверт'});
  leg=1; scene='town'; time='09:15 · Улица у дома';
  round(0);
  drill(0);
  talk('Мы уже здесь были','«Мам, красивые у нас занавески?» — «Очень. А откуда ты… Ой». Через пять минут они снова стояли у своего подъезда. «Теперь можно подсказывать». На карте Юи остановка выглядела совсем иначе.');
  scene=star===1?'lab':'tram'; time=star===1?'09:30 · Фотолаборатория':'09:30 · Старая остановка';
  talk('Пятая звезда',star===1?'«Звезда Рэна у Тиё!» В витрине лаборатории мама нашла старый снимок улицы. «Смотри, Юи рисовала из окна трамвая. Отсюда у остановки совсем другая спина».':'Мама приложила карту к стеклу остановки. «Вот звезда Рэна. А если перевернуть…» Сквозь лист просвечивали рельсы. Юи нарисовала остановку из окна трамвая!',{stars:true});
  talk('Крошечный вопрос','Мама поставила на полях вопросительный знак. «Уберём его, когда пройдём отсюда без подсказки». Кото уже открыла рот. «Я помню, молчу!»',{route:2,next:'Второй конверт'});
  leg=2;
  round(16);
  drill(1);
  drill(2);
  scene='bridge';time='09:50 · Красный мост';
  talk('Шаг в сторону','Вместо того чтобы идти за Кото, мама остановилась и повернула карту. За перилами блеснуло море. «Вот тебе последний конверт. Пока ты читаешь, я поищу, где тут поворот».',{route:3,next:'Третий конверт'});
  leg=3;
  round(31);
  page('Три подписи','На сгибах карты почти стёрлись три подписи. «Давай восстановим дорогу от остановки до скамейки?» Мама протянула карандаш.',{route:4,next:'Взять карандаш'});
  drill(3);drill(4);drill(5);
  scene='park';time='10:10 · У пруда';
  talk('Та самая скамейка','«А тут вы рисовали красный зонт». Мама узнала место с открытки. «Как ты догадалась?» — «По утке. У неё и на бумаге одна лапа короче». Кото наконец рассмеялась.');
  time='10:25 · У булочной возле парка';
  talk('Одна на двоих','У окошка булочной мама купила горячую булочку. От бумажного пакета пахло маслом. Кото разломила её. Одна половина побольше, у другой весь хрустящий край.',{pastry:true,choice:['Отдать маме большую половину','Оставить себе хрустящий край'],bunChoice:true});
  talk('Пока тёплая',bun===1?'Кото разделила булочку и забрала хрустящий край. «А я думала, ты уже взрослая!» Мама тоже потянулась за корочкой.':'«А я думала, ты уже взрослая!» Мама потянулась за хрустящим краем. Кото успела откусить ровно половину. Вторую оставила маме.',{pastry:true,next:'Посмотреть результаты'});
  page('Мама идёт первой','Вопросительный знак остался на карте. Рядом мама нарисовала булочку. «Этот поворот я теперь точно не забуду».',{result:true,next:'Открыть карту'});
  return pages;
}

export function routeMap(star,step) {
  const places=['Дом',star===1?'У Тиё':'Остановка','Мост','Парк'];
  return '<ol class="may-route" aria-label="Маршрут мамы">'+places.map((place,i)=>
    `<li ${step===i+1?'aria-current="step"':''}><img src="./assets/${['home',star===1?'lab':'tram','bridge','park'][i]}.webp" alt="">${place}</li>`).join('')+'</ol>';
}
export function mayReport(pages,run) {
  const groups=['Знаки','Слова','Фразы'];
  const summary=groups.map(name=>{
    const tasks=pages.filter(p=>p.kind===name || (name==='Фразы' && p.rule));
    const right=tasks.filter(p=>p.rule?run.first[p.rule]===true:run.first[p.card]===p.correct);
    return '<div>'+name+' <b>'+right.length+' из '+tasks.length+'</b></div>';
  });
  const missed=pages.filter(p=>p.rule?run.first[p.rule]===false:p.card && Number.isInteger(run.first[p.card]) && run.first[p.card]!==p.correct);
  const heard=pages.filter(p=>p.hear && run.listening?.[p.card]==='heard' && Number.isInteger(run.first[p.card]));
  const audio=heard.length ? 'На слух без подсказки · '+heard.filter(p=>p.correct===run.first[p.card]).length+' из '+heard.length : 'На слух без подсказки · нет данных';
  return '<div class="exam-result"><b>С первой попытки</b><div class="may-score">'+summary.join('')+'</div>'+
    '<p>'+audio+'</p><small>Для фраз засчитаны только ответы без подсказки. В знаках объединены чтение и выбор по звуку или его записи.</small>'+
    (missed.length?'<details><summary>Повторить · '+missed.length+'</summary>'+missed.map(p=>p.rule?
      '<p>'+p.translation+' — '+p.answersInOrder[0].replaceAll(' ','')+'</p>':
      '<p>'+p.card.slice(2)+' — '+p.reading+'</p>').join('')+'</details>':'')+'</div>';
}
