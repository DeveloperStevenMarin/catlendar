import test from 'node:test'; import assert from 'node:assert/strict';
import { createStore, cacheKey } from '../src/store.js'; import { asDay } from '../src/state.js'; import { createCloud } from '../src/cloud.js';
import { fakeCloud, memory, fakePhotos } from './fake-cloud.js';
const ID = 'day:2026-12-30';
const device = (cloud, extra = {}) => { const storage = memory(), photos = fakePhotos(); return { storage, photos, store: createStore({ uid: cloud ? 'u' : null, cloud, photos, storage, delay: 1e8, ...extra }) }; };
const mark = (s, id) => s.update(ID, d => { const x = asDay(d); x.done[id] = { title: id }; return x; });

test('Dos dispositivos terminan con la misma historia', async () => {
  const cloud = fakeCloud(), a = device(cloud).store, b = device(cloud).store;
  mark(a, 'a'); await a.sync(); await b.sync(); assert.ok(b.get(ID).done.a);
  mark(a, 'b'); mark(b, 'c'); await a.sync(); await b.sync(); await a.sync();
  for (const s of [a, b]) { assert.deepEqual(Object.keys(s.get(ID).done).sort(), ['a', 'b', 'c']); assert.equal(await s.pending(), false); s.close(); }
});
test('Dos dispositivos crean el mismo día sin haberse visto', async () => {
  const cloud = fakeCloud(), a = device(cloud).store, b = device(cloud).store;
  mark(a, 'x'); mark(b, 'y'); await Promise.all([a.sync(), b.sync()]);
  assert.deepEqual(Object.keys(cloud.rows.get(ID).data.done).sort(), ['x', 'y']); a.close(); b.close();
});
test('Sin conexión los cambios y fotos esperan y luego suben', async () => {
  const cloud = fakeCloud(), seen = [], { store, storage, photos } = device(cloud, { onStatus: s => seen.push(s) });
  cloud.offline = true; mark(store, 'a'); await store.addPhoto('f', 'bytes'); assert.equal(await store.sync(), false); assert.equal(seen.at(-1), 'offline'); assert.equal(await store.pending(), true); store.close();
  const again = createStore({ uid: 'u', cloud, photos, storage, delay: 1e8 }); assert.ok(again.get(ID).done.a);
  cloud.offline = false; assert.equal(await again.sync(), true); assert.ok(cloud.rows.has(ID)); assert.ok(cloud.files.has('f')); assert.equal(await again.pending(), false);
  await again.removePhoto('f'); await again.sync(); assert.equal(cloud.files.size, 0); again.close();
});
test('Un cambio hecho mientras se sube no se pierde', async () => {
  const cloud = fakeCloud(), { store } = device(cloud), put = cloud.put; let once = true;
  cloud.put = async (...args) => { const r = await put(...args); if (once) { once = false; mark(store, 'tarde'); } return r; };
  mark(store, 'antes'); await store.sync(); assert.deepEqual(Object.keys(cloud.rows.get(ID).data.done).sort(), ['antes', 'tarde']); store.close();
});
test('Datos dañados: guarda copia y no los pisa', () => {
  const storage = memory(), problems = []; storage.setItem(cacheKey(null), '{roto');
  const s = createStore({ photos: fakePhotos(), storage, onProblem: p => problems.push(p) }); mark(s, 'a');
  assert.deepEqual(problems, ['damaged']); assert.ok([...storage.m].some(([k, v]) => k.includes(':copia-') && v === '{roto'));
});
test('Dos pestañas del mismo navegador no se pisan', () => {
  const storage = memory(), photos = fakePhotos(), a = createStore({ photos, storage }), b = createStore({ photos, storage });
  mark(a, 'a'); mark(b, 'b'); assert.deepEqual(Object.keys(JSON.parse(storage.getItem(cacheKey(null))).docs[ID].data.done), ['a', 'b']);
});
test('La sesión se renueva una sola vez y la clave pública no viaja como Bearer', async () => {
  const storage = memory(), calls = []; let refreshes = 0;
  const res = (status, body) => new Response(JSON.stringify(body), { status });
  const cloud = createCloud('https://x.supabase.co/', 'sb_publishable_k', { storage, fetch: async (url, o) => {
    calls.push([url, o]);
    if (url.includes('grant_type=password')) return res(200, { access_token: 'viejo', refresh_token: 'r1', expires_in: 3600, user: { id: 'u', email: 'e' } });
    if (url.includes('grant_type=refresh_token')) { refreshes++; return res(200, { access_token: 'nuevo', refresh_token: 'r2', expires_in: 3600, user: { id: 'u', email: 'e' } }); }
    return o.headers.Authorization === 'Bearer nuevo' ? res(200, []) : res(401, { message: 'JWT expired' });
  } });
  await cloud.signIn('e', 'p'); assert.equal(calls[0][1].headers.Authorization, undefined);
  await Promise.all([cloud.get('profile'), cloud.get(ID)]); assert.equal(refreshes, 1); assert.equal(cloud.session().refresh_token, 'r2');
});
