import {kittenArt} from './kittens.js';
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
      ${kittenArt(coats[i])}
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

 </div>`;
}
export function collection(state,today,disabled){
 const days=activeDays(state,today);
 const next=YEAR_REWARDS.find(r=>days<r.day);
 const prizes=YEAR_REWARDS.filter(r=>r.day<=days);
 const from=prizes.at(-1)?.day||0;
 return `<section class="panel area-panel"><p class="eyebrow">MIS RECOMPENSAS</p>
 <h2>${next?'Próximo regalo · '+next.reward:'¡Colección completa!'}</h2>
 ${next?`<progress aria-label="Avance al siguiente regalo" max="${next.day-from}" value="${days-from}"></progress>
 <p>Completa una misión o supera un hábito para acercarte a tu regalo. Cada día cuenta una vez.</p>`:''}
 <details><summary>${icons.gift} Mis regalos · ${prizes.length}</summary>
 <div class="shop-grid">${prizes.map(r=>`<article class="shop-item">
 <span>${icons.gift}</span><h3>${r.reward}</h3>
 <button data-action="display" data-id="${r.day}" ${disabled}>${state.trophy===r.day?'Retirar':'Exhibir'}</button>
 </article>`).join('')||'<p>Tu primer regalo aparecerá aquí.</p>'}</div></details></section>`;
}
export function trophy(state,today){
 const prize=YEAR_REWARDS.find(r=>r.day===state.trophy);
 return prize&&activeDays(state,today)>=prize.day?'<div class="pill">'+icons.gift+' '+prize.reward+'</div>':'';
}
