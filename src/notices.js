// Avisos del minino con la app cerrada: qué se avisa, cuándo y el permiso de este dispositivo.
import {every,times,say,NEEDS,HOURS,covers} from './needs.js?v=135';
import {bedtime} from './play.js?v=135';
import {key} from './model.js?v=135';
import {cleanDay,cleanTime,cleaning} from './tidy.js?v=135';
import {config,call} from './cloud.js?v=135';
import {apple,standalone} from './install.js?v=135';
export const KINDS={eat:['Comer',true],bath:['Skincare',true],walk:['Pasear',true],sleep:['Dormir',true],drink:['Tomar agua',false],brush:['Peinarme',false],play:['Estirarme',false],clean:['Limpiar mi cuarto',true]};
export const wants=(s,k)=>s.notices?.[k]??KINDS[k][1];
const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const need=k=>Object.keys(NEEDS).find(n=>NEEDS[n].care===k);
// El día empieza con el primer horario de comida o skincare; antes de eso no se avisa nada.
const morning=s=>Math.min(...[...times(s,'eat'),...times(s,'bath')].map(mins).filter(m=>m>=300&&m<720),480);
export const quietAt=(s,t)=>{const bed=mins(bedtime(s)),m=t.getHours()*60+t.getMinutes();return (m-bed+1440)%1440<(morning(s)-bed+1440)%1440};
// Próximos avisos. Los de cada tanto duran dos días sin abrir la app y los de horario dos semanas: el minino no insiste.
export function schedule(s,now=new Date()){
 if(!s.pet||!s.notices)return [];
 const all=[],d=s.days[key(now)],add=(k,t)=>{if(t>now)all.push({k,t})},on=(day,m)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+day,0,m);
 for(let day=0;day<14;day++)for(const k of Object.keys(HOURS))if(wants(s,k))times(s,k).forEach((x,i)=>{const t=on(day,mins(x));if(!quietAt(s,t)&&!(day===0&&covers(s,d,k,i,now)))add(k,t)});
 const bed=mins(bedtime(s));
 if(wants(s,'sleep'))for(let day=0;day<14;day++){const t=on(day+(bed<300?1:0),bed);if(day||!d?.care?.sleep)add('sleep',t)}
 // La limpieza de la semana, a la hora elegida.
 if(wants(s,'clean')&&cleanDay(s)>=0)for(let day=0;day<14;day++){const t=on(day,mins(cleanTime(s)));if(t.getDay()===cleanDay(s)&&(day||cleaning(s,key(now),now).length&&!d?.tasks.some(x=>x.id==='limpieza'&&x.done)))add('clean',t)}
 for(const k of ['drink','brush','play']){
  const e=every(s,k)*6e4;if(!wants(s,k)||!e)continue;
  let t=Math.max(+now+6e4,(Date.parse(s.cared?.[k]??'')||+now)+e);const end=+now+2*864e5;
  while(t<end){if(quietAt(s,new Date(t))){t+=3e5;continue}add(k,new Date(t));t+=e}
 }
 // Lo que toca casi a la vez llega en un solo aviso.
 const out=[];
 for(const x of all.sort((a,b)=>a.t-b.t)){const g=out.at(-1);if(g&&x.t-g.t<=12*6e4){if(!g.ks.includes(x.k))g.ks.push(x.k)}else out.push({t:x.t,ks:[x.k]})}
 return out.slice(0,390).map(g=>({at:g.t.toISOString(),title:s.pet.name||'Tu minino',body:g.ks.slice(0,3).map(k=>k==='clean'?'Hoy toca limpiar el cuarto. ¡Yo sacudo mi camita!':say(s,need(k),g.t)).join(' ')}));
}
// Memoria que también lee el service worker.
export function shelf(mode,work){return new Promise((ok,no)=>{const r=indexedDB.open('catlendar-avisos',1);r.onupgradeneeded=()=>r.result.createObjectStore('x');r.onerror=()=>no(r.error);r.onsuccess=()=>{const db=r.result,tx=db.transaction('x',mode),q=work(tx.objectStore('x'));tx.oncomplete=()=>{db.close();ok(q?.result)};tx.onerror=()=>{db.close();no(tx.error)}}})}
const get=k=>shelf('readonly',x=>x.get(k)),put=(k,v)=>shelf('readwrite',x=>x.put(v,k));
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),text=x=>b64(new TextEncoder().encode(JSON.stringify(x)));
// Pases firmados aquí mismo, uno cada 12 horas durante 15 días. Así la nube no guarda ninguna clave secreta.
export async function passes(privateKey,endpoint,now=Date.now()){
 const out=[],head=text({typ:'JWT',alg:'ES256'}),aud=new URL(endpoint).origin;
 for(let i=1;i<=31;i++){
  const e=Math.floor(now/1000)+i*43200,body=head+'.'+text({aud,exp:e,sub:'https://developerstevenmarin.github.io/catlendar/'});
  out.push({e,t:body+'.'+b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},privateKey,new TextEncoder().encode(body)))});
 }
 return out;
}
export const supported=()=>'serviceWorker' in navigator&&'PushManager' in globalThis&&'Notification' in globalThis;
let mine=null,problem='';
export const active=()=>!!mine;
async function enroll(d){
 await call('catlendar_device',{p_device:d.id,p_endpoint:d.endpoint,p_key:d.key,p_passes:await passes(d.keys.privateKey,d.endpoint)});
 const c=config();await put('device',{...d,url:c.url,api:c.key,at:Date.now(),space:c.token.slice(0,8)});
}
export const missing=e=>/could not find the function|schema cache|does not exist/i.test(e?.message||'');
export async function turnOn(){
 if(await Notification.requestPermission()!=='granted')throw Error('Este celular tiene bloqueados los avisos de Catlendar. Actívalos en los ajustes del navegador o de la app.');
 const reg=await navigator.serviceWorker.ready,old=await get('device').catch(()=>null);
 const keys=old?.keys||await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign']),raw=await crypto.subtle.exportKey('raw',keys.publicKey);
 let sub=await reg.pushManager.getSubscription();
 if(sub&&(!old||sub.endpoint!==old.endpoint)){await sub.unsubscribe();sub=null}
 sub??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:raw});
 const d={id:old?.id||crypto.randomUUID(),keys,key:b64(raw),endpoint:sub.endpoint};
 try{await enroll(d)}catch(e){await sub.unsubscribe().catch(()=>{});if(missing(e))throw Error('Falta activar los avisos en la nube. Es un paso que se hace una sola vez.');throw e}
 mine=d;
}
export async function turnOff(){
 const d=await get('device').catch(()=>null);mine=null;
 const sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription();await sub?.unsubscribe();
 if(d){await shelf('readwrite',x=>x.delete('device'));await call('catlendar_device_off',{p_device:d.id})}
}
export const ringMe=()=>call('catlendar_ring_me',{p_device:mine?.id});
// Al abrir: comprueba el permiso y renueva los pases una vez al día.
export async function wakeNotices(){
 if(!supported()||Notification.permission!=='granted')return;
 const d=await get('device').catch(()=>null);if(!d)return;
 const sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription();
 if(!sub){await turnOn();return}
 mine={...d,endpoint:sub.endpoint};
 const c=config();if(sub.endpoint!==d.endpoint||Date.now()-d.at>864e5||d.space!==c?.token.slice(0,8))await enroll(mine);
}
let sent='',timer,waiting=null,trial=null;
// Vuelve a planear cuando cambian los cuidados o los horarios. El plan es del espacio: sirve para todos sus celulares.
export function plan(s){
 clearTimeout(timer);if(!s.notices)return;
 waiting=s;timer=setTimeout(flushPlan,1200);
}
// También se llama al salir de la app, para que un cambio de último momento no se pierda.
export function flushPlan(){
 clearTimeout(timer);const s=waiting;waiting=null;if(s)send(s).catch(()=>{});
}
async function send(s){
 const list=schedule(s);if(trial&&Date.parse(trial.at)>Date.now())list.unshift(trial);
 const now=JSON.stringify(list.map(x=>[x.at.slice(0,16),x.body]));if(now===sent)return;sent=now;
 put('plan',list.slice(0,60)).catch(()=>{});
 try{await call('catlendar_plan',{p_plan:list})}catch(e){sent='';throw e}
}
// Un aviso de prueba por el mismo camino de los de verdad, con tiempo para cerrar la app antes de que llegue.
export async function ringLater(s){
 trial={at:new Date(Date.now()+6e4).toISOString(),title:s.pet?.name||'Tu minino',body:'¡Miau! Este aviso llegó con la app cerrada.'};await send(s);
}
let log=null;
export async function readLog(){
 if(!mine)return;
 try{log=await call('catlendar_rings',{p_device:mine.id})}catch(e){log=missing(e)?'old':null}
}
const hour=x=>new Intl.DateTimeFormat('es-CO',{weekday:'short',hour:'numeric',minute:'2-digit'}).format(new Date(x));
// Qué pasó con cada aviso, en palabras: distingue un fallo del envío de un celular que lo retuvo.
export function outcome(r,now=Date.now()){
 if(r.seen){const m=Math.round((Date.parse(r.seen)-Date.parse(r.due))/6e4);return m<3?'Llegó a tiempo':'Llegó '+m+' min tarde'}
 if(r.status===-1)return 'No salió: abre la app para renovar el permiso';
 if(r.status===0||r.status>=300)return 'No salió (código '+r.status+(/^[A-Za-z]+$/.test(r.reason||'')?', '+r.reason:'')+')';
 return now-Date.parse(r.due)<18e5?'Enviado, esperando al celular':'Salió, pero el celular no lo recibió';
}
const logView=()=>log==='old'?'<div class="info">Falta actualizar los avisos en la nube para que insistan hasta llegar.</div>':!log?.length?'':'<h3>Últimos avisos</h3><ul>'+log.map(r=>'<li>'+hour(r.due)+': '+outcome(r)+'</li>').join('')+'</ul>';
const help=()=>/Android/.test(navigator.userAgent)?'<details><summary>¿A veces no llegan?</summary><p>Android puede dormir las apps para ahorrar batería y retener los avisos. En un Samsung:</p><ol><li>Ajustes, Aplicaciones, Chrome, Batería: elige "Sin restricciones". Haz lo mismo con Catlendar si aparece.</li><li>Ajustes, Batería, Límites de uso en segundo plano: quita Chrome y Catlendar de las aplicaciones suspendidas.</li></ol></details>':'';
export function noticesPanel(s,lock){
 const head='<section class="panel area-panel" id="notices"><p class="eyebrow">AUNQUE LA APP ESTÉ CERRADA</p><h2>Avisos de tu minino</h2>';
 if(!config())return head+'<p>Los avisos funcionan en tu espacio con enlace.</p></section>';
 if(!supported())return head+(apple&&!standalone?'<p>En iPhone, primero agrega Catlendar a tu pantalla de inicio y ábrela desde su icono.</p>':'<p>Este navegador no permite avisos. En iPhone hace falta iOS 16.4 o más reciente.</p>')+'</section>';
 return head+(mine?`<p>Este celular recibe los avisos. Elige cuáles: a la hora de dormir tu minino guarda silencio hasta la mañana.</p>
 ${Object.entries(KINDS).map(([k,[name]])=>`<label class="line"><input type="checkbox" data-notice="${k}" ${wants(s,k)?'checked':''} ${lock}>${name}</label>`).join('')}
 <div class="actions"><button data-action="notices-test">Enviar una prueba</button><button data-action="notices-later">Probar con la app cerrada</button><button data-action="notices-off">Apagar en este celular</button></div>${logView()}${help()}`
 :`<p>Te recuerda comer, tu skincare, pasear y dormir según tus horarios. Agua, peinarte y estirarte se pueden sumar después.</p><button class="primary" data-action="notices-on" ${lock}>Activar avisos</button>`)+'</section>';
}
