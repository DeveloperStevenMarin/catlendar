// Fotos en IndexedDB: se ven sin conexión y esperan aquí hasta subir a la nube.
let opening;
const db = () => opening ??= new Promise((ok, no) => {
  const r = indexedDB.open('catlendar', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'key' });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => { opening = null; no(r.error); };
});
async function run(mode, action) {
  const d = await db();
  return new Promise((ok, no) => {
    const tx = d.transaction('photos', mode), req = action(tx.objectStore('photos'));
    tx.oncomplete = () => ok(req?.result); tx.onerror = tx.onabort = () => no(tx.error);
  });
}
const range = prefix => IDBKeyRange.bound(prefix, `${prefix}\uffff`);
export const photos = {
  put: (key, blob, pending) => run('readwrite', s => s.put({ key, blob, pending })),
  get: key => run('readonly', s => s.get(key)),
  remove: key => run('readwrite', s => s.delete(key)),
  list: prefix => run('readonly', s => s.getAll(range(prefix))),
  clear: prefix => run('readwrite', s => s.delete(range(prefix))),
};

// Reduce la foto y quita sus datos ocultos (como la ubicación) al volver a dibujarla.
export async function shrink(file, max = 1400) {
  let bitmap;
  try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { throw new Error('No pude abrir esa foto. Prueba con una JPG o PNG.'); }
  const k = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bitmap.width * k)); c.height = Math.max(1, Math.round(bitmap.height * k));
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bitmap, 0, 0, c.width, c.height); bitmap.close();
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.82));
  if (!blob) throw new Error('No pude preparar esa foto.');
  return blob;
}
