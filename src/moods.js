import {key,ensure,complete} from './model.js?v=070';
import {icons} from './icons.js?v=070';
export const MOODS=['Genial','Bien','Neutral','Triste','Difícil'];
export const MOOD_TASK='animo';
const TINT=['#ffcf7a','#f8bd92','#d9cdbf','#a9c3e6','#c3aedb'];
const FACE=['<path d="M8 13q2-3 4 0m4 0q2-3 4 0M9 17q5 6 10 0Z" fill="#fff6e6"/>','<path d="M10 12v1m8-1v1M10 17q4 4 8 0"/>','<path d="M10 12v1m8-1v1M11 18h6"/>','<path d="M10 13v1m8-1v1M10 20q4-4 8 0"/><path d="M20 15q-3 4 0 5t0-5" fill="#7fb4e8" stroke="none"/>','<path d="M8 12l4 2-4 1m12-3-4 2 4 1M10 20q2-3 4-1t4-1"/>'];
export const face=mood=>{const i=MOODS.indexOf(mood);return i<0?'':`<svg class="mood-face" viewBox="0 0 28 28" fill="none" stroke="#5a3f3a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13 4 4 10 7Q14 6 18 7L24 4V13Q28 25 14 25Q0 25 4 13Z" fill="${TINT[i]}"/>${FACE[i]}</svg>`};
// Los días anteriores a esta versión guardaban un solo ánimo.
export const moods=d=>d?.moods??(d?.mood?[{id:'previo',mood:d.mood,at:null}]:[]);
export function saveMood(s,k,mood,at=k===key()?new Date().toISOString():null){
 if(!MOODS.includes(mood))return null;
 const d=ensure(s,k);
 d.moods=[...moods(d),{id:crypto.randomUUID(),mood,at}];d.mood=mood;
 if(!d.tasks.some(t=>t.id===MOOD_TASK))d.tasks.unshift({id:MOOD_TASK,title:'Registrar cómo me siento',goal:'equilibrio',minutes:1,period:'Mañana',done:false,rewarded:false,skipped:false});
 return complete(s,k,MOOD_TASK,true);
}
export function removeMood(s,k,id){
 const d=ensure(s,k);d.moods=moods(d).filter(m=>m.id!==id);d.mood=d.moods.at(-1)?.mood||'';
 const t=d.tasks.find(t=>t.id===MOOD_TASK);if(t&&!d.moods.length)t.done=false;
}
const time=at=>at?new Intl.DateTimeFormat('es-CO',{hour:'numeric',minute:'2-digit'}).format(new Date(at)):'';
export function moodList(d,esc,lock=null){
 const list=moods(d);if(!list.length)return '';
 return `<ul class="mood-log">${list.map(m=>`<li>${face(m.mood)}<b>${esc(m.mood)}</b>${m.at?`<small>${esc(time(m.at))}</small>`:''}${lock===null?'':`<button data-action="mood-remove" data-id="${esc(m.id)}" aria-label="Quitar ${esc(m.mood)} ${esc(time(m.at))}" ${lock}>×</button>`}</li>`).join('')}</ul>`;
}
export function moodPanel(d,{esc,lock,current}){
 const list=moods(d),done=list.length>0;
 return `<section class="panel moment ${done?'done':''}"><div class="panel-title"><div><p class="eyebrow">${done?icons.check+' TAREA PRINCIPAL LISTA':icons.heart+' MI TAREA PRINCIPAL'}</p>
 <h2>Mi momento de pausa</h2></div>${done?'':'<span class="pill">+2 huellitas</span>'}</div>
 <p class="muted">${!current?'¿Cómo me sentí ese día?':done?'Vuelve cuando cambie tu ánimo. Guardamos cada momento.':'¿Cómo me siento ahora? Toca la carita que más se parezca a ti.'}</p>
 <div class="mood-faces">${MOODS.map(m=>`<button data-action="mood" data-value="${m}" ${lock}>${face(m)}<span>${m}</span></button>`).join('')}</div>
 ${moodList(d,esc,lock)}
 <label for="note">Un recuerdo o gratitud</label>
 <textarea id="note" maxlength="4000" placeholder="Hoy quiero recordar…" ${lock}>${esc(d.notes)}</textarea>
 <button data-action="save-note" class="secondary" ${lock}>Guardar reflexión</button></section>`;
}
