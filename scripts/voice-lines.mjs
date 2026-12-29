// Run from the repository root with Node. Include every branch, not just the default story.
globalThis.Image=class {};
const {chapters}=await import('../src/chapter.js');
const {favorites,introduction}=await import('../src/firstDay.js');
const {speechCard}=await import('../src/speech.js');
const {lessons}=await import('../src/data.js');
const lines=new Set();
function add(s) {
  if(s && /^[ぁ-ゖ。、？！ー]+$/u.test(s)) lines.add(s);
}
for(const s of 'いち に さん よん ご ろく なな はち きゅう じゅう わたしはことです なまえ すきなもの こと ゆい みお'.split(' '))add(s);
for(const l of lessons){l.kana.forEach(add);l.words.forEach(([w])=>add(w))}
for(const favorite of favorites.keys()){
 const state={favorite,grammar:{}};
 for(const m of (introduction(state,true)+speechCard(state)).matchAll(/data-listen="([^"]+)"/g))add(m[1]);
 add(favorites[favorite][0]);
 for(const c of chapters)for(const p of c.personalize?.(state)??c.pages){
  for(const s of [p.word,p.kana,p.voice,p.prompt,p.sample,p.recording,p.hear,p.answers?.[p.correct],p.answers?.[p.also],p.card?.slice(2)])add(s);
  for(const line of p.lines||[])add(line[0]);
  if(p.rule==='myLikes')for(const line of p.answersInOrder)add('ことです。'+line.replaceAll(' ','')+'。');
  for(const line of p.answersInOrder||[])add(line.replaceAll(' ','')+(line.endsWith(' か')?'？':''));
  if(p.compare){add(p.compare+'か？');add(p.compare+'。')}
  for(const text of [p.text,p.success,p.helped,p.confession,...(p.chat||[]).map(row=>row[1])]){
    for(const m of text?.matchAll(/[ぁ-ゖー]+[？！]?/gu)||[])add(m[0]);
  }
 }
}
console.log([...lines].sort().join('\n'));
