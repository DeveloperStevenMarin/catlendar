// Selectores propios de Catlendar: el campo original sigue debajo y conserva formularios y avisos de cambio.
import {icons} from './icons.js?v=123';
import {clock} from './needs.js?v=123';
const esc=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const two=n=>String(n).padStart(2,'0');
export const timeParts=v=>{const [h,m]=v.split(':').map(Number);return {h,m}};
// La hora cambia de vuelta en vuelta y nunca sale del día.
export const nudge=(v,n)=>{const {h,m}=timeParts(v),t=(h*60+m+n+1440)%1440;return two(Math.floor(t/60))+':'+two(t%60)};
export const setHour=(v,h12)=>{const {h,m}=timeParts(v);return two(h12%12+(h>=12?12:0))+':'+two(m)};
export const setHalf=(v,pm)=>{const {h,m}=timeParts(v);return two(h%12+(pm?12:0))+':'+two(m)};
export const setMinute=(v,m)=>v.slice(0,3)+two(m);

let sheet,art=()=>'';
const isTime=f=>f.type==='time';
const optionName=o=>o.textContent.trim();
function title(f){
 const own=[...f.closest('label')?.childNodes||[]].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).filter(Boolean).join(' '),group=f.closest('fieldset')?.querySelector('legend')?.textContent;
 return isTime(f)&&group?group+(own&&own!=='Hora'?' · '+own.toLowerCase():''):own;
}
function show(f){
 const b=f.previousElementSibling,o=f.selectedOptions?.[0],text=isTime(f)?(f.value?clock(f.value):'Sin hora'):o?optionName(o):'Elegir';
 const drawn=isTime(f)||!o?'':art(f,o.value);
 b.innerHTML=`${drawn?`<i>${drawn}</i>`:''}<span>${esc(text)}</span>${isTime(f)?'':icons.next}`;
 b.classList.toggle('none',isTime(f)&&!f.value);b.disabled=f.disabled;b.setAttribute('aria-label',(title(f)+': '+text).replace(/^: /,''));
}
function dress(){
 for(const f of document.querySelectorAll('select:not(.under),input[type=time]:not(.under)')){
  const b=document.createElement('button');b.type='button';b.className='pick'+(isTime(f)?' hour':'');b.setAttribute('aria-haspopup','dialog');
  f.classList.add('under');f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.before(b);show(f);
  b.addEventListener('click',e=>{e.preventDefault();open(f)});f.addEventListener('change',()=>show(f));
 }
}
function choose(f,value){
 sheet.close();if(f.value===value&&!isTime(f))return;
 f.value=value;f.dispatchEvent(new Event('change',{bubbles:true}));
}
function open(f){
 sheet.innerHTML=`<div class="sheet"><div class="grip"></div><h2 tabindex="-1">${esc(title(f)||'Elige una opción')}</h2><div class="sheet-body"></div></div>`;
 const box=sheet.querySelector('.sheet-body');isTime(f)?hours(f,box):options(f,box);
 sheet.showModal();
 const on=sheet.querySelector('[aria-selected=true]');on?.scrollIntoView({block:'center'});(on||sheet.querySelector('h2')).focus({preventScroll:true});
 sheet.addEventListener('close',()=>{const b=f.isConnected?f.previousElementSibling:null;b?.focus({preventScroll:true})},{once:true});
}
function options(f,box){
 const all=[...f.options],drawn=all.map(o=>art(f,o.value)),cards=f.dataset.cards!==undefined||f.name==='color'||f.id==='category';
 box.innerHTML=`<div class="options ${cards?'cards':''}" role="listbox" aria-label="${esc(title(f))}">${all.map((o,i)=>`<button type="button" role="option" aria-selected="${o.selected}" data-i="${i}">${drawn[i]?`<i>${drawn[i]}</i>`:''}<span>${esc(optionName(o))}</span>${o.selected?icons.check:''}</button>`).join('')}</div>`;
 const list=[...box.querySelectorAll('button')];
 list.forEach((b,i)=>b.addEventListener('click',()=>choose(f,all[i].value)));
 box.onkeydown=e=>{const i=list.indexOf(document.activeElement),d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key],to=e.key==='Home'?0:e.key==='End'?list.length-1:d?(i+d+list.length)%list.length:-1;if(to>=0){e.preventDefault();list[to].focus()}};
}
function hours(f,box){
 let v=f.value||'08:00';
 const chip=(k,n,text,on)=>`<button type="button" data-set="${k}" data-n="${n}" aria-pressed="${on}">${text}</button>`;
 const draw=()=>{
  const {h,m}=timeParts(v),again=document.activeElement?.dataset?.set,n=document.activeElement?.dataset?.n;
  box.innerHTML=`<div class="now"><button type="button" data-set="nudge" data-n="-1" aria-label="Un minuto menos">−</button><strong aria-live="polite">${esc(clock(v))}</strong><button type="button" data-set="nudge" data-n="1" aria-label="Un minuto más">+</button></div>
  <div class="halves">${chip('half',0,icons.spark+' Mañana',h<12)}${chip('half',1,icons.moon+' Tarde y noche',h>=12)}</div>
  <h3>Hora</h3><div class="dial">${[12,1,2,3,4,5,6,7,8,9,10,11].map(x=>chip('hour',x,x,x%12===h%12)).join('')}</div>
  <h3>Minutos</h3><div class="dial">${Array.from({length:12},(_,i)=>chip('minute',i*5,two(i*5),i*5===m)).join('')}</div>
  <div class="sheet-end">${f.dataset.hour?'<button type="button" data-set="none">Sin hora</button>':''}<button type="button" class="primary" data-set="save">Guardar hora</button></div>`;
  if(again)box.querySelector(`[data-set="${again}"]${n===undefined?'':`[data-n="${n}"]`}`)?.focus({preventScroll:true});
 };
 box.onclick=e=>{const b=e.target.closest('[data-set]');if(!b)return;const n=Number(b.dataset.n);
  if(b.dataset.set==='save')return choose(f,v);if(b.dataset.set==='none')return choose(f,'');
  v={nudge,hour:setHour,half:setHalf,minute:setMinute}[b.dataset.set](v,n);draw()};
 draw();
}
export const picking=()=>!!sheet?.open;
export function preparePickers(draw,closed){
 art=draw;sheet=document.createElement('dialog');sheet.id='picker';document.body.append(sheet);
 sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close()});
 sheet.addEventListener('close',()=>closed?.());
 dress();new MutationObserver(dress).observe(document.querySelector('.shell'),{childList:true,subtree:true});
 new MutationObserver(dress).observe(document.querySelector('#dialog-body'),{childList:true,subtree:true});
}
