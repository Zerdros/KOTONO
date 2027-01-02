import { items, lessons } from './data.js';
import { favorites } from './firstDay.js';
import { practiceSets } from './grammar.js';
import { restoreMemory } from './memory.js';
const saveKey = 'kotono-town:telegram-test:v1';
const defaults = () => ({ story: "home", page: 0, walkPage: 0, umbrellaPage: 0, eveningPage: 0, groceryPage: 0, examPage: 0, libraryPage: 0, sentencePage: 0, pondPage: 0, bridgePage: 0, firstDayPage: 0, speechPage: 0, questionsPage: 0, rainPage: 0, tramPage: 0, bookPage: 0, mayPage: 0, lunchPage: 0, printsPage: 0, coversPage: 0, milkPage: 0, parcelPage: 0, picnicPage: 0, tanabataPage: 0, busPage: 0, shorePage: 0, matsuriPage: 0, windowPage: 0, blueKeyPage: 0, albumPage: 0, airPage: 0, arrivalPage: 0, bindingPage: 0, christmasPage: 0, newYearPage: 0, winterFirst: {}, winterGraded: [], picnicStep: 0, roofStep: 0, reflections: [], grammar: {}, memory: {}, furthest: 0, storyDone: false, xp: 0, yen: 120, completed: [], quests: [], owned: [], displayed: [] });

export function loadProgress(storage) {
  const initial = defaults();
  try {
    const saved = JSON.parse((storage ?? globalThis.localStorage).getItem(saveKey) || 'null');
    if (!saved || typeof saved !== 'object') return initial;
    for (const key of ['xp', 'yen', 'page', 'walkPage', 'umbrellaPage', 'eveningPage', 'groceryPage', 'libraryPage', 'sentencePage', 'pondPage', 'bridgePage', 'firstDayPage', 'speechPage', 'questionsPage', 'rainPage', 'tramPage', 'bookPage', 'lunchPage', 'printsPage', 'coversPage', 'milkPage', 'parcelPage', 'picnicPage', 'tanabataPage', 'busPage', 'shorePage', 'matsuriPage', 'windowPage', 'blueKeyPage', 'albumPage', 'airPage', 'arrivalPage','bindingPage', 'christmasPage', 'newYearPage', 'furthest']) if (Number.isSafeInteger(saved[key]) && saved[key] >= 0) initial[key] = saved[key];
    for (const key of ['completed', 'quests', 'owned', 'displayed']) if (Array.isArray(saved[key])) initial[key] = [...new Set([...initial[key], ...saved[key].filter(value => typeof value === 'string' && /^[a-z][a-zA-Z0-9_-]{0,47}$/.test(value))])];
    if (saved.story === 'home') {
      initial.storyDone = saved.storyDone === true;
      initial.memory = restoreMemory(saved.memory);
      if (Number.isInteger(saved.favorite) && favorites[saved.favorite]) initial.favorite = saved.favorite;
      for (const p of practiceSets(initial).flatMap(set => set.drills)) {
        const record = saved.grammar?.[p.rule];
        if (p.answersInOrder.includes(record?.phrase)) initial.grammar[p.rule] = { phrase: record.phrase, help: !!record.help };
      }
      if (Number.isSafeInteger(saved.exam?.seed) && Array.isArray(saved.exam.picks) &&
          saved.exam.picks.every(pick => Number.isInteger(pick) && pick >= 0 && pick < 4)) {
        initial.exam = { seed: saved.exam.seed, picks: saved.exam.picks.slice(0,20) };
        if (Number.isSafeInteger(saved.examPage) && saved.examPage >= 0)
          initial.examPage = Math.min(saved.examPage, initial.exam.picks.length + 1);
      }
      if (Number.isInteger(saved.may?.seed) && saved.may.seed>=0 && saved.may.seed<=0xffffffff) {
        const first=Object.fromEntries(Object.entries(saved.may.first || {}).filter(([id,v])=>
          /^[kw]:[ぁ-ん]+$/u.test(id) ? Number.isInteger(v) && v>=0 && v<4 :
          /^may[A-Za-z]+$/.test(id) && typeof v==='boolean'));
        initial.may={seed:saved.may.seed,first,bun:saved.may.bun===1?1:0};
        if (saved.may.listening) initial.may.listening=Object.fromEntries(
          Object.entries(saved.may.listening).filter(([id,v])=>/^k:[ぁ-ん]$/u.test(id) && ['heard','text'].includes(v)));
        if (Number.isSafeInteger(saved.mayPage) && saved.mayPage>=0) initial.mayPage=saved.mayPage;
      }
      // The old paths had identical page numbers. Keep the bookmark and rewards.
      if ((initial.umbrellaPage >= 2 || initial.quests.includes('umbrella')) && !initial.quests.includes('park')) initial.quests.push('park');
      if (initial.groceryPage > 0 && !initial.quests.includes('grocery')) initial.quests.push('grocery');
      if (saved.picture === 0 || saved.picture === 1) initial.picture = saved.picture;
      if (Array.isArray(saved.winterGraded)) initial.winterGraded=saved.winterGraded.filter(id=>typeof id==="string" && /^[kw]:[ぁ-ゖ]+$/.test(id));
      if (saved.winterFirst && typeof saved.winterFirst==='object') {
        initial.winterFirst=Object.fromEntries(Object.entries(saved.winterFirst)
          .filter(([id,value])=>/^(?:[kw]:[ぁ-ゖ]+|snow[A-Za-z]+|[ぁ-ゖ、。？ ]+)$/.test(id) && typeof value==='boolean'));
      }
      if (Number.isInteger(saved.roofStep) && saved.roofStep>=0 && saved.roofStep<=4) initial.roofStep=saved.roofStep;
      if (Number.isInteger(saved.picnicStep) && saved.picnicStep>=0 && saved.picnicStep<=4) initial.picnicStep=saved.picnicStep;
      for (const k of ['shopFirst','drawHome','pillow','sandalsOff','waitedForCat','meetKiosk','rehearse','showObjects','laceBoot','snowCasual','pocketPig','quayFirst','mentionShop']) if(typeof saved[k]==='boolean') initial[k]=saved[k];
      if (typeof saved.toldAya==='boolean') initial.toldAya=saved.toldAya;
      if (typeof saved.helpedHaru==='boolean') initial.helpedHaru=saved.helpedHaru;
      if (typeof saved.mathBreak === 'boolean') initial.mathBreak = saved.mathBreak;
      if (typeof saved.pudding === 'boolean') initial.pudding = saved.pudding;
      if (typeof saved.drops === 'boolean') initial.drops = saved.drops;
      if (typeof saved.sharedPage === 'boolean') initial.sharedPage = saved.sharedPage;
      if (typeof saved.walkWithMio === 'boolean') initial.walkWithMio = saved.walkWithMio;
      if (saved.star === 0 || saved.star === 1) initial.star = saved.star;
      if (Array.isArray(saved.reflections)) initial.reflections = [...new Set(saved.reflections.filter(i=>Number.isInteger(i) && i>=0 && i<5))];
    } else {
      initial.page = 0;
    }
    initial.completed = initial.completed.filter(id=>lessons.some(l=>l.id===id));
    // v1 saves contained paid outfits. The new save omits unlocked, so refund once.
    if (!Array.isArray(saved.owned) && Array.isArray(saved.unlocked)) {
      for (const [id, price] of Object.entries({cardigan:80, casual:120, ponytail:90})) {
        if (saved.unlocked.includes(id)) initial.yen += price;
      }
    }
    initial.owned = initial.owned.filter(id=>items.some(item=>item.id===id));
    initial.displayed = initial.displayed.filter(id=>initial.owned.includes(id));
  } catch { /* An unavailable or malformed save starts a new game. */ }
  return initial;
}

export function saveProgress(progress, storage) {
  try { (storage ?? globalThis.localStorage).setItem(saveKey, JSON.stringify(progress)); return true; } catch { return false; }
}

export function finishQuest(progress, id, xp = 0, yen = 0) {
  if (progress.quests.includes(id)) return false;
  progress.quests.push(id);
  progress.xp += xp;
  progress.yen += yen;
  return true;
}

export function finishLesson(progress, id) {
  if (progress.completed.includes(id)) return false;
  progress.completed.push(id);
  progress.xp += 50;
  progress.yen += 30;
  if (id === 'a') finishQuest(progress, 'lesson');
  return true;
}

export function collect(progress, id) {
  const item = items.find(entry=>entry.id===id);
  if (!item || (item.quest && !progress.quests.includes(item.quest))) return false;
  if (!progress.owned.includes(id)) {
    if (progress.yen < item.price) return false;
    progress.yen -= item.price;
    progress.owned.push(id);
  } else if (id==='candy') return false;
  if (progress.displayed.includes(id)) progress.displayed = progress.displayed.filter(key=>key!==id);
  else progress.displayed.push(id);
  return true;
}
