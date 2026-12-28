import { seasonFor, costume } from './seasons.js';
import { decor } from './room.js';
// The atlas contains four poses per actor. Coordinates below are local to a cell.
const book = 0, thinking = 1, happy = 2, surprised = 3;
const reactions = {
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
  const street = ['bridge','meeting','hill','return','park','town','schoolgate','tram','covered'].includes(page.scene);
  const look = `data-season-look="${season}" data-street="${street}"`;
  const room = progress && ['home','morning','desk','evening'].includes(page.scene) ? decor(progress) : '';
  const duo = !page.solo && ['tram','classroom','bridge','meeting','hill','return','grocery','park','library'].includes(page.scene);
  const outdoor = (page.leg && street) || (duo && !['classroom','grocery','library'].includes(page.scene)) || page.scene === 'town';
  const night = page.scene === 'evening' || ['Снова дома','Первый день дома'].includes(page.title);
  const background = outdoor ? (page.scene === 'hill' ? 2 : 3) : Number(night);
  const backdrop = ['tram','lab','covered','gym','schoolgate','greenhouse','radio','classroom','bridge','park','kitchen','phone','grocery','checkout','library','atlas'].includes(page.scene)
    ? `background:url(./assets/${page.scene}.webp) center / cover`
    : `background-position:${background % 2 * 100}% ${Math.floor(background / 2) * 100}%`;
  if (page.panorama) return `<div class="stage outside" ${look} style="${backdrop}"></div>`;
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
  if (page.ren) return `<div class="stage duo" ${look} style="${backdrop}">${actor(0,koto)}
    <canvas class="actor" width="444" height="444" data-row="1" data-ren data-pose="2" aria-label="Рэн"></canvas></div>`;
  if (page.haru) return `<div class="stage duo" ${look} style="${backdrop}">${actor(0,koto)}
    <canvas class="actor" width="444" height="444" data-row="1" data-haru data-pose="${solved || page.haru==='smile' ? 1 : 0}" aria-label="Хару"></canvas></div>`;
  return `<div class="stage ${outdoor ? 'outside' : ''} ${page.mio ? 'trio' : duo ? 'duo' : ''}"
    ${look} style="${backdrop}">
    ${room}${(page.scene === 'phone' && page.chat) || page.scene === 'atlas' ? '' : actor(0,koto)}${duo ? actor(1,yui) : ''}${page.mio ? actor(2,mioPose) : ''}</div>`;
}

const atlas = new Image();
atlas.src = './assets/actors.webp';
const cache = new Map();
const mio = new Image();
const uniforms = new Image();
const classmates = new Image();
const classmateEyes = [[[211,157,243,191],[280,149,319,183]],[],[[248,160,278,188],[320,149,360,182]]];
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

// Eye rectangles in each 627px cell stay inside the glasses.
const mioEyes = [
  [[276,214,318,262],[382,195,410,242]],
  [[292,242,331,280],[378,245,404,281]],
  [],
  [[278,201,323,252],[379,185,407,233]],
];
const uniformEyes = [
  [[265,177,308,220],[370,176,405,217]],
  [[209,193,248,237],[298,169,342,214]],
  [[241,141,276,167],[314,128,352,153]],
  [],
];
function drawSheet(canvas, sheet, pose, eyes, time, blink, eyelid) {
  const offset = Number(canvas.dataset.row);
  const seasonal = costume(canvas,sheet,pose);
  const x = seasonal ? 0 : pose % 2 * 627, y = seasonal ? 0 : Math.floor(pose/2) * 627;
  if (seasonal) sheet = seasonal;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,444,444);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const lift = 4 * Math.sin(time*1.65 + offset);
  ctx.translate(0,444);
  ctx.scale(444/627, (438 + lift)/610);
  ctx.translate(0,-610);
  ctx.drawImage(sheet,x,y,627,370,0,0,627,370);
  ctx.save();
  ctx.translate(0,370);
  ctx.transform(1,0,0.016*Math.sin(time*2.7),1,0,0);
  ctx.drawImage(sheet,x,y+370,627,240,0,0,627,240);
  ctx.restore();
  const amount = blink(time,offset);
  if (amount) for (const [l,t,r,b] of eyes[pose]) {
    eyelid(ctx,[l,t+10,l+8,t,r-5,t,r,t+8,r-2,b,l+4,b], '#ffdbbf', amount);
  }
  ctx.restore();
}

function surface() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 444;
  return canvas;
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
  // Discard the atlas matte and loose pixels. Restore ink at the outer
  // edge where pale RGB from the original backdrop bled into the alpha.
  const rgba = pixels.data;
  const solid = new Uint8Array(444 * 444);
  for (let i = 0; i < solid.length; i++) solid[i] = rgba[i * 4 + 3] >= 210;
  // The gaps between individual strands can be entirely enclosed.
  for (let y = 116; y < 237; y++) {
    for (let x = 0; x < 444; x++) {
      if (row ? x < 367 : (x > 92 && (x < 330 || y > 206))) continue;
      const i = y * 444 + x;
      const j = i * 4;
      if (rgba[j+1] > 137 && rgba[j+2] > 149 && Math.abs(rgba[j]-rgba[j+2]) < 40) solid[i] = 0;
    }
  }
  // Follow the light fringe inwards until the original dark contour.
  // Never touch highlights enclosed by the outline or the cropped waist.
  const fringe = [];
  function trim(i) {
    if (!solid[i] || i >= 262 * 444) return;
    const j = i * 4;
    if (rgba[j+1] > 94 && rgba[j+2] > 100) {
      solid[i] = 0;
      fringe.push(i);
    }
  }
  for (let i = 444; i < 262 * 444; i++) {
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

const eyes = [
  [[174,145,233,191,268,136,308,184], [176,151,234,193,270,137,311,182], [], [176,139,233,194,268,131,309,185]],
  [[123,157,166,203,194,143,249,193], [120,158,165,201,194,143,251,190], [], [121,148,165,199,194,133,249,187]],
];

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
  const lift = breath * 3;
  ctx.translate(0, 8 - lift);
  ctx.save();
  const root = row ? 350 : 103;
  ctx.translate(root,130);
  ctx.rotate(.045 * breeze);
  ctx.translate(-root,-130);
  ctx.drawImage(lock,0,0);
  ctx.restore();
  ctx.drawImage(body,0,0,444,264,0,0,444,264);
  ctx.save();
  ctx.translate(0,263);
  ctx.scale(1,1 + lift / 173);
  // Sway the loose fabric on either side while keeping the book still.
  const folds = 4 * wind * Math.sin(t * 3 - .5) + 2 * breeze;
  const left = 121, right = 320;
  ctx.drawImage(body,left,263,right-left,173,left,0,right-left,173);
  ctx.drawImage(body,0,263,left,173,folds,0,left-folds,173);
  ctx.drawImage(body,right,263,124,173,right,0,124+folds,173);
  ctx.restore();
  const points = eyes[row][pose];
  const amount = blink(time,row);
  if (points.length && amount) {
    for (let i = 0; i < 8; i += 4) {
      const [x,y,r,b] = points.slice(i,i+4);
      eyelid(ctx,[x,y+16,x+11,y+2,r-9,y+2,r,y+12,r-3,b,x+7,b], '#ffdbb9', amount);
    }
  }
  ctx.restore();
}

export function paintStill(canvas, paint) {
  sprite(canvas).decode().then(() => {
    if (canvas.isConnected) paint(canvas);
  });
}
