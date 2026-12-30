import {games,playground,startGame,saveCare,bedtimeMessage} from './play.js?v=070';
import {meow} from './sounds.js?v=070';
import {needs} from './needs.js?v=070';
import {MOOD_TASK,moodPanel,moodList,moods,saveMood,removeMood} from './moods.js?v=070';
import {playSong,stopSong,setVolume,buySong,hasSong,player} from './music.js?v=070';
import {records,sceneDeck,playerBar} from './turntable.js?v=070';
import {rewards,upgrade,confirmUpgrade} from './expansion.js?v=070';
import {dailyLine} from './lines.js?v=070';
import {room,market} from './room.js?v=070';
import {care,careTask} from './treasures.js?v=070';
import {invitation} from './connect.js?v=070';
import {kittenArt} from './kittens.js?v=070';
import {settings,habits,habitFields,checkHabit,planFields,savePlan,managePlan,updateToday} from './practice.js?v=070';
import {adoption,collection,trophy} from './adoption.js?v=070';
import {activeDays,YEAR_REWARDS} from './collection.js?v=070';
import {icons,goalIcons} from './icons.js?v=070';
let skippedAdoption=false;
import {AREAS,GOALS,SHOP,key,shift,fromKey,fresh,plan,ensure,complete,buy,counts,weekly,goalStats,level,valid,migrate,uid} from './model.js?v=070';
import * as cloud from './cloud.js?v=070';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=k=>new Intl.DateTimeFormat('es-CO',{weekday:'short',day:'numeric',month:'short'}).format(fromKey(k));
const safeRead=(k)=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const LOCAL='catlendar:v2',CACHE='catlendar:cloud-cache-v2';
const incoming=invitation(),saved=cloud.config();
let cfg=incoming||saved,cache=cfg&&saved?.token===cfg.token?safeRead(CACHE):null,local=safeRead(LOCAL);
let s=cfg?(valid(cache?.state)?cache.state:fresh()):valid(local)?local:migrate(safeRead('catlendar:v1'));
let rev=cache?.revision??0, dirty=!!cache?.dirty, role=cfg?cache?.role||'pending':'local', ready=!cfg, syncing=false, again=false, conflict=false;
let page='hoy',day=key(),week=key(),toastTimer,saveTimer;
const readOnly=()=>role==='viewer'||role==='pending'||!ready;
const status=t=>$('#sync').textContent=t;
function toast(t){$('#toast').textContent=t;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,3800)}
function persist(){try{if(cfg)localStorage.setItem(CACHE,JSON.stringify({state:s,revision:rev,dirty,role}));else localStorage.setItem(LOCAL,JSON.stringify(s));return true}catch{toast('No se pudo guardar en este dispositivo.');return false}}
function changed(){if(readOnly())return;dirty=!!cfg;persist();if(cfg){status('Cambios pendientes de sincronizar…');clearTimeout(saveTimer);saveTimer=setTimeout(sync,450)}render()}
async function sync(){if(!cfg||!ready||conflict||role!=='editor'||!dirty)return;if(syncing){again=true;return}syncing=true;status('Guardando en la nube…');try{const snapshot=structuredClone(s);for(const d of Object.values(snapshot.days)){for(const e of d.evidence){if(e.photo&&!e.uploaded){const data=await cloud.localPhoto(e.id);if(!data)throw Error('No se encuentra una foto pendiente en este dispositivo');await cloud.upload(cfg,e.id,data);e.uploaded=true;const current=Object.values(s.days).flatMap(x=>x.evidence).find(x=>x.id===e.id);if(current)current.uploaded=true}}}const result=await cloud.write(cfg,snapshot,rev);rev=result.revision;dirty=JSON.stringify(s)!==JSON.stringify(snapshot);persist();status(dirty?'Cambios pendientes…':'Guardado en la nube');if(dirty)again=true}catch(e){dirty=true;persist();conflict=/conflicto/i.test(e.message);if(conflict)showConflict();else status('Guardado localmente · reintentando');toast(e.message)}finally{syncing=false;if(again&&!conflict){again=false;setTimeout(sync,250)}}}
function showConflict(){
 status('Hay cambios pendientes en este navegador.');
 openDialog('<h2>Hay cambios en otro dispositivo</h2><p>Conservamos tu copia local. Si decides cargar la versión compartida, se descartarán tus cambios pendientes.</p>'+btn('Usar la versión compartida','recover'));
}
async function refresh(){
 if(!cfg||syncing||dirty||conflict||$('#dialog').open||document.activeElement?.id==='note')return;
 if(!ready)return boot();
 try{
  const r=await cloud.read(cfg);
  if(dirty||syncing||conflict||$('#dialog').open)return;
  if(r.state&&valid(r.state)&&r.revision>rev){s=r.state;rev=r.revision;role=r.role;persist();render()}
  status('Sincronizado');
 }catch{status('Sin conexión · reintentando')}
}
let opening=false;
async function boot(){
 if(!cfg){status('Solo en este navegador');render();return}
 if(opening)return;
 opening=true;
 try{
  const r=await cloud.read(cfg);
  if(r.state&&!valid(r.state))throw Error('Formato incompatible');
  if(!['editor','viewer'].includes(r.role))throw Error('Acceso inválido');
  if(incoming&&saved?.token!==incoming.token&&safeRead(CACHE)?.dirty)throw Error('Hay cambios pendientes. Abre el enlace anterior para sincronizarlos.');
  if(incoming)cloud.setConfig(cfg);
  role=r.role;ready=true;
  if(dirty&&role==='editor'){
   if(r.revision!==rev){conflict=true;showConflict()}else sync()
  }else{
   const seed=!r.state&&role==='editor'&&(valid(local)||safeRead('catlendar:v1')?.version===1);
   s=r.state||(seed?(valid(local)?local:migrate(safeRead('catlendar:v1'))):fresh());
   rev=r.revision;dirty=!!seed;persist();status('Sincronizado');
   if(seed)sync();
  }
  render();
 }catch(e){
  ready=valid(cache?.state)&&role!=='pending';render();status('Sin conexión · reintentando');
  if(!ready)$('#view').innerHTML='<section class="panel"><h2>No se pudo abrir el enlace</h2><p>'+esc(e.message)+'</p>'+btn('Reintentar','retry')+'</section>';
 }finally{opening=false}
}
const area=id=>AREAS.find(a=>a[0]===id)||['',icons.paw,'Personal'];
const goal=id=>s.goals.find(g=>g.id===id)||{title:'Personal',area:'bienestar'};
const btn=(label,action,extra='')=>'<button data-action="'+action+'" '+extra+'>'+label+'</button>';
const lock=()=>readOnly()?' disabled':'';
const heading=(tag,title,sub)=>'<header class="heading"><p class="eyebrow">'+tag+'</p><h1>'+title+'</h1><p>'+sub+'</p></header>';
const pet=()=>{let p=s.pet||{name:'Tu minino',color:'orange'};let items=Object.values(s.equipped).map(id=>SHOP.find(x=>x.id===id)?.icon||'').join(' ');return '<div class="pet-art '+esc(p.color)+'"><span class="spark one">'+icons.spark+'</span><span class="spark two">'+icons.heart+'</span>'+kittenArt(p.color,s.equipped)+'<span class="pet-items">'+items+'</span>'+trophy(s,key())+'</div>'};
const progress=(n,d)=>'<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+(d?Math.round(n/d*100):0)+'"><i style="width:'+(d?Math.min(100,n/d*100):0)+'%"></i></div>';
function render(){
 if(!ready){$('#view').innerHTML='<p class="empty">Preparando tu espacio…</p>';return}
 document.documentElement.dataset.theme=s.theme==='dark'?'dark':'light';document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));const gate=!s.pet&&!skippedAdoption&&!readOnly();
 $('.shell').classList.toggle('adopting',gate);
 if(gate){$('#view').innerHTML=adoption();return}
 let body='';if(page==='hoy')body=home();if(page==='suenos')body=dreams();if(page==='historial')body=history();if(page==='minino')body=kitten();if(page==='ajustes')body=settings(s,lock());if(page==='habitos')body=habits(s,lock());$('#view').innerHTML=(role==='viewer'?'<div class="info">Modo acompañante · solo lectura</div>':'')+body}
function home(){const d=plan(s,day),c=counts(d),name=esc(s.pet?.name||'tu minino'),current=day===key(),future=day>key();const order=['Mañana','Tarde','Noche','Personal'];const list=d.tasks.filter(t=>t.id!==MOOD_TASK);const groups=[...new Set(list.map(t=>t.period))].sort((a,b)=>order.indexOf(a)-order.indexOf(b));return '<button data-page="ajustes" class="routine-link">'+icons.settings+' Rutina</button>'+heading('TU REFUGIO DIARIO',current?'Hola, Angie':'Un recuerdo, una huellita',dailyLine(day))+(current?bedtimeMessage(s,d):'')+moodPanel(d,{esc,current,lock:future?' disabled':lock()})+
'<section class="hero"><div><p class="eyebrow">'+icons.heart+' JUNTOS, PASO A PASO</p><h2>'+(s.pet?'Un día con '+name:'Adopta un compañero de sueños')+'</h2><p>'+(s.pet?'Cada pequeño esfuerzo cuenta. Descansar también es avanzar.':'Elige a tu minino, ponle nombre y construyan recuerdos juntos.')+'</p>'+(s.pet?'<span class="pill">Nivel '+level(s)+' · '+s.coins+' huellitas</span>':btn('Adoptar mi minino','adopt','class="primary"'+lock()))+'</div>'+pet()+'</section>'+
'<div class="metrics"><article><span>'+icons.spark+' Misiones</span><strong>'+c.done+' / '+c.total+'</strong>'+progress(c.done,c.total)+'</article><article><span>'+icons.paw+' Huellitas</span><strong>'+s.coins+'</strong><small>Para tu minino</small></article><article><span>'+icons.leaf+' Crecimiento</span><strong>Nivel '+level(s)+'</strong>'+progress(s.xp%15,15)+'</article></div>'+
'<div class="columns"><section class="panel"><div class="panel-title"><div><p class="eyebrow">MI RUTINA</p><h2>'+esc(fmt(day))+'</h2></div><div class="controls">'+btn(icons.prev,'day-prev','aria-label="Día anterior"')+btn('Hoy','day-today')+btn(icons.next,'day-next','aria-label="Día siguiente"')+'</div></div><p class="muted">Completa, adapta o descansa. Cada misión aporta 2 huellitas la primera vez.</p>'+
(groups.length?groups.map(period=>'<h3 class="period">'+esc(period)+'</h3>'+list.filter(t=>t.period===period).map(t=>task(t,d,future)).join('')).join(''):'<p class="empty">Un espacio libre para ti.</p>')+(!future?btn('+ Agregar microtarea','add-task','class="secondary"'+lock()):'')+'</section>'+
'<div class="stack"><section class="panel"><p class="eyebrow">MI ÁLBUM</p><h2>Evidencias del día</h2>'+evidenceList(d.evidence)+(!future?btn('+ Guardar recuerdo','evidence','class="secondary"'+lock()):'')+'</section></div></div>'}
function task(t,d,future){if(t.id===MOOD_TASK)return '<article class="mission '+(t.done?'done':'')+'"><label><span><strong>'+esc(t.title)+'</strong><small>'+moods(d).map(m=>esc(m.mood)).join(' · ')+'</small></span></label><div class="mission-actions"><button data-page="hoy">Ver en Mi día</button></div></article>';const proofs=d.evidence.filter(e=>e.task===t.id);const g=goal(t.goal),a=area(g.area),disabled=future?' disabled':lock();return '<article class="mission '+(t.done?'done':t.skipped?'skipped':'')+'"><label><input type="checkbox" data-task="'+esc(t.id)+'" '+(t.done?'checked':'')+disabled+'><span><strong>'+(t.group?esc(t.group)+' · ':'')+esc(t.title)+'</strong><small>'+'<span class="emblem '+a[0]+'">'+(goalIcons[g.id]||a[1])+'</span> '+esc(g.title)+' · '+Number(t.minutes)+' min'+(t.skipped?' · descanso':'')+'</small></span></label><div class="mission-actions">'+(proofs.length?btn(icons.check+' Ver evidencia'+(proofs.length>1?'s':''),'proofs','data-id="'+esc(t.id)+'" class="saved"'):'')+btn(icons.photo+(proofs.length?' Otra':t.done?' Falta evidencia':' Evidencia'),'evidence','class="'+(t.done&&!proofs.length?'pending':'')+'" data-id="'+esc(t.id)+'"'+disabled)+btn(t.skipped?'Retomar':'Pausar','skip','data-id="'+esc(t.id)+'"'+disabled)+'</div></article>'}
function evidenceList(es){return es.length?'<div class="evidence-list">'+es.map(e=>'<article><button class="evidence-icon" aria-label="Ver evidencia" data-action="view-evidence" data-id="'+esc(e.id)+'">'+(e.photo?icons.photo:icons.note)+'</button><div><strong>'+esc(e.title)+'</strong><p>'+esc(e.note||'Recuerdo guardado')+'</p></div></article>').join('')+'</div>':'<p class="empty">Tus pequeños logros tendrán un lugar aquí.</p>'}
function dreams(){return heading('MI VIDA SOÑADA','Un universo de posibilidades','Avanza en lo que importa. Los números son acciones realizadas, no una medida de tu valor.')+AREAS.map(a=>'<section class="panel area-panel dream '+a[0]+'"><h2>'+a[1]+' '+a[2]+'</h2><div class="goal-grid">'+s.goals.filter(g=>g.area===a[0]).map(g=>{const p=goalStats(s,g.id);return '<article class="goal"><div class="panel-title"><h3>'+(goalIcons[g.id]||a[1])+' '+esc(g.title)+'</h3><button aria-label="Editar sueño" data-action="edit-goal" data-id="'+esc(g.id)+'"'+lock()+'>'+icons.brush+'</button></div><p>'+esc(g.description)+'</p>'+progress(p.done,p.total)+'<small>'+p.done+' acciones · '+p.evidence+' recuerdos'+(g.active===false?' · en pausa':'')+'</small></article>'}).join('')+'</div></section>').join('')}
function history(){const rows=weekly(s,week),done=rows.reduce((n,r)=>n+r.done,0),total=rows.reduce((n,r)=>n+r.total,0),keys=Object.keys(s.days).sort().reverse();return heading('HUELLAS EN EL TIEMPO','Recuerdos y progreso','Cada registro cuenta una parte de tu historia.')+'<section class="panel"><div class="panel-title"><h2>Resumen semanal</h2><div class="controls">'+btn(icons.prev,'week-prev')+btn('Esta semana','week-today')+btn(icons.next,'week-next')+'</div></div><p class="muted">'+esc(fmt(rows[0].date))+' – '+esc(fmt(rows[6].date))+' · '+done+' de '+total+' misiones registradas</p><div class="week-chart">'+rows.map(r=>'<button class="week-day" data-action="open-day" data-id="'+r.date+'"><span class="bar-track"><i style="height:'+(r.total?Math.max(4,r.done/r.total*100):0)+'%"></i></span><strong>'+r.done+'</strong><small>'+esc(fmt(r.date))+'</small></button>').join('')+'</div></section><section class="panel area-panel"><h2>Mi línea del tiempo</h2>'+(keys.length?keys.map(k=>{const d=s.days[k],c=counts(d);return '<article class="timeline"><div class="panel-title"><button data-action="open-day" data-id="'+esc(k)+'">'+esc(fmt(k))+' · '+esc(k)+'</button><span class="pill">'+c.done+' / '+c.total+'</span></div>'+moodList(d,esc)+'<p>'+esc(d.notes||'')+'</p>'+evidenceList(d.evidence)+'</article>'}).join(''):'<p class="empty">Aún no hay días registrados.</p>')+'</section>'}
function kitten(){
 if(s.pet)return room(s,lock(),task,esc);
 return heading('MI MININO','Hola, Angie','Elige a tu compañero para empezar a decorar su casita.')+'<section class="hero">'+btn('Adoptar','adopt','class="primary"'+lock())+pet()+'</section>';
}
function taskDay(){return page==='minino'?key():day}
function evidencePrompt(id,date){
 const t=plan(s,date).tasks.find(t=>t.id===id);
 const label=t?t.title:'';
 openDialog(`<h2>${t?'Guarda tu evidencia':'Guarda un recuerdo'}</h2>
 <p>${t?'Angie, añade una foto o cuenta cómo te fue.':'Añade una nota, un enlace o una foto.'}</p>
 <form data-form="evidence"><input type="hidden" name="task" value="${esc(id)}">
 <input type="hidden" name="date" value="${date}">
 ${field('Título','title',label)}
 <label class="upload">${icons.photo} Adjuntar foto<input type="file" name="photo" accept="image/*"></label>
 <label>Nota o enlace<textarea name="note" maxlength="2000" placeholder="Hoy logré…"></textarea></label>
 <p role="alert" class="form-error"></p>
 <button class="primary" type="submit">Guardar evidencia</button></form>`);
 if(t?.done)$('#dialog > button').textContent='Añadir más tarde';
}
function markTask(id,checked){
 const date=taskDay();
 if(readOnly()||date>key())return;
 const earned=complete(s,date,id,checked);
 changed();
 if(checked&&!s.days[date].evidence.some(e=>e.task===id))evidencePrompt(id,date);
 else if(earned)toast('¡Dos huellitas para ti!');
}

// Actualiza solo el tocadiscos, para no interrumpir lo que se está haciendo.
function showMusic(){
 const focus=document.activeElement?.dataset?.id,box=$('.records');
 if(box){
  const top=$('#dialog').scrollTop;box.outerHTML=records(s,lock());$('#dialog').scrollTop=top;
  if(focus)$('.records [data-id="'+focus+'"]')?.focus({preventScroll:true});
 }
 if($('.player'))$('.player').outerHTML=playerBar(s);
 if($('.turntable'))$('.turntable').outerHTML=sceneDeck(s);
}
function openDialog(html){$('#dialog > button').textContent='Cerrar';$('#dialog').scrollTop=0;$('#dialog-body').innerHTML=html;$('#dialog').showModal()}
const field=(label,name,value='',type='text')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" required></label>';
function form(title,kind,body){openDialog('<h2>'+title+'</h2><form data-form="'+kind+'">'+body+'<button class="primary" type="submit">Guardar</button></form>')}
function goalOptions(){return s.goals.filter(g=>g.active!==false).map(g=>'<option value="'+esc(g.id)+'">'+esc(g.title)+'</option>').join('')}
function findEvidence(id){return Object.values(s.days).flatMap(d=>d.evidence).find(e=>e.id===id)}
function finishCare(id){
 if(readOnly()||!saveCare(s,id))return;
 if($('#dialog').open)$('#dialog').close();
 changed();
 const scene=$('.scene');
 scene?.classList.add('react-'+id);
 if(scene&&scene.getBoundingClientRect().top<0)scene.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
async function action(a,id,value){if(['close','day-prev','day-next','day-today','week-prev','week-next','week-today','open-day','view-evidence','proofs','market','records','disc','disc-stop','retry','recover','theme'].includes(a)){}else if(readOnly())return;
 if(a==='close')return $('#dialog').close();
 if(a==='day-prev'||a==='day-next'||a==='day-today'){day=a==='day-today'?key():shift(day,a==='day-prev'?-1:1);return render()}
 if(a==='week-prev'||a==='week-next'||a==='week-today'){week=a==='week-today'?key():shift(week,a==='week-prev'?-7:7);return render()}
 if(a==='open-day'){day=id;page='hoy';return render()}
 if(a==='theme'){s.theme=s.theme==='dark'?'light':'dark';if(!readOnly())changed();else render();return}
 if(a==='later'){skippedAdoption=true;render();window.scrollTo(0,0);return}
 if(a==='display'){
  const item=YEAR_REWARDS.find(r=>r.day===Number(id));
  if(!item||item.day>activeDays(s,key()))return;
  s.trophy=s.trophy===item.day?null:item.day;changed();window.scrollTo(0,0);return
 }
 if(a==='adopt'&&!s.pet){skippedAdoption=false;render();window.scrollTo(0,0);return}
 if(a==='adopt')return form('Personaliza a tu minino','adopt',field('Nombre de tu minino','name',s.pet?.name||'')+'<label>Pelaje<select name="color">'+['orange','gray','cream','midnight','spots','pink'].map((c,i)=>'<option value="'+c+'" '+(s.pet?.color===c?'selected':'')+'>'+['Naranjita','Gris lunar','Vainilla','Medianoche','Manchitas','Rosa mágico'][i]+'</option>').join('')+'</select></label>');
 if(a==='add-task')return form('Una microtarea para hoy',a,field('¿Qué quieres hacer?','title')+'<label>Meta<select name="goal">'+goalOptions()+'</select></label><label>Minutos<input type="number" name="minutes" min="1" max="120" value="10" required></label><label>Momento<select name="period"><option>Mañana</option><option>Tarde</option><option>Noche</option></select></label>');
 if(a==='edit-goal'){const g=goal(id);return form('Personaliza tu sueño','edit-goal','<input type="hidden" name="id" value="'+esc(id)+'">'+field('Título','title',g.title)+'<label>Descripción<textarea name="description" maxlength="500">'+esc(g.description)+'</textarea></label><label class="inline"><input type="checkbox" name="active" '+(g.active!==false?'checked':'')+'> Incluir en próximas rutinas</label>')}
 if(['new-plan','new-micro','edit-plan'].includes(a))return form(a==='edit-plan'?'Editar actividad':a==='new-plan'?'Crear rutina':'Crear microtarea','plan',planFields(s,id,a==='new-plan'));
 if(a==='toggle-plan'||a==='remove-plan'){
  if(a==='remove-plan'&&!confirm('¿Eliminar esta actividad? Conservarás el historial.'))return;
  managePlan(s,id,a==='remove-plan');return changed()
 }
 if(a==='new-habit')return form('Un cambio pequeño','habit',habitFields());
 if(a==='pause-habit'){const h=s.habits.find(h=>h.id===id);h.archived=!h.archived;return changed()}
 if(a==='win'||a==='retry-habit'){
  const earned=checkHabit(s,id,a==='win'?'win':'retry');changed();
  return toast(earned?'¡Ganaste 3 huellitas!':a==='win'?'Logro registrado':'Mañana puedes volver a intentarlo.')
 }
 if(a==='skip'){const t=ensure(s,taskDay()).tasks.find(x=>x.id===id);if(t){t.skipped=!t.skipped;t.done=false;changed()}return}
 if(a==='mood'){if(day>key())return;const earned=saveMood(s,day,value);changed();return toast(earned?'Momento guardado. ¡Dos huellitas para ti!':'Momento guardado con cariño')}
 if(a==='mood-remove'){removeMood(s,day,id);return changed()}
 if(a==='records')return openDialog(records(s,lock()));
 if(a==='disc'){if(hasSong(s,id))await playSong(id,showMusic);return}
 if(a==='disc-stop'){stopSong();return showMusic()}
 if(a==='disc-buy'){
  if(!buySong(s,id))return;
  changed();showMusic();toast('¡Disco nuevo en tu colección!');
  return playSong(id,showMusic);
 }
 if(a==='save-note'){ensure(s,day).notes=$('#note').value;changed();return toast('Recuerdo guardado')}
 if(a==='evidence')return evidencePrompt(id||'',taskDay());
 if(a==='proofs')return openDialog('<h2>Evidencias</h2>'+evidenceList(plan(s,taskDay()).evidence.filter(e=>e.task===id)));
 if(a==='care'&&s.pet&&Object.hasOwn(care,id)){
  if(id==='pet')meow(plan(s,key()));
  if(Object.hasOwn(games,id)){
   openDialog(playground(s,id));startGame($('.game'),finishCare);return
  }
  return finishCare(id)
 }
 if(a==='quick-care'&&Object.hasOwn(games,id))return finishCare(id);
 if(a==='wake'){const d=ensure(s,key());if(d.care){d.care.asleep=false;d.care.last=null;changed()}return}
 if(a==='visit'&&['home','garden','loft'].slice(0,1+s.expansion).includes(id)){
  s.place=id;changed();return
 }
 if(a==='upgrade'){
  const reward=rewards[s.expansion||0];
  if(reward?.id===id&&s.coins>=reward.cost)return openDialog(confirmUpgrade(reward));
  return
 }
 if(a==='build'&&id!=='friend'){
  if(upgrade(s,id)){$('#dialog').close();changed();window.scrollTo(0,0);toast('¡Estrenamos un espacio!')}
  return
 }
 if(a==='care-done'&&s.pet&&Object.hasOwn(care,id)){
  const t=careTask(ensure(s,key()),id);if(t&&!t.done)markTask(t.id,true);return
 }
 if(a==='market'&&s.pet)return openDialog(market(s,id,lock()));
 if(a==='view-evidence'){const e=findEvidence(id);if(!e)return;openDialog('<h2>'+esc(e.title)+'</h2><p class="pre">'+esc(e.note)+'</p>'+(e.photo?'<p id="photo-view">Cargando foto…</p>':''));if(e.photo){try{let data=await cloud.localPhoto(id);if(!data&&cfg)data=await cloud.download(cfg,id);const v=$('#photo-view');if(v&&typeof data==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data)){v.innerHTML='<img class="photo" alt="Evidencia" src="'+esc(data)+'">'}else if(v)v.textContent='Foto no disponible en este dispositivo.'}catch{if($('#photo-view'))$('#photo-view').textContent='No se pudo recuperar la foto.'}}return}
 if(a==='buy'){if(s.pet&&buy(s,id)){$('#dialog').close();changed();toast('¡Ya está en tu casita!')}return}
 if(a==='equip'){const i=SHOP.find(x=>x.id===id);if(i&&s.owned.includes(id)){if(s.equipped[i.slot]===id)delete s.equipped[i.slot];else s.equipped[i.slot]=id;$('#dialog').close();changed()}return}
 if(a==='retry'){if(!ready)return boot();if(dirty)return sync();return refresh()}
 if(a==='recover'){if(!confirm('¿Descartar los cambios locales pendientes y cargar la versión de la nube?'))return;const r=await cloud.read(cfg);if(!valid(r.state))throw Error('No hay datos compatibles en la nube');s=r.state;rev=r.revision;dirty=false;conflict=false;role=r.role;ready=true;persist();$('#dialog').close();render();status('Guardado en la nube');return}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.page){page=b.dataset.page;render();window.scrollTo(0,0)}else if(b.dataset.action)action(b.dataset.action,b.dataset.id,b.dataset.value).catch(e=>toast(e.message))});
document.addEventListener('input',e=>{if(e.target.id==='volume')return setVolume(e.target.value);if(e.target.id==='note'&&!readOnly()&&day<=key()){ensure(s,day).notes=e.target.value;dirty=!!cfg;persist();if(cfg){clearTimeout(saveTimer);saveTimer=setTimeout(sync,650)}}});
document.addEventListener('change',e=>{if(e.target.dataset.base&&!readOnly()){
 const id=e.target.dataset.base;
 s.disabled=s.disabled.filter(x=>x!==id);
 if(!e.target.checked)s.disabled.push(id);
 updateToday(s,[id]);const open=[...document.querySelectorAll('details')].map(d=>d.open);changed();
 document.querySelectorAll('details').forEach((d,i)=>d.open=open[i]);return;
}
if(e.target.id==='bedtime'&&!readOnly()&&e.target.value){
 s.bedtime=e.target.value;
 const task=s.days[key()]?.tasks.find(t=>t.id==='care-sleep');
 if(task&&!task.done)task.title='Prepararme para dormir a las '+s.bedtime;
 changed();toast('Hora de dormir guardada');return
}
if(e.target.id==='friend-color'){$('#friend-art').innerHTML=kittenArt(e.target.value);return}
if(e.target.id==='category'){$('#dialog-body').innerHTML=market(s,e.target.value,lock());$('#dialog').scrollTop=0;return}
if(e.target.dataset.task)markTask(e.target.dataset.task,e.target.checked);});
document.addEventListener('submit',async e=>{const f=e.target;if(!f.dataset.form)return;e.preventDefault();const fd=new FormData(f),v=n=>String(fd.get(n)||'').trim(),kind=f.dataset.form,submit=f.querySelector('[type=submit]');submit.disabled=true;try{
 if(readOnly())return;
 if(kind==='friend'){
  if(!upgrade(s,'friend',{name:v('name'),color:v('color')})){
   let err=f.querySelector('.form-error');
   if(!err){err=document.createElement('p');err.className='form-error';f.append(err)}
   err.textContent='Elige un nombre diferente y revisa tu saldo de huellitas.';return;
  }
  window.scrollTo(0,0);
 }
 if(kind==='plan')savePlan(s,fd);
 if(kind==='habit'){
  if(!v('title')||!v('instead'))throw Error('Completa ambos campos.');
  (s.habits??=[]).push({id:uid(),title:v('title'),instead:v('instead'),start:key(),logs:{}});
 }
 if(kind==='adopt'){if(!v('name')||v('name').length>40)throw Error('Elige un nombre de hasta 40 caracteres');s.pet={name:v('name'),color:v('color')};page='minino';window.scrollTo(0,0)}
 if(kind==='add-task'){if(!v('title')||v('title').length>120)throw Error('Escribe una microtarea de hasta 120 caracteres');const t={id:uid(),title:v('title'),goal:v('goal'),minutes:Number(v('minutes')),period:v('period'),daily:true};ensure(s,day).tasks.push({...t,done:false,rewarded:false,skipped:false})}
 if(kind==='edit-goal'){const g=goal(v('id'));if(!v('title')||v('title').length>120)throw Error('Título inválido');g.title=v('title');g.description=v('description');g.active=fd.has('active')}
 if(kind==='evidence'){if(!v('title')||v('title').length>240)throw Error('Escribe un título de hasta 240 caracteres');const id=uid(),photo=fd.get('photo'),has=!!photo?.size;if(!has&&!v('note'))throw Error('Agrega una nota o foto');if(has)await cloud.storePhoto(id,await cloud.resizePhoto(photo));ensure(s,v('date')).evidence.push({id,task:v('task'),title:v('title'),note:v('note'),photo:has,uploaded:false})}
 $('#dialog').close();changed();toast('Guardado con cariño')
 }catch(err){if(f.querySelector('.form-error'))f.querySelector('.form-error').textContent=err.message;else toast(err.message)}finally{submit.disabled=false}});
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#acceso='))location.reload()});
window.addEventListener('online',()=>!ready?boot():dirty?sync():refresh());window.addEventListener('focus',()=>!ready?boot():dirty?sync():refresh());setInterval(()=>!ready?boot():dirty?sync():refresh(),30000);
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icons[el.dataset.icon]);
const wants=()=>s.pet?needs(s,plan(s,key())).join():'';
let lastWants='';
let lastDay=key(),lastMinute=new Date().getMinutes();
function tick(){
 const now=new Date();
 if(!ready||$('#dialog').open||document.activeElement?.matches('input,textarea,select')||$('.shell').classList.contains('adopting'))return;
 const today=key(),rollover=lastDay!==today;
 if(rollover){if(day===lastDay)day=today;if(week===lastDay)week=today;lastDay=today}
 if(rollover||now.getMinutes()!==lastMinute){
  lastMinute=now.getMinutes();
  const current=wants(),changedWants=current!==lastWants;lastWants=current;
  if(rollover||page==='minino'&&changedWants||((page==='minino'||page==='hoy')&&!!$('.night-prompt')!==!!bedtimeMessage(s,plan(s,today),now)))render()
 }
}
setInterval(tick,15000);window.addEventListener('focus',tick);
render();boot();

