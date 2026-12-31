import {SONGS,player,hasSong,lastSong,getVolume} from './music.js?v=130';
import {icons} from './icons.js?v=130';
import {object} from './objects.js?v=130';
import {LABEL} from './decks.js?v=130';
import {deckOf,hasDeck,DECK_COST} from './treasures.js?v=130';
const deck=(i,color,on)=>`<svg viewBox="0 0 48 48" class="deck ${on?'spinning':''}" aria-hidden="true">${object(i.kind,i.color).replaceAll(LABEL,color)}</svg>`;
const vinyl=(color,on)=>`<svg viewBox="0 0 48 48" class="vinyl ${on?'spinning':''}" aria-hidden="true"><g class="disc"><circle cx="24" cy="24" r="22" fill="#4b3d49"/><path d="M9 20A16 16 0 0 1 20 9M39 28A16 16 0 0 1 28 39M13 22A11 11 0 0 1 22 13M35 26A11 11 0 0 1 26 35" stroke="#8a7990" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="24" cy="24" r="9" fill="${color}"/><path d="M24 17v3" stroke="#fff8" stroke-width="2"/></g><circle cx="24" cy="24" r="2" fill="#fff7ea"/></svg>`;
const song=id=>SONGS.find(x=>x.id===id);
const playIcon='<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7Z"/></svg>',stopIcon='<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
export function sceneDeck(s,where='home'){
 const i=deckOf(s);
 if(!i)return where==='home'?'<button class="turntable vacant" data-action="market" data-id="deck" aria-label="Elegir tocadiscos"><i>+</i></button>':'';
 const x=song(player.id||lastSong(s));
 return `<button class="turntable" data-action="records" data-id="${i.id}" aria-label="Abrir el tocadiscos">${deck(i,x.color,!!player.id)}${player.id?'<i class="notes" aria-hidden="true">♪</i>':''}</button>`;
}
export function playerBar(s){
 if(!hasDeck(s))return `<div class="player">${vinyl('#f7a1b6',false)}<div><small>Tocadiscos</small><b>Estrénalo por ${DECK_COST} huellitas</b></div><button data-action="market" data-id="deck">Elegir</button></div>`;
 const x=song(player.id||lastSong(s)),on=player.id===x.id;
 return `<div class="player ${on?'on':''}">${vinyl(x.color,on)}<div><small>${player.loading?'Preparando el disco…':on?'Suena ahora':'Tocadiscos'}</small><b>${x.name}</b></div>
 <button data-action="${on?'disc-stop':'disc'}" data-id="${x.id}" aria-label="${on?'Detener':'Poner'} ${x.name}">${on?stopIcon:playIcon}</button><button data-action="records">Discos</button></div>`;
}
export function records(s,lock){
 const mine=SONGS.filter(x=>hasSong(s,x.id)),rest=SONGS.filter(x=>!hasSong(s,x.id));
 const row=x=>{
  const own=hasSong(s,x.id),on=player.id===x.id,far=s.coins<x.cost;
  return `<li class="${on?'on':''} ${own?'':'closed'}">${vinyl(x.color,on)}<div><b>${x.name}</b><small>${x.by}</small><small>${x.about}</small></div>
  ${own?`<button data-action="${on?'disc-stop':'disc'}" data-id="${x.id}" aria-label="${on?'Detener':'Poner'} ${x.name}">${on?stopIcon:playIcon}</button>`:
  `<button data-action="disc-buy" data-id="${x.id}" aria-label="Canjear ${x.name} por ${x.cost} huellitas" ${far?'disabled':lock}>${far?icons.lock:icons.paw} ${x.cost}</button>`}</li>`;
 };
 return `<div class="records"><p class="eyebrow">UN RATITO DE CALMA</p><div class="panel-title"><h2>Tocadiscos</h2><span class="pill">${icons.paw} ${s.coins} huellitas</span></div>
 <button class="secondary restyle" data-action="market" data-id="deck">${deck(deckOf(s)||{kind:'dkwood',color:'#c98f68'},'#f7a1b6',false)} Cambiar su estilo</button>
 <label class="volume">Volumen<input type="range" id="volume" min="0" max="1" step=".05" value="${getVolume()}"></label>
 <h3>Mis discos · ${mine.length}</h3><ul>${mine.map(row).join('')}</ul>
 ${rest.length?`<h3>Por descubrir · ${rest.length}</h3><ul>${rest.map(row).join('')}</ul>`:'<p>¡Tienes la colección completa!</p>'}
 <p class="credits">Música interpretada por Catlendar. Maullidos: <a href="https://zenodo.org/records/4008297" target="_blank" rel="noopener noreferrer">CatMeows</a>, de Ludovico y otros (CC BY-NC 4.0, adaptados), y Wikimedia Commons.</p></div>`;
}
