const icons = ['あお','いえ','かお','こえ','すし','せかい','ちかてつ','て','ねこ','いぬ','え','うえ','あか','き','いく','いけ'];

export function picture(word) {
  const i = icons.indexOf(word);
  if (i < 0) return '';
  return `<span aria-hidden="true" class="pic" style="background-position:${i % 4 * 100 / 3}% ${Math.floor(i / 4) * 100 / 3}%"></span>`;
}

export function petals() {
  return `<div class="bloom" aria-hidden="true">${Array.from({length: 17}, (_,i) =>
    `<i style="left:${(i * 37) % 100}%;animation-delay:-${i * 1.73}s;animation-duration:${5 + i % 5}s"></i>`).join('')}</div>`;
}
