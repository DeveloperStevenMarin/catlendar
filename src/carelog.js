// Un registro por cada vez: agua, comida, skincare… con hora y, si se quiere, foto. Viven junto a las evidencias del día.
import {icons} from './icons.js?v=118';
import {careIcons} from './careicons.js?v=118';
import {care,careTask} from './treasures.js?v=118';
import {taskTitle,slot,HOURS} from './needs.js?v=118';
import {cameraBox} from './camera.js?v=118';
export const NAMES={drink:'Agua',eat:'Comida',bath:'Skincare',walk:'Paseo',brush:'Peinado',play:'Estiramiento',sleep:'Dormir',pet:'Respirar'};
const DONE={drink:'Tomé un vaso de agua',eat:'Comí con calma',bath:'Hice mi skincare',walk:'Salí a pasear',brush:'Me peiné',play:'Me estiré',sleep:'Me preparé para dormir',pet:'Respiré con calma'};
const MEAL={'Desayunar con calma':'Desayuné con calma','Almorzar con calma':'Almorcé con calma','Comer una merienda con calma':'Comí una merienda','Cenar con calma':'Cené con calma'};
const SKIN={'Mi skincare de la mañana':'Skincare de la mañana','Mi skincare de la tarde':'Skincare de la tarde','Mi skincare de la noche':'Skincare de la noche'};
export function recordTitle(s,kind,now=new Date()){const t=Object.hasOwn(HOURS,kind)?taskTitle(s,kind,Math.max(0,slot(s,kind,now))):null;return MEAL[t]||SKIN[t]||DONE[kind]}
export const isRecord=e=>!!e.care&&Object.hasOwn(NAMES,e.care);
export const recordsOf=d=>(d?.evidence||[]).filter(isRecord).sort((a,b)=>(b.at||'').localeCompare(a.at||''));
export function addRecord(s,d,kind,{id,photo=false,note='',now=new Date()}){
 const e={id,care:kind,at:now.toISOString(),task:careTask(d,kind)?.id||'care-'+kind,title:recordTitle(s,kind,now),note:note.slice(0,500),photo,uploaded:false};
 d.evidence.push(e);return e;
}
const hour=at=>new Intl.DateTimeFormat('es-CO',{hour:'numeric',minute:'2-digit'}).format(new Date(at));
export const recordForm=(s,kind,fresh,esc)=>`<h2>${esc(recordTitle(s,kind))}</h2><p>Toma una foto o guárdalo sin ella. Queda con la hora de ahora.</p>
 <form data-form="care-record"><input type="hidden" name="kind" value="${kind}"><input type="hidden" name="fresh" value="${fresh?1:''}">${cameraBox()}
 <label>Nota (opcional)<input name="note" maxlength="300" autocomplete="off"></label><p role="alert" class="form-error"></p>
 <button class="primary" type="submit">Guardar registro</button></form>`;
export const quickRecords=(s,d,lock)=>!s.pet?'':`<section class="panel area-panel quick-records"><p class="eyebrow">CADA VEZ CUENTA</p><h2>Registrar ahora</h2><div class="record-buttons">${Object.keys(NAMES).filter(k=>k!=='pet').map(k=>{const n=recordsOf(d).filter(e=>e.care===k).length;return `<button data-action="record" data-id="${k}" ${lock}>${careIcons[k]}<span>${NAMES[k]}</span>${n?`<small>${n} hoy</small>`:''}</button>`}).join('')}</div>${recordGrid(recordsOf(d))}</section>`;
const safe=x=>String(x).replace(/[^\w-]/g,'');
export const recordGrid=list=>list.length?`<ul class="record-grid">${list.map(e=>`<li><button data-action="view-evidence" data-id="${safe(e.id)}" aria-label="Ver registro: ${NAMES[e.care]}, ${hour(e.at)}">${e.photo?`<img alt="" data-photo="${safe(e.id)}">`:`<i>${careIcons[e.care]}</i>`}<b>${NAMES[e.care]}</b><small>${hour(e.at)}</small></button></li>`).join('')}</ul>`:'';
export function recordHistory(s,{esc,fmt},kind,limit){
 const pick=d=>recordsOf(d).filter(e=>!kind||e.care===kind),days=Object.keys(s.days).filter(k=>pick(s.days[k]).length).sort().reverse(),used=Object.keys(NAMES).filter(k=>Object.values(s.days).some(d=>recordsOf(d).some(e=>e.care===k)));
 return `<section class="panel area-panel" id="care-history"><p class="eyebrow">CADA VEZ QUE TE CUIDAS</p><h2>Historial de cuidados</h2>${used.length>1?`<div class="chips" role="group" aria-label="Elegir cuidado">${['',...used].map(k=>`<button data-action="record-kind" data-id="${k}" aria-pressed="${k===kind}">${k?NAMES[k]:'Todos'}</button>`).join('')}</div>`:''}
 ${days.length?days.slice(0,limit).map(k=>`<h3 class="period">${esc(fmt(k))} · ${pick(s.days[k]).length===1?'1 registro':pick(s.days[k]).length+' registros'}</h3>${recordGrid(pick(s.days[k]))}`).join('')+(days.length>limit?'<button data-action="more-records" class="secondary">Ver días anteriores</button>':''):'<p class="empty">Aquí se guardará cada vaso de agua, cada comida y cada cuidado, con su hora y su foto.</p>'}</section>`;
}
