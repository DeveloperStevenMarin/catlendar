// Áreas de los sueños y su color. Cada persona puede cambiar las de la casa y crear otras.
import {icons} from './icons.js?v=132';
import {AREAS,uid} from './model.js?v=132';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const TINTS={menta:'Menta',pistacho:'Pistacho',limon:'Limón',miel:'Miel',durazno:'Durazno',coral:'Coral',cereza:'Cereza',rosa:'Rosa',chicle:'Chicle',uva:'Uva',lavanda:'Lavanda',indigo:'Índigo',cielo:'Cielo',turquesa:'Turquesa',acero:'Acero',arena:'Arena'};
const FIRST={bienestar:'menta',idiomas:'cielo',carrera:'durazno',uni:'lavanda',amor:'rosa',futuro:'indigo'};
const ok=t=>Object.hasOwn(TINTS,t||'');
export function areaList(s){
 const own=s.areas||[];
 return [...AREAS.map(([id,icon,name])=>{const x=own.find(a=>a.id===id);return {id,icon,name:x?.name||name,tint:ok(x?.tint)?x.tint:FIRST[id]}}),
  ...own.filter(a=>!AREAS.some(b=>b[0]===a.id)).map(a=>({id:a.id,icon:icons.spark,name:a.name,tint:ok(a.tint)?a.tint:'menta',own:true}))];
}
export const areaOf=(s,id)=>areaList(s).find(a=>a.id===id)||{id:'',icon:icons.paw,name:'Personal',tint:'arena'};
export const tintOf=(s,g)=>'t-'+(ok(g?.tint)?g.tint:areaOf(s,g?.area).tint);
export const swatches=(name,on,first='')=>`<div class="swatches tints">${first?`<label><input type="radio" name="${name}" value="" ${on?'':'checked'}><i class="auto"></i>${first}</label>`:''}${Object.entries(TINTS).map(([k,n])=>`<label><input type="radio" name="${name}" value="${k}" ${k===on?'checked':''}><i class="t-${k}"></i>${n}</label>`).join('')}</div>`;
// El primer color que todavía no usa ninguna área.
const free=s=>Object.keys(TINTS).find(t=>!areaList(s).some(a=>a.tint===t))||'menta';
export function areaFields(s,on='bienestar'){
 return `<label>Área<select name="area">${areaList(s).map(a=>`<option value="${esc(a.id)}" ${a.id===on?'selected':''}>${esc(a.name)}</option>`).join('')}<option value="new">+ Crear un área nueva</option></select></label>
 <div class="new-area"><label>Nombre del área nueva<input name="area-name" maxlength="30" placeholder="Hogar, Mascotas, Arte…"></label><fieldset><legend>Color del área</legend>${swatches('area-tint',free(s))}</fieldset></div>`;
}
const named=(s,name,id)=>{
 if(!name)throw Error('Escribe el nombre del área.');
 if(name.length>30)throw Error('El nombre del área puede tener hasta 30 caracteres.');
 if(areaList(s).some(a=>a.id!==id&&a.name.toLowerCase()===name.toLowerCase()))throw Error('Ya tienes un área con ese nombre.');
 return name;
};
export function addArea(s,fd){
 const name=named(s,String(fd.get('area-name')||'').trim()),tint=fd.get('area-tint'),id=uid();
 if(areaList(s).length>=20)throw Error('Puedes tener hasta 20 áreas.');
 (s.areas??=[]).push({id,name,tint:ok(tint)?tint:free(s)});return id;
}
export const pickArea=(s,fd)=>fd.get('area')==='new'?addArea(s,fd):areaOf(s,fd.get('area')).id||'bienestar';
export function saveArea(s,fd){
 const id=fd.get('id');if(!id)return addArea(s,fd);
 const a=areaList(s).find(a=>a.id===id);if(!a)return;
 const next={id,name:named(s,String(fd.get('area-name')||'').trim(),id),tint:ok(fd.get('area-tint'))?fd.get('area-tint'):a.tint};
 s.areas=[...(s.areas||[]).filter(x=>x.id!==id),next];return id;
}
// Solo se quitan las áreas propias que ya no tienen sueños.
export function dropArea(s,id){
 if(s.goals.some(g=>g.area===id)||!areaList(s).find(a=>a.id===id)?.own)return false;
 s.areas=s.areas.filter(a=>a.id!==id);return true;
}
export function areaPanel(s,lock){
 return `<h2>Áreas y colores</h2><p>El color de cada área pinta sus sueños y sus puntos en el calendario.</p><ul class="area-list">${areaList(s).map(a=>`<li class="t-${a.tint}"><i class="dot"></i><b>${esc(a.name)}</b><button data-action="edit-area" data-id="${esc(a.id)}" aria-label="Editar ${esc(a.name)}" ${lock}>Editar</button></li>`).join('')}</ul><button class="primary" data-action="edit-area" ${lock}>Crear un área</button>`;
}
export function areaForm(s,id){
 const a=areaList(s).find(a=>a.id===id),used=a&&s.goals.some(g=>g.area===a.id);
 return `<input type="hidden" name="id" value="${esc(a?.id)}"><label>Nombre<input name="area-name" required maxlength="30" value="${esc(a?.name)}"></label><fieldset><legend>Color</legend>${swatches('area-tint',a?.tint||free(s))}</fieldset>${a?.own?used?'<p class="muted">Para quitarla, pasa antes sus sueños a otra área.</p>':`<button type="button" data-action="drop-area" data-id="${esc(a.id)}">Quitar esta área</button>`:''}`;
}
