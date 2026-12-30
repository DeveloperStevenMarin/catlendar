// Guarda primero en el dispositivo y luego en la nube. Si no hay conexión, los cambios esperan.
import { merge3, same } from './state.js';
const clone = x => x === undefined || x === null ? null : JSON.parse(JSON.stringify(x));
const empty = () => ({ version: 2, docs: {}, base: {}, cursor: null, photoDeletes: [] });
export const cacheKey = uid => `catlendar:v2:${uid ?? 'local'}`;

export function createStore({ uid = null, cloud = null, photos, storage = localStorage, onChange = () => {}, onStatus = () => {}, onProblem = () => {}, delay = 800 }) {
  const KEY = cacheKey(uid), prefix = `${uid ?? 'local'}/`;
  let cache = empty(), rawSeen = null, timer, running = null, again = false, closed = false;
  const urls = new Map();

  function load() {
    let raw;
    try { raw = storage.getItem(KEY); } catch { onProblem('read'); return false; }
    if (raw === rawSeen) return false;
    rawSeen = raw;
    if (raw === null) { cache = empty(); return true; }
    try {
      const c = JSON.parse(raw);
      if (c?.version !== 2 || typeof c.docs !== 'object' || typeof c.base !== 'object') throw new Error('formato');
      cache = { ...empty(), ...c };
    } catch {
      // Nunca se pisa algo dañado sin dejar copia.
      try { storage.setItem(`${KEY}:copia-${Date.now()}`, raw); } catch { /* sin espacio */ }
      cache = empty(); onProblem('damaged');
    }
    return true;
  }
  function save() {
    try { rawSeen = JSON.stringify(cache); storage.setItem(KEY, rawSeen); return true; }
    catch { onProblem('full'); return false; }
  }
  const dirty = () => Object.keys(cache.base).length > 0 || cache.photoDeletes.length > 0;
  function schedule(ms = delay) { if (cloud && !closed) { clearTimeout(timer); timer = setTimeout(sync, ms); } }

  function receive(row) {
    const mine = cache.docs[row.id];
    if (mine?.rev >= row.rev) return false;
    if (row.id in cache.base) {
      const merged = merge3(cache.base[row.id], mine.data, row.data);
      cache.docs[row.id] = { data: merged, rev: row.rev };
      if (same(merged, row.data)) delete cache.base[row.id]; else cache.base[row.id] = row.data;
    } else cache.docs[row.id] = { data: row.data, rev: row.rev };
    return true;
  }
  async function pushDoc(id) {
    for (let tries = 0; tries < 5; tries++) {
      load();
      if (!(id in cache.base)) return;
      const { data, rev } = cache.docs[id], sent = clone(data);
      const row = await cloud.put(id, sent, rev);
      load();
      if (row) {
        const now = cache.docs[id];
        cache.docs[id] = { data: now.data, rev: row.rev };
        if (same(now.data, sent)) delete cache.base[id]; else cache.base[id] = sent;
        save(); return;
      }
      const remote = await cloud.get(id);
      load();
      if (remote) receive(remote); else cache.docs[id].rev = 0;
      save(); onChange();
    }
    throw new Error('No se pudieron combinar los cambios');
  }
  async function round() {
    const waiting = (await photos.list(prefix)).filter(p => p.pending);
    for (const p of waiting) { await cloud.uploadPhoto(p.key.slice(prefix.length), p.blob); if (await photos.get(p.key)) await photos.put(p.key, p.blob, false); }
    load();
    for (const name of [...cache.photoDeletes]) {
      await cloud.deletePhoto(name); load();
      cache.photoDeletes = cache.photoDeletes.filter(n => n !== name); save();
    }
    // El margen cubre guardados que terminaron casi al mismo tiempo.
    const since = cache.cursor && new Date(Date.parse(cache.cursor) - 10000).toISOString();
    const rows = await cloud.pull(since);
    load();
    let changed = false;
    for (const row of rows) changed = receive(row) || changed;
    if (rows.length) cache.cursor = rows.at(-1).updated_at;
    save(); if (changed) onChange();
    for (const id of Object.keys(cache.base)) await pushDoc(id);
  }
  function sync() {
    if (!cloud || closed) return Promise.resolve(false);
    if (running) { again = true; return running; }
    clearTimeout(timer); onStatus('saving');
    return running = (async () => {
      try {
        do { again = false; await round(); } while (again);
        onStatus('saved'); return true;
      } catch (e) {
        if (closed) return false;
        onStatus(e.status === 401 ? 'signedout' : e.status === 0 ? 'offline' : 'error', e.message);
        if (e.status !== 401) { clearTimeout(timer); timer = setTimeout(sync, 20000); }
        return false;
      } finally { running = null; }
    })();
  }

  load();
  return {
    get: id => cache.docs[id]?.data,
    ids: () => Object.keys(cache.docs),
    dump: () => Object.fromEntries(Object.entries(cache.docs).map(([id, d]) => [id, clone(d.data)])),
    update(id, change) {
      load();
      const before = cache.docs[id]?.data ?? null, next = change(clone(before));
      if (same(before, next)) return true;
      if (cloud && !(id in cache.base)) cache.base[id] = clone(before);
      cache.docs[id] = { data: next, rev: cache.docs[id]?.rev ?? 0 };
      const ok = save();
      if (cloud) { onStatus('saving'); if (running) again = true; schedule(); }
      return ok;
    },
    // Suma datos que ya estaban en el dispositivo, sin borrar los de la cuenta.
    absorb(docs) { for (const [id, data] of Object.entries(docs)) this.update(id, now => now ? merge3(null, now, data) : data); },
    async addPhoto(name, blob) { await photos.put(prefix + name, blob, !!cloud); },
    async removePhoto(name) {
      await photos.remove(prefix + name);
      if (urls.has(name)) { URL.revokeObjectURL(urls.get(name)); urls.delete(name); }
      if (cloud) { load(); cache.photoDeletes.push(name); save(); schedule(); }
    },
    async photoURL(name) {
      if (urls.has(name)) return urls.get(name);
      let blob = (await photos.get(prefix + name).catch(() => null))?.blob;
      if (!blob && cloud) { blob = await cloud.photo(name); photos.put(prefix + name, blob, false).catch(() => {}); }
      if (!blob) throw new Error('Foto no disponible');
      if (!urls.has(name)) urls.set(name, URL.createObjectURL(blob));
      return urls.get(name);
    },
    async pending() { load(); return dirty() || (await photos.list(prefix)).some(p => p.pending); },
    reload: () => load(),
    sync,
    async forget() { closed = true; clearTimeout(timer); storage.removeItem(KEY); rawSeen = null; cache = empty(); await photos.clear(prefix); },
    close() { closed = true; clearTimeout(timer); },
    KEY,
  };
}
