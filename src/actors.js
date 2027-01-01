import { seasonFor, costume } from './seasons.js';
import { decor } from './room.js';
// The atlas contains four poses per actor. Coordinates below are local to a cell.
const book = 0, thinking = 1, happy = 2, surprised = 3;
const reactions = {
  'Первый пассажир': surprised,
  'Я же обещала': thinking,
  'Красная кнопка': surprised,
  'Сколько вам нужно места?': thinking,
  'От двери до двери': surprised,
  'Нашла!': happy,
  'После работы': happy,
  'Целая стена': surprised,
  'Прямо по центру': surprised,
  'Только для пятерых': thinking,
  'Можно сюда?': thinking,
  'Ещё минутку': happy,
  'Девятый щелчок': surprised,
  'Не та строчка': surprised,
  'Можно с ночёвкой?': thinking,
  'Нашёлся стул': happy,
  'Пять пассажиров и багаж': happy,
  'А если ещё раз?': thinking,
  'Первый ответ': happy,
  'Две заколки': surprised,
  'Кривая звёздочка': happy,
  'Кто зовёт первым?': thinking,
  'Вторая заколка': thinking,
  'Зонт на месте': happy,
  'Полоска лицом внутрь': thinking,
  'Когда зажглись фонари': surprised,
  'Вместо узелка': happy,
  'Завтра у ворот': surprised,
  'До завтра': happy,
  'До переплёта': thinking,
  'Появилось окно': surprised,
  'Одна короткая черта': happy,
  'Девочка у мастерской': thinking,
  'Кривая утка': happy,
  'Чего-то не хватает': surprised,
  'Теперь точно всё': happy,
  'Оборот открытки': thinking,
  'Загадка для мамы': happy,
  'Из-под обложки': surprised,
  'Три раза': happy,
  'Можно посмотреть?': thinking,
  'Чашка с отбитым ушком': happy,
  'Четыре строки': happy,
  'Ух ты!': surprised,
  'Край кадра': thinking,
  'Смазанная Кото': happy,
  'Между нами': thinking,
  'Как снимает Рэн': happy,
  'Ещё до одного фонаря': happy,
  'Ответ с того берега': happy,
  'Гул в животе': surprised,
  'У окна класса': happy,
  'Полей Боба': surprised,
  'Обмен': happy,
  'Пустой уголок': thinking,
  'Пополам': thinking,
  'Весь город в сборе': happy,
  'До звонка': happy,
  'Ещё пять минут': thinking,
  'Мы уже здесь были': surprised,
  'Пятая звезда': surprised,
  'Та самая скамейка': happy,
  'Пока тёплая': happy,
  'Мама идёт первой': happy,
  'Чужая страница': surprised,
  'Девочка в очках': surprised,
  'Мио': happy,
  'Два знакомых знака': happy,
  'Третья звезда': happy,
  'Кадр на память': surprised,
  'Кошка над мостом': happy,
  'Два дня до школы': surprised,
  'Синяя звёздочка': happy,
  'Секрет Юи': surprised,
  'Дорога на одном листе': thinking,
  'Два ластика': happy,
  'Звезда под скамейкой': happy,
  'Чужой потолок': surprised,
  'За неделю до школы': thinking,
  'Маленькая Кото': happy,
  'Три альбома': thinking,
  'Знакомые звёздочки': surprised,
  'Место над столом': thinking,
  'Снова дома': happy,
  'Первый день дома': happy,
  'Шесть дней до школы': happy,
  'На пустой скамейке': surprised,
  'Кто-то ищет альбом': thinking,
  'Под сакурой': surprised,
  'Юи': book,
  'Секретный путеводитель': happy,
  'Вторая страница': thinking,
  'До завтра, Кото!': happy,
  'Новая подруга': happy,
  'Дорога к пруду': thinking,
  'Ужин на двоих': surprised,
  'Пока остывает рагу': happy,
  'Ответ пришёл сразу': happy,
  'До завтра': happy,
  'Четыре дня до школы': surprised,
  'Конверт без клея': surprised,
  'Первый читательский билет': happy,
  'Атлас у окна': happy,
  'Первый чек': happy,
  'Пакет для мамы': happy,
  'Чистый лист': happy,
  'Письмо через два квартала': happy,
  'Красный зонт': happy,
};

export function stage(page, solved, feedback, progress) {
  const season = seasonFor(page.day);
  const street = ['fromTram','fromSchool','autumngate','shore','stop','arcade','bridge','meeting','hill','return','park','town','schoolgate','tram','covered'].includes(page.scene);
  const look = `data-season-look="${season}" data-street="${street}"`;
  const room = progress && ['home','morning','desk','evening'].includes(page.scene) ? decor(progress,page.atLamp) : '';
  const duo = !page.solo && (page.yui || ['tram','classroom','bridge','meeting','hill','return','grocery','park','library'].includes(page.scene));
  const outdoor = ['stop','arcade'].includes(page.scene) || (page.leg && street) || (duo && !['classroom','grocery','library'].includes(page.scene)) || page.scene === 'town';
  const night = page.scene === 'evening' || ['Снова дома','Первый день дома'].includes(page.title);
  const background = outdoor ? (['hill','arcade'].includes(page.scene) ? 2 : 3) : Number(night);
  const backdrop = ['fromSchool','fromTram','oldBooks','quay','ride','exhibit','fairHall','auditorium','noodles','booth','deskmates','draft','yuitwilight','silhouettes','belongings','council','beans','lap','storage','autumngate','snapshot','september','matsuri','plaster','shore','boutique','yui','tram','lab','covered','gym','schoolgate','greenhouse','radio','classroom','bridge','park','kitchen','phone','grocery','checkout','library','atlas'].includes(page.scene)
    ? `background:url(./assets/${page.scene}.webp) center / cover`
    : `background-position:${background % 2 * 100}% ${Math.floor(background / 2) * 100}%`;
  if (page.atLamp) return `<div class="stage" ${look} style="${backdrop}">${room}</div>`;
  const foliage = ['arcade','stop'].includes(page.scene) ? '<i class="summer-leaves" aria-hidden="true"></i>' : '';
  if (page.compareStop) return `<div class="stage stop-comparison">
    <figure><img src="./assets/fromSchool.webp" alt="Остановка со стороны школы"><figcaption>Со стороны школы</figcaption></figure>
    <figure><img src="./assets/fromTram.webp" alt="Остановка глазами приезжего"><figcaption>Со стороны трамвая</figcaption></figure>
  </div>`;
  if (page.onBoard) return `<div class="stage album-board" ${look}><img src="./assets/${page.scene}.webp" alt="Разворот на выставочном стенде"></div>`;
  if (page.comparePrints) return `<div class="stage outside print-pair" style="${backdrop}">
    <img src="./assets/snapshot.webp" alt="Отпечаток Рэна с праздника">
    <svg viewBox="0 0 160 110" role="img" aria-label="Рисунок Мио для выставки">
      <path d="M0 54Q26 38 39 50M121 50Q130 40 160 46" fill="none" stroke="#67436e" stroke-width="4"/>
      <circle cx="80" cy="55" r="42" stroke="#67436e" stroke-width="4" fill="#382554"/>
      ${Array.from({length:20},(_,i)=>`<path transform="rotate(${i*18} 80 55)" d="M80 49l2 -${i%2?24:16}m0 -5v-3" stroke="${i%2?'#ffcd56':'#ff9197'}" stroke-linecap="round" stroke-width="3"/>`).join('')}
    </svg></div>`;
  if (page.panorama) return `<div class="stage outside" ${look} style="${backdrop}">${foliage}</div>`;
  if (page.teacher) return `<div class="stage teacher" ${look} style="${backdrop}">
    <canvas class="actor" width="444" height="444" data-row="3" data-uniform="${page.teacher === 'laugh' || solved ? 3 : 2}" data-pose="0" aria-label="Кэй Акияма"></canvas></div>`;
  let koto = reactions[page.title] ?? book;
  let yui = page.title === 'Юи' ? surprised : page.title === 'До завтра, Кото!' ? happy : book;
  if (page.answers || page.rule) {
    koto = solved ? happy : feedback ? surprised : thinking;
    yui = solved ? happy : feedback ? thinking : book;
  } else if (page.kana) {
    koto = thinking;
  } else if (['Секретный путеводитель','Два ластика','Звезда под скамейкой'].includes(page.title)) {
    yui = happy;
  }
  const mioPose = solved ? happy : feedback && page.answers ? surprised :
    {book, thinking, happy, surprised}[page.mio];
  const actor = (row, pose) => `<canvas class="actor" width="444" height="444"
    ${(page.uniform || (season!=='spring' && street)) && row !== 2 ? `data-uniform="${row}"` : ''} data-pose="${pose}" data-row="${row}" aria-label="${['Кото','Юи','Мио'][row]}"></canvas>`;
  if (page.mio && page.solo && page.yui) return `<div class="stage duo with-mio" ${look} style="${backdrop}">${actor(0,koto)}${actor(2,mioPose)}</div>`;
  const companion = page.scene === 'matsuri' ? '' : actor(0,koto);
  if (page.ren) return `<div class="stage duo" ${look} style="${backdrop}">${companion}
    <canvas class="actor" width="444" height="444" data-row="1" data-ren data-pose="2" aria-label="Рэн"></canvas></div>`;
  if (page.haru) return `<div class="stage duo" ${look} style="${backdrop}">${companion}
    <canvas class="actor" width="444" height="444" data-row="1" data-haru data-pose="${solved || page.haru==='smile' ? 1 : 0}" aria-label="Хару"></canvas></div>`;
  return `<div class="stage ${outdoor ? 'outside' : ''} ${page.mio ? 'trio' : duo ? 'duo' : ''}"
    ${look} style="${backdrop}">
    ${foliage}${room}${(page.scene === 'phone' && page.chat) || page.scene === 'atlas' ? '' : actor(0,koto)}${duo ? actor(1,yui) : ''}${page.mio ? actor(2,mioPose) : ''}</div>`;
}

const atlas = new Image();
atlas.src = './assets/actors.webp';
const cache = new Map();
const mio = new Image();
const uniforms = new Image();
const classmates = new Image();
function sprite(canvas) {
  if (canvas.dataset.haru != null || canvas.dataset.ren != null) {
    if (!classmates.src) classmates.src = './assets/classmates.webp';
    return classmates;
  }
  if (canvas.dataset.uniform != null) {
    if (!uniforms.src) uniforms.src = './assets/uniforms.webp';
    return uniforms;
  }
  const row = Number(canvas.dataset.row);
  if (row !== 2) return atlas;
  if (!mio.src) mio.src = './assets/mio.webp';
  return mio;
}

// Pose-specific contours follow the original lashes, below the eyebrows.
// Coordinates are local to each atlas cell. A smiling pose already has shut eyes.
const kotoEyes = [
  ['#fcd9b3', [174,163,193,148,204,144,223,144,233,154,231,186,222,193,189,190,177,181], [268,150,277,137,292,134,309,138,308,157,296,181,275,183]],
  ['#fcd9b3', [174,165,193,153,214,151,233,156,230,187,218,194,188,189,176,181], [268,150,284,137,298,136,309,140,304,169,294,181,272,183]],
  null,
  ['#fcd9b3', [174,165,186,150,204,139,220,140,235,151,231,189,221,194,190,193,176,181], [268,145,279,132,292,129,306,137,306,158,294,184,270,186]],
];
const yuiEyes = [
  ['#fdd7b2', [121,174,132,157,147,155,162,165,165,193,158,202,136,201,122,188], [193,155,206,141,222,139,245,148,250,156,240,182,219,192,201,187]],
  ['#fdd7b2', [121,175,131,160,145,158,162,165,164,197,138,200,122,189], [192,152,212,141,228,142,250,147,243,173,228,189,198,188]],
  null,
  ['#fdd7b2', [120,172,130,151,144,146,160,156,165,188,155,201,132,195], [191,148,205,133,227,132,249,147,248,165,232,187,205,187]],
];
const mioEyes = [
  ['#fccba4', [263,238,275,213,298,200,318,202,330,217,321,258,292,267,273,255], [380,205,394,185,414,185,429,201,417,234,390,245,380,227]],
  ['#fccba4', [275,251,289,230,312,226,338,237,325,267,305,283,281,278], [376,263,387,243,407,235,421,243,400,281,377,289]],
  null,
  ['#fccba4', [266,225,282,199,305,191,326,202,325,241,309,256,284,251,268,241], [373,191,388,174,407,172,419,188,414,228,384,237]],
];
const uniformEyes = [
  ['#fcc09d', [261,192,282,176,304,173,322,180,315,219,280,220,263,209], [370,181,386,172,405,172,417,180,408,213,373,216]],
  ['#fcbc9a', [198,212,212,196,229,194,249,201,251,232,225,238,206,230], [292,176,308,165,332,162,349,174,345,209,308,213]],
  ['#fcbb91', [234,155,254,139,270,140,274,163,261,170,236,169], [308,136,326,124,346,124,357,132,353,152,318,155]],
  null,
];
const classmateEyes = [
  ['#fec298', [207,167,217,154,230,151,249,162,240,191,220,193], [274,157,289,141,309,140,330,155,320,181,285,186]],
  null,
  ['#fdc9a8', [231,167,249,157,267,157,272,184,244,191], [305,152,320,140,347,138,359,146,350,175,315,177]],
];

function blinkPair(ctx, face, amount, eyelid) {
  if (!face || !amount) return;
  const [skin, left, right] = face;
  eyelid(ctx, left, skin, amount, true);
  eyelid(ctx, right, skin, amount, true);
}

function drawSheet(canvas, sheet, pose, eyes, time, blink, eyelid) {
  const offset = Number(canvas.dataset.row);
  sheet = costume(canvas, sheet, pose);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,444,444);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const lift = 3 * Math.sin(time*1.65 + offset);
  ctx.translate(0,444);
  ctx.scale(444/627, (438 + lift)/610);
  ctx.translate(0,-610);
  // Overlap one source pixel at the shoulder through the entire breath.
  ctx.drawImage(sheet,0,0,627,371,0,0,627,371);
  ctx.save();
  ctx.translate(0,370);
  ctx.transform(1,0,0.016*Math.sin(time*2.7),1,0,0);
  ctx.drawImage(sheet,0,370,627,240,0,0,627,240);
  ctx.restore();
  blinkPair(ctx, eyes[pose], blink(time,offset), eyelid);
  ctx.restore();
}

function surface() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 444;
  return canvas;
}

// Discard the atlas matte and loose pixels. Restore ink at the outer
// edge where pale RGB from the original backdrop bled into the alpha.
export function cleanOutline(rgba, row) {
  const solid = new Uint8Array(444 * 444);
  for (let i = 0; i < solid.length; i++) solid[i] = rgba[i * 4 + 3] >= 210;
  // The source has opaque grey islands trapped behind Yui's ear and
  // inside the loose strands. Confine the colour key to hair gaps so
  // highlights, the whites of the eyes and the hoodie cords stay intact.
  for (let y = 116; y < 292; y++) {
    for (let x = 0; x < 444; x++) {
      const gap = row
        ? (x > 300 && y > 178 && y < 250) || (x < 148 && y > 221) || (x > 365 && y < 211)
        : (x < 108 && y < 254) || (x > 316 && y < 252) ||
          (y > 229 && y < 267 && (x < 196 || x > 249));
      if (!gap) continue;
      const i = y * 444 + x, j = i * 4;
      const r=rgba[j], g=rgba[j+1], b=rgba[j+2];
      if (g > 96 && b > 110 && r-b < 14 && Math.abs(r-g) < 30) solid[i] = 0;
    }
  }
  // Follow the light fringe inwards until the original dark contour.
  // Never touch highlights enclosed by the outline or the cropped waist.
  const fringe = [];
  function trim(i) {
    if (!solid[i] || i >= 435 * 444) return;
    // The light collar and book highlights meet the neck at the shoulder.
    if (i >= 262 * 444 && i % 444 >= 154 && i % 444 <= 285) return;
    const j = i * 4;
    const pale = rgba[j+1] > 94 && rgba[j+2] > 100;
    if (pale && rgba[j]-rgba[j+2] < 19 && Math.abs(rgba[j]-rgba[j+1]) < 36) {
      solid[i] = 0;
      fringe.push(i);
    }
  }
  for (let i = 444; i < 435 * 444; i++) {
    if (!solid[i-1] || !solid[i+1] || !solid[i-444] || !solid[i+444]) trim(i);
  }
  while (fringe.length) {
    const i = fringe.pop();
    trim(i-1);
    trim(i+1);
    trim(i-444);
    trim(i+444);
  }
  for (let i = 0; i < solid.length; i++) {
    const j = i * 4;
    const neighbors = solid[i-1] + solid[i+1] + solid[i-444] + solid[i+444];
    const inside = solid[i] && neighbors >= 2;
    rgba[j+3] = inside ? 255 : 0;
    if (inside && neighbors < 4 && i < 435 * 444) {
      rgba[j] = 33;
      rgba[j+1] = 23;
      rgba[j+2] = 52;
    }
  }
}

// Split the silhouette at the shoulders and hair roots so moving a lock
// never displaces the background or the eyes.
function parts(row, pose) {
  const id = row * 4 + pose;
  if (cache.has(id)) return cache.get(id);
  const body = surface();
  const ctx = body.getContext('2d');
  ctx.drawImage(atlas, Math.round(pose * 443.5), row * 444, 443, 436, 0, 0, 443, 436);
  const pixels = ctx.getImageData(0,0,444,444);
  cleanOutline(pixels.data, row);
  ctx.putImageData(pixels,0,0);
  const lock = surface();
  const hair = lock.getContext('2d');
  const mask = new Path2D(row
    ? 'M330 134 L362 128 L430 134 L430 275 L303 275 L302 212 Z'
    : 'M25 121 L106 121 L116 207 L143 260 L25 260 Z');
  hair.clip(mask);
  hair.drawImage(body,0,0);
  ctx.save();
  // The overlap fills the seam even at the maximum swing.
  ctx.clip(new Path2D(row
    ? 'M339 141 L430 141 L430 275 L316 275 L313 213 Z'
    : 'M25 128 L99 128 L106 207 L130 260 L25 260 Z'));
  ctx.clearRect(0,0,444,444);
  ctx.restore();
  const result = {body, lock};
  cache.set(id,result);
  return result;
}

export function drawActor(canvas, time, blink, eyelid) {
  const row = Number(canvas.dataset.row);
  if (!sprite(canvas).naturalWidth) return;
  const pose = Number(canvas.dataset.pose);
  if (canvas.dataset.haru != null || canvas.dataset.ren != null) return drawSheet(canvas,classmates,pose,classmateEyes,time,blink,eyelid);
  if (canvas.dataset.uniform != null) return drawSheet(canvas,uniforms,Number(canvas.dataset.uniform),uniformEyes,time,blink,eyelid);
  if (row === 2) return drawSheet(canvas,mio,pose,mioEyes,time,blink,eyelid);
  const {body,lock} = parts(row,pose);
  const ctx = canvas.getContext('2d');
  const t = time + row * 1.7;
  const breath = Math.sin(t * (row ? 1.8 : 1.6));
  const wind = canvas.parentElement.classList.contains('outside') ? 1 : .16;
  const breeze = wind * (Math.sin(t * 3) + .55 * Math.sin(t * 5.2));
  ctx.clearRect(0,0,444,444);
  ctx.save();
  // The head stays rigid. The shoulders lift while the waist stays anchored.
  ctx.imageSmoothingEnabled = false;
  const lift = Math.round(breath * 3);
  ctx.translate(0, 8 - lift);
  ctx.save();
  const root = row ? 350 : 103;
  ctx.translate(root,130);
  ctx.rotate(.028 * breeze);
  ctx.translate(-root,-130);
  ctx.drawImage(lock,0,0);
  ctx.restore();
  ctx.drawImage(body,0,0,444,264,0,0,444,264);
  ctx.save();
  ctx.translate(0,263);
  ctx.scale(1,1 + lift / 173);
  // Sway the loose fabric on either side while keeping the book still.
  const folds = Math.round(2 * wind * Math.sin(t * 3 - .5) + breeze);
  const left = 121, right = 320;
  ctx.drawImage(body,left,263,right-left,173,left,0,right-left,173);
  ctx.drawImage(body,0,263,left,173,folds,0,left-folds,173);
  ctx.drawImage(body,right,263,124,173,right,0,124+folds,173);
  ctx.restore();
  blinkPair(ctx, (row ? yuiEyes : kotoEyes)[pose], blink(time,row), eyelid);
  ctx.restore();
}

export function paintStill(canvas, paint) {
  sprite(canvas).decode().then(() => {
    if (canvas.isConnected) paint(canvas);
  });
}
