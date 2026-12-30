import {bedtime} from './play.js?v=080';
import {icons} from './icons.js?v=080';
import {key,shift,uid,BASE,ROT,plan} from './model.js?v=080';
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const weekdays=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const periods=['Mañana','Tarde','Noche'];
const idAttr=id=>'data-id="'+esc(id)+'"';
const button=(action,label,id='',lock='')=>`<button data-action="${action}" ${idAttr(id)} ${lock}>${label}</button>`;
const steps=s=>[...(s.routines||[]),...s.custom.map(t=>({...t,legacy:true,steps:[t.title]}))];
export function settings(s,lock){
 const groups=steps(s).map(t=>`<article class="routine">
 <h3>${esc(t.title)}</h3><small>${esc(t.period)} · ${t.minutes} min por paso · ${t.daily?'Todos los días':t.weekdays.map(x=>weekdays[x]).join(' ')}</small>
 ${t.steps.length>1?'<ol>'+t.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':''}
 <div class="controls">${button('edit-plan','Editar',t.id,lock)}${button('toggle-plan',t.paused?'Reactivar':'Pausar',t.id,lock)}${button('remove-plan','Eliminar',t.id,lock)}</div></article>`).join('');
 return `<header class="heading"><p class="eyebrow">A TU RITMO</p><h1>Personalizar rutina</h1>
 ${button('theme',s.theme==='dark'?icons.spark+' Tema claro':icons.moon+' Tema oscuro')}</header>
 <section class="panel sleep-time"><label>Mi hora de dormir<input type="time" id="bedtime" value="${bedtime(s)}" ${lock}></label><p>Tu minino te lo recordará aquí media hora antes, mientras tengas la app abierta.</p></section>
 <section class="panel area-panel"><h2>Mis rutinas</h2><p>Elige el momento, los días y la meta de cada actividad. Los cambios conservan tus logros anteriores.</p>
 <div class="actions">${button('new-micro','Crear microtarea','',lock)}${button('new-plan','Crear rutina','',lock)}</div>
 <div class="goal-grid">${groups}</div></section>
 <section class="panel area-panel"><h2>Rutina sugerida</h2><p>Elige qué misiones quieres recibir cada día.</p>
 ${[BASE,...ROT].map((tasks,i)=>`<details><summary>${['Todos los días','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'][i]}</summary>${tasks.map(t=>`<label class="line"><input type="checkbox" data-base="${t.id}" ${s.disabled.includes(t.id)?'':'checked'} ${lock}>${esc(t.title)} · ${t.minutes} min</label>`).join('')}</details>`).join('')}</section>`;
}
export function planFields(s,id,multi){
 const t=steps(s).find(t=>t.id===id);
 multi=multi||t?.multi;
 return `<input type="hidden" name="id" value="${esc(id)}">
 <label>${multi?'Nombre de la rutina':'Microtarea'}<input name="title" required maxlength="100" value="${esc(t?.title)}" placeholder="${multi?'Mi mañana tranquila':'Leer dos páginas'}"></label>
 ${multi?`<label>Pasos, uno por línea<textarea name="steps" required maxlength="1200" placeholder="Abrir la ventana&#10;Estirar los brazos&#10;Preparar el desayuno">${esc(t?.steps.join('\n'))}</textarea></label>`:''}
 <label>Sueño<select required name="goal">${s.goals.filter(g=>g.active!==false||t?.goal===g.id).map(g=>`<option value="${esc(g.id)}" ${g.id===t?.goal?'selected':''}>${esc(g.title)}</option>`).join('')}</select></label>
 <div class="pair"><label>Momento<select name="period">${periods.map(p=>`<option ${p===t?.period?'selected':''}>${p}</option>`).join('')}</select></label>
 <label>Minutos por paso<input type="number" required min="1" max="120" name="minutes" value="${Number(t?.minutes)||5}"></label></div>
 <fieldset><legend>Repetir los días</legend><div class="days">${[1,2,3,4,5,6,0].map(i=>`<label><input type="checkbox" name="weekday" value="${i}" ${!t||t.daily||t.weekdays.includes(i)?'checked':''}>${weekdays[i]}</label>`).join('')}</div></fieldset>`;
}
export function updateToday(s,ids,today=key()){
 const d=s.days[today];if(!d)return;
 const latest=plan({...s,days:{}},today).tasks;
 const affected=x=>ids.includes(x.routine||x.id);
 d.tasks=d.tasks.filter(t=>!affected(t)||t.rewarded||t.done||d.evidence.some(e=>e.task===t.id));
 for(const t of latest)if(affected(t)&&!d.tasks.some(x=>x.id===t.id))d.tasks.push(t);
}
export function savePlan(s,fd){
 const title=fd.get('title').trim(),multi=fd.has('steps');
 const list=multi?fd.get('steps').split('\n').map(x=>x.trim()).filter(Boolean):[title];
 const days=fd.getAll('weekday').map(Number);
 if(!days.length||!title||!list.length||list.length>12||list.some(x=>x.length>100))throw Error('Elige días y escribe de 1 a 12 pasos de hasta 100 caracteres.');
 const id=fd.get('id')||uid(),prev=steps(s).find(t=>t.id===id);
 s.custom=s.custom.filter(t=>t.id!==id);
 s.routines=(s.routines||[]).filter(t=>t.id!==id);
 s.routines.push({id,title,multi,steps:list,goal:fd.get('goal'),period:fd.get('period'),minutes:Number(fd.get('minutes')),weekdays:days,paused:!!prev?.paused,start:prev?.start||key()});
 updateToday(s,[id]);
}
export function managePlan(s,id,remove){
 const t=[...s.custom,...(s.routines||[])].find(t=>t.id===id);
 if(!t)return;
 if(remove){
  s.custom=s.custom.filter(x=>x.id!==id);s.routines=(s.routines||[]).filter(x=>x.id!==id);
 }else t.paused=!t.paused;
 updateToday(s,[id]);
}

export function checkHabit(s,id,value,today=key()){
 const h=s.habits?.find(h=>h.id===id&&!h.archived);
 if(!h||!['win','retry'].includes(value)||today<h.start)return false;
 const prev=h.logs[today],earned=value==='win'&&!prev?.rewarded;
 h.logs[today]={value,at:new Date().toISOString(),rewarded:earned||!!prev?.rewarded};
 if(earned)s.coins+=3;
 return earned;
}
export function habitFields(){
 return `<label>Quiero dejar de…<input name="title" required maxlength="90" placeholder="Mirar redes antes de dormir"></label>
 <label>En su lugar voy a…<input name="instead" required maxlength="120" placeholder="Dejar el celular fuera del cuarto y leer"></label>`;
}
export function habits(s,lock,today=key()){
 const list=s.habits||[];
 function card(h){
  const wins=Object.values(h.logs).filter(x=>x.value==='win').length;
  const log=h.logs[today];
  return `<article class="panel habit"><h2>${esc(h.title)}</h2><p>En su lugar, ${esc(h.instead)}.</p>
  <div class="days">${Array.from({length:7},(_,i)=>{
   const k=shift(today,i-6),v=h.logs[k]?.value,desc=v==='win'?'Logrado':v==='retry'?'Día difícil':'Sin registro';
   return `<span class="${v||''}" aria-label="${k} · ${desc}" title="${k} · ${desc}">${weekdays[new Date(k+'T12:00').getDay()]} ${v==='win'?icons.paw:v==='retry'?icons.heart:k.slice(-2)}</span>`;
  }).join('')}</div><p><b>${wins} ${wins===1?'día logrado':'días logrados'}</b> · ${h.archived?'En pausa':log?.value==='win'?'Lo lograste hoy':log?'Mañana puedes volver a intentarlo':'¿Cómo te fue hoy?'}</p>
  <div class="actions">${h.archived?'':button('win',icons.paw+' Hoy lo logré',h.id,log?.value==='win'?'disabled':lock)+button('retry-habit','Hoy me costó',h.id,log?.value==='retry'?'disabled':lock)}
  ${button('pause-habit',h.archived?'Retomar':'Pausar',h.id,lock)}</div></article>`;
 }
 return `<header class="heading"><p class="eyebrow">MALOS HÁBITOS</p><h1>Lo que quiero dejar atrás</h1><p>Prueba una alternativa y gana 3 huellitas por hábito logrado cada día. Un día difícil no te quita lo ganado.</p>
 <button class="primary" data-action="new-habit" ${lock}>${icons.leaf} Añadir hábito</button></header>
 <div class="habit-grid">${list.map(card).join('')||'<section class="panel"><h2>Empieza por algo pequeño</h2><p>Por ejemplo, cambia esos diez minutos en redes al despertar por una canción mientras te preparas.</p></section>'}</div>`;
}
