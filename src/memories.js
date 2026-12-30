import {icons} from './icons.js?v=118';
import {careIcons} from './careicons.js?v=118';
import {care} from './treasures.js?v=118';
import {games} from './games.js?v=118';
import {counts} from './model.js?v=118';
import {recordsOf,recordGrid,isRecord} from './carelog.js?v=118';
import {moods,moodList,MOOD_TASK} from './moods.js?v=118';
export const memoryDays=s=>[...new Set([...Object.keys(s.days),...(s.habits||[]).flatMap(h=>Object.keys(h.logs))])].sort().reverse();
const hour=at=>at?new Intl.DateTimeFormat('es-CO',{hour:'numeric',minute:'2-digit'}).format(new Date(at)):'';
const EVENTS={adopt:e=>[icons.cat,'Adoptaste a '+e.what],friend:e=>[icons.cat,e.what+' llegó a la familia'],buy:e=>[icons.shop,'Nuevo en la casita: '+e.what],disc:e=>[icons.spark,'Nuevo disco: '+e.what],upgrade:e=>[icons.home,'Estrenaron '+e.what],stage:e=>[icons.crown,'Etapa lograda: '+e.what],close:e=>[icons.moon,'Cierre de la semana'+(e.what?': '+e.what:'')],medal:e=>[icons.crown,'Medalla: '+e.what]};
const row=(icon,text,at,more='')=>`<li>${icon}<span>${text}${more?`<small>${more}</small>`:''}</span><time>${hour(at)}</time></li>`;
const group=(title,rows)=>rows.length?`<details open><summary>${title} · ${rows.length}</summary><ul class="memory-list">${rows.join('')}</ul></details>`:'';
export function memory(s,k,{esc,fmt,evidence}){
 const d=s.days[k]||{tasks:[],evidence:[],notes:''},c=counts(d),events=d.events||[];
 const tasks=d.tasks.filter(t=>t.done&&t.id!==MOOD_TASK).sort((a,b)=>(a.doneAt||'').localeCompare(b.doneAt||'')).map(t=>row(icons.paw,(t.group?esc(t.group)+' · ':'')+esc(t.title),t.doneAt));
 // Los días anteriores a esta versión no tienen registro, solo la marca del cuidado.
 const cared=Object.keys(care).filter(x=>d.care?.[x]).map(x=>{const e=events.find(e=>e.id==='care-'+x);return row(careIcons[x],care[x].title,e?.at,[e?.times>1?e.times+' veces':'',e?.best&&games[x].best?e.best+' '+games[x].best:''].filter(Boolean).join(' · '))});
 const habits=(s.habits||[]).filter(h=>h.logs[k]).map(h=>{const l=h.logs[k];return row(l.value==='win'?icons.leaf:icons.heart,esc(h.title),l.at,l.value==='win'?'Lo lograste':'Fue un día difícil')});
 const special=events.filter(e=>EVENTS[e.type]).map(e=>{const [icon,text]=EVENTS[e.type](e);return row(icon,esc(text),e.at)});
 const any=tasks.length||cared.length||habits.length||special.length||d.notes||d.evidence.length||moods(d).length;
 return `<article class="timeline"><div class="panel-title"><button data-action="open-day" data-id="${esc(k)}">${esc(fmt(k))} · ${esc(k)}</button><span class="pill">${c.done} / ${c.total}</span></div>
 ${moodList(d,esc,s.pet?.color)}${d.notes?`<blockquote>${esc(d.notes)}</blockquote>`:''}${d.evidence.some(e=>!isRecord(e))?evidence(d.evidence.filter(e=>!isRecord(e))):''}${recordGrid(recordsOf(d))}
 ${group('Lo que logré',tasks)}${group('Con '+esc(s.pet?.name||'mi minino'),cared)}${group('Hábitos',habits)}${group('Momentos especiales',special)}
 ${any?'':'<p class="empty">Un día de descanso.</p>'}</article>`;
}
export function totals(s){
 const days=Object.values(s.days),sum=f=>days.reduce((n,d)=>n+f(d),0);
 return [['Metas cumplidas',sum(d=>d.tasks.filter(t=>t.done).length)],['Cuidados',sum(d=>Object.keys(care).reduce((n,k)=>n+Math.max(d.care?.[k]?1:0,recordsOf(d).filter(e=>e.care===k).length),0))],['Evidencias',sum(d=>d.evidence.filter(e=>!isRecord(e)||e.photo).length)],['Momentos de pausa',sum(d=>moods(d).length)]];
}
