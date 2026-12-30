// El camino de cada sueño: etapas, un paso principal al día, calendario de avances y cierre semanal.
import {icons} from './icons.js?v=113';
import {GOALS,BASE,AREAS,key,shift,fromKey,weekStart,plan,uid} from './model.js?v=113';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const PATHS={
 lenguas:[['Rutina de escucha',['Escuchar un audio corto en inglés y repetir cinco frases','Ver un video de cinco minutos con subtítulos en inglés','Escuchar una canción y buscar tres palabras nuevas']],['Presentarme',['Escribir cinco frases sobre mí en inglés','Practicar mi presentación en voz alta','Grabarme presentándome y escucharme']],['Conversar 10 minutos',['Responder tres preguntas en voz alta','Contar mi día en inglés durante dos minutos','Conversar diez minutos con alguien o con una app']],['Prueba de nivel',['Hacer una parte de una prueba de nivel gratuita','Repasar lo que más me costó','Elegir la meta de los próximos meses']]],
 visa:[['Leer requisitos oficiales',['Leer los requisitos en el sitio oficial de la embajada','Anotar mis dudas y buscar la respuesta oficial']],['Reunir documentos',['Confirmar un documento en el sitio oficial','Guardar un documento en mi carpeta','Revisar la vigencia de mi pasaporte']],['Formulario DS-160',['Reunir los datos que pide el formulario','Avanzar una sección del formulario oficial','Revisar lo escrito con calma']],['Pago y cita',['Consultar el costo y las fechas en el sitio oficial','Definir cuándo pagar y pedir la cita']],['Preparar entrevista',['Practicar una pregunta en voz alta','Ordenar los documentos que voy a llevar']]],
 empleo:[['Definir mi estilo',['Guardar cinco referencias que me encanten','Escribir tres palabras que describan mi estilo','Fotografiar un rincón antes y después']],['Tres proyectos propios',['Elegir un espacio pequeño para transformar','Avanzar en el styling y tomar fotos','Editar las fotos del proyecto']],['Portafolio publicado',['Escoger las mejores fotos','Escribir la historia de un proyecto','Subir un proyecto al portafolio']],['Enviar propuestas',['Buscar una marca o lugar que me inspire','Escribir una propuesta corta','Enviar una propuesta o hacer seguimiento']]],
 universidad:[['Calendario de entregas',['Anotar las próximas entregas y sus fechas','Ordenar las entregas por prioridad']],['Bloques de estudio',['Avanzar en la entrega más cercana','Repasar los apuntes de una clase']],['Liderar un proyecto',['Proponer una idea a mi equipo','Repartir tareas y acordar una fecha']]],
 marcas:[['Hablar con cinco marcas',['Escribir a una marca con tres preguntas','Anotar lo que aprendí de una conversación']],['Elegir un problema',['Comparar lo que más se repite','Escribir el problema en una frase']],['Prototipo',['Dibujar una pantalla en papel','Mostrar el dibujo a una persona']],['Primera marca de prueba',['Invitar a una marca a probarlo','Anotar una mejora']]],
 casa:[['Conocer mis gastos',['Registrar los gastos de hoy','Separar los gastos por categoría']],['Meta mensual',['Elegir cuánto puedo ahorrar este mes','Registrar un ahorro, aunque sea pequeño']],['Fondo de emergencia',['Definir de cuánto será mi fondo','Registrar el ahorro del fondo']],['Cuota inicial',['Comparar opciones de vivienda','Registrar el avance de la cuota inicial']]],
 carro:[['Definir uso y presupuesto',['Escribir para qué usaré el carro','Anotar un presupuesto realista']],['Comparar costo total',['Anotar un costo: seguro, impuestos o gasolina','Comparar dos modelos']],['Plan de ahorro',['Definir un aporte mensual','Registrar el aporte del carro']]],
 viajes:[['Lista de destinos',['Añadir un destino y por qué me emociona','Guardar un programa y verificar quién lo organiza']],['Elegir uno',['Comparar dos destinos o programas','Leer experiencias de otras personas']],['Presupuesto y fechas',['Averiguar el costo de los pasajes','Elegir unas fechas posibles']],['Primer viaje o voluntariado',['Hacer una lista de lo que necesito','Confirmar una reserva o inscripción']]],
 salud:[['Agua y horarios',['Anotar a qué hora comí hoy','Dejar lista una fruta o verdura para mañana']],['Planear tres almuerzos',['Escribir tres almuerzos para la semana','Hacer la lista del mercado']],['Semana preparada',['Preparar una porción para mañana','Planear las comidas de la semana']]],
 actividad:[['Dos días por semana',['Entrenar al ritmo que se sienta bien','Caminar a buen paso']],['Tres días por semana',['Entrenar fuerza','Alternar caminar y trotar']],['Correr 20 minutos seguidos',['Correr suave y sin prisa','Alternar cinco minutos corriendo y uno caminando']],['Una carrera de 5 km',['Buscar una carrera cercana','Correr un poco más que la última vez']]],
 piel:[['Rutina de tres pasos',['Limpiar, hidratar y usar protector']],['Protector diario',['Reaplicar el protector solar']],['Revisión con dermatología si la necesito',['Anotar mis dudas para la consulta']]],
 pareja:[['Gesto diario',['Contarle algo bueno de hoy','Agradecerle algo concreto']],['Cita semanal',['Proponer un plan sencillo para los dos','Apartar un rato sin celular']],['Un plan juntos cada mes',['Elegir juntos el plan del mes']]],
 equilibrio:[['Registrar el ánimo',['Anotar cómo me siento y por qué']],['Reconocer qué ayuda',['Escribir algo que hoy me hizo bien']],['Mi plan para días difíciles',['Escribir a quién llamar y qué me calma']]]
};
export const EFFORT={suave:['Suave: un paso de 10 minutos',10,0,0],normal:['Normal: un paso de 15 y otro corto',15,5,20],intenso:['Intenso: un paso de 25 y otro más largo',25,10,25]};
const effort=s=>EFFORT[Object.hasOwn(EFFORT,s.effort)?s.effort:'normal'];
// Angie y sus apodos reciben las metas que ella ya definió.
export const isAngie=name=>/gie(\s|$)/i.test(String(name||'Angie').trim());
const template=id=>PATHS[id].map(([title,steps],i)=>({id:id+'-e'+(i+1),title,steps:[...steps]}));
export const now=g=>(g.stages||[]).find(e=>!e.done);
const active=s=>s.goals.filter(g=>g.active!==false&&now(g));
export function focus(s){const list=active(s),ids=s.focus||list.slice(0,3).map(g=>g.id);return ids.map(id=>list.find(g=>g.id===id)).filter(Boolean).slice(0,3)}
const records=(s,stage,before)=>Object.keys(s.days).filter(k=>k<before).sort().reverse().flatMap(k=>s.days[k].tasks.filter(t=>t.path&&t.stage===stage).map(t=>({k,...t})));
// Tres intentos sin hacerse: conviene partir el paso en algo más pequeño.
export function stuck(s,g,today=key()){
 const e=now(g);if(!e)return false;
 const last=records(s,e.id,today).filter(t=>!e.edited||t.k>=e.edited).slice(0,3);
 return last.length===3&&last.every(t=>!t.done);
}
export const CLOSE='step-cierre';
export function steps(s,k){
 const list=active(s);if(!list.length)return [];
 const wd=(fromKey(k).getDay()+6)%7,week=Math.round(Date.parse(weekStart(k)+'T00:00Z')/6048e5),[,main,small,move]=effort(s);
 const step=(g,minutes)=>{const e=now(g),n=records(s,e.id,k).filter(t=>t.done).length;return {id:'step-'+g.id,goal:g.id,stage:e.id,path:true,period:'Tarde',minutes,title:e.steps?.length?e.steps[n%e.steps.length]:'Avanzar en: '+e.title}};
 const body=list.find(g=>g.id==='actividad'),chosen=focus(s);
 if(wd===6)return [...(body&&move?[{id:'step-paseo',goal:'actividad',path:true,period:'Tarde',minutes:15,title:'Paseo tranquilo o descanso activo'}]:[]),{id:CLOSE,goal:'personal',path:true,period:'Noche',minutes:10,title:'Cierre de la semana: celebrar y elegir el rumbo'}];
 const first=chosen[(chosen.length===3?[0,2,0,1,0,2]:[0,1,0,1,0,1])[wd]%chosen.length],out=first?[step(first,wd===5&&main===15?20:main)]:[];
 if(!small)return out;
 const moving=body&&!chosen.includes(body),others=list.filter(g=>!chosen.includes(g)&&g!==body&&!BASE.some(t=>t.goal===g.id));
 if(moving&&wd%2===0)out.push(step(body,move));
 else if(others.length)out.push(step(others[(moving?week*3+(wd-1)/2:week*6+wd)%others.length],small));
 return out;
}
// Tareas sugeridas por versiones anteriores: el camino las reemplaza.
const OLD=['ingles','uni','fr','gym','estilo','pt','marca','uni2','it','run','visa','fr2','marca2','trabajo','pt2','gym2','ahorro','carro','it2','viaje','plan','descanso'];
// Lo hecho o fotografiado hoy se conserva; solo cambia lo que sigue pendiente.
export function refreshToday(s,today=key()){
 const d=s.days[today];if(!d)return;
 const mine=t=>t.path||OLD.includes(t.id)||BASE.some(b=>b.id===t.id);
 d.tasks=d.tasks.filter(t=>!mine(t)||t.done||t.rewarded||t.skipped&&!t.path||d.evidence.some(e=>e.task===t.id));
 for(const t of plan({...s,days:{...s.days,[today]:undefined}},today).tasks)if(mine(t)&&!d.tasks.some(x=>x.id===t.id))d.tasks.push(t);
}
// Añade lo que falte sin tocar nada de lo que ya existe. Se hace una sola vez por espacio.
export function prepare(s){
 if(s.path||!isAngie(s.owner))return false;
 for(const g of GOALS)if(!s.goals.some(x=>x.id===g.id))s.goals.push({...g});
 for(const g of s.goals)if(!g.stages&&Object.hasOwn(PATHS,g.id))g.stages=template(g.id);
 s.focus??=['lenguas','visa','empleo'];s.path=1;refreshToday(s);return true;
}
export function stageDone(s,goalId,stageId,done=true){
 const g=s.goals.find(g=>g.id===goalId),e=g?.stages?.find(e=>e.id===stageId);if(!e)return false;
 if(done)e.done=key();else delete e.done;
 const earned=done&&!e.rewarded;if(earned){e.rewarded=true;s.coins+=10}
 refreshToday(s);return earned;
}
export const lines=(text,max,what)=>{const l=String(text||'').split('\n').map(x=>x.trim()).filter(Boolean);if(l.length>max||l.some(x=>x.length>100))throw Error('Escribe hasta '+max+' '+what+' de 100 caracteres.');return l};
export function stageFields(g){
 const box=(e,i)=>`<details class="stage-edit"><summary>${e?`${i+1}. ${esc(e.title)}`:'Añadir una etapa'}</summary><input type="hidden" name="stage" value="${esc(e?.id)}"><label>Etapa<input name="stage-title" maxlength="100" value="${esc(e?.title)}" placeholder="Mi próxima etapa"></label><label>Actividades, una por línea<textarea name="stage-steps" maxlength="900" placeholder="Algo que pueda hacer en unos minutos">${esc(e?.steps?.join('\n'))}</textarea></label></details>`;
 return `<h3>Etapas del camino</h3><p>Cada actividad puede aparecer como tu paso del día. Deja el nombre vacío para quitar una etapa.</p>${(g.stages||[]).map(box).join('')}${box(null)}`;
}
export function saveStages(s,g,fd){
 const ids=fd.getAll('stage'),titles=fd.getAll('stage-title'),texts=fd.getAll('stage-steps'),old=g.stages||[];
 const next=ids.map((id,i)=>{
  const title=titles[i].trim(),list=lines(texts[i],8,'actividades');
  if(!title){if(list.length&&!id)throw Error('Escribe el nombre de la etapa.');return null}
  const e=old.find(e=>e.id===id)||{id:uid()},same=e.title===title&&(e.steps||[]).join('\n')===list.join('\n');
  return {...e,title,steps:list,...(same?{}:{edited:key()})};
 }).filter(Boolean);
 if(next.length>10)throw Error('Un camino puede tener hasta 10 etapas.');
 g.stages=next;
}
export function focusFields(s){
 const list=active(s),chosen=focus(s);
 return [0,1,2].map(i=>`<label>${['Primer','Segundo','Tercer'][i]} sueño en foco<select name="focus"><option value="">Ninguno</option>${list.map(g=>`<option value="${esc(g.id)}" ${chosen[i]===g?'selected':''}>${esc(g.title)}</option>`).join('')}</select></label>`).join('')+
 `<label>Ritmo diario<select name="effort">${Object.entries(EFFORT).map(([k,[name]])=>`<option value="${k}" ${effort(s)===EFFORT[k]?'selected':''}>${name}</option>`).join('')}</select></label>`;
}
export function saveFocus(s,fd){
 s.focus=[...new Set(fd.getAll('focus').filter(Boolean))];s.effort=fd.get('effort');refreshToday(s);
}
export function closingFields(s,today=key()){
 const from=weekStart(today),days=Array.from({length:7},(_,i)=>s.days[shift(from,i)]).filter(Boolean),done=days.flatMap(d=>d.tasks).filter(t=>t.done);
 const rows=s.goals.map(g=>[g,done.filter(t=>t.goal===g.id).length]).filter(r=>r[1]).sort((a,b)=>b[1]-a[1]).slice(0,5);
 return `<p>${rows.length?'Esta semana avanzaste en:':'Esta semana fue de descanso. La próxima empieza de cero.'}</p>${rows.length?`<ul class="week-sum">${rows.map(([g,n])=>`<li>${esc(g.title)} <b>${n}</b></li>`).join('')}</ul>`:''}
 <label>¿Qué te ayudó y qué quieres cambiar? (opcional)<textarea name="note" maxlength="1000">${esc(s.closings?.[from]?.note)}</textarea></label>${active(s).length?'<h3>La próxima semana</h3>'+focusFields(s):''}`;
}
export function saveClosing(s,fd,today=key()){
 (s.closings??={})[weekStart(today)]={note:String(fd.get('note')||'').trim(),at:new Date().toISOString()};
 if(fd.has('effort'))saveFocus(s,fd);
}
const button=(action,label,data='',more='')=>`<button data-action="${action}" ${data} ${more}>${label}</button>`;
export function pathPanel(s,lock){
 if(!active(s).length)return '';
 const list=focus(s);
 return `<section class="panel path-panel"><div class="panel-title"><div><p class="eyebrow">MI RUMBO</p><h2>${list.length===1?'Mi sueño en foco':'Mis sueños en foco'}</h2></div>${button('focus','Cambiar','',lock)}</div>
 <p class="muted">Un paso principal al día. Los demás sueños se turnan con pasos cortos y nada se pierde si cambias de foco.</p>
 <ol>${list.map(g=>{const e=now(g);return `<li><span class="dot ${esc(g.area)}"></span><div><b>${esc(g.title)}</b><small>Etapa ${g.stages.indexOf(e)+1} de ${g.stages.length}: ${esc(e.title)}</small></div></li>`}).join('')||'<li>Elige hasta tres sueños para empezar.</li>'}</ol>${button('closing',icons.moon+' Hacer mi cierre semanal','','class="secondary"'+lock)}</section>`;
}
export function road(s,g,lock){
 if(!g.stages?.length)return '';
 const e=now(g),n=g.stages.filter(e=>e.done).length,ref=`data-id="${esc(g.id)}"`;
 return `<div class="road"><p><b>${e?'Etapa '+(g.stages.indexOf(e)+1)+' de '+g.stages.length+': '+esc(e.title):'¡Camino completo!'}</b></p>
 ${e&&stuck(s,g)?`<p class="hint">Este paso se ha resistido. ¿Lo partimos en algo más pequeño?</p>`:''}
 ${e?button('stage-done',icons.check+' Ya logré esta etapa',ref+` data-value="${esc(e.id)}"`,lock):''}
 <details><summary>Ver el camino · ${n} de ${g.stages.length}</summary><ol>${g.stages.map(x=>`<li class="${x.done?'done':x===e?'now':''}"><b>${esc(x.title)}</b>${x.done?button('stage-undo','Deshacer',ref+` data-value="${esc(x.id)}"`,lock):x.steps?.length?`<small>${x.steps.map(esc).join(' · ')}</small>`:''}</li>`).join('')}</ol></details></div>`;
}
export function calendar(s,month,today=key()){
 const first=month+'-01',start=weekStart(first),name=new Intl.DateTimeFormat('es-CO',{month:'long',year:'numeric'}).format(fromKey(first)),area=id=>s.goals.find(g=>g.id===id)?.area;
 const seen=new Set();let total=0;
 const cells=Array.from({length:42},(_,i)=>shift(start,i)).filter((k,i,all)=>i<35||all.slice(35).some(x=>x.startsWith(month))).map(k=>{
  if(!k.startsWith(month))return '<span class="blank"></span>';
  const done=(s.days[k]?.tasks||[]).filter(t=>t.done),areas=[...new Set(done.map(t=>area(t.goal)).filter(Boolean))];areas.forEach(a=>seen.add(a));if(done.length)total++;
  return `<button data-action="open-day" data-id="${k}" class="${k===today?'today':''}" ${k>today?'disabled':''} aria-label="${Number(k.slice(-2))}, ${done.length} ${done.length===1?'logro':'logros'}">${Number(k.slice(-2))}<span>${areas.map(a=>`<i class="dot ${a}"></i>`).join('')}</span></button>`;
 }).join('');
 return `<section class="panel area-panel calendar"><div class="panel-title"><div><p class="eyebrow">CALENDARIO DE AVANCES</p><h2>${name}</h2></div><div class="controls">${button('month-prev',icons.prev,'aria-label="Mes anterior"')}${button('month-next',icons.next,'aria-label="Mes siguiente"',month>=today.slice(0,7)?'disabled':'')}</div></div>
 <p class="muted">${total?total+(total===1?' día':' días')+' con avances. Cada color es una parte de tu vida.':'Cada paso que completes pintará un puntito aquí.'}</p>
 <div class="month"><b>L</b><b>M</b><b>M</b><b>J</b><b>V</b><b>S</b><b>D</b>${cells}</div><p class="legend">${AREAS.filter(a=>seen.has(a[0])).map(a=>`<span><i class="dot ${a[0]}"></i>${a[2]}</span>`).join('')}</p></section>`;
}
