// Supabase de mentira para las pruebas: mismas respuestas que usa src/cloud.js.
export function fakeCloud() {
  const rows = new Map(), files = new Map(); let clock = Date.now(), offline = false;
  const stamp = () => new Date(clock += 5).toISOString();
  const check = () => { if (offline) throw Object.assign(new Error('Sin conexión'), { status: 0 }); };
  const row = r => JSON.parse(JSON.stringify(r));
  return { rows, files, set offline(v) { offline = v; },
    async pull(since) { check(); return [...rows.values()].filter(r => !since || r.updated_at >= since).sort((a, b) => a.updated_at < b.updated_at ? -1 : 1).map(row); },
    async get(id) { check(); return rows.has(id) ? row(rows.get(id)) : null; },
    async put(id, data, rev) { check(); const now = rows.get(id); if (rev ? now?.rev !== rev : now) return null; const r = { id, data: structuredClone(data), rev: (now?.rev ?? 0) + 1, updated_at: stamp() }; rows.set(id, r); return row(r); },
    async uploadPhoto(n, b) { check(); files.set(n, b); }, async photo(n) { check(); if (!files.has(n)) throw new Error('404'); return files.get(n); }, async deletePhoto(n) { check(); files.delete(n); } };
}
export function memory() { const m = new Map(); return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; }
export function fakePhotos() { const m = new Map(); return { m, put: async (key, blob, pending) => { m.set(key, { key, blob, pending }); }, get: async k => m.get(k), remove: async k => { m.delete(k); }, list: async p => [...m.values()].filter(x => x.key.startsWith(p)), clear: async p => { for (const k of [...m.keys()]) if (k.startsWith(p)) m.delete(k); } }; }
