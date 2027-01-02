const seasons = {
  spring:['Весна','Апрель · Первые дни в школе'],
  summer:['Лето','Июль · Лёгкая форма у моря'],
  autumn:['Осень','Октябрь · Тёплый трикотаж'],
  winter:['Зима','Декабрь · Пальто и шарфы'],
};
// Day one is April 2. Story dates never depend on the device clock.
export function seasonFor(day=1) {
  const month = new Date(Date.UTC(2025,3,day+1)).getUTCMonth();
  return ['winter','spring','summer','autumn'][Math.floor(((month+1)%12)/3)];
}
const names = ['Кото','Юи','Мио','Хару','Рэн'];
export function seasonGallery(key) {
  const season = Object.hasOwn(seasons,key) ? key : 'spring';
  const tags = ['data-uniform="0"', 'data-uniform="1"', '', 'data-haru', 'data-ren'];
  return `<section class="panel seasons"><div class="season-tabs">${Object.entries(seasons).map(([id,[label]])=>
    `<button class="secondary" data-season="${id}" aria-pressed="${id===season}">${label}</button>`).join('')}</div>
    <div class="lineup" data-season-look="${season}" data-street="true">${names.map((name,i)=>
      `<figure><canvas class="actor" width="444" height="444" data-still ${tags[i]} data-row="${i<3?i:1}" data-pose="${i===4?2:0}" aria-label="${name}"></canvas><figcaption>${name}</figcaption></figure>`).join('')}</div>
    <p>${seasons[season][1]} · Просмотр не меняет дату в игре</p></section>`;
}

// Work in the atlas's 627px cell coordinates. Keep the book, camera, hands,
// hair and faces on the original animation rig and shade only fabric pixels.
const wool = [[193,117,131],[199,112,65],[117,122,175],[67,131,125],[120,106,147]];
const ice = [[63,69,117],[127,62,81],[70,92,122],[50,87,94],[47,50,82]];
const linen = [[208,246,255],[255,240,181],[219,255,242],[210,245,251],[180,211,240]];
const scarves = ['#df415e','#ffa846','#47bdb1','#55a7db','#9869ce'];
const cache = new Map();
const necks = [
  [[331,317]],[[310,323]],[[331,357],[322,372],[347,371],[345,372]],
  [[301,288],[306,283]],[[323,274]],
];
export function costume(canvas, sheet, pose) {
  const {seasonLook='spring',street} = canvas.closest('[data-season-look]')?.dataset || {};
  const d=canvas.dataset;
  const who = d.haru!=null ? 3 : d.ren!=null ? 4 : d.uniform!=null ? Number(d.uniform) : 2;
  const teacher = Number(d.row)===3;
  const winter = seasonLook==='winter' && street==='true';
  const key = teacher ? 'teacher:'+pose : [who,pose,seasonLook,winter].join(':');
  if (cache.has(key)) return cache.get(key);
  const cell = document.createElement('canvas');
  cell.width=cell.height=627;
  const ctx=cell.getContext('2d');
  ctx.drawImage(sheet,pose%2*627,Math.floor(pose/2)*627,627,627,0,0,627,627);
  const image=ctx.getImageData(0,0,627,627);
  const px=image.data;
  const [cx,cy] = teacher ? [0,0] : necks[who][who===2||who===3 ? pose : 0];
  const summer = seasonLook==='summer';
  const tint = (summer?linen:winter?ice:wool)[who];
  for(let y=0;y<627;y++) for(let x=0;x<627;x++){
    const i=4*(627*y+x);
    // Remove the translucent matte before tinting, once per cached cell.
    // Keep fine ink like glasses intact. Do not recolour the teacher.
    if (px[i+3]<132) { px[i+3]=0; continue; }
    px[i+3]=255;
    if (teacher) continue;
    const r=px[i],g=px[i+1],b=px[i+2];
    // Match Koto's school portrait to her indigo bob and violet eyes.
    if(who===0 && y<315 && r<156 && g<105 && b>=g-6 && r-g<58) {
      px[i]=r*.78; px[i+1]=g*.94; px[i+2]=Math.min(190,b*1.46+8);
    }
    if(seasonLook==='spring' || y<(who===2 ? cy-8 : cy-32)) continue;
    // The open book in Mio's reading pose shares the pale uniform colours.
    if (who===2 && pose===1 && y>399 && x>358-(y-399)*.40 && y>492-.16*x) continue;
    // Extend Haru's short sleeves over the exposed forearms in cold weather.
    if(who===3 && !summer && r>132 && r-g>27 && b>65 && g-b<75 &&
       (pose===0 ? (y>442 && x<144 || y>512 && x>402) : (x<193 && y>143 || x>475 && y>412))) {
      for(let k=0;k<3;k++) px[i+k]=tint[k]*((r+g+b)/575);
      continue;
    }
    const fabric = who===4
      ? b>r+6 && b>g && b<135 && y>252 && !(y>461 && x>194 && x<412)
      : who<2 ? r>93 && b>81 && g>77 && r-g<62 && b-g>-19 && b-r<48
      : r>111 && b>123 && g>109 && r-g<44 && b-g>-6 && b-r<82;
    if(!fabric) continue;
    const rib = !summer && !winter && (x+Math.round(y/5))%12<3 ? .9 : 1;
    const shade=rib*(who===4 ? Math.min(1.16,(r+g+b)/178) : (r+g+b)/(who<2?660:703));
    for(let k=0;k<3;k++) px[i+k]=tint[k]*shade;
  }
  ctx.putImageData(image,0,0);
  if(winter && !teacher) {
    ctx.translate(cx,cy);
    ctx.scale(1.16,1);
    ctx.lineJoin='round';
    const patch=(path,color)=>{
      const shape=new Path2D(path);
      ctx.lineWidth=7;ctx.strokeStyle='#321e3b';ctx.stroke(shape);
      ctx.fillStyle=color;ctx.fill(shape);
    };
    patch('M-51 35L-45 150L-5 159L3 44Z',scarves[who]);
    patch('M-76 -8Q-12 22 65 -9L76 35Q20 78 -71 58L-85 28Z',scarves[who]);
    ctx.strokeStyle='#fff4c2';ctx.lineWidth=6;
    for(const y of [0,12]){
      ctx.beginPath();ctx.moveTo(-76,14+y);ctx.quadraticCurveTo(-20,46+y,69,8+y);ctx.stroke();
      ctx.fillStyle='#fff4c2';ctx.fillRect(-43,124+y,34,6);
    }
    ctx.fillStyle='#361a4455';ctx.fill(new Path2D('M-72 41Q0 68 73 22L74 34Q20 75 -69 56Z'));
  }
  cache.set(key,cell);
  return cell;
}

// A location on the map follows the current day. Story pages use their own date.
const winterViews = new Set(['room','tram','library','bridge','grocery','checkout','kitchen','park','school','yui','gym','covered','radio','lab','town']);
const autumnViews = new Set(['town','room','park','bridge','library','grocery']);
const leafyViews = new Set(['arcade','stop','gym','room','school','classroom','schoolgate','yui','tram','covered','boutique','town']);
export function backdropFor(place,day=1) {
  const season=seasonFor(day);
  if(season==='winter' && winterViews.has(place))return place+'-winter';
  if(season==='autumn' && day>=183){
    if(autumnViews.has(place))return place+'-autumn';
    if(place==='radio')return 'booth';
    if(place==='tram')return 'fromTram';
    if(place==='yui')return 'yuitwilight';
  }
  // The school year starts in bloom. By the May outing the petals have fallen.
  if(day>=30 && leafyViews.has(place))return place+'-summer';
  return place;
}
