import {SHOP} from './treasures.js?v=135';
import {isMine,draw} from './design.js?v=135';
import {object} from './furniture.js?v=135';
// Each companion has a coat, tail, expression and a signature detail.
const palette={
 orange:['#f5b16d','#d97843','#874c38','#fff1cd'],
 gray:['#b4c4e5','#798cb9','#494667','#eef5ff'],
 cream:['#fff0ca','#dfa96c','#8a5c4e','#fffaf1'],
 midnight:['#544966','#352e50','#302641','#e2d6ff'],
 spots:['#fff3de','#ed9d5f','#6b4641','#fffaf0'],
 pink:['#ffbad1','#da8098','#8a424f','#fff2f5']
};
// Expresiones de "Mi momento de pausa", dibujadas sobre el pelaje del minino adoptado.
const wide=(x,c)=>`<ellipse cx="${x}" cy="85" rx="8" ry="10" fill="${c}"/><circle cx="${x-2}" cy="81" r="2.8" fill="white"/>`;
const line=(d,c,w=4.5)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const FACES={
 Genial:(c,b,r)=>[line('M65 90q12-18 24 0',c,5.5)+line('M131 90q12-18 24 0',r,5.5),'<path d="M94 111h32q-1 21-16 21t-16-21Z" fill="#8d4650" stroke="#714748" stroke-width="3"/><path d="M101 125q9-7 18 0-9 9-18 0Z" fill="#f49b9b"/>'],
 Bien:(c,b)=>[wide(77,c)+wide(143,c),line('M110 109v5q-9 11-17 1m17-1q9 11 17 1','#714748',3.5)],
 Neutral:(c,b,r)=>[wide(77,c)+wide(143,c)+line('M65 69h22',b,4)+line('M133 69h22',r,4),line('M98 119h24','#714748',4)],
 Triste:(c,b,r)=>[wide(77,c)+wide(143,c)+line('M63 72q14-3 21-12',b,4)+line('M157 72q-14-3-21-12',r,4),line('M97 125q13-14 26 0','#714748',4)+'<path d="M151 98q-11 17 0 19 11-2 0-19Z" fill="#7fc0ee" stroke="#4f8fc0" stroke-width="2"/>'],
 Difícil:(c,b,r)=>[line('M66 75l19 10-19 10',c,5.5)+line('M154 75l-19 10 19 10',r,5.5),line('M94 121q5-9 10 0t11 0 11 0','#714748',4)+'<path d="M176 42q-10 15 0 17 10-2 0-17Z" fill="#a9dcf5" stroke="#5e9fc6" stroke-width="2"/>']
};
export const kittenFace=(id,mood)=>kittenArt(id,{},false,{face:mood,bust:true}).replace('viewBox="0 0 220 190"','viewBox="6 4 208 150"').replace('class="kitty','class="mood-face kitty');
// Dónde va cada prenda: en la cabeza o en el cuello.
const WORN={bow:'translate(136 7) rotate(13 23 24) scale(1.12)',cap:'translate(75 -5) scale(1.45 1.1)',crown:'translate(76 -8) scale(1.4 1.08)',wreath:'translate(66 -6) scale(1.83 1.25)',witch:'translate(73 -23) scale(1.55 1.45)',party:'translate(86 -10) scale(1)',chef:'translate(77 -17) scale(1.4 1.3)',halo:'translate(77 -14) scale(1.4 1.1)',berry:'translate(75 -11) scale(1.45 1.22)',glasses:'translate(53.4 28.4) scale(2.357)'};
const NECK={pearls:'translate(73 131) scale(1.55 1.1)',scarf:'translate(73 128) scale(1.55 1.05)',bell:'translate(73 126) scale(1.55 1.1)',knit:'translate(70 126) scale(1.67 1.1)'};
// look: señales suaves de lo que le falta hoy (tired, thirsty, hungry, messy, dirty).
export function kittenArt(id='orange',gear={},asleep=false,look={}){
 const item=SHOP.find(i=>i.slot==='accessory'&&i.id===gear.accessory);
 const own=isMine(id)?draw(id,{asleep}):null,[fur,mark,ink,bib]=own?own.palette:palette[id]||palette.orange;
 const night=id==='midnight'||!!own?.dark,calico=id==='spots',sleep=asleep||id==='gray',soft=id==='cream';
 const eyes=night?'#ffe6a0':ink;
 const spot=own?own.mask:calico?`<path d="M34 74Q30 11 42 14L82 42Q107 98 43 101Z" fill="#ed9d5f"/><path d="M133 40L179 15L181 71Q172 115 144 96T133 40" fill="#665766"/>`:
 soft?`<path d="M35 85Q36 16 44 15L81 42Q78 80 35 85M185 85Q184 16 176 15L139 42Q142 80 185 85" fill="${mark}"/>`:
 id==='midnight'?'<path fill="#ffe690" d="M118 46a11 11 0 1 1-14-4q-4 14 14 4"/>':
 `<path stroke="${mark}" stroke-width="7" d="M94 42l3 14m13-16v20m16-18-3 14M40 87l14 4m-16 9 14 2m128-15-14 4m16 9-14 2"/>`;
 const eye=x=>sleep||id==='orange'&&x===143?
 `<path d="M${x-9} 88 q9 ${sleep?10:-13} 18 0" stroke="${eyes}" fill="none" stroke-width="4"/>`:
 `<ellipse cx="${x}" cy="85" rx="${soft?6:8}" ry="10" fill="${calico&&x===143?'#392d3c':eyes}"/><circle cx="${x-2}" cy="81" r="2.8" fill="white"/>`;
 const awake=x=>own?!own.resting&&!(own.wink&&x===143):!(sleep||id==='orange'&&x===143);
 const lids=look.tired&&!asleep?[77,143].map(x=>{
  const shade=calico?(x===77?'#ed9d5f':'#665766'):fur;
  return `${awake(x)?`<path d="M${x-11} 72h22v14q-11-6-22 0Z" fill="${shade}"/><path d="M${x-10} 86q10-6 20 0" stroke="${night?bib:ink}" stroke-width="3.2" fill="none"/>`:''}<path d="M${x-7} 100q7 4 14 0" stroke="${night?bib:ink}" stroke-width="1.8" opacity=".55" fill="none"/>`;
 }).join(''):'';
 const feel=FACES[look.face]?.(eyes,night?bib:ink,calico?'#fff0dc':night?eyes:ink);
 const mouth=feel?feel[1]:look.tired&&!asleep?`<g class="yawn"><path d="M110 109v3" stroke="#714748" stroke-width="3"/><ellipse cx="110" cy="118" rx="6" ry="6.5" fill="#8d4650"/><ellipse cx="110" cy="121" rx="4" ry="2.6" fill="#f49b9b"/></g>`:
 look.thirsty?`<path d="M105 114q0 13 6 13t6-13Z" fill="#f58f9c" stroke="#b85f6c" stroke-width="1.5"/><path d="M111 116v5" stroke="#cf7280" stroke-width="1.5"/><path d="M110 109v4q-7 5-13 1m13-1q7 5 13 1" stroke="#714748" stroke-width="3" fill="none"/>`:
 look.hungry?`<path d="M110 109v5m-10 6q5-6 10-1t10-1" stroke="#714748" stroke-width="3" fill="none"/><path d="M121 120q-4 7 0 8t0-8" fill="#a9dceb"/>`:
 own?own.mouth:'<path d="M110 109v5q-8 10-14 2m14-2q8 10 14 2" stroke="#714748" stroke-width="3" fill="none"/>';
 const tufts=look.messy?`<g class="tufts" stroke="${ink}" stroke-width="2.6" fill="${calico?fur:mark}"><path d="M93 41Q81 28 84 17Q93 21 99 30Q97 16 107 8Q111 20 111 30Q117 17 130 17Q129 31 122 41Z"/><path d="M31 112Q18 113 12 124Q25 126 34 121M189 112q13 1 19 12q-13 2-22-3" fill="${fur}"/><path d="M88 141l-9 9m52-9 9 9" fill="none"/></g>`:'';
 const smudges=look.dirty?'<g fill="#9b7355" opacity=".42"><path d="M52 113q9-8 17 0q-1 9-11 7q-9 0-6-7ZM141 131q8-5 12 2q-3 8-11 4Z"/><circle cx="90" cy="160" r="6"/><circle cx="99" cy="166" r="3"/><circle cx="134" cy="58" r="5"/></g>':'';
 const tail=sleep?'M61 157Q19 170 22 138Q26 123 39 137':'M163 159Q209 166 201 113Q198 101 191 112';
 return `<svg class="kitty${look.tired?' weary':''}" viewBox="0 0 220 190" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
 ${look.bust?'':`<ellipse cx="110" cy="174" rx="89" ry="11" fill="${ink}" opacity=".12"/>
 <g class="tail">${own?own.tail:`<path d="${tail}" stroke="${ink}" stroke-width="21" fill="none"/><path d="${tail}" stroke="${mark}" stroke-width="15" fill="none"/>`}</g>
 <path d="M65 116Q30 179 83 175H137Q190 179 155 116" stroke="${ink}" stroke-width="3" fill="${fur}"/>
 <ellipse cx="110" cy="152" rx="31" ry="22" fill="${bib}"/>
 ${look.arms?'':own?own.feet:`<path class="foot left" d="M66 164q11-18 28 0v11H66Z" stroke="${ink}" stroke-width="3" fill="${bib}"/><path class="foot right" d="M126 164q11-18 28 0v11H126Z" stroke="${ink}" stroke-width="3" fill="${bib}"/>`}`}
 <g class="head"><g transform="rotate(${look.bust?0:calico?6:soft?-6:sleep?-3:0} 110 93)">
 ${own?own.back:''}<path d="${own?own.head:'M34 75Q29 10 42 14L82 40Q110 31 138 40L178 14Q191 10 186 75C212 137 149 146 110 146S8 137 34 75Z'}" stroke="${ink}" stroke-width="3.5" fill="${fur}"/>
 ${spot}${own?own.front:'<path d="M43 31l22 18-22 12ZM177 31l-22 18 22 12Z" fill="#f5a7a5"/>'}
 <ellipse cx="110" cy="115" rx="33" ry="23" fill="${bib}"/>
 <g class="eyes">${feel?feel[0]:own?own.eyes:eye(77)+eye(143)}</g>${lids}
 <path d="M104 103q6-5 12 0l-6 6Z" fill="#b86569"/>
 ${mouth}
 ${tufts}${smudges}
 <path d="M59 106h8m86 0h8" stroke="#f49b9b" stroke-width="10"/>
 <path d="M18 100l27 7m-26 11 25-2m158-16-27 7m26 11-25-2" stroke="${night?bib:ink}" stroke-width="2.8"/>
 ${own&&!item?own.extra:''}${soft?'<path d="M155 48h30m-15-15v30m-10-25 20 20m0-20-20 20" stroke="#f79ca8" stroke-width="10"/><circle cx="170" cy="48" r="7" fill="#ffe189"/>':''}
 ${id==='gray'&&!look.bust?'<path d="M60 137q50 20 100 0l-6 15q-44 17-88 0Z" fill="#87c4bd" stroke="#507972" stroke-width="2"/>':''}
 ${WORN[item?.kind]?`<g transform="${WORN[item.kind]}">${object(item.kind,item.color)}</g>`:''}
 </g></g>
 ${own&&!item&&!look.bust?own.collar:''}${NECK[item?.kind]?`<g transform="${NECK[item.kind]}">${object(item.kind,item.color)}</g>`:''}
 ${look.arms?`<g class="arms">${['M66 158Q18 150 22 104','M154 158Q202 150 198 104'].map((d,i)=>`<g class="arm-${i}"><path d="${d}" stroke="${ink}" stroke-width="29" fill="none"/><path d="${d}" stroke="${fur}" stroke-width="23" fill="none"/><circle cx="${i?198:22}" cy="100" r="13" fill="${bib}"/><path d="M${i?198:22} 104v-1m-6-6v-1m12 1v-1" stroke="#e58f92" stroke-width="5"/></g>`).join('')}</g>`:''}
 </svg>`;
}
