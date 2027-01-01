// Guarda la app para abrirla sin conexión. Los datos y las fotos de la nube nunca pasan por aquí.
const V='135',CACHE='catlendar-'+V;
const JS='achievements adoption arcade areas camera careicons cloud collection connect decks design diary dreams expansion face furniture games icons install kittens lines lines2 linked look memories merge model moods music needs notices objects path pick places play practice restart room scenes showcase sky songs sounds soundtest tidy treasures turntable v2 views yard'.split(' ');
const CSS='v2 room play life games showcase pick arcade'.split(' ');
const SHELL=['./','./src/cat.svg','./src/meow.wav',...JS.map(x=>`./src/${x}.js?v=${V}`),...CSS.map(x=>`./src/${x}.css?v=${V}`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(all=>Promise.all(all.filter(k=>/^catlendar-\d+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const keep=(req,res)=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{})}return res};
// La app instalada pinta la barra del celular con los colores de su ficha: se entregan los del tema elegido.
async function sheet(u,req){
 const own=u.pathname.endsWith('/gatito.webmanifest'),r=own?await caches.match('./gatito.webmanifest',{cacheName:'catlendar-icono'})||await fetch('./src/pwa/orange.webmanifest'):await caches.match(req,{cacheName:CACHE})||await fetch(req).then(x=>keep(req,x));
 try{
  const c=await (await caches.match('./barra',{cacheName:'catlendar-icono'})).text();if(!/^#[0-9a-f]{6}$/i.test(c))return r;
  const x=await r.clone().json();x.theme_color=x.background_color=c;return new Response(JSON.stringify(x),{headers:{'content-type':'application/manifest+json'}});
 }catch{return r}
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 // El icono del minino creado a mano: lo dejó aquí la app. Si falta, el de la casa.
 if(u.pathname.endsWith('.webmanifest')){e.respondWith(sheet(u,e.request));return}
 if(e.request.mode==='navigate'){
  // Primero la versión publicada; si la red falla o tarda, la guardada.
  const net=fetch(e.request).then(r=>keep('./',r)),slow=new Promise(r=>setTimeout(r,4000)).then(()=>caches.match('./',{cacheName:CACHE}));
  e.respondWith(Promise.race([net,slow.then(r=>r||net)]).catch(async()=>await caches.match('./',{cacheName:CACHE})||Response.error()));return;
 }
 e.respondWith(caches.match(e.request,{cacheName:CACHE}).then(r=>r||fetch(e.request).then(x=>keep(e.request,x))));
});
// Avisos del minino. La señal llega vacía: el texto se pide con el código privado de este celular.
const stored=k=>new Promise(ok=>{setTimeout(()=>ok(null),1500);const r=indexedDB.open('catlendar-avisos',1);r.onupgradeneeded=()=>r.result.createObjectStore('x');r.onerror=()=>ok(null);r.onsuccess=()=>{const db=r.result,q=db.transaction('x').objectStore('x').get(k);q.onsuccess=()=>{db.close();ok(q.result)};q.onerror=()=>{db.close();ok(null)}}});
// Con la app abierta maúlla ella y el aviso llega callado. Cerrada, suena el tono que tenga el celular: la web no permite elegir otro.
async function meowing(){
 const all=await self.clients.matchAll({type:'window'}),w=all.find(x=>x.visibilityState==='visible');if(!w)return false;
 return new Promise(ok=>{const c=new MessageChannel();c.port1.onmessage=e=>ok(e.data===true);setTimeout(()=>ok(false),700);w.postMessage('aviso',[c.port2])});
}
async function notice(){
 const [d,face,plan]=await Promise.all([stored('device'),stored('face'),stored('plan')]);
 // Pedir el texto también confirma que llegó. Si la red tarda, se muestra ya lo planeado y la confirmación sigue.
 const ask=async()=>{for(let i=0;i<3;i++){try{const r=await fetch(d.url+'/rest/v1/rpc/catlendar_notice',{method:'POST',keepalive:true,headers:{apikey:d.api,'Content-Type':'application/json',...(d.api.startsWith('eyJ')?{Authorization:'Bearer '+d.api}:{})},body:JSON.stringify({p_device:d.id})});if(r.ok)return await r.json()}catch{}await new Promise(r=>setTimeout(r,1500))}return null};
 const asked=ask(),near=(plan||[]).filter(x=>Math.abs(Date.now()-Date.parse(x.at))<27e5&&Date.parse(x.at)<=Date.now()+6e4).at(-1);
 const say=await Promise.race([asked,new Promise(r=>setTimeout(r,2500))])||near,silent=await meowing();
 const show=more=>self.registration.showNotification(say?.title||'Catlendar',{body:say?.body||'Tu minino te espera con un cuidado.',tag:'catlendar-cuidado',lang:'es',...more});
 // Un aviso que no se muestra puede costar el permiso en iPhone: si falla con dibujo, sale sin él.
 await show({icon:face||'./src/pwa/orange-192.png',badge:'./src/pwa/patita-96.png',renotify:true,silent}).catch(()=>show({}));
 await asked;
}
self.addEventListener('push',e=>e.waitUntil(notice()));
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async all=>{const w=all.find(x=>x.url.startsWith(self.registration.scope));if(w){w.postMessage('minino');return w.focus()}return self.clients.openWindow('./?ir=minino')}));
});
