// Limpieza de cuarto: una vez por semana, el día que cada quien elija. Mientras tanto, la casita se va empolvando.
import {icons} from './icons.js?v=125';
import {key,fromKey} from './model.js?v=125';
import {kittenArt} from './kittens.js?v=125';
export const CLEAN='limpieza',PRIZE=15,DAYS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
export const broom='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 3l-8 9M9 10l5 5-2 6H4l2-7ZM8 21l2-4M5 18l2-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DAY=864e5,RECENT=3;
// Día de la semana (0 a 6) y hora. Con -1 no hay limpieza programada y la casita no se ensucia.
export const cleanDay=s=>Number.isInteger(s.cleanday)&&s.cleanday>=-1&&s.cleanday<7?s.cleanday:6;
export const cleanTime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s.cleantime)?s.cleantime:'10:00';
const last=s=>Date.parse(s.cared?.clean??'')||+fromKey(s.created||key());
const slot=(s,now)=>{const [h,m]=cleanTime(s).split(':').map(Number),t=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()-cleanDay(s)+7)%7,h,m);if(t>now)t.setDate(t.getDate()-7);return t};
export const nextClean=(s,now=new Date())=>{const t=slot(s,now);t.setDate(t.getDate()+7);return t};
const lately=(s,now)=>!!s.cared?.clean&&now-Date.parse(s.cared.clean)<RECENT*DAY;
// Limpiar hasta tres días antes cuenta para esa semana.
export const cleanDue=(s,now=new Date())=>!!s.pet&&cleanDay(s)>=0&&last(s)<slot(s,now)-RECENT*DAY;
// De 0, reluciente, a 4, ya toca limpiar.
export function grime(s,now=new Date()){
 if(!s.pet||cleanDay(s)<0)return 0;
 const days=(now-last(s))/DAY,n=cleanDue(s,now)?4:days<2?0:days<4?1:days<6?2:3;
 return now-Date.parse(s.cared?.swept??0)<RECENT*DAY&&Date.parse(s.cared.swept)>last(s)?Math.min(n,1):n;
}
const period=s=>{const h=Number(cleanTime(s).slice(0,2));return h<12?'Mañana':h<18?'Tarde':'Noche'};
const fresh=s=>({id:CLEAN,title:'Limpiar mi cuarto',goal:'personal',minutes:30,period:period(s),weekly:true,prize:PRIZE});
export function cleaning(s,k,now=new Date()){
 if(!s.pet||cleanDay(s)<0)return [];
 const today=k===key(now),its=fromKey(k).getDay()===cleanDay(s);
 return its&&!(k>=key(now)&&lately(s,today?now:fromKey(k)))||today&&cleanDue(s,now)?[fresh(s)]:[];
}
// La tarea de hoy, aunque se limpie un día distinto. El premio grande es uno por semana.
export function cleanTask(s,d,now=new Date()){
 let t=d.tasks.find(t=>t.id===CLEAN);
 if(!t){t={...fresh(s),...(lately(s,now)?{prize:2}:{}),done:false,rewarded:false,skipped:false};d.tasks.push(t)}
 return t;
}
export function cleaned(s,k,task,done){
 const at=k===key()?new Date().toISOString():fromKey(k).toISOString();s.cared??={};
 if(done){if(s.cared.clean>=at)return;if(s.cared.clean)task.before=s.cared.clean;s.cared.clean=at}
 else if(task.before)s.cared.clean=task.before;else delete s.cared.clean;
}
export function replan(s){
 const d=s.days[key()];if(!d)return;
 d.tasks=d.tasks.filter(t=>t.id!==CLEAN||t.done||t.rewarded||d.evidence.some(e=>e.task===CLEAN));
 if(!d.tasks.some(t=>t.id===CLEAN))for(const t of cleaning(s,key()))d.tasks.push({...t,done:false,rewarded:false,skipped:false});
}
const sock=(c,d)=>`<path d="M5 0h9v13l8 5q3 5-3 7-8 1-16-8Z" fill="${c}" stroke="#79554e" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 4h9M5 8h9" stroke="${d}" stroke-width="2"/>`;
const web='<path d="M0 0L46 6M0 0L36 26M0 0L20 40M0 0L4 48M16 2Q14 8 12 9 9 13 7 14 4 16 1 17M31 4Q27 14 24 17 18 23 14 27 9 31 3 32M43 6Q40 18 33 24 26 31 18 37 11 42 4 44" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".95"/><path d="M24 17v14" stroke="#fff" stroke-width="1"/><circle cx="24" cy="34" r="3.4" fill="#6d5a72"/><path d="M21 33l-3-2m3 4-3 1m9-3 3-2m-3 4 3 1" stroke="#6d5a72"/><circle cx="23" cy="34" r=".7" fill="#fff"/><circle cx="25.4" cy="34" r=".7" fill="#fff"/>';
const bunny='<path d="M4 20q-5-1-3-6-2-6 4-7 2-6 8-5 6-4 10 1 7 0 6 6 4 4 0 8 0 5-6 4-5 4-9 1-6 3-10-2Z" fill="#c9bcc6" stroke="#9a8a98" stroke-width="1.4" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="1.6" fill="#4b3936"/><circle cx="20" cy="12" r="1.6" fill="#4b3936"/><path d="M14 16q2 2 4 0" fill="none" stroke="#4b3936" stroke-width="1.3" stroke-linecap="round"/>';
const paper='<path d="M3 10l6-8 9 1 6 8-3 9-11 2-8-5Z" fill="#fffaf0" stroke="#b9a596" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 2l3 9-9 4m9-4 9-3m-9 3 3 9" fill="none" stroke="#d8c8b8" stroke-width="1.3"/>';
const spill='<path d="M4 12q-2-7 8-7 5-5 13-3 10-2 15 4 8 3 2 8-6 5-17 4-17 3-21-6Z" fill="#fff" opacity=".9"/><path d="M12 9q6-3 12-2" stroke="#e6dcef" stroke-width="2" fill="none" stroke-linecap="round"/><g transform="rotate(68 44 4)"><path d="M38 0h12l-1 12h-9Z" fill="#f5b7a6" stroke="#79554e" stroke-width="1.5"/></g>';
const prints='<g fill="#9b7355" opacity=".55"><path d="M2 16q0-5 4-5t4 5-4 4-4-4Z"/><circle cx="2" cy="9" r="1.7"/><circle cx="6" cy="7" r="1.7"/><circle cx="10" cy="9" r="1.7"/><path d="M26 11q0-5 4-5t4 5-4 4-4-4Z"/><circle cx="26" cy="4" r="1.7"/><circle cx="30" cy="2" r="1.7"/><circle cx="34" cy="4" r="1.7"/></g>';
const dust='<g fill="#a08f94" opacity=".6"><path d="M2 12q7-6 16-3 8-5 17 0 6 1 8 4-20 4-41-1Z"/><circle cx="8" cy="5" r="1.6"/><circle cx="24" cy="3" r="1.3"/><circle cx="37" cy="6" r="1.6"/></g>';
const leaf=(c,d)=>`<path d="M2 20Q2 4 20 2q2 16-14 18Z" fill="${c}" stroke="#79554e" stroke-width="1.3" stroke-linejoin="round"/><path d="M1 22L14 8" stroke="${d}" stroke-width="1.6" stroke-linecap="round"/>`;
const weed='<path d="M12 24q-1-12-9-16 9 0 10 9 0-12 5-16 1 8-3 16 3-7 9-8-7 6-9 15Z" fill="#7a9a55" stroke="#5d7a44" stroke-width="1.2" stroke-linejoin="round"/>';
const mud='<path d="M2 10q4-9 14-7 12-4 17 3 9 5-2 9-13 4-23 1-8 0-6-6Z" fill="#8d6a4f" opacity=".75"/><ellipse cx="17" cy="8" rx="7" ry="2" fill="#a98668" opacity=".8"/>';
const sockA=sock('#c3aedb','#fff'),sockB=sock('#9ed3ec','#fff'),sockC=sock('#f7b9b4','#fff');
// [nivel, x, y, escala, dibujo]
const MESS={
 home:[[1,92,214,1,dust],[1,226,262,1,sockA],[1,146,216,1,prints],[2,0,0,1.25,web],[2,26,158,.9,dust],[2,292,158,.9,dust],[2,180,266,.8,paper],[2,250,206,.9,prints],[3,118,262,.95,spill],[3,300,84,.8,sockB],[3,372,264,.75,bunny],[3,8,258,.85,bunny],[4,60,196,1,sockC],[4,86,172,.7,paper],[4,240,214,.8,bunny],[4,364,150,.8,paper],[4,330,262,.8,dust],[4,150,120,1,dust],[4,206,58,.8,dust]],
 garden:[[1,96,206,.9,leaf('#e8a15c','#b3703a')],[1,226,262,.9,leaf('#d9705c','#a34e3f')],[1,284,212,.8,leaf('#f0c25c','#b3703a')],[2,118,250,1,weed],[2,250,216,1,weed],[2,150,214,.8,leaf('#d9705c','#a34e3f')],[2,346,176,.8,leaf('#e8a15c','#b3703a')],[3,176,262,1,mud],[3,76,232,1.1,weed],[3,300,262,.8,paper],[3,64,196,.8,leaf('#f0c25c','#b3703a')],[4,262,250,1.2,weed],[4,20,190,1,weed],[4,210,206,.9,leaf('#e8a15c','#b3703a')],[4,128,190,1,mud],[4,372,182,1.1,weed]],
 loft:[[1,150,214,1,dust],[1,232,262,.8,paper],[1,268,212,.9,dust],[2,108,196,.8,bunny],[2,128,262,.8,paper],[2,122,70,.8,web],[3,8,116,.9,dust],[3,244,206,.9,sockB],[3,164,262,.8,bunny],[3,296,262,.8,paper],[4,304,120,.9,dust],[4,272,256,.8,sockA],[4,60,250,.8,bunny],[4,196,214,.8,paper],[4,350,262,.8,dust]]
};
export const pieces=(level,place='home')=>MESS[place].filter(x=>x[0]<=level);
export const mess=(level,place)=>!level?'':`${level>3?'<path d="M0 0H400V281H0Z" fill="#8d7a80" opacity=".13"/>':''}<g class="mess">${pieces(level,place).map(([,x,y,k,art])=>`<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`).join('')}</g>`;
const WORDS=['La casita está reluciente','Un poquito de polvo','Ya se ven pelusitas','Hace falta una escoba','¡Toca limpiar el cuarto!'];
export const sneeze='¡Achís! Hay pelusitas por todas partes. ¿Limpiamos el cuarto?';
const when=(s,now)=>cleanDue(s,now)?'Desde el '+DAYS[cleanDay(s)]:'Toca el '+DAYS[nextClean(s,now).getDay()]+' '+new Intl.DateTimeFormat('es-CO',{hour:'numeric',minute:'2-digit'}).format(nextClean(s,now));
export function tidyCard(s,lock,now=new Date()){
 if(cleanDay(s)<0)return '';
 const n=grime(s,now);
 return `<div class="tidy-card" data-grime="${n}">${broom}<div><b>${WORDS[n]}</b><small>Limpieza de cuarto · ${when(s,now)}</small><i class="energy" style="--full:${1-n/4}"></i></div><button data-action="clean" ${lock}>Limpiar</button></div>`;
}
const LIST=['Ropa limpia','Barrer y trapear','Sacar la basura','Quitar el polvo','Ordenar la pieza o la casa'];
export const cleanTurn=(s,t,esc)=>`<div class="your-turn"><div class="tiny">${kittenArt(s.pet.color,s.equipped,false,{face:'Genial'})}</div>
 <p class="eyebrow">AHORA LE TOCA A TU CUARTO</p><h2>${esc(t.title)}</h2><p>${t.done?'Hoy ya lo hiciste. Si le diste otro repaso, guarda la foto.':'Barriste las pelusas de '+esc(s.pet.name)+'. Su casita quedará reluciente cuando el tuyo también lo esté.'}</p>
 <ul class="chores">${LIST.map(x=>`<li><label class="inline"><input type="checkbox"> ${x}</label></li>`).join('')}</ul>
 <div class="turn-actions"><button class="primary" data-action="clean-done">${icons.check} Ya lo hice${t.rewarded?'':' · +'+(t.prize||2)+' huellitas'}</button><button class="secondary" data-action="close">Más tarde</button></div></div>`;
export const cleanFields=(s,lock)=>`<fieldset><legend>Limpieza de cuarto, cada semana</legend><div class="hours two"><label>Día<select id="cleanday" ${lock}>${[1,2,3,4,5,6,0].map(d=>`<option value="${d}" ${d===cleanDay(s)?'selected':''}>${DAYS[d][0].toUpperCase()+DAYS[d].slice(1)}</option>`).join('')}<option value="-1" ${cleanDay(s)<0?'selected':''}>Sin limpieza semanal</option></select></label><label>Hora<input type="time" id="cleantime" value="${cleanTime(s)}" ${lock}></label></div></fieldset>`;
