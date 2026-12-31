import {bedtimeMessage,justCared} from './play.js?v=131';
import {needs,look,NEEDS,energy,when,say} from './needs.js?v=131';
import {sceneDeck,playerBar} from './turntable.js?v=131';
import {expandPanel,rooms} from './expansion.js?v=131';
import {scene,YARD_SPOTS} from './places.js?v=131';
import {tidyCard,grime,mess,sneeze} from './tidy.js?v=131';
import {phase} from './sky.js?v=131';
import {careIcons} from './careicons.js?v=131';
import {medalPanel} from './achievements.js?v=131';
import {lineToday} from './lines.js?v=131';
import {icons} from './icons.js?v=131';
import {kittenArt} from './kittens.js?v=131';
import {interior,preview,SHELF} from './furniture.js?v=131';
import {care,careId,SHOP,available,slots,equipped,placedIn,open,placeOf,PLACES} from './treasures.js?v=131';
import {collection,trophy} from './adoption.js?v=131';
import {owner} from './connect.js?v=131';
import {plan,key} from './model.js?v=131';

const stats={eat:'Pancita',drink:'Agua',play:'Juego',pet:'Mimos'};
const personalities={orange:'Juguetón',gray:'Soñador',cream:'Cariñoso',midnight:'Aventurero',spots:'Curioso',pink:'Dulce'};

export function room(s,lock,esc,now=new Date()){
 const today=key(),d=plan(s,today);
 const date=new Intl.DateTimeFormat('es-CO',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
 const last=d.care?.last,reminder=care[last],asleep=!!d.care?.asleep;
 const gear=s.equipped;
 // Primero el último cuidado; si ya está, cualquier otro que falte.
 const waiting=[last,...Object.keys(care)].map(k=>d.care?.[k]&&d.tasks.find(t=>t.id===careId(d,k)&&!t.done)).find(Boolean);
 const list=needs(s,d,now),mood=look(list),wants=list.map(k=>NEEDS[k].care);
 const spot=whereAt(s),dirt=grime(s,now),shining=now-Date.parse(s.cared?.clean??0)<9e4;
 const bubble=asleep||reminder&&justCared()?reminder?.reply.replace('Angie',owner(s))||'Zzz…':(list[0]?say(s,list[0],now):dirt>3?sneeze:'')||(last?'Prrr… me siento muy bien cuidado.':'¡'+owner(s)+', te estaba esperando!');
 return `<div class="minino">
 <header><p class="room-date">${date}</p><h1>Hola, ${owner(s)}</h1><p class="sentence">${lineToday(s,today,owner(s))}</p></header>
 <div class="room-layout">
 <div class="house-column"><div class="cat-card">
 <div class="scene at-${phase(now)} ${asleep?'lights-off':''} ${s.friend?'duo':''}">
 ${spot==='home'?interior(s,last,now,mess(dirt,'home')):scene(s,spot,now,mess(dirt,spot))}
 ${asleep?'<div class="night-glow"></div>':''}
 ${spots(s,spot)}${shining&&!dirt?`<div class="gleam" aria-hidden="true">${Array.from({length:9},()=>icons.spark).join('')}</div>`:''}
 <div role="status" class="speech">${bubble}</div>
 <button class="cat-touch" data-action="stroke" aria-label="Acariciar a ${esc(s.pet.name)}" ${lock}>${kittenArt(s.pet.color,gear,asleep,mood)}</button>
 ${s.friend?`<button class="cat-touch second" data-action="stroke" aria-label="Acariciar a ${esc(s.friend.name)}" ${lock}>${kittenArt(s.friend.color,{},asleep,mood)}</button>`:''}
 ${sceneDeck(s,spot)}
 ${asleep?`<button class="wake" data-action="wake" ${lock}>${icons.spark} Encender luz</button>`:''}
 </div>
 <div class="cat-info">${rooms(s,lock)}${playerBar(s)}
 <div class="panel-title"><div><h2>${esc(s.pet.name)}${s.friend?' y '+esc(s.friend.name):''}</h2>
 <small>${personalities[s.pet.color]||'Aventurero'} · <b>${s.coins} huellitas</b></small></div>
 <button class="dress" data-action="market" data-id="accessory">${icons.bow} Vestir</button></div>
 ${trophy(s,today)}
 ${bedtimeMessage(s,d)}<div class="vitals">${Object.entries(stats).map(([k,title])=>`<span>${careIcons[k]} ${title}<progress aria-label="${title}" max="1" data-energy="${k}" value="${energy(s,d,k,now)}"></progress></span>`).join('')}</div>
 <div class="care-controls">${['pet','drink','eat','play','brush','bath','walk','sleep'].map(k=>{const on=k==='pet'||k==='sleep'?!!d.care?.[k]:!wants.includes(k)&&!!d.care?.[k];return `<button data-action="care" class="${on?'cared':wants.includes(k)?'wanted':''}" data-id="${k}" ${lock}>${careIcons[k]}<b>${care[k].title}</b><small data-wait="${k}">${when(s,d,k,now)}</small>${k==='sleep'||k==='pet'?'':`<i class="energy" style="--full:${energy(s,d,k,now)}"></i>`}</button>`}).join('')}</div>
 ${tidyCard(s,lock,now)}
 ${waiting?`<div class="my-turn"><span><small>Ahora te toca a ti</small>${esc(waiting.title)}</span><button data-action="care-done" data-id="${waiting.id.split('-')[1]}" ${lock}>Ya lo hice</button></div>`:reminder?`<div class="my-turn"><span>¡Tú también te cuidaste!</span>${icons.check}</div>`:''}
 <div class="room-links"><button data-action="market" data-id="${spot==='home'?'wall':PLACES[spot].slots[0]}">${icons.home} Decorar</button>
 <button data-action="market" data-id="all">${icons.shop} Tienda</button>
 <button data-action="arcade">${careIcons.play} Juegos</button>
 <button data-action="adopt" ${lock}>${icons.brush} Editar</button></div>
 </div></div>${expandPanel(s,lock)}</div>
 <div class="room-tasks">
 ${medalPanel(s,today)}
 ${collection(s,today,lock)}</div>
 </div></div>`;
}

// Los objetos de la sala se pueden tocar; los que aún son de la casa llevan a su sección de la tienda.
const SPOTS={window:[150,54,100,77],rug:[120,232,136,36],...Object.fromEntries(Object.entries(SHELF).map(([k,[x,y]])=>[k,[x-2,y-3,42,44]])),decor:[18,190,53,53],toy:[315,201,52,52],bowl:[258,224,48,48]};
export const whereAt=s=>['loft','garden'].includes(s.place)&&(s.expansion||0)>=PLACES[s.place].need?s.place:'home';
const spots=(s,where)=>Object.entries(where==='home'?SPOTS:YARD_SPOTS[where]).map(([k,[x,y,w,h]])=>{const i=equipped(s,k);return `<button class="spot" data-action="${i?'item':'market'}" data-id="${i?i.id:k.replace(/\d$/,'')}" aria-label="${i?'Ver '+i.name:'Elegir '+slots[k.replace(/\d$/,'')].toLowerCase()}" style="left:${x/4}%;top:${(y/2.81).toFixed(1)}%;width:${w/4}%;height:${(h/2.81).toFixed(1)}%"></button>`}).join('');

export function market(s,category,lock){
 const items=SHOP.filter(i=>category==='all'&&open(s,i.slot)||category===i.slot||category==='owned'&&s.owned.includes(i.id));
 return `<div class="market"><p class="eyebrow">LA CASITA DE ${s.pet.name.toUpperCase().replaceAll('&','&amp;').replaceAll('<','&lt;')}</p>
 <div class="panel-title"><h2>Tienda</h2><span class="pill">${icons.paw} ${s.coins} huellitas</span></div>
 <p>Reúne las huellitas de cada paquete para descubrirlo. Toca un dibujo para verlo en grande con tu minino.</p>
 <label>Ver colección<select id="category">${Object.entries({all:'Todos los paquetes',owned:'Mis objetos',...slots}).map(([k,label])=>`<option value="${k}" ${k===category?'selected':''}>${label}</option>`).join('')}</select></label>
 ${slots[category]&&!open(s,category)?`<div class="info">Esta colección es para ${PLACES[placeOf(category)].name}. Podrás canjearla cuando amplíes la casita.</div>`:''}<div class="packets">${items.map(i=>{
  if(!available(s,i))return `<article class="locked"><div class="mystery" aria-hidden="true">${preview(i)}</div>${icons.gift}<b>¿Qué será?</b><span>${icons.lock} ${open(s,i.slot)?i.cost+' huellitas':'Con '+PLACES[placeOf(i.slot)].name}</span></article>`;
  const owned=s.owned.includes(i.id),on=!!placedIn(s,i);
  return `<article><button class="look" data-action="item" data-id="${i.id}" aria-label="Ver ${i.name} en grande">${preview(i)}</button><b>${i.name}</b>
  <button data-action="${owned?'equip':'buy'}" data-id="${i.id}" ${lock}>${owned?(on?'Quitar':'Colocar'):'Canjear · '+i.cost+' huellitas'}</button></article>`;
 }).join('')||'<p>Aquí aparecerán tus objetos al canjearlos.</p>'}</div></div>`;
}
