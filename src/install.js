// Instalación como app. En iPhone el icono no comparte memoria con Safari: por eso abre con el enlace de cada persona.
import {icons} from './icons.js?v=132';
export const apple=/iP(hone|ad|od)/.test(navigator.userAgent)||/^Apple/.test(navigator.vendor||'');
export const standalone=!!globalThis.matchMedia?.('(display-mode: standalone)').matches||navigator.standalone===true;
let ask=null;
export function prepareInstall(refresh){
 // El manifiesto lo pone face.js con la carita del minino. En iPhone no hay: así el icono guarda la dirección con el enlace.
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;refresh()});
 addEventListener('appinstalled',()=>{ask=null;refresh()});
 if('serviceWorker' in navigator&&(location.protocol==='https:'||localStorage.getItem('catlendar:sw')))navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
export async function install(){if(!ask)return false;const e=ask;ask=null;e.prompt();return (await e.userChoice).outcome==='accepted'}
// La dirección del iPhone conserva el enlace para que "Agregar a inicio" lo lleve dentro.
export function keepLink(cfg){
 if(apple&&!standalone)history.replaceState(null,'','#'+(cfg.name?encodeURIComponent(cfg.name.toLowerCase())+'/':'acceso=')+cfg.token);
 navigator.storage?.persist?.().catch(()=>{});
 if(apple&&globalThis.caches)caches.open(SAFE).then(c=>c.put('./espacio',new Response(JSON.stringify(cfg)))).catch(()=>{});
}
// Respaldo: algunas versiones de iOS sí comparten esta memoria entre Safari y el icono.
const SAFE='catlendar-espacio';
export async function handed(){try{if(!apple||!standalone)return null;const c=await caches.open(SAFE),r=await c.match('./espacio'),x=r&&await r.json();return /^[a-f0-9]{64}$/.test(x?.token)?x:null}catch{return null}}
export const installPanel=()=>`<section class="panel install"><p class="eyebrow">EN TU CELULAR</p><h2>Catlendar como app</h2><p>El icono y la pantalla de inicio llevan la carita de tu minino. Si puedes, adóptalo antes de instalar.</p>${standalone?`<p>${icons.check} Ya la tienes instalada.</p>`:apple?'<p>En iPhone, abre este enlace en Safari y sigue estos pasos:</p><ol><li>Toca Compartir. Si no lo ves, toca primero los tres puntos.</li><li>Elige "Agregar a inicio".</li><li>Deja activada "Abrir como app web", si aparece, y toca Agregar.</li></ol><p>El icono abre directo tu espacio.</p>':ask?`<p>Ábrela desde tu pantalla de inicio, directo a tu espacio.</p><button class="primary" data-action="install">${icons.home} Instalar Catlendar</button>`:'<p>En Android, abre el menú de Chrome y toca "Agregar a la pantalla principal" o "Instalar app".</p>'}</section>`;
export const wantsBanner=()=>!standalone&&(!!ask||/iP(hone|ad|od)/.test(navigator.userAgent))&&localStorage.getItem('catlendar:instalar')!=='no';
