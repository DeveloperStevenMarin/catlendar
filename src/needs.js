// Qué le falta hoy al minino. Son señales para notar, nunca castigos: se van con cada cuidado.
import {bedtime} from './play.js?v=080';
export const NEEDS={
 tired:{care:'sleep',text:'Uaaah… ya tengo sueñito.'},
 hungry:{care:'eat',text:'Mi pancita está haciendo ruiditos…'},
 thirsty:{care:'drink',text:'Tengo un poquito de sed.'},
 messy:{care:'brush',text:'¿Me peinas? Amanecí despeinado.'},
 bored:{care:'play',text:'¿Jugamos un ratito?'},
 dirty:{care:'bath',text:'Creo que necesito un bañito.'}
};
export function needs(s,d,now=new Date()){
 const care=d?.care||{};if(care.asleep)return [];
 const minute=now.getHours()*60+now.getMinutes(),hour=minute/60,[h,m]=bedtime(s).split(':').map(Number),bed=h*60+m;
 const since=(minute-bed+1440)%1440,late=since>=1350||since<(300-bed+1440)%1440;
 const missing={
  tired:late&&!care.sleep,
  hungry:hour>=11&&!care.eat,
  thirsty:hour>=9&&!care.drink,
  messy:hour>=6&&!care.brush,
  bored:hour>=15&&!care.play,
  dirty:hour>=17&&!care.bath
 };
 return Object.keys(NEEDS).filter(k=>missing[k]);
}
export const look=list=>Object.fromEntries(list.map(k=>[k,true]));
