// Un cuidado del minino con evidencia completa también su tarea equivalente de la rutina.
import {BASE,ensure,complete} from './model.js?v=131';
import {times} from './needs.js?v=131';
export const LINKS={eat:'Comer',drink:'Tomar agua',bath:'Cuidar mi piel',walk:'Pasear',play:'Estirarme',sleep:'Dormir'};
const OWN={agua:'drink',piel:'bath'};
export const linkOf=(s,t)=>BASE.some(b=>b.id===t.id)?OWN[t.id]:(s.routines||[]).find(r=>r.id===t.routine)?.care;
const moment=t=>{const m=Number(t.slice(0,2))*60+Number(t.slice(3));return m<660?'Mañana':m<1080?'Tarde':'Noche'};
// Comer y el skincare se hacen varias veces: cuenta la del mismo momento del día.
export function link(s,date,id){
 const m=/^care-([a-z]+)(?:-(\d+))?$/.exec(id||'');if(!m||!Object.hasOwn(LINKS,m[1]))return [];
 const kind=m[1],at=kind==='eat'||kind==='bath'?times(s,kind)[Number(m[2]||0)]:null,when=at&&moment(at);
 const hit=ensure(s,date).tasks.filter(t=>!t.done&&linkOf(s,t)===kind&&(!when||t.period===when));
 for(const t of hit)complete(s,date,t.id,true);
 return hit;
}
