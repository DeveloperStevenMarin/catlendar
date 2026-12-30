// Las evidencias se toman en el momento: no hay opción de elegir de la galería.
import {icons} from './icons.js?v=118';
export const cameraBox=()=>`<div class="camera"><div class="lens">${icons.photo}<p>Captura este momento con tu cámara</p></div>
 <p role="alert" class="form-error"></p><div class="actions"><button type="button" class="primary" data-camera="open">${icons.photo} Abrir cámara</button></div></div>`;
export function camera(box,resize){
 const lens=box.querySelector('.lens'),bar=box.querySelector('.actions'),problem=box.querySelector('.form-error');
 let stream=null,photo=null,facing='environment',turn=0;
 const button=(kind,text,main)=>`<button type="button" class="${main?'primary':'secondary'}" data-camera="${kind}">${text}</button>`;
 const stop=()=>{turn++;stream?.getTracks().forEach(t=>t.stop());stream=null};
 async function open(){
  stop();const mine=turn;photo=null;problem.textContent='';
  if(!navigator.mediaDevices?.getUserMedia){problem.textContent='Este navegador no permite usar la cámara. Abre tu enlace en Chrome o Safari.';return}
  try{
   const next=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:1280}}});
   if(mine!==turn||!box.isConnected){next.getTracks().forEach(t=>t.stop());return}
   stream=next;const video=document.createElement('video');video.playsInline=true;video.muted=true;video.srcObject=stream;video.classList.toggle('mirror',facing==='user');
   lens.replaceChildren(video);await video.play();bar.innerHTML=button('snap',icons.photo+' Tomar foto',true)+button('flip','Girar cámara')+button('off','Sin foto');
  }catch(e){
   if(mine!==turn)return;stop();
   problem.textContent=e.name==='NotAllowedError'?'Necesito permiso para usar la cámara. Actívalo en los ajustes del navegador y vuelve a intentar.':e.name==='NotFoundError'?'No encontré una cámara en este dispositivo.':'No se pudo abrir la cámara. Cierra otras apps que la usen y vuelve a intentar.';
  }
 }
 async function snap(){
  const video=lens.querySelector('video');if(!video?.videoWidth)return;
  const c=document.createElement('canvas');c.width=video.videoWidth;c.height=video.videoHeight;c.getContext('2d').drawImage(video,0,0);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));stop();if(!blob)return;
  try{photo=await resize(blob)}catch(e){problem.textContent=e.message;return}
  const img=new Image();img.alt='Foto recién tomada';img.src=photo;lens.replaceChildren(img);bar.innerHTML=button('open','Repetir foto');
 }
 box.addEventListener('click',e=>{const k=e.target.closest('[data-camera]')?.dataset.camera;if(k==='open')open();if(k==='snap')snap();if(k==='off'){stop();photo=null;lens.innerHTML=icons.photo+'<p>Sin foto</p>';bar.innerHTML=button('open',icons.photo+' Abrir cámara')}if(k==='flip'){facing=facing==='user'?'environment':'user';open()}});
 return {get photo(){return photo},get live(){return !!stream},stop};
}
