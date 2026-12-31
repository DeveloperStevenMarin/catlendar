import {kittenArt} from './kittens.js?v=125';
import {icons} from './icons.js?v=125';
import {START,builder,isMine} from './design.js?v=125';
import {CATS} from './collection.js?v=125';

export const rewards=[
 {id:'garden',name:'Jardín de margaritas',cost:600,text:'Un patio para jugar al aire libre, con su propia colección de árboles, flores, fuentes y luces.'},
 {id:'loft',name:'Altillo de lectura',cost:1200,text:'Un segundo piso de lectura con vistas, rincones, tapetes y luces que solo existen allí.'},
 {id:'friend',name:'Adoptar otro minino',cost:3500,text:'Invita a un segundo gatito a vivir contigo y ponle nombre.'}
];
export const coats=['orange','gray','cream','midnight','spots'];
export function upgrade(s,id,pet){
 const i=rewards.findIndex(r=>r.id===id);
 if(!s.pet||i<0||i!==(s.expansion||0)||s.coins<rewards[i].cost)return false;
 if(id==='friend'){
  const name=pet?.name?.trim();
  if(s.friend||!name||name.length>40||name.toLowerCase()===s.pet.name.trim().toLowerCase()||!(coats.includes(pet.color)||isMine(pet.color)))return false;
  s.friend={name,color:pet.color};
 }else s.place=id;
 s.coins-=rewards[i].cost;s.expansion=i+1;
 return true;
}
export function expandPanel(s,lock){
 const n=s.expansion||0;
 return `<section class="expansion panel"><p class="eyebrow">UN HOGAR PARA DOS</p>
 <h2>Ampliar la casita</h2>
 ${rewards.map((r,i)=>`<article class="milestone">
 <div class="milestone-banner ${r.id}">${[icons.leaf,icons.diary,icons.cat][i]}</div>
 <div><h3>${r.name}</h3><p>${r.text}</p>
 ${i<n?`<b>${icons.check} ${i===2?'Familia completa':'Ya es tuyo'}</b>`:
 `<progress aria-label="Ahorro para ${r.name}" max="${r.cost}" value="${Math.min(s.coins,r.cost)}"></progress>
 <small>${r.cost} huellitas · ${i>n?'Primero consigue '+rewards[i-1].name:s.coins>=r.cost?'¡Ya puedes canjearlo!':'Faltan '+(r.cost-s.coins)}</small>
 <button class="secondary" data-action="upgrade" data-id="${r.id}" ${i>n||s.coins<r.cost?'disabled':lock}>${i===2?'Elegir minino':'Ampliar'}</button>`}
 </div></article>`).join('')}</section>`;
}
export function confirmUpgrade(r){
 return `<h2>${r.name}</h2><p>${r.text} El canje cuesta ${r.cost} huellitas.</p>
 ${r.id==='friend'?`<form data-form="friend">
 <label>Nombre de tu nuevo compañero<input name="name" maxlength="40" required></label>
 <div id="friend-art">${kittenArt()}</div><label>Pelaje<select name="color" id="friend-color">${coats.map((k,i)=>`<option value="${k}">${CATS[i].name}</option>`).join('')}<option data-mine value="${START}">Crear el mío</option></select></label><div class="mine">${builder(START,kittenArt,icons)}</div>
 <button type="submit" class="primary">Adoptar por ${r.cost} huellitas</button></form>`:
 `<button class="primary" data-action="build" data-id="${r.id}">Canjear ${r.cost} huellitas</button>`}`;
}
export function rooms(s,lock){
 if(!s.expansion)return '';
 return `<div class="locations">${[['home','Sala'],['garden','Jardín'],['loft','Altillo']].slice(0,1+s.expansion).map(([k,title])=>`<button data-action="visit" data-id="${k}" aria-pressed="${(s.place||'home')===k}" ${lock}>${title}</button>`).join('')}</div>`;
}
