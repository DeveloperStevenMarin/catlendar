import {icons} from './icons.js?v=100';
import {kittenArt} from './kittens.js?v=100';
import {care,careTask} from './treasures.js?v=100';
import {toys} from './careicons.js?v=100';
import {games} from './games.js?v=100';
import {log} from './diary.js?v=100';
import {ensure,key} from './model.js?v=100';
export const bedtime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s.bedtime)?s.bedtime:'22:30';
let caredAt=0;
export const justCared=(now=Date.now())=>now-caredAt<20000;
// score es la mejor racha del minijuego; null cuando se hizo el cuidado sin jugar.
export function saveCare(s,kind,today=key(),score=null){
 if(!s.pet||!Object.hasOwn(care,kind))return;
 const d=ensure(s,today);
 d.care={...d.care,[kind]:true,last:kind,asleep:kind==='sleep'};
 caredAt=Date.now();
 if(today===key())(s.cared??={})[kind]=new Date().toISOString();
 const t=careTask(d,kind);
 if(kind==='sleep'&&!t.done)t.title='Prepararme para dormir a las '+bedtime(s);
 const e=log(d,'care-'+kind,{type:'care',what:kind});e.times=(e.times||0)+1;
 if(score!==null){
  const g=(s.games??={})[kind]??={times:0,best:0};g.times++;g.best=Math.max(g.best,score);
  e.best=Math.max(e.best||0,score);
 }
 return t;
}
export function bedtimeMessage(s,d,now=new Date()){
 const [h,m]=bedtime(s).split(':').map(Number);
 const remain=h*60+m-now.getHours()*60-now.getMinutes();
 if(!s.pet||d.tasks.some(t=>t.id==='care-sleep'&&t.done))return '';
 return remain<=30&&remain>=-90?`<div class="my-turn night-prompt">${toys.sleep} Tu hora de dormir es a las ${bedtime(s)}. ¿Apagamos las luces?</div>`:'';
}
// Después de cada cuidado, la tarea personal.
export function yourTurn(s,d,kind,{score=null,record=false,earned=false},esc){
 const t=careTask(d,kind),best=games[kind].best,proof=d.evidence.some(e=>e.task===t.id);
 return `<div class="your-turn"><div class="tiny">${kittenArt(s.pet.color,s.equipped,kind==='sleep',{face:kind==='sleep'?'':'Genial'})}</div>
 ${score&&best?`<p class="pill">${record?'¡Nueva marca! ':''}${score} ${best}</p>`:''}
 ${t.done?`<h2>${kind==='pet'&&earned?'Respiraron juntos':'¡Tú también te cuidaste!'}</h2><p class="done-task">${icons.check} ${esc(t.title)}${earned?' · +2 huellitas':''}</p>${earned?'':`<p>Ya tienes tus huellitas de hoy por esta tarea. Si te animas a repetirla con ${esc(s.pet.name)}, será por puro gusto.</p>`}
 <div class="turn-actions"><button class="primary" data-action="close">Volver con ${esc(s.pet.name)}</button>${proof?'':`<button class="secondary" data-action="evidence" data-id="${esc(t.id)}">${icons.photo} Guardar un recuerdo</button>`}</div>`:
 `<p class="eyebrow">AHORA TE TOCA A TI</p><h2>${esc(t.title)}</h2><p>${esc(s.pet.name)} ya está feliz. ${kind==='pet'?'Inhala en cuatro tiempos y exhala en seis, tres veces.':'Tómate '+Number(t.minutes)+(t.minutes===1?' minuto':' minutos')+' para ti y cuéntale cuando termines.'}</p>
 <div class="turn-actions"><button class="primary" data-action="care-done" data-id="${kind}">${icons.check} Ya lo hice · +2 huellitas</button><button class="secondary" data-action="close">Más tarde</button></div>`}</div>`;
}
