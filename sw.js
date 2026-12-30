// Guarda la app para abrirla sin conexión. Los datos y las fotos de la nube nunca pasan por aquí.
const V='115',CACHE='catlendar-'+V;
const JS='achievements adoption camera careicons cloud collection connect design diary expansion face furniture games icons install kittens lines lines2 look memories merge model moods music needs path play practice restart room songs sounds soundtest treasures turntable v2'.split(' ');
const CSS='v2 room play life games'.split(' ');
const SHELL=['./','./src/cat.svg','./src/meow.wav',...JS.map(x=>`./src/${x}.js?v=${V}`),...CSS.map(x=>`./src/${x}.css?v=${V}`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(all=>Promise.all(all.filter(k=>/^catlendar-\d+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const keep=(req,res)=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{})}return res};
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 // El icono del minino creado a mano: lo dejó aquí la app. Si falta, el de la casa.
 if(u.pathname.endsWith('/gatito.webmanifest')){e.respondWith(caches.match('./gatito.webmanifest',{cacheName:'catlendar-icono'}).then(r=>r||fetch('./src/pwa/orange.webmanifest')));return}
 if(e.request.mode==='navigate'){
  // Primero la versión publicada; si la red falla o tarda, la guardada.
  const net=fetch(e.request).then(r=>keep('./',r)),slow=new Promise(r=>setTimeout(r,4000)).then(()=>caches.match('./',{cacheName:CACHE}));
  e.respondWith(Promise.race([net,slow.then(r=>r||net)]).catch(async()=>await caches.match('./',{cacheName:CACHE})||Response.error()));return;
 }
 e.respondWith(caches.match(e.request,{cacheName:CACHE}).then(r=>r||fetch(e.request).then(x=>keep(e.request,x))));
});
