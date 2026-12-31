// La luz del día según la hora de Colombia, que es siempre UTC-5. Tiñe las ventanas, el jardín y el altillo.
import {mixed} from './objects.js?v=125';
export const PHASES={dawn:'Amanecer',morning:'Mañana',afternoon:'Tarde',dusk:'Atardecer',night:'Noche'};
export const minuteInColombia=(now=new Date())=>(((Math.floor(now/6e4)-300)%1440)+1440)%1440;
export function phase(now=new Date()){const m=minuteInColombia(now);return m<300||m>=1125?'night':m<420?'dawn':m<720?'morning':m<990?'afternoon':'dusk'}
export const SKY={dawn:['#c9b8ec','#f9c3cf','#ffe3b8'],morning:['#8fd0ee','#c3e8f5','#eef9f4'],afternoon:['#7fc0ea','#bfe0f2','#fdf0cf'],dusk:['#8d7fc4','#f59a92','#ffcf8f'],night:['#232a5c','#3b4585','#6470ad']};
const WASH={dawn:['#f3b3c0',.17],morning:['#ffffff',0],afternoon:['#ffd98a',.1],dusk:['#d9685e',.26],night:['#262c63',.56]};
// Cambia cada color del dibujo por el mismo color visto con esa luz.
export function shade(svg,p,force=1){
 const [c,k]=WASH[p];if(!k||!force)return svg;
 return svg.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b(?!\))/gi,(x,h)=>mixed(h.length===3?'#'+[...h].map(y=>y+y).join(''):x,c,k*force));
}
export const dark=p=>p==='night'||p==='dusk';
const STARS=[[8,9],[21,20,.7],[31,7],[44,16,.6],[55,6,.8],[88,8],[94,24,.7],[80,31,.6],[14,31,.7],[38,28,.6],[62,25,.5]];
const WHERE={dawn:[22,45],morning:[28,20],afternoon:[72,17],dusk:[74,44],night:[74,19]};
// Cielo con su sol o su luna en el lugar que toca. Va dentro de un cuadro de w×h.
export function heaven(id,p,{w=100,h=77,tint='#ffffff',k=.14,scale=1}={}){
 const [a,b,c]=SKY[p].map(x=>mixed(x,tint,p==='night'?k*.45:k)),x=WHERE[p][0]/100*w,y=WHERE[p][1]/77*h,r=9*scale,g=`cielo-${id}-${p}`;
 const orb=p==='night'?`<g class="orb"><circle cx="${x}" cy="${y}" r="${r*1.7}" fill="#fff5c6" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff5c6"/><g fill="#ebdca0"><circle cx="${x-r*.3}" cy="${y-r*.2}" r="${r*.2}"/><circle cx="${x+r*.35}" cy="${y+r*.3}" r="${r*.15}"/><circle cx="${x+r*.2}" cy="${y-r*.5}" r="${r*.1}"/></g></g>`:
  `<g class="orb"><circle class="pulse" cx="${x}" cy="${y}" r="${r*2}" fill="#fff6d8" opacity=".4"/><circle cx="${x}" cy="${y}" r="${r*1.45}" fill="#fff6d8" opacity=".5"/><circle cx="${x}" cy="${y}" r="${r}" fill="${{dawn:'#ffc98f',dusk:'#ff8f6b'}[p]||'#ffdf8e'}"/></g>`;
 return `<defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${g})"/>${
 p==='night'||p==='dawn'?`<g class="twinkle" fill="#fff" opacity="${p==='night'?1:.4}">${STARS.map(([x,y,r=1],i)=>`<circle cx="${(x/100*w).toFixed(1)}" cy="${(y/77*h).toFixed(1)}" r="${(r*scale).toFixed(2)}"/>`).join('')}</g>`:''}${orb}`;
}
