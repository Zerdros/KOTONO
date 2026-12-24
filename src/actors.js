// The atlas contains four poses per actor. Coordinates below are local to a cell.
const book = 0, thinking = 1, happy = 2, surprised = 3;
const reactions = {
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
};

export function stage(page, solved, feedback) {
  const duo = ['meeting','hill','return'].includes(page.scene);
  const outdoor = duo || page.scene === 'town';
  const night = ['Снова дома','Первый день дома'].includes(page.title);
  const background = outdoor ? (page.scene === 'hill' ? 2 : 3) : Number(night);
  let koto = reactions[page.title] ?? book;
  let yui = page.title === 'Юи' ? surprised : page.title === 'До завтра, Кото!' ? happy : book;
  if (page.answers) {
    koto = solved ? happy : feedback ? surprised : thinking;
    yui = solved ? happy : feedback ? thinking : book;
  } else if (page.kana) {
    koto = thinking;
  } else if (page.title === 'Секретный путеводитель') {
    yui = happy;
  }
  const actor = (row, pose) => `<canvas class="actor" width="444" height="444"
    data-pose="${pose}" data-row="${row}" aria-label="${row ? 'Юи' : 'Кото'}"></canvas>`;
  return `<div class="stage ${outdoor ? 'outside' : ''} ${duo ? 'duo' : ''}"
    style="background-position:${background % 2 * 100}% ${Math.floor(background / 2) * 100}%">
    ${actor(0,koto)}${duo ? actor(1,yui) : ''}</div>`;
}

const atlas = new Image();
atlas.src = './assets/actors.webp';
const cache = new Map();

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
  for (let i = 3; i < pixels.data.length; i += 4) {
    pixels.data[i] = (pixels.data[i] - 174) * 5;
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
  if (!atlas.naturalWidth) return;
  const row = Number(canvas.dataset.row);
  const pose = Number(canvas.dataset.pose);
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
  atlas.decode().then(() => {
    if (canvas.isConnected) paint(canvas);
  });
}
