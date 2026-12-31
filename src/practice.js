import {PURRS} from './sounds.js?v=131';
import {hoursPanel} from './needs.js?v=131';
import {restartPanel} from './restart.js?v=131';
import {looks} from './look.js?v=131';
import {refreshToday,focus} from './path.js?v=131';
import {LINKS} from './linked.js?v=131';
import {areaFields,pickArea,swatches} from './areas.js?v=131';
import {owner} from './connect.js?v=131';
import {icons} from './icons.js?v=131';
import {key,shift,uid,BASE,plan,spaced,fromKey} from './model.js?v=131';
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const weekdays=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const periods=['Mañana','Tarde','Noche'];
const idAttr=id=>'data-id="'+esc(id)+'"';
const button=(action,label,id='',lock='')=>`<button data-action="${action}" ${idAttr(id)} ${lock}>${label}</button>`;
const steps=s=>[...(s.routines||[]),...s.custom.map(t=>({...t,legacy:true,steps:[t.title]}))];
export const often=t=>spaced(t)?(t.every==='mes'?'Una vez al mes, desde el ':'Cada 15 días, desde el ')+new Intl.DateTimeFormat('es-CO',{day:'numeric',month:'short'}).format(fromKey(t.from)):t.daily||t.weekdays.length===7?'Todos los días':t.weekdays.map(x=>weekdays[x]).join(' ');
export function settings(s,lock,more={}){
 const groups=steps(s).map(t=>`<article class="routine">
 <h3>${esc(t.title)}</h3><small>${esc(t.period)} · ${t.minutes} min por paso · ${often(t)}</small>
 ${t.steps.length>1?'<ol>'+t.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':''}
 <div class="controls">${button('edit-plan','Editar',t.id,lock)}${button('toggle-plan',t.paused?'Reactivar':'Pausar',t.id,lock)}${button('remove-plan','Eliminar',t.id,lock)}</div></article>`).join('');
 return `<header class="heading"><p class="eyebrow">A TU RITMO</p><h1>Personalizar mi espacio</h1></header>
 ${looks(s,esc(owner(s)),lock)}
 ${more.install||''}
 ${hoursPanel(s,lock,PURRS)}
 ${more.notices||''}
 <section class="panel area-panel"><h2>Mis rutinas</h2><p>Elige el momento, los días y la meta de cada actividad. Los cambios conservan tus logros anteriores.</p>
 <div class="actions">${button('new-micro','Crear microtarea','',lock)}${button('new-plan','Crear rutina','',lock)}</div>
 <div class="goal-grid">${groups}</div></section>
 ${BASE.some(t=>s.goals.some(g=>g.id===t.goal))?`<section class="panel area-panel"><h2>Cuidados de todos los días</h2><p>Elige cuáles quieres recibir. Los pasos de tus sueños se cambian en Mis sueños.</p>
 ${BASE.filter(t=>s.goals.some(g=>g.id===t.goal)).map(t=>`<label class="line"><input type="checkbox" data-base="${t.id}" ${s.disabled.includes(t.id)?'':'checked'} ${lock}>${esc(t.title)} · ${t.minutes} min</label>`).join('')}</section>`:''}
 ${restartPanel(more.copy,lock)}`;
}
export function planFields(s,id,multi,goal){
 const t=steps(s).find(t=>t.id===id);
 multi=multi||t?.multi;
 return `<input type="hidden" name="id" value="${esc(id)}">
 <label>${multi?'Nombre de la rutina':'Microtarea'}<input name="title" required maxlength="100" value="${esc(t?.title)}" placeholder="${multi?'Mi mañana tranquila':'Leer dos páginas'}"></label>
 ${multi?`<label>Pasos, uno por línea<textarea name="steps" required maxlength="1200" placeholder="Abrir la ventana&#10;Estirar los brazos&#10;Preparar el desayuno">${esc(t?.steps.join('\n'))}</textarea></label>`:''}
 <label>Sueño<select required name="goal">${s.goals.filter(g=>g.active!==false||t?.goal===g.id).map(g=>`<option value="${esc(g.id)}" ${g.id===(t?.goal||goal)?'selected':''}>${esc(g.title)}</option>`).join('')}<option value="personal" ${t?.goal==='personal'?'selected':''}>Personal</option></select></label>
 <div class="pair"><label>Momento<select name="period">${periods.map(p=>`<option ${p===t?.period?'selected':''}>${p}</option>`).join('')}</select></label>
 <label>Minutos por paso<input type="number" required min="1" max="120" name="minutes" value="${Number(t?.minutes)||5}"></label></div>
 <label>¿Se completa con un cuidado del minino?<select name="care"><option value="">No</option>${Object.entries(LINKS).map(([k,n])=>`<option value="${k}" ${k===t?.care?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>¿Cada cuánto?<select name="every">${[['','Cada semana'],['quincena','Cada 15 días'],['mes','Una vez al mes']].map(([v,n])=>`<option value="${v}" ${v===(t?.every||'')?'selected':''}>${n}</option>`).join('')}</select></label>
 <label class="from">Empieza el<input type="date" name="from" required value="${esc(t?.from||key())}"></label>
 <fieldset class="weekly"><legend>Repetir los días</legend><div class="days">${[1,2,3,4,5,6,0].map(i=>`<label><input type="checkbox" name="weekday" value="${i}" ${!t||t.daily||spaced(t)||t.weekdays.includes(i)?'checked':''}>${weekdays[i]}</label>`).join('')}</div></fieldset>`;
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
 const every=['quincena','mes'].includes(fd.get('every'))?fd.get('every'):'',from=String(fd.get('from')||key()),days=every?[]:fd.getAll('weekday').map(Number);
 if(every&&!/^\d{4}-\d{2}-\d{2}$/.test(from))throw Error('Elige la fecha en que empieza.');
 if(!every&&!days.length||!title||!list.length||list.length>12||list.some(x=>x.length>100))throw Error('Elige días y escribe de 1 a 12 pasos de hasta 100 caracteres.');
 const id=fd.get('id')||uid(),prev=steps(s).find(t=>t.id===id);
 s.custom=s.custom.filter(t=>t.id!==id);
 s.routines=(s.routines||[]).filter(t=>t.id!==id);
 s.routines.push({id,title,multi,steps:list,goal:fd.get('goal'),period:fd.get('period'),minutes:Number(fd.get('minutes')),weekdays:days,...(every?{every,from}:{}),...(Object.hasOwn(LINKS,fd.get('care')||'')?{care:fd.get('care')}:{}),paused:!!prev?.paused,start:prev?.start||key()});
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

// Primero el sueño; sus etapas y pasos se crean después.
export function goalFields(s,g){
 return `${g?`<input type="hidden" name="id" value="${esc(g.id)}">`:''}<label>¿Qué sueñas lograr?<input name="title" required maxlength="120" value="${esc(g?.title)}" placeholder="Correr mi primera carrera"></label>
 <label>¿Por qué es importante para ti? (opcional)<textarea name="description" maxlength="500">${esc(g?.description)}</textarea></label>
 ${areaFields(s,g?.area)}
 <details class="more" ${g?.tint?'open':''}><summary>Darle un color propio</summary>${swatches('tint',g?.tint,'El del área')}</details>
 ${g?`<label class="inline"><input type="checkbox" name="active" ${g.active!==false?'checked':''}> Seguir avanzando en este sueño</label>`:'<p class="muted">Después crearás sus etapas y pasos.</p>'}`;
}
export function saveGoal(s,fd){
 const get=k=>String(fd.get(k)||'').trim(),title=get('title'),old=s.goals.find(g=>g.id===fd.get('id'));
 if(!title||title.length>120)throw Error('Escribe un sueño de hasta 120 caracteres.');
 const data={title,description:get('description'),area:pickArea(s,fd)},tint=get('tint');
 if(old){Object.assign(old,data,{active:fd.has('active')});if(tint)old.tint=tint;else delete old.tint;refreshToday(s);return old.id}
 const id=uid();s.focus=[...focus(s).map(g=>g.id),id];
 s.goals.push({id,...data,...(tint?{tint}:{}),stages:[]});return id;
}
