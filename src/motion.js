import { drawActor, paintStill } from './actors.js';
// Eyelid masks use the original illustration's pixel coordinates.
// Each pair shares one blink cycle, independent of the other characters.
const faces = {
  town: [
    ['#ffceae', [133,447,139,431,151,425,163,427,165,454,155,458,143,458],
      [190,423,196,412,208,411,217,422,210,443,198,445,192,437]],
  ],
  home: [
    ['#ffc698', [1039,311,1047,303,1059,304,1062,313,1060,325,1046,325],
      [1080,304,1096,300,1104,307,1096,322,1081,321]],
  ],
  school: [
    ['#ffc69c', [640,422,648,414,658,415,657,433,647,433],
      [679,417,688,413,697,418,693,433,681,433]],
    ['#ffc198', [842,420,851,411,860,413,861,429,850,429],
      [879,405,896,404,902,411,893,423,881,422]],
  ],
  meeting: [
    ['#ffccaf', [371,472,388,447,412,434,440,437,435,448,434,496,412,497,387,488],
      [482,427,497,416,505,424,499,474,486,476]],
    ['#ffd0b5', [936,466,943,456,957,462,961,509,948,513,945,484],
      [1007,465,1032,466,1067,505,1057,513,1034,527,1011,527,1010,478]],
  ],
  yui: [
    ['#ffc08c', [351,370,355,353,372,342,387,343,389,380,370,383,357,378],
      [421,337,432,325,447,326,455,336,450,360,434,363,425,356]],
  ],
  friend0: [
    ['#ffcea8', [253,274,263,253,284,237,309,238,317,251,315,295,286,298,264,288],
      [370,231,387,217,406,221,418,242,403,276,376,280,370,262]],
  ],
  friend1: [
    ['#ffd6b5', [899,278,919,260,941,262,948,271,938,313,918,316,904,305],
      [1004,252,1021,240,1043,247,1038,275,1026,300,1007,295]],
  ],
  friend3: [
    ['#ffd1ad', [901,820,915,803,942,795,956,803,952,830,929,833],
      [1001,801,1018,793,1029,799,1028,826,1006,826]],
  ],
};

function eyelid(ctx, points, skin, amount) {
  const x = points.filter((_, i) => i % 2 === 0);
  const y = points.filter((_, i) => i % 2 === 1);
  const left = Math.min(...x), right = Math.max(...x);
  const top = Math.min(...y), height = Math.max(...y) - top;
  ctx.save();
  ctx.beginPath();
  x.forEach((v,i) => ctx.lineTo(v, y[i]));
  ctx.closePath();
  ctx.clip();
  const mid = (left + right) / 2;
  const edge = top + height * (.08 + .58 * amount);
  const bend = height * (amount * .65 - .4);
  // Upper and lower lids meet on one curve; keep the lashes on the moving edge.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(right, top);
  ctx.lineTo(right, edge);
  ctx.quadraticCurveTo(mid, edge + bend, left, edge);
  ctx.fill();
  const bottom = top + height * (1 - .34 * amount);
  ctx.beginPath();
  ctx.moveTo(left, bottom - 1);
  ctx.quadraticCurveTo(mid, bottom + bend - 1, right, bottom - 1);
  ctx.lineTo(right, top + height);
  ctx.lineTo(left, top + height);
  ctx.fill();
  ctx.strokeStyle = '#29182e';
  ctx.lineWidth = Math.max(2, height * .13);
  ctx.beginPath();
  ctx.moveTo(left, edge);
  ctx.quadraticCurveTo(mid, edge + bend, right, edge);
  ctx.stroke();
  ctx.restore();
}

function blink(time, offset) {
  const cycle = (time + 1.57 * offset + 2.2) % (3.85 + offset * .39);
  if (cycle >= .24) return 0;
  const fraction = Math.min(1, cycle / .075, (.24 - cycle) / .12);
  return fraction * fraction * (3 - 2 * fraction);
}

function drawFace(ctx, key, time) {
  faces[key]?.forEach(([skin, ...eyes], i) => {
    const offset = key.startsWith('friend') ? Number(key.at(-1)) : i;
    const amount = blink(time, offset);
    if (amount) for (const eye of eyes) eyelid(ctx, eye, skin, amount);
  });
}

function shimmer(ctx, time, x, y, width, height) {
  for (let i = 0; i < 24; i++) {
    const pulse = Math.max(0, Math.sin(time * 3 + i * 7.3));
    const dx = x + (i * 137 % width) + Math.sin(time + i) * 7;
    const dy = y + (i * 43 % height);
    ctx.fillStyle = 'rgba(255,255,242,' + pulse + ')';
    ctx.fillRect(dx, dy, 24 * pulse, 4);
    if (i % 3 === 0) ctx.fillRect(dx + 10, dy - 8, 4, 20 * pulse);
  }
}

function indoors(ctx, time, key) {
  const windows = {home:[530,85,400,630], school:[0,80,540,730], yui:[860,30,440,440], boutique:[0,40,370,620]};
  const [x,y,w,h] = windows[key];
  const light = ctx.createLinearGradient(x,y,x+w,y+h);
  light.addColorStop(0, 'rgba(255,245,172,' + (.18 + .12 * Math.sin(time * 1.4)) + ')');
  light.addColorStop(1,'transparent');
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.lineTo(x+w,y);
  ctx.lineTo(x+w-150,y+h);
  ctx.lineTo(x-250,y+h);
  ctx.fill();
  for (let i = 0; i < 36; i++) {
    const dx = x + (i * 113 % w) + 35 * Math.sin(time * .65 + i);
    const dy = y + (i * 97 + time * 28) % h;
    ctx.fillStyle = 'rgba(255,252,211,' + (.45 + .42 * Math.sin(i + time * 2)) + ')';
    ctx.fillRect(dx,dy,5,5);
  }
  if (key === 'yui') {
    // Steam rising from the mug on the low table.
    for (let i = 0; i < 3; i++) {
      const t = (time * .45 + i / 3) % 1;
      const x = 983 + Math.sin(t * 7 + i) * 11;
      const y = 566 - t * 95;
      ctx.strokeStyle = 'rgba(255,255,255,' + .7 * Math.sin(t * Math.PI) + ')';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.bezierCurveTo(x-16,y-14,x+17,y-18,x+3,y-38);
      ctx.stroke();
    }
  }
  if (key === 'home') {
    // A soft scan line crosses the monitor.
    ctx.save();
    ctx.translate(589,352);
    ctx.rotate(-.08);
    ctx.fillStyle = 'rgba(133,215,255,' + (.16 + .14 * Math.sin(time * 3)) + ')';
    ctx.fillRect(-21,-32,41,62);
    ctx.fillStyle = '#fff5ce';
    ctx.fillRect(-16, Math.floor(time * 32) % 55 - 27,32,2);
    ctx.restore();
  }
}

function paint(canvas, time) {
  if (canvas.hasAttribute('data-pose')) {
    drawActor(canvas, time, blink, eyelid);
    return;
  }
  const key = canvas.dataset.motion;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if (key.startsWith('friend')) {
    const i = Number(key.at(-1));
    ctx.save();
    ctx.translate(-(i % 2) * 627, -Math.floor(i / 2) * 627);
    drawFace(ctx,key,time);
    ctx.restore();
    return;
  }
  drawFace(ctx,key,time);
  if (key === 'town') {
    shimmer(ctx,time,1180,348,230,54);
    shimmer(ctx,time,1440,452,86,83);
    // A small flock crosses the open sky above the bay.
    for (let i = 0; i < 3; i++) {
      const x = 1600 - time * 76 % 720 + i * 51;
      if (x < 860) continue;
      const y = 93 + i * 21 + Math.sin(time + i) * 13;
      const wing = Math.sin(time * 6 + i) * 13;
      ctx.strokeStyle = '#354477';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x-18,y-wing);
      ctx.lineTo(x,y);
      ctx.lineTo(x+18,y-wing);
      ctx.stroke();
    }
  } else if (key === 'meeting') {
    shimmer(ctx,time,540,550,275,45);
    shimmer(ctx,time,84,562,115,66);
  } else indoors(ctx,time,key);
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let layers = [];
let frame;
let last = 0;
function animate(now) {
  if (now - last >= 32) {
    for (const layer of layers) paint(layer, now / 1000);
    last = now;
  }
  frame = requestAnimationFrame(animate);
}

export function syncMotion() {
  cancelAnimationFrame(frame);
  layers = [...document.querySelectorAll('.actor')];
  // Background tabs may defer the first animation frame indefinitely.
  layers.forEach(canvas => paintStill(canvas, layer =>
    paint(layer, reduced.matches ? 0 : performance.now() / 1000)));
  if (reduced.matches) return;
  document.querySelectorAll('.scene > img, .start, .cast .portrait').forEach((el,i) => {
    const portrait = el.classList.contains('portrait');
    const key = portrait ? 'friend' + i : el.tagName === 'IMG' ? el.src.split('/').pop().split('.')[0] : 'town';
    const parent = el.tagName === 'IMG' ? el.parentElement : el;
    const canvas = document.createElement('canvas');
    canvas.width = portrait ? 627 : 1536;
    canvas.height = portrait ? 627 : 1024;
    canvas.dataset.motion = key;
    canvas.setAttribute('aria-hidden','true');
    if (el.tagName === 'IMG') el.after(canvas);
    else parent.prepend(canvas);
    layers.push(canvas);
  });
  if (layers.length) frame = requestAnimationFrame(animate);
}
reduced.addEventListener('change', () => {
  document.querySelectorAll('[data-motion]').forEach(layer => layer.remove());
  syncMotion();
});
