// Vitrina: cada objeto en grande, con el minino disfrutándolo. Tocarlo lo hace reaccionar.
import {icons} from './icons.js?v=126';
import {kittenArt,kittenFace} from './kittens.js?v=126';
import {object} from './objects.js?v=126';
import {interior,landscape} from './furniture.js?v=126';
import {scene} from './places.js?v=126';
import {phase,PHASES} from './sky.js?v=126';
import {available,slots,placeOf,PLACES,placedIn} from './treasures.js?v=126';
import {chime,scale,cheer} from './sounds.js?v=126';
import {clock} from './needs.js?v=126';
const any=list=>list[Math.floor(Math.random()*list.length)],between=(a,b)=>a+Math.random()*(b-a);
// Movimiento del objeto, partículas, movimiento del minino, notas y lo que se lee.
const FX={
 bow:['','heart','twirl',[0,2,4],['¡Mírame, qué elegancia!','Este lazo me queda de maravilla.']],
 scarf:['','heart','hop',[0,3],['Listo para la aventura.','Un toque de color para hoy.']],
 crown:['','star','twirl',[0,2,4,7],['Reverencia, por favor.','Hoy la realeza eres tú.']],
 cap:['','star','nod',[2,4],['¿Pintamos algo juntos?','Très chic.']],
 pearls:['','star','nod',[4,7],['Brillo tranquilo, como el tuyo.']],
 wreath:['','petal','twirl',[0,2,4],['Huelo a primavera.']],
 witch:['','star','twirl',[5,3,7],['¡Abracadabra! Un deseo para ti.','Un poquito de magia para este día.']],
 party:['','confetti','hop',[0,2,4,5],['¡Hoy celebramos que existes!']],
 chef:['','steam','nod',[0,1,2],['El menú de hoy: pescadito y abrazos.']],
 halo:['','star','float',[7,9],['Yo no fui. Bueno, tal vez.']],
 berry:['','heart','hop',[0,4],['Dulce por fuera y por dentro.']],
 glasses:['','star','nod',[2,3],['Ahora sí veo tus avances de cerca.']],
 bell:['','note','hop',[7,9,7],['¡Tilín, tilín! Aquí estoy.']],
 knit:['','snow','nod',[0,2],['Calentito para esperarte.']],
 yarn:['roll','heart','chase',[0,2,4],['¡Es mío, es mío!','Otra vuelta más.']],
 fish:['wiggle','bubble','chase',[3,1],['Este no se escapa.']],
 car:['drive','dust','chase',[0,0,2],['¡Brum, brum! Destino: tus sueños.']],
 duck:['bounce','bubble','hop',[6,4],['¡Cuac!','Mi mejor amigo del baño.']],
 bear:['bounce','heart','hug',[0,2],['Un abrazo de felpa para ti.']],
 mouse:['dash','dust','chase',[7,8,9],['¡Casi lo atrapo!']],
 feather:['wave','petal','hop',[4,5,7],['¡Más alto, más alto!']],
 bunny:['bounce','heart','hug',[0,4],['Dormimos la siesta juntos.']],
 butterfly:['fly','star','chase',[4,7,9],['Qué suave vuela.']],
 train:['drive','steam','chase',[5,5],['¡Chu, chuu! Próxima estación: descanso.']],
 rocket:['launch','star','hop',[0,2,4,5,7],['Tres, dos, uno… ¡a la luna!']],
 bowl:['nudge','crumb','eat',[1,1],['¡Ñam! Gracias por cuidarme.','¿Y tú, ya comiste?']],
 fishbowl:['nudge','crumb','eat',[1,2],['Mi platito favorito.']],
 ramen:['nudge','steam','eat',[0,1,2],['Calentito y rico. Come con calma.']],
 sushi:['nudge','crumb','eat',[2,4],['Uno para ti y uno para mí.']],
 cake:['nudge','confetti','eat',[0,2,4,5],['¡Pide un deseo!']],
 plant:['sway','petal','nod',[0,2],['Crece despacito, como tus metas.']],
 cactus:['sway','heart','nod',[3],['Se abraza con la mirada.']],
 bed:['','zzz','',[0],['Shhh… cinco minutitos más.','Descansar también cuenta.']],
 moon:['glow','star','nod',[4,2,0],['La luna te cuida esta noche.']],
 house:['bounce','heart','inside',[0,2],['¡Cucú! ¿Me encontraste?','Aquí siempre hay lugar para ti.']],
 tower:['sway','star','peek',[2,4,7],['Desde aquí arriba todo se ve posible.']],
 tent:['sway','star','inside',[0,4],['Adentro hay cuentos y galletas.']],
 guitar:['strum','note','sway',[0,2,4,5],['Esta canción es para ti.']],
 aquarium:['bubble','bubble','nod',[3,5,3],['Solo miro, lo prometo.']],
 tree:['glow','star','hop',[0,2,4,7],['Una lucecita por cada logro tuyo.']],
 telescope:['glow','star','nod',[7,9],['Una estrella fugaz. ¡Pide un deseo!']],
 books:['bounce','star','nod',[0,1],['Un capítulo más y a descansar.','Cada página cuenta.']],
 flowers:['sway','petal','nod',[2,4],['Las elegí pensando en ti.']],
 cup:['nudge','steam','nod',[0,2],['Una pausa calentita.']],
 globe:['turn','star','nod',[0,2,4],['Hoy soñamos con Lisboa.','Hoy soñamos con Kioto.','Hoy soñamos con Florencia.','Hoy soñamos con Río de Janeiro.','Hoy soñamos con París.']],
 clock:['ring','note','hop',[7,5,7,5],[]],
 frame:['bounce','heart','hug',[0,4],['¡Ese soy yo!']],
 lamp:['glow','star','nod',[4],['Luz suave para leer un ratito.']],
 camera:['bounce','','hop',[8],['¡Sonríe! Esta foto quedó preciosa.']],
 candle:['glow','star','nod',[2],['Respira hondo y huele la vainilla.']],
 teapot:['pour','steam','nod',[0,2,3],['¿Una tacita? Con cuidado, está caliente.']],
 snowglobe:['shake','snow','hop',[4,5,7,9],['¡Está nevando!']],
 cupgold:['bounce','confetti','hop',[0,2,4,5],['Esta copa es por todo lo que has logrado.']],
 radio:['strum','note','sway',[0,4,2,5],['Suena nuestra canción.']],
 crystal:['glow','star','nod',[4,7,9],['Guarda la luz de tus mejores días.']],
 ship:['sway','bubble','nod',[0,3],['Rumbo a donde quieras llegar.']],
 hills:['','petal','nod',[0,2],['Qué bonito día para respirar.']],sunset:['','star','nod',[4,2,0],['El sol también descansa.']],
 rain:['','drop','nod',[3,1,0],['Lluvia afuera, calorcito adentro.']],night:['','star','nod',[4,7],['La luna dejó un camino en el mar.']],
 snow:['','snow','nod',[4,5],['Un copito para ti.']],aurora:['','star','nod',[0,4,7],['El cielo también baila.']],
 beach:['','bubble','nod',[0,2],['¿Escuchas las olas?']],city:['','star','nod',[2,4,7],['Bonsoir, París.']],
 sakura:['','petal','nod',[0,2,4],['Los cerezos florecen a su tiempo. Tú también.']],space:['','star','float',[7,4,9],['Tan lejos como quieras soñar.']],
 roofs:['','star','nod',[0,4],['Mi primo vive en ese tejado.']],whale:['','bubble','float',[3,0,4],['Las ballenas también sueñan despiertas.']],canopy:['','star','nod',[1,1,3],['¡Uuh, uuh! Buenas noches, señor búho.']],fair:['','confetti','hop',[0,2,4,5],['¿Damos otra vuelta?']],
 fruittree:['sway','petal','hop',[0,2],['Uno para ti y otro para la merienda.']],blossomtree:['sway','petal','twirl',[0,2,4],['Llueven pétalos para ti.']],willow:['sway','petal','nod',[3,1],['Guarda todos tus secretos.']],treehouse:['nudge','star','peek',[2,4,7],['¿Cuál es la contraseña? ¡Miau!']],
 tulips:['sway','petal','nod',[2,4],['Una por cada paso de hoy.']],sunflowers:['sway','petal','hop',[0,4],['Siempre buscan la luz, como tú.']],lavender:['sway','petal','nod',[1,3],['Huele a calma.']],mushrooms:['bounce','star','hop',[5,7],['Aquí vive un duende muy ordenado.']],
 pond:['nudge','bubble','chase',[3,1],['Los peces y yo tenemos un trato.']],fountain:['bubble','drop','hop',[4,2,4],['¡Agua fresquita para todos!']],well:['sway','star','peek',[0,4,7],['Pide un deseo. Yo guardo el secreto.']],birdbath:['nudge','note','nod',[7,9,7],['¡Pío, pío! Hoy hay concierto.']],
 swing:['strum','star','hop',[0,4,0],['¡Más alto, más alto!']],slide:['nudge','confetti','hop',[7,4,2,0],['¡Yujuuu!']],hammock:['','zzz','',[0],['Cinco minutitos mirando el cielo.']],picnic:['nudge','crumb','eat',[0,2],['Traje galletas. Quedan dos. Bueno, una.']],
 bookcase:['nudge','star','nod',[0,1],['Hoy leemos el que tú elijas.']],piano:['strum','note','sway',[0,2,4,2,0],['Una melodía solo para ti.']],dollhouse:['bounce','star','peek',[2,4],['¡Hay un minino chiquitito adentro!']],easel:['nudge','petal','nod',[0,2,4],['Te pinté un atardecer.']],
 armchair:['','zzz','',[0],['Calentito y con cojín.']],fireplace:['glow','star','sway',[0,2],['Chispas, mantita y tú.']],desk:['nudge','star','nod',[2,4],['Aquí nacen las buenas ideas.']],reading:['','zzz','',[0],['Un cuento más y me duermo.']],
 bulbsline:['glow','star','hop',[4,7],['¡Que se enciendan!']],lanternsline:['sway','star','twirl',[0,4,7],['Cada farol lleva un deseo.']],flagsline:['sway','confetti','hop',[0,2,4,5],['Todos los días son fiesta contigo.']],starsline:['glow','star','float',[4,7,9],['Bajamos el cielo un poquito.']],moonsline:['glow','star','nod',[4,2],['Cuatro lunas para una noche tranquila.']],ivyline:['sway','petal','nod',[0,3],['Creció sin prisa y mira qué linda.']]
};
Object.assign(FX,{
 dkwood:['strum','note','sway',[0,2,4],['Un clásico nunca falla.']],dkcase:['strum','note','twirl',[0,4,2],['Música para llevar a todas partes.']],
 dkberry:['bounce','heart','sway',[2,4,5],['Suena dulcecito.']],dkcloud:['sway','note','float',[4,7],['Esponjosa y afinada.']],
 dkflower:['turn','petal','twirl',[0,2,4,5],['Cada pétalo es una nota.']],dkcat:['wiggle','note','sway',[0,2,4,2],['¡Miau en la mezcla!']],
 dkradio:['shake','note','hop',[0,0,3,0],['¡Súbele, súbele!']],dkcake:['bounce','confetti','hop',[0,0,1,0,3,2],['¿Se escucha o se come?']],
 dkhorn:['strum','note','nod',[0,2,4,7],['Así sonaban los domingos de antes.']],dkmoon:['sway','star','float',[7,4,0],['Una serenata solo para ti.']],
 dkjuke:['glow','star','twirl',[0,4,5,7],['¿Qué canción pedimos?']],dkufo:['fly','star','peek',[9,7,4,2],['Música de otro planeta.']]
});
const HOME={wall:['','star','hop',[0,2],['¡La casita estrena vestido!']],floor:['','star','twirl',[0,1],['Patitas felices en piso nuevo.']],rug:['','heart','roll',[0,2],['Suavecito para rodar.']]};
HOME.mat=HOME.rug;
const fx=i=>FX[i.kind]&&!['wall','floor','rug','mat'].includes(i.slot)?FX[i.kind]:HOME[i.slot]||['bounce','star','hop',[0,2],['¡Qué bonito!']];
const GLOW=['lamp','candle','moon','tree','crystal','telescope','bulbsline','lanternsline','starsline','moonsline','fireplace'];
const scenery=i=>i.slot==='window'||i.slot==='vista'?'view':['wall','floor','rug','mat'].includes(i.slot)?'home':i.slot==='accessory'?'wear':i.slot==='bowl'?'meal':['bed','hammock','armchair','reading'].includes(i.kind)?'nap':['house','tent','tower','treehouse'].includes(i.kind)||i.kind.endsWith('line')?'den':'side';
export function showcase(s,i,{lock='',esc=String,fresh=false}={}){
 const owned=s.owned.includes(i.id),on=!!placedIn(s,i),live=on&&!fresh,scene0=scenery(i),kind=!live&&['meal','nap','den'].includes(scene0)?'side':scene0,worn=kind==='wear',spot=!worn,deck=i.slot==='deck';
 const look={...s.equipped,...(worn?{accessory:i.id}:{})},cat=kittenArt(s.pet.color,look,kind==='nap',kind==='nap'?{}:{face:'Bien'});
 const placed={...s,owned:[...s.owned,i.id],equipped:{...s.equipped,[i.slot]:i.id}},where=placeOf(i.slot),room=()=>(where==='home'?interior(placed):scene(placed,where)).replace('<svg ','<svg preserveAspectRatio="xMidYMax slice" ');
 return `<div class="vitrina" data-item="${i.id}"><p class="eyebrow">${fresh?'¡YA ES TUYO!':slots[i.slot].toUpperCase()}</p><h2>${esc(i.name)}</h2>
 <${live?'button type="button"':'div'} class="show ${kind} ${live?i.kind:'quiet'}" style="--tint:${i.color}" ${live?`aria-label="Jugar con ${esc(i.name)}"`:''}>
 ${kind==='view'?`<span class="scenery"><svg viewBox="0 0 100 77" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${landscape(i)}</svg></span><span class="sill"></span>`:kind==='home'?`<span class="scenery camera-${i.slot}">${room()}</span>`:`<span class="rays"></span><span class="halo"></span><span class="base"></span>`}
 ${['view','home','wear'].includes(kind)?'':`<span class="piece"><svg viewBox="0 0 48 48" aria-hidden="true">${object(i.kind,i.color)}</svg>${i.kind==='frame'?`<i class="portrait">${kittenFace(s.pet.color,'Genial')}</i>`:''}</span>`}
 <span class="show-cat actor">${cat}</span></${live?'button':'div'}>
 <p class="say" role="status">${fresh?deck?'Ya está en la casita. Tócalo allí para elegir un disco.':spot?'Ya está en la casita. Tócalo allí y descubre su sorpresa.':'¡Le queda perfecto! Ábrelo de nuevo en la tienda para ver su sorpresa.':!owned?deck?'La misma música, con otro estilo para tu casita.':'Guarda una sorpresa que solo se descubre en tu casita.':!live?worn?'Pónselo para ver su sorpresa.':'Colócalo en la casita para ver su sorpresa.':kind==='view'?'Tócala para verla a otra hora.':'Tócalo para ver qué pasa.'}</p>
 <div class="turn-actions"><button class="primary" data-action="${fresh?spot?'visit':'close':owned?'equip':'buy'}" data-id="${i.id}" ${owned||available(s,i)?lock:'disabled'}>${fresh?spot?'Verlo en la casita':'¡Qué lindo!':owned?on?worn?'Quitárselo':'Quitar de la casita':worn?'Ponérselo':'Colocar en la casita':'Canjear · '+i.cost+' huellitas'}</button>
 <button class="secondary" data-action="market" data-id="${i.slot}">${icons.shop} Ver más: ${slots[i.slot]}</button></div></div>`;
}
const T=(x,y=0,more='')=>({transform:`translate(${x}%,${y}%) ${more}`});
const MOVES={
 bounce:[T(0),T(0,-22,'scale(.95,1.07)'),T(0,0,'scale(1.09,.9)'),T(0)],roll:[T(0),T(-75,-8,'rotate(-260deg)'),T(-20,0,'rotate(-90deg)'),T(0)],wiggle:[T(0),T(-20,-14,'rotate(-18deg)'),T(8,-8,'rotate(16deg)'),T(-8,0,'rotate(-10deg)'),T(0)],
 drive:[T(0),T(8),T(-105,0,'rotate(-2deg)'),T(-100),T(0)],dash:[T(0),T(-70,6),T(-20,-6,'scaleX(-1)'),T(30,0,'scaleX(-1)'),T(0)],wave:[T(0,0,'rotate(0)'),T(-18,-12,'rotate(-28deg)'),T(8,-4,'rotate(14deg)'),T(-14,-10,'rotate(-22deg)'),T(0)],
 fly:[T(0),T(-40,-46,'rotate(-12deg) scaleX(.6)'),T(-90,-30,'scaleX(1)'),T(-50,-62,'rotate(10deg) scaleX(.6)'),T(0)],launch:[{...T(0),opacity:1},T(-2,4,'rotate(-2deg)'),T(2,4,'rotate(2deg)'),{transform:'translate(0,-185%)',opacity:1,offset:.58},{transform:'translate(0,-190%)',opacity:0,offset:.62},{transform:'translate(0,-190%)',opacity:1,offset:.66},T(0)],
 nudge:[T(0),T(-4,0,'rotate(-3deg)'),T(4,0,'rotate(3deg)'),T(-3,0,'rotate(-2deg)'),T(0)],sway:[T(0),T(0,0,'rotate(-9deg)'),T(0,0,'rotate(7deg)'),T(0,0,'rotate(-4deg)'),T(0)],glow:[T(0),T(0,-3,'scale(1.08)'),T(0)],
 strum:[T(0),T(0,-4,'rotate(-6deg)'),T(0,0,'rotate(5deg)'),T(0,-4,'rotate(-6deg)'),T(0,0,'rotate(5deg)'),T(0)],bubble:[T(0),T(0,-3,'scale(1.03)'),T(0)],turn:[T(0,0,'rotateY(0)'),T(0,0,'rotateY(360deg)')],
 ring:[0,-9,9,-9,9,-7,7,0].map(a=>T(0,0,`rotate(${a}deg)`)),shake:[0,-14,12,-12,10,-6,0].map(a=>T(a/2,-6,`rotate(${a}deg)`)),pour:[T(0),T(-10,-16,'rotate(-28deg)'),T(-10,-16,'rotate(-30deg)'),T(0)]
};
const CAT={
 inside:[T(0),{transform:'translate(0,0) scale(.15)',opacity:0,offset:.25},{transform:'translate(0,0) scale(.15)',opacity:0,offset:.5},T(0,-10,'scale(1.12)'),T(0)],
 hop:[T(0),T(0,-20,'scale(.95,1.07)'),T(0,0,'scale(1.08,.9)'),T(0)],twirl:[T(0,0,'scaleX(1)'),T(0,-10,'scaleX(-1)'),T(0,-10,'scaleX(1)'),T(0,0,'scaleX(-1)'),T(0,0,'scaleX(1)')],nod:[T(0),T(0,2,'rotate(-5deg)'),T(0,0,'rotate(5deg)'),T(0)],
 chase:[T(0),T(-5,3,'scale(1.08,.88)'),T(38,-16,'rotate(8deg)'),T(28,0,'scale(1.08,.9)'),T(0)],hug:[T(0),T(26,-4,'rotate(7deg)'),T(26,-2,'rotate(4deg)'),T(0)],eat:[T(0),T(0,9,'rotate(4deg)'),T(0,3),T(0,9,'rotate(-4deg)'),T(0,3),T(0)],
 float:[T(0),T(0,-14),T(0)],sway:[T(0),T(-4,0,'rotate(-7deg)'),T(4,0,'rotate(7deg)'),T(-4,0,'rotate(-7deg)'),T(0)],roll:[T(0),T(30,0,'rotate(180deg)'),T(0,0,'rotate(360deg)')],peek:[T(0),T(0,46),T(0,46),T(0,-12),T(0)]
};
const DRAWN={heart:'<path d="M12 21C-3 11 4 1 12 8c8-7 15 3 0 13Z" fill="#f58fa8"/>',star:'<path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#ffd873"/>',note:'<path d="M9 19V5l11-3v13" fill="none" stroke="#a7628f" stroke-width="2.4"/><ellipse cx="6" cy="19" rx="4" ry="3" fill="#a7628f"/><ellipse cx="17" cy="16" rx="4" ry="3" fill="#a7628f"/>',petal:'<path d="M12 2Q24 10 12 22Q0 10 12 2Z" fill="#f9b4c6"/>',drop:'<path d="M12 2Q22 15 12 21Q2 15 12 2Z" fill="#8fd0ea"/>',crumb:'<circle cx="12" cy="12" r="6" fill="#c98a5e"/>',zzz:'<path d="M5 5h13L6 19h13" fill="none" stroke="#8f86b8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'};
const PAPER=['#f58fa8','#ffd873','#9ed3ec','#b5dbb2','#c9b0ea'];
const FALLING=['snow','petal','confetti','drop'],RISING=['steam','bubble','zzz','note'];
// Al estrenar algo se celebra, sin contar todavía lo que hace.
function welcome(stage){
 cheer();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 stage.querySelector('.show-cat').animate(CAT.hop,{duration:900,iterations:2,easing:'ease-in-out'});
 for(let k=0;k<34;k++){const b=document.createElement('span');b.className='mote confetti';b.style.background=any(PAPER);const x=between(0,stage.clientWidth);stage.append(b);b.animate([{transform:`translate(${x}px,-16px)`},{transform:`translate(${x+between(-50,50)}px,${stage.clientHeight+20}px) rotate(${between(-500,500)}deg)`}],{duration:between(1300,2600),delay:k*45,easing:'linear',fill:'both'}).finished.then(()=>b.remove(),()=>{})}
}
export function startShowcase(el,s,i,{fresh=false}={}){
 if(!el.querySelector('button.show')){if(fresh)welcome(el.querySelector('.show'));return}
 const stage=el.querySelector('.show'),piece=stage.querySelector('.piece'),cat=stage.querySelector('.show-cat'),say=el.querySelector('.say'),[move,bits,mood,tune,words]=fx(i),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let hour=phase();
 const nap=stage.classList.contains('nap');let last='',back;
 const spray=n=>{
  if(still||!bits)return;const W=stage.clientWidth,H=stage.clientHeight,home=(piece||cat).getBoundingClientRect(),box=stage.getBoundingClientRect(),ox=home.left-box.left+home.width/2,oy=home.top-box.top+home.height*(RISING.includes(bits)?.2:.45);
  for(let k=0;k<n;k++){
   const b=document.createElement('span');b.className='mote '+bits;if(DRAWN[bits])b.innerHTML=`<svg viewBox="0 0 24 24">${DRAWN[bits]}</svg>`;if(bits==='confetti')b.style.background=any(PAPER);
   const fall=FALLING.includes(bits),rise=RISING.includes(bits),x=fall?between(0,W):ox+between(-18,18),y=fall?-16:oy,a=Math.PI*2*k/n+between(-.3,.3),far=between(.3,.55)*W;
   const to=fall?[x+between(-40,40),H+20]:rise?[x+between(-46,46),y-between(.3,.6)*H]:[x+Math.cos(a)*far,y+Math.sin(a)*far*.7];stage.append(b);
   b.animate([{transform:`translate(${x}px,${y}px) scale(.3)`,opacity:0},{opacity:1,offset:.2},{transform:`translate(${to[0]}px,${to[1]}px) scale(${between(.7,1.2)}) rotate(${between(-160,160)}deg)`,opacity:fall?.9:0}],{duration:between(1000,1900)*(fall?1.3:1),delay:k*(fall||rise?70:8),easing:fall?'linear':'cubic-bezier(.2,.7,.4,1)',fill:'both'}).finished.then(()=>b.remove(),()=>{});
  }
 };
 const act=loud=>{
  if(!el.isConnected)return;
  const opt={duration:move==='launch'?1900:1150,easing:'ease-in-out'};
  if(!still){if(piece&&MOVES[move])piece.animate(MOVES[move],opt);if(CAT[mood])cat.animate(CAT[mood],{duration:mood==='peek'?1700:1050,easing:'ease-in-out'})}
  if(GLOW.includes(i.kind)&&loud)stage.classList.toggle('dark');
  if(stage.classList.contains('home')&&loud)stage.classList.toggle('near');
  if(i.kind==='camera'&&loud){stage.classList.remove('flash');void stage.offsetWidth;stage.classList.add('flash');stage.querySelector('.polaroid')?.remove();const p=document.createElement('span');p.className='polaroid';p.innerHTML=kittenFace(s.pet.color,any(['Genial','Bien']));stage.append(p);setTimeout(()=>p.remove(),2600)}
  if(!nap){cat.innerHTML=kittenArt(s.pet.color,{...s.equipped,...(i.slot==='accessory'?{accessory:i.id}:{})},false,{face:'Genial'});cat.classList.toggle('munch',mood==='eat');clearTimeout(back);back=setTimeout(()=>{if(!cat.isConnected)return;cat.classList.remove('munch');cat.innerHTML=kittenArt(s.pet.color,{...s.equipped,...(i.slot==='accessory'?{accessory:i.id}:{})},false,{face:'Bien'})},1700)}
  spray(FALLING.includes(bits)?22:RISING.includes(bits)?7:12);
  if(!loud)return;
  if(bits==='confetti')cheer();else tune.forEach((n,k)=>chime(scale(n),{when:k*.13,decay:.6,gain:.08}));
  const now=new Date(),list=i.kind==='clock'?['Son las '+clock(now.getHours()+':'+now.getMinutes())+'. Un buen momento para ti.']:words;
  // Cada toque en una ventana adelanta el día: amanecer, mañana, tarde, atardecer y noche.
  if(stage.classList.contains('view')){const all=Object.keys(PHASES);hour=all[(all.indexOf(hour)+1)%5];stage.querySelector('.scenery svg').innerHTML=landscape(i,hour);say.textContent=PHASES[hour]+'. '+any(words);return}
  let text=any(list);if(list.length>1)while(text===last)text=any(list);last=text;say.textContent=text;
 };
 stage.addEventListener('click',()=>act(true));setTimeout(()=>act(false),480);
}
