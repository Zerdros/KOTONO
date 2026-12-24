const icons = ['あお','いえ','かお','こえ','すし','せかい','ちかてつ','て','ねこ','いぬ','え','うえ','あか','き','いく','いけ'];

const symbols = new Map([
  ['しお','<path fill="#fff" d="M7 8h10l2 13H5Z"/><path fill="#88a8bb" d="M7 4h10v4H7Z"/><path d="M9 6h1m1 0h1m1 0h1M6 13h12M6 16h12"/>'],
  ['した','<path fill="#f35a76" d="M9 3h6v9h5l-8 9-8-9h5Z"/>'],
  ['くち','<path fill="#ae3547" d="M3 9Q12 11 21 9Q12 27 3 9Z"/><path fill="#ffabb0" d="M7 14Q12 12 17 14Q12 21 7 14Z"/>'],
  ['つき','<path fill="#ffce54" d="M15 2A10 10 0 1 0 22 15A9 9 0 0 1 15 2Z"/><path d="M19 4v6m-3-3h6" stroke="#dc7c29"/>'],
  ['おと','<path fill="#fc7c9a" d="M3 9h5l5-5v16l-5-5H3Z"/><path fill="none" stroke-width="2" d="M16 9q3 3 0 6M19 6q6 6 0 12"/>'],
  ['あした','<path fill="white" d="M2 5h20v16H2Z"/><path fill="#fb597c" d="M2 5h20v4H2Z"/><path fill="none" stroke-width="2" d="M7 3v4m10-4v4M7 15h10m-4-4 4 4-4 4"/>'],
  ['なす','<path fill="#794cc9" d="M16 5Q21 17 9 21C1 23 0 14 6 12Q11 11 13 5Z"/><path fill="#80be47" d="M10 6l5-2 2-3 2 1-1 3 3 4-5-1-2 3-1-4Z"/><path stroke="white" d="M5 16l4-3"/>'],
  ['にく','<path fill="#fff2ca" d="M3 16 15 4Q20 2 21 9L11 21Z"/><path fill="#ed6669" d="M4 13Q7 6 15 10L11 13Q11 19 6 18Z"/><circle fill="#fff" cx="8" cy="13" r="2"/>'],
  ['きのこ','<path fill="#ffe1a3" d="M10 11h4l2 10H8Z"/><path fill="#bf7044" d="M2 13Q3-5 19 6L22 13Z"/><path stroke="#fffadf" d="M9 6l6 5m0-5-6 5"/>'],
  ['すいか','<path fill="#71c978" d="M1 16 13 3l10 13Q12 26 1 16Z"/><path fill="#ff5964" d="M3 14 13 3l8 11Q12 21 3 14Z"/><path d="M9 12v2m4-6v2m2 2v2"/>'],
  ['かき','<path fill="#ff842c" d="M3 9Q12 1 21 9V16Q12 25 3 16Z"/><path fill="#66af4c" d="M6 5h5V3h2v2h5l-3 3 1 2-4-1-4 1 1-2Z"/><path stroke="#fff2ce" d="M6 11v4"/>'],
  ['かさ', '<path fill="none" d="M12 3v16h-1v2H8v-1H7v-2"/><path fill="#fa425d" d="M2 12V9h2V7h3V5h10v2h3v2h2v3Z"/><path fill="#ff9d87" d="M8 12V9h2V6h4v3h2v3Z"/>'],
  ['いし', '<path fill="#7878a4" d="M2 17v-6h3V8h3V6h8v2h3v3h2v7h-3v1H6v-2Z"/><path fill="#babcd8" stroke="none" d="M5 14v-3h3V8h7v2h-4v2H8v2Z"/>'],
  ['いす', '<path fill="#db874c" d="M5 3h12v10h2v8h-2v-6H7v6H5Z"/><path fill="#ffca72" d="M5 11h14v4H5Z"/><path d="M8 6h6M8 8h6"/>'],
  ['そこ', '<path fill="#89d596" d="M2 17h20v4H2Z"/><path fill="#fa4463" d="M12 18 6 10V6l3-3h6l3 3v4Z"/><circle fill="#fff" cx="12" cy="8" r="2.5"/>'],
]);
export function picture(word) {
  if (symbols.has(word)) return `<svg class="pic symbol" viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges" stroke="#282044">${symbols.get(word)}</svg>`;
  const i = icons.indexOf(word);
  if (i < 0) return '';
  return `<span aria-hidden="true" class="pic" style="background-position:${i % 4 * 100 / 3}% ${Math.floor(i / 4) * 100 / 3}%"></span>`;
}

export function petals() {
  return `<div class="bloom" aria-hidden="true">${Array.from({length: 17}, (_,i) =>
    `<i style="left:${(i * 37) % 100}%;animation-delay:-${i * 1.73}s;animation-duration:${5 + i % 5}s"></i>`).join('')}</div>`;
}
