import {saveCare,savePlay,repeat,bedtimeMessage,yourTurn} from './play.js?v=135';
import {games,playground,startGame,BASE_GAMES} from './games.js?v=135';
import {arcadeMenu,buyGame,recordPrize,chosen,hasGame,ticket} from './arcade.js?v=135';
import {CLEAN,cleanTask,cleanTurn,replan} from './tidy.js?v=135';
import {phase} from './sky.js?v=135';
import {scene} from './places.js?v=135';
import {showcase,startShowcase} from './showcase.js?v=135';
import {award,medalBook} from './achievements.js?v=135';
import {memory,totals} from './memories.js?v=135';
import {merge,pack,unpack} from './merge.js?v=135';
import {log} from './diary.js?v=135';
import {wear,curtain} from './face.js?v=135';
import {noticesPanel,wakeNotices,plan as planNotices,flushPlan,readLog,turnOn,turnOff,ringMe,ringLater,KINDS} from './notices.js?v=135';
import {picking,preparePickers} from './pick.js?v=135';
import {preview} from './furniture.js?v=135';
import {VERSION,soundPanel,soundIntro,runSoundTest,stopSoundTest} from './soundtest.js?v=135';
import {cheer,meow,choosePurr,tryPurr,PURRS,wake,restAudio,prepareSounds,audio} from './sounds.js?v=135';
import {needs,energy,say,when,times,HOURS} from './needs.js?v=135';
import {MOOD_TASK,moodPanel,moods,saveMood,momentHistory} from './moods.js?v=135';
import {SONGS,playSong,stopSong,setVolume,buySong,hasSong,player} from './music.js?v=135';
import {records,sceneDeck,playerBar} from './turntable.js?v=135';
import {rewards,upgrade,confirmUpgrade} from './expansion.js?v=135';
import {lineToday,nextLine} from './lines.js?v=135';
import {room,market} from './room.js?v=135';
import {care,careTask,available,placeOf,placedIn,putAway,putOut,hasDeck} from './treasures.js?v=135';
import {invitation,readLink,owner} from './connect.js?v=135';
import {kittenArt} from './kittens.js?v=135';
import {cameraBox,shutter,camera} from './camera.js?v=135';
import {goalFields,saveGoal,settings,habits,habitFields,checkHabit,planFields,savePlan,managePlan,updateToday} from './practice.js?v=135';
import {adoption,collection,trophy} from './adoption.js?v=135';
import {activeDays,YEAR_REWARDS} from './collection.js?v=135';
import {areaOf,tintOf,areaPanel,areaForm,saveArea,dropArea} from './areas.js?v=135';
import {dreamAreas,stageForm,saveStage,dropStage,stageLog,stageProofForm,stageEvidence} from './dreams.js?v=135';
import {link} from './linked.js?v=135';
import {dayPlan,mustChoose,focus,focusFields,saveFocus,closingFields,saveClosing,pathPanel,calendar,prepare,stageDone,refreshToday,stuck,isAngie,CLOSE} from './path.js?v=135';
import {turn,surprise,clean,isMine,PARTS,parse,builder,START} from './design.js?v=135';
import {restarted,restartForm} from './restart.js?v=135';
import {apple,standalone,prepareInstall,install,installPanel,keepLink,handed,wantsBanner} from './install.js?v=135';
import {tone,COLORS} from './look.js?v=135';
import {icons,goalIcons} from './icons.js?v=135';
let skippedAdoption=false;
import {SHOP,key,shift,fromKey,fresh,plan,ensure,complete,buy,counts,weekly,goalStats,level,valid,migrate,uid} from './model.js?v=135';
import * as cloud from './cloud.js?v=135';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=k=>new Intl.DateTimeFormat('es-CO',{weekday:'short',day:'numeric',month:'short'}).format(fromKey(k));
const LOCAL='catlendar:v2';
// Si lo guardado está dañado, se aparta una copia antes de escribir encima.
function safeRead(k,fine=()=>true){
 let raw=null;
 try{raw=localStorage.getItem(k);const x=JSON.parse(raw);if(x===null||fine(x))return x}catch{}
 try{if(raw){localStorage.setItem(k+':copia-'+Date.now(),raw);localStorage.removeItem(k)}}catch{}
 return null;
}
const incoming=invitation(),saved=cloud.config();
let cfg=incoming||saved;
// Cada espacio guarda su copia por separado: abrir otro enlace en el mismo dispositivo no mezcla ni pierde nada.
const place=c=>c.token.slice(0,8),CACHE='catlendar:cloud-cache-v2'+(cfg?':'+place(cfg):'');
try{const old=localStorage.getItem('catlendar:cloud-cache-v2');if(old&&saved){const to='catlendar:cloud-cache-v2:'+place(saved);if(!localStorage.getItem(to))localStorage.setItem(to,old);localStorage.removeItem('catlendar:cloud-cache-v2')}}catch{}
const UNITE='catlendar:unir'+(cfg?':'+place(cfg):'');
const cache=cfg?safeRead(CACHE,x=>valid(x.state)):null;
const older=safeRead('catlendar:v1'),local=safeRead(LOCAL,valid)||(older?.version===1?migrate(older):null);
let s=cfg?(cache?.state||fresh(cfg.name)):local||fresh();
if(!cfg)prepare(s);
// Sin enlace no se entra a ningún espacio. En desarrollo se puede probar sin nube.
let outside=!cfg&&!['localhost','127.0.0.1'].includes(location.hostname);
let rev=cache?.revision??0,dirty=!!cache?.dirty,role=cfg?cache?.role||'pending':'local',ready=!cfg,syncing=false,again=false;
// base es la última versión que este dispositivo y la nube tenían en común.
let base=dirty?unpack(cache.base,s):cache?structuredClone(s):null,stale=false;
let page='hoy',day=key(),peek=key(),recall=key(),month=key().slice(0,7),toastTimer,saveTimer,stopGame,lens=null;
const readOnly=()=>role==='viewer'||role==='pending'||!ready;
// Solo se avisa cuando algo todavía no llegó a la nube.
let notice='';
function status(t=''){notice=t;$('#sync').textContent=t;const box=$('#cloud-state');if(box)box.outerHTML=cloudState()}
const OFFLINE='Sin conexión. Tus cambios están a salvo aquí y se subirán solos.';
const trouble=e=>e instanceof TypeError||navigator.onLine===false?OFFLINE:'Aún no se pudo guardar en la nube: '+e.message;
const cloudState=()=>'<p id="cloud-state" class="'+(dirty||notice?'waiting':'')+'">'+(cfg?(notice?esc(notice):dirty||due()?'Guardando en la nube…':icons.check+' Todo guardado en la nube'):'')+'</p>';
function toast(t){$('#toast').textContent=t;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,3800)}
function persist(){if(cfg&&ready&&role==='editor')planNotices(s);try{if(cfg)localStorage.setItem(CACHE,JSON.stringify({state:s,revision:rev,dirty,role,...(dirty?{base:pack(base,s)}:{})}));else localStorage.setItem(LOCAL,JSON.stringify(s));return true}catch{toast('No se pudo guardar en este dispositivo.');return false}}
function changed(){
 if(readOnly())return;
 const won=award(s,key()),paws=won.reduce((n,m)=>n+m.prize,0);if(won.length)setTimeout(()=>toast((won.length>1?'¡'+won.length+' logros nuevos!':'¡Logro nuevo: '+won[0].name+'!')+' +'+paws+' huellitas'),900);
 dirty=!!cfg;persist();if(cfg){clearTimeout(saveTimer);saveTimer=setTimeout(sync,450)}render()
}
// No interrumpe un juego, un formulario ni una nota a medio escribir.
const busy=()=>$('#dialog').open||picking()||document.activeElement?.id==='note';
// Lo que se está escribiendo en Mi momento de pausa, aunque la app se cierre.
const DRAFT='catlendar:borrador'+(cfg?':'+place(cfg):'');
let draft={};try{draft=JSON.parse(localStorage.getItem(DRAFT))||{}}catch{}
const keepDraft=()=>{try{draft.note||draft.mood?localStorage.setItem(DRAFT,JSON.stringify(draft)):localStorage.removeItem(DRAFT)}catch{}};
const BEFORE='catlendar:antes'+(cfg?':'+place(cfg):'');
const quiet=()=>{dirty=!!cfg;persist();if(cfg){clearTimeout(saveTimer);saveTimer=setTimeout(sync,650)}};
function refreshView(){if(busy())stale=true;else render()}
function settle(){if(stale&&!busy())render()}
// Fotos que este dispositivo ya no tiene: no se vuelven a buscar en cada intento.
const lost=new Set();
const due=()=>Object.values(s.days).some(d=>d.evidence.some(e=>e.photo&&!e.uploaded&&!lost.has(e.id)));
const upToDate=()=>dirty||due()?sync():refresh();
async function uploadPhotos(snapshot){
 let failed=null;
 for(const d of Object.values(snapshot.days))for(const e of d.evidence)if(e.photo&&!e.uploaded){
  // Si este navegador ya no tiene la foto, el resto del día se guarda igual.
  const data=await cloud.localPhoto(e.id).catch(()=>null);if(!data){lost.add(e.id);continue}
  // Una foto que falla no detiene lo demás: se reintenta después.
  try{await cloud.upload(cfg,e.id,data)}catch(x){failed=x;continue}
  e.uploaded=true;
  const current=findEvidence(e.id);if(current)current.uploaded=true;
 }
 return failed;
}
async function sync(){
 if(!cfg||!ready||role!=='editor'||!dirty&&!due())return;
 if(syncing){again=true;return}
 syncing=true;
 try{
  const snapshot=structuredClone(s),failed=await uploadPhotos(snapshot);
  try{
   const result=await cloud.write(cfg,snapshot,rev);
   rev=result.revision;base=snapshot;dirty=JSON.stringify(s)!==JSON.stringify(snapshot);
  }catch(e){
   if(!/conflicto/i.test(e.message))throw e;
   // Otro dispositivo guardó primero: se unen los dos avances y se vuelve a guardar.
   const r=await cloud.read(cfg);if(!valid(r.state))throw Error('Formato incompatible');
   s=merge(base,s,r.state);base=structuredClone(r.state);rev=r.revision;dirty=true;refreshView();
  }
  persist();status(failed?failed instanceof TypeError?OFFLINE:'Una foto no ha subido todavía. Está a salvo aquí y se reintentará sola: '+failed.message:'');
  if(dirty)again=true;refreshView();
 }catch(e){dirty=true;persist();status(trouble(e))}
 finally{syncing=false;if(again){again=false;setTimeout(sync,250)}}
}
async function refresh(){
 if(!cfg||syncing||dirty||busy())return;
 if(!ready)return boot();
 try{
  const r=await cloud.read(cfg);
  if(dirty||syncing||busy())return;
  if(r.state&&valid(r.state)&&r.revision>rev){s=r.state;base=structuredClone(s);rev=r.revision;role=r.role;persist();render()}
  status();
 }catch(e){status(trouble(e))}
}
const hasProgress=x=>valid(x)&&(!!x.pet||Object.values(x.days).some(d=>d.notes||d.moods?.length||d.evidence.length||d.tasks.some(t=>t.done)));
function archive(){try{const raw=localStorage.getItem(LOCAL);if(raw)localStorage.setItem(LOCAL+':archivo',raw);localStorage.removeItem(LOCAL);localStorage.removeItem('catlendar:v1');localStorage.setItem(UNITE,'no')}catch{}}
// Avances de este dispositivo que quedaron fuera de este espacio: los de sin enlace y los de un enlace anterior de Angie.
function found(){
 if(s.reset)return null;
 try{
  if(hasProgress(local)&&localStorage.getItem(LOCAL)&&localStorage.getItem(UNITE)!=='no'&&(incoming||localStorage.getItem(UNITE)))return {id:'',state:local};
  if(!isAngie(s.owner))return null;
  for(const k of Object.keys(localStorage)){
   if(!k.startsWith('catlendar:cloud-cache-v2:')||k===CACHE||localStorage.getItem(UNITE+k.slice(24))==='no')continue;
   const x=JSON.parse(localStorage.getItem(k));if(x?.role!=='viewer'&&hasProgress(x?.state)&&isAngie(x.state.owner))return {id:k.slice(24),state:x.state};
  }
 }catch{}
 return null;
}
let offered=null,asked=false;
function offer(){
 offered=found();if(!offered||$('#dialog').open)return;
 const x=offered.state,n=Object.keys(x.days).length;if(!offered.id)localStorage.setItem(UNITE,'1');
 openDialog('<h2>¿Estos avances son de '+esc(owner(s))+'?</h2><p>En este dispositivo hay '+n+(n===1?' día guardado':' días guardados')+(x.pet?' con '+esc(x.pet.name):'')+(offered.id?', de un enlace anterior':', de cuando la app se abrió sin enlace')+'. Puedo unirlos a este espacio.</p><div class="turn-actions">'+btn('Sí, unirlos','unite','class="primary"')+btn('No, dejarlos aparte','keep-apart','class="secondary"')+'</div>');
}
// Las medallas que ya se habían ganado antes de existir este panel.
const celebrate=()=>{if(!readOnly()&&award(s,key()).length)changed()};
let opening=false;
async function boot(){
 if(!cfg){status();render();celebrate();return}
 if(opening)return;
 opening=true;
 try{
  const r=await cloud.read(cfg);
  if(r.state&&!valid(r.state))throw Error('Formato incompatible');
  if(!['editor','viewer'].includes(r.role))throw Error('Acceso inválido');
  if(incoming)cloud.setConfig(cfg);
  keepLink({...cfg,name:cfg.name||r.state?.owner||''});
  role=r.role;ready=true;
  if(dirty&&role==='editor'){
   if(r.revision!==rev&&r.state){s=merge(base,s,r.state);base=structuredClone(r.state)}
   rev=r.revision;persist();sync();
  }else{
   s=r.state||fresh(cfg.name);base=r.state?structuredClone(s):null;rev=r.revision;dirty=false;persist();
  }
  if(role==='editor'){const named=!!s.owner;if(!named)s.owner=cfg.name||'Angie';if(prepare(s)||!named)changed()}
  status();render();celebrate();
  if(role==='editor'){planNotices(s);wakeNotices().then(readLog).then(()=>{if(page==='ajustes'&&!busy())render()}).catch(()=>{})}
  if(incoming&&!(apple&&saved?.token===cfg.token))welcome();
  // Los avances de antes pueden ser de cualquiera de las personas: siempre se pregunta.
  if(role==='editor'&&found()&&!$('#dialog').open)incoming?setTimeout(offer,3100):offer();
 }catch(e){
  ready=valid(cache?.state)&&role!=='pending';render();status(trouble(e));
  if(!ready)$('#view').innerHTML='<section class="panel"><h2>No se pudo abrir el enlace</h2><p>'+esc(e instanceof TypeError?'Revisa tu conexión a internet.':e.message)+'</p>'+'<div class="actions">'+btn('Reintentar','retry')+(saved?'':btn('Volver','reload'))+'</div></section>';
 }finally{opening=false}
}
function welcome(){
 const box=document.createElement('div');box.className='hello';box.setAttribute('role','status');
 box.innerHTML='<div class="hello-card"><i></i><i></i><i></i>'+kittenArt(s.pet?.color||'orange',s.equipped,false,{face:'Genial'})+'<p>Tu refugio está listo</p><h1>Hola, '+owner(s)+'</h1></div>';
 const bye=()=>{box.classList.add('bye');setTimeout(()=>box.remove(),500)};
 box.addEventListener('click',bye);document.body.append(box);setTimeout(bye,2600);
}
const doorway=()=>'<div class="doorway">'+kittenArt('orange',{},true)+'<p class="eyebrow">CATLENDAR</p><h1>Este refugio se abre con tu enlace</h1><p>Cada persona tiene el suyo. Ábrelo desde el mensaje donde lo recibiste y entrarás directo a tu espacio.</p>'+(standalone?'<form data-form="link"><label>O pega tu enlace aquí<input name="link" autocomplete="off" required></label><button class="primary" type="submit">Abrir mi espacio</button></form>':'')+(hasProgress(local)?btn('Seguir con lo guardado en este dispositivo','stay','class="secondary"'):'')+'</div>';

const goal=id=>s.goals.find(g=>g.id===id)||{title:'Personal',area:'bienestar'};
const btn=(label,action,extra='')=>'<button data-action="'+action+'" '+extra+'>'+label+'</button>';
const lock=()=>readOnly()?' disabled':'';
const heading=(tag,title,sub)=>'<header class="heading"><p class="eyebrow">'+tag+'</p><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</header>';
const pet=()=>{let p=s.pet||{name:'Tu minino',color:'orange'};let items=Object.values(s.equipped).map(id=>SHOP.find(x=>x.id===id)?.icon||'').join(' ');return '<div class="pet-art '+esc(p.color)+'"><span class="spark one">'+icons.spark+'</span><span class="spark two">'+icons.heart+'</span>'+kittenArt(p.color,s.equipped)+'<span class="pet-items">'+items+'</span>'+trophy(s,key())+'</div>'};
const progress=(n,d)=>'<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+(d?Math.round(n/d*100):0)+'"><i style="width:'+(d?Math.min(100,n/d*100):0)+'%"></i></div>';
// La barra del celular toma el color de fondo de la app, y se recuerda para la próxima apertura.
function paintBar(){const c=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),m=$('meta[name=theme-color]');if(m.content!==c)m.content=c;try{localStorage.setItem('catlendar:fondo',s.theme==='dark'?c:'')}catch{}
 // La app instalada toma la barra de su ficha: se le deja anotado el color para que la reciba ya cambiada.
 if(c!==painted&&globalThis.caches){painted=c;caches.open('catlendar-icono').then(x=>x.put('./barra',new Response(c))).catch(()=>{})}}
let painted='';
function render(){
 wear(s.pet?.color,apple);
 stale=false;choosePurr(s.purr);document.documentElement.dataset.color=outside?'coral':tone(s);
 if(outside){$('.shell').classList.add('adopting');$('#view').innerHTML=doorway();return}
 if(!ready){$('#view').innerHTML='<p class="empty">Preparando tu espacio…</p>';return}
 document.documentElement.dataset.theme=s.theme==='dark'?'dark':'light';paintBar();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));const gate=!s.pet&&!skippedAdoption&&!readOnly();
 $('.shell').classList.toggle('adopting',gate);
 if(gate){$('#view').innerHTML=adoption(owner(s));return}
 if(page==='hoy'||page==='minino')if(!readOnly()&&nextLine(s,key()))quiet();
 let body='';if(page==='hoy')body=home();if(page==='suenos')body=dreams();if(page==='historial')body=history();if(page==='minino')body=kitten();if(page==='ajustes')body=settings(s,lock(),{install:installPanel()+soundPanel(),notices:noticesPanel(s,lock()),copy:!!s.reset&&!!localStorage.getItem(BEFORE)})+'<p class="version">Catlendar · versión '+VERSION+'</p>';if(page==='habitos')body=habits(s,lock());const open=new Set([...document.querySelectorAll('#view details[data-keep][open]')].map(d=>d.dataset.keep));$('#view').innerHTML=(role==='viewer'?'<div class="info">Modo acompañante · solo lectura</div>':'')+body;document.querySelectorAll('#view details[data-keep]').forEach(d=>{if(open.has(d.dataset.keep))d.open=true});showPhotos()}
let past={};
// Un día anterior tiene su propio borrador.
const pastDraft=()=>past.day===day?past:past={day};
const writing=()=>day===key()?draft:pastDraft();
function petNote(d,current){
 const first=current&&needs(s,d)[0];
 return first?'<button data-page="minino" class="pet-note">“'+say(s,first)+'” '+icons.next+'</button>':'';
}
function home(){const d=plan(s,day),c=counts(d),name=esc(s.pet?.name||'tu minino'),current=day===key(),future=day>key();const order=['Mañana','Tarde','Noche','Personal'];const list=d.tasks.filter(t=>t.id!==MOOD_TASK);const groups=[...new Set(list.map(t=>t.period))].sort((a,b)=>order.indexOf(a)-order.indexOf(b));return '<button data-page="ajustes" class="routine-link">'+icons.settings+' Ajustes</button>'+(wantsBanner()?'<div class="info banner"><button data-page="ajustes">'+icons.home+' Ten Catlendar como app en tu celular</button><button data-action="no-banner" aria-label="Ocultar">×</button></div>':'')+heading('TU REFUGIO DIARIO',current?'Hola, '+owner(s):'Un recuerdo, una huellita','')+(current?bedtimeMessage(s,d):'')+
'<section class="hero"><div><p class="eyebrow">'+icons.heart+' JUNTOS, PASO A PASO</p><h2>'+(s.pet?'Un día con '+name:'Adopta un compañero de sueños')+'</h2><blockquote class="daily-line"><p>'+lineToday(s,day,owner(s))+'</p>'+(current?btn(icons.spark+' Otra frase','phrase'):'')+'</blockquote>'+(s.pet?petNote(d,current)+'<span class="pill">Nivel '+level(s)+' · '+s.coins+' huellitas</span>':btn('Adoptar mi minino','adopt','class="primary"'+lock()))+'</div>'+pet()+'</section>'+moodPanel(d,{esc,current,color:s.pet?.color,draft:current?draft:pastDraft(),lock:future?' disabled':lock()})+
'<div class="metrics"><article><span>'+icons.spark+' Misiones</span><strong>'+c.done+' / '+c.total+'</strong>'+progress(c.done,c.total)+'</article><article><span>'+icons.paw+' Huellitas</span><strong>'+s.coins+'</strong><small>Para tu minino</small></article><article><span>'+icons.leaf+' Crecimiento</span><strong>Nivel '+level(s)+'</strong>'+progress(s.xp%15,15)+'</article></div>'+
'<div><section class="panel"><div class="panel-title"><div><p class="eyebrow">MI RUTINA</p><h2>'+esc(fmt(day))+'</h2></div><div class="controls">'+btn(icons.prev,'day-prev','aria-label="Día anterior"')+btn('Hoy','day-today')+btn(icons.next,'day-next','aria-label="Día siguiente"')+'</div></div><p class="muted">Completa, adapta o descansa. Cada misión aporta 2 huellitas la primera vez.</p>'+
(groups.length?groups.map(period=>'<h3 class="period">'+esc(period)+'</h3>'+list.filter(t=>t.period===period).map(t=>task(t,d,future)).join('')).join(''):'<p class="empty">'+(s.goals.length?'Un espacio libre para ti.':'Cuando crees tu primera meta, sus pasos aparecerán aquí.')+'</p>'+(s.goals.length?'':'<button class="primary" data-page="suenos">Crear mi primera meta</button>'))+(!future?btn('+ Agregar microtarea','add-task','class="secondary"'+lock()):'')+'</section></div>'}
function task(t,d,future){if(t.id===MOOD_TASK)return '<article class="mission '+(t.done?'done':'')+'"><label><span><strong>'+esc(t.title)+'</strong><small>'+moods(d).map(m=>esc(m.mood)).join(' · ')+'</small></span></label><div class="mission-actions"><button data-page="hoy">Ver en Mi día</button></div></article>';const proofs=d.evidence.filter(e=>e.task===t.id||e.also?.includes(t.id));const g=goal(t.goal),a=areaOf(s,g.area),disabled=future?' disabled':lock();return '<article class="mission '+(t.done?'done':t.skipped?'skipped':'')+'"><label><input type="checkbox" data-task="'+esc(t.id)+'" '+(t.done?'checked':'')+disabled+'><span><strong>'+(t.group?esc(t.group)+' · ':'')+esc(t.title)+'</strong><small>'+'<span class="emblem '+tintOf(s,g)+'">'+(goalIcons[g.id]||a.icon)+'</span> '+esc(g.title)+' · '+Number(t.minutes)+' min'+(t.soft?' · versión suave':'')+(t.skipped?' · descanso':'')+'</small></span></label><div class="mission-actions">'+btn(icons.photo+(proofs.length?' Otra':t.done?' Falta evidencia':' Evidencia'),'evidence','class="'+(t.done&&!proofs.length?'pending':'')+'" data-id="'+esc(t.id)+'"'+disabled)+(t.path&&t.stage&&!t.done&&!t.soft&&t.minutes>5?btn('Versión de 5 min','soft','data-id="'+esc(t.id)+'"'+disabled):'')+(t.path&&!t.done&&t.stage&&stuck(s,g)?btn('Hacerlo más pequeño','edit-stage','data-id="'+esc(g.id)+'" data-value="'+esc(t.stage)+'"'+disabled):'')+btn(t.skipped?'Retomar':'Pausar','skip','data-id="'+esc(t.id)+'"'+disabled)+'</div></article>'}
// Las fotos se cargan solo cuando se ven, y se recuerdan mientras la app está abierta.
const seen=new Map(),PHOTO=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
async function getPhoto(id){
 if(seen.has(id))return seen.get(id);
 let data=await cloud.localPhoto(id).catch(()=>null);
 if(!data&&cfg&&findEvidence(id)?.uploaded){data=await cloud.download(cfg,id);if(PHOTO.test(data||''))cloud.storePhoto(id,data).catch(()=>{})}
 if(!PHOTO.test(data||''))return null;
 seen.set(id,data);return data;
}
const watcher=new IntersectionObserver(all=>{for(const x of all)if(x.isIntersecting){watcher.unobserve(x.target);getPhoto(x.target.dataset.photo).then(d=>{if(d)x.target.src=d}).catch(()=>{})}},{rootMargin:'150px'});
const showPhotos=()=>{watcher.disconnect();document.querySelectorAll('[data-photo]:not([src])').forEach(x=>watcher.observe(x))};
function evidenceList(es){return es.length?'<div class="evidence-list">'+es.map(e=>'<article><button class="evidence-icon" aria-label="Ver evidencia" data-action="view-evidence" data-id="'+esc(e.id)+'">'+(e.photo?'<img alt="" data-photo="'+esc(e.id)+'"'+(seen.has(e.id)?' src="'+esc(seen.get(e.id))+'"':'')+'>':icons.note)+'</button><div><strong>'+esc(e.title)+'</strong><p>'+esc(e.note||'Recuerdo guardado')+'</p>'+(e.photo&&cfg?'<small class="cloud-mark">'+(e.uploaded?icons.check+' Foto en la nube':lost.has(e.id)?'La foto se quedó en otro dispositivo o enlace':'Subiendo la foto…')+'</small>':'')+'</div></article>').join('')+'</div>':'<p class="empty">Tus pequeños logros tendrán un lugar aquí.</p>'}
function dreams(){return heading('MI VIDA SOÑADA','Un universo de posibilidades','Avanza en lo que importa. Los números son acciones realizadas, no una medida de tu valor.')+(s.goals.length?calendar(s,month):'')+pathPanel(s,lock())+'<div class="actions new-dream">'+btn(icons.spark+' Crear un sueño','new-goal',lock())+btn('Áreas y colores','areas')+btn(icons.photo+' Etapas logradas','stage-log')+'</div>'+(s.goals.length?'':'<section class="panel empty-dream"><h2>Tu primer sueño empieza aquí</h2><p>Escribe algo que quieras lograr. Después lo dividimos en etapas y pasos pequeños.</p></section>')+dreamAreas(s,lock())}
// Recuerdos muestra un solo día: el que se elige en el resumen semanal.
function history(){
 const rows=weekly(s,recall),done=rows.reduce((n,r)=>n+r.done,0),total=rows.reduce((n,r)=>n+r.total,0),today=key();
 return heading('HUELLAS EN EL TIEMPO','Recuerdos y progreso','Toca un día para ver lo que guardaste.')+cloudState()+
 '<section class="panel"><div class="panel-title"><h2>Resumen semanal</h2><div class="controls">'+btn(icons.prev,'week-prev','aria-label="Semana anterior"')+btn('Hoy','week-today')+btn(icons.next,'week-next','aria-label="Semana siguiente"'+(rows[6].date>=today?' disabled':''))+'</div></div><p class="muted">'+esc(fmt(rows[0].date))+' – '+esc(fmt(rows[6].date))+' · '+done+' de '+total+' misiones registradas</p><div class="week-chart">'+rows.map(r=>'<button class="week-day" data-action="recall" data-id="'+r.date+'" aria-pressed="'+(r.date===recall)+'"'+(r.date>today?' disabled':'')+'><span class="bar-track"><i style="height:'+(r.total?Math.max(4,r.done/r.total*100):0)+'%"></i></span><strong>'+r.done+'</strong><small>'+esc(fmt(r.date))+'</small></button>').join('')+'</div></section>'+
 '<div class="day-head"><h2>'+esc(recall===today?'Hoy, '+fmt(recall):fmt(recall))+'</h2>'+btn('+ Guardar recuerdo','evidence','class="secondary"'+lock())+'</div>'+
 '<div class="totals">'+totals(s,recall).map(([k,n])=>'<article><strong>'+n+'</strong><span>'+k+'</span></article>').join('')+'</div>'+
 momentHistory(s,recall,{esc})+'<section class="panel area-panel">'+memory(s,recall,{esc,evidence:evidenceList})+'</section>';
}
function kitten(){
 if(s.pet)return room(s,lock(),esc);
 return heading('MI MININO','Hola, '+owner(s),'Elige a tu compañero para empezar a decorar su casita.')+'<section class="hero">'+btn('Adoptar','adopt','class="primary"'+lock())+pet()+'</section>';
}
function taskDay(){return page==='minino'?key():page==='historial'?recall:page==='suenos'?peek:day}
function evidencePrompt(id,date){
 const t=plan(s,date).tasks.find(t=>t.id===id);
 const label=t?t.title:'';
 openDialog(`<h2>${t?esc(label):'Guarda un recuerdo'}</h2>
 <p>${owner(s)}, toma una foto de este momento.${t?' Después puedes contar cómo te fue.':''}</p>
 <form data-form="evidence"><input type="hidden" name="task" value="${esc(id)}">
 <input type="hidden" name="date" value="${date}">
 ${t?`<input type="hidden" name="title" value="${esc(label)}">`:''}
 ${cameraBox()}
 <div class="after-photo">${t?'':'<label>Título (opcional)<input name="title" maxlength="240" placeholder="Un momento bonito"></label>'}
 <label>Nota (opcional)<textarea name="note" maxlength="2000" rows="2" placeholder="Hoy logré…"></textarea></label></div>
 <p role="alert" class="form-error"></p>
 ${shutter('Guardar evidencia')}</form>`);
 lens=camera($('[data-form=evidence]'),f=>id.startsWith('care-')?cloud.resizePhoto(f,800,.6):cloud.resizePhoto(f));
 if(t?.done)$('#dialog > button').textContent='Añadir más tarde';
}
function markTask(id,checked){
 const date=taskDay();
 if(readOnly()||date>key())return;
 if(id===CLOSE&&checked&&date===key()){render();return form('Cierre de la semana','closing',closingFields(s))}
 const earned=complete(s,date,id,checked);
 changed();
 if(checked&&!s.days[date].evidence.some(e=>e.task===id))evidencePrompt(id,date);
 else if(earned)toast(id===CLEAN?'¡Quince huellitas para ti!':'¡Dos huellitas para ti!');
}

// Actualiza solo el tocadiscos, para no interrumpir lo que se está haciendo.
function showMusic(){
 const focus=document.activeElement?.dataset?.id,box=$('.records');
 if(box){
  const top=$('#dialog').scrollTop;box.outerHTML=records(s,lock());$('#dialog').scrollTop=top;
  if(focus)$('.records [data-id="'+focus+'"]')?.focus({preventScroll:true});
 }
 if($('.player'))$('.player').outerHTML=playerBar(s);
 if($('.turntable'))$('.turntable').outerHTML=sceneDeck(s,s.place||'home');
}
function openDialog(html){lens?.stop();lens=null;$('#dialog > button').textContent='Cerrar';$('#dialog-body').innerHTML=html;if(!$('#dialog').open)$('#dialog').showModal();$('#dialog').scrollTop=0;
 // El foco va al título del cuadro: así el teclado del celular no se abre solo.
 const h=$('#dialog-body h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}showPhotos()}
const field=(label,name,value='',type='text')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" required></label>';
function form(title,kind,body){openDialog('<h2>'+title+'</h2><form data-form="'+kind+'">'+body+'<button class="primary" type="submit">Guardar</button></form>')}
// Deja abierta la tarjeta del sueño que se acaba de tocar.
function openGoal(id){const d=document.querySelector('[data-keep="goal-'+CSS.escape(id)+'"]');if(d){d.open=true;d.scrollIntoView({block:'start'})}}
const stageSaved=g=>'<h2>Etapa guardada</h2><p>«'+esc(g.title)+'» ya tiene '+g.stages.length+(g.stages.length===1?' etapa':' etapas')+'. '+(focus(s).includes(g)?'Está en foco, así que sus pasos aparecerán en tu día.':'Ponlo en foco cuando quieras que sus pasos aparezcan en tu día.')+'</p><div class="turn-actions">'+(g.stages.length<12?btn('Añadir otra etapa','edit-stage','class="primary" data-id="'+esc(g.id)+'"'):'')+btn('Terminar','close','class="secondary"')+'</div>';
function goalOptions(){return s.goals.filter(g=>g.active!==false).map(g=>'<option value="'+esc(g.id)+'">'+esc(g.title)+'</option>').join('')+'<option value="personal">Personal</option>'}
function stageReached(g,e,earned){
 const next=g.stages.find(e=>!e.done);
 openDialog('<div class="your-turn"><div class="tiny">'+kittenArt(s.pet?.color||'orange',s.equipped,false,{face:'Genial'})+'</div><p class="eyebrow">ETAPA LOGRADA</p><h2>'+esc(e.title)+'</h2><p>'+(next?'Lo que sigue: '+esc(next.title)+'.':'¡Completaste todo el camino de este sueño!')+(earned?' Ganaste 10 huellitas.':'')+'</p><div class="turn-actions">'+btn('Seguir','close','class="primary"')+btn('Ver mis etapas logradas','stage-log','class="secondary"')+'</div></div>');
}
function findEvidence(id){return Object.values(s.days).flatMap(d=>d.evidence).find(e=>e.id===id)}
function finishCare(game,score=null){
 stopGame?.();stopGame=null;if(readOnly())return;
 if(game==='clean')return swept();
 const id=games[game].care||game,before=s.games?.[game]?.best||0;
 if(!games[game].care)return finishPlay(game,score,before);
 const t=saveCare(s,id,key(),score,game);if(!t)return;
 // En los mimos la respiración ocurre dentro del juego: la tarea personal queda hecha.
 const earned=id==='pet'&&score!==null&&!t.done&&complete(s,key(),t.id,true);
 if(id==='pet'&&score!==null&&!earned)repeat(s.days[key()],t,uid());
 openDialog(yourTurn(s,s.days[key()],id,{score,record:score>before,earned,game},esc));
 changed();
 $('.scene')?.classList.add('react-'+id);
}
// Los juegos libres no piden una tarea: solo se guarda la partida.
function finishPlay(id,score,before){
 const won=score>before,prize=recordPrize(before,score,s.games?.[id]?.paid===key());savePlay(s,id,score);if(prize){s.coins+=prize;s.games[id].paid=key()}const x=games[id],e=log(ensure(s,key()),'juego-'+id,{type:'play',what:x.title});e.times=(e.times||0)+1;if(won)e.best=score;
 openDialog('<div class="your-turn"><div class="tiny">'+kittenArt(s.pet.color,s.equipped,false,{face:'Genial'})+'</div>'+(won?'<p class="eyebrow">¡NUEVO RÉCORD!</p><h2>'+score+' '+x.best+'</h2>'+(prize?'<p class="prize">'+icons.paw+' +'+prize+' huellitas</p>':'')+'<p>'+(before?'Superaste tu marca de '+before+'.':'Esta es tu primera marca.')+' '+esc(s.pet.name)+(prize?' ya quiere romperla otra vez.':' lo celebra contigo. Mañana un nuevo récord vuelve a dar huellitas.')+'</p>':'<h2>'+score+' '+x.best+'</h2><p>'+(!before?'Fue un calentamiento. La próxima ya pones tu primera marca.':score===before?'¡Empataste tu récord! Una más y es tuyo.':'Tu récord es '+before+'. Te faltaron '+(before-score+1)+' para romperlo.')+'</p>')+'<div class="turn-actions">'+btn('Jugar otra vez','game-play','class="primary" data-id="'+id+'"')+btn(icons.gift+' Otros juegos','arcade','class="secondary"')+'</div></div>');changed();
}
function openGame(id){stopGame?.();openDialog(playground(s,id));stopGame=startGame($('.game'),s,finishCare)}
// Primero se barre la casita; queda reluciente cuando el cuarto de verdad también está limpio.
function swept(){(s.cared??={}).swept=new Date().toISOString();const t=cleanTask(s,ensure(s,key()));openDialog(cleanTurn(s,t,esc));changed()}
function stroke(b){
 meow(plan(s,key()));
 const scene=b.closest('.scene'),box=b.getBoundingClientRect(),from=scene.getBoundingClientRect();
 for(let i=0;i<4;i++){
  const h=document.createElement('span');h.className='love h'+i%3;h.innerHTML='<i>'+icons.heart+'</i>';
  h.style.left=box.left-from.left+box.width*(.2+Math.random()*.6)+'px';h.style.top=box.top-from.top+box.height*(.1+Math.random()*.3)+'px';h.style.animationDelay=i*90+'ms';
  scene.append(h);setTimeout(()=>h.remove(),1500);
 }
 b.classList.remove('petted');void b.offsetWidth;b.classList.add('petted');
}
async function action(a,id,value){if(['close','day-prev','day-next','day-today','week-prev','week-next','week-today','month-prev','month-next','open-day','go-day','areas','install','no-banner','recall','hear-purr','notices-test','notices-later','notices-off','sound-test','sound-go','sound-copy','view-evidence','stage-log','proofs','market','arcade','item','medals','records','disc','disc-stop','retry','reload','stay','theme','phrase','stroke'].includes(a)){}else if(readOnly())return;
 if(a==='reload')return location.reload();
 if(a==='phrase'){nextLine(s,key(),true);if(!readOnly())quiet();$('.daily-line p').textContent=lineToday(s,key(),owner(s));return}
 if(a==='install'){if(await install())toast('Catlendar ya está en tu celular');return render()}
 if(a==='no-banner'){localStorage.setItem('catlendar:instalar','no');return render()}
 if(a==='restart'){form('¿Empezar de nuevo?','restart',restartForm(esc(owner(s))));$('#dialog [type=submit]').textContent='Empezar de nuevo';return}
 if(a==='restart-undo'){
  const old=safeRead(BEFORE,valid);if(!old||!confirm('¿Volver a lo que había antes de empezar de nuevo? Lo nuevo de este espacio se perderá.'))return;
  s={...old,reset:new Date().toISOString()};localStorage.removeItem(BEFORE);changed();return toast('Todo volvió a su lugar')
 }
 if(a==='unite'&&offered){
  const old=structuredClone(offered.state);
  // Las fotos viven en cada espacio: las que sigan en este dispositivo se suben de nuevo al actual.
  for(const d of Object.values(old.days))for(const e of d.evidence)e.uploaded=false;
  s=merge(null,s,{...old,owner:s.owner});if(offered.id)localStorage.setItem(UNITE+offered.id,'no');else archive();
  refreshToday(s);offered=null;$('#dialog').close();changed();return toast('Tus recuerdos ya están juntos')
 }
 if(a==='stay'){outside=false;return render()}
 if(a==='keep-apart'){if(offered)localStorage.setItem(UNITE+offered.id,'no');offered=null;return $('#dialog').close()}
 if(a==='close')return $('#dialog').close();
 if(a==='day-prev'||a==='day-next'||a==='day-today'){day=a==='day-today'?key():shift(day,a==='day-prev'?-1:1);return render()}
 if(a==='recall'||a==='week-prev'||a==='week-next'||a==='week-today'){
  const next=a==='recall'?id:a==='week-today'?key():shift(recall,a==='week-prev'?-7:7);recall=next>key()?key():next;
  const at=window.scrollY;render();return window.scrollTo(0,at)
 }
 if(a==='month-prev'||a==='month-next'){month=shift(month+(a==='month-prev'?'-01':'-28'),a==='month-prev'?-1:5).slice(0,7);const at=window.scrollY;render();return window.scrollTo(0,at)}
 if(a==='open-day'){peek=id;return openDialog(dayPlan(s,id,lock()))}
 if(a==='go-day'){$('#dialog').close();day=id;page='hoy';render();return window.scrollTo(0,0)}
 if(a==='theme'){s.theme=s.theme==='dark'?'light':'dark';if(!readOnly())changed();else render();return}
 if(a==='later'){skippedAdoption=true;render();window.scrollTo(0,0);return}
 if(a==='display'){
  const item=YEAR_REWARDS.find(r=>r.day===Number(id));
  if(!item||item.day>activeDays(s,key()))return;
  s.trophy=s.trophy===item.day?null:item.day;changed();window.scrollTo(0,0);return
 }
 if(a==='adopt'&&!s.pet){skippedAdoption=false;render();window.scrollTo(0,0);return}
 if(a==='adopt')return form('Personaliza a tu minino','adopt',field('Nombre de tu minino','name',s.pet?.name||'')+'<label>Pelaje<select name="color">'+['orange','gray','cream','midnight','spots','pink'].map((c,i)=>'<option value="'+c+'" '+(s.pet?.color===c?'selected':'')+'>'+['Naranjita','Gris lunar','Vainilla','Medianoche','Manchitas','Rosa mágico'][i]+'</option>').join('')+'<option data-mine value="'+esc(isMine(s.pet?.color)?s.pet.color:START)+'" '+(isMine(s.pet?.color)?'selected':'')+'>Mi propio diseño</option></select></label><div class="mine">'+builder(isMine(s.pet?.color)?s.pet.color:START,kittenArt,icons)+'</div>');
 if(a==='focus')return form('Mi rumbo','focus','<p>Marca los sueños en los que quieres avanzar ahora y cuánto quieres hacer cada día. Puedes cambiarlos cuando quieras.</p>'+focusFields(s));
 if(a==='closing')return form('Cierre de la semana','closing',closingFields(s));
 if(a==='soft'){const t=ensure(s,taskDay()).tasks.find(t=>t.id===id);if(t&&!t.done){t.minutes=5;t.soft=true;t.skipped=false;changed();toast('Cinco minutos también cuentan')}return}
 if(a==='stage-undo'){stageDone(s,id,value,false);return changed()}
 if(a==='stage-log')return openDialog(stageLog(s,evidenceList));
 if(a==='stage-done'){
  const g=goal(id),e=g.stages?.find(e=>e.id===value);if(!e||e.done)return;
  openDialog(stageProofForm(g,e,cameraBox(),shutter('Guardar y completar etapa')));
  lens=camera($('[data-form=stage-proof]'),f=>cloud.resizePhoto(f));return;
 }
 if(a==='add-task')return form('Una microtarea para hoy',a,field('¿Qué quieres hacer?','title')+'<label>Meta<select name="goal">'+goalOptions()+'</select></label><label>Minutos<input type="number" name="minutes" min="1" max="120" value="10" required></label><label>Momento<select name="period"><option>Mañana</option><option>Tarde</option><option>Noche</option></select></label>');
 if(a==='edit-goal')return form('Editar sueño','goal',goalFields(s,goal(id)));
 if(a==='edit-stage')return form(value?'Editar etapa':'Nueva etapa','stage',stageForm(goal(id),value));
 if(a==='ask-drop-stage'){const e=goal(id).stages?.find(e=>e.id===value);return e&&openDialog('<h2>¿Quitar esta etapa?</h2><p>«'+esc(e.title)+'» y sus pasos saldrán del camino. Lo que ya hiciste se queda en Recuerdos.</p><div class="turn-actions">'+btn('Sí, quitarla','drop-stage','class="primary" data-id="'+esc(id)+'" data-value="'+esc(value)+'"')+'</div>')}
 if(a==='drop-stage'){dropStage(s,id,value);$('#dialog').close();return changed()}
 if(a==='areas')return openDialog(areaPanel(s,lock()));
 if(a==='edit-area')return form(id?'Editar área':'Un área nueva','area',areaForm(s,id));
 if(a==='drop-area'){if(dropArea(s,id))changed();return openDialog(areaPanel(s,lock()))}
 if(['new-plan','new-micro','edit-plan'].includes(a))return form(a==='edit-plan'?'Editar actividad':a==='new-plan'?'Crear rutina':'Crear microtarea','plan',planFields(s,id,a==='new-plan'));
 if(a==='new-step')return form('Una rutina para este sueño','plan',planFields(s,'',false,id));
 if(a==='new-goal')return form('Un sueño nuevo','goal',goalFields(s));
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
 if(a==='mood'){if(day>key())return;const w=writing();w.mood=w.mood===value?'':value;if(day===key())keepDraft();document.querySelectorAll('[data-action=mood]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===w.mood));return}
 if(a==='sound-test'){stopSong();return openDialog(soundIntro())}
 if(a==='sound-go')return runSoundTest($('#sound-test'));
 if(a==='sound-copy'){const t=$('#sound-report');try{await navigator.clipboard.writeText(t.value)}catch{t.select();document.execCommand('copy')}const b=$('[data-action=sound-copy]');if(b)b.textContent='Copiado';return}
 if(a==='notices-on'){s.notices??=Object.fromEntries(Object.entries(KINDS).map(([k,v])=>[k,v[1]]));await turnOn();changed();return toast('Listo. Tu minino te avisará.')}
 if(a==='notices-off'){await turnOff();render();return toast('Este celular ya no recibirá avisos')}
 if(a==='notices-later'){await ringLater(s);return toast('Cierra la app ahora. El aviso llega en uno o dos minutos.')}
 if(a==='notices-test'){setTimeout(()=>readLog().then(()=>{if(page==='ajustes'&&!busy())render()}),9000);return toast(await ringMe()?'Enviado. Debe llegar en unos segundos.':'No se pudo enviar. Apaga los avisos y actívalos otra vez.')}
 if(a==='hear-purr')return tryPurr($('#purr').value);
 if(['records','disc','disc-buy'].includes(a)&&s.pet&&!hasDeck(s))return openDialog(market(s,'deck',lock()));
 if(a==='records')return openDialog(records(s,lock()));
 if(a==='disc'){if(hasSong(s,id))await playSong(id,showMusic);return}
 if(a==='disc-stop'){stopSong();return showMusic()}
 if(a==='disc-buy'){
  if(!buySong(s,id))return;
  remember('disc',SONGS.find(x=>x.id===id).name);
  changed();showMusic();toast('¡Disco nuevo en tu colección!');
  return playSong(id,showMusic);
 }
 if(a==='save-note'){
  if(day>key())return;const w=writing(),note=$('#note').value.trim();
  if(!w.mood&&!note)return toast('Elige una carita o escribe algo para guardar.');
  const earned=saveMood(s,day,w.mood||'',undefined,note);delete w.mood;delete w.note;keepDraft();document.activeElement?.blur();changed();
  return toast(earned?'Momento guardado. ¡Dos huellitas para ti!':'Momento guardado en Recuerdos')
 }
 if(a==='evidence')return evidencePrompt(id||'',taskDay());
 if(a==='care'&&s.pet&&Object.hasOwn(games,id)){
  return openGame(chosen(s,id));
 }
 if(a==='clean'&&s.pet)return openGame('clean');
 if(a==='clean-skip'){stopGame?.();stopGame=null;const t=cleanTask(s,ensure(s,key()));openDialog(cleanTurn(s,t,esc));return changed()}
 if(a==='clean-done'&&s.pet){
  const t=cleanTask(s,ensure(s,key()));$('#dialog').close();log(s.days[key()],'limpieza',{type:'clean',what:''});
  if(t.done){repeat(s.days[key()],t,uid());changed();return evidencePrompt(CLEAN,key())}
  complete(s,key(),CLEAN,true);cheer();changed();return evidencePrompt(CLEAN,key())
 }
 if(a==='arcade'&&s.pet){stopGame?.();stopGame=null;return openDialog(arcadeMenu(s,BASE_GAMES,lock(),{care:id||null,esc}))}
 if(a==='game-pick'&&games[id]?.care&&(games[id].care===id||hasGame(s,id))){
  (s.picked??={})[games[id].care]=id;const one=!$('.arcade [data-action=arcade]')?null:games[id].care,top=$('#dialog').scrollTop;changed();
  openDialog(arcadeMenu(s,BASE_GAMES,lock(),{care:one,esc}));$('#dialog').scrollTop=top;return toast(games[id].title+' quedó elegido')
 }
 if(a==='game-play'&&s.pet&&games[id]&&(games[id].care===id||hasGame(s,id)))return openGame(id);
 if(a==='game-buy'){const x=buyGame(s,id);if(!x)return;remember('game',x.title);changed();openDialog(ticket(s,x,esc));return cheer()}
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
  if(upgrade(s,id)){remember('upgrade',rewards.find(r=>r.id===id).name);changed();window.scrollTo(0,0);openDialog(unveil(id));cheer()}
  return
 }
 if(a==='care-done'&&s.pet&&Object.hasOwn(care,id)){
  const t=careTask(ensure(s,key()),id);if($('#dialog').open)$('#dialog').close();if(!t)return;if(!t.done)return markTask(t.id,true);
  repeat(s.days[key()],t,uid());changed();return evidencePrompt(t.id,key())
 }
 if(a==='medals'&&s.pet)return openDialog(medalBook(s,key()));
 // Después de comprar, a buscarlo en su lugar de la casita.
 if(a==='visit'){const i=SHOP.find(x=>x.id===id);$('#dialog').close();if(!i)return;s.place=placeOf(i.slot);changed();$('.scene')?.scrollIntoView({block:'center'});$('.scene [data-id="'+id+'"]')?.classList.add('calling');return}
 if(a==='item'){const i=SHOP.find(x=>x.id===id);if(i&&s.pet&&available(s,i))openItem(i);return}
 if(a==='market'&&s.pet)return openDialog(market(s,id,lock()));
 if(a==='view-evidence'){const e=findEvidence(id);if(!e)return;openDialog('<h2>'+esc(e.title)+'</h2>'+(e.at?'<p class="muted">'+esc(new Intl.DateTimeFormat('es-CO',{dateStyle:'full',timeStyle:'short'}).format(new Date(e.at)))+'</p>':'')+'<p class="pre">'+esc(e.note)+'</p>'+(e.photo?'<p id="photo-view">Cargando foto…</p>':''));if(e.photo){const data=await getPhoto(id).catch(()=>null),v=$('#photo-view');if(v){if(data)v.innerHTML='<img class="photo" alt="Evidencia" src="'+esc(data)+'">';else v.textContent='No pude mostrar la foto ahora. Revisa tu conexión y vuelve a intentar.'}}return}
 if(a==='buy'){if(s.pet&&buy(s,id)){remember('buy',SHOP.find(x=>x.id===id).name);changed();openItem(SHOP.find(x=>x.id===id),true)}return}
 if(a==='equip'){const i=SHOP.find(x=>x.id===id);if(i&&s.owned.includes(id)){if(placedIn(s,i))putAway(s,i);else putOut(s,i);$('#dialog').close();changed()}return}
 if(a==='retry'){if(!ready)return boot();return upToDate()}
}
// Al ampliar la casita se levanta el telón del espacio nuevo.
const unveil=id=>'<div class="ticket"><p class="eyebrow">¡YA ES TUYO!</p><h2>'+rewards.find(r=>r.id===id).name+'</h2><div class="unveil">'+scene(s,id)+'<i></i><i></i><span class="fan">'+kittenArt(s.pet.color,s.equipped,false,{face:'Genial',arms:true})+'</span></div><p>Aquí caben objetos que no existen en ningún otro lugar. Las marcas con + esperan los tuyos.</p><div class="turn-actions">'+btn('Entrar','close','class="primary"')+btn(icons.shop+' Ver su colección','market','class="secondary" data-id="'+(id==='garden'?'tree':'vista')+'"')+'</div></div>';
function openItem(i,fresh=false){openDialog(showcase(s,i,{lock:lock(),esc,fresh}));startShowcase($('.vitrina'),s,i,{fresh})}
const remember=(type,what)=>log(ensure(s,key()),uid(),{type,what});
// Cambia una parte del diseño y redibuja el minino sin mover la pantalla.
function mixCat(b){
 const box=b.closest('.builder'),part=b.dataset.mix,code=part==='todo'?surprise():turn(box.dataset.code,part,Number(b.dataset.step)),d=parse(code);
 box.dataset.code=code;box.querySelector('.builder-cat').innerHTML=kittenArt(code);
 box.querySelectorAll('.parts [role=group]').forEach((x,i)=>{const k=Object.keys(PARTS)[i];x.querySelector('b').textContent=PARTS[k][1][d[k]]});
 const mine=box.closest('form').querySelector('[data-mine]');mine.value=code;const art=mine.parentElement.querySelector('.mine-art');if(art)art.innerHTML=kittenArt(code);
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.mix)return mixCat(b);if(b.dataset.page){page=b.dataset.page;if(page==='historial')recall=key();render();window.scrollTo(0,0);if(page==='suenos'&&!asked&&!readOnly()&&mustChoose(s)){asked=true;action('focus')}}else if(b.dataset.action)(b.dataset.action==='stroke'?Promise.resolve(stroke(b)):action(b.dataset.action,b.dataset.id,b.dataset.value)).catch(e=>toast(e.message))});
document.addEventListener('input',e=>{if(e.target.id==='volume')return setVolume(e.target.value);if(e.target.id==='note'){writing().note=e.target.value;if(day===key())keepDraft()}});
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
 quiet();toast('Hora de dormir guardada');return
}
if(e.target.name==='tone'&&!readOnly()&&Object.hasOwn(COLORS,e.target.value)){s.color=e.target.value;changed();$('[name=tone]:checked')?.focus({preventScroll:true});return}
if(e.target.id==='nick'&&!readOnly()){s.nick=e.target.value.trim();changed();return toast('Hola, '+owner(s))}
if(e.target.id==='purr'){if(Object.hasOwn(PURRS,e.target.value)){if(!readOnly()){s.purr=e.target.value;quiet()}tryPurr(e.target.value)}return}
if(e.target.dataset.notice&&!readOnly()){(s.notices??={})[e.target.dataset.notice]=e.target.checked;quiet();return toast('Avisos guardados')}
if(e.target.dataset.every&&!readOnly()){(s.hours??={})[e.target.dataset.every]=Number(e.target.value);quiet();return toast('Horario guardado')}
if((e.target.id==='cleanday'||e.target.id==='cleantime')&&!readOnly()){if(e.target.id==='cleanday')s.cleanday=Number(e.target.value);else if(e.target.value)s.cleantime=e.target.value;replan(s);quiet();return toast('Limpieza semanal guardada')}
if(e.target.dataset.hour&&Object.hasOwn(HOURS,e.target.dataset.hour)&&!readOnly()){const k=e.target.dataset.hour;(s.hours??={})[k]=[...document.querySelectorAll('[data-hour='+k+']')].map(x=>x.value).filter(Boolean).sort();quiet();return toast('Horario guardado')}
if(e.target.id==='friend-color'){$('#friend-art').innerHTML=kittenArt(e.target.value);return}
if(e.target.id==='category'){$('#dialog-body').innerHTML=market(s,e.target.value,lock());$('#dialog').scrollTop=0;return}
if(e.target.dataset.task)markTask(e.target.dataset.task,e.target.checked);});
document.addEventListener('submit',async e=>{const f=e.target;if(!f.dataset.form)return;e.preventDefault();const fd=new FormData(f),v=n=>String(fd.get(n)||'').trim(),kind=f.dataset.form,submit=f.querySelector('[type=submit]');submit.disabled=true;try{
 if(readOnly()&&kind!=='link')return;
 if(kind==='friend'){
  if(!upgrade(s,'friend',{name:v('name'),color:clean(v('color'))})){
   let err=f.querySelector('.form-error');
   if(!err){err=document.createElement('p');err.className='form-error';f.append(err)}
   err.textContent='Elige un nombre diferente y revisa tu saldo de huellitas.';return;
  }
  window.scrollTo(0,0);
 }
 if(kind==='friend')remember('friend',v('name'));
 if(kind==='goal'){const fresh=!v('id'),id=saveGoal(s,fd);if(fresh){changed();openGoal(id);return form('Tu sueño ya está. Ahora, su primera etapa','stage',stageForm(goal(id)))}}
 if(kind==='stage'){const more=!v('id'),gid=v('goal');saveStage(s,fd);if(more){changed();openGoal(gid);return openDialog(stageSaved(goal(gid)))}}
 if(kind==='area'){saveArea(s,fd);changed();return openDialog(areaPanel(s,lock()))}
 if(kind==='plan')savePlan(s,fd);
 if(kind==='habit'){
  if(!v('title')||!v('instead'))throw Error('Completa ambos campos.');
  (s.habits??=[]).push({id:uid(),title:v('title'),instead:v('instead'),start:key(),logs:{}});
 }
 if(kind==='adopt'){if(!v('name')||v('name').length>40)throw Error('Elige un nombre de hasta 40 caracteres');if(!s.pet)remember('adopt',v('name'));s.pet={name:v('name'),color:clean(v('color'))};page='minino';window.scrollTo(0,0)}
 if(kind==='add-task'){if(!v('title')||v('title').length>120)throw Error('Escribe una microtarea de hasta 120 caracteres');const t={id:uid(),title:v('title'),goal:v('goal'),minutes:Number(v('minutes')),period:v('period'),daily:true};ensure(s,day).tasks.push({...t,done:false,rewarded:false,skipped:false})}
 if(kind==='restart'){
  if(!fd.has('sure'))throw Error('Marca la casilla para continuar.');
  // Sin copia no se borra nada.
  try{localStorage.setItem(BEFORE,JSON.stringify(s))}catch{throw Error('No hay espacio para guardar la copia en este dispositivo.')}
  s=restarted(s);draft={};keepDraft();skippedAdoption=false;page='hoy';day=key();$('#dialog').close();changed();window.scrollTo(0,0);return toast('Un comienzo nuevo');
 }
 if(kind==='link'){const x=v('link'),h=x.includes('#')?x.slice(x.indexOf('#')):'';if(!readLink(h))throw Error('Ese enlace no es de Catlendar. Cópialo completo.');location.hash=h;return}
 if(kind==='focus')saveFocus(s,fd);
 if(kind==='closing'){saveClosing(s,fd);const d=ensure(s,key());log(d,'close',{type:'close',what:''}).what=v('note').slice(0,200);complete(s,key(),CLOSE,true)}
 if(kind==='stage-proof'){
  const id=uid(),photo=lens?.photo,find=()=>{const g=s.goals.find(g=>g.id===v('goal')),e=g?.stages?.find(e=>e.id===v('stage'));if(!e)throw Error('Esta etapa ya no está en el camino.');return [g,e]};
  if(!photo)throw Error('Toma una foto para completar la etapa.');find();
  await cloud.storePhoto(id,photo);seen.set(id,photo);
  const [g,e]=find(),d=ensure(s,key());d.evidence.push(stageEvidence(g,e,id,v('note')));
  const earned=stageDone(s,g.id,e.id);log(d,'stage-'+e.id,{type:'stage',what:e.title});changed();return stageReached(g,e,earned);
 }
 if(kind==='evidence'){const id=uid(),photo=lens?.photo,date=v('date'),task=v('task');if(!photo)throw Error('Toma una foto para guardar tu evidencia.');await cloud.storePhoto(id,photo);seen.set(id,photo);const also=link(s,date,task);ensure(s,date).evidence.push({id,task,...(also.length?{also:also.map(t=>t.id)}:{}),title:v('title')||'Un momento bonito',note:v('note'),at:new Date().toISOString(),photo:true,uploaded:false});if(also.length){$('#dialog').close();changed();return toast('Guardado. También quedó lista en tu rutina: '+also.map(t=>t.title).join(', '))}}
 $('#dialog').close();changed();toast('Guardado con cariño')
 }catch(err){if(f.querySelector(':scope>.form-error'))f.querySelector(':scope>.form-error').textContent=err.message;else toast(err.message)}finally{submit.disabled=false}});
window.addEventListener('hashchange',()=>{if(readLink(location.hash))location.reload()});
window.addEventListener('online',()=>!ready?boot():upToDate());window.addEventListener('focus',()=>!ready?boot():upToDate());setInterval(()=>!ready?boot():upToDate(),30000);
// Cada toque enciende el sonido por adelantado, antes de la acción que lo necesita.
for(const x of ['pointerdown','pointerup','click','keydown'])addEventListener(x,wake,{capture:true,passive:true});
setInterval(()=>restAudio(document.hidden,!!player.id),15000);
const soundsAhead=()=>prepareSounds(plan(s,key())).catch(()=>{});
setTimeout(soundsAhead,900);
document.addEventListener('visibilitychange',()=>{restAudio(document.hidden,!!player.id);if(document.hidden){clearTimeout(saveTimer);sync();flushPlan()}else if(page==='ajustes')readLog().then(()=>{if(!busy())render()})});
$('#dialog').addEventListener('close',()=>{if(!$('#dialog').open)stopSoundTest();
 // El aviso de cierre llega tarde: si ya se abrió otro cuadro, su cámara no se toca.
 if($('#dialog').open)return;lens?.stop();lens=null;setTimeout(settle,0)});document.addEventListener('focusout',()=>setTimeout(settle,0));
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icons[el.dataset.icon]);
const wants=()=>s.pet?needs(s,plan(s,key())).join():'';
let lastWants='',lastPhase=phase();
let lastDay=key(),lastMinute=new Date().getMinutes();
// Las barritas bajan solas, sin volver a dibujar la casita.
function showEnergy(now){
 const d=plan(s,key());
 document.querySelectorAll('[data-energy]').forEach(x=>x.value=energy(s,d,x.dataset.energy,now));
 document.querySelectorAll('[data-wait]').forEach(x=>{const k=x.dataset.wait;x.textContent=when(s,d,k,now);x.parentElement.querySelector('.energy')?.style.setProperty('--full',energy(s,d,k,now))});
}
function tick(){
 const now=new Date();
 if(outside||!ready||$('#dialog').open||picking()||document.activeElement?.matches('input,textarea,select')||$('.shell').classList.contains('adopting'))return;
 const today=key(),rollover=lastDay!==today;
 if(rollover){if(day===lastDay)day=today;if(recall===lastDay)recall=today;lastDay=today}
 if(rollover||now.getMinutes()!==lastMinute){
  lastMinute=now.getMinutes();
  if(page==='minino'&&s.pet)showEnergy(now);
  const light=phase(now),turned=light!==lastPhase;lastPhase=light;
  const current=wants(),changedWants=current!==lastWants||turned&&page==='minino';lastWants=current;
  if(rollover||(page==='minino'||page==='hoy')&&changedWants||((page==='minino'||page==='hoy')&&!!$('.night-prompt')!==!!bedtimeMessage(s,plan(s,today),now)))render()
 }
}
setInterval(tick,15000);window.addEventListener('focus',tick);
prepareInstall(()=>{if(!busy()&&page!=='minino')render()});
// Solo suena si el navegador ya permite audio; si no, devuelve falso.
function miau(){const c=audio();if(!s.pet||c?.state!=='running')return false;meow({care:{...plan(s,key()).care,asleep:false}});return true}
// Al tocar un aviso se abre directo donde está el minino.
if(new URLSearchParams(location.search).get('ir')==='minino'){page='minino';history.replaceState(null,'',location.pathname+location.hash);setTimeout(()=>miau(),1200)}
navigator.serviceWorker?.addEventListener('message',e=>{
 if(e.data==='minino'){if(!busy()){page='minino';render()}miau()}
 // Con la app a la vista, el aviso suena con un maullido distinto cada vez en lugar del tono del celular.
 if(e.data==='aviso')e.ports[0]?.postMessage(!document.hidden&&miau());
});
// Dibujos que acompañan cada opción en los selectores.
const drawing=(f,v)=>f.id==='category'?v==='all'?icons.shop:v==='owned'?icons.gift:preview(SHOP.find(i=>i.slot===v)):f.name==='color'?kittenArt(v):f.name==='goal'||f.name==='focus'?goalIcons[v]||(v?icons.goals:icons.leaf):f.id==='purr'?icons.cat:'';
preparePickers(drawing,()=>setTimeout(settle,0));
render();boot();curtain();
if(!cfg)handed().then(x=>{if(x){cloud.setConfig(x);location.reload()}});

