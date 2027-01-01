// La tarjeta de cada sueño: en qué etapa va, qué pasos tiene y qué rutinas lo acompañan.
import {icons,goalIcons} from './icons.js?v=134';
import {key,goalStats} from './model.js?v=134';
import {areaList,areaOf,tintOf} from './areas.js?v=134';
import {now,focus,stuck,lines,records,refreshToday,where} from './path.js?v=134';
import {often} from './practice.js?v=134';
import {uid} from './model.js?v=134';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,data='',lock='')=>`<button data-action="${action}" ${data} ${lock}>${label}</button>`;
export const MAX=12;
// Cuántas veces se ha hecho cada paso de una etapa.
export function tally(s,e){
 const done=records(s,e.id,'9999').filter(t=>t.done);
 return (e.steps||[]).map(title=>({title,times:done.filter(t=>t.title===title).length}));
}
// Fotos de las etapas logradas, de la más reciente a la más antigua. Si una etapa se deshace, su foto sigue en Recuerdos.
export function stageProofs(s){
 const seen=new Set(),pending=new Set(s.goals.flatMap(g=>(g.stages||[]).filter(e=>!e.done).map(e=>e.id)));
 return Object.values(s.days).flatMap(d=>d.evidence).filter(e=>e.stage&&!pending.has(e.stage)).sort((a,b)=>b.at.localeCompare(a.at)).filter(e=>!seen.has(e.stage)&&seen.add(e.stage));
}
export function stageLog(s,evidence){
 const proofs=stageProofs(s),known=new Set(proofs.map(e=>e.stage)),date=k=>new Intl.DateTimeFormat('es-CO',{dateStyle:'long'}).format(k);
 const plain=s.goals.flatMap(g=>(g.stages||[]).filter(e=>e.done&&!known.has(e.id)).map(e=>`<li><b>${esc(e.title)}</b><small>${esc(g.title)}</small></li>`));
 return `<h2>Etapas logradas</h2>${proofs.length||plain.length?'':'<p class="empty">Cuando logres una etapa, su foto se guardará aquí.</p>'}${proofs.length?evidence(proofs.map(e=>{const g=s.goals.find(g=>g.id===e.goal);return {...e,title:e.what,note:[g?.title,date(new Date(e.at)),e.note].filter(Boolean).join(' · ')}})):''}${plain.length?`<h3 class="plain-title">Sin foto</h3><ul class="plain-stages">${plain.join('')}</ul>`:''}`;
}
export function stageProofForm(g,e,camera,shutter){
 return `<h2>${esc(e.title)}</h2><p>Para dar por lograda esta etapa de <b>${esc(g.title)}</b>, toma una foto que la recuerde. Quedará en tu historial.</p>
 <form data-form="stage-proof"><input type="hidden" name="goal" value="${esc(g.id)}"><input type="hidden" name="stage" value="${esc(e.id)}">${camera}
 <div class="after-photo"><label>Nota (opcional)<textarea name="note" maxlength="2000" rows="2" placeholder="Lo logré porque…"></textarea></label></div><p role="alert" class="form-error"></p>${shutter}</form>`;
}
export const stageEvidence=(g,e,id,note)=>({id,task:'',goal:g.id,stage:e.id,what:e.title,title:'Etapa lograda: '+e.title,note,at:new Date().toISOString(),photo:true,uploaded:false});
function track(g){
 const all=g.stages||[],e=now(g);
 return all.length?`<span class="track" aria-hidden="true">${all.map(x=>`<i class="${x.done?'done':x===e?'now':''}"></i>`).join('')}</span>`:'';
}
function road(s,g,lock){
 const all=g.stages||[],e=now(g),id=`data-id="${esc(g.id)}"`,at=x=>`${id} data-value="${esc(x.id)}"`;
 if(!all.length)return `<div class="road empty"><p><b>Primero, una etapa.</b> Es un tramo del camino, como «Planear el ahorro». Dentro van pasos pequeños.</p>${button('edit-stage','Crear mi primera etapa',id+' class="primary"',lock)}</div>`;
 const proofs=stageProofs(s),proof=x=>{const p=proofs.find(p=>p.stage===x.id);return p?button('view-evidence',icons.photo,`data-id="${esc(p.id)}" aria-label="Ver la foto de ${esc(x.title)}"`):''};
 const stage=(x,i)=>{
  if(x.done)return `<li class="done"><span class="mark">${icons.check}</span><div><b>${esc(x.title)}</b><small>Lograda</small></div>${proof(x)}${button('stage-undo','Deshacer',at(x),lock)}</li>`;
  const edit=button('edit-stage',icons.brush,at(x)+` aria-label="Editar etapa ${esc(x.title)}"`,lock);
  if(x!==e)return `<li><span class="mark">${i+1}</span><div><b>${esc(x.title)}</b><small>${x.steps?.length?x.steps.length+(x.steps.length===1?' paso':' pasos'):'Sin pasos todavía'}</small></div>${edit}</li>`;
  const list=tally(s,x),all=list.length&&list.every(t=>t.times);
  return `<li class="now"><span class="mark">${i+1}</span><div><small class="here">Estás aquí</small><b>${esc(x.title)}</b>${list.length?`<ul>${list.map(t=>`<li class="${t.times?'tried':''}">${t.times?icons.check:'<i></i>'}<span>${esc(t.title)}${t.times>1?` <small>${t.times} veces</small>`:''}</span></li>`).join('')}</ul>`:'<small>Añade pasos para que la app te proponga uno cada vez.</small>'}
  ${all?'<p class="hint">Ya hiciste todos los pasos de esta etapa. ¿La das por lograda?</p>':stuck(s,g)?'<p class="hint">Este paso se ha resistido. ¿Lo partimos en algo más pequeño?</p>':''}
  ${button('stage-done',icons.check+' Ya logré esta etapa',at(x)+(all?' class="primary"':''),lock)}</div>${edit}</li>`;
 };
 return `<div class="road"><h4>Mi camino</h4><ol>${all.map(stage).join('')}</ol>${all.length<MAX?button('edit-stage','+ Añadir etapa',id+' class="step"',lock):''}</div>`;
}
function habits(s,g,lock){
 const list=[...(s.routines||[]),...s.custom].filter(r=>r.goal===g.id);
 return `<div class="road"><h4>Rutinas</h4><p class="muted">Lo que repites en días fijos, aunque cambies de etapa.</p>${list.length?`<ul class="rows">${list.map(r=>`<li><div><b>${esc(r.title)}</b><small>${esc(r.period)} · ${often(r)}${r.paused?' · en pausa':''}</small></div>${button('edit-plan',icons.brush,`data-id="${esc(r.id)}" aria-label="Editar rutina ${esc(r.title)}"`,lock)}</li>`).join('')}</ul>`:''}${button('new-step','+ Añadir rutina',`class="step" data-id="${esc(g.id)}"`,lock)}</div>`;
}
export function card(s,g,lock){
 const p=goalStats(s,g.id),all=g.stages||[],state=g.active===false?'En pausa':!all.length?'':!now(g)?'':focus(s).includes(g)?'En foco':'En espera';
 return `<details class="goal ${tintOf(s,g)}" data-keep="goal-${esc(g.id)}"><summary><h3>${goalIcons[g.id]||areaOf(s,g.area).icon} ${esc(g.title)}</h3>${track(g)}<small>${all.length?where(g):'Sin etapas todavía'}${state?' · '+state:''}</small></summary>
 <div class="panel-title"><p>${esc(g.description)}</p>${button('edit-goal',icons.brush,`aria-label="Editar sueño" data-id="${esc(g.id)}"`,lock)}</div>
 ${road(s,g,lock)}${habits(s,g,lock)}<small>${p.done}${p.done===1?' acción · ':' acciones · '}${p.evidence}${p.evidence===1?' recuerdo':' recuerdos'}</small></details>`;
}
export function dreamAreas(s,lock){
 const list=areaList(s),known=new Set(list.map(a=>a.id)),rest=s.goals.filter(g=>!known.has(g.area));
 return [...list.map(a=>[a,s.goals.filter(g=>g.area===a.id)]),[areaOf(s,''),rest]].filter(x=>x[1].length).map(([a,goals])=>`<section class="panel area-panel dream t-${a.tint}"><h2>${a.icon} ${esc(a.name)}</h2><div class="goal-grid">${goals.map(g=>card(s,g,lock)).join('')}</div></section>`).join('');
}
export function stageForm(g,id){
 const all=g.stages||[],e=all.find(e=>e.id===id),n=e?all.indexOf(e):all.length;
 return `<input type="hidden" name="goal" value="${esc(g.id)}"><input type="hidden" name="id" value="${esc(e?.id)}">
 <p>${e?`Etapa ${n+1} de ${all.length} de `:n?`Será la etapa ${n+1} de `:'La primera etapa de '}<b>${esc(g.title)}</b>.</p>
 <label>¿Qué quieres lograr en esta etapa?<input name="title" required maxlength="100" value="${esc(e?.title)}" placeholder="Planear el ahorro"></label>
 <label>Pasos pequeños, uno por línea<textarea name="steps" maxlength="900" rows="4" placeholder="Registrar los gastos de hoy&#10;Elegir cuánto guardar cada mes">${esc(e?.steps?.join('\n'))}</textarea></label>
 <p class="muted">La app te propone un paso cada vez y los va turnando hasta que marques la etapa como lograda.</p>
 ${all.length>1||!e&&all.length?`<label>Lugar en el camino<select name="place">${Array.from({length:all.length+(e?0:1)},(_,i)=>`<option value="${i}" ${i===n?'selected':''}>${i===0?'Al principio':'Después de '+esc((e?all.filter(x=>x!==e):all)[i-1].title)}</option>`).join('')}</select></label>`:''}
 ${e?`<button type="button" data-action="ask-drop-stage" data-id="${esc(g.id)}" data-value="${esc(e.id)}">Quitar esta etapa</button>`:''}`;
}
export function saveStage(s,fd){
 const g=s.goals.find(g=>g.id===fd.get('goal'));if(!g)throw Error('No encontré ese sueño.');
 const all=g.stages||[],old=all.find(e=>e.id===fd.get('id')),title=String(fd.get('title')||'').trim(),steps=lines(fd.get('steps'),8,'pasos');
 if(!title||title.length>100)throw Error('Escribe el nombre de la etapa, de hasta 100 caracteres.');
 if(!old&&all.length>=MAX)throw Error('Un camino puede tener hasta '+MAX+' etapas.');
 const same=old&&old.title===title&&(old.steps||[]).join('\n')===steps.join('\n'),e={...(old||{id:uid()}),title,steps,...(same?{}:{edited:key()})};
 const rest=all.filter(x=>x!==old),at=fd.has('place')?Number(fd.get('place')):old?all.indexOf(old):all.length;
 rest.splice(Math.min(Math.max(0,at),rest.length),0,e);g.stages=rest;refreshToday(s);return e.id;
}
export function dropStage(s,goalId,id){const g=s.goals.find(g=>g.id===goalId);if(!g?.stages)return;g.stages=g.stages.filter(e=>e.id!==id);refreshToday(s)}
