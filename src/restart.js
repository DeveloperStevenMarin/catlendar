// Empezar de nuevo: quedan los sueños por cumplir y los gustos; el resto vuelve a cero.
import {key} from './model.js?v=134';
const KEEP=['owner','nick','color','theme','path','focus','chose','areas','effort','bedtime','hours','cleanday','cleantime','purr','notices','line','read','disabled'];
export function restarted(s,at=new Date().toISOString()){
 const kept=Object.fromEntries(KEEP.filter(k=>s[k]!==undefined).map(k=>[k,structuredClone(s[k])]));
 return {theme:'light',disabled:[],...kept,version:2,pet:null,days:{},coins:0,xp:0,owned:[],equipped:{},custom:[],created:key(),reset:at,
  goals:s.goals.map(g=>({...structuredClone(g),...(g.stages?{stages:g.stages.map(({done,rewarded,edited,...e})=>e)}:{})}))};
}
export const restartPanel=(copy,lock)=>`<section class="panel area-panel restart"><h2>Empezar de nuevo</h2><p>Borra de este espacio el minino, los recuerdos, las huellitas y los avances. Quedan los sueños por cumplir y tu enlace sigue siendo el mismo.</p>
 <button data-action="restart" ${lock}>Empezar de nuevo</button>${copy?`<button data-action="restart-undo" ${lock}>Recuperar lo anterior</button>`:''}</section>`;
export const restartForm=name=>`<p>Se borrarán el minino, los recuerdos, las evidencias, los hábitos, las rutinas y las huellitas de <b>${name}</b>. Sus sueños quedarán sin avances.</p><p>Este dispositivo guardará una copia por si quieres volver atrás.</p><label class="inline"><input type="checkbox" name="sure" required> Sí, quiero empezar de nuevo</label>`;
