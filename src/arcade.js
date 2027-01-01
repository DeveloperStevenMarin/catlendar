// Juegos que se consiguen con huellitas: variedades de cada cuidado y juegos libres. Tampoco se pierde en ninguno.
import {icons} from './icons.js?v=133';
import {kittenArt} from './kittens.js?v=133';
import {object} from './objects.js?v=133';
import {heaven,phase} from './sky.js?v=133';
import {puff} from './views.js?v=133';
import {pieces,grime,broom} from './tidy.js?v=133';
export {broom as broomIcon};
import {chime,pop,oops,purr,scale} from './sounds.js?v=133';
const G=(id,care,title,cost,color,text,guide,goal,unit,best='')=>({id,care,title,cost,color,text,guide,goal,unit,best});
export const GAMES=[
 G('flower','pet','Respiración de flor',40,'#f9b4c6','Una flor se abre y se cierra contigo.','Sigue a la flor: inhala, sostén, exhala y descansa, cuatro tiempos cada vez.',4,'respiraciones'),
 G('colors','bath','Burbujas de colores',50,'#a9d8f2','Revienta solo el color que pide tu minino.','Mira el color que pide tu minino y revienta solo esas burbujas.',16,'burbujas','burbujas seguidas'),
 G('pipes','drink','Tuberías mágicas',60,'#8fd0ea','Gira los tubos hasta que el agua llegue al tazón.','Toca los tubos para girarlos y lleva el agua hasta el tazón.',1,'tazón'),
 G('mice','play','Ratoncitos traviesos',70,'#ffd98a','Asoman y se esconden. ¡Rápido!','Toca a los ratoncitos cuando se asomen. ¡Al cactus no!',15,'ratoncitos','ratoncitos seguidos'),
 G('pancakes','eat','Torre de panqueques',80,'#f3c08a','Suéltalos en el momento justo.','Toca para soltar cada panqueque justo encima de la torre.',10,'panqueques','panqueques perfectos'),
 G('sheep','sleep','Contar ovejitas',90,'#c9c3f0','Una nana lenta para cerrar el día.','Toca para que cada ovejita salte la cerca. Sin prisa.',10,'ovejitas'),
 G('rhythm','brush','Peinado musical',110,'#c9a6e8','Repite la melodía de los cepillos.','Escucha la melodía y repítela tocando los cepillos.',5,'melodías','melodías sin fallar'),
 G('balloon','walk','Paseo en globo',130,'#f59a92','Sube, baja y junta estrellas.','Mantén presionado para subir y suelta para bajar. ¡Las nubes de lluvia te quitan estrellas!',20,'estrellas','estrellas seguidas'),
 G('pairs','','Parejas de la casita',100,'#b5dbb2','Memoria contra el reloj, tablero tras tablero.','Encuentra parejas antes de que se acabe el tiempo. Cada una te regala unos segundos.',0,'parejas','parejas'),
 G('fishing','','Pesca de estrellas',180,'#8f9be0','Un lago lleno de estrellas y peces.','Toca para lanzar el anzuelo. Las estrellas dan más puntos y tiempo; las botas lo quitan.',0,'puntos','puntos'),
 G('clouds','','Salto a las nubes',220,'#9ed3ec','Tan alto como quieras llegar.','Desliza el dedo y sube de nube en nube. Las grises se deshacen y las doradas te impulsan. ¡No te caigas!',0,'nubes','nubes')
];
export const CLEANING={id:'clean',care:'',title:'¡A limpiar!',guide:'Frota cada mancha, telaraña y pelusa hasta que desaparezca.',goal:8,unit:'rincones',best:''};
export const extras=Object.fromEntries([...GAMES,CLEANING].map(x=>[x.id,x]));
// Los juegos libres no tienen meta: se juega por superar la propia marca. El primer récord del día en cada juego da un premio pequeño.
export const byRecord=id=>!!extras[id]&&!extras[id].care&&id!=='clean';
export const RECORD=3,recordPrize=(before,score,paid)=>score>before&&!paid?RECORD:0;
export const hasGame=(s,id)=>!!s.arcade?.includes(id);
export const chosen=(s,care)=>{const x=GAMES.find(x=>x.id===s.picked?.[care]);return x?.care===care&&hasGame(s,x.id)?x.id:care};
export function buyGame(s,id){
 const x=GAMES.find(x=>x.id===id);if(!x||!s.pet||hasGame(s,id)||s.coins<x.cost)return null;
 s.coins-=x.cost;(s.arcade??=[]).push(id);if(x.care)(s.picked??={})[x.care]=id;return x;
}
const mix=list=>list.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),between=(a,b)=>a+Math.random()*(b-a),any=l=>l[Math.floor(Math.random()*l.length)];
// Reloj de los juegos libres: devuelve true cuando se acaba.
const clock=(g,max)=>{let left=max,beat=6;const el=g.add('time','<i></i>');return {more(n){left=Math.min(max,left+n);el.classList.remove('plus','minus');void el.offsetWidth;el.classList.add(n>0?'plus':'minus')},tick(dt){left-=dt;el.style.setProperty('--time',Math.max(0,left/max));el.classList.toggle('low',left<8);if(left>=6)beat=6;else if(left<beat-1&&left>0){beat--;chime(660,{decay:.08,gain:.05})}return left<=0}}};
const box=(kind,color,size=48)=>`<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${object(kind,color)}</svg>`;
const sky=(id,p=phase())=>`<svg class="sky" viewBox="0 0 100 77" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${heaven(id,p)}</svg>`;
const flake=(fill,edge)=>`<ellipse cx="50" cy="17" rx="48" ry="13" fill="${edge}"/><ellipse cx="50" cy="13" rx="48" ry="12" fill="${fill}"/><ellipse cx="44" cy="11" rx="34" ry="7" fill="#fff" opacity=".25"/>`;
const cake=n=>`<svg viewBox="0 0 100 32" aria-hidden="true"><g stroke="#8d5b44" stroke-width="1.6">${flake(['#f3c98d','#f0bd80','#f6d29c'][n%3],'#c98a55')}</g></svg>`;
const butter='<svg viewBox="0 0 100 46" aria-hidden="true"><path d="M8 20Q50 4 92 20q3 10-7 8-3 14-8 2-8 4-14 0-4 16-9 2-10 5-18-1-4 8-8-1-9 4-15-3-8 0-5-7Z" fill="#c7793f" opacity=".9"/><path d="M38 10l16-6 14 6-15 7Z" fill="#fff0a8" stroke="#8d5b44" stroke-width="1.5"/><path d="M38 10v7l15 7v-7Zm30 0v7l-15 7v-7Z" fill="#ffe07a" stroke="#8d5b44" stroke-width="1.5"/></svg>';
const lamb='<svg viewBox="0 0 70 56" aria-hidden="true"><g stroke="#6d5a6e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path class="legs" d="M22 40v11m9-10v11m13-11v11m8-12v11" stroke-width="4"/><path d="M16 36Q4 34 9 25 4 14 17 14q4-10 14-6 10-6 16 2 12-1 11 10 7 8-3 14-3 8-13 5-8 5-14 0-10 4-12-3Z" fill="#fffdf6"/><path d="M52 14q13-4 14 8 0 11-8 11-10-2-10-11 0-6 4-8Z" fill="#8a7488"/><path d="M51 15q-7-3-8 2 5 4 8 1Z" fill="#8a7488"/></g><circle cx="59" cy="21" r="2" fill="#fff"/><path d="M58 29q3 1 5-1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
const storm=`<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M12 28a10 10 0 0 1 2-19 15 15 0 0 1 28-2 11 11 0 0 1 6 21Z" fill="#8f9bb8" stroke="#6b7694" stroke-width="2"/><path d="M20 20h.1M34 20h.1" stroke="#3d4668" stroke-width="3" stroke-linecap="round"/><path d="M24 25q3-3 6 0" stroke="#3d4668" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M18 32l-3 8m14-8-3 8m14-8-3 8" stroke="#a9d8f2" stroke-width="3" stroke-linecap="round"/></svg>`;
const starBit='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill="#ffd451" stroke="#e39a2d" stroke-width="2" stroke-linejoin="round"/></svg>';
const nimbus=c=>`<svg viewBox="0 0 90 36" aria-hidden="true"><path d="M14 34a12 12 0 0 1 1-24A17 17 0 0 1 46 6a15 15 0 0 1 28 6 11 11 0 0 1 2 22Z" fill="${c}"/><path d="M14 34a12 12 0 0 1-9-7q40 8 80-2a11 11 0 0 1-9 9Z" fill="#b9c8ea" opacity=".5"/></svg>`;
const COLORS=[['rosado','#f78fae','heart'],['azul','#5fb3e6','drop'],['amarillo','#ffc845','spark'],['verde','#6fc088','leaf']];
const MARK={heart:'<path d="M12 20C1 12 4 4 12 9c8-5 11 3 0 11Z"/>',drop:'<path d="M12 3Q22 16 12 21 2 16 12 3Z"/>',spark:'<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',leaf:'<path d="M4 20Q3 6 20 4q2 16-14 15Z"/>'};
const mark=k=>`<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true">${MARK[k]}</svg>`;
// Un cepillo por nota.
const comb=c=>`<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M20 32h8v22q0 5-4 5t-4-5Z" fill="#e9bd8b" stroke="#79554e" stroke-width="2"/><rect x="6" y="4" width="36" height="32" rx="14" fill="${c}" stroke="#79554e" stroke-width="2"/><g fill="#fff" opacity=".85"><circle cx="16" cy="15" r="2.4"/><circle cx="24" cy="12" r="2.4"/><circle cx="32" cy="15" r="2.4"/><circle cx="16" cy="24" r="2.4"/><circle cx="24" cy="27" r="2.4"/><circle cx="32" cy="24" r="2.4"/><circle cx="24" cy="19.5" r="2.4"/></g></svg>`;
const petals=Array.from({length:8},(_,i)=>`<g transform="rotate(${i*45} 100 100)"><g class="petal"><path d="M100 92Q74 62 100 22 126 62 100 92Z" fill="${i%2?'#f9b4c6':'#fbcbd8'}" stroke="#e389a5" stroke-width="2"/></g></g>`).join('');
const back={
 pancakes:()=>'<div class="plate"></div>',
 mice:()=>'',balloon:()=>sky('globo')+`<div class="far-hills ${phase()}"></div>`,sheep:()=>sky('ovejas','night')+'<div class="meadow"></div>',clouds:()=>sky('nubes'),
 flower:()=>'<div class="glade"></div>',pipes:()=>'',colors:()=>'',rhythm:()=>'<div class="bulbs"></div>',pairs:()=>'',fishing:()=>`${sky('pesca','night')}<div class="lake"><i></i><i></i><i></i></div>`
};
export const backdrop=(id)=>back[id]?.()||'';
const art=(g,look={},asleep=false)=>kittenArt(g.s.pet.color,g.s.equipped,asleep,look);
export const plays={
 pipes(g){
  const N=1,E=2,S=4,W=8,turn=b=>((b<<1)|(b>>3))&15,tube=b=>`<svg viewBox="0 0 60 60" aria-hidden="true">${[['#6b8fa6',22],['#cfe2ec',17]].map(([c,w])=>`<g stroke="${c}" stroke-width="${w}" fill="none">${b===5?'<path d="M30 0V60"/>':'<path d="M30 0V14Q30 30 46 30H60"/>'}</g>`).join('')}<path class="flow" d="${b===5?'M30 0V60':'M30 0V14Q30 30 46 30H60'}" stroke-width="10" fill="none"/></svg>`;
  const glad=g.faces(art(g,{thirsty:true}),art(g,{face:'Genial'}));g.cat.classList.add('lean');
  const tap=g.add('tap','<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M4 12h30q14 0 14 16v10H34v-8q0-4-4-4H4Z" fill="#f2b7a6" stroke="#a96b5c" stroke-width="3" stroke-linejoin="round"/><path d="M18 12V5m-9 0h18" stroke="#a96b5c" stroke-width="5" stroke-linecap="round"/></svg>'),dish=g.add('dish','<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M4 14h52q-2 26-14 26H18Q6 40 4 14Z" fill="#f7b88c" stroke="#79554e" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="30" cy="14" rx="26" ry="7" fill="#fbe3d2" stroke="#79554e" stroke-width="2.4"/><ellipse class="water-in" cx="30" cy="15" rx="21" ry="4.6" fill="#7cc9f0"/><path d="M30 24q6 7 0 10-6-3 0-10Z" fill="#fff" opacity=".85"/></svg>'),grid=g.add('grid');
  let cells=[],C=3,R=3,busy=false;
  const build=()=>{
   C=g.count<1?3:4;R=g.count<2?3:4;busy=false;glad(false);grid.innerHTML='';dish.classList.remove('full');
   // Camino al azar de arriba a la derecha hasta abajo a la izquierda, sin volver a subir.
   const need=new Map();let c=C-1,r=0,from=N;
   for(;;){
    let to;if(r===R-1)to=W;else if(from===N&&Math.random()<.65&&(c>0||C>1)){to=c===0?E:c===C-1?W:Math.random()<.65?W:E}else if((from===E&&c>0||from===W&&c<C-1)&&Math.random()<.45)to=from===E?W:E;else to=S;
    need.set(r*C+c,from|to);if(r===R-1&&c===0&&to===W)break;
    if(to===S){r++;from=N}else if(to===W){c--;from=E}else{c++;from=W}
   }
   const size=Math.min(g.W*.6/C,g.H*.8/R,86);grid.style.cssText=`width:${size*C}px;grid-template-columns:repeat(${C},1fr)`;
   cells=Array.from({length:C*R},(_,i)=>{
    const shape=need.has(i)?[5,10].includes(need.get(i))?5:3:any([5,3]),b=document.createElement('button');b.type='button';b.innerHTML=tube(shape);b.setAttribute('aria-label','Girar tubo');grid.append(b);
    const x={b,bits:shape,turns:0};let spins=Math.floor(Math.random()*4);if(need.has(i)&&shape===5)spins=need.get(i)===5?1:0;while(spins--){x.bits=turn(x.bits);x.turns++}
    b.firstChild.style.rotate=x.turns*90+'deg';b.addEventListener('click',()=>{if(busy||g.over)return;x.bits=turn(x.bits);x.turns++;b.firstChild.style.rotate=x.turns*90+'deg';chime(420+x.turns%4*40,{decay:.09,gain:.06});trace()},{signal:g.signal});return x;
   });
   const box=grid.getBoundingClientRect(),home=g.stage.getBoundingClientRect();tap.style.left=box.right-home.left-size/2+'px';tap.style.top=box.top-home.top+'px';dish.style.left=box.left-home.left+'px';dish.style.top=box.bottom-home.top-size/2+'px';
   trace();
  };
  const trace=()=>{
   const wet=[];let c=C-1,r=0,from=N,done=false;
   while(c>=0&&c<C&&r>=0&&r<R){const x=cells[r*C+c];if(!(x.bits&from)||wet.includes(x))break;wet.push(x);const to=x.bits&~from;if(to===W&&c===0&&r===R-1){done=true;break}if(to===S){r++;from=N}else if(to===N){r--;from=S}else if(to===W){c--;from=E}else{c++;from=W}}
   cells.forEach(x=>x.b.classList.toggle('wet',wet.includes(x)));
   if(!done)return;
   busy=true;wet.forEach((x,i)=>g.after(i*70,()=>{x.b.classList.add('run');pop(i)}));
   g.after(wet.length*70+200,()=>{dish.classList.add('full');glad(true);g.pose('hop',420);const d=dish.getBoundingClientRect(),h=g.stage.getBoundingClientRect();g.burst(d.left-h.left+20,d.top-h.top+10,'drop-bit',12,60);g.say(any(['¡Llegó el agüita!','¡Glu, glu!','¡Fontanería felina!']));if(g.step())g.end(0,'¡Agua fresquita para todos!');else g.after(1100,build)});
  };
  build();
 },
 pancakes(g){
  const plate=g.stage.querySelector('.plate'),done=[],happy=g.faces(art(g,{hungry:true}),art(g,{face:'Genial'}));
  let t=0,mover=null,fall=null,cam=0,perfect=0,n=0,rest=0;const cx=()=>g.W*.62,wide=()=>Math.min(g.W*.4,190),lift=()=>wide()*.15,base=()=>g.H*.84,topX=()=>done.at(-1)?.x??0;
  const spawn=()=>{const el=g.add('pancake',cake(n++));el.style.width=wide()+'px';mover={el,x:0}};
  const drop=e=>{e?.preventDefault?.();if(g.over||!mover||fall)return;fall={...mover,y:g.H*.12,v:0,to:base()-done.length*lift()+cam};mover=null;chime(300,{to:180,decay:.12,gain:.05})};
  g.on(g.stage,'pointerdown',drop);g.on(document,'keydown',e=>{if([' ','Enter'].includes(e.key)&&!e.repeat&&!e.target.closest?.('button')){e.preventDefault();drop()}});g.stage.tabIndex=0;
  g.frame(dt=>{
   t+=dt*(1.55+g.count*.1);rest=Math.max(0,rest-dt);const want=Math.max(0,(done.length-5)*lift());cam+=(want-cam)*Math.min(1,dt*5);
   plate.style.transform=`translate(-50%,${cam}px)`;plate.style.width=wide()*1.3+'px';
   done.forEach((p,i)=>g.put(p.el,cx()+p.x,base()-i*lift()+cam,`scale(${1+(p.squash=Math.max(0,(p.squash||0)-dt*4))*.12},${1-p.squash*.3})`));
   if(!mover&&!fall&&!rest&&!g.over)spawn();
   if(mover){mover.x=Math.sin(t)*g.W*.26;g.put(mover.el,cx()+mover.x,g.H*.12,`rotate(${Math.cos(t)*5}deg)`);g.watch(cx()+mover.x,g.H*.12,[g.W*.18,g.H*.6])}
   if(!fall)return;
   fall.v+=g.H*4.2*dt;fall.y+=fall.v*dt;const f=fall;
   if(f.lost){f.x+=f.lost*g.W*.5*dt;f.a=(f.a||0)+f.lost*260*dt;g.put(f.el,cx()+f.x,f.y,`rotate(${f.a}deg)`);if(f.y>g.H+60){f.el.remove();fall=null}return}
   f.to=base()-done.length*lift()+cam;g.put(f.el,cx()+f.x,f.y);
   if(f.y<f.to)return;
   const d=f.x-topX();
   if(done.length&&Math.abs(d)>wide()*.42){f.lost=Math.sign(d);f.v=-g.H*.3;oops();g.pose('shake',620);return g.say('¡Se resbaló! Ese se lo come tu minino.')}
   const great=Math.abs(d)<wide()*.07;f.squash=1;if(great&&done.length){perfect++;f.x=topX();g.burst(cx()+f.x,f.to,'star',10,wide()*.6);g.say('¡Perfecto!')}else g.say(['¡Mmm!','¡Más alto!','¡Qué rico huele!'][done.length%3]);
   done.push(f);fall=null;rest=.18;pop(great?Math.min(12,perfect+4):2);happy(true);g.after(500,()=>happy(false));
   if(g.step()){const b=g.add('pancake',butter);b.style.width=wide()+'px';g.put(b,cx()+f.x,f.to-lift()*.9);g.after(60,()=>{g.put(b,cx()+f.x,base()-(done.length-1)*lift()+cam-lift()*.9)});g.end(perfect,'¡Una torre digna de reyes!');g.cat.classList.add('munch');happy(true)}
  },true);
 },
 mice(g){
  const holes=[[20,27],[50,27],[80,27],[20,52],[50,52],[80,52]].map(([x,y],i)=>{const b=g.add('hole','<i class="pit"></i><span class="who"></span><i class="rim"></i>','button','Agujero '+(i+1));b.style.left=x+'%';b.style.top=y+'%';const h={b,x,y,who:b.querySelector('.who'),left:0,kind:''};g.on(b,'pointerdown',()=>hit(h));g.on(b,'click',e=>{if(!e.detail)hit(h)});return h});
  const glad=g.faces(art(g,{face:'Bien'}),art(g,{face:'Genial',arms:true}));let wait=.6,streak=0,best=0;
  const hide=h=>{h.kind='';h.left=0;h.b.classList.remove('up')};
  const hit=h=>{
   if(g.over||!h.kind)return;const x=h.x/100*g.W,y=h.y/100*g.H,kind=h.kind;hide(h);g.pose(h.x<50?'pat-left':'pat-right',320);
   if(kind==='cactus'){streak=0;oops();g.pose('shake',620);g.puff(x,y-20,'¡Ay!','yum');return g.say('¡Auch, eso pica!')}
   streak++;best=Math.max(best,streak);pop(Math.min(12,streak));g.burst(x,y-16,kind==='gold'?'star':'dust',9,55);g.puff(x,y-30,kind==='gold'?'+3':'¡Iiic!','yum');glad(true);g.after(420,()=>glad(false));if(streak>2)g.say('¡'+streak+' seguidos!');
   if(g.step(kind==='gold'?3:1)){holes.forEach(hide);glad(true);g.end(best,'¡Todos a jugar a la casita!')}
  };
  g.frame(dt=>{
   wait-=dt;for(const h of holes)if(h.kind){h.left-=dt;g.watch(h.x/100*g.W,h.y/100*g.H,[g.W/2,g.H*.84]);if(h.left<=0){if(h.kind==='mouse')streak=0;hide(h)}}
   const free=holes.filter(h=>!h.kind&&h.left<=0);if(wait>0||!free.length||holes.filter(h=>h.kind).length>2)return;
   const h=any(free),r=Math.random();h.kind=r<.16?'cactus':r<.26?'gold':'mouse';h.who.innerHTML=h.kind==='cactus'?box('cactus','#7ab495'):box('mouse',h.kind==='gold'?'#ffd451':any(['#b9b3c4','#cdb29f','#a9bccf']));h.b.classList.add('up');h.left=Math.max(.75,1.45-g.count*.04)*(h.kind==='gold'?.8:1);wait=between(.35,.8)-g.count*.012;
  });
 },
 rhythm(g){
  const pads=['#f78fae','#8fc3e8','#ffd06b','#9ccf9a'].map((c,i)=>{const b=g.add('pad',comb(c),'button','Cepillo '+(i+1));b.style.left=14+i*24+'%';b.style.setProperty('--c',c);return b}),tones=[0,2,4,7].map(scale);
  const smile=g.faces(art(g,{face:'Bien',messy:true}),art(g,{face:'Genial',messy:true}));let song=[],at=0,mine=false,clean=0,best=0,failed=false;
  const ring=i=>{chime(tones[i],{decay:.7,gain:.12});chime(tones[i]*2,{decay:.4,gain:.03});const p=pads[i];p.classList.remove('on');void p.offsetWidth;p.classList.add('on');g.after(300,()=>p.classList.remove('on'));g.cat.style.setProperty('--lean',(i-1.5)*6+'deg')};
  const tell=()=>{mine=false;at=0;g.say('Escucha…');g.stage.classList.remove('mine');const gap=Math.max(340,560-song.length*30);song.forEach((n,i)=>g.after(500+i*gap,()=>ring(n)));g.after(500+song.length*gap,()=>{mine=true;g.stage.classList.add('mine');g.say('¡Ahora tú!')})};
  const more=()=>{if(!song.length)song.push(Math.floor(Math.random()*4));let n;do n=Math.floor(Math.random()*4);while(n===song.at(-1)&&n===song.at(-2));song.push(n);failed=false;tell()};
  const play=i=>{
   if(!mine||g.over)return;ring(i);if(Math.random()<.7)g.burst(g.W/2+between(-50,50),g.H*.4,'hair',4,40);
   if(i!==song[at]){mine=false;failed=true;clean=0;g.pose('shake',620);oops();g.say('Casi. Escúchala otra vez.');return g.after(900,tell)}
   if(++at<song.length)return;
   mine=false;if(!failed)best=Math.max(best,++clean);smile(true);g.pose('hop',420);g.burst(g.W/2,g.H*.36,'star',10,100);g.after(700,()=>smile(false));
   if(g.count===2)g.faces(art(g,{face:'Bien'}),art(g,{face:'Genial'}));
   if(g.step()){g.pose('fluffy');return g.end(best,'¡Qué peinado y qué melodía!')}g.say('¡Muy bien!');g.after(1000,more);
  };
  pads.forEach((p,i)=>{g.on(p,'pointerdown',()=>play(i));g.on(p,'click',e=>{if(!e.detail)play(i)})});g.after(500,more);
 },
 colors(g){
  g.add('tub');const sign=g.add('wish'),list=new Set();let want=0,streak=0,best=0,wait=0,clock=0,left=4;
  const ask=()=>{let n;do n=Math.floor(Math.random()*4);while(n===want);want=n;left=4;const [name,c,k]=COLORS[n];sign.innerHTML=`<i style="background:${c}">${mark(k)}</i><b>${name}</b>`;sign.classList.remove('new');void sign.offsetWidth;sign.classList.add('new')};
  const burst=b=>{
   if(g.over||!list.has(b))return;const good=b.n===want;
   if(!good){streak=0;oops();b.el.classList.add('nope');g.after(300,()=>b.el.classList.remove('nope'));g.pose('shake',620);return g.say('Ese es '+COLORS[b.n][0]+'. Busca '+COLORS[want][0]+'.')}
   list.delete(b);b.el.remove();streak++;best=Math.max(best,streak);pop(Math.min(12,streak));g.burst(b.x,b.y,'drop-bit',9,b.size);g.watch(b.x,b.y);g.pose(b.x<g.W/2?'pat-left':'pat-right',320);if(streak>2)g.say('¡'+streak+' sin fallar!');
   if(g.step()){for(const x of list)x.el.remove();g.cat.innerHTML=art(g,{face:'Genial'});g.pose('shake');return g.end(best,'¡Un arcoíris de espuma!')}
   if(!--left)ask();
  };
  ask();
  g.frame(dt=>{
   clock+=dt;wait-=dt;
   if(wait<=0&&list.size<12){wait=between(.3,.6);const size=between(50,68),n=[...list].filter(b=>b.n===want).length<2||Math.random()<.4?want:Math.floor(Math.random()*4),[name,c,k]=COLORS[n],el=g.add('bubble tint',mark(k),'button','Burbuja '+name),b={el,n,size,x0:between(.1,.9)*g.W,y:g.H+size/2,v:between(.17,.27)*g.H,p:between(0,6)};el.style.width=el.style.height=size+'px';el.style.setProperty('--c',c);list.add(b);g.on(el,'pointerdown',()=>burst(b));g.on(el,'click',e=>{if(!e.detail)burst(b)})}
   for(const b of list){b.y-=b.v*dt;b.x=b.x0+Math.sin(clock*1.4+b.p)*12;g.put(b.el,b.x,b.y);if(b.y<-b.size){b.el.remove();list.delete(b)}}
  });
 },
 balloon(g){
  const things=new Set();let y=.5,v=0,up=false,calm=1,wait=.6,far=0,streak=0,best=0,slow=0,clock=0;
  g.cat.innerHTML=`<svg class="envelope" viewBox="0 0 100 150" aria-hidden="true"><path d="M50 3Q96 5 95 48 92 82 62 108H38Q8 82 5 48 4 5 50 3Z" fill="#f59a92"/><path d="M50 3Q74 8 72 50 70 84 57 108H43Q30 84 28 50 26 8 50 3Z" fill="#fff1dc"/><path d="M50 3Q58 10 58 50 57 86 53 108H47Q43 86 42 50 42 10 50 3Z" fill="#ffd06b"/><path d="M38 108l-2 20m26-20 2 20" stroke="#8d6a5e" stroke-width="2"/></svg><div class="rider">${kittenArt(g.s.pet.color,g.s.equipped,false,{bust:true,face:'Genial'})}</div><svg class="basket" viewBox="0 0 60 34" aria-hidden="true"><path d="M3 4h54l-6 28H9Z" fill="#e0b184" stroke="#8d6a5e" stroke-width="2.4" stroke-linejoin="round"/><path d="M6 14h48M8 23h44M17 5l3 26M30 5v26M43 5l-3 26" stroke="#b98a63" stroke-width="2"/></svg>`;
  const hold=on=>e=>{if(on)e.preventDefault?.();up=on};g.on(g.stage,'pointerdown',e=>{g.stage.setPointerCapture(e.pointerId);hold(true)(e)});for(const x of ['pointerup','pointercancel','blur'])g.on(window,x,hold(false));
  g.on(document,'keydown',e=>{if([' ','ArrowUp'].includes(e.key)&&!e.target.closest?.('button')){e.preventDefault();up=true}});g.on(document,'keyup',e=>{if([' ','ArrowUp'].includes(e.key))up=false});
  const spawn=(kind,html,x,k,sway=false)=>things.add({kind,el:g.add(kind,html),x,k,home:k,sway});
  g.frame(dt=>{
   const W=g.W,H=g.H,speed=W*(.38+g.count*.009)*(slow?.7:1);slow=Math.max(0,slow-dt);clock+=dt;far+=speed*dt;g.stage.style.setProperty('--hills',-far*.4+'px');
   v+=((up?-1:1)*1.5-v*1.6)*dt;y=Math.max(.2,Math.min(.78,y+v*dt));if(y===.2||y===.78)v=0;
   const cx=W*.24,cy=y*H,tall=Math.min(H*.5,170);g.cat.style.height=tall+'px';g.cat.style.width=tall*.62+'px';g.put(g.cat,cx,cy,`rotate(${Math.max(-8,Math.min(8,v*14))+Math.sin(clock*2)*2}deg)`);
   if(g.over)return;wait-=dt;
   if(wait<=0){wait=between(1,1.4);const k=between(.16,.8);if(calm<=0&&Math.random()<.45){calm=1;spawn('storm',storm,W+50,k,g.count>9&&Math.random()<.5);spawn('star-bit',starBit,W+60,k>.5?k-.34:k+.34);}else{calm--;[0,46,92].forEach((d,i)=>spawn('star-bit',starBit,W+30+d,Math.max(.12,Math.min(.86,k+Math.sin(i*1.2)*.07))))}}
   for(const t of things){
    t.x-=speed*dt;if(t.sway)t.k=Math.max(.14,Math.min(.84,t.home+Math.sin(clock*2.2)*.14));const ty=t.k*H;g.put(t.el,t.x,ty+Math.sin(clock*2+t.x/60)*3);const gone=()=>{things.delete(t);t.el.remove()};
    if(t.x<-60){if(t.kind==='star-bit')streak=0;gone();continue}
    const near=Math.abs(t.x-cx)<tall*.3&&Math.abs(ty-cy)<tall*.5;
    if(near&&t.kind==='star-bit'){gone();streak++;best=Math.max(best,streak);chime(scale(Math.min(12,streak)),{decay:.4,gain:.08});g.burst(t.x,ty,'star',6,40);if(streak%5===0)g.say(streak+' estrellas seguidas');if(g.step()){for(const x of things)x.el.remove();return g.end(best,'¡Qué vista tan linda desde aquí arriba!')}}
    else if(near&&!t.hit){t.hit=true;slow=.9;streak=0;oops();g.pose('shake',620);g.burst(t.x,ty+14,'drop-bit',12,60);if(g.count){g.step(-Math.min(2,g.count));g.puff(cx,cy-20,'-2','yum')}g.say('¡Brr! La nube gruñona se llevó dos estrellas.')}
   }
  },true);
 },
 sheep(g){
  const list=[],tune=[392,392,440,392,523.25,493.88,392,392,440,392];g.add('fence','<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="#fff1dc" stroke="#8a7488" stroke-width="2.4" stroke-linejoin="round"><path d="M8 58V14l6-7 6 7v44ZM40 58V14l6-7 6 7v44Z"/><path d="M1 22h58v8H1Zm0 18h58v8H1Z"/></g></svg>');
  const drowsy=g.faces(art(g,{}),art(g,{tired:true}));g.cat.classList.add('lean');let wait=.2;
  const fence=()=>g.W*.52,floor=()=>g.H*.74;
  const jump=()=>{if(g.over)return;const n=list.find(l=>!l.jump&&!l.done&&l.x<g.W*.98);if(!n)return;n.jump=true;n.from=n.x;n.t=0};
  g.on(g.stage,'pointerdown',e=>{e.preventDefault();jump()});g.stage.tabIndex=0;g.on(g.stage,'keydown',e=>{if([' ','Enter'].includes(e.key)&&!e.repeat){e.preventDefault();jump()}});
  g.frame(dt=>{
   const W=g.W,size=Math.min(78,W*.2),pace=W*(.2-g.count*.006);wait-=dt;
   if(!g.over&&wait<=0&&list.filter(l=>!l.done).length<3){const el=g.add('lamb',lamb);el.style.width=size+'px';const last=Math.max(W,...list.filter(l=>!l.done).map(l=>l.x));list.push({el,x:Math.max(W+size,last+size*1.3),y:0,p:between(0,6)});wait=1.2}
   list.forEach((l,i)=>{
    const ahead=list.slice(0,i).filter(q=>!q.done&&!q.jump).at(-1);
    if(l.jump&&!l.done){l.t+=dt/1.15;const k=Math.min(1,l.t),to=fence()-size*1.1;l.x=l.from+(to-l.from)*k;l.y=-Math.sin(Math.PI*k)*g.H*.27;
     if(k>=1){l.done=true;l.y=0;const f=tune[g.count%tune.length];chime(f,{decay:1.9,gain:.09});chime(f/2,{decay:2.2,gain:.05});g.puff(fence(),g.H*.32,String(g.count+1),'zzz');g.pose('hop',420);
      g.stage.style.setProperty('--night',(g.count+1)/10);if(g.count>=5)drowsy(true);if(g.step()){g.cat.innerHTML=art(g,{},true);['z','Z','z','Z'].forEach((z,j)=>g.after(j*520,()=>g.puff(g.W*.3+j*9,g.H*.7,z,'zzz')));return g.end(0,'Diez ovejitas… dulces sueños.')}g.say(['Una','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve'][g.count-1]+'…')}}
    else if(l.done)l.x-=pace*1.1*dt;
    else{const stop=Math.max(fence()+size*.95,ahead?ahead.x+size*1.15:0);l.x=Math.max(stop,l.x-pace*1.6*dt);l.idle=l.x<=stop+1}
    l.p+=dt*9;l.el.classList.toggle('still',!!l.idle&&!l.jump);g.put(l.el,l.x,floor()+l.y+(l.idle||l.jump?0:Math.sin(l.p)*2),`scaleX(-1) rotate(${l.jump&&!l.done?Math.cos(Math.PI*l.t)*16:0}deg)`);
    if(l.x<-size)l.el.remove();
   });
   for(let i=list.length-1;i>=0;i--)if(!list[i].el.isConnected)list.splice(i,1);
  },true);
 },
 flower(g){
  const bloom=g.add('bloom',`<svg viewBox="0 0 200 200" aria-hidden="true">${petals}<circle cx="100" cy="100" r="20" fill="#ffd873" stroke="#e8b03f" stroke-width="2"/><g fill="#e8a83f"><circle cx="93" cy="96" r="2.4"/><circle cx="104" cy="93" r="2.4"/><circle cx="108" cy="104" r="2.4"/><circle cx="97" cy="107" r="2.4"/></g></svg>`),word=g.add('word'),bar=g.add('beat','<i></i><i></i><i></i><i></i>'),sound=purr();word.setAttribute('aria-live','polite');g.signal.addEventListener('abort',()=>sound.stop());sound.level(.35);
  g.stage.append(g.cat);g.cat.innerHTML=art(g,{},true);const STEP=['Inhala…','Sostén…','Exhala…','Descansa…'];let t=-2,round=0,hearts=0,said='';
  const tell=x=>{if(x!==said)word.textContent=said=x};tell('Acomódate junto a la flor');
  g.frame(dt=>{
   t+=dt;let k=0;
   if(t>=0){
    const r=Math.floor(t/16);if(r>round){round=r;chime(scale(r*2),{decay:1.6,gain:.06});g.burst(g.W/2,g.H*.4,'petal-bit',10,120);if(g.step()){tell('Floreciste');return g.end(hearts,'Cuatro respiraciones completas.')}}
    const p=t%16,i=Math.floor(p/4),q=p%4/4,e=(1-Math.cos(Math.PI*q))/2;k=[e,1,1-e,0][i];tell(STEP[i]);[...bar.children].forEach((x,j)=>x.style.setProperty('--on',j<i?1:j===i?q:0));
   }
   bloom.style.setProperty('--open',k);g.cat.style.scale=1+.035*k;
  });
  let awake=null;navigator.wakeLock?.request('screen').then(x=>{awake=x;if(g.signal.aborted)x.release()}).catch(()=>{});g.signal.addEventListener('abort',()=>awake?.release().catch(()=>{}));
  g.on(g.stage,'pointerdown',e=>{const [x,y]=g.at(e);hearts++;g.puff(x,y-10,icons.heart,'love h'+hearts%3);navigator.vibrate?.(12)});
 },
 pairs(g){
  const ALL=[['yarn','#f392ac'],['fish','#77bada'],['cup','#81b8ae'],['moon','#ffcd69'],['cactus','#7ab495'],['cake','#f7a8bb'],['bow','#fa93a9'],['rocket','#f0776c'],['house','#db9294'],['duck','#ffd572'],['guitar','#e39a5f'],['mushrooms','#ee7f78']];
  g.cat.remove();const board=g.add('board'),time=clock(g,40);let open=[],left=0,round=0,busy=true;
  const deal=()=>{
   round++;left=6;open=[];busy=false;board.innerHTML='';
   mix(mix(ALL).slice(0,6).flatMap(x=>[x,x])).forEach(([kind,color],i)=>{const b=document.createElement('button');b.type='button';b.className='card';b.setAttribute('aria-label','Carta '+(i+1));b.innerHTML=`<span class="turner"><i class="face">${icons.paw}</i><i class="front">${box(kind,color)}</i></span>`;board.append(b);const c={b,kind};g.on(b,'click',()=>turn(c,i))});
  };
  const turn=(c,i)=>{
   if(g.over||busy||open.length>1||open.includes(c)||c.done)return;c.b.classList.add('up');open.push(c);chime(scale(i%6),{decay:.2,gain:.06});
   if(open.length<2)return;const pair=open;
   if(pair[0].kind!==pair[1].kind)return g.after(750,()=>{pair.forEach(x=>x.b.classList.remove('up'));if(open===pair)open=[]});
   pair.forEach(x=>x.done=true);left--;const last=!left;busy=last;
   g.after(300,()=>{for(const {b} of pair){b.classList.add('match');const r=b.getBoundingClientRect(),h=g.stage.getBoundingClientRect();g.burst(r.left-h.left+r.width/2,r.top-h.top+r.height/2,'star',7,44)}pop(4+6-left);if(open===pair)open=[];if(g.over)return;g.step();time.more(Math.max(1,4-round));if(!last)return;time.more(Math.max(4,18-round*4));g.say('¡Tablero '+round+' completo! Vamos por otro.');g.after(750,deal)});
  };
  deal();g.frame(dt=>{if(time.tick(dt)){board.classList.add('done');g.end(g.count,'¡Se acabó el tiempo!')}});
 },
 fishing(g){
  const line=g.add('line'),hook=g.add('hook','<svg viewBox="0 0 24 34" aria-hidden="true"><path d="M12 1v18a6 6 0 1 1-9-5" fill="none" stroke="#f3e6d0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'),list=new Set();
  const time=clock(g,40);let a=0,t=0,swing=0,len=0,go=0,got=null,streak=0,wait=0;const from=()=>[g.W*.5,g.H*.3];
  const cast=e=>{e?.preventDefault?.();if(!g.over&&!go){go=1;chime(520,{to:260,decay:.2,gain:.05});g.pose('hop',420)}};g.on(g.stage,'pointerdown',cast);g.stage.tabIndex=0;g.on(g.stage,'keydown',e=>{if([' ','Enter'].includes(e.key)&&!e.repeat)cast(e)});
  const TYPES=[['star-bit',starBit,2,26],['fishy',`<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M33 16 46 5v22Z" fill="#f28d6b"/><ellipse cx="20" cy="16" rx="18" ry="11" fill="#ffb562"/><circle cx="10" cy="13" r="2.4" fill="#4b3936"/></svg>`,1,38],['fishy',`<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M33 16 46 5v22Z" fill="#7a9fce"/><ellipse cx="20" cy="16" rx="18" ry="11" fill="#a9d8f2"/><circle cx="10" cy="13" r="2.4" fill="#4b3936"/></svg>`,1,38],['boot','<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 3h16v18l11 6q5 8-2 9H8Z" fill="#a08474" stroke="#5d4a45" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 10h16" stroke="#5d4a45" stroke-width="2"/></svg>',0,34]];
  g.frame(dt=>{
   const W=g.W,H=g.H,[ox,oy]=from(),hard=Math.min(1,t/70);t+=dt;swing+=dt*(1.8+hard*1.3);wait-=dt;if(time.tick(dt)){for(const x of list)x.el.classList.add('bye');return g.end(g.count,'¡Se acabó el tiempo! El lago te espera.')}
   if(wait<=0&&list.size<7){wait=between(.4,1);const [kind,html,worth,size]=TYPES[Math.random()<.24?0:Math.random()<.2+hard*.25?3:1+Math.floor(Math.random()*2)],right=Math.random()<.5,el=g.add(kind+' swimmer',html);el.style.width=size+'px';list.add({kind,worth,el,right,x:right?-40:W+40,y:between(.52,.92)*H,v:between(.1,.22)*W*(1+hard),p:between(0,6)})}
   if(!go){a=Math.sin(swing)*1.05;len=H*.07}
   else{len+=(go>0?1:got?-.8:-1.3)*H*1.05*dt;const x=ox+Math.sin(a)*len,y=oy+Math.cos(a)*len;
    if(go>0){for(const f of list)if(Math.hypot(f.x-x,f.y-y)<30){got=f;go=-1;chime(700,{decay:.15,gain:.07});g.burst(x,y,'drop-bit',7,34);break}if(go>0&&(y>H*.97||x<4||x>W-4)){go=-1;streak=0}}
    else if(len<=H*.07){go=0;if(got){const f=got;got=null;f.el.remove();list.delete(f);if(!f.worth){streak=0;oops();time.more(-4);g.say('¡Una bota! Cuatro segundos menos.');g.puff(ox,oy,'-4 s','yum')}else{streak++;const won=f.worth*2-1+(streak>3?1:0);pop(Math.min(12,streak+f.worth));g.puff(ox,oy-6,'+'+won,'yum');g.burst(ox,oy,'star',8,50);if(f.worth>1)time.more(2.5-hard*1.5);if(streak>3)g.say('¡'+streak+' seguidos! Un punto extra.');g.step(won)}}}}
   const hx=ox+Math.sin(a)*len,hy=oy+Math.cos(a)*len;line.style.cssText=`left:${ox}px;top:${oy}px;height:${len}px;transform:rotate(${-a}rad)`;g.put(hook,hx,hy+8,`rotate(${-a}rad)`);g.watch(hx,hy,[ox,oy-30]);
   for(const f of list){if(f===got){f.x=hx;f.y=hy+14}else{f.x+=(f.right?1:-1)*f.v*dt;f.y+=Math.sin(t*2+f.p)*8*dt}g.put(f.el,f.x,f.y,`scaleX(${f.right?-1:1}) rotate(${f===got?-70:0}deg)`);if(f.x<-60||f.x>W+60){f.el.remove();list.delete(f)}}
  });
 },
 clouds(g){
  const list=[];let x=.5,to=.5,y=0,v=0,cam=0,high=0,keys=0,squash=0,top=0;
  const add=(i,px)=>{const kind=i%9===8?'gold':i>7&&Math.random()<Math.min(.45,.15+i*.005)?'grey':'',wide=Math.min(110,g.W*.3)*Math.max(.62,1-i*.007),el=g.add('nimbus '+kind,nimbus({gold:'#ffe08a',grey:'#b7bfd3'}[kind]||'#ffffff'));if(i)top+=Math.min(.235,.2+i*.0007);el.style.width=wide+'px';list.push({i,x:px??between(.16,.84),y:top,el,wide,kind,move:i>5&&Math.random()<Math.min(.7,.25+i*.008),pace:Math.min(2,.8+i*.014)})};
  add(0,.5);for(let i=1;i<8;i++)add(i);
  const aim=e=>to=Math.max(.06,Math.min(.94,g.at(e)[0]/g.W));g.on(g.stage,'pointerdown',e=>{g.stage.setPointerCapture(e.pointerId);aim(e)});g.on(g.stage,'pointermove',aim);
  const arrow=(e,down)=>{const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(d){e.preventDefault();keys=down?d:keys===d?0:keys}};g.on(document,'keydown',e=>arrow(e,true));g.on(document,'keyup',e=>arrow(e,false));
  const cheerful=g.faces(art(g,{face:'Bien'}),art(g,{face:'Genial'}));v=1.12;let t=0;
  g.frame(dt=>{
   const W=g.W,H=g.H,size=Math.min(88,W*.24);t+=dt;if(keys)to=Math.max(.06,Math.min(.94,to+keys*dt*1.3));x+=(to-x)*Math.min(1,dt*9);const was=y;v-=2.4*dt;y+=v*dt;
   for(const c of list){if(c.move)c.x=.5+Math.sin(t*c.pace+c.i)*.32;
    if(!g.over&&!c.gone&&v<0&&was>=c.y&&y<=c.y&&Math.abs(c.x-x)*W<c.wide*.5+size*.14){
     y=c.y;v=c.kind==='gold'?1.7:1.12;if(c.kind==='grey'){c.gone=true;c.el.classList.add('melt')}squash=1;g.burst(x*W,H*(.8-(c.y-cam)),'dust',6,34);
     if(c.i>high){const gain=c.i-high;high=c.i;chime(scale(Math.min(14,high%15)),{decay:.4,gain:.09});if(gain>1)g.say('¡'+gain+' nubes de un salto!');cheerful(true);g.after(300,()=>cheerful(false));g.step(gain)}else chime(240,{decay:.1,gain:.05});break}}
   cam+=(Math.max(0,y-.32)-cam>0?1:0)*(Math.max(0,y-.32)-cam)*Math.min(1,dt*6);
   if(!g.over&&y<cam-.24){if(high<3){y=cam-.24;v=1.45;g.say('¡Un viento amigo te devuelve arriba!');g.burst(x*W,H*.97,'dust',12,80)}else{oops();return g.end(g.count,'¡Caíste sobre algo blandito!')}}
   while(list.at(-1).y<cam+1.3)add(list.at(-1).i+1);
   for(let i=list.length-1;i>=0;i--){const c=list[i];g.put(c.el,c.x*W,H*(.86-(c.y-cam)));if(c.y<cam-.4){c.el.remove();list.splice(i,1)}}
   squash=Math.max(0,squash-dt*5);g.cat.style.width=size+'px';g.put(g.cat,x*W,H*(.8-(y-cam))-size*.32,`rotate(${Math.max(-14,Math.min(14,(to-x)*60))}deg) scale(${1+squash*.18},${1-squash*.2+(v>.4?.08:0)})`);
  },true);
 },
 clean(g){
  g.cat.classList.add('lean');const level=Math.max(2,grime(g.s)),where=g.stage.dataset.place,k=Math.max(g.W/400,g.H/281),dx=(g.W-400*k)/2,dy=g.H-281*k;
  const list=pieces(level,where).map(([,x,y,size,html])=>{const b=g.add('grime',`<svg viewBox="-2 -2 52 50" aria-hidden="true">${html}</svg>`,'button','Limpiar aquí'),w=Math.max(46,52*size*k);b.style.width=w+'px';const at={b,x:Math.max(w*.42,Math.min(g.W-w*.42,dx+(x+24*size)*k)),y:Math.max(w*.42,Math.min(g.H-w*.36,dy+(y+20*size)*k)),r:w*.62,left:1};b.style.left=at.x+'px';b.style.top=at.y+'px';return at});
  g.aim(list.length);const smile=g.faces(art(g,{face:'Bien',dirty:true}),art(g,{face:'Genial',dirty:true}));
  const tool=g.add('sponge','<svg viewBox="0 0 56 44" aria-hidden="true"><path d="M6 14Q4 6 14 6h30q8 0 8 9v16q0 8-9 8H13q-9 0-9-9Z" fill="#ffd86b" stroke="#8d6a3f" stroke-width="2.4"/><path d="M5 26q23 6 47 0v6q0 7-9 7H13q-9 0-8-8Z" fill="#7cc7a0" stroke="#8d6a3f" stroke-width="2"/><g fill="#e8b445"><circle cx="17" cy="14" r="2.6"/><circle cx="29" cy="18" r="2"/><circle cx="41" cy="13" r="2.6"/></g></svg>');tool.style.left='80%';tool.style.top='20%';let last=null;
  const rub=(d,n)=>{if(d.left<=0||g.over)return;d.left-=n;d.b.style.setProperty('--left',Math.max(0,d.left));if(Math.random()<.35)g.burst(d.x+between(-14,14),d.y,'suds',2,26);if(d.left>0)return;d.b.classList.add('gone');d.b.disabled=true;pop(g.count);g.burst(d.x,d.y,'star',8,52);g.puff(d.x,d.y,icons.spark,'shine');smile(true);g.after(500,()=>smile(false));if(g.count===4)g.faces(art(g,{face:'Bien'}),art(g,{face:'Genial'}));if(g.step()){g.stage.classList.add('sparkling');g.pose('hop',420);for(let i=0;i<7;i++)g.after(i*130,()=>g.puff(between(.1,.9)*g.W,between(.2,.8)*g.H,icons.spark,'shine'));g.end(0,'¡Rechinando de limpio!')}};
  const move=([x,y])=>{tool.style.left=x+'px';tool.style.top=y+'px'};
  g.on(g.stage,'pointerdown',e=>{g.stage.setPointerCapture(e.pointerId);last=g.at(e);move(last);for(const d of list)if(Math.hypot(last[0]-d.x,last[1]-d.y)<d.r)rub(d,.2)});
  g.on(g.stage,'pointermove',e=>{if(!last)return;const p=g.at(e),far=Math.hypot(p[0]-last[0],p[1]-last[1]);move(p);for(const d of list)if(Math.hypot(p[0]-d.x,p[1]-d.y)<d.r)rub(d,far/150);last=p});
  for(const x of ['pointerup','pointercancel'])g.on(g.stage,x,()=>last=null);list.forEach(d=>g.on(d.b,'click',e=>{if(!e.detail)rub(d,.34)}));
 }
};
// Dibujo de cada juego para su menú.
const POSTER={
 pet:'<circle cx="60" cy="44" r="32" fill="#fff" opacity=".45"/><circle cx="60" cy="44" r="21" fill="#fff" opacity=".6"/><path d="M60 62C36 44 42 28 60 38c18-10 24 6 0 24Z" fill="#f58fa8"/>',
 drink:'<path d="M44 20h32l-4 44q0 5-6 5H54q-6 0-6-5Z" fill="#fff" opacity=".8"/><path d="M46 38q7-4 14 0t14 0l-2 26q0 4-5 4H53q-5 0-5-4Z" fill="#6fbfe0"/>',
 eat:'<g transform="translate(38 14)"><path d="M33 16 46 5v22Z" fill="#4a8fb3"/><ellipse cx="20" cy="16" rx="18" ry="11" fill="#7bbcd8"/><circle cx="10" cy="13" r="2.4" fill="#4b3936"/></g><g transform="translate(26 46) scale(.8)"><path d="M33 16 46 5v22Z" fill="#e39a2d"/><ellipse cx="20" cy="16" rx="18" ry="11" fill="#ffd35c"/><circle cx="10" cy="13" r="2.4" fill="#4b3936"/></g>',
 play:`<svg x="34" y="18" width="52" height="52" viewBox="0 0 48 48">${object('yarn','#f392ac')}</svg>`,brush:`<svg x="38" y="12" width="46" height="60" viewBox="0 0 48 60">${comb('#ffb3c4')}</svg>`,
 bath:'<g fill="#fff" fill-opacity=".55" stroke="#fff" stroke-width="2"><circle cx="46" cy="50" r="18"/><circle cx="74" cy="34" r="14"/><circle cx="78" cy="64" r="9"/></g>',
 walk:'<path d="M0 66h120v22H0Z" fill="#93c178"/><ellipse cx="82" cy="70" rx="20" ry="5" fill="#5fa9d3"/><g fill="#fff6df" stroke="#c0793f" stroke-width="2"><ellipse cx="42" cy="44" rx="10" ry="8"/><circle cx="30" cy="35" r="4"/><circle cx="38" cy="27" r="4"/><circle cx="47" cy="27" r="4"/><circle cx="55" cy="35" r="4"/></g>',
 sleep:'<rect width="120" height="88" fill="#5d5a92"/><path d="M36 26l14 22 22-8 16 20" stroke="#dfe8ff" stroke-width="1.5" fill="none"/><g fill="#fff6b0"><circle cx="36" cy="26" r="5"/><circle cx="50" cy="48" r="5"/><circle cx="72" cy="40" r="5"/><circle cx="88" cy="60" r="5"/></g>',
 flower:`<svg x="24" y="6" width="74" height="76" viewBox="0 0 200 200">${petals}<circle cx="100" cy="100" r="20" fill="#ffd873"/></svg>`,
 colors:COLORS.map(([,c,k],i)=>`<g transform="translate(${[34,64,84,52][i]} ${[30,24,52,60][i]})"><circle r="15" fill="${c}" fill-opacity=".8" stroke="#fff" stroke-width="2"/><g transform="translate(-8 -8) scale(.67)" fill="#fff">${MARK[k]}</g></g>`).join(''),
 pipes:'<g fill="none"><path d="M88 0V26Q88 42 72 42H54Q38 42 38 58V88" stroke="#6b8fa6" stroke-width="20"/><path d="M88 0V26Q88 42 72 42H54Q38 42 38 58V88" stroke="#cfe2ec" stroke-width="15"/><path d="M88 0V26Q88 42 72 42H54Q38 42 38 58V88" stroke="#5fb3e6" stroke-width="8"/></g>',
 mice:`<ellipse cx="60" cy="68" rx="30" ry="9" fill="#a8743f"/><svg x="38" y="24" width="44" height="44" viewBox="0 0 48 48">${object('mouse','#b9b3c4')}</svg><path d="M30 68q30 16 60 0v20H30Z" fill="#ffd98a"/>`,
 pancakes:`${[66,56,46,36].map((y,i)=>`<svg x="${26+[0,3,-2,1][i]}" y="${y-6}" width="68" height="22" viewBox="0 0 100 32"><g stroke="#8d5b44" stroke-width="1.6">${flake('#f3c98d','#c98a55')}</g></svg>`).join('')}<path d="M54 24l10-3 8 4-9 5Z" fill="#ffe07a" stroke="#8d5b44"/>`,
 sheep:`<rect width="120" height="88" fill="#55568f"/><path d="M0 66q60-14 120 0v22H0Z" fill="#7b86ad"/><svg x="30" y="20" width="60" height="48" viewBox="0 0 70 56">${lamb.replace(/<\/?svg[^>]*>/g,'')}</svg>`,
 rhythm:['#f78fae','#8fc3e8','#ffd06b','#9ccf9a'].map((c,i)=>`<svg x="${10+i*26}" y="${i%2?12:24}" width="26" height="52" viewBox="0 0 48 60">${comb(c)}</svg>`).join(''),
 balloon:'<path d="M60 8q24 1 23 24-1 16-16 28H53Q38 48 37 32 36 9 60 8Z" fill="#f59a92"/><path d="M60 8q12 3 11 25-1 16-7 27h-8q-6-11-7-27Q48 11 60 8Z" fill="#fff1dc"/><path d="M52 66h16l-2 12H54Z" fill="#e0b184"/><path d="M53 60l1 6m13-6-1 6" stroke="#8d6a5e"/>',
 pairs:`<g stroke="#fff" stroke-width="3"><rect x="20" y="18" width="36" height="50" rx="7" fill="#f3b69a"/><rect x="64" y="18" width="36" height="50" rx="7" fill="#fffaf0"/></g><svg x="68" y="29" width="28" height="28" viewBox="0 0 48 48">${object('cake','#f7a8bb')}</svg><path d="M38 52C26 43 29 35 38 40c9-5 12 3 0 12Z" fill="#fff"/>`,
 fishing:'<rect width="120" height="88" fill="#3b4585"/><path d="M0 42h120v46H0Z" fill="#5d7fc4"/><path d="M60 0V54" stroke="#f3e6d0" stroke-width="2"/><path d="M60 54a6 6 0 1 1-8-4" stroke="#f3e6d0" stroke-width="3" fill="none"/><path d="M88 54l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1Z" fill="#ffd451"/><g transform="translate(14 60) scale(.7)"><path d="M33 16 46 5v22Z" fill="#f28d6b"/><ellipse cx="20" cy="16" rx="18" ry="11" fill="#ffb562"/></g>',
 clouds:puff(16,54,1.3)+puff(66,34,1.3)+puff(26,14,1.2)+'<path d="M62 56q10-26 24-24" stroke="#fff" stroke-width="3" stroke-dasharray="3 6" fill="none" stroke-linecap="round"/>'
};
const TINT={pet:'#e6d3f0',drink:'#cfe9f5',eat:'#f8d9e1',play:'#dfe9da',brush:'#ffdccf',bath:'#a5d8e8',walk:'#b8e3f0',sleep:'#5d5a92'};
export const poster=(id,color)=>`<svg class="poster" viewBox="0 0 120 88" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="88" fill="${color||extras[id]?.color||TINT[id]}"/>${POSTER[id]}</svg>`;
const CARES=[['drink','Agua'],['eat','Comida'],['play','Juego'],['brush','Peinado'],['bath','Baño'],['walk','Paseo'],['sleep','Dormir'],['pet','Mimos y respiración'],['','Solo por jugar']];
// El menú donde se consiguen los juegos y se elige cuál acompaña cada cuidado.
export function arcadeMenu(s,base,lock,{care=null,esc=String}={}){
 const card=x=>{
  const free=!x.cost,own=free||hasGame(s,x.id),on=x.care&&chosen(s,x.care)===x.id,far=!own&&s.coins<x.cost,best=x.best&&s.games?.[x.id]?.best;
  return `<li class="${on?'on':''} ${own?'':'closed'}">${poster(x.id,x.color)}<div><b>${x.title}</b><small>${x.text||x.guide}</small>${best?`<small class="mark">${byRecord(x.id)?'Tu récord':'Tu mejor marca'}: ${best} ${x.best}</small>`:''}</div>
  <div class="pick-game">${own?`${x.care?`<button data-action="game-pick" data-id="${x.id}" aria-pressed="${!!on}" ${lock}>${on?icons.check+' Elegido':'Elegir'}</button>`:''}<button class="go" data-action="game-play" data-id="${x.id}" ${lock}>Jugar</button>`:`<button class="buy" data-action="game-buy" data-id="${x.id}" ${far?'disabled':lock} aria-label="Canjear ${x.title} por ${x.cost} huellitas">${far?icons.lock:icons.paw} ${x.cost} huellitas</button>`}</div></li>`;
 };
 return `<div class="arcade"><p class="eyebrow">LA CASITA DE ${esc(s.pet.name.toUpperCase())}</p><div class="panel-title"><h2>${care?'Elige el juego':'Sala de juegos'}</h2><span class="pill">${icons.paw} ${s.coins} huellitas</span></div>
 <p>${care?'El elegido se abre cada vez que toques este cuidado.':'Consigue nuevas formas de jugar y elige cuál acompaña cada cuidado.'}</p>
 ${CARES.filter(([k])=>care===null||k===care).map(([k,name])=>`<section><h3>${name}</h3>${k?'':'<p class="muted">Rompe tu récord y gana ${RECORD} huellitas, una vez al día en cada juego.</p>'}<ul>${[...(k?[{id:k,...base[k],care:k}]:[]),...GAMES.filter(x=>x.care===k)].map(card).join('')}</ul></section>`).join('')}
 ${care?`<button class="secondary" data-action="arcade">${icons.gift} Ver todos los juegos</button>`:''}</div>`;
}
export const ticket=(s,x,esc)=>`<div class="ticket"><p class="eyebrow">¡JUEGO NUEVO!</p><h2>${x.title}</h2><div class="unwrap"><span class="rays"></span>${poster(x.id,x.color)}<span class="fan">${kittenArt(s.pet.color,s.equipped,false,{face:'Genial',arms:true})}</span></div><p>${x.text} ${x.care?esc(s.pet.name)+' ya lo eligió para este cuidado.':esc(s.pet.name)+' ya quiere estrenarlo.'}</p>
 <div class="turn-actions"><button class="primary" data-action="game-play" data-id="${x.id}">¡Estrenarlo!</button><button class="secondary" data-action="arcade">Volver a la sala de juegos</button></div></div>`;
