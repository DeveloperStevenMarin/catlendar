import {icons} from './icons.js';
import {CATS,YEAR_REWARDS,activeDays} from './collection.js';
const coats=['orange','gray','cream','midnight','spots'];
export function adoption(){
 return `<div class="welcome">
   <div class="eyebrow">${icons.paw} CATLENDAR</div>
   <h1>¿Quién te acompañará?</h1>
   <p>Elige un minino y ponle nombre. Cada día que avances en tus metas, crecerán juntos.</p>
   <form data-form="adopt">
    <div class="choices">${CATS.map((cat,i)=>`
     <label style="--tint:${cat.accent}">
      <input type="radio" name="color" value="${coats[i]}" ${i===0?'checked':''}>
      <img class="${coats[i]}" src="./src/cat.svg" alt="">
      <b>${cat.name}</b><small>${cat.description}</small>
     </label>`).join('')}</div>
    <div class="naming">
     <label>Nombre del minino<input name="name" placeholder="Por ejemplo, Miel" required maxlength="40"></label>
     <label>Tu nombre (opcional)<input name="owner" maxlength="24" autocomplete="off"></label>
    </div>
    <button class="primary" type="submit">${icons.heart} Adoptar y continuar</button>
    <button type="button" class="subtle" data-action="later">Continuar sin adoptar</button>
   </form>
   <small>Si esperas, podrás elegir cuando vuelvas a abrir Catlendar.</small>
   <button class="subtle" data-action="connect">Vincular mi nube</button>
 </div>`;
}
export function collection(state,today,disabled){
 const days=activeDays(state,today);
 const next=YEAR_REWARDS.find(r=>days<r.day);
 return `<section class="panel area-panel"><p class="eyebrow">UN AÑO DE HUELLAS</p>
 <h2>${days} / 365 días activos</h2>
 <progress max="365" value="${days}"></progress>
 <p>Completa una misión personal para sumar un día. Puedes descansar sin perder tu avance.</p>
 <details><summary>${next?'Siguiente premio · '+next.reward+' (día '+next.day+')':'¡Colección completa!'} · Ver colección</summary>
 <div class="shop-grid">${YEAR_REWARDS.map(r=>`<article class="shop-item">
 <span>${days>=r.day?icons.gift:icons.lock}</span>
 <small>Día ${r.day} · ${r.title}</small><h3>${r.reward}</h3>
 ${days>=r.day?`<button data-action="display" data-id="${r.day}" ${disabled}>${state.trophy===r.day?'Retirar':'Exhibir'}</button>`:''}
 </article>`).join('')}</div></details></section>`;
}
export function trophy(state,today){
 const prize=YEAR_REWARDS.find(r=>r.day===state.trophy);
 return prize&&activeDays(state,today)>=prize.day?'<div class="pill">'+icons.gift+' '+prize.reward+'</div>':'';
}
