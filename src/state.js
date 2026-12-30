// Modelo de datos (versión 2). Todo se guarda como documentos pequeños:
//   "profile"        → nombre, minino, metas y microtareas
//   "day:AAAA-MM-DD" → lo que pasó ese día
// Las colecciones son objetos por id (no arreglos) para poder combinar cambios de dos dispositivos.
export const MOODS = ['Genial', 'Bien', 'Neutral', 'Triste', 'Difícil'];
export const MOMENTS = ['morning', 'afternoon', 'evening'];
export const CARES = ['food', 'play', 'brush', 'cuddle', 'nest'];

const pad = n => String(n).padStart(2, '0');
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = key => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const validDate = key => typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key) && dateKey(fromKey(key)) === key;
export const addDays = (key, n) => { const d = fromKey(key); d.setDate(d.getDate() + n); return dateKey(d); };
export const dayId = key => `day:${key}`;
export const momentOf = (date = new Date()) => date.getHours() < 12 ? 'morning' : date.getHours() < 18 ? 'afternoon' : 'evening';
export function monthDays(year, month) {
  const offset = (new Date(year, month, 1, 12).getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => new Date(year, month, 1 - offset + i, 12));
}

const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
export const newProfile = () => ({ name: '', theme: 'light', cat: null, goals: {} });
export const newDay = () => ({ done: {}, care: {}, tasks: {}, evidence: {}, total: 0, mood: null, note: '' });
function fill(empty, data) {
  const out = { ...(isObj(data) ? data : {}) };
  for (const [k, v] of Object.entries(empty)) if (out[k] === undefined || (isObj(v) && !isObj(out[k]))) out[k] = v;
  return out;
}
export const asProfile = data => fill(newProfile(), data);
export const asDay = data => {
  const d = fill(newDay(), data);
  if (typeof d.note !== 'string') d.note = '';
  return d;
};

export const sortedGoals = profile => Object.entries(profile.goals)
  .map(([id, g]) => ({ ...g, id }))
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || (a.id < b.id ? -1 : 1));
export const activeGoals = profile => sortedGoals(profile).filter(g => !g.achievedAt);

// Con 7 microtareas hay una por día de la semana (empieza el lunes); con otra cantidad, van rotando.
export function taskFor(goal, key) {
  const list = goal.tasks?.length ? goal.tasks : [goal.title];
  const date = fromKey(key);
  if (list.length === 7) return list[(date.getDay() + 6) % 7];
  return list[Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5) % list.length];
}

export const doneCount = day => Object.keys(day.done).length;
export const pawsOf = day => doneCount(day) + Object.keys(day.care).length + Object.values(day.tasks).filter(t => t.done).length;
export const isPerfect = day => day.total > 0 && doneCount(day) >= day.total;

export function summary(days, today) {
  let paws = 0, perfect = 0, active = 0; const perGoal = {};
  for (const d of Object.values(days)) {
    const p = pawsOf(d); paws += p; if (p) active++; if (isPerfect(d)) perfect++;
    for (const id of Object.keys(d.done)) perGoal[id] = (perGoal[id] ?? 0) + 1;
  }
  let streak = 0, key = days[today] && pawsOf(days[today]) ? today : addDays(today, -1);
  while (days[key] && pawsOf(days[key])) { streak++; key = addDays(key, -1); }
  return { paws, perfect, active, streak, perGoal };
}

export const STAGES = [[0, 'Bebé minino'], [40, 'Minino curioso'], [150, 'Gatito aventurero'], [400, 'Gran felino'], [1000, 'Leyenda gatuna']];
export function stageOf(paws) {
  const i = STAGES.findLastIndex(([min]) => paws >= min);
  return { index: i, name: STAGES[i][1], from: STAGES[i][0], next: STAGES[i + 1]?.[0] ?? null };
}
export const WEARS = [['none', 'Al natural', 0], ['bow', 'Lacito', 15], ['scarf', 'Bufanda', 50], ['beret', 'Boina', 100], ['glasses', 'Gafas de sol', 180], ['crown', 'Corona', 300]];
// Cada meta trae un objeto al cuarto. Los primeros llegan pronto y luego casi uno por día.
export const decorAt = index => index + 2;

// Igualdad que no depende del orden de las claves (jsonb las reordena).
export function same(a, b) {
  if (a === b) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (!isObj(a) || !isObj(b)) return false;
  const ka = Object.keys(a).filter(k => a[k] !== undefined), kb = Object.keys(b).filter(k => b[k] !== undefined);
  return ka.length === kb.length && ka.every(k => same(a[k], b[k]));
}

// Combina lo local con lo remoto sabiendo de dónde partieron ambos (base).
export function merge3(base, local, remote, key = '') {
  if (same(local, base)) return remote;
  if (same(remote, base) || same(local, remote)) return local;
  if (isObj(local) && isObj(remote)) {
    const b = isObj(base) ? base : {}, out = {};
    for (const k of new Set([...Object.keys(remote), ...Object.keys(local)])) {
      const v = merge3(b[k], local[k], remote[k], k);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (local === undefined || local === null) return remote;
  if (remote === undefined || remote === null) return local;
  if (key === 'note' && local && remote) {
    if (local.includes(remote)) return local;
    if (remote.includes(local)) return remote;
    return `${remote}\n\n${local}`;
  }
  return local;
}

// Convierte los datos de la primera versión de la app, sin perder nada.
export function migrateV1(old) {
  if (!isObj(old) || old.version !== 1) return null;
  const docs = {}, profile = newProfile(), titles = {};
  if (old.theme === 'dark') profile.theme = 'dark';
  (Array.isArray(old.habits) ? old.habits : []).forEach((h, i) => {
    titles[h.id] = h.title;
    profile.goals[`h-${h.id}`] = { order: 50 + i, title: h.title, tasks: [h.title], care: CARES[i % 5], moment: 'afternoon' };
  });
  docs.profile = profile;
  for (const [key, d] of Object.entries(isObj(old.days) ? old.days : {})) {
    if (!validDate(key) || !isObj(d)) continue;
    const day = newDay();
    for (const id of d.doneHabits ?? []) day.done[`h-${id}`] = { title: titles[id] ?? 'Hábito anterior' };
    (d.tasks ?? []).forEach((t, i) => { day.tasks[t.id] = { title: t.title, done: !!t.done, order: i }; });
    if (MOODS.includes(d.mood)) day.mood = d.mood;
    if (typeof d.note === 'string') day.note = d.note;
    if (pawsOf(day) || day.note || day.mood || Object.keys(day.tasks).length) docs[dayId(key)] = day;
  }
  return docs;
}
