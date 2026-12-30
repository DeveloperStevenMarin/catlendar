import {icons} from './icons.js';
import {kittenArt} from './kittens.js';
import {care,careTask} from './treasures.js?v=060';
import {ensure,key} from './model.js';

export const games={
 brush:{title:'Hora del cepillo',guide:'Desliza el cepillo por el pelaje o toca tres veces.',steps:3},
 bath:{title:'Baño de burbujas',guide:'Revienta las cinco burbujas para enjuagar a tu minino.',steps:5},
 sleep:{title:'Buenas noches',guide:'Apaga las dos luces y toca la luna.',steps:3},
 walk:{title:'Un paseo al parque',guide:'Sigue las huellas hasta el árbol.',steps:5}
};
const icon=(d,c)=>`<svg class="icon" viewBox="0 0 32 32" fill="${c}" stroke="#755355" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">${d}</svg>`;
export const toys={
 brush:icon('<rect x="10" y="13" width="12" height="17" rx="5"/><rect x="6" y="2" width="20" height="18" rx="7"/><path d="M11 7v2m5-2v2m5-2v2m-10 4v2m5-2v2m5-2v2"/>','#efa5a4'),
 bath:icon('<path d="M3 16h26q0 13-13 13T3 16Z"/><path d="M9 27l-1 3m15-3 1 3"/><circle cx="10" cy="11" r="5" fill="#fdfaff"/><circle cx="21" cy="7" r="4" fill="#dceffc"/>','#86cae1'),
 sleep:icon('<path d="M21 3Q8 21 29 21A14 14 0 1 1 21 3Z"/><path d="M24 6v8m-4-4h8"/>','#ffd779'),
 walk:icon('<path d="M3 21Q20 15 21 29H3ZM12 19V8H5V3H19V14Q27 14 29 26H18M9 21l2 3m4-3 1 2"/>','#a0cca8')
};
export const bedtime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s.bedtime)?s.bedtime:'22:30';
export function saveCare(s,kind,today=key()){
 if(!s.pet||!Object.hasOwn(care,kind))return;
 const d=ensure(s,today);
 d.care={...d.care,[kind]:true,last:kind,asleep:kind==='sleep'};
 const t=careTask(d,kind);
 if(kind==='sleep'&&!t.done)t.title='Prepararme para dormir a las '+bedtime(s);
 return t;
}
export function bedtimeMessage(s,d,now=new Date()){
 const [h,m]=bedtime(s).split(':').map(Number);
 const remain=h*60+m-now.getHours()*60-now.getMinutes();
 if(!s.pet||d.tasks.some(t=>t.id==='care-sleep'&&t.done))return '';
 return remain<=30&&remain>=-90?`<div class="my-turn night-prompt">${toys.sleep} Tu hora de dormir es a las ${bedtime(s)}. ¿Apagamos las luces?</div>`:'';
}

const locations=[[20,29],[51,19],[80,34],[25,70],[74,68]];
const trail=[[13,79],[31,65],[49,76],[65,58],[84,68]];
export function playground(s,kind){
 const rules=games[kind];
 const dots=(positions,element)=>positions.map(([x,y],i)=>`<button type="button" style="left:${x}%;top:${y}%" class="target" aria-label="${kind==='bath'?'Burbuja':'Huella'} ${i+1}" data-point="${i}" ${kind==='walk'&&i?'disabled':''}>${element}</button>`).join('');
 const controls={
  brush:`<button class="comb" aria-label="Peinar" data-point="comb">${toys.brush}</button>`,
  bath:`<div class="tub"></div>${dots(locations,'')}`,
  sleep:`<button class="light left" data-point="0" aria-label="Apagar luz izquierda">${icons.spark}</button>
    <button class="light right" data-point="1" aria-label="Apagar luz derecha">${icons.spark}</button>
    <button class="luna" data-point="2" aria-label="Acostar al minino" disabled>${toys.sleep}</button>`,
  walk:`<div class="landscape"></div>${dots(trail,icons.paw)}`
 };
 return `<div class="game" data-game="${kind}"><p class="eyebrow">UN RATITO JUNTOS</p><h2>${rules.title}</h2>
 <p>${rules.guide}</p><div class="stage ${kind}"><div class="little-pet">${kittenArt(s.pet.color,s.equipped)}</div>${controls[kind]}</div>
 <progress max="${rules.steps}" value="0" aria-label="Avance"></progress><p class="counter" aria-live="polite">0 de ${rules.steps}</p>
 <button class="secondary" data-action="quick-care" data-id="${kind}">Hacer el cuidado sin jugar</button></div>`;
}
export function startGame(el,finish){
 const kind=el.dataset.game,rules=games[kind],stage=el.querySelector('.stage');
 let n=0;
 function point(b){
  if(n===rules.steps||!b||b.disabled||b.classList.contains('gone'))return;
  if(kind!=='brush'){b.disabled=true;b.classList.add('gone')}
  n++;
  el.querySelector('progress').value=n;
  el.querySelector('.counter').textContent=n+' de '+rules.steps;
  if(kind==='sleep'){
   stage.style.backgroundColor=['','#776f9e','#3c406c','#282c51'][n];
   if(n===2)el.querySelector('.luna').disabled=false;
  }
  if(kind==='walk'){
   const cat=el.querySelector('.little-pet');
   cat.style.left=trail[n-1][0]+'%';cat.style.top=(trail[n-1][1]-24)+'%';
   const next=el.querySelector('[data-point="'+n+'"]');
   if(next)next.disabled=false;
  }
  if(kind==='brush'){
   b.style.left=[66,33,68,50][n]+'%'; b.style.top=[47,58,38,70][n]+'%';
  }
  if(n===rules.steps){
   stage.classList.add('happy');
   el.querySelector('.counter').textContent='¡Listo! Ahora te toca a ti, Angie.';
   setTimeout(()=>{if(el.isConnected&&el.closest('dialog')?.open)finish(kind)},650);
  }
 }
 let dragged=false;
 el.addEventListener('click',e=>{if(!dragged||!e.detail)point(e.target.closest('[data-point]'))});
 if(kind==='brush'){
  const b=el.querySelector('.comb');let start=null;
  stage.addEventListener('pointerdown',e=>{
   dragged=false;
   start=[e.clientX,e.clientY];(e.target.closest('.comb')||stage).setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
   if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>47){
    dragged=true;point(b);start=[e.clientX,e.clientY];
   }
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,()=>start=null);
 }
}

let muted=false,clip;
try{muted=localStorage.getItem('catlendar:quiet')==='1'}catch{}
export function soundLabel(){return muted?'Activar sonido':'Silenciar'}
export function meow(){
 if(muted)return;
 clip??=new Audio(new URL('./meow.wav',import.meta.url).href);
 clip.volume=.48;clip.currentTime=0;clip.play().catch(()=>{});
}
export function toggleSound(){
 muted=!muted;
 try{localStorage.setItem('catlendar:quiet',muted?'1':'0')}catch{}
 if(muted)clip?.pause();else meow();
}

