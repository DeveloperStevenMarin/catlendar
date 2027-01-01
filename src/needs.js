// Los cuidados del minino siguen un ritmo humano: su señal recuerda el cuidado propio. Nunca castigan.
import {bedtime} from './play.js?v=134';
import {cleanFields} from './tidy.js?v=134';
// Minutos entre recordatorios; 0 los apaga.
export const EVERY={drink:45,brush:90,play:60};
// Horas del día de cada cuidado con horario.
export const HOURS={eat:['07:30','12:30','19:00'],bath:['07:00','13:00','21:00'],walk:['17:30']};
const isTime=x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const mins=x=>Number(x.slice(0,2))*60+Number(x.slice(3));
export const every=(s,k)=>{const n=s.hours?.[k];return Number.isFinite(n)&&n>=0?n:EVERY[k]};
export const times=(s,k)=>!HOURS[k]?[]:Array.isArray(s.hours?.[k])?[...new Set(s.hours[k].filter(isTime))].sort():HOURS[k];
export const clock=t=>new Intl.DateTimeFormat('es-CO',{hour:'numeric',minute:'2-digit'}).format(new Date(2026,0,1,...t.split(':').map(Number)));
export const NEEDS={tired:{care:'sleep'},thirsty:{care:'drink'},hungry:{care:'eat'},dirty:{care:'bath'},restless:{care:'walk'},messy:{care:'brush'},bored:{care:'play'}};
const meal=t=>{const m=mins(t);return m<660?0:m<930?1:m<1080?2:3};
const part=t=>{const m=mins(t);return m<720?'la mañana':m<1110?'la tarde':'la noche'};
const minute=now=>now.getHours()*60+now.getMinutes();
const last=(s,d,k)=>Date.parse(s.cared?.[k]??d?.events?.find(e=>e.id==='care-'+k)?.at??'');
const at=(now,m)=>+new Date(now.getFullYear(),now.getMonth(),now.getDate(),0,m);
// Hacerlo hasta una hora antes cuenta para ese horario.
const early=(list,i)=>mins(list[i])-(i?Math.min(60,(mins(list[i])-mins(list[i-1]))/2):60);
export function slot(s,k,now=new Date()){const list=times(s,k),m=minute(now);let n=-1;list.forEach((_,i)=>{if(early(list,i)<=m)n=i});return n}
const covered=(s,d,k,i,now)=>last(s,d,k)>=at(now,early(times(s,k),i));
export function due(s,d,k,now=new Date()){
 if(k==='pet')return false;
 if(k==='sleep')return !d?.care?.sleep&&late(s,now);
 if(k in EVERY){const e=every(s,k),t=last(s,d,k);return e>0&&(Number.isNaN(t)||now-t>=e*6e4)}
 const i=slot(s,k,now);return i>=0&&minute(now)>=mins(times(s,k)[i])&&!covered(s,d,k,i,now);
}
export const covers=(s,d,k,i,now)=>covered(s,d,k,i,now)&&early(times(s,k),i)<=minute(now);
function upcoming(s,d,k,now){const list=times(s,k),m=minute(now);return list.find((t,i)=>mins(t)>m&&!(early(list,i)<=m&&covered(s,d,k,i,now)))}
export function energy(s,d,k,now=new Date()){
 if(k==='sleep')return d?.care?.sleep?1:0;
 if(due(s,d,k,now))return 0;
 const since=(now-last(s,d,k))/6e4;
 if(k==='pet')return Number.isNaN(since)?.3:Math.max(.3,Math.min(1,1-since/480));
 if(k in EVERY){const e=every(s,k);return e?Math.max(0,Math.min(1,1-since/e)):1}
 const next=upcoming(s,d,k,now);if(!next)return 1;
 const m=minute(now),before=times(s,k).filter(t=>mins(t)<=m).at(-1);
 return Math.max(.08,Math.min(1,(mins(next)-m)/(mins(next)-(before?mins(before):0))));
}
export const wait=minutes=>{const m=Math.ceil(minutes);return m<60?'En '+m+' min':'En '+Math.floor(m/60)+' h'+(m%60?' '+m%60:'')};
// Lo que dice cada botón: cuándo vuelve a tocar.
export function when(s,d,k,now=new Date()){
 if(k==='pet')return 'Respira o medita';
 if(k==='sleep')return clock(bedtime(s));
 if(due(s,d,k,now))return 'Ahora';
 if(k in EVERY){const e=every(s,k);return e?wait(Math.min(e,e-(now-last(s,d,k))/6e4)):'Cuando quieras'}
 if(!times(s,k).length)return 'Cuando quieras';
 const next=upcoming(s,d,k,now);return next?clock(next):'Listo por hoy';
}
function late(s,now){const m=minute(now),bed=mins(bedtime(s)),since=(m-bed+1440)%1440;return since>=1350||since<(300-bed+1440)%1440}
export function needs(s,d,now=new Date()){
 if(d?.care?.asleep)return [];
 // De noche solo pide dormir.
 if(late(s,now))return d?.care?.sleep?[]:['tired'];
 return Object.keys(NEEDS).filter(k=>k!=='tired'&&due(s,d,NEEDS[k].care,now));
}
const span=n=>n===90?'hora y media':n===60?'hora':n%60===0?n/60+' horas':n+' minutos';
export function say(s,k,now=new Date()){
 const list=HOURS[NEEDS[k]?.care]?times(s,NEEDS[k].care):[],t=list[Math.max(0,slot(s,NEEDS[k]?.care,now))]||'12:00';
 return {tired:()=>'Uaaah… ya es hora de dormir.',thirsty:()=>'¿Tomamos agua? Toca un vaso cada '+span(every(s,'drink'))+'.',hungry:()=>['¿Ya desayunaste? Vamos juntos.','Es hora de almorzar con calma.','¿Una meriendita?','¿Qué hay de cena?'][meal(t)],dirty:()=>'Toca el skincare de '+part(t)+'.',restless:()=>'¿Salimos a caminar un rato?',messy:()=>'¿Nos peinamos? Toca cada '+span(every(s,'brush'))+'.',bored:()=>'¿Nos estiramos un minuto?'}[k]();
}
export const taskTitle=(s,k,i)=>{const t=times(s,k)[i];return !t?null:k==='eat'?['Desayunar','Almorzar','Comer una merienda','Cenar'][meal(t)]+' con calma':k==='bath'?'Mi skincare de '+part(t):null};
// Muestra pocas señales a la vez para que no parezca triste.
export const look=list=>Object.fromEntries(list.filter(k=>['tired','thirsty','hungry','messy','dirty'].includes(k)).slice(0,2).map(k=>[k,true]));
const minutesName={0:'Sin recordatorio',30:'Cada 30 minutos',45:'Cada 45 minutos',60:'Cada hora',90:'Cada hora y media',120:'Cada 2 horas',180:'Cada 3 horas'};
export function hoursPanel(s,lock,purrs={}){
 const pick=(k,label)=>`<label>${label}<select data-every="${k}" ${lock}>${Object.entries(minutesName).map(([n,name])=>`<option value="${n}" ${Number(n)===every(s,k)?'selected':''}>${name}</option>`).join('')}</select></label>`;
 const hours=(k,label,names)=>{const list=times(s,k);return `<fieldset><legend>${label}</legend><div class="hours">${names.map((n,i)=>`<label>${n}<input type="time" data-hour="${k}" value="${list[i]||''}" ${lock}></label>`).join('')}</div></fieldset>`};
 return `<section class="panel rhythm"><p class="eyebrow">CUIDARNOS JUNTOS</p><h2>Mis horarios</h2><p>Tu minino te avisa cuando toca cada cuidado. Elige «Sin hora» en los que no quieras usar.</p>
 <label>Dormir<input type="time" id="bedtime" value="${bedtime(s)}" ${lock}></label>
 ${pick('drink','Tomar agua')}${pick('brush','Peinarme')}${pick('play','Estirarme')}
 ${hours('eat','Comer',['Mañana','Tarde','Noche'])}${hours('bath','Skincare',['Mañana','Tarde','Noche'])}${hours('walk','Pasear',['Hora'])}${cleanFields(s,lock)}
 <p>Acariciar no tiene horario: es tu espacio para respirar o meditar.</p>
 <label>Ronroneo<select id="purr" ${lock}>${Object.entries(purrs).map(([k,n])=>`<option value="${k}" ${k===(s.purr||'suave')?'selected':''}>${n}</option>`).join('')}</select></label><button data-action="hear-purr">Escuchar</button></section>`;
}
