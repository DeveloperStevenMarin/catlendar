// Cliente mínimo de Supabase (Auth, base de datos y fotos) con fetch, sin dependencias.
const TABLE = 'documentos', BUCKET = 'evidencias', SESSION = 'catlendar:session';

export class CloudError extends Error {
  constructor(message, status = 0) { super(message); this.status = status; }
}

export function createCloud(url, key, { storage = localStorage, fetch: doFetch = (...a) => fetch(...a) } = {}) {
  const root = url.replace(/\/+$/, '');
  let refreshing = null, onSignedOut = () => {};
  const read = () => { try { return JSON.parse(storage.getItem(SESSION)); } catch { return null; } };
  const keep = s => {
    const session = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at ?? Math.floor(Date.now() / 1000) + s.expires_in, user: { id: s.user.id, email: s.user.email } };
    storage.setItem(SESSION, JSON.stringify(session));
    return session;
  };
  async function raw(path, { method = 'GET', headers = {}, body, token } = {}) {
    let res;
    try {
      res = await doFetch(root + path, { method, body, headers: { apikey: key, ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers } });
    } catch { throw new CloudError('Sin conexión', 0); }
    return res;
  }
  const json = { 'Content-Type': 'application/json' };
  async function fail(res) {
    let info = {}; try { info = await res.json(); } catch { /* sin detalle */ }
    throw new CloudError(info.msg ?? info.message ?? info.error_description ?? info.error ?? `Error ${res.status}`, Number(info.statusCode) || res.status);
  }
  function renew(old) {
    return refreshing ??= (async () => {
      const current = read();
      // Otra pestaña pudo renovarla primero.
      if (current && current.refresh_token !== old.refresh_token) return current;
      const res = await raw('/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: json, body: JSON.stringify({ refresh_token: old.refresh_token }) });
      if (res.ok) return keep(await res.json());
      if (res.status === 400 || res.status === 401 || res.status === 403) {
        const latest = read();
        if (latest && latest.refresh_token !== old.refresh_token) return latest;
        storage.removeItem(SESSION); onSignedOut();
        throw new CloudError('Tu sesión terminó', 401);
      }
      return fail(res);
    })().finally(() => { refreshing = null; });
  }
  async function call(path, options = {}, retry = true) {
    let s = read();
    if (!s) throw new CloudError('Tu sesión terminó', 401);
    if (s.expires_at - 60 < Date.now() / 1000) s = await renew(s);
    const res = await raw(path, { ...options, token: s.access_token });
    if (res.status === 401 && retry) { await renew(s); return call(path, options, false); }
    return res;
  }
  const object = (kind, name) => `/storage/v1/object/${kind}${BUCKET}/${read()?.user.id}/${encodeURIComponent(name)}.jpg`;

  return {
    session: read,
    set onSignedOut(fn) { onSignedOut = fn; },
    async signIn(email, password) {
      const res = await raw('/auth/v1/token?grant_type=password', { method: 'POST', headers: json, body: JSON.stringify({ email, password }) });
      if (!res.ok) return fail(res);
      return keep(await res.json());
    },
    async changePassword(password) {
      const res = await call('/auth/v1/user', { method: 'PUT', headers: json, body: JSON.stringify({ password }) });
      if (!res.ok) return fail(res);
    },
    async signOut() {
      try { await call('/auth/v1/logout?scope=local', { method: 'POST' }, false); } catch { /* se cierra aquí de todos modos */ }
      storage.removeItem(SESSION);
    },
    async pull(since) {
      const rows = [], size = 500;
      for (let offset = 0; ; offset += size) {
        const q = new URLSearchParams({ select: 'id,data,rev,updated_at', order: 'updated_at.asc,id.asc', limit: size, offset });
        if (since) q.set('updated_at', `gte.${since}`);
        const res = await call(`/rest/v1/${TABLE}?${q}`);
        if (!res.ok) return fail(res);
        const page = await res.json(); rows.push(...page);
        if (page.length < size) return rows;
      }
    },
    async get(id) {
      const res = await call(`/rest/v1/${TABLE}?${new URLSearchParams({ select: 'id,data,rev,updated_at', id: `eq.${id}` })}`);
      if (!res.ok) return fail(res);
      return (await res.json())[0] ?? null;
    },
    // Devuelve la fila guardada, o null si otro dispositivo la cambió antes.
    async put(id, data, rev) {
      const headers = { ...json, Prefer: 'return=representation' };
      const select = 'select=id,data,rev,updated_at';
      const res = rev
        ? await call(`/rest/v1/${TABLE}?${new URLSearchParams({ id: `eq.${id}`, rev: `eq.${rev}` })}&${select}`, { method: 'PATCH', headers, body: JSON.stringify({ data }) })
        : await call(`/rest/v1/${TABLE}?${select}`, { method: 'POST', headers, body: JSON.stringify({ id, data }) });
      if (res.status === 409) return null;
      if (!res.ok) return fail(res);
      return (await res.json())[0] ?? null;
    },
    async uploadPhoto(name, blob) {
      const res = await call(object('', name), { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
      if (res.ok) return;
      try { await fail(res); } catch (e) { if (e.status !== 409) throw e; } // 409: ya estaba subida
    },
    async photo(name) {
      const res = await call(object('authenticated/', name));
      return res.ok ? res.blob() : fail(res);
    },
    async deletePhoto(name) {
      const res = await call(object('', name), { method: 'DELETE' });
      if (res.ok) return;
      try { await fail(res); } catch (e) { if (e.status !== 404) throw e; }
    },
  };
}
