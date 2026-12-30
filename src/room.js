import {toys,bedtime,bedtimeMessage,justCared} from './play.js?v=070';
import {needs,look,NEEDS} from './needs.js?v=070';
import {sceneDeck,playerBar} from './turntable.js?v=070';
import {expandPanel,addition,rooms} from './expansion.js?v=070';
import {dailyLine} from './lines.js?v=070';
import {icons} from './icons.js?v=070';
import {kittenArt} from './kittens.js?v=070';
import {interior,preview} from './furniture.js?v=070';
import {care,SHOP,available,slots,equipped} from './treasures.js?v=070';
import {collection,trophy} from './adoption.js?v=070';
import {plan,counts,key} from './model.js?v=070';

const careIcons={...toys,pet:icons.heart,eat:preview({kind:'bowl',color:'#f7b88c'}),play:icons.yarn,
 drink:'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2Q-3 21 12 22Q27 21 12 2Z" fill="#8ed3ee" stroke="#5887af" stroke-width="1.5"/><path d="M8 14q0 4 3 4" stroke="white" stroke-width="2" fill="none"/></svg>'};
const stats={eat:'Pancita',drink:'Agua',play:'Juego',pet:'Mimos'};
const personalities={orange:'Juguetón',gray:'Soñador',cream:'Cariñoso',midnight:'Aventurero',spots:'Curioso',pink:'Dulce'};

export function room(s,lock,task,esc,now=new Date()){
 const today=key(),d=plan(s,today),c=counts(d);
 const date=new Intl.DateTimeFormat('es-CO',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
 const last=d.care?.last,reminder=care[last],asleep=!!d.care?.asleep;
 const gear=s.equipped;
 const reminderDone=d.tasks.some(t=>t.id==='care-'+last&&t.done);
 const list=needs(s,d,now),mood=look(list),wants=list.map(k=>NEEDS[k].care);
 const bubble=asleep||reminder&&justCared()?reminder?.reply||'Zzz…':NEEDS[list[0]]?.text||(last?'Prrr… me siento muy bien cuidado.':'¡Angie, te estaba esperando!');
 return `<div class="minino">
 <header><p class="room-date">${date}</p><h1>Hola, Angie</h1><p class="sentence">${dailyLine(today)}</p></header>
 <div class="room-layout">
 <div class="house-column"><div class="cat-card">
 <div class="scene ${asleep?'lights-off':''} ${s.friend?'duo':''}">
 ${s.expansion&&['loft','garden'].includes(s.place)?addition(s.place):interior(s,last)}
 ${asleep?'<div class="night-glow"></div>':''}
 <div role="status" class="speech">${bubble}</div>
 <button class="cat-touch" data-action="care" data-id="pet" aria-label="Acariciar a ${esc(s.pet.name)}" ${lock}>${kittenArt(s.pet.color,gear,asleep,mood)}</button>
 ${s.friend?`<button class="cat-touch second" data-action="care" data-id="pet" aria-label="Acariciar a ${esc(s.friend.name)}" ${lock}>${kittenArt(s.friend.color,{},asleep,mood)}</button>`:''}
 ${sceneDeck(s)}
 ${asleep?`<button class="wake" data-action="wake" ${lock}>${icons.spark} Encender luz</button>`:''}
 </div>
 <div class="cat-info">${rooms(s,lock)}${playerBar(s)}
 <div class="panel-title"><div><h2>${esc(s.pet.name)}${s.friend?' y '+esc(s.friend.name):''}</h2>
 <small>${personalities[s.pet.color]||'Aventurero'} · <b>${s.coins} huellitas</b></small></div>
 <button class="dress" data-action="market" data-id="accessory">${icons.bow} Vestir</button></div>
 ${trophy(s,today)}
 ${bedtimeMessage(s,d)}<div class="vitals">${Object.entries(stats).map(([k,title])=>`<span>${careIcons[k]} ${title}<progress aria-label="${title}" max="1" value="${d.care?.[k]?1:0}"></progress></span>`).join('')}</div>
 <div class="care-controls">${['pet','drink','eat','play','brush','bath','walk','sleep'].map(k=>`<button data-action="care" class="${d.care?.[k]?'cared':wants.includes(k)?'wanted':''}" data-id="${k}" ${lock}>${careIcons[k]}<b>${care[k].title}</b><small>${k==='sleep'?bedtime(s):care[k].hint}</small></button>`).join('')}</div>
 ${reminder?`<div class="my-turn"><span>${reminderDone?'¡Tú también te cuidaste!':esc(d.tasks.find(t=>t.id==='care-'+last)?.title||reminder.task)}</span>${reminderDone?icons.check:`<button data-action="care-done" data-id="${last}" ${lock}>Ya lo hice</button>`}</div>`:''}
 <div class="room-links"><button data-action="market" data-id="wall">${icons.home} Decorar</button>
 <button data-action="market" data-id="all">${icons.shop} Tienda</button>
 <button data-action="adopt" ${lock}>${icons.brush} Editar</button></div>
 </div></div>${expandPanel(s,lock)}</div>
 <div class="room-tasks">
 <section class="panel"><div class="panel-title"><h2>Microtareas</h2><b>${c.done} de ${c.total}</b></div>
 <progress aria-label="Microtareas de hoy" value="${c.done}" max="${c.total||1}"></progress>
 ${d.tasks.map(t=>task(t,d,false)).join('')||'<p>Un día para descansar.</p>'}</section>
 ${collection(s,today,lock)}</div>
 </div></div>`;
}

export function market(s,category,lock){
 const items=SHOP.filter(i=>category==='all'||category===i.slot||category==='owned'&&s.owned.includes(i.id));
 return `<div class="market"><p class="eyebrow">LA CASITA DE ${s.pet.name.replaceAll('&','&amp;').replaceAll('<','&lt;')}</p>
 <div class="panel-title"><h2>Tienda</h2><span class="pill">${icons.paw} ${s.coins} huellitas</span></div>
 <p>Reúne las huellitas de cada paquete para descubrirlo. Los objetos que canjees serán tuyos para siempre.</p>
 <label>Ver colección<select id="category">${Object.entries({all:'Todos los paquetes',owned:'Mis objetos',...slots}).map(([k,label])=>`<option value="${k}" ${k===category?'selected':''}>${label}</option>`).join('')}</select></label>
 <div class="packets">${items.map(i=>{
  if(!available(s,i))return `<article class="locked"><div class="mystery" aria-hidden="true">${preview(i)}</div>${icons.gift}<b>¿Qué será?</b><span>${icons.lock} ${i.cost} huellitas</span></article>`;
  const owned=s.owned.includes(i.id),on=equipped(s,i.slot)?.id===i.id;
  return `<article>${preview(i)}<b>${i.name}</b>
  <button data-action="${owned?'equip':'buy'}" data-id="${i.id}" ${lock}>${owned?(on?'Quitar':'Colocar'):'Canjear · '+i.cost+' huellitas'}</button></article>`;
 }).join('')||'<p>Aquí aparecerán tus objetos al canjearlos.</p>'}</div></div>`;
}
