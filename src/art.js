const icons = ['あお','いえ','かお','こえ','すし','せかい','ちかてつ','て','ねこ','いぬ','え','うえ','あか','き','いく','いけ'];

const symbols = new Map([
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
