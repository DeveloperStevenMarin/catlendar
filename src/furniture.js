import {equipped} from './treasures.js?v=121';

const line='#79554e';
const star='<path d="M24 3l5 14 15 4-14 7-6 16-6-16-14-7 15-4Z" fill="#ffe595"/>';
const shapes={
 bow:'<path d="M24 23Q-2 0 5 31Q7 43 24 26Q46 44 43 22Q44 5 24 23Z"/><circle cx="24" cy="24" r="6" fill="#fff1be"/>',
 scarf:'<path d="M4 14Q24 20 44 14L24 39Z"/><path d="M4 11Q24 16 44 11V19Q24 23 4 19Z"/>',
 crown:'<path d="M6 36 3 11 14 21 24 6 34 21 45 11 42 36ZM6 31H42"/><circle cx="24" cy="24" r="3" fill="#fff0c2"/>',
 cap:'<ellipse cx="24" cy="25" rx="21" ry="13"/><path d="M24 11l2-6M9 34h30v6H9Z"/>',
 pearls:'<path fill="none" d="M4 16q20 32 40 0"/>'+[5,10,16,24,32,38,43].map((x,i)=>`<circle cx="${x}" cy="${[16,23,28,31,28,23,16][i]}" r="4"/>`).join(''),
 books:'<path d="M4 10h9v34H4Z"/><path fill="#e59578" d="M13 5h9v39h-9Z"/><path fill="#b6c77f" d="M23 12l9-3 11 32-9 3Z"/><path d="M6 17h5m4 18h5m10-14 6-2" stroke="#fff8dd" stroke-width="3"/>',
 flowers:'<path d="M24 35V12M24 32 11 20m13 11 14-13" stroke="#648360" fill="none"/><circle cx="12" cy="17" r="7"/><circle cx="36" cy="15" r="7"/><circle cx="24" cy="8" r="7"/><path d="M15 27h18l3 12q-12 10-24 0Z" fill="#fff4dd"/>',
 cup:'<path d="M31 24Q50 18 43 33L30 36" fill="none"/><path d="M6 20H36Q36 45 21 44Q6 45 6 20Z"/><path d="M15 16Q10 11 16 5M25 16Q21 10 27 3" stroke="#fff" fill="none" stroke-width="3"/>',
 globe:'<path d="M12 44H36M24 44V38M34 4Q56 28 27 38L14 35" fill="none" stroke-width="3"/><circle cx="22" cy="20" r="16"/><path d="M8 14l12-8 6 13-9 4-6-2ZM24 26l10-5-1 9-8 5Z" stroke="none" fill="#92b676"/>',
 clock:'<path d="M12 44l5-6m19 6-5-6M3 12Q2 0 14 4L3 12ZM45 12Q46 0 34 4Z"/><circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="14" fill="#fff4d9"/><path d="M24 13v11l7 4" fill="none"/>',
 frame:'<rect x="6" y="5" width="36" height="39" rx="3" fill="#d2a881"/><rect x="10" y="9" width="28" height="30" fill="#fff8e9"/><path d="M24 34C0 17 18 10 24 19C30 10 48 17 24 34" stroke="none"/>',
 lamp:'<path d="M24 23V41M13 42H35" stroke-width="4"/><path d="M15 6H33L42 27H6Z"/><path d="M35 28v7"/>',
 camera:'<path d="M3 15h10l4-6h14l4 6h10v27H3Z"/><circle cx="24" cy="28" r="10" fill="#fff5e0"/><circle cx="24" cy="28" r="6" fill="#6b6178"/><path d="M36 20h5" stroke="#fff" stroke-width="3"/>',
 house:'<path d="M8 21h32v23H8Z" fill="#ffe3b1"/><path d="M2 23 24 4 46 23Z"/><path d="M18 44V34a6 6 0 0 1 12 0v10" fill="#81535b"/>',
 plant:'<path d="M23 36Q5 30 4 12Q21 13 23 36ZM24 31Q15 10 28 2Q37 14 24 31ZM24 34Q26 12 45 12Q41 32 24 34Z"/><path d="M10 28h28l-4 16H14Z" fill="#df9276"/>',
 cactus:'<path d="M18 36V26Q4 28 5 16Q10 8 12 19H18V8Q24-2 30 8V23Q37 23 36 15Q43 9 43 19Q43 30 30 30V36Z"/><path d="M12 31h24l-4 13H16Z" fill="#efae90"/>',
 bed:'<rect x="2" y="15" width="44" height="28" rx="12"/><ellipse cx="24" cy="32" rx="16" ry="8" fill="#fff7f1"/>',
 moon:'<path d="M29 3A21 21 0 1 0 45 32A20 20 0 0 1 29 3Z"/><g transform="translate(24 3) scale(.46)">'+star+'</g>',
 yarn:'<circle cx="21" cy="25" r="18"/><path d="M5 19Q25 19 31 40M10 11Q28 12 38 29M5 32l11-10m-4 18 10-13m12 9q2 10 12 5" fill="none"/>',
 fish:'<path d="M3 28Q16 6 33 25L45 15V41L33 32Q16 52 3 28Z"/><circle cx="14" cy="26" r="2" fill="#453645"/>',
 car:'<path d="M4 37V24l7-1 6-11h13l8 11h6v14Z"/><path fill="#ffe8c9" d="M14 23l5-8h9l6 8Z"/><g fill="#65535e"><circle cx="13" cy="38" r="6"/><circle cx="35" cy="38" r="6"/></g>',
 duck:'<path d="M3 20l9-5v10Z" fill="#dc8264"/><path d="M24 23Q37 28 45 20Q45 45 23 44Q2 42 10 24C0-1 37 0 24 23Z"/><circle cx="15" cy="15" r="1.8"/>',
 bear:'<ellipse cx="24" cy="34" rx="15" ry="11"/><circle cx="10" cy="11" r="7"/><circle cx="38" cy="11" r="7"/><ellipse cx="24" cy="21" rx="17" ry="15"/><path stroke-width="3" d="M17 19v1m14-1v1M22 26h4"/>',
 bowl:'<path d="M3 23H45L40 41H8Z"/><ellipse cx="24" cy="23" rx="21" ry="5" fill="#fff6e6"/><path d="M7 24Q24 29 41 24" stroke="#a9dceb" stroke-width="3"/>'
};
export const object=(kind,color)=>`<g fill="${color}" stroke="${line}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${shapes[kind]||star}</g>`;
const place=(x,y,w,item)=>`<g transform="translate(${x} ${y}) scale(${w/48})">${object(item.kind,item.color)}</g>`;
const swatch=(kind,color)=>({kind,color});
function view(i){
 const night=['night','aurora'].includes(i.kind);
 return `<rect width="100" height="77" fill="${i.color}"/>
 ${i.kind==='aurora'?'<path d="M0 30Q28 0 48 21T100 4V35Q62 55 42 32T0 48Z" fill="#93efcc" opacity=".7"/>':''}
 <circle cx="69" cy="19" r="12" fill="${night?'#fff5c6':'#ffcf71'}"/>
 ${night?'<path d="M14 12h1m21 15h1m-15-7h1m65 5h1" stroke="#fff" stroke-width="3"/>':'<path d="M4 34h30m-27-4h15m60 13h13" stroke="#fffaed" stroke-width="6" stroke-linecap="round"/>'}
 ${i.kind==='snow'?'<path d="M0 71 30 24 52 51 71 36 100 77H0Z" fill="#f3f5ff"/>':''}
 <path d="M0 62Q23 43 52 63T100 53V77H0Z" fill="${night?'#766fa4':i.kind==='hills'?'#8fbd92':'#fff4de'}"/>
 ${i.kind==='rain'?'<path d="M12 9l-4 9m18 0-4 9m16 11-4 9m44-5-4 9m17-35-4 9M55 8l-4 9" stroke="#efeefe" stroke-width="3"/>':''}
 <path d="M50 0V77M0 39H100" stroke="#fffcf2" stroke-width="4"/>
 <rect x="2" y="2" width="96" height="73" rx="5" stroke="#fffdf6" stroke-width="5" fill="none"/>`;
}
function rug(i){
 if(i.kind==='woven')return `<path d="M-120 19H120L99-17H-99Z" fill="${i.color}"/><path d="M-103 14H103L89-12H-89Z" fill="none" stroke="#fff4dc" stroke-width="3" stroke-dasharray="4 3"/>`;
 if(i.kind==='flower')return `<g transform="scale(1 .23)">${Array.from({length:10},(_,n)=>`<ellipse rx="34" ry="63" cy="-53" transform="rotate(${n*36})" fill="${i.color}"/>`).join('')}<circle r="50" fill="#ffce7d"/></g>`;
 return `<ellipse rx="111" ry="23" fill="${i.color}"/><ellipse rx="102" ry="19" fill="none" stroke="#fffaed" opacity=".5" stroke-width="2"/>`;
}
const wallpapers={
 stripe:'<path d="M12 0V40" stroke-width="9" stroke="white"/>',
 leaves:'<path d="M18 29Q1 28 5 13Q19 15 18 29ZM19 27Q18 9 31 8Q33 18 19 27Z" fill="white"/>',
 flowers:'<path d="M14 7v16M6 15h16" stroke="white" stroke-width="7" stroke-linecap="round"/><circle cx="14" cy="15" r="3" fill="#eeb956"/>',
 stars:'<g transform="scale(.42)">'+star+'</g>'
};
export function preview(i){
 const art=i.slot==='window'?`<g transform="translate(0 5) scale(.48)">${view(i)}</g>`:
 i.slot==='rug'?`<g transform="translate(24 24) scale(.19 .53)">${rug(i)}</g>`:
 ['wall','floor'].includes(i.slot)?`<rect x="2" y="2" width="44" height="44" rx="9" fill="${i.color}"/>${wallpapers[i.kind]||'<path d="M3 16H45M3 30H45M23 3V45" stroke="#fff9"/> ' }`:object(i.kind,i.color);
 return `<svg class="sample" viewBox="0 0 48 48" aria-hidden="true">${art}</svg>`;
}
export function interior(s,last){
 const get=(slot,kind,color)=>equipped(s,slot)||swatch(kind,color);
 const wall=get('wall','plain','#f7ded1'),floor=get('floor','plain','#e8c4a5');
 return `<svg viewBox="0 0 400 281" class="interior" aria-hidden="true">
 <defs><pattern id="paper" width="34" height="38" patternUnits="userSpaceOnUse">${wallpapers[wall.kind]||''}</pattern></defs>
 <rect width="400" height="213" fill="${wall.color}"/><rect width="400" height="210" fill="url(#paper)" opacity=".36"/>
 <rect y="212" width="400" height="69" fill="${floor.color}"/>
 ${floor.kind!=='plain'?`<path d="M0 235H400M0 260H400${floor.kind==='tile'?'M60 212 10 281M130 212 105 281M200 212V281M270 212 295 281M340 212 390 281':'M90 212V235M322 235V260M135 260V281'}" stroke="#80523c" opacity=".2"/>`:''}
 <rect y="206" width="400" height="7" fill="#fff8e8"/>
 <g transform="translate(150 54)">${view(get('window','sun','#ffdcad'))}</g>
 <path d="M145 133H255M18 105H120M275 105H382M36 164H117M282 164H365" stroke="#c08b65" stroke-width="6" stroke-linecap="round"/>
 <path d="M145 131H255M18 103H120M275 103H382M36 162H117M282 162H365" stroke="#e6b78d" stroke-width="4" stroke-linecap="round"/>
 ${place(22,68,35,swatch('books','#b297bd'))}${place(67,65,38,get('left','plant','#7ba777'))}
 ${place(280,68,35,swatch('frame','#e5848d'))}${place(326,65,38,get('right','globe','#74bdca'))}
 ${place(42,128,34,swatch('cap','#73668a'))}${place(85,133,28,swatch('lamp','#ffd570'))}
 ${place(285,129,33,swatch('clock','#eca890'))}${place(327,127,36,swatch('house','#d18472'))}
 <g transform="translate(200 248)">${rug(get('rug','oval','#a5cca6'))}</g>
 ${place(18,190,53,get('decor','plant','#7ab692'))}
 <g class="floor-toy">${place(315,201,52,get('toy','car','#d86a62'))}</g>
 ${place(258,224,48,get('bowl','bowl','#b999cb'))}
 ${last==='eat'?'<g fill="#ab6844" stroke="#89503c"><circle cx="274" cy="246" r="4"/><circle cx="281" cy="244" r="5"/><circle cx="289" cy="246" r="4"/></g>':''}
 ${last==='drink'?'<g class="droplets" fill="#81ccf2"><path d="M280 225q-10 14 0 14t0-14Z"/><circle cx="291" cy="232" r="3"/></g>':''}
 </svg>`;
}
