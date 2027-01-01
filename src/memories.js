import {icons} from './icons.js?v=134';
import {careIcons} from './careicons.js?v=134';
import {care} from './treasures.js?v=134';
import {games} from './games.js?v=134';
import {counts} from './model.js?v=134';
import {moods,MOOD_TASK} from './moods.js?v=134';
const hour=at=>at?new Intl.DateTimeFormat('es-CO',{hour:'numeric',minute:'2-digit'}).format(new Date(at)):'';
const EVENTS={adopt:e=>[icons.cat,'Adoptaste a '+e.what],friend:e=>[icons.cat,e.what+' llegó a la familia'],buy:e=>[icons.shop,'Nuevo en la casita: '+e.what],disc:e=>[icons.spark,'Nuevo disco: '+e.what],upgrade:e=>[icons.home,'Estrenaron '+String(e.what).replace('Altillo','Ático')],stage:e=>[icons.crown,'Etapa lograda: '+e.what],close:e=>[icons.moon,'Cierre de la semana'+(e.what?': '+e.what:'')],clean:e=>[icons.spark,'La casita quedó reluciente'],game:e=>[icons.gift,'Juego nuevo: '+e.what],play:e=>[icons.yarn,'Jugaron a '+e.what],medal:e=>[icons.crown,'Medalla: '+e.what]};
const row=(icon,text,at,more='')=>`<li>${icon}<span>${text}${more?`<small>${more}</small>`:''}</span><time>${hour(at)}</time></li>`;
const group=(title,rows)=>rows.length?`<details open><summary>${title} · ${rows.length}</summary><ul class="memory-list">${rows.join('')}</ul></details>`:'';
export function memory(s,k,{esc,evidence}){
 const d=s.days[k]||{tasks:[],evidence:[],notes:''},c=counts(d),events=d.events||[];
 const tasks=d.tasks.filter(t=>t.done&&t.id!==MOOD_TASK).concat(events.filter(e=>e.type==='again').map(e=>({title:e.what,doneAt:e.at}))).sort((a,b)=>(a.doneAt||'').localeCompare(b.doneAt||'')).map(t=>row(icons.paw,(t.group?esc(t.group)+' · ':'')+esc(t.title),t.doneAt));
 // Los días anteriores a esta versión no tienen registro, solo la marca del cuidado.
 const cared=Object.keys(care).filter(x=>d.care?.[x]).map(x=>{const e=events.find(e=>e.id==='care-'+x);return row(careIcons[x],care[x].title,e?.at,[e?.times>1?e.times+' veces':'',e?.best&&games[x].best?e.best+' '+games[x].best:'',e?.game&&games[e.game]?.title].filter(Boolean).join(' · '))});
 const habits=(s.habits||[]).filter(h=>h.logs[k]).map(h=>{const l=h.logs[k];return row(l.value==='win'?icons.leaf:icons.heart,esc(h.title),l.at,l.value==='win'?'Lo lograste':'Fue un día difícil')});
 const special=events.filter(e=>EVENTS[e.type]).map(e=>{const [icon,text]=EVENTS[e.type](e);return row(icon,esc(text),e.at)});
 const any=tasks.length||cared.length||habits.length||special.length||d.evidence.length;
 return `<article class="timeline"><div class="panel-title"><h2>Línea de tiempo</h2><span class="pill">${c.done} / ${c.total}</span></div>
 ${d.evidence.length?evidence(d.evidence):''}
 ${group('Lo que logré',tasks)}${group('Con '+esc(s.pet?.name||'mi minino'),cared)}${group('Hábitos',habits)}${group('Momentos especiales',special)}
 ${any?'':'<p class="empty">Ese día no tiene otros registros.</p>'}</article>`;
}
export function totals(s,k){
 const days=s.days[k]?[s.days[k]]:[],sum=f=>days.reduce((n,d)=>n+f(d),0);
 return [['Metas cumplidas',sum(d=>d.tasks.filter(t=>t.done).length)],['Cuidados',sum(d=>Object.keys(care).filter(k=>d.care?.[k]).length)],['Evidencias',sum(d=>d.evidence.length)],['Momentos de pausa',sum(d=>moods(d).length)]];
}
