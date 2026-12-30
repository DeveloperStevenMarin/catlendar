import test from 'node:test'; import assert from 'node:assert/strict';
import { monthDays, dateKey, validDate, addDays, asDay, asProfile, taskFor, summary, isPerfect, merge3, same, migrateV1, stageOf, activeGoals } from '../src/state.js';
import { starterGoals } from '../src/plan.js';

test('El calendario inicia en lunes y conserva 42 fechas', () => { const d = monthDays(2026, 11); assert.equal(d.length, 42); assert.equal(d[0].getDay(), 1); assert.equal(dateKey(d[0]), '2026-11-30'); });
test('Fechas válidas, bisiestos y cambio de año', () => { assert.equal(validDate('2024-02-29'), true); assert.equal(validDate('2026-02-29'), false); assert.equal(validDate('2026-13-01'), false); assert.equal(addDays('2026-12-31', 1), '2027-01-01'); });
test('Con siete microtareas hay una por día de la semana', () => {
  const g = { tasks: ['L', 'M', 'X', 'J', 'V', 'S', 'D'] };
  assert.equal(taskFor(g, '2026-12-28'), 'L'); assert.equal(taskFor(g, '2027-01-03'), 'D');
  const three = { tasks: ['a', 'b', 'c'] }; assert.equal(new Set(['2026-12-30', '2026-12-31', '2027-01-01'].map(k => taskFor(three, k))).size, 3);
});
test('Huellitas, racha y día purrfecto', () => {
  const days = { '2026-12-28': asDay({ done: { a: {} }, total: 2 }), '2026-12-29': asDay({ done: { a: {}, b: {} }, total: 2, care: { pet: 'x' } }) };
  const s = summary(days, '2026-12-30'); assert.deepEqual([s.paws, s.streak, s.perfect, s.perGoal.a], [4, 2, 1, 2]);
  assert.equal(isPerfect(asDay(null)), false); assert.equal(stageOf(39).next, 40); assert.equal(stageOf(5000).next, null);
});
test('Combina cambios de dos dispositivos sin perder ninguno', () => {
  const base = asDay({ done: { a: { title: 'A' } }, note: 'hola' });
  const local = asDay({ done: { a: { title: 'A' }, b: { title: 'B' } }, note: 'hola' });
  const remote = asDay({ done: { c: { title: 'C' } }, note: 'hola', mood: 'Bien' });
  const m = merge3(base, local, remote);
  assert.deepEqual(Object.keys(m.done).sort(), ['b', 'c']); assert.equal(m.mood, 'Bien');
  assert.equal(merge3({ note: '' }, { note: 'uno' }, { note: 'dos' }).note, 'dos\n\nuno');
  assert.ok(same({ a: 1, b: [2] }, { b: [2], a: 1 }));
});
test('Migra los datos de la primera versión', () => {
  const docs = migrateV1({ version: 1, theme: 'dark', habits: [{ id: 'h', title: 'Leer' }], days: { '2026-12-20': { tasks: [{ id: 't', title: 'Estudiar', done: true }], doneHabits: ['h', 'x'], mood: 'Bien', note: 'nota' } } });
  assert.equal(docs.profile.theme, 'dark'); assert.equal(docs.profile.goals['h-h'].title, 'Leer');
  const d = docs['day:2026-12-20']; assert.equal(d.done['h-h'].title, 'Leer'); assert.equal(d.tasks.t.done, true); assert.equal(d.note, 'nota'); assert.equal(d.mood, 'Bien');
  assert.equal(migrateV1({ version: 9 }), null);
});
test('Las metas cumplidas salen de la rutina', () => { const p = asProfile({ goals: starterGoals() }); p.goals.comer.achievedAt = '2026-12-30'; assert.equal(activeGoals(p).length, 3); });
