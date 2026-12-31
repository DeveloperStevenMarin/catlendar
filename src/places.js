// El jardín y el altillo: sus propios objetos y la luz de cada hora.
import {object,mixed} from './objects.js?v=125';
import {garland} from './yard.js?v=125';
import {phase,shade,heaven} from './sky.js?v=125';
import {landscape,puff} from './views.js?v=125';
import {equipped} from './treasures.js?v=125';
const put=(i,x,y,k,p)=>`<g transform="translate(${x} ${y}) scale(${k/48})">${shade(object(i.kind,i.color),p,.75)}</g>`;
// Lugar sin estrenar: una marca suave que invita a llenarlo.
const free=(x,y,r=17)=>`<g class="free"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.45}" fill="#fff" opacity=".28"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.45}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round"/><path d="M${x-5} ${y}h10M${x} ${y-5}v10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
const string=(i,box,many)=>garland(i.kind.replace('line',''),i.color,mixed(i.color,'#8a4f5e',.2),mixed(i.color,'#ffffff',.55),box,many,1);
// Sitio de cada objeto en un cuadro de 400×281: también es su botón.
export const YARD_SPOTS={
 garden:{tree:[0,58,126,132],fence:[128,112,148,38],water:[262,122,84,70],yard:[312,190,86,82],bed:[0,206,68,68]},
 loft:{vista:[156,51,88,88],string:[14,52,120,52],shelves:[6,118,98,98],nook:[300,118,98,98],mat:[140,238,120,36]}
};
const HOUSE={tree:{kind:'fruittree',color:'#7fb288'}};
function garden(s,p){
 const get=k=>equipped(s,k)||HOUSE[k],lights=get('fence'),water=get('water'),yard=get('yard'),bed=get('bed'),night=p==='night';
 return heaven('jardin',p,{w:400,h:281,scale:2.6})+
 shade(`<g class="drift">${puff(40,40,2.4)}${puff(214,66,1.7)}</g><path fill="#9ccaa0" d="M0 150Q70 84 208 146T400 118V281H0Z"/><path fill="#b7d98b" d="M0 168Q96 196 245 158T400 154V281H0Z"/>
 <path d="M0 153H400M0 175H400" stroke="#fae3c1" stroke-width="7"/>${Array.from({length:16},(_,i)=>`<path d="M${i*26-2} 188v-46l7-7 7 7v46Z" fill="#fff0ce" stroke="#e9d3ac" stroke-width="1"/>`).join('')}
 <path d="M0 192Q100 182 200 190T400 186V281H0Z" fill="#a9d184"/><path d="M150 281Q176 238 190 190h24q8 48 46 91Z" fill="#f3dcb2"/><ellipse cx="203" cy="250" rx="98" ry="20" fill="#f7e5c2"/>
 <g stroke="#8dbb74" stroke-width="2" stroke-linecap="round"><path d="${[[24,200],[92,206],[130,270],[288,268],[244,204],[366,196],[106,262],[300,214]].map(([x,y])=>`M${x} ${y}l-3-7m3 7 3-7m-3 7V${y-8}`).join('')}"/></g>
 <g fill="#fff6e2">${[[84,222],[112,240],[292,252],[232,206],[74,264],[302,206]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g>`,p)+
 put(get('tree'),-6,58,136,p)+(lights?`<g transform="translate(0 4)">${string(lights,[124,284,112,9],7)}</g>`:'')+
 (water?put(water,264,122,80,p):free(304,178,24))+(yard?put(yard,314,190,82,p):free(355,248,22))+(bed?put(bed,2,208,64,p):free(34,252,20))+
 (night||p==='dusk'?`<g class="twinkle fast" fill="#f6ff9f">${[[96,150],[128,214],[250,140],[296,226],[352,160],[60,196],[180,170],[384,232]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>`:
 `<g class="flutter"><g class="wings" fill="#f7a8c0" stroke="#79554e" stroke-width=".8"><path d="M0 0q-8-9-9-2t9 5Zm0 0q8-9 9-2t-9 5Z"/></g></g><g class="flutter late"><g class="wings" fill="#a78be0" stroke="#79554e" stroke-width=".8"><path d="M0 0q-7-8-8-2t8 5Zm0 0q7-8 8-2t-8 5Z"/></g></g>`);
}
function loft(s,p){
 const get=k=>equipped(s,k),vista=get('vista')||{kind:'canopy',color:'#a9c8e0'},lights=get('string'),shelves=get('shelves')||{kind:'bookcase',color:'#b98068'},nook=get('nook'),mat=get('mat'),glow=p==='night'||p==='dusk',ray={dawn:'#ffd9c9',morning:'#fffbe6',afternoon:'#fff0c4',dusk:'#ffb58f',night:'#b9c3f5'}[p];
 return `<defs><clipPath id="ojo"><circle cx="200" cy="95" r="41"/></clipPath></defs>`+
 shade(`<rect width="400" height="281" fill="#aa8195"/><path d="M0 125L200 0l200 125V281H0Z" fill="#f5cfb0"/><path d="M50 94V212M100 63V212M150 31V212M250 31V212M300 63V212M350 94V212" stroke="#e9bb9b" stroke-width="2"/><path d="M0 125L200 0l200 125" stroke="#985d53" stroke-width="14" fill="none"/><path d="M0 123L200-2l200 125" stroke="#b9786a" stroke-width="4" fill="none"/>
 <rect y="212" width="400" height="69" fill="#cc8f76"/><path d="M0 232H400M0 256H400M70 212v20M250 212v20M160 232v24M330 232v24M100 256v25M280 256v25" stroke="#b67a64" stroke-width="2"/><path d="M0 206H400V213H0Z" fill="#fff1dc"/>`,p,.55)+
 `<path d="M162 118L96 281H304L238 118Z" fill="${ray}" opacity=".24"/><g clip-path="url(#ojo)"><svg x="146" y="54" width="108" height="83" viewBox="0 0 100 77" preserveAspectRatio="xMidYMid slice">${landscape(vista,p)}</svg></g><path d="M200 54v82M159 95h82" stroke="#fff4df" stroke-width="4"/><circle cx="200" cy="95" r="41" fill="none" stroke="#fff4df" stroke-width="7"/><circle cx="200" cy="95" r="45" fill="none" stroke="#c99a83" stroke-width="2"/>`+
 (lights?string(lights,[8,150,72,10],5)+string(lights,[250,392,72,10],5):'')+
 `<g transform="translate(200 256)">${mat?mats(mat):'<ellipse rx="100" ry="19" fill="#c993a8"/><ellipse rx="100" ry="19" cy="-2" fill="#e3b8ca"/><ellipse rx="84" ry="14" cy="-2" fill="none" stroke="#fff4df" stroke-width="2" stroke-dasharray="4 4"/>'}</g>`+
 put(shelves,4,118,102,p)+(nook?put(nook,300,122,96,p):free(348,226,28))+(glow&&nook?`<circle class="pulse" cx="346" cy="180" r="66" fill="#ffd98a" opacity=".13"/>`:'');
}
// Tapetes del altillo, vistos en perspectiva.
export function mats(i){
 const c=i.color,d=mixed(c,'#8a4f5e',.22),l=mixed(c,'#ffffff',.55);
 if(i.kind==='patch')return `<path d="M-104 20H104L84-18H-84Z" fill="${d}"/><path d="M-104 17H104L84-21H-84Z" fill="${c}"/>${[0,1,2].map(r=>Array.from({length:6},(_,n)=>{const y0=17-r*12.6,y1=y0-12.6,a=(x,y)=>x*(1-(17-y)/38*.19),X=-104+n*34.67;return (n+r)%2?`<path d="M${a(X,y0)} ${y0}H${a(X+34.67,y0)}L${a(X+34.67,y1)} ${y1}H${a(X,y1)}Z" fill="${['#9ed3ec','#ffe3a8','#f9b9cb'][(n+r*2)%3]}"/>`:''}).join('')).join('')}<path d="M-99 14H99L81-18H-81Z" fill="none" stroke="#fff6e6" stroke-width="1.6" stroke-dasharray="4 3"/>`;
 if(i.kind==='sunny')return `<g transform="scale(1 .26)">${Array.from({length:14},(_,n)=>`<path d="M-15-66L0-100 15-66Z" transform="rotate(${n*25.7})" fill="${n%2?c:l}" stroke="${d}" stroke-width="4"/>`).join('')}<circle r="70" fill="${c}" stroke="${d}" stroke-width="4"/><circle r="50" fill="${l}"/><path d="M-20-4q6 8 12 0m16 0q6 8 12 0M-10 18q10 10 20 0" fill="none" stroke="${d}" stroke-width="6" stroke-linecap="round"/></g>`;
 if(i.kind==='kitty')return `<g transform="scale(1 .3)"><path d="M-84-30Q-92-96-70-84L-36-62Q0-74 36-62L70-84Q92-96 84-30 104 62 0 64T-84-30Z" fill="${d}" transform="translate(0 8)"/><path d="M-84-30Q-92-96-70-84L-36-62Q0-74 36-62L70-84Q92-96 84-30 104 62 0 64T-84-30Z" fill="${c}"/><g fill="none" stroke="#6b4a4a" stroke-width="7" stroke-linecap="round"><path d="M-46-12q10 14 20 0M26-12q10 14 20 0M0 12v8q-8 12-16 4m16-4q8 12 16 4"/></g><path d="M-8 4H8L0 14Z" fill="#e58a94"/></g>`;
 return `<ellipse rx="104" ry="21" cy="3" fill="${d}"/><ellipse rx="104" ry="21" fill="${c}"/><g transform="scale(1 .3)" fill="${l}"><path d="M14-52A52 52 0 1 0 50 22 44 44 0 0 1 14-52Z"/><g transform="translate(46 -22)"><path d="M0-14l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"/></g></g><ellipse rx="94" ry="17" fill="none" stroke="${l}" stroke-width="1.6" stroke-dasharray="1 6" stroke-linecap="round"/>`;
}
const art={garden,loft};
export function scene(s,place,now=new Date(),more=''){
 return `<svg viewBox="0 0 400 281" class="interior" aria-hidden="true">${art[place](s,phase(now))}${more}</svg>`;
}
