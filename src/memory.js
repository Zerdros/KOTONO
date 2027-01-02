const minute = 60_000;
const day = 1440 * minute;
const intervals = [10 * minute, day, 3 * day, 7 * day, 14 * day, 30 * day];

export function restoreMemory(saved) {
  const result = {};
  for (const [id, card] of Object.entries(saved || {})) {
    if (!/^(?:[wk]:[ぁ-ゖ]+|k:[ァ-ヶ])$/u.test(id) || !Number.isSafeInteger(card?.due) || card.due < 0 ||
        !Number.isInteger(card.level) || card.level < 0 || card.level >= intervals.length) continue;
    result[id] = { due: card.due, level: card.level, hard: card.hard === true };
  }
  return result;
}

export const cardId = ([sign, , meaning]) => (meaning ? 'w:' : 'k:') + sign;

export function introduce(progress, id, now = Date.now()) {
  progress.memory[id] ??= { level: 0, due: now + intervals[0], hard: false };
}

export function grade(progress, id, known, now = Date.now()) {
  const prior = progress.memory[id];
  if (!known) {
    progress.memory[id] = { level: 0, due: now, hard: true };
    return;
  }
  // Practising early cannot accelerate the schedule. A recovered lapse
  // needs a short check before graduating to the next day.
  if (prior?.due > now) return;
  const level = prior?.hard ? 0 : Math.min((prior?.level ?? 0) + 1, intervals.length - 1);
  progress.memory[id] = { level, due: now + intervals[level], hard: false };
}

export function dueCards(progress, entries, now = Date.now()) {
  const status = entry => progress.memory[cardId(entry)] || { due: 0 };
  return entries.filter(entry => status(entry).due <= now).sort((a,b) =>
    Number(!!status(b).hard) - Number(!!status(a).hard) || status(a).due - status(b).due);
}
