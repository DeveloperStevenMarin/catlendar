// Los cuidados se gastan con el tiempo. Son señales para notar, nunca castigos: se van al repetir cada cuidado.
import {bedtime} from './play.js?v=100';
// Minutos que dura cada cuidado. Dormir es una vez por noche.
export const LASTS={pet:30,drink:45,play:60,eat:90,brush:120,walk:150,bath:180};
export const RHYTHMS={calm:['Tranquilo',2],normal:['Normal',1],lively:['Juguetón',.5]};
export const lasts=(s,kind)=>LASTS[kind]*(RHYTHMS[s.rhythm]||RHYTHMS.normal)[1];
export const NEEDS={
 tired:{care:'sleep',text:'Uaaah… ya tengo sueñito.'},
 thirsty:{care:'drink',text:'Tengo un poquito de sed.'},
 hungry:{care:'eat',text:'Mi pancita está haciendo ruiditos…'},
 lonely:{care:'pet',text:'¿Me haces unos mimos?'},
 bored:{care:'play',text:'¿Jugamos un ratito?'},
 messy:{care:'brush',text:'¿Me peinas? Tengo nudos otra vez.'},
 restless:{care:'walk',text:'¿Salimos a dar una vuelta?'},
 dirty:{care:'bath',text:'Creo que necesito un bañito.'}
};
// Minutos que faltan para volver a necesitarlo; 0 cuando ya toca.
export function left(s,d,kind,now=new Date()){
 if(kind==='sleep')return d?.care?.sleep?1:0;
 const total=lasts(s,kind),at=Date.parse(s.cared?.[kind]??d?.events?.find(e=>e.id==='care-'+kind)?.at??'');
 // Un cuidado de hoy sin hora viene de una versión anterior.
 if(Number.isNaN(at))return 0;
 return Math.max(0,Math.min(total,total-(now-at)/60000));
}
export const energy=(s,d,kind,now)=>kind==='sleep'?left(s,d,kind,now):left(s,d,kind,now)/lasts(s,kind);
export const wait=minutes=>{const m=Math.ceil(minutes);return m<60?'En '+m+' min':'En '+Math.floor(m/60)+' h'+(m%60?' '+m%60:'')};
export function needs(s,d,now=new Date()){
 if(d?.care?.asleep)return [];
 const minute=now.getHours()*60+now.getMinutes(),[h,m]=bedtime(s).split(':').map(Number),bed=h*60+m;
 const since=(minute-bed+1440)%1440,late=since>=1350||since<(300-bed+1440)%1440;
 return Object.keys(NEEDS).filter(k=>k==='tired'?late&&!d?.care?.sleep:left(s,d,NEEDS[k].care,now)===0);
}
// Muestra pocas señales a la vez para que no parezca triste.
export const look=list=>Object.fromEntries(list.filter(k=>['tired','thirsty','hungry','messy','dirty'].includes(k)).slice(0,2).map(k=>[k,true]));
