import {kittenArt} from './kittens.js?v=123';
import {icons} from './icons.js?v=123';
import {object} from './furniture.js?v=123';
import {START,builder,isMine} from './design.js?v=123';
import {CATS} from './collection.js?v=123';

export const rewards=[
 {id:'garden',name:'Jardín de margaritas',cost:600,text:'Amplía tu casa con un patio para jugar al aire libre.'},
 {id:'loft',name:'Altillo de lectura',cost:1200,text:'Añade un segundo piso con biblioteca y luces cálidas.'},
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
const prop=(type,color,x,y,w=40)=>`<g transform="translate(${x} ${y}) scale(${w/48})">${object(type,color)}</g>`;
const garden=`<rect width="400" height="281" fill="#b6e0ee"/><circle cx="331" cy="72" r="30" fill="#fff2b3"/>
 <path d="M32 76h56m-34-9h19m149 24h54" stroke="#fffef2" stroke-width="12" stroke-linecap="round"/>
 <path fill="#79b590" d="M0 155Q70 70 208 151T400 125V281H0Z"/><path fill="#b7d98b" d="M0 168Q96 200 245 158T400 150V281H0Z"/>
 <path d="M0 153H400M0 175H400" stroke="#fae3c1" stroke-width="8"/>
 ${Array.from({length:16},(_,i)=>`<path d="M${i*26-2} 188v-49l7-7 7 7v49Z" fill="#fff0ce"/>`).join('')}
 <path d="M28 205l8-93h19l8 93Z" fill="#b58060"/><g fill="#649e71"><circle cx="38" cy="95" r="53"/><circle cx="81" cy="105" r="33"/></g>
 <circle cx="36" cy="95" r="8" fill="#e77961"/><circle cx="78" cy="117" r="7" fill="#f1b343"/>
 <ellipse cx="209" cy="242" rx="140" ry="30" fill="#f1c892"/>
 ${[8,48,315,351].map((x,i)=>prop('flowers',i%2?'#ffdac2':'#fff9ce',x,190+i%2*21,36)).join('')}`;
const loft=`<rect width="400" height="281" fill="#aa8195"/><path d="M0 125L200 0l200 125V281H0Z" fill="#f2c5a3"/>
 <path d="M0 125L200 0l200 125" stroke="#985d53" stroke-width="14" fill="none"/>
 <circle cx="200" cy="95" r="41" fill="#566189" stroke="#fff4df" stroke-width="7"/>
 ${prop('moon','#ffdf8b',179,73)}
 <rect y="212" width="400" height="69" fill="#cc8f76"/><ellipse cx="200" cy="241" rx="120" ry="26" fill="#e3b8ca"/>
 ${[18,300].map(x=>`<rect x="${x}" y="126" width="82" height="98" rx="5" fill="#8b5652"/>
 ${[0,1].map(j=>prop('books','#e79571',x+2,130+45*j)+prop(j?'plant':'books','#89b9b3',x+40,130+45*j)).join('')}
 <path d="M${x} 170h82m-82 46h82" stroke="#d89a6b" stroke-width="6"/>`).join('')}
 ${prop('lamp','#ffdf85',308,78,52)}${prop('cup','#c6e4cf',45,90,39)}
 <path d="M0 40Q200 83 400 40" fill="none" stroke="#8b5652" stroke-width="2"/>
 ${Array.from({length:12},(_,i)=>`<circle cx="${13+34*i}" cy="${43+20*Math.sin(i*.285)}" r="5" fill="#fff1a0"/>`).join('')}`;
export function addition(place){
 return `<svg viewBox="0 0 400 281" class="interior" aria-hidden="true">${place==='loft'?loft:garden}</svg>`;
}
