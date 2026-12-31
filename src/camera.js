// Las evidencias se toman en el momento: no hay opción de elegir de la galería.
import {icons} from './icons.js?v=132';
export const cameraBox=()=>`<div class="camera"><div class="lens">${icons.photo}<p>Captura este momento con tu cámara</p></div>
 <button type="button" class="lens-tool" hidden></button></div><p role="alert" class="form-error camera-error"></p>`;
// Un solo botón grande, siempre en el mismo sitio: abre la cámara, toma la foto y luego deja paso a guardar.
export const shutter=save=>`<div class="shutter"><button type="button" class="primary" data-camera="open">${icons.photo} Abrir cámara</button><button class="primary" type="submit" hidden>${save}</button></div>`;
// Con el permiso ya dado, la cámara se abre sola. Hay celulares que no dicen si lo tienen: ahí vale haberla abierto antes.
const USED='catlendar:camara';
export const opensAlone=(state,used)=>state==='granted'||state!=='denied'&&used;
const remember=yes=>{try{yes?localStorage.setItem(USED,'si'):localStorage.removeItem(USED)}catch{}};
async function allowed(){
 let state='',used=false;
 try{state=(await navigator.permissions.query({name:'camera'})).state}catch{}
 try{used=localStorage.getItem(USED)==='si'}catch{}
 return opensAlone(state,used);
}
export function camera(form,resize){
 const find=x=>form.querySelector(x),lens=find('.lens'),tool=find('.lens-tool'),problem=find('.camera-error'),main=find('.shutter [data-camera]'),save=find('.shutter [type=submit]');
 let stream=null,photo=null,facing='environment',turn=0;
 const stop=()=>{turn++;stream?.getTracks().forEach(t=>t.stop());stream=null};
 function show(step){
  form.dataset.step=step;main.hidden=step==='done';save.hidden=step!=='done';main.disabled=false;
  main.dataset.camera=step==='live'?'snap':'open';main.innerHTML=icons.photo+(step==='live'?' Tomar foto':' Abrir cámara');
  tool.hidden=step==='idle';tool.dataset.camera=step==='live'?'flip':'open';tool.textContent=step==='live'?'Girar cámara':'Repetir foto';
  // Un doble toque al tomar la foto no debe guardarla sin haberla visto.
  if(step==='done'){save.disabled=true;setTimeout(()=>save.disabled=false,600);save.scrollIntoView({block:'nearest'})}
 }
 async function open(){
  stop();const mine=turn;photo=null;problem.textContent='';
  if(!navigator.mediaDevices?.getUserMedia){problem.textContent='Este navegador no permite usar la cámara. Abre tu enlace en Chrome o Safari.';return}
  main.disabled=true;main.innerHTML=icons.photo+' Abriendo cámara…';
  try{
   const next=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:1280}}});
   if(mine!==turn||!form.isConnected){next.getTracks().forEach(t=>t.stop());return}
   remember(true);stream=next;const video=document.createElement('video');video.playsInline=true;video.muted=true;video.srcObject=stream;video.classList.toggle('mirror',facing==='user');
   lens.replaceChildren(video);await video.play();if(mine===turn)show('live');
  }catch(e){
   if(e.name==='NotAllowedError')remember(false);
   if(mine!==turn)return;stop();show('idle');
   problem.textContent=e.name==='NotAllowedError'?'Necesito permiso para usar la cámara. Actívalo en los ajustes del navegador y vuelve a intentar.':e.name==='NotFoundError'?'No encontré una cámara en este dispositivo.':'No se pudo abrir la cámara. Cierra otras apps que la usen y vuelve a intentar.';
  }
 }
 async function snap(){
  const video=lens.querySelector('video');if(!video?.videoWidth||main.disabled)return;
  main.disabled=true;
  const c=document.createElement('canvas');c.width=video.videoWidth;c.height=video.videoHeight;
  // La cámara delantera se ve como un espejo: la foto se guarda igual a como se vio.
  const x=c.getContext('2d');if(video.classList.contains('mirror')){x.translate(c.width,0);x.scale(-1,1)}x.drawImage(video,0,0);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));stop();if(!blob)return show('idle');
  try{photo=await resize(blob)}catch(e){problem.textContent=e.message;return show('idle')}
  const img=new Image();img.alt='Foto recién tomada';img.src=photo;lens.replaceChildren(img);show('done');
 }
 form.dataset.step='idle';
 form.addEventListener('click',e=>{const k=e.target.closest('[data-camera]')?.dataset.camera;if(k==='open')open();if(k==='snap')snap();if(k==='flip'){facing=facing==='user'?'environment':'user';open()}});
 const start=turn;allowed().then(yes=>{if(yes&&turn===start&&form.isConnected)open()});
 return {get photo(){return photo},stop};
}
