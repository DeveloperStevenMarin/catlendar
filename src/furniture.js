import {equipped} from './treasures.js?v=130';
import {object,mixed} from './objects.js?v=130';
import {landscape,dots} from './views.js?v=130';
import {mats} from './places.js?v=130';
import {phase} from './sky.js?v=130';

export {object,landscape};
const place=(x,y,w,item)=>`<g transform="translate(${x} ${y}) scale(${w/48})">${object(item.kind,item.color)}</g>`;
const swatch=(kind,color)=>({kind,color});
const view=(i,p)=>`<svg width="100" height="77" viewBox="0 0 100 77">${landscape(i,p)}</svg>
 <path d="M50 0V77M0 39H100" stroke="#e7d9c6" stroke-width="5.4"/><path d="M50 0V77M0 39H100" stroke="#fffcf2" stroke-width="3.6"/>
 <path d="M8 8l12 0-12 14Z" fill="#fff" opacity=".35"/>
 <rect x="1" y="1" width="98" height="75" rx="6" stroke="#e7d9c6" stroke-width="7" fill="none"/><rect x="2" y="2" width="96" height="73" rx="5" stroke="#fffdf6" stroke-width="5" fill="none"/>`;
function rug(i){
 const c=i.color,d=mixed(c,'#8a4f5e',.22),l=mixed(c,'#ffffff',.55),oval=(x,rx,ry,more='')=>`<ellipse rx="${rx}" ry="${ry}" ${x} ${more}/>`;
 if(i.kind==='woven')return `<path d="M-120 22H120L99-14H-99Z" fill="${d}"/><path d="M-120 19H120L99-17H-99Z" fill="${c}"/><path d="M-112 7H112M-106-5H106" stroke="${l}" stroke-width="4"/><path d="M-103 14H103L89-12H-89Z" fill="none" stroke="#fff4dc" stroke-width="2.4" stroke-dasharray="4 3"/><path d="M-120 19l-9 2m13-9-9 2m14-9-9 2m14-9-9 1m13-8-9 1M120 19l9 2m-13-9 9 2m-14-9 9 2m-14-9 9 1m-13-8 9 1" stroke="${l}" stroke-width="2"/>`;
 if(i.kind==='flower')return `<g transform="scale(1 .23)">${Array.from({length:10},(_,n)=>`<ellipse rx="34" ry="63" cy="-53" transform="rotate(${n*36})" fill="${n%2?c:mixed(c,'#8a4f5e',.08)}" stroke="${d}" stroke-width="3"/>`).join('')}<circle r="50" fill="#ffce7d"/><circle r="32" fill="#ffe0a6"/></g>`;
 if(i.kind==='heart')return `<g transform="scale(1 .3)"><path d="M0 78Q-150 0-84-58Q-34-92 0-36Q34-92 84-58Q150 0 0 78Z" fill="${d}" transform="translate(0 9)"/><path d="M0 78Q-150 0-84-58Q-34-92 0-36Q34-92 84-58Q150 0 0 78Z" fill="${c}"/><path d="M0 56Q-112-6-70-42Q-32-66 0-14Q32-66 70-42Q112-6 0 56Z" fill="none" stroke="${l}" stroke-width="6" stroke-dasharray="12 9"/></g>`;
 if(i.kind==='rainbow')return ['#f4a3a8','#f9c79b','#fbe6a2','#b5dbb2','#a9cdec','#cdb9ea'].map((x,n)=>oval(`fill="${x}"`,112-n*16,23-n*3.3)).join('')+oval('fill="#fffaf0"',18,4);
 if(i.kind==='cloud')return `<g transform="scale(1 .36)"><path d="M-88 46a36 36 0 0 1-6-71q10-34 48-28 24-28 62-10 34-12 48 18 42 2 40 44-2 47-46 47Z" fill="${d}" transform="translate(0 8)"/><path d="M-88 46a36 36 0 0 1-6-71q10-34 48-28 24-28 62-10 34-12 48 18 42 2 40 44-2 47-46 47Z" fill="${c}"/><path d="M-80 28q-16-4-16-20m60 14q14 8 30 0m24 6q16 6 30-6" stroke="${l}" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
 if(i.kind==='galaxy')return oval(`cy="3" fill="${d}"`,111,23)+oval(`fill="${c}"`,111,23)+oval(`fill="none" stroke="#ffe3a8" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"`,101,19)+`<g fill="#fff3c8">${[[-70,-4,3],[-46,8,2],[-20,-9,2.4],[8,6,3],[36,-8,2],[60,5,3],[80,-3,2],[-88,3,2]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.6}"/>`).join('')}</g><g transform="scale(1 .4)"><path d="M10-34A34 34 0 1 0 34 14 30 30 0 0 1 10-34Z" fill="#ffe3a8"/></g>`;
 return oval(`cy="3" fill="${d}"`,111,23)+oval(`fill="${c}"`,111,23)+oval(`fill="none" stroke="#fffaed" opacity=".7" stroke-width="2.4" stroke-dasharray="5 4"`,102,19.5)+oval(`fill="${l}" opacity=".55"`,78,14)+oval(`fill="${c}"`,54,9);
}
const wallpapers={
 stripe:'<path d="M12 0V40" stroke-width="9" stroke="white"/><path d="M22 0V40" stroke-width="1.6" stroke="white"/>',
 leaves:'<path d="M18 29Q1 28 5 13Q19 15 18 29ZM19 27Q18 9 31 8Q33 18 19 27Z" fill="white"/><path d="M18 36V27" stroke="white" stroke-width="2"/>',
 flowers:'<path d="M14 7v16M6 15h16" stroke="white" stroke-width="7" stroke-linecap="round"/><circle cx="14" cy="15" r="3" fill="#eeb956"/><circle cx="28" cy="32" r="2.4" fill="white"/>',
 stars:'<path transform="scale(.42)" d="M24 3l6 14 15 2-11 10 3 15-13-8-13 8 3-15L3 19l15-2Z" fill="#ffe595"/><circle cx="27" cy="27" r="1.6" fill="white"/><circle cx="8" cy="31" r="1.2" fill="white"/>',
 clouds:'<path d="M7 18a5 5 0 0 1 1-10 8 8 0 0 1 14-2 6 6 0 0 1 5 12Z" fill="white"/><path d="M20 35a3 3 0 0 1 1-6 5 5 0 0 1 9 0 3 3 0 0 1 0 6Z" fill="white"/>',
 hearts:'<path d="M12 21Q1 13 5 8t7 1q3-6 7-1t-7 13ZM27 37q-6-4-4-7t4 1q2-4 4-1t-4 7Z" fill="white"/>',
 paws:'<g fill="white"><ellipse cx="13" cy="19" rx="6" ry="5"/><circle cx="5.5" cy="13" r="2.6"/><circle cx="10.5" cy="8.5" r="2.6"/><circle cx="16" cy="8.5" r="2.6"/><circle cx="21" cy="13" r="2.6"/><circle cx="28" cy="32" r="3"/></g>'.replace(/00"/g,'"'),
 gingham:'<path d="M0 0H17V38H0Z" fill="white" opacity=".6"/><path d="M0 0H34V19H0Z" fill="white" opacity=".6"/>',
 forest:'<path d="M12 5l8 12h-4l6 10H2l6-10H4Z" fill="white"/><path d="M12 27v5" stroke="white" stroke-width="3"/><path d="M28 18l4 7h-2l3 6H23l3-6h-2Z" fill="white" opacity=".7"/>',
 rainbow:'<path d="M5 24a12 12 0 0 1 24 0" fill="none" stroke="white" stroke-width="4"/><path d="M11 24a6 6 0 0 1 12 0" fill="none" stroke="white" stroke-width="3"/>'
};
// Un piso visto de frente; las líneas se juntan al fondo.
function ground(f){
 const d=mixed(f.color,'#8a5a50',.28),l=mixed(f.color,'#ffffff',.4),fan=[60,130,200,270,340].map((x,n)=>`M${x} 212L${[-60,70,200,330,460][n]} 281`).join('');
 return `<rect y="212" width="400" height="69" fill="${f.color}"/>${
 f.kind==='plain'?'':f.kind==='tile'?`<path d="M0 235H400M0 260H400${fan}" stroke="${l}" stroke-width="3" fill="none"/>`:
 f.kind==='check'?`<g fill="${l}">${[[212,229],[229,251],[251,281]].map(([a,b],r)=>Array.from({length:12},(_,n)=>(n+r)%2?'':(at=>`<path d="M${at(n,a)} ${a}H${at(n+1,a)}L${at(n+1,b)} ${b}H${at(n,b)}Z"/>`)((k,y)=>(200+(k-6)*(44+(y-212)*.62)).toFixed(1))).join('')).join('')}</g>`:
 f.kind==='grass'?`<path d="M0 226q100-10 200 0t200 0v55H0Z" fill="${l}" opacity=".5"/><path d="${Array.from({length:26},(_,n)=>`M${n*16+4} ${222+n*7%50}l-3-7m3 7 3-7`).join('')}" stroke="${d}" stroke-width="2" stroke-linecap="round"/>${dots([[30,240],[90,262],[150,228],[240,268],[300,234],[372,258]],3,'#fff6e2')}${dots([[56,226],[190,262],[268,240],[340,272]],3,'#f9b9cb')}`:
 f.kind==='herring'?`<path d="${Array.from({length:3},(_,r)=>Array.from({length:14},(_,n)=>`M${n*32-10+r*8} ${213+r*23}l${n%2?-16:16} 22`).join('')).join('')}M0 235H400M0 258H400" stroke="${d}" stroke-width="1.6" opacity=".55"/>`:
 `<path d="M0 235H400M0 260H400M90 212V235M322 235V260M135 260V281M230 212V235M200 235V260M290 260V281M50 235V260" stroke="${d}" stroke-width="1.6" opacity=".55"/><path d="M20 223q20-4 40 0m90 24q20-4 40 0m120 24q16-4 34 0M250 224q16-4 30 0" stroke="${d}" stroke-width="1.2" fill="none" opacity=".4"/>`}
 <path d="M0 212H400V220H0Z" fill="#6b3f35" opacity=".09"/>`;
}
export function preview(i){
 const art=i.slot==='window'?`<g transform="translate(0 5.5) scale(.48)">${view(i)}</g>`:
 i.slot==='vista'?`<svg x="3" y="3" width="42" height="42" viewBox="11 0 77 77"><clipPath id="v-${i.id}"><circle cx="50" cy="38.5" r="37"/></clipPath><g clip-path="url(#v-${i.id})">${landscape(i)}</g></svg><circle cx="24" cy="24" r="20" fill="none" stroke="#fff4df" stroke-width="3.5"/><circle cx="24" cy="24" r="22" fill="none" stroke="#c99a83"/>`:
 i.slot==='mat'?`<g transform="translate(24 25) scale(.21 .5)">${mats(i)}</g>`:
 i.slot==='rug'?`<g transform="translate(24 24) scale(.19 .53)">${rug(i)}</g>`:
 i.slot==='wall'?`<rect x="2" y="2" width="44" height="44" rx="10" fill="${i.color}"/><g transform="translate(6 5)" opacity=".62">${wallpapers[i.kind]||''}</g><path d="M2 38H46a0 0 0 0 1 0 0q0 8-10 8H12Q2 46 2 38Z" fill="#fff8e8"/>`:
 i.slot==='floor'?`<svg x="2" y="6" width="44" height="36" viewBox="150 212 86 69" preserveAspectRatio="xMidYMid slice">${ground(i)}</svg><rect x="2" y="6" width="44" height="36" rx="6" fill="none" stroke="#fffaf0" stroke-width="3"/>`:object(i.kind,i.color);
 return `<svg class="sample" viewBox="0 0 48 48" aria-hidden="true">${art}</svg>`;
}
// Lugares de las repisas en la sala.
export const SHELF={left:[67,65,38],left2:[22,65,38],left3:[40,125,37],left4:[80,125,37],right:[326,65,38],right2:[279,65,38],right3:[284,125,37],right4:[326,125,37]};
// Un lugar vacío solo deja una marca suave: nada de la tienda aparece antes de canjearse.
const vacant=(x,y,r,flat=.45)=>`<g class="free" fill="none" stroke="#fffaf0" stroke-linecap="round"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*flat}" stroke-width="2" stroke-dasharray="4 5" fill="#fff" fill-opacity=".22"/><path d="M${x-4} ${y}h8M${x} ${y-4}v8" stroke-width="2.6"/></g>`;
// La luz que entra por la ventana cambia con la hora de Colombia.
const RAY={dawn:['#ffc9b8',.34],morning:['#fffbe6',.26],afternoon:['#ffe9b0',.32],dusk:['#ff9f6e',.32],night:['#aebcff',.22]},AIR={dawn:['#e7a7c4',.07],dusk:['#d9685e',.1],night:['#2a2f63',.24]};
export function interior(s,last,now=new Date(),more=''){
 const p=phase(now),[ray,k]=RAY[p],air=AIR[p];
 const get=(slot,kind,color)=>equipped(s,slot)||swatch(kind,color);
 const at=(slot,x,y,w,mark)=>{const i=equipped(s,slot);return i?place(x,y,w,i):mark},rugged=equipped(s,'rug');
 const wall=get('wall','plain','#f7ded1'),floor=get('floor','plain','#e8c4a5');
 return `<svg viewBox="0 0 400 281" class="interior" aria-hidden="true">
 <defs><pattern id="paper-${wall.kind}" width="34" height="38" patternUnits="userSpaceOnUse">${wallpapers[wall.kind]||''}</pattern></defs>
 <rect width="400" height="213" fill="${wall.color}"/><rect width="400" height="210" fill="url(#paper-${wall.kind})" opacity=".4"/>
 
 ${ground(floor)}
 <rect y="196" width="400" height="16" fill="#fff8e8"/><path d="M0 196H400M0 211H400" stroke="#e8d8c2" stroke-width="2"/>
 <g transform="translate(150 54)">${view(get('window','sun','#ffdcad'),p)}</g>
 <path d="M145 133H255M18 105H120M275 105H382M36 164H117M282 164H365" stroke="#c08b65" stroke-width="6" stroke-linecap="round"/>
 <path d="M145 131H255M18 103H120M275 103H382M36 162H117M282 162H365" stroke="#e6b78d" stroke-width="4" stroke-linecap="round"/>
 <path d="M36 109v7m66-7v7m190-7v7m76-7v7M50 168v7m54-7v7m192-7v7m56-7v7" stroke="#b98a68" stroke-width="4" stroke-linecap="round"/>
 ${Object.entries(SHELF).map(([k,[x,y,w]])=>at(k,x,y,w,vacant(x+w/2,y+w-13,11,.8))).join('')}
 <path class="ray" d="M152 131L84 281H316L248 131Z" fill="${ray}" opacity="${k}"/>
 <g transform="translate(200 248)">${rugged?rug(rugged):'<ellipse rx="111" ry="23" fill="#fff" fill-opacity=".14" stroke="#fffaf0" stroke-width="2" stroke-dasharray="5 7" stroke-linecap="round"/>'}</g>
 ${equipped(s,'decor')?'<ellipse cx="45" cy="244" rx="30" ry="5" fill="#5b3a2a" opacity=".14"/>':''}${equipped(s,'toy')?'<ellipse cx="341" cy="251" rx="28" ry="5" fill="#5b3a2a" opacity=".14"/>':''}
 ${at('decor',18,190,53,vacant(45,238,19))}
 <g class="floor-toy">${at('toy',315,201,52,vacant(341,244,19))}</g>
 ${at('bowl',258,224,48,vacant(284,264,16))}
 ${!equipped(s,'bowl')?'':last==='eat'?'<g fill="#ab6844" stroke="#89503c"><circle cx="274" cy="246" r="4"/><circle cx="281" cy="244" r="5"/><circle cx="289" cy="246" r="4"/></g>':last==='drink'?'<g class="droplets" fill="#81ccf2"><path d="M280 225q-10 14 0 14t0-14Z"/><circle cx="291" cy="232" r="3"/></g>':''}
 ${air?`<path d="M0 0H400V281H0ZM150 54V131H250V54Z" fill-rule="evenodd" fill="${air[0]}" opacity="${air[1]}"/>`:''}${more}
 </svg>`;
}
