import { sceneFrame } from './art.js';
import { backdropFor } from './seasons.js';
import { items } from './data.js';

export const levelOf = xp => 1 + Math.floor(xp / 100);
const memories = [
  [5,'walk','Коробка № 7','home','Я почти забыла, что положила в последнюю коробку. На дне оказалась записка моим почерком. «Открой, когда найдёшь подругу». Внутри — две одинаковые заколки. Завтра отдам одну Юи.'],
  [10,'atlas','Коллекция Юи','library','У Юи между страницами лежали фантики. «Этот — с первой прогулки. Этот — когда мы заблудились». Я спросила, зачем хранить столько обёрток. Юи понюхала одну и улыбнулась. «А ты помнишь, чем пах тот день?» Персиком. Я сразу вспомнила.'],
  [15,'bridgeTrip','Портрет на обороте','bridge','Мио долго рисовала мост. Когда она ушла за ластиком, ветер перевернул лист. С обратной стороны была я. «Почему у меня закрыты глаза?» — «Ты каждый раз так делаешь, когда с моря дует». Я попробовала поймать ветер. Она права.'],
  [20,'photo','На один кадр позже','tram','Рэн дал мне фотоаппарат и попросил снять трамвай. Я замешкалась. Когда щёлкнул затвор, в кадре остались только рельсы и смеющийся Хару. «Я всё испортила!» Рэн посмотрел на снимок. «Трамвай вернётся через семь минут. А вот так Хару уже не засмеётся».'],
  [23,'book','Шестой луч','library','У окна мы считали лучи на звезде Рэна. «Пять — это мы. А шестой?» Хару приложил карандаш к обложке. Продолжение луча вело прямо к пустой строке для читателя. Мы решили оставить всё как есть.'],
];
const candy = [0,'walk','Лимон пополам','park','В пакете осталась одна лимонная конфета. Юи разломила её на две части и самую большую отдала мне. Я уже хотела поблагодарить её, но тут свело скулы. «Ну как? — расхохоталась Юи. — Теперь понимаешь, почему я выбрала маленькую?»'];
export function album(p) {
  const unlocked = memories.filter(([level,quest])=>levelOf(p.xp)>=level && p.quests.includes(quest));
  const next = memories[unlocked.length];
  if (p.owned.includes('candy')) unlocked.push(candy);
  return `<section class="panel padded keepsakes"><div class="eyebrow">Уровень ${levelOf(p.xp)} · ${p.xp} XP</div>
    <h2>Воспоминания Кото</h2>
    ${p.displayed.includes('stamps') ? '<div class="stamps" aria-label="Марки с морскими пейзажами"><i></i><i></i><i></i></div>' : ''}
    ${unlocked.map(([level,,title,art,text])=>`<details><summary>${title} · ${level?'Ур. '+level:'Подарок Юи'}</summary><img src="./assets/${art}.webp" alt=""><p>${text}</p></details>`).join('')}
    <small>${next ? 'Следующая запись · '+(levelOf(p.xp)<next[0]?'уровень '+next[0]+' · ещё '+((next[0]-1)*100-p.xp)+' XP':'продолжай сюжет') : 'Все записи за апрель открыты'}</small></section>`;
}
const star = 'M0 -5H2V-2H5V0H3V2H4V5H2V4H-2V5H-4V2H-3V0H-5V-2H-2V-5Z';
export function decor(p,atLamp=false) {
  const sealed = atLamp || (p.quests?.includes('tanabata') && !p.quests.includes('binding'));
  const has = key=>p.displayed.includes(key);
  if (!sealed && !p.displayed.some(id=>['lights','stars','cat','print'].includes(id))) return '';
  return `<svg class="decor" viewBox="0 0 400 267" aria-hidden="true" shape-rendering="crispEdges">
    ${sealed ? `<g transform="translate(245 130) scale(1.7)" fill="#ffb5d3" stroke="#812956"><title>Бумажная звезда Аи</title><path d="${star}"/><path d="M-4 -1L3 2L0 -4" fill="#ffe790" stroke-width=".6"/></g>` : ''}
    ${has('stars') ? [[41,15],[54,25],[72,12],[82,31],[99,18],[62,38]].map(([x,y])=>`<path transform="translate(${x} ${y})" fill="#ffffa6" stroke="#ad704b" d="${star}"/>`).join('') : ''}
    ${has('lights') ? `<path d="M167 19Q215 53 260 19Q307 53 353 19" fill="none" stroke="#512e50" stroke-width="2"/>${Array.from({length:12},(_,i)=>{
      const t=(i%6+.5)/6;
      return `<g transform="translate(${Math.round(167+93*(i+.5)/6)} ${Math.round(24+68*t*(1-t))})"><circle r="9" fill="#ffda67" opacity=".38"/><rect x="-3" y="-4" width="6" height="8" fill="${i%2?'#ffbf7e':'#ffef64'}"/><rect x="-2" y="-2" width="4" height="5" fill="#fffddd"/></g>`;
    }).join('')}` : ''}
    ${has('cat') ? '<g transform="translate(49 214)"><path fill="#fff1d2" stroke="#562646" stroke-width="2" d="M0 0V-10H3V-17H1V-27L7-23H13L19-27V-14H17V-10H20V0Z"/><path stroke="#562646" stroke-width="2" d="M5-17h3m4 0h3m-6 3h2"/><path stroke="#cc3645" stroke-width="3" d="M3-10h14"/><circle cx="10" cy="-7" r="3" fill="#ffbf3f"/></g>' : ''}
    ${has('print') ? '<g transform="translate(3 63) rotate(-5)"><rect width="44" height="32" fill="#ffefdb" stroke="#692f4b"/><image href="./assets/tram.webp" x="2" y="2" width="40" height="25"/>'+['#31305a','#b86839','#271f39','#9e483d','#16122d'].map((c,i)=>`<circle cx="${7+i*7.5}" cy="${16+i%2*3}" r="4" fill="${c}"/><rect x="${4+i*7.5}" y="${20+i%2*3}" width="6" height="5" fill="${c}"/>`).join('')+'<rect x="17" y="-2" width="10" height="5" fill="#f1c48b"/></g>' : ''}
  </svg>`;
}
export const roomView = (p,day=1) => `<div class="scene interior bedroom ${backdropFor('room',day)}" role="img" aria-label="Комната Кото">${backdropFor('room',day)==='room' ? sceneFrame(0,'xMidYMid',decor(p)) : decor(p)}</div>`;
export function room(p,day) {
  return `<main class="content-shell gift-shop"><div class="section-heading"><h1>Комната Кото</h1>
    <details><summary>Как получать XP и йены</summary>
    <p>За главу получаешь 100 XP и ¥50, за первый пройденный урок каждого ряда — 50 XP и ¥30. Каждые 100 XP дают уровень. Воспоминания открываются по мере знакомства с друзьями. Покупка оплачивается один раз. Украшения можно убрать и вернуть бесплатно. Воспоминания хранятся в дневнике.</p></details></div>
    <div class="location-grid"><div class="room-view">${roomView(p,day)}${album(p)}</div>
    <section class="panel padded goods" aria-label="Подарки и уют"><h2>Подарки и уют</h2><div class="item-list">${items.map(item=>{
      const owned=p.owned.includes(item.id), visible=p.displayed.includes(item.id);
      const locked=item.quest&&!p.quests.includes(item.quest);
      const gifted=owned&&item.id==='candy';
      return `<article class="item"><div><b>${item.name}</b><small id="note-${item.id}">${locked?'После главы '+item.chapter:item.note}</small></div>
        <button class="secondary" data-item="${item.id}" aria-describedby="note-${item.id}" ${locked||gifted||(!owned&&p.yen<item.price)?'disabled':''}>${locked?'Глава '+item.chapter:gifted?'Подарено':owned?(visible?'Убрать':'Вернуть'):'Купить · ¥'+item.price}</button></article>`;
    }).join('')}</div></section></div></main>`;
}
