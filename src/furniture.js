import {equipped} from './treasures.js?v=123';
import {object,mixed} from './objects.js?v=123';

export {object};
const place=(x,y,w,item)=>`<g transform="translate(${x} ${y}) scale(${w/48})">${object(item.kind,item.color)}</g>`;
const swatch=(kind,color)=>({kind,color});
const dots=(list,r,c,name='')=>`<g class="${name}" fill="${c}">${list.map(([x,y,k=1])=>`<circle cx="${x}" cy="${y}" r="${r*k}"/>`).join('')}</g>`;
const STARS=[[8,9],[21,20,.7],[31,7],[44,16,.6],[55,6,.8],[88,8],[94,24,.7],[80,31,.6],[14,31,.7]];
const FALL=[[8,6],[22,17],[33,4],[46,22],[58,9],[71,20],[84,5],[94,16],[14,33],[40,38],[64,36],[88,35],[27,51],[53,55],[77,52],[6,58]];
const puff=(x,y,k=1,c='#fffaf2')=>`<path transform="translate(${x} ${y}) scale(${k})" fill="${c}" d="M4 12a5 5 0 0 1 1-10A8 8 0 0 1 20 1a6 6 0 0 1 8 6q0 5-5 5Z"/>`;
const sun=(x,y,c='#ffd98a')=>`<circle cx="${x}" cy="${y}" r="15" fill="#fff6d8" opacity=".5"/><circle cx="${x}" cy="${y}" r="10" fill="${c}"/>`;
const moon='<circle cx="72" cy="19" r="15" fill="#fff5c6" opacity=".18"/><circle cx="72" cy="19" r="10" fill="#fff5c6"/><circle cx="69" cy="17" r="2" fill="#ebdca0"/><circle cx="75" cy="22" r="1.5" fill="#ebdca0"/>'.replace('1.5','1.5');
const VIEWS={
 hills:c=>sun(74,18)+`<g class="drift">${puff(8,10)}${puff(40,20,.6)}</g><path d="M0 58Q22 34 50 52T100 44V77H0Z" fill="#b5d8ae"/><path d="M0 66Q30 48 62 62T100 57V77H0Z" fill="#8fbd92"/><path d="M20 63v-7m-4 3a4 5 0 1 1 8 0 4 4 0 0 1-8 0Z" fill="#6fa27c" stroke="#8d6a5e" stroke-width="1"/>`+dots([[42,66],[52,70,.8],[72,68],[86,72,.8],[10,71]],1.5,'#fff3c8'),
 sunset:c=>`<path d="M0 30H100V77H0Z" fill="#ffc9a3"/><path d="M0 44H100V77H0Z" fill="#ffe0b5"/>`+sun(52,46,'#ff9b77')+`<g class="drift">${puff(6,14,.9,'#ffd9cf')}${puff(66,9,.7,'#ffd9cf')}</g><path d="M0 58H100V77H0Z" fill="#c88bA0"/><path d="M36 62h32m-26 4h22m-18 4h14" stroke="#ffd9b0" stroke-width="2" stroke-linecap="round"/>`,
 rain:c=>`<path d="M0 0H100V20Q70 32 50 22T0 24Z" fill="#8198b3"/>${puff(10,10,1.3,'#b9c8d8')}${puff(54,8,1.4,'#a9bacd')}<path d="M0 62Q30 48 60 60T100 55V77H0Z" fill="#7fa08f"/><path d="M58 60V46l9-7 9 7v14Z" fill="#f2d3b8"/><path d="M55 47l12-10 12 10Z" fill="#c97f78"/><path d="M64 50h6v6h-6Z" fill="#ffe59a"/><g class="falling" stroke="#e6f1fb" stroke-width="1.6" stroke-linecap="round">${FALL.map(([x,y])=>`<path d="M${x} ${y}l-2 6"/>`).join('')}</g>`,
 night:c=>`<path d="M0 40H100V77H0Z" fill="#5a669b"/>${dots(STARS,1,'#fff','twinkle')}${moon}<path d="M0 52H100V77H0Z" fill="#3c4a7e"/><path d="M62 55h20m-17 4h14m-11 4h9m-6 4h4" stroke="#fff2bd" stroke-width="1.8" stroke-linecap="round"/><path d="M14 56h22q-3 8-8 8h-7q-5 0-7-8Z" fill="#a4778a"/><path d="M25 55V38l11 14Z" fill="#f3e6f2"/>`,
 snow:c=>sun(76,16,'#fff2cf')+`<path d="M0 62L26 22 44 48 66 26 100 64V77H0Z" fill="#8fa2cf"/><path d="M26 22l9 13-6-1-4 5-5-5-4 3ZM66 26l12 13-7-1-5 5-5-6-4 1Z" fill="#fff"/><path d="M0 62Q30 50 58 62T100 58V77H0Z" fill="#f3f6ff"/><g fill="#6d9488"><path d="M14 66l6-15 6 15ZM80 65l5-13 5 13Z"/></g>${dots(FALL,1.5,'#fff','falling')}`,
 aurora:c=>`${dots(STARS,1,'#fff','twinkle')}<g class="veil"><path d="M0 34Q22 4 46 24T100 8V34Q66 54 44 36T0 52Z" fill="#8ff0c8" opacity=".55"/><path d="M0 24Q30 -2 54 14T100 0V16Q70 36 48 24T0 38Z" fill="#b7a6f5" opacity=".5"/></g><path d="M0 60L20 42 36 58 58 40 82 60 100 50V77H0Z" fill="#2c4563"/><path d="M0 67Q30 58 60 67T100 64V77H0Z" fill="#dfeaf6"/><path d="M12 68l5-13 5 13Zm66-1 6-15 6 15Z" fill="#28504f"/>`,
 beach:c=>sun(24,17)+`<g class="drift">${puff(52,9,.9)}</g><path d="M0 40H100V77H0Z" fill="#62c1cf"/><path d="M0 40H100V46H0Z" fill="#8bd5dc"/><path d="M0 62Q30 52 58 62T100 60V77H0Z" fill="#f7dfb0"/><path d="M0 60Q30 50 58 60T100 58" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M80 66Q78 44 86 32" stroke="#b57e62" stroke-width="4" fill="none"/><path d="M86 32Q74 20 64 30q12-2 22 2Zm0 0q-6-14-18-13 12 4 18 13Zm0 0q2-14 14-13-10 4-14 13Zm0 0q10-8 14 4-6-5-14-4Z" fill="#6fae7f"/><path d="M26 70l10-12 10 12Z" fill="#f28d8d"/><path d="M33 61l3-3 4 12h-5Z" fill="#fff6e6"/>`.replace('2.5','2.5'),
 city:c=>`<path d="M0 34H100V77H0Z" fill="#8d6f9f"/>${dots(STARS,1,'#fff','twinkle')}${moon}<path d="M0 77V50h12V40h12v14h10V44h8v33ZM60 77V48h10V38h12v14h8v-8h10v33Z" fill="#4d446f"/><path d="M50 77l-6 0q6-12 6-46 0 34 6 46Z" fill="#3c3459"/><path d="M50 30v47M45 60h10M42 72h16" stroke="#e9bd8b" stroke-width="1.5"/><g class="twinkle" fill="#ffe59a"><path d="M4 55h3v3H4Zm11-9h3v3h-3Zm4 10h3v3h-3Zm17-6h3v3h-3Zm28 4h3v3h-3Zm10-10h3v3h-3Zm4 14h3v3h-3Zm14-8h3v3h-3ZM3 66h3v3H3Zm70 0h3v3h-3Z"/></g>`,
 sakura:c=>`<g class="drift">${puff(56,8,.9)}</g><path d="M0 60L38 20Q48 14 58 20L100 60Z" fill="#9db2d6"/><path d="M34 24l4-4q10-6 20 0l5 5-6 3-5-3-5 5-5-4-5 2Z" fill="#fff"/><path d="M0 60Q50 50 100 60V77H0Z" fill="#a9cfa6"/><path d="M0 5Q20 12 34 6M14 9q2 12 12 14" stroke="#8d6a5e" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#f9b9cb"><circle cx="6" cy="8" r="8"/><circle cx="18" cy="13" r="7"/><circle cx="28" cy="7" r="7"/><circle cx="26" cy="22" r="6"/></g><g fill="#fcdbe5"><circle cx="9" cy="5" r="4"/><circle cx="21" cy="11" r="3"/><circle cx="30" cy="5" r="3"/></g>${dots(FALL,1.4,'#f7a8c0','falling')}`,
 space:c=>`<path d="M0 50Q50 20 100 40V77H0Z" fill="#5b4a8f" opacity=".6"/>${dots(STARS,1,'#fff','twinkle')}${dots(FALL.slice(8),.8,'#ffe9b0','twinkle')}<circle cx="68" cy="28" r="14" fill="#f2b591"/><path d="M80 21a14 14 0 0 1-24 14q18 2 24-14Z" fill="#d98f86"/><path d="M50 36Q44 42 58 38T88 20q4-6-6-3" fill="none" stroke="#ffe3b0" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="24" r="6" fill="#9ed3ec"/><path d="M0 68Q26 56 52 66T100 62V77H0Z" fill="#cfc4ea"/><ellipse cx="30" cy="69" rx="6" ry="1.6" fill="#a99bd0"/><ellipse cx="72" cy="70" rx="8" ry="1.8" fill="#a99bd0"/>`
};
// El paisaje solo, sin marco, para verlo en grande.
export const landscape=i=>`<rect width="100" height="77" fill="${i.color}"/>${(VIEWS[i.kind]||(()=>sun(69,19)+puff(6,18)+puff(30,30,.6)+'<path d="M0 62Q23 43 52 63T100 53V77H0Z" fill="#fff4de"/>'))(i.color)}`;
const view=i=>`<svg width="100" height="77" viewBox="0 0 100 77">${landscape(i)}</svg>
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
 i.slot==='rug'?`<g transform="translate(24 24) scale(.19 .53)">${rug(i)}</g>`:
 i.slot==='wall'?`<rect x="2" y="2" width="44" height="44" rx="10" fill="${i.color}"/><g transform="translate(6 5)" opacity=".62">${wallpapers[i.kind]||''}</g><path d="M2 38H46a0 0 0 0 1 0 0q0 8-10 8H12Q2 46 2 38Z" fill="#fff8e8"/>`:
 i.slot==='floor'?`<svg x="2" y="6" width="44" height="36" viewBox="150 212 86 69" preserveAspectRatio="xMidYMid slice">${ground(i)}</svg><rect x="2" y="6" width="44" height="36" rx="6" fill="none" stroke="#fffaf0" stroke-width="3"/>`:object(i.kind,i.color);
 return `<svg class="sample" viewBox="0 0 48 48" aria-hidden="true">${art}</svg>`;
}
export function interior(s,last){
 const get=(slot,kind,color)=>equipped(s,slot)||swatch(kind,color);
 const wall=get('wall','plain','#f7ded1'),floor=get('floor','plain','#e8c4a5');
 return `<svg viewBox="0 0 400 281" class="interior" aria-hidden="true">
 <defs><pattern id="paper-${wall.kind}" width="34" height="38" patternUnits="userSpaceOnUse">${wallpapers[wall.kind]||''}</pattern></defs>
 <rect width="400" height="213" fill="${wall.color}"/><rect width="400" height="210" fill="url(#paper-${wall.kind})" opacity=".4"/>
 <path d="M150 131L60 212H300L250 131Z" fill="#fffbe6" opacity=".22"/>
 ${ground(floor)}
 <rect y="196" width="400" height="16" fill="#fff8e8"/><path d="M0 196H400M0 211H400" stroke="#e8d8c2" stroke-width="2"/>
 <g transform="translate(150 54)">${view(get('window','sun','#ffdcad'))}</g>
 <path d="M145 133H255M18 105H120M275 105H382M36 164H117M282 164H365" stroke="#c08b65" stroke-width="6" stroke-linecap="round"/>
 <path d="M145 131H255M18 103H120M275 103H382M36 162H117M282 162H365" stroke="#e6b78d" stroke-width="4" stroke-linecap="round"/>
 <path d="M36 109v7m66-7v7m190-7v7m76-7v7M50 168v7m54-7v7m192-7v7m56-7v7" stroke="#b98a68" stroke-width="4" stroke-linecap="round"/>
 ${place(22,68,35,swatch('books','#b297bd'))}${place(67,65,38,get('left','plant','#7ba777'))}
 ${place(280,68,35,swatch('frame','#e5848d'))}${place(326,65,38,get('right','globe','#74bdca'))}
 ${place(42,128,34,swatch('cap','#73668a'))}${place(85,133,28,swatch('lamp','#ffd570'))}
 ${place(285,129,33,swatch('clock','#eca890'))}${place(327,127,36,swatch('house','#d18472'))}
 <g transform="translate(200 248)">${rug(get('rug','oval','#a5cca6'))}</g>
 <ellipse cx="45" cy="244" rx="30" ry="5" fill="#5b3a2a" opacity=".14"/><ellipse cx="341" cy="251" rx="28" ry="5" fill="#5b3a2a" opacity=".14"/>
 ${place(18,190,53,get('decor','plant','#7ab692'))}
 <g class="floor-toy">${place(315,201,52,get('toy','car','#d86a62'))}</g>
 ${place(258,224,48,get('bowl','bowl','#b999cb'))}
 ${last==='eat'?'<g fill="#ab6844" stroke="#89503c"><circle cx="274" cy="246" r="4"/><circle cx="281" cy="244" r="5"/><circle cx="289" cy="246" r="4"/></g>':''}
 ${last==='drink'?'<g class="droplets" fill="#81ccf2"><path d="M280 225q-10 14 0 14t0-14Z"/><circle cx="291" cy="232" r="3"/></g>':''}
 </svg>`;
}
