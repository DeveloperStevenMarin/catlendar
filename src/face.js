// La carita del minino adoptado como icono y pantalla de inicio.
import {kittenArt} from './kittens.js?v=115';
import {isMine} from './design.js?v=115';
export const COATS=['orange','gray','cream','midnight','spots','pink'];
export const FACE='catlendar:carita',SHELF='catlendar-icono',MADE='./gatito.webmanifest';
// kind: maskable deja aire para que Android recorte en círculo; any lleva esquinas redondeadas; bare es solo la carita.
export function badge(id,kind='any',size=512){
 const side=kind==='maskable'?350:kind==='apple'?232:kind==='bare'?224:252,x=110-side/2,y=74-side/2,r=kind==='any'?side*.22:0;
 const art=kittenArt(id,{},false,{bust:true}).replace(/<svg [^>]*>/,'<g stroke-linecap="round" stroke-linejoin="round">').replace(/<\/svg>\s*$/,'</g>');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${x} ${y} ${side} ${side}"><defs><linearGradient id="fondo" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#ffe5d2"/><stop offset="1" stop-color="#f6b694"/></linearGradient></defs>${kind==='bare'?'':`<rect x="${x}" y="${y}" width="${side}" height="${side}" rx="${r}" fill="url(#fondo)"/>`}${art}</svg>`;
}
export async function png(id,kind,size){
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(badge(id,kind,size));await img.decode();
 const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(img,0,0,size,size);return c.toDataURL('image/png');
}
export const manifestFor=(any,maskable,up='./')=>({id:'./',name:'Catlendar',short_name:'Catlendar',description:'Pequeñas patitas, grandes pasos.',lang:'es',start_url:up,scope:up,display:'standalone',background_color:'#faf5ee',theme_color:'#faf5ee',icons:[...any,...maskable]});
const setLink=(rel,href,type)=>{let l=document.querySelector(`link[rel="${rel}"]`);if(!l){l=document.createElement('link');l.rel=rel;document.head.append(l)}if(type)l.type=type;if(l.getAttribute('href')!==href)l.setAttribute('href',href)};
const mark=id=>[...id].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7).toString(36);
const controlled=()=>navigator.serviceWorker?.controller?Promise.resolve(true):new Promise(r=>{if(!navigator.serviceWorker)return r(false);navigator.serviceWorker.addEventListener('controllerchange',()=>r(true),{once:true});setTimeout(()=>r(false),8000)});
let worn=null;
// Los seis gatitos de la casa ya tienen sus iconos publicados. El creado a mano se dibuja en el celular y no sale de él hasta instalar.
export async function wear(id,apple){
 id||='orange';if(id===worn)return;worn=id;
 const mine=isMine(id),coat=COATS.includes(id)?id:'orange';
 try{
  const face=await png(id,'bare',256);if(worn!==id)return;
  try{localStorage.setItem(FACE,face)}catch{}
  setLink('icon',await png(id,'any',64),'image/png');
  if(apple)return setLink('apple-touch-icon',mine?await png(id,'apple',180):`./src/pwa/${coat}-180.png`);
  if(!mine)return setLink('manifest',`./src/pwa/${coat}.webmanifest`);
  const shelf=await caches.open(SHELF),tag=mark(id),old=await shelf.match(MADE);
  if(old?.headers.get('x-gatito')!==tag){
   const icon=async kind=>({src:await png(id,kind,512),sizes:'512x512',type:'image/png',purpose:kind});
   const body=JSON.stringify(manifestFor([await icon('any')],[await icon('maskable')]));
   await shelf.put(MADE,new Response(body,{headers:{'content-type':'application/manifest+json','x-gatito':tag}}));
  }
  const ready=await controlled();if(worn!==id)return;
  setLink('manifest',ready?MADE+'?g='+tag:'./src/pwa/orange.webmanifest');
 }catch{if(!apple&&!document.querySelector('link[rel=manifest]'))setLink('manifest',`./src/pwa/${coat}.webmanifest`)}
}
// Quita la pantalla de inicio cuando la app ya está dibujada, sin que parpadee.
export function curtain(){
 const el=document.getElementById('splash');if(!el)return;
 setTimeout(()=>{el.classList.add('bye');setTimeout(()=>el.remove(),350)},Math.max(0,1100-performance.now()));
}
