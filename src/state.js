import { items, lessons } from './data.js';
import { favorites } from './firstDay.js';
import { practiceSets } from './grammar.js';
import { restoreMemory } from './memory.js';
const saveKey = 'kotono-town:telegram-test:v1';
const defaults = () => ({ story: "home", page: 0, walkPage: 0, umbrellaPage: 0, eveningPage: 0, groceryPage: 0, examPage: 0, libraryPage: 0, sentencePage: 0, pondPage: 0, bridgePage: 0, firstDayPage: 0, speechPage: 0, questionsPage: 0, rainPage: 0, tramPage: 0, reflections: [], grammar: {}, memory: {}, furthest: 0, storyDone: false, xp: 0, yen: 120, completed: [], quests: [], unlocked: ['uniform', 'bob'], equipped: { clothing: 'uniform', hair: 'bob' } });

export function loadProgress(storage) {
  const initial = defaults();
  try {
    const saved = JSON.parse((storage ?? globalThis.localStorage).getItem(saveKey) || 'null');
    if (!saved || typeof saved !== 'object') return initial;
    for (const key of ['xp', 'yen', 'page', 'walkPage', 'umbrellaPage', 'eveningPage', 'groceryPage', 'libraryPage', 'sentencePage', 'pondPage', 'bridgePage', 'firstDayPage', 'speechPage', 'questionsPage', 'rainPage', 'tramPage', 'furthest']) if (Number.isSafeInteger(saved[key]) && saved[key] >= 0) initial[key] = saved[key];
    for (const key of ['completed', 'quests', 'unlocked']) if (Array.isArray(saved[key])) initial[key] = [...new Set([...initial[key], ...saved[key].filter(value => typeof value === 'string' && /^[a-z][a-zA-Z0-9_-]{0,47}$/.test(value))])];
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
      // The old paths had identical page numbers. Keep the bookmark and rewards.
      if ((initial.umbrellaPage >= 2 || initial.quests.includes('umbrella')) && !initial.quests.includes('park')) initial.quests.push('park');
      if (initial.groceryPage > 0 && !initial.quests.includes('grocery')) initial.quests.push('grocery');
      if (saved.picture === 0 || saved.picture === 1) initial.picture = saved.picture;
      if (saved.star === 0 || saved.star === 1) initial.star = saved.star;
      if (Array.isArray(saved.reflections)) initial.reflections = [...new Set(saved.reflections.filter(i=>Number.isInteger(i) && i>=0 && i<5))];
    } else {
      initial.page = 0;
    }
    initial.completed = initial.completed.filter(id=>lessons.some(l=>l.id===id));
    initial.unlocked = initial.unlocked.filter(id=>items.some(item=>item.id===id));
    for (const item of items) {
      if (initial.unlocked.includes(item.id) && saved.equipped?.[item.slot]===item.id) initial.equipped[item.slot]=item.id;
    }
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

export function buyOrEquip(progress, item) {
  if (!progress.unlocked.includes(item.id)) {
    if (progress.yen < item.price) return false;
    progress.yen -= item.price;
    progress.unlocked.push(item.id);
  }
  progress.equipped[item.slot] = item.id;
  return true;
}
