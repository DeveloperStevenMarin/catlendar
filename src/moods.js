import {key,ensure,complete} from './model.js?v=110';
import {icons} from './icons.js?v=110';
import {kittenFace} from './kittens.js?v=110';
export const MOODS=['Genial','Bien','Neutral','Triste','Difícil'];
export const MOOD_TASK='animo';
const TINT=['#ffcf7a','#f8bd92','#d9cdbf','#a9c3e6','#c3aedb'];
export const face=(mood,color='orange')=>{const i=MOODS.indexOf(mood);return i<0?'':`<i class="mood-badge" style="--feel:${TINT[i]}">${kittenFace(color,mood)}</i>`};
// Los días anteriores a esta versión guardaban un solo ánimo.
export const moods=d=>d?.moods??(d?.mood?[{id:'previo',mood:d.mood,at:null}]:[]);
export function saveMood(s,k,mood,at=k===key()?new Date().toISOString():null,note=''){
 if(mood?!MOODS.includes(mood):!note)return null;
 const d=ensure(s,k);
 d.moods=[...moods(d),{id:crypto.randomUUID(),mood,at,...(note?{note}:{})}];d.mood=mood||d.mood;
 if(!d.tasks.some(t=>t.id===MOOD_TASK))d.tasks.unshift({id:MOOD_TASK,title:'Mi momento de pausa',goal:'equilibrio',minutes:1,period:'Mañana',done:false,rewarded:false,skipped:false});
 return complete(s,k,MOOD_TASK,true);
}
export function removeMood(s,k,id){
 const d=ensure(s,k);d.moods=moods(d).filter(m=>m.id!==id);d.mood=d.moods.filter(m=>m.mood).at(-1)?.mood||'';
 const t=d.tasks.find(t=>t.id===MOOD_TASK);if(t&&!d.moods.length)t.done=false;
}
const time=at=>at?new Intl.DateTimeFormat('es-CO',{hour:'numeric',minute:'2-digit'}).format(new Date(at)):'';
export function moodList(d,esc,lock=null,color){
 const list=moods(d);if(!list.length)return '';
 return `<ul class="mood-log">${list.map(m=>`<li>${face(m.mood,color)}<div><b>${esc(m.mood||'Un recuerdo')}</b>${m.at?`<small>${esc(time(m.at))}</small>`:''}${m.note?`<p>${esc(m.note)}</p>`:''}</div>${lock===null?'':`<button data-action="mood-remove" data-id="${esc(m.id)}" aria-label="Quitar ${esc(m.mood||'recuerdo')} ${esc(time(m.at))}" ${lock}>×</button>`}</li>`).join('')}</ul>`;
}
export function moodPanel(d,{esc,lock,current,color,draft={}}){
 const list=moods(d),done=list.length>0;
 return `<section class="panel moment ${done?'done':''}"><div class="panel-title"><div><p class="eyebrow">${done?icons.check+' TAREA PRINCIPAL LISTA':icons.heart+' MI TAREA PRINCIPAL'}</p>
 <h2>Mi momento de pausa</h2></div>${done?'':'<span class="pill">+2 huellitas</span>'}</div>
 <p class="muted">${!current?'¿Cómo me sentí ese día?':done?'Vuelve cuando quieras: cada momento se guarda por separado, con su carita y sus palabras.':'¿Cómo me siento ahora? Toca una carita y, si quieres, escribe algo.'}</p>
 <div class="mood-faces">${MOODS.map(m=>`<button data-action="mood" data-value="${m}" aria-pressed="${draft.mood===m}" ${lock}>${face(m,color)}<span>${m}</span></button>`).join('')}</div>
 <label for="note">Un recuerdo o gratitud</label>
 <textarea id="note" maxlength="4000" placeholder="Hoy quiero recordar…" ${lock}>${esc(draft.note||'')}</textarea>
 <button data-action="save-note" class="secondary" ${lock}>Guardar este momento</button>
 ${done||d.notes?`<h3>${current?'Mis momentos de hoy':'Mis momentos de ese día'}</h3>`:''}${moodList(d,esc,lock,color)}${d.notes?`<blockquote class="old-note">${esc(d.notes)}</blockquote>`:''}</section>`;
}
