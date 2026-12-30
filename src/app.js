import { MOODS, MOMENTS, STAGES, WEARS, dateKey, fromKey, addDays, dayId, momentOf, monthDays, asProfile, asDay, sortedGoals, activeGoals, taskFor, doneCount, pawsOf, isPerfect, summary, stageOf, decorAt, migrateV1 } from './state.js';
import { COATS, DECOR_NAMES, catSVG, decorSVG, roomSVG } from './cat.js';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { starterGoals } from './plan.js';
import { createCloud } from './cloud.js';
import { createStore, cacheKey } from './store.js';
import { photos, shrink } from './photos.js';

const $ = id => document.getElementById(id);
const V1 = 'catlendar:v1', V1_DONE = 'catlendar:v1:usado';
const cloud = SUPABASE_URL && SUPABASE_KEY ? createCloud(SUPABASE_URL, SUPABASE_KEY) : null;
let store, status = cloud ? 'saving' : 'local', statusDetail = '';
let today = dateKey(), selected = today, month = fromKey(today), view = 'hoy', openMoment = momentOf();
let noticeTimer, bubble = '', bubbleTimer, stale = false;

const uid = () => crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const fmt = (key, opts) => new Intl.DateTimeFormat('es-CO', opts).format(fromKey(key));
const now = () => new Date().toISOString();
const pick = list => list[Math.floor(Math.random() * list.length)];
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Crea elementos; los textos siempre entran como texto, nunca como HTML.
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'svg') el.innerHTML = v; // solo dibujos propios de cat.js
    else if (k === 'width%') el.style.width = `${v}%`;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && !k.startsWith('aria')) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter(x => x !== null && x !== undefined && x !== false));
  return el;
}
const button = (label, onclick, cls = 'soft', extra = {}) => h('button', { type: 'button', class: cls, onclick, ...extra }, label);

function notice(message, ms = 4000) {
  $('notice').textContent = message; $('notice').hidden = false;
  clearTimeout(noticeTimer); noticeTimer = setTimeout(() => { $('notice').hidden = true; }, ms);
}
const profile = () => asProfile(store.get('profile'));
const dayOf = key => asDay(store.get(dayId(key)));
const editProfile = fn => store.update('profile', p => { const x = asProfile(p); fn(x); return x; });
const editDay = (key, fn) => store.update(dayId(key), d => { const x = asDay(d); fn(x); return x; });
const allDays = () => Object.fromEntries(store.ids().filter(id => id.startsWith('day:')).map(id => [id.slice(4), asDay(store.get(id))]));

// ───────── Diálogos ─────────
function openDialog(title, ...body) {
  const d = $('dialog');
  d.replaceChildren(h('div', { class: 'dialog-head' }, h('h2', { id: 'dialog-title' }, title), button('×', () => d.close(), 'icon-btn', { 'aria-label': 'Cerrar' })), ...body);
  d.setAttribute('aria-labelledby', 'dialog-title');
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  return d;
}
function ask(title, text, yes, no = 'Cancelar') {
  return new Promise(resolve => {
    let answer = false;
    const d = openDialog(title, h('p', { class: 'muted' }, text), h('div', { class: 'row end' }, button(no, () => d.close()), button(yes, () => { answer = true; d.close(); }, 'primary')));
    d.addEventListener('close', () => resolve(answer), { once: true });
  });
}
$('dialog').addEventListener('click', e => { if (e.target === $('dialog')) $('dialog').close(); });
$('dialog').addEventListener('close', () => { if (stale) render(); });

// ───────── El minino ─────────
const CARE = {
  food: ['🐟', 'Pancita', ['¡Ñam! Eso nos alimentó a los dos.', '¡Qué rico! Gracias por cuidarnos.']],
  play: ['🧶', 'Juego', ['¡Otra vez, otra vez! Qué divertido.', '¡Miau! Tienes mucha energía.']],
  brush: ['🪮', 'Brillo', ['Mira cómo brillamos.', 'Prrr… qué suavecito quedé.']],
  cuddle: ['💗', 'Mimos', ['Prrr… me gusta cuando te quieres así.', 'Mi corazoncito está contento.']],
  nest: ['🏠', 'Hogar', ['Nuestro rinconcito crece.', '¡Vamos construyendo algo lindo!']],
};
const TINY = {
  pet: ['🫶', 'Acariciar', 'y respira hondo tres veces', 'Prrr… contigo respiro tranquilo.'],
  water: ['💧', 'Darle agua', 'y tómate un vaso tú también', '¡Glu, glu! Salud para los dos.'],
  play: ['🪶', 'Jugar', 'y estírate un minuto', '¡Te atrapé! Qué buen estirón.'],
};
const MOMENT = { morning: ['☀️', 'Mañana'], afternoon: ['🌤️', 'Tarde'], evening: ['🌙', 'Noche'] };
function say(text) {
  bubble = text; clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => { bubble = ''; const b = $('bubble'); if (b) b.textContent = catLine(); }, 6000);
}
function party(big) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = $('party');
  for (let i = 0; i < (big ? 36 : 9); i++) {
    const s = h('span', {}, pick(big ? ['🐾', '💗', '✨', '🌸'] : ['🐾', '✨']));
    s.style.left = `${big ? Math.random() * 100 : 30 + Math.random() * 40}%`; s.style.animationDelay = `${Math.random() * (big ? 900 : 250)}ms`;
    s.addEventListener('animationend', () => s.remove()); box.append(s);
  }
}
function catLine() {
  const p = profile(), d = dayOf(selected), n = doneCount(d), total = activeGoals(p).length;
  if (selected > today) return 'Este día todavía no llega. ¡Soñémoslo!';
  if (selected < today) return n ? `Ese día hicimos ${plural(n, 'microtarea', 'microtareas')} juntos.` : 'Ese día descansamos. También está bien.';
  if (!n) return pick([`Hola${p.name ? `, ${p.name}` : ''}. ¿Por dónde empezamos?`, 'Una patita primero, luego la otra.']);
  if (n >= total) return '¡Día purrfecto! Ahora, una siesta juntos.';
  if (total - n <= 3) return `¡Solo ${total - n === 1 ? 'falta 1' : `faltan ${total - n}`}! Ya casi.`;
  return pick(['Vamos muy bien. Sigo aquí contigo.', 'Cada patita cuenta.', 'Me gusta caminar contigo.']);
}

// ───────── Acciones ─────────
function toggleGoal(goal, mini = false) {
  const key = selected, before = dayOf(key), p = profile(), days = allDays(), old = summary(days, today);
  if (before.done[goal.id]) {
    editDay(key, d => { delete d.done[goal.id]; }); render(); return;
  }
  editDay(key, d => { d.done[goal.id] = { title: mini ? goal.mini : taskFor(goal, key), at: now(), ...(mini ? { mini: true } : {}) }; d.total = activeGoals(p).length; });
  const after = summary(allDays(), today), index = sortedGoals(p).findIndex(g => g.id === goal.id);
  say(pick((CARE[goal.care] ?? CARE.cuddle)[2]));
  const perfect = isPerfect(dayOf(key)) && !isPerfect(before);
  party(perfect);
  const wear = WEARS.find(([, , at]) => at > old.paws && at <= after.paws);
  if (perfect) notice(`¡Día purrfecto! Completaste todas tus metas de hoy. 🌸`, 6000);
  else if (stageOf(after.paws).index > stageOf(old.paws).index) notice(`¡${p.cat.name} creció! Ahora es ${stageOf(after.paws).name}. 🎉`, 6000);
  else if (wear) notice(`¡Nuevo regalo para ${p.cat.name}: ${wear[1]}! Póntelo en "Vestir". 🎁`, 6000);
  else if (after.perGoal[goal.id] === decorAt(index) && goal.decor) notice(`Llegó ${DECOR_NAMES[goal.decor]} al cuarto por "${goal.title}". 🎁`, 6000);
  render();
}
function tinyCare(kind) {
  const first = !dayOf(today).care[kind];
  if (first) editDay(today, d => { d.care[kind] = now(); if (!d.total) d.total = activeGoals(profile()).length; });
  say(TINY[kind][3]); party(false); render();
  $(`tiny-${kind}`)?.focus();
}
function evidenceDialog(goal) {
  const key = selected, d = dayOf(key); let blob = null, busy = false;
  const preview = h('div', { class: 'preview', hidden: true }), error = h('p', { class: 'error', role: 'alert' });
  const file = h('input', { type: 'file', accept: 'image/*', id: 'ev-file', class: 'sr' });
  const text = h('textarea', { id: 'ev-text', rows: 3, maxLength: 600, placeholder: goal.evidence ? `Idea: ${goal.evidence}` : '¿Qué hiciste? ¿Cómo te sentiste?' });
  file.onchange = async () => {
    if (!file.files[0]) return;
    error.textContent = ''; save.disabled = true;
    try {
      blob = await shrink(file.files[0]);
      const img = h('img', { alt: 'Vista previa de tu foto', src: URL.createObjectURL(blob) });
      img.onload = () => URL.revokeObjectURL(img.src);
      preview.replaceChildren(img); preview.hidden = false;
    } catch (e) { blob = null; preview.hidden = true; error.textContent = e.message; }
    save.disabled = false;
  };
  const save = h('button', { type: 'submit', class: 'primary' }, 'Guardar evidencia');
  const form = h('form', { class: 'stack', onsubmit: async e => {
    e.preventDefault(); if (busy) return;
    if (!blob && !text.value.trim()) { error.textContent = 'Agrega una foto o escribe una nota.'; return; }
    busy = save.disabled = true; const id = uid();
    try { if (blob) await store.addPhoto(id, blob); }
    catch { error.textContent = 'No pude guardar la foto en este dispositivo. Libera espacio o guarda solo la nota.'; busy = save.disabled = false; return; }
    editDay(key, x => { x.evidence[id] = { goal: goal.id, title: goal.title, text: text.value.trim(), photo: !!blob, at: now() }; });
    $('dialog').close();
    if (!dayOf(key).done[goal.id]) toggleGoal(goal); else render();
    notice('Evidencia guardada. ¡Qué orgullo! 📸');
  } }, h('label', { class: 'photo-pick', htmlFor: 'ev-file' }, '📷 Elegir o tomar una foto'), file, preview, h('label', { htmlFor: 'ev-text' }, 'Una nota (opcional si hay foto)'), text, error, h('div', { class: 'row end' }, save));
  openDialog(goal.title, h('p', { class: 'muted' }, d.done[goal.id]?.title ?? taskFor(goal, key)), form);
}
function photo(id, alt) {
  const box = h('span', { class: 'photo' }, '📷');
  store.photoURL(id).then(src => box.replaceChildren(h('img', { src, alt })), () => { box.textContent = '⏳'; box.title = 'La foto aún no está disponible aquí'; });
  return box;
}
function evidenceTile(key, id, ev) {
  const label = `Evidencia de ${ev.title}, ${fmt(key, { day: 'numeric', month: 'long' })}`;
  return h('button', { type: 'button', class: 'tile', 'aria-label': label, onclick: () => {
    openDialog(ev.title, h('p', { class: 'muted' }, cap(fmt(key, { dateStyle: 'full' }))), ev.photo && h('div', { class: 'big-photo' }, photo(id, label)), ev.text && h('p', { class: 'pre' }, ev.text),
      h('div', { class: 'row end' }, button('Quitar evidencia', async () => {
        if (!await ask('¿Quitar esta evidencia?', 'Se borrará de tu historial y no se puede recuperar.', 'Sí, quitar')) return;
        editDay(key, d => { delete d.evidence[id]; });
        if (ev.photo) await store.removePhoto(id).catch(() => {});
        render();
      }, 'soft danger')));
  } }, ev.photo ? photo(id, '') : h('span', { class: 'note-tile' }, ev.text));
}

// ───────── Mi día ─────────
function scene(p, d, sum) {
  const goals = sortedGoals(p), n = doneCount(d), total = activeGoals(p).length, stage = stageOf(sum.paws), m = selected === today ? momentOf() : 'afternoon';
  const decor = goals.filter((g, i) => g.achievedAt || (sum.perGoal[g.id] ?? 0) >= decorAt(i)).map(g => g.decor);
  const mood = total && n >= total ? 'happy' : bubble ? 'happy' : m === 'evening' && n ? 'sleepy' : 'open';
  const needs = Object.keys(CARE).map(c => {
    const mine = activeGoals(p).filter(g => g.care === c), ok = mine.filter(g => d.done[g.id]).length;
    return mine.length > 0 && h('div', { class: 'need' }, h('span', {}, `${CARE[c][0]} ${CARE[c][1]}`), h('div', { class: 'bar', role: 'progressbar', 'aria-label': CARE[c][1], 'aria-valuemin': 0, 'aria-valuemax': mine.length, 'aria-valuenow': ok }, h('i', { 'width%': 100 * ok / mine.length })));
  });
  return h('section', { class: 'panel scene' },
    h('div', { class: `room${bubble ? ' joy' : ''}` },
      h('div', { svg: roomSVG({ coat: p.cat.coat, wear: p.cat.wear, mood, moment: m, decor, size: stage.index, water: !!d.care.water }) }),
      h('p', { class: 'bubble', id: 'bubble', role: 'status' }, bubble || catLine())),
    h('div', { class: 'scene-body' },
      h('div', { class: 'row between' }, h('div', {}, h('h2', {}, p.cat.name), h('p', { class: 'muted small' }, stage.next ? `${stage.name} · ${stage.next - sum.paws} huellitas para crecer` : stage.name)), button('🎀 Vestir', wearDialog)),
      h('div', { class: 'needs' }, needs),
      selected === today && h('div', { class: 'tiny' }, Object.entries(TINY).map(([k, [icon, name, hint]]) => h('button', { type: 'button', id: `tiny-${k}`, class: d.care[k] ? 'done' : '', onclick: () => tinyCare(k) }, h('b', {}, `${icon} ${name}`, d.care[k] ? ' ✓' : ''), h('small', {}, hint))))));
}
function taskCard(g, d) {
  const done = d.done[g.id], future = selected > today, evidence = Object.entries(d.evidence).filter(([, e]) => e.goal === g.id), title = done?.title ?? taskFor(g, selected);
  return h('li', { class: `task${done ? ' done' : ''}` },
    h('button', { type: 'button', class: 'paw', id: `paw-${g.id}`, disabled: future, 'aria-pressed': String(!!done), 'aria-label': `${done ? 'Desmarcar' : 'Completar'}: ${title}`, onclick: () => { toggleGoal(g); $(`paw-${g.id}`)?.focus(); } }, done ? '🐾' : ''),
    h('div', { class: 'task-body' },
      h('p', { class: 'task-goal' }, `${g.emoji ?? '🐾'} ${g.title}`),
      h('p', { class: 'task-title' }, title),
      h('div', { class: 'row wrap' },
        !done && !future && g.mini && button(`Versión mini: ${g.mini.charAt(0).toLowerCase()}${g.mini.slice(1)}`, () => toggleGoal(g, true), 'link'),
        done?.mini && h('span', { class: 'tag' }, 'Versión mini, también cuenta')),
      evidence.length > 0 && h('div', { class: 'tiles' }, evidence.map(([id, e]) => evidenceTile(selected, id, e)))),
    h('div', { class: 'task-side' }, !done && g.minutes && h('span', { class: 'muted small' }, `${g.minutes} min`), !future && button('📷', () => evidenceDialog(g), 'icon-btn', { 'aria-label': `Agregar evidencia de ${g.title}`, title: 'Agregar evidencia' })));
}
function viewDay() {
  const p = profile(), d = dayOf(selected), sum = summary(allDays(), today), goals = activeGoals(p);
  // Lo ya hecho sigue visible aunque la meta se haya cumplido o quitado después.
  const shown = [...goals, ...sortedGoals(p).filter(g => g.achievedAt && d.done[g.id])], n = doneCount(d), total = goals.length;
  const groups = MOMENTS.map(m => {
    const list = shown.filter(g => (MOMENTS.includes(g.moment) ? g.moment : 'afternoon') === m), ok = list.filter(g => d.done[g.id]).length;
    if (!list.length) return null;
    const box = h('details', { class: 'moment', open: openMoment === m || selected !== today }, h('summary', {}, h('span', {}, `${MOMENT[m][0]} ${MOMENT[m][1]}`), h('span', { class: 'tag' }, ok === list.length ? '¡Listo!' : `${ok} de ${list.length}`)), h('ul', {}, list.map(g => taskCard(g, d))));
    box.addEventListener('toggle', () => { if (box.open) { openMoment = m; } else if (openMoment === m) openMoment = null; });
    return box;
  });
  const extras = Object.entries(d.tasks).sort((a, b) => (a[1].order ?? 0) - (b[1].order ?? 0));
  return [
    h('header', { class: 'top' }, h('div', {}, h('p', { class: 'eyebrow' }, fmt(selected, { weekday: 'long', day: 'numeric', month: 'long' })), h('h1', {}, selected === today ? `Hola${p.name ? `, ${p.name}` : ''}` : 'Un día en tu historia')), selected !== today && button('Volver a hoy', () => go('hoy', today), 'soft')),
    h('div', { class: 'day-grid' }, scene(p, d, sum),
      h('section', { class: 'panel' },
        h('div', { class: 'row between' }, h('h2', {}, 'Microtareas'), h('strong', { class: 'count' }, `${Math.min(n, total)} de ${total}`)),
        h('div', { class: 'bar big', role: 'progressbar', 'aria-label': 'Avance del día', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': Math.min(n, total) }, h('i', { 'width%': total ? Math.min(100, 100 * n / total) : 0 })),
        h('p', { class: 'muted small' }, 'Una por cada meta. En los días difíciles, la versión mini vale igual.'),
        groups,
        h('details', { class: 'moment', open: extras.length > 0 }, h('summary', {}, h('span', {}, '📝 Algo más para este día')),
          h('ul', { class: 'extras' }, extras.map(([id, t]) => h('li', {}, h('label', {}, h('input', { type: 'checkbox', checked: t.done, onchange: e => { const on = e.target.checked; editDay(selected, x => { if (x.tasks[id]) x.tasks[id].done = on; }); if (on) party(false); render(); } }), h('span', { class: t.done ? 'struck' : '' }, t.title)), button('×', () => { editDay(selected, x => { delete x.tasks[id]; }); render(); }, 'icon-btn', { 'aria-label': `Quitar ${t.title}` })))),
          h('form', { class: 'row', onsubmit: e => { e.preventDefault(); const input = e.target.elements.title, title = input.value.trim(); if (!title) return; editDay(selected, x => { x.tasks[uid()] = { title, done: false, order: Date.now() }; }); input.blur(); render(); $('extra')?.focus(); } }, h('input', { id: 'extra', name: 'title', maxLength: 120, placeholder: '¿Qué más quieres hacer?', 'aria-label': 'Nueva tarea' }), h('button', { type: 'submit', class: 'primary' }, 'Agregar'))))),
  ];
}
function wearDialog() {
  const p = profile(), paws = summary(allDays(), today).paws;
  const name = h('input', { id: 'cat-name', value: p.cat.name, maxLength: 20, required: true });
  openDialog(`El rincón de ${p.cat.name}`,
    h('div', { class: 'choices' }, WEARS.map(([k, label, at]) => h('button', { type: 'button', class: 'choice', disabled: paws < at, 'aria-pressed': String((p.cat.wear ?? 'none') === k), onclick: () => { editProfile(x => { x.cat.wear = k; }); render(); wearDialog(); } }, h('span', { svg: catSVG(p.cat.coat, { wear: k, mood: 'happy' }) }), h('b', {}, label), h('small', {}, paws < at ? `🔒 ${at} huellitas` : ' ')))),
    h('form', { class: 'row', onsubmit: e => { e.preventDefault(); const v = name.value.trim(); if (!v) return; editProfile(x => { x.cat.name = v; }); $('dialog').close(); render(); } }, h('label', { htmlFor: 'cat-name' }, 'Nombre'), name, h('button', { type: 'submit', class: 'primary' }, 'Guardar')),
    h('p', { class: 'muted small' }, `Llevan ${plural(paws, 'huellita', 'huellitas')} juntos${p.cat.adoptedAt ? `, desde el ${fmt(p.cat.adoptedAt, { dateStyle: 'long' })}` : ''}. ${p.cat.name} crece con ${STAGES.slice(1).map(s => s[0]).join(', ')} huellitas.`));
}

// ───────── Metas ─────────
function viewGoals() {
  const p = profile(), days = allDays(), sum = summary(days, today), goals = sortedGoals(p);
  const last = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
  return [
    h('header', { class: 'top' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Lo que estoy construyendo'), h('h1', {}, 'Mis metas')), button('+ Nueva meta', () => goalEditor(null))),
    h('div', { class: 'goals' }, goals.map((g, i) => h('button', { type: 'button', class: `panel goal${g.achievedAt ? ' achieved' : ''}`, onclick: () => goalDialog(g.id) },
      h('span', { class: `goal-art${g.achievedAt || (sum.perGoal[g.id] ?? 0) >= decorAt(i) ? '' : ' waiting'}`, svg: decorSVG(g.decor) }),
      h('span', { class: 'goal-text' }, h('b', {}, g.title), h('span', { class: 'muted small clamp' }, g.affirmation || taskFor(g, today)),
        h('span', { class: 'dots', role: 'img', 'aria-label': `${last.filter(k => days[k]?.done[g.id]).length} de los últimos 14 días` }, last.map(k => h('i', { class: days[k]?.done[g.id] ? 'on' : '' }))),
        h('span', { class: 'small' }, g.achievedAt ? '🌟 ¡Meta cumplida!' : `🐾 ${plural(sum.perGoal[g.id] ?? 0, 'día', 'días')}`))))),
  ];
}
function goalDialog(id) {
  const g = { ...profile().goals[id], id }, days = allDays();
  const ev = Object.entries(days).sort((a, b) => a[0] < b[0] ? 1 : -1).flatMap(([k, d]) => Object.entries(d.evidence).filter(([, e]) => e.goal === id).map(([eid, e]) => [k, eid, e])).slice(0, 24);
  openDialog(`${g.emoji ?? '🐾'} ${g.title}`,
    g.affirmation && h('blockquote', {}, g.affirmation),
    h('h3', {}, 'Mis evidencias'),
    ev.length ? h('div', { class: 'tiles' }, ev.map(x => evidenceTile(...x))) : h('p', { class: 'muted small' }, 'Aquí verás crecer tu álbum. Usa 📷 en cualquier microtarea.'),
    h('h3', {}, g.tasks?.length === 7 ? 'Mi semana' : 'Mis microtareas'),
    h('ul', { class: 'week' }, (g.tasks ?? []).map((t, i) => h('li', {}, g.tasks.length === 7 && h('b', {}, ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][i]), h('span', {}, t)))),
    h('div', { class: 'row end wrap' }, button('Editar', () => goalEditor(id)), button(g.achievedAt ? 'Volver a trabajar en ella' : '🌟 ¡La cumplí!', async () => {
      if (!g.achievedAt && !await ask('¿Ya cumpliste esta meta?', 'Dejará de aparecer en tu rutina y quedará como cumplida. Puedes reactivarla cuando quieras.', '¡Sí, la cumplí!', 'Todavía no')) return;
      editProfile(p => { if (g.achievedAt) delete p.goals[id].achievedAt; else p.goals[id].achievedAt = today; });
      if (!g.achievedAt) party(true);
      $('dialog').close(); render();
    }, 'primary')));
}
function goalEditor(id) {
  const g = id ? profile().goals[id] : { title: '', tasks: [], moment: 'afternoon', care: 'cuddle' };
  const field = (label, el) => h('label', { class: 'field' }, h('span', {}, label), el);
  const title = h('input', { value: g.title, maxLength: 80, required: true }), affirmation = h('textarea', { rows: 2, maxLength: 400, value: g.affirmation ?? '' }), mini = h('input', { value: g.mini ?? '', maxLength: 100 }), tasks = h('textarea', { rows: 8, maxLength: 3000, required: true, value: (g.tasks ?? []).join('\n') });
  const moment = h('select', {}, MOMENTS.map(m => h('option', { value: m, selected: g.moment === m }, MOMENT[m][1])));
  openDialog(id ? 'Editar meta' : 'Nueva meta', h('form', { class: 'stack', onsubmit: e => {
    e.preventDefault();
    const list = tasks.value.split('\n').map(s => s.trim()).filter(Boolean); if (!title.value.trim() || !list.length) { notice('Escribe un nombre y al menos una microtarea.'); return; }
    const gid = id ?? `g-${uid()}`;
    editProfile(p => { p.goals[gid] = { ...(p.goals[gid] ?? { order: 60 + Object.keys(p.goals).length, care: 'cuddle', emoji: '🌱', decor: 'plant' }), title: title.value.trim(), affirmation: affirmation.value.trim(), mini: mini.value.trim(), tasks: list, moment: moment.value }; });
    $('dialog').close(); render(); notice('Meta guardada. 🐾');
  } }, field('Meta', title), field('Mi frase, como si ya fuera realidad', affirmation), field('Momento del día', moment), field('Microtareas, una por línea (con 7, hay una para cada día desde el lunes)', tasks), field('Versión mini para días difíciles', mini), h('div', { class: 'row end' }, h('button', { type: 'submit', class: 'primary' }, 'Guardar'))));
}

// ───────── Historial ─────────
function viewHistory() {
  const days = allDays(), sum = summary(days, today), p = profile(), d = days[selected] ?? asDay(null), m = month;
  const stat = (n, label) => h('div', {}, h('strong', {}, n), h('small', {}, label));
  const done = Object.entries(d.done), ev = Object.entries(d.evidence), extras = Object.values(d.tasks).filter(t => t.done);
  const cells = monthDays(m.getFullYear(), m.getMonth()).map(date => {
    const key = dateKey(date), x = days[key], paws = x ? doneCount(x) : 0, level = !x || !pawsOf(x) ? 0 : isPerfect(x) ? 4 : Math.max(1, Math.min(3, Math.ceil(3 * paws / (x.total || 13))));
    const photosN = x ? Object.keys(x.evidence).length : 0;
    return h('button', { type: 'button', class: `day l${level}${date.getMonth() !== m.getMonth() ? ' outside' : ''}${key === today ? ' today' : ''}`, 'aria-pressed': String(key === selected), 'aria-current': key === today ? 'date' : null, 'aria-label': `${fmt(key, { dateStyle: 'full' })}, ${plural(paws, 'microtarea', 'microtareas')}${photosN ? `, ${plural(photosN, 'evidencia', 'evidencias')}` : ''}`, onclick: () => { selected = key; render(); } }, h('span', {}, date.getDate()), h('small', { 'aria-hidden': 'true' }, level === 4 ? '⭐' : photosN ? '📷' : x?.note || x?.mood ? '♡' : ''));
  });
  const move = n => { month = new Date(m.getFullYear(), m.getMonth() + n, 1, 12); render(); };
  return [
    h('header', { class: 'top' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Mira todo lo que has caminado'), h('h1', {}, 'Mi historial'))),
    h('div', { class: 'stats panel' }, stat(sum.paws, 'huellitas'), stat(sum.streak, sum.streak === 1 ? 'día seguido' : 'días seguidos'), stat(sum.perfect, sum.perfect === 1 ? 'día purrfecto' : 'días purrfectos')),
    h('div', { class: 'history-grid' },
      h('section', { class: 'panel' }, h('div', { class: 'row between' }, h('h2', {}, cap(new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(m))), h('div', { class: 'row' }, button('‹', () => move(-1), 'icon-btn', { 'aria-label': 'Mes anterior' }), button('›', () => move(1), 'icon-btn', { 'aria-label': 'Mes siguiente' }))),
        h('div', { class: 'weekdays', 'aria-hidden': 'true' }, ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => h('span', {}, x))), h('div', { class: 'calendar' }, cells),
        h('p', { class: 'muted small' }, 'Más color, más microtareas. ⭐ día purrfecto, 📷 con evidencias, ♡ con diario.')),
      h('section', { class: 'panel' }, h('h2', {}, cap(fmt(selected, { weekday: 'long', day: 'numeric', month: 'long' }))),
        !done.length && !ev.length && !extras.length && !d.note && !d.mood && h('p', { class: 'muted' }, selected > today ? 'Este día aún no llega.' : 'Sin registros este día. Descansar también cuenta.'),
        ev.length > 0 && h('div', { class: 'tiles' }, ev.map(([id, e]) => evidenceTile(selected, id, e))),
        done.length + extras.length > 0 && h('ul', { class: 'log' }, done.map(([id, x]) => h('li', {}, h('span', {}, p.goals[id]?.emoji ?? '🐾'), h('span', {}, x.title, x.mini && h('small', { class: 'muted' }, ' (mini)')))), extras.map(t => h('li', {}, h('span', {}, '📝'), h('span', {}, t.title)))),
        d.mood && h('p', {}, `${FACES[MOODS.indexOf(d.mood)] ?? ''} Me sentí: ${d.mood.toLowerCase()}`), d.note && h('p', { class: 'pre journal-quote' }, d.note),
        h('div', { class: 'row wrap' }, button(selected > today ? 'Planear este día' : 'Abrir las microtareas', () => go('hoy')), selected <= today && button('Abrir el diario', () => go('diario'))))),
  ];
}

// ───────── Diario ─────────
const FACES = ['😸', '😺', '😐', '😿', '🙀'];
let noteTimer = null, flushNote = () => {};
function viewJournal() {
  const key = selected, d = dayOf(key);
  const note = h('textarea', { id: 'note', rows: 9, maxLength: 8000, value: d.note, placeholder: 'Lo que sentí, lo que aprendí o algo que agradezco…' });
  flushNote = () => { if (noteTimer === null) return; clearTimeout(noteTimer); noteTimer = null; const v = note.value; editDay(key, x => { x.note = v; }); };
  note.oninput = () => { clearTimeout(noteTimer); noteTimer = setTimeout(() => flushNote(), 500); };
  note.onblur = () => { flushNote(); if (stale) setTimeout(() => { if (stale) render(); }, 200); };
  return [
    h('header', { class: 'top' }, h('div', {}, h('p', { class: 'eyebrow' }, fmt(key, { weekday: 'long', day: 'numeric', month: 'long' })), h('h1', {}, 'Mi diario')), key !== today && button('Volver a hoy', () => go('diario', today))),
    h('section', { class: 'panel journal' }, h('h2', {}, '¿Cómo te sientes?'),
      h('div', { class: 'moods' }, MOODS.map((m, i) => h('button', { type: 'button', 'aria-pressed': String(d.mood === m), onclick: () => { flushNote(); editDay(key, x => { x.mood = x.mood === m ? null : m; }); render(); } }, h('span', { 'aria-hidden': 'true' }, FACES[i]), m))),
      h('label', { htmlFor: 'note' }, 'Hoy quiero contar'), note, h('p', { class: 'muted small' }, 'Se guarda mientras escribes.')),
  ];
}

// ───────── Ajustes ─────────
function settings() {
  const p = profile(), name = h('input', { id: 'my-name', value: p.name, maxLength: 40 });
  openDialog('Ajustes',
    h('form', { class: 'row', onsubmit: e => { e.preventDefault(); editProfile(x => { x.name = name.value.trim(); }); $('dialog').close(); render(); } }, h('label', { htmlFor: 'my-name' }, 'Mi nombre'), name, h('button', { type: 'submit', class: 'primary' }, 'Guardar')),
    button(p.theme === 'dark' ? '☀️ Usar tema claro' : '🌙 Usar tema oscuro', () => { editProfile(x => { x.theme = x.theme === 'dark' ? 'light' : 'dark'; }); render(); settings(); }),
    cloud ? h('div', { class: 'stack' }, h('p', { class: 'muted small' }, `Cuenta: ${cloud.session()?.user.email ?? ''}`), button('Cambiar contraseña', passwordDialog), button('Cerrar sesión', signOut)) : h('p', { class: 'muted small' }, 'Por ahora tus datos se guardan solo en este dispositivo.'));
}
function passwordDialog() {
  const one = h('input', { type: 'password', autocomplete: 'new-password', minLength: 8, required: true }), two = h('input', { type: 'password', autocomplete: 'new-password', required: true }), error = h('p', { class: 'error', role: 'alert' });
  openDialog('Cambiar contraseña', h('form', { class: 'stack', onsubmit: async e => {
    e.preventDefault(); if (one.value !== two.value) { error.textContent = 'Las contraseñas no coinciden.'; return; }
    try { await cloud.changePassword(one.value); $('dialog').close(); notice('Contraseña cambiada. 🔐'); }
    catch (x) { error.textContent = x.status === 0 ? 'No hay conexión. Intenta de nuevo.' : `No se pudo cambiar: ${x.message}`; }
  } }, h('label', { class: 'field' }, h('span', {}, 'Nueva contraseña (mínimo 8 caracteres)'), one), h('label', { class: 'field' }, h('span', {}, 'Escríbela otra vez'), two), error, h('div', { class: 'row end' }, h('button', { type: 'submit', class: 'primary' }, 'Guardar'))));
}
async function signOut() {
  flushNote();
  if (await store.pending()) await store.sync();
  const left = await store.pending();
  if (left && !await ask('Hay cambios sin subir', 'No pude enviarlos a la nube. Si cierras sesión ahora, se borran de este dispositivo y se pierden.', 'Cerrar y perderlos', 'Quedarme')) return;
  if (!left && !await ask('¿Cerrar sesión?', 'Todo está guardado en la nube. Se quitará la copia de este dispositivo.', 'Cerrar sesión')) return;
  await cloud.signOut(); await store.forget().catch(() => {}); location.reload();
}

// ───────── Marco y navegación ─────────
const TABS = [['hoy', '🐾', 'Mi día'], ['metas', '🌟', 'Metas'], ['historial', '🗓️', 'Historial'], ['diario', '💌', 'Diario']];
const VIEWS = { hoy: viewDay, metas: viewGoals, historial: viewHistory, diario: viewJournal };
const STATUS = { local: '📱 Solo en este dispositivo', saving: '☁️ Guardando…', saved: '☁️ Guardado en la nube', offline: '📴 Sin conexión, se subirá al volver', error: '⚠️ Guardado aquí, falta la nube' };
function showStatus() { const el = $('status'); if (el) { el.textContent = STATUS[status] ?? ''; el.title = status === 'error' ? statusDetail : ''; } }
function go(next, key) { flushNote(); if (key) { selected = key; month = fromKey(key); } view = next; if (location.hash !== `#${next}`) history.pushState(null, '', `#${next}`); render(); scrollTo(0, 0); }
function render() {
  flushNote(); stale = false;
  const p = profile();
  document.documentElement.dataset.theme = p.theme;
  if (!p.cat) { adoption(); return; }
  const focused = document.activeElement?.id;
  $('app').replaceChildren(h('div', { class: 'shell' },
    h('aside', { class: 'sidebar' }, h('span', { class: 'brand' }, h('img', { src: './src/cat.svg', alt: '', width: 40, height: 40 }), 'catlendar'),
      h('nav', { 'aria-label': 'Secciones' }, TABS.map(([id, icon, label]) => h('a', { href: `#${id}`, id: `tab-${id}`, class: view === id ? 'active' : '', 'aria-current': view === id ? 'page' : null, onclick: e => { e.preventDefault(); go(id, id === 'hoy' ? today : undefined); } }, h('span', { 'aria-hidden': 'true' }, icon), label))),
      h('div', { class: 'side-end' }, h('span', { id: 'status', class: 'small muted', role: 'status' }), button('⚙️', settings, 'icon-btn', { 'aria-label': 'Ajustes' }))),
    h('main', {}, VIEWS[view]())));
  showStatus();
  if (focused && document.activeElement === document.body) $(focused)?.focus({ preventScroll: true });
}
// Los cambios que llegan de otro dispositivo no interrumpen lo que se está escribiendo.
function refresh() {
  const el = document.activeElement;
  if ($('dialog').open || (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) && el.type !== 'checkbox') || $('adopt')) { stale = true; return; }
  render();
}

// ───────── Adopción ─────────
function adoption(step = 0, choice = { coat: null, name: '' }) {
  const p = profile(), next = () => adoption(step + 1, choice);
  let body;
  if (step === 0) body = [h('h1', {}, `${p.name ? `${p.name}, a` : 'A'}lguien te está esperando`), h('p', { class: 'muted' }, 'Cinco mininos buscan hogar. ¿Con cuál sentiste la conexión?'),
    h('div', { class: 'choices adopt-cats' }, Object.entries(COATS).map(([k, c]) => h('button', { type: 'button', class: 'choice', 'aria-pressed': String(choice.coat === k), onclick: () => { choice.coat = k; next(); } }, h('span', { svg: catSVG(k) }), h('b', {}, c.label))))];
  else if (step === 1) {
    const input = h('input', { id: 'adopt-name', maxLength: 20, required: true, value: choice.name, autocomplete: 'off', placeholder: 'Su nombre' });
    body = [h('div', { class: 'hello', svg: catSVG(choice.coat, { mood: 'happy' }) }), h('h1', {}, '¿Cómo se va a llamar?'),
      h('form', { class: 'row', onsubmit: e => { e.preventDefault(); if (!input.value.trim()) return; choice.name = input.value.trim(); next(); } }, input, h('button', { type: 'submit', class: 'primary' }, 'Ese es')), button('Elegir otro minino', () => adoption(0, choice), 'link')];
    setTimeout(() => input.focus());
  } else body = [h('div', { class: 'hello', svg: catSVG(choice.coat, { mood: 'happy', wear: 'none' }) }), h('p', { class: 'eyebrow' }, 'Certificado de adopción'), h('h1', {}, choice.name),
    h('p', { class: 'promise' }, `Prometo cuidarme un poquito cada día. Cuando yo como bien, ${choice.name} come. Cuando yo descanso, ${choice.name} descansa. Y si un día no puedo, ${choice.name} me espera sin enojarse.`),
    h('p', { class: 'muted small' }, fmt(today, { dateStyle: 'long' })),
    button(`Adoptar a ${choice.name} 🐾`, () => { editProfile(x => { x.cat = { coat: choice.coat, name: choice.name, wear: 'none', adoptedAt: today }; }); view = 'hoy'; say(`¡Miau! Soy ${choice.name}. Ya estoy en casa.`); render(); party(true); }, 'primary large'), button('Cambiar el nombre', () => adoption(1, choice), 'link')];
  $('app').replaceChildren(h('main', { class: 'adopt panel', id: 'adopt' }, body));
}

// ───────── Entrada ─────────
function login(message = '') {
  const email = h('input', { type: 'email', autocomplete: 'username', required: true }), password = h('input', { type: 'password', autocomplete: 'current-password', required: true }), error = h('p', { class: 'error', role: 'alert' }, message), enter = h('button', { type: 'submit', class: 'primary large' }, 'Entrar');
  $('app').replaceChildren(h('main', { class: 'adopt panel' }, h('div', { class: 'hello', svg: catSVG('naranja', { mood: 'happy' }) }), h('h1', {}, 'Tu rincón privado'), h('p', { class: 'muted' }, 'Entra para seguir donde lo dejaste, desde cualquier dispositivo.'),
    h('form', { class: 'stack', onsubmit: async e => {
      e.preventDefault(); enter.disabled = true; error.textContent = '';
      try { await cloud.signIn(email.value.trim(), password.value); await start(true); }
      catch (x) { enter.disabled = false; error.textContent = x.status === 0 ? 'No hay conexión. Intenta de nuevo.' : x.status === 400 ? 'El correo o la contraseña no coinciden.' : `No se pudo entrar: ${x.message}`; }
    } }, h('label', { class: 'field' }, h('span', {}, 'Correo'), email), h('label', { class: 'field' }, h('span', {}, 'Contraseña'), password), error, enter)));
}
function oldLocalData() {
  // Lo guardado en este dispositivo antes de tener cuenta: la app actual sin nube y la primera versión.
  try {
    const v2 = localStorage.getItem(cacheKey(null));
    if (v2) return { docs: Object.fromEntries(Object.entries(JSON.parse(v2).docs).map(([k, d]) => [k, d.data])), local: true };
    const v1 = localStorage.getItem(V1);
    if (v1 && !localStorage.getItem(V1_DONE)) return { docs: migrateV1(JSON.parse(v1)) ?? {} };
  } catch { /* se deja intacto */ }
  return null;
}
const problem = kind => notice({ damaged: 'Los datos de este dispositivo estaban dañados. Guardé una copia y no se borró nada.', full: 'Este dispositivo no tiene espacio para guardar.', read: 'No pude leer los datos de este dispositivo.' }[kind], 8000);

async function start(fresh = false) {
  const user = cloud?.session()?.user;
  if (cloud && !user) { login(); return; }
  store?.close();
  store = createStore({ uid: user?.id ?? null, cloud, photos, onChange: refresh, onProblem: problem, onStatus: (s, detail = '') => {
    if (s === 'signedout') { flushNote(); store.close(); login('Tu sesión terminó. Entra de nuevo; tus cambios siguen guardados aquí.'); return; }
    status = s; statusDetail = detail; showStatus();
  } });
  if (cloud && !store.get('profile')) {
    $('app').replaceChildren(h('p', { class: 'loading' }, 'Trayendo tu historia de la nube…'));
    if (!await store.sync()) {
      if (cloud.session()) $('app').replaceChildren(h('main', { class: 'adopt panel' }, h('h1', {}, 'No pude llegar a la nube'), h('p', { class: 'muted' }, statusDetail || 'Revisa tu conexión.'), button('Intentar de nuevo', () => start(fresh), 'primary')));
      return;
    }
  }
  const old = oldLocalData();
  if (old && Object.keys(old.docs).length) {
    if (!cloud && !old.local) { store.absorb(old.docs); localStorage.setItem(V1_DONE, '1'); }
    else if (cloud && fresh && await ask('Hay datos en este dispositivo', 'Se guardaron antes de usar la nube. ¿Quieres sumarlos a esta cuenta? No se borrará nada de lo que ya tienes.', 'Sí, sumarlos', 'No')) {
      if (old.local) for (const item of await photos.list('local/').catch(() => [])) await store.addPhoto(item.key.slice(6), item.blob);
      store.absorb(old.docs);
      if (old.local) { localStorage.setItem(`${cacheKey(null)}:sumado`, localStorage.getItem(cacheKey(null))); localStorage.removeItem(cacheKey(null)); }
      localStorage.setItem(V1_DONE, '1');
    }
  }
  if (!activeGoals(profile()).length && !sortedGoals(profile()).some(g => g.achievedAt) || onlyOldHabits()) await firstPlan();
  render(); if (cloud) store.sync();
}
const onlyOldHabits = () => { const ids = Object.keys(profile().goals); return ids.length > 0 && ids.every(id => id.startsWith('h-')); };
async function firstPlan() {
  let plan = { goals: starterGoals() };
  if (['localhost', '127.0.0.1'].includes(location.hostname)) try { const r = await fetch('./private/plan.json'); if (r.ok) plan = await r.json(); } catch { /* sin plan privado */ }
  editProfile(p => { p.name ||= plan.name ?? ''; p.goals = { ...plan.goals, ...p.goals }; });
}

function checkDay() {
  const d = dateKey(); if (d === today || !store) return;
  flushNote(); const wasToday = selected === today; today = d;
  if (wasToday) { selected = d; month = fromKey(d); openMoment = momentOf(); }
  refresh();
}
const fromHash = () => { const id = location.hash.slice(1); view = VIEWS[id] ? id : 'hoy'; };
setInterval(checkDay, 30000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { flushNote(); store?.sync(); } else { checkDay(); store?.sync(); } });
addEventListener('pagehide', () => flushNote());
addEventListener('online', () => store?.sync());
addEventListener('popstate', () => { fromHash(); if (store?.get('profile')) render(); });
addEventListener('storage', e => { if (store && e.key === store.KEY && e.newValue !== null && store.reload()) refresh(); });
fromHash();
start();
