const icons = ['あお','いえ','かお','こえ','すし','せかい','ちかてつ','て','ねこ','いぬ','え','うえ','あか','き','いく','いけ'];

const clockFace = hour => '<circle cx="12" cy="12" r="10" fill="#ffffdd"/><path fill="none" stroke-width="2" d="M12 4v8l'+(hour===5?'3 5':'0 6')+'"/>';
const symbols = new Map([
  ['ごじ',clockFace(5)],['ろくじ',clockFace(6)],
  ['いきます','<path fill="#9ce5df" d="M2 5h17l3 7v7H2Z"/><path fill="#fff" d="M4 7h6v5H4ZM13 7h5l2 5h-7Z"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>'],
  ['ほんとう','<path fill="#ffd26b" d="M2 3h20v14H10l-6 5v-5H2Z"/><path fill="none" stroke-width="2" d="M9 8q0-5 5-2t-2 5v2m0 1v2"/>'],
  ['ちいさい','<path fill="#90dbff" d="M2 3h11v18H2Z"/><path fill="#ffb935" d="M17 16h5v5h-5Z"/><path d="M19 5v8l-3-3m3 3 3-3"/>'],
  ['しゃしん','<path fill="#fff2c8" d="M2 3h20v18H2Z"/><path fill="#7dd9ff" d="M4 5h16v12H4Z"/><path fill="#60ab68" d="M4 17l6-8 4 5 3-3 3 6Z"/>'],
  ['おちゃ','<path fill="#a2e3fb" d="M3 9h18l-3 12H6Z"/><ellipse fill="#aed94a" cx="12" cy="9" rx="9" ry="3"/><path d="M9 5V1m6 4V2"/>'],
  ['じゃあね','<path fill="#ffd6a2" d="M7 21l-5-9 2-1 4 3V4h3v6-8h3v8-6h3v7-4h3v10l-4 4Z"/><path d="M2 8V4h3"/>'],
  ['またあした','<path fill="#fff" d="M2 4h20v17H2Z"/><path fill="#f9738f" d="M2 4h20v5H2Z"/><path fill="#ffcb52" d="M6 17h12l-3-5H9Z"/>'],
  ['いただきます','<ellipse cx="12" cy="10" rx="9" ry="6" fill="#fff"/><path fill="#fa7a61" d="M2 11h20l-6 10H8Z"/>'],
  ['ごちそうさま','<ellipse cx="12" cy="13" rx="10" ry="7" fill="#cfefff"/><ellipse cx="12" cy="13" rx="6" ry="4" fill="white"/><path d="M3 5l18 3M3 2l18 3"/>'],
  ['かきます','<path fill="white" d="M2 6h16v16H2Z"/><path fill="#ffc437" d="M7 17l1-5L18 2l4 4-10 10Z"/>'],
  ['よみます','<path fill="#fff1ba" d="M1 4l11 3 11-3v14l-11 3-11-3ZM12 7v14M4 9l5 1M15 10l5-1"/>'],
  ['ただいま','<path fill="#ffe5ab" d="M4 10h16v12H4Z"/><path fill="#f17471" d="M1 11L12 1l11 10Z"/><path fill="#855946" d="M10 14h6v8h-6Z"/>'],
  ['おかえり','<path fill="#ffe1a0" d="M3 2h18v20H3Z"/><path fill="#f46183" d="M5 7h5v2h4V7h5v5l-7 6-7-6Z"/>'],
  ['えんぴつ','<path fill="#ffd561" d="M2 22l2-7L17 2l5 5L9 20Z"/><path fill="#f67a97" d="M14 5l3-3 5 5-3 3Z"/><path fill="#ffe2c1" d="M4 15l5 5-7 2Z"/>'],
  ['さんぽ','<path fill="#71c7fb" d="M2 9h6v4h4l4 4h6v4H2Z"/><path fill="#86c46c" d="M16 1l-5 9h10Z"/><path d="M16 10v5M3 18h18"/>'],
  ['かばん','<path stroke-width="2" fill="none" d="M7 9V3h10v6"/><path fill="#bc7848" d="M2 7h20v14H2Z"/><path fill="#ffb663" d="M2 7h20v7H2Z"/><path fill="#ffdd69" d="M10 12h4v5h-4Z"/>'],
  ['べんとう','<path fill="#ed6965" d="M1 4h22v16H1Z"/><path fill="#fffbed" d="M3 6h10v12H3Z"/><circle cx="8" cy="12" r="2" fill="#ed4848"/><path fill="#ffe366" d="M14 6h7v6h-7Z"/><path fill="#84c566" d="M14 13h7v5h-7Z"/>'],
  ['すみません','<path fill="#fff5c9" d="M2 2h20v15H11l-5 5v-5H2Z"/><path fill="#fa665c" d="M10 5h4l-1 6h-2Zm1 8h2v2h-2Z"/>'],
  ['だれ','<circle cx="9" cy="8" r="5" fill="#ffc795"/><path fill="#79bdff" d="M2 22v-6h3v-2h8v2h3v6Z"/><path fill="none" stroke-width="2" d="M16 6V3h6v5h-3v4m0 2v2"/>'],
  ['どこ','<path fill="#ff777a" d="M4 5h3V2h10v3h3v9l-8 9-8-9Z"/><circle fill="#fff" cx="12" cy="10" r="4"/>'],
  ['どうぞ','<path fill="#81cef3" d="M2 3h12v17H2Z"/><path fill="#ffe88a" d="M10 10h7V6l6 6-6 6v-4h-7Z"/>'],
  ['どうも','<path fill="#fff6cb" d="M1 3h22v14h-6v5l-6-5H1Z"/><path fill="#ed6192" d="M6 6h4v2h4V6h4v4l-6 5-6-5Z"/>'],
  ['みず','<path fill="#51c7fc" d="M11 1h2v4h2v3h2v3h2v3h1v4h-2v2h-3v2H9v-2H6v-2H4v-5h2v-3h2V7h2V4h1Z"/><path fill="none" stroke="#fff" stroke-width="2" d="M8 16v-3h2"/>'],
  ['ちず','<path fill="#ffefbb" d="M1 5l7-3 8 3 7-3v17l-7 3-8-3-7 3Z"/><path fill="#9ad481" d="M8 2l8 3v17l-8-3Z"/><path fill="none" stroke="#4489ee" stroke-width="2" d="M2 14h5l4-4 5 5h6"/><path stroke="#dd344d" stroke-width="2" d="M17 6l4 4m0-4-4 4"/>'],
  ['かぜ','<path fill="none" stroke="#398fb5" stroke-width="2" d="M2 8h12V3h-4v2M5 12h17V7h-4v2M1 16h15v5h-5v-2"/><path fill="#96dc72" d="M3 2h4v4H3Z"/>'],
  ['すごい','<path fill="#ffd13a" d="M12 1l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/><path fill="#fff" d="M11 8h2v5h-2Zm0 7h2v2h-2Z"/>'],
  ['いいね','<path fill="#fee0b1" d="M6 10h3l4-8h3v7h6v5l-3 7H6Z"/><path fill="#ed6f93" d="M2 9h5v13H2Z"/><path stroke="#f8a243" stroke-width="2" d="M6 2v4M3 4h6"/>'],
  ['かぎ','<path fill="#ffc85a" d="M2 5h3V2h7v3h3v7h-3v2H9v2H7v2h3v3H3v-8H2Z"/><path fill="#fff6da" d="M6 6h5v4H6Z"/>'],
  ['ごはん','<path fill="#fffaf0" d="M2 12V8h3V5h4V3h6v2h4v3h3v4Z"/><path fill="#61bfdb" d="M2 11h20v4h-2v3h-4v3H8v-3H4v-3H2Z"/><path stroke="#fff" d="M4 14h16"/>'],
  ['たまご','<path fill="#fff5ce" d="M3 11h2V7h2V4h3V2h4v2h3v3h2v4h2v6h-2v3h-4v2H9v-2H5v-3H3Z"/><circle fill="#ffb02c" cx="12" cy="14" r="5"/>'],
  ['りんご','<path fill="#83d765" d="M12 7V3h4V1h5v4h-4v2Z"/><path d="M12 10V5L9 2" fill="none" stroke-width="2"/><path fill="#f45357" d="M2 10h2V7h6v1h4V7h6v3h2v7h-2v3h-2v2h-5v-1h-2v1H6v-2H4v-3H2Z"/><path stroke="white" stroke-width="2" d="M6 14v-3h3"/>'],
  ['ごめんね','<path fill="#ffbfaa" d="M4 8h16v10h-3v3H7v-3H4Z"/><path fill="#684561" d="M3 14V7h3V4h3V2h6v2h3v3h3v7h-5v-3h-2v3Z"/><path d="M7 16h3m4 0h3"/><path fill="#65c6ea" d="M2 3v5h3V6Z"/>'],
  ['ありがとう','<path fill="#fff3cf" d="M1 3h22v15H11l-5 4v-4H1Z"/><path fill="#fd697d" d="M6 7h4v2h4V7h4v4l-6 5-6-5Z"/>'],
  ['ほん','<path fill="#fdf2d2" d="M2 4h7l3 2 3-2h7v16h-7l-3 2-3-2H2Z"/><path fill="none" d="M12 6v16M4 8h5M4 11h5M15 8h5M15 11h5M15 14h5"/>'],
  ['わたし','<circle fill="#ffcc9a" cx="12" cy="8" r="6"/><path fill="#df6082" d="M3 22v-4l5-4 4 4 4-4 5 4v4Z"/><path fill="#41345e" d="M6 9V4l4-3h5l4 4v5l-4-5-3 2V5Z"/><path d="M10 8v2m5-2v2"/>'],
  ['そら','<circle fill="#ffbf48" cx="16" cy="8" r="6"/><path fill="#fff" d="M2 19v-5h3v-4h3V8h5v3h3v3h4v5Z"/>'],
  ['とり','<path fill="#ffb043" d="m18 7 5 2-5 2Z"/><path fill="#71c7fb" d="M2 12h9V6h3V4h5v11h-3v3H7v-2H4Z"/><path d="M9 18v4m5-4v4M8 12h6v2H8z"/><circle cx="16" cy="8" r="1"/>'],
  ['はる','<path fill="#6ccc82" d="M12 22V12m0 9L3 15h6Zm0-3 5-5h5Z"/><path fill="#ff86ad" d="M8 5V2h7v3h4v6h-4v3H8v-3H4V5Z"/><circle fill="#ffe767" cx="12" cy="8" r="2"/>'],
  ['あれ','<path fill="#e45472" d="M16 3h6v6h-6Z"/><path fill="#ffde88" d="M2 15h5l7-7 2 2-4 5h3v5H9v2H2Z"/>'],
  ['しろ','<path fill="#6562a3" d="M2 2h20v20H2Z"/><path fill="#fff" d="M6 6h12v12H6Z"/>'],
  ['はい','<path fill="#72dbb7" d="M5 2h14v3h3v14h-3v3H5v-3H2V5h3Z"/><path fill="none" stroke="#fff" stroke-width="3" d="M6 12l4 4 8-9"/>'],
  ['すき','<path fill="#fa6484" d="M2 6h2V4h6v2h4V4h6v2h2v7h-2v2h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-2H2Z"/><path stroke="white" d="M5 10V7h3"/>'],
  ['です','<path fill="#a0ebdc" d="M2 3h20v14H10l-5 5v-5H2Z"/><path d="M6 9h2v2H6zm5 0h2v2h-2zm5 0h2v2h-2z"/>'],
  ['やま','<path fill="#59aa82" d="M1 21 12 3l11 18Z"/><path fill="#fffdf3" d="M7 11l5-8 5 8-3-1-2 3-2-3Z"/>'],
  ['ゆめ','<path fill="#c59def" d="M5 16l-3-3v-3l3-3h2l2-4h6l3 4h2l2 3v3l-3 3Z"/><path fill="#ffed89" d="M12 5l1 3h4l-3 2 1 4-3-2-3 2 1-4-3-2h4Z"/><circle fill="#fff" cx="7" cy="19" r="2"/><circle cx="3" cy="22" r="1"/>'],
  ['ゆき','<path fill="none" stroke="#396caa" stroke-width="2" d="M12 1v22M2 6l20 12M2 18 22 6M8 3l4 4 4-4M8 21l4-4 4 4M3 11l4-2-1-5M21 13l-4 2 1 5M3 13l4 2-1 5M21 11l-4-2 1-5"/>'],
  ['よこ','<path fill="#ffb05d" d="M14 4h8v16h-8Z"/><path fill="#ea5273" d="M2 10h5V7l5 5-5 5v-3H2Z"/>'],
  ['なまえ','<path fill="#fffaf4" d="M2 5h20v15H2Z"/><path fill="#f983ad" d="M2 5h20v4H2Z"/><circle fill="#99c3f1" cx="7" cy="14" r="3"/><path stroke-width="2" d="M12 13h7m-7 3h5"/>'],
  ['やすみ','<path fill="#ffc758" d="M4 17h16l-2-5V8l-3-4H9L6 8v4Zm5 1h6v2l-3 2-3-2Z"/><path d="M2 5l2-3m18 3-2-3M1 10V7m22 3V7" stroke-width="2"/>'],
  ['まち','<path fill="#ffe5ae" d="M2 9h10v12H2zm11-4h8v16h-8Z"/><path fill="#fe7960" d="M1 9l5-6h2l5 6Zm11-4V2h10v3Z"/><path fill="#71cbe6" d="M5 12h4v3H5zm10-4h4v3h-4zm0 6h4v3h-4z"/><path fill="#965474" d="M6 17h3v4H6Z"/>'],
  ['うみ','<circle fill="#ffd45b" cx="16" cy="7" r="4"/><path fill="#42a6f7" d="M1 11l5-2 6 3 6-2 5 2v9H1Z"/><path stroke="white" fill="none" stroke-width="2" d="M2 15l4-1 6 2 6-2 4 2M5 19h4m4 0h6"/>'],
  ['みみ','<path fill="#ffb38b" d="M6 11V6l4-4h6l4 4v6l-5 5-1 4-5 1-3-4Z"/><path fill="none" stroke-width="2" d="M9 10V8l2-2h4l2 3-5 5v3h-2"/>'],
  ['むし','<path d="M6 3l5 5m7-5-5 5M3 8l4 4-4 6m18-10-4 4 4 6M2 13h20" stroke-width="2"/><circle fill="#342544" cx="12" cy="8" r="4"/><ellipse fill="#ff5c55" cx="12" cy="14" rx="7" ry="8"/><path d="M12 7v15M8 11v3m8-3v3m-7 2v2m6-2v2" stroke-width="2"/>'],
  ['め','<path fill="white" d="M1 12l6-6h10l6 6-6 6H7Z"/><circle fill="#64c8be" cx="12" cy="12" r="6"/><circle fill="#271c46" cx="12" cy="12" r="3"/><path stroke="white" stroke-width="2" d="M10 9v2"/>'],
  ['くも','<path fill="#fffdf3" d="M4 19l-3-3v-4l4-3h2V6l3-3h5l3 3v4h2l3 3v3l-3 3Z"/><path stroke="#87c2ed" stroke-width="2" d="M5 17h14"/>'],
  ['はな','<path fill="#50be82" d="M11 21V10h2v6l3-3h5v3l-8 5Zm0-2-7-2v-4h3l4 3Z"/><path fill="#ff83a6" d="M9 4V2h6v3h4v5h-3v4h-5v-2H7V9H4V5h5Z"/><path fill="#ffd46a" d="M10 6h4v4h-4Z"/>'],
  ['はし','<path fill="#6ecbff" d="M1 17h22v4H1Z"/><path fill="#d85352" d="M2 13h3v-3h3V8h8v2h3v3h3v5h-4v-3h-3v-2H9v2H6v3H2Z"/><path fill="none" stroke-width="1.5" d="M3 13V6m6 3V3m6 6V3m6 10V6M2 8l7-3h6l7 3"/>'],
  ['ひと','<path fill="#5370d9" d="M4 21v-6l4-3h8l4 3v6Z"/><path fill="#ffcea0" d="M7 5h10v6l-3 3h-4l-3-3Z"/><path fill="#75434c" d="M6 9V5l3-3h6l3 3v4l-4-4-3 2H8v2Z"/><path d="M10 8v2m4-2v2"/>'],
  ['ふね','<path fill="#5ed1ed" d="M1 19h22v3H1Z"/><path fill="#ff9165" d="M2 14h20l-4 5H6Z"/><path fill="#fffdf3" d="M12 14V2L4 12h8Z"/><path fill="#ff6289" d="M14 4v8h6Z"/>'],
  ['へい','<path fill="#8f6350" d="M1 8h22v3H1Zm0 7h22v3H1Z"/><path fill="#fff5df" d="M3 21V6l2-3 2 3v15Zm7 0V6l2-3 2 3v15Zm7 0V6l2-3 2 3v15Z"/>'],
  ['ほし','<path fill="#408ce7" d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/><path stroke="#bfeeff" stroke-width="2" d="M12 7v3l-4 1"/>'],
  ['つくえ','<path fill="#cb8053" d="M4 10h16v11h-2v-8H6v8H4Z"/><path fill="#ffd38d" d="M2 7h20v4H2Z"/><path fill="#479d85" d="M5 7V3h7v4Z"/>'],
  ['さかな','<path fill="#63b3ee" d="M2 7l5 4Q16 2 22 12Q16 22 7 13l-5 4Z"/><circle cx="17" cy="11" r="1"/><path fill="#c6f6ff" d="M11 12h4l-3 3Z"/>'],
  ['たこ','<path fill="#ff806c" d="M6 13V8Q12-2 18 8v5l4 4-2 2-4-3v5h-3l-1-5-2 5H7l1-5-5 3-1-3Z"/><path stroke-width="2" d="M9 10v2m6-2v2"/>'],
  ['いか','<path fill="#fff5ed" d="M12 2l8 9h-3v4H7v-4H4Z"/><path d="M9 11v2m6-2v2M8 15l-3 5m6-5-1 6m4-6 2 6m1-6 3 4"/>'],
  ['かに','<path fill="#ff8255" d="M5 12Q12 6 19 12v5H5Z M5 13L1 8l2-4 2 4 2-3v5ZM19 13l4-5-2-4-2 4-2-3v5Z"/><path d="M9 9V7m6 2V7M5 14l-4 2m5 1-3 3m16-6 4 2m-5 1 3 3"/>'],
  ['かい','<path fill="#ffb5a7" d="M8 20 2 11V7l5-3h10l5 3v4l-6 9Z"/><path stroke="#b65c69" d="M6 8l4 11m2-13v13m6-11-4 11"/>'],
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

// scenes.webp is a 2×2 sheet. Crop a single cell before scaling to the
// viewport, even when the answer panel leaves only a narrow strip of space.
export function sceneFrame(cell, focus='xMidYMid', decor='') {
  const x = (cell % 2) * 768;
  const y = Math.floor(cell / 2) * 512;
  return `<svg class="scene-frame" viewBox="${x} ${y} 768 512" preserveAspectRatio="${focus} slice" aria-hidden="true">
    <image href="./assets/scenes.webp" width="1536" height="1024"/>
    ${decor ? `<g transform="translate(${x} ${y})">${decor}</g>` : ''}
  </svg>`;
}
