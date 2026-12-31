import {icons} from './icons.js?v=130';
import {preview} from './furniture.js?v=130';
const icon=(d,c)=>`<svg class="icon" viewBox="0 0 32 32" fill="${c}" stroke="#755355" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">${d}</svg>`;
export const toys={
 brush:icon('<rect x="10" y="13" width="12" height="17" rx="5"/><rect x="6" y="2" width="20" height="18" rx="7"/><path d="M11 7v2m5-2v2m5-2v2m-10 4v2m5-2v2m5-2v2"/>','#efa5a4'),
 bath:icon('<path d="M3 16h26q0 13-13 13T3 16Z"/><path d="M9 27l-1 3m15-3 1 3"/><circle cx="10" cy="11" r="5" fill="#fdfaff"/><circle cx="21" cy="7" r="4" fill="#dceffc"/>','#86cae1'),
 sleep:icon('<path d="M21 3Q8 21 29 21A14 14 0 1 1 21 3Z"/><path d="M24 6v8m-4-4h8"/>','#ffd779'),
 walk:icon('<path d="M3 21Q20 15 21 29H3ZM12 19V8H5V3H19V14Q27 14 29 26H18M9 21l2 3m4-3 1 2"/>','#a0cca8')
};
export const careIcons={...toys,pet:icons.heart,eat:preview({kind:'bowl',color:'#f7b88c'}),play:icons.yarn,
 drink:'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2Q-3 21 12 22Q27 21 12 2Z" fill="#8ed3ee" stroke="#5887af" stroke-width="1.5"/><path d="M8 14q0 4 3 4" stroke="white" stroke-width="2" fill="none"/></svg>'};
