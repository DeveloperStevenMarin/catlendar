// Color de cada espacio: cada persona empieza con el suyo y puede cambiarlo.
import {icons} from './icons.js?v=124';
export const COLORS={coral:['Coral','#a95240'],azul:['Azul','#34658f'],lila:['Lila','#7d4a94'],verde:['Verde','#3b6f4c'],rosa:['Rosa','#a63f6c'],miel:['Miel','#8a5a10']};
export const tone=s=>Object.hasOwn(COLORS,s.color||'')?s.color:({steven:'azul',nia:'lila'})[String(s.owner||'').toLowerCase()]||'coral';
export function looks(s,name,lock){
 const on=tone(s);
 return `<section class="panel looks"><p class="eyebrow">APARIENCIA</p><h2>A tu gusto</h2>
 <fieldset ${lock}><legend>Color de tu espacio</legend><div class="swatches">${Object.entries(COLORS).map(([k,[label,c]])=>`<label><input type="radio" name="tone" value="${k}" ${k===on?'checked':''}><i style="background:${c}"></i>${label}</label>`).join('')}</div></fieldset>
 <button data-action="theme">${s.theme==='dark'?icons.spark+' Usar tema claro':icons.moon+' Usar tema oscuro'}</button>
 <label>¿Cómo quieres que te llame?<input id="nick" maxlength="30" value="${name}" autocomplete="off" ${lock}></label></section>`;
}
