import {SHOP} from './treasures.js?v=060';
import {object} from './furniture.js';
// Each companion has a coat, tail, expression and a signature detail.
const palette={
 orange:['#f5b16d','#d97843','#874c38','#fff1cd'],
 gray:['#b4c4e5','#798cb9','#494667','#eef5ff'],
 cream:['#fff0ca','#dfa96c','#8a5c4e','#fffaf1'],
 midnight:['#544966','#352e50','#302641','#e2d6ff'],
 spots:['#fff3de','#ed9d5f','#6b4641','#fffaf0'],
 pink:['#ffbad1','#da8098','#8a424f','#fff2f5']
};
export function kittenArt(id='orange',gear={},asleep=false){
 const item=SHOP.find(i=>i.slot==='accessory'&&i.id===gear.accessory);
 const [fur,mark,ink,bib]=palette[id]||palette.orange;
 const night=id==='midnight',calico=id==='spots',sleep=asleep||id==='gray',soft=id==='cream';
 const eyes=night?'#ffe6a0':ink;
 const spot=calico?`<path d="M34 74Q30 11 42 14L82 42Q107 98 43 101Z" fill="#ed9d5f"/><path d="M133 40L179 15L181 71Q172 115 144 96T133 40" fill="#665766"/>`:
 soft?`<path d="M35 85Q36 16 44 15L81 42Q78 80 35 85M185 85Q184 16 176 15L139 42Q142 80 185 85" fill="${mark}"/>`:
 night?'<path fill="#ffe690" d="M118 46a11 11 0 1 1-14-4q-4 14 14 4"/>':
 `<path stroke="${mark}" stroke-width="7" d="M94 42l3 14m13-16v20m16-18-3 14M40 87l14 4m-16 9 14 2m128-15-14 4m16 9-14 2"/>`;
 const eye=x=>sleep||id==='orange'&&x===143?
 `<path d="M${x-9} 88 q9 ${sleep?10:-13} 18 0" stroke="${eyes}" fill="none" stroke-width="4"/>`:
 `<ellipse cx="${x}" cy="85" rx="${soft?6:8}" ry="10" fill="${calico&&x===143?'#392d3c':eyes}"/><circle cx="${x-2}" cy="81" r="2.8" fill="white"/>`;
 const tail=sleep?'M61 157Q19 170 22 138Q26 123 39 137':'M163 159Q209 166 201 113Q198 101 191 112';
 return `<svg class="kitty" viewBox="0 0 220 190" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
 <ellipse cx="110" cy="174" rx="89" ry="11" fill="${ink}" opacity=".12"/>
 <path d="${tail}" stroke="${ink}" stroke-width="21" fill="none"/><path d="${tail}" stroke="${mark}" stroke-width="15" fill="none"/>
 <path d="M65 116Q30 179 83 175H137Q190 179 155 116" stroke="${ink}" stroke-width="3" fill="${fur}"/>
 <ellipse cx="110" cy="152" rx="31" ry="22" fill="${bib}"/>
 <path d="M66 164q11-18 28 0v11H66ZM126 164q11-18 28 0v11H126Z" stroke="${ink}" stroke-width="3" fill="${bib}"/>
 <g transform="rotate(${calico?6:soft?-6:sleep?-3:0} 110 93)">
 <path d="M34 75Q29 10 42 14L82 40Q110 31 138 40L178 14Q191 10 186 75C212 137 149 146 110 146S8 137 34 75Z" stroke="${ink}" stroke-width="3.5" fill="${fur}"/>
 ${spot}<path d="M43 31l22 18-22 12ZM177 31l-22 18 22 12Z" fill="#f5a7a5"/>
 <ellipse cx="110" cy="115" rx="33" ry="23" fill="${bib}"/>
 ${eye(77)}${eye(143)}
 <path d="M104 103q6-5 12 0l-6 6Z" fill="#b86569"/>
 <path d="M110 109v5q-8 10-14 2m14-2q8 10 14 2" stroke="#714748" stroke-width="3" fill="none"/>
 <path d="M59 106h8m86 0h8" stroke="#f49b9b" stroke-width="10"/>
 <path d="M18 100l27 7m-26 11 25-2m158-16-27 7m26 11-25-2" stroke="${night?bib:ink}" stroke-width="2.8"/>
 ${soft?'<path d="M155 48h30m-15-15v30m-10-25 20 20m0-20-20 20" stroke="#f79ca8" stroke-width="10"/><circle cx="170" cy="48" r="7" fill="#ffe189"/>':''}
 ${id==='gray'?'<path d="M60 137q50 20 100 0l-6 15q-44 17-88 0Z" fill="#87c4bd" stroke="#507972" stroke-width="2"/>':''}
 ${item&&['cap','crown','bow'].includes(item.kind)?`<g transform="${item.kind==='bow'?'translate(136 7) rotate(13 23 24) scale(1.12)':'translate(75 -5) scale(1.45 .97)'}">${object(item.kind,item.color)}</g>`:''}
 </g>
 ${item&&['pearls','scarf'].includes(item.kind)?`<g transform="translate(73 131) scale(1.55 1.1)">${object(item.kind,item.color)}</g>`:''}
 </svg>`;
}
