// Minijuegos de cuidado. Ninguno se pierde: los tropiezos solo reinician la racha.
import {icons} from './icons.js?v=080';
import {kittenArt} from './kittens.js?v=080';
import {toys} from './careicons.js?v=080';
import {object} from './furniture.js?v=080';
import {chime,pop,oops,cheer,purr,pouring,scale} from './sounds.js?v=080';

export const games={
 pet:{title:'Mimos y respiración',guide:'Acaricia a tu minino mientras respiras con su ronroneo.',goal:3,unit:'respiraciones',best:'corazones'},
 drink:{title:'Agua fresquita',guide:'Mantén presionado para servir y suelta justo en la línea.',goal:3,unit:'vasos',best:'vasos perfectos'},
 eat:{title:'Lluvia de pescaditos',guide:'Mueve a tu minino para atrapar pescaditos. ¡Cuidado con los calcetines!',goal:12,unit:'pescaditos',best:'pescaditos seguidos'},
 play:{title:'Atrapa el ovillo',guide:'Toca el ovillo para que tu minino salte. Cada vez se escapa más rápido.',goal:10,unit:'saltos',best:'saltos seguidos'},
 brush:{title:'Adiós, nudos',guide:'Pasa el cepillo de lado a lado sobre cada nudo hasta soltarlo.',goal:7,unit:'nudos',best:'nudos en una pasada'},
 bath:{title:'Fiesta de burbujas',guide:'Revienta burbujas rápido para hacer racha. Las doradas valen tres.',goal:20,unit:'burbujas',best:'burbujas seguidas'},
 walk:{title:'Carrera por el parque',guide:'Toca para saltar los charcos y juntar huellitas. Dos toques, doble salto.',goal:15,unit:'huellas',best:'huellas seguidas'},
 sleep:{title:'Luciérnagas de cuna',guide:'Toca las luciérnagas: cada una canta una nota y se vuelve estrella.',goal:9,unit:'estrellas',best:''}
};
const fish=(body,fin)=>`<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M33 16 46 5v22Z" fill="${fin}"/><ellipse cx="20" cy="16" rx="18" ry="11" fill="${body}"/><path d="M20 6q6 10 0 20" stroke="${fin}" stroke-width="2.5" fill="none"/><circle cx="10" cy="13" r="2.4" fill="#4b3936"/></svg>`;
const sock='<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M11 3h17v21l9 8q4 8-6 9-10 0-20-12Z" fill="#c3aedb" stroke="#755a90" stroke-width="2" stroke-linejoin="round"/><path d="M11 9h17M11 15h17" stroke="#fff" stroke-width="3"/></svg>';
const knot='<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#8a4f3c" stroke-width="3.4" stroke-linecap="round"><path d="M8 30q-2-22 16-20t12 20q-8 10-18 2t4-16q12-4 12 8M6 18l-4-7m38 4 6-6M14 40l-5 6m24-5 5 6"/></svg>';
const puddle='<svg viewBox="0 0 80 22" aria-hidden="true"><ellipse cx="40" cy="12" rx="39" ry="9" fill="#5fa9d3"/><ellipse cx="32" cy="9" rx="17" ry="3" fill="#c9ecfb"/></svg>';
const yarn=`<svg viewBox="0 0 48 48" aria-hidden="true">${object('yarn','#f392ac')}</svg>`;
const pawPrint='<svg viewBox="0 0 40 40" aria-hidden="true" fill="#fff6df" stroke="#c0793f" stroke-width="2"><ellipse cx="20" cy="26" rx="10" ry="8"/><circle cx="8" cy="17" r="4"/><circle cx="16" cy="9" r="4"/><circle cx="25" cy="9" r="4"/><circle cx="33" cy="17" r="4"/></svg>';
const glass='<div class="water"></div><div class="mark"></div>';

export function playground(s,kind){
 const x=games[kind],n=s.games?.[kind]?.best;
 return `<div class="game" data-game="${kind}"><p class="eyebrow">UN RATITO JUNTOS</p><h2>${x.title}</h2><p>${x.guide}</p>
 <div class="stage ${kind}" tabindex="-1"><div class="actor">${kittenArt(s.pet.color,s.equipped,false,{...(kind==='sleep'?{}:{face:'Bien'}),messy:kind==='brush',dirty:kind==='bath'})}</div></div>
 <progress max="${x.goal}" value="0" aria-label="Avance"></progress>
 <p class="counter"><b data-count>0 de ${x.goal} ${x.unit}</b><span data-hint aria-live="polite">${x.best&&n?'Tu mejor marca: '+n+' '+x.best:''}</span></p>
 ${kind==='drink'?'<button type="button" class="primary pour">Mantén para servir</button>':kind==='walk'?'<button type="button" class="primary jump">Saltar</button>':''}
 <button class="secondary" data-action="quick-care" data-id="${kind}">Hacer el cuidado sin jugar</button></div>`;
}
const mix=list=>list.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const between=(a,b)=>a+Math.random()*(b-a);
const ease=x=>(1-Math.cos(Math.PI*x))/2;

export function startGame(el,s,finish){
 const kind=el.dataset.game,rules=games[kind],stage=el.querySelector('.stage'),off=new AbortController(),signal=off.signal,timers=new Set();
 let count=0,over=false;
 const stop=()=>{if(signal.aborted)return;off.abort();timers.forEach(clearTimeout)};
 const g={el,s,stage,signal,stop,
  cat:el.querySelector('.actor'),
  get over(){return over},get count(){return count},
  get W(){return stage.clientWidth},get H(){return stage.clientHeight},
  on:(target,name,run,more)=>target.addEventListener(name,run,{signal,...more}),
  after(ms,run){const id=setTimeout(()=>{timers.delete(id);run()},ms);timers.add(id)},
  add(name,html='',tag='div',label){const x=document.createElement(tag);x.className=name;x.innerHTML=html;if(tag==='button'){x.type='button';x.setAttribute('aria-label',label)}stage.append(x);return x},
  put(x,left,top,more=''){x.style.transform=`translate(${left}px,${top}px) translate(-50%,-50%) ${more}`},
  at(e){const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},
  say(text){el.querySelector('[data-hint]').textContent=text},
  puff(x,y,html,name=''){const p=g.add('puff '+name,`<i>${html}</i>`);g.put(p,x,y);g.after(1100,()=>p.remove())},
  step(n=1){count=Math.min(rules.goal,count+n);el.querySelector('progress').value=count;el.querySelector('[data-count]').textContent=`${count} de ${rules.goal} ${rules.unit}`;return count>=rules.goal},
  frame(run){let last=performance.now();const loop=now=>{if(signal.aborted)return;if(!el.isConnected)return stop();const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(!over)run(dt);requestAnimationFrame(loop)};requestAnimationFrame(loop)},
  end(score,text){if(over)return;over=true;stage.classList.add('happy');g.say(text);if(kind!=='sleep'&&kind!=='pet')cheer();g.after(kind==='sleep'?2600:1300,()=>{stop();finish(kind,score)})}
 };
 g.on(el.closest('dialog'),'close',stop);
 rounds[kind](g);
 return stop;
}
const heart=icons.heart;
const rounds={
 pet(g){
  const ring=g.add('ring'),word=g.add('word'),sound=purr();word.setAttribute('aria-live','polite');
  g.signal.addEventListener('abort',()=>sound.stop());
  g.stage.append(g.cat);g.cat.innerHTML=kittenArt(g.s.pet.color,g.s.equipped,true);
  const IN=4,OUT=6;let t=-2.2,round=0,hearts=0,touch=0,last=null,spoken='';
  const tell=x=>{if(x!==spoken)word.textContent=spoken=x};tell('Acomódate… vamos a respirar');
  g.frame(dt=>{
   t+=dt;touch=Math.max(0,touch-dt);let k=0;
   if(t>=0){
    const r=Math.floor(t/(IN+OUT));
    if(r>round){round=r;chime(scale(r),{decay:1.4,gain:.06});if(g.step()){tell('Qué rico respirar juntos');return g.end(hearts,'Tres respiraciones completas.')}}
    const p=t%(IN+OUT),inhale=p<IN;k=inhale?ease(p/IN):1-ease((p-IN)/OUT);tell(inhale?'Inhala…':'Exhala…');
   }
   ring.style.transform=`translate(-50%,-50%) scale(${.55+.45*k})`;
   g.cat.style.scale=1+.045*k;sound.level(.3+.3*k+(touch?.35:0));
  });
  const love=(x,y)=>{hearts++;touch=1.2;g.puff(x+between(-14,14),y-10,heart,'love h'+hearts%3);navigator.vibrate?.(12)};
  g.on(g.stage,'pointerdown',e=>{g.stage.setPointerCapture(e.pointerId);last=g.at(e);love(...last)});
  g.on(g.stage,'pointermove',e=>{if(!last)return;const p=g.at(e);if(Math.hypot(p[0]-last[0],p[1]-last[1])>24){last=p;love(...p)}});
  for(const x of ['pointerup','pointercancel'])g.on(g.stage,x,()=>last=null);
  g.stage.tabIndex=0;g.stage.setAttribute('aria-label','Acariciar');g.on(g.stage,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();love(g.W/2,g.H*.5)}});
 },
 brush(g){
  const spots=mix([[33,38],[50,28],[67,38],[40,54],[60,54],[50,70],[36,76],[64,77],[72,58],[29,58]]).slice(0,games.brush.goal);
  let free=0,best=0,last=null;
  const knots=spots.map(([x,y])=>{const b=g.add('knot',knot,'button','Nudo');b.style.left=x+'%';b.style.top=y+'%';return {x,y,b,left:1}});
  const comb=g.add('comb',toys.brush);comb.style.left='84%';comb.style.top='24%';
  const rub=(k,amount)=>{
   if(k.left<=0||g.over)return;
   k.left-=amount;k.b.style.setProperty('--left',Math.max(0,k.left));
   if(Math.random()<.3)g.puff(k.x/100*g.W+between(-20,20),k.y/100*g.H,'','fluff');
   if(k.left>0)return;
   const next=k.b.matches(':focus')?knots.find(x=>x.left>0):null;k.b.classList.add('gone');k.b.disabled=true;next?.b.focus();free++;best=Math.max(best,free);pop(g.count);g.puff(k.x/100*g.W,k.y/100*g.H,icons.spark,'shine');
   if(free>1)g.say(free+' en una sola pasada, ¡qué suave!');
   if(g.count===2)g.cat.innerHTML=kittenArt(g.s.pet.color,g.s.equipped,false,{face:'Genial'});
   if(g.step())g.end(best,'¡Quedó suavecito y brillante!');
  };
  g.on(g.stage,'pointerdown',e=>{g.stage.setPointerCapture(e.pointerId);last=g.at(e);free=0;move(last)});
  const move=([x,y])=>{comb.style.left=x+'px';comb.style.top=y+'px'};
  g.on(g.stage,'pointermove',e=>{
   if(!last)return;const p=g.at(e),d=Math.hypot(p[0]-last[0],p[1]-last[1]);move(p);
   for(const k of knots)if(Math.hypot(p[0]-k.x/100*g.W,p[1]-k.y/100*g.H)<g.W*.12)rub(k,d/170);
   last=p;
  });
  for(const x of ['pointerup','pointercancel'])g.on(g.stage,x,()=>last=null);
  knots.forEach(k=>g.on(k.b,'click',e=>{if(!e.detail)rub(k,.34)}));
 },
 bath(g){
  g.add('tub');const foam=Array.from({length:7},(_,i)=>{const f=g.add('foam');f.style.left=26+i*8+'%';f.style.top=60+(i%2)*3+'%';return f});
  const list=new Set();let wait=0,streak=0,best=0,clock=0,lastPop=-9;
  const burst=b=>{
   if(!list.delete(b)||g.over)return;
   streak=clock-lastPop<1.5?streak+1:1;lastPop=clock;best=Math.max(best,streak);pop(Math.min(12,streak));
   g.puff(b.x,b.y,b.gold?'+3':streak>2?'x'+streak:'','splash'+(b.gold?' gold':''));b.el.remove();
   if(streak>2)g.say('¡Racha de '+streak+'!');
   const done=g.step(b.gold?3:1);
   foam.forEach((f,i)=>f.classList.toggle('gone',i<g.count/games.bath.goal*7));
   if(g.count>=8)g.cat.innerHTML=kittenArt(g.s.pet.color,g.s.equipped,false,{face:'Genial'});
   if(done){for(const x of list)x.el.remove();g.end(best,'¡Limpiecito y con olor a flores!')}
  };
  g.frame(dt=>{
   clock+=dt;wait-=dt;
   if(wait<=0&&list.size<11){
    wait=between(.28,.6);const gold=Math.random()<.12,size=gold?46:between(44,70);
    const el=g.add('bubble'+(gold?' gold':''),'','button','Burbuja'),b={el,gold,x0:between(.1,.9)*g.W,y:g.H+size/2,size,v:between(.22,.36)*g.H*(gold?1.35:1),p:between(0,6)};
    el.style.width=el.style.height=size+'px';list.add(b);
    g.on(el,'pointerdown',()=>burst(b));g.on(el,'click',e=>{if(!e.detail)burst(b)});
   }
   for(const b of list){b.y-=b.v*dt;b.x=b.x0+Math.sin(clock*1.7+b.p)*14;g.put(b.el,b.x,b.y);if(b.y<-b.size){b.el.remove();list.delete(b)}}
  });
 },
 walk(g){
  const jump=g.el.querySelector('.jump'),things=new Set();let y=0,v=0,air=0,wait=.8,far=0,streak=0,best=0,slow=0,clock=0;
  const leap=()=>{if(g.over||air>=2)return;air++;v=-1.42*g.H;chime(420+air*120,{to:760+air*120,decay:.14,gain:.07})};
  g.on(g.stage,'pointerdown',e=>{e.preventDefault();leap()});g.on(jump,'pointerdown',e=>{e.preventDefault();leap()});g.on(jump,'click',e=>{if(!e.detail)leap()});
  g.on(document,'keydown',e=>{if([' ','ArrowUp'].includes(e.key)&&!e.repeat&&!e.target.closest?.('button')){e.preventDefault();leap()}});
  const spawn=(name,html,x,h)=>{const el=g.add(name,html);things.add({name,el,x,h})};
  g.frame(dt=>{
   const W=g.W,H=g.H,floor=H*.8,speed=W*(.5+g.count*.016)*(slow>0?.4:1);slow=Math.max(0,slow-dt);clock+=dt;far+=speed*dt;
   g.stage.style.setProperty('--far',-far+'px');g.stage.style.setProperty('--hills',-far*.35+'px');
   if(air||v){v+=3.1*H*dt;y=Math.min(0,y+v*dt);if(y>=0&&v>0){y=0;v=0;air=0}}
   const cx=W*.22,size=Math.min(96,W*.25);
   g.cat.style.width=size+'px';g.put(g.cat,cx,floor-size*.38+y,`rotate(${air?-9:Math.sin(clock*17)*3}deg)`);
   wait-=dt;
   if(wait<=0){
    const x=W+50,kindOf=Math.random();wait=between(1.15,1.6);
    if(kindOf<.55){spawn('puddle',puddle,x,0);[-34,0,34].forEach((d,i)=>spawn('print',pawPrint,x+d,i===1?.4:.33))}
    else if(kindOf<.8)[0,38,76].forEach(d=>spawn('print',pawPrint,x+d,.09));
    else [0,38].forEach(d=>spawn('print',pawPrint,x+d,.56));
   }
   for(const t of things){
    t.x-=speed*dt;const ty=t.name==='puddle'?floor+H*.03:floor-t.h*H;g.put(t.el,t.x,ty);
    const drop=()=>{things.delete(t);t.el.remove()};
    if(t.x<-60){if(t.name==='print')streak=0;drop();continue}
    if(t.name==='print'&&Math.abs(t.x-cx)<size*.42&&Math.abs(ty-(floor-size*.38+y))<size*.5){
     drop();streak++;best=Math.max(best,streak);chime(scale(Math.min(12,streak)),{decay:.35,gain:.08});g.puff(cx+20,ty,icons.spark,'shine');
     if(streak&&streak%5===0)g.say(streak+' huellas seguidas');
     if(g.step()){for(const x of things)x.el.remove();return g.end(best,'¡Qué paseo tan bonito!')}
    }else if(t.name==='puddle'&&!t.hit&&y>-H*.04&&Math.abs(t.x-cx)<size*.4){
     t.hit=true;slow=.8;streak=0;oops();g.say('¡Splash! Patitas mojadas.');g.puff(cx,floor,'','splash');
    }
   }
  });
 },
 sleep(g){
  // Primeras notas de la Canción de cuna de Brahms.
  const tune=[440,440,523.25,440,440,523.25,440,523.25,698.46],ending=[659.26,587.33,587.33,523.25];
  const sky=[[35,31],[37,7],[45,17],[55,17],[63,7],[65,31],[57,43],[43,43],[50,31]];let clock=0,n=0;
  const lines=g.add('lines',`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${sky.slice(0,8).map(p=>p.join(' ')).join('L')}Z"/></svg>`);
  const moon=g.add('luna',toys.sleep,'button','Dar las buenas noches');moon.disabled=true;
  const flies=sky.map((_,i)=>{const b=g.add('fly','<i></i>','button','Luciérnaga');return {b,x:between(.14,.86),y:between(.18,.82),a:between(.05,.12),w:between(.5,1.1),p:i*1.7}});
  const sing=(f,gain=.09)=>{chime(f,{decay:1.8,gain});chime(f*2,{decay:1,gain:gain*.25})};
  const light=f=>{
   if(f.star||g.over)return;f.star=true;f.b.disabled=true;f.b.classList.add('star');sing(tune[n]);
   const [x,y]=sky[n++];f.b.style.transition='transform 1.1s cubic-bezier(.3,.8,.4,1)';g.put(f.b,x/100*g.W,y/100*g.H);
   g.stage.style.setProperty('--night',n/9);
   if(g.step()){lines.classList.add('on');moon.disabled=false;moon.classList.add('ready');g.say('¡Un gatito de estrellas! Toca la luna para dormir.');moon.focus({preventScroll:true})}
  };
  flies.forEach(f=>{g.on(f.b,'pointerdown',()=>light(f));g.on(f.b,'click',()=>light(f))});
  g.on(moon,'click',()=>{ending.forEach((f,i)=>g.after(i*380,()=>sing(f)));g.cat.innerHTML=kittenArt(g.s.pet.color,g.s.equipped,true);g.end(0,'Shhh… dulces sueños.')});
  g.frame(dt=>{clock+=dt;for(const f of flies)if(!f.star)g.put(f.b,(f.x+Math.sin(clock*f.w+f.p)*f.a)*g.W,(f.y+Math.cos(clock*f.w*1.3+f.p)*f.a)*g.H)});
 },
 play(g){
  const trail=g.add('trail','<svg aria-hidden="true"><polyline/></svg>').querySelector('polyline'),ball=g.add('ball',yarn,'button','Ovillo');
  let x=g.W*.72,y=g.H*.35,a=between(2,4),streak=0,best=0,spin=0,home=0;const path=[];
  const cat=(px,py)=>{g.cat.style.transform=`translate(${px}px,${py}px) translate(-50%,-50%)`};cat(g.W*.3,g.H*.7);
  const pounce=(px,py,hit)=>{
   if(g.over)return;cat(px,py);home=.55;
   if(!hit){streak=0;g.say('¡Casi! Salta otra vez.');return}
   streak++;best=Math.max(best,streak);pop(Math.min(12,g.count));g.puff(px,py-20,heart,'love h'+streak%3);if(streak>2)g.say('¡'+streak+' saltos seguidos!');
   if(g.step())return g.end(best,'¡Campeón de los ovillos!');
   a=Math.atan2(g.H/2-py,g.W/2-px)+between(-1,1);
  };
  g.on(g.stage,'pointerdown',e=>{const p=g.at(e);pounce(...(Math.hypot(p[0]-x,p[1]-y)<46?[x,y,true]:[...p,false]))});
  g.on(ball,'click',e=>{if(!e.detail)pounce(x,y,true)});
  g.frame(dt=>{
   const W=g.W,H=g.H,r=24,v=W*(.42+g.count*.055);x+=Math.cos(a)*v*dt;y+=Math.sin(a)*v*dt;spin+=v*dt*2;
   if(x<r||x>W-r){a=Math.PI-a;x=Math.max(r,Math.min(W-r,x))}
   if(y<r||y>H-r){a=-a;y=Math.max(r,Math.min(H-r,y))}
   g.put(ball,x,y,`rotate(${spin}deg)`);path.push(x.toFixed(0)+','+y.toFixed(0));if(path.length>34)path.shift();trail.setAttribute('points',path.join(' '));
   if(home>0&&(home-=dt)<=0)cat(W*.5+(W*.5-x)*.4,H*.72);
  });
 },
 eat(g){
  const list=new Set();let x=g.W/2,to=x,wait=.3,streak=0,best=0,keys=0,shake=0;
  const aim=e=>to=g.at(e)[0];g.on(g.stage,'pointerdown',e=>{g.stage.setPointerCapture(e.pointerId);aim(e)});g.on(g.stage,'pointermove',aim);
  const arrow=(e,down)=>{const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(d){e.preventDefault();keys=down?d:keys===d?0:keys}};
  g.on(document,'keydown',e=>arrow(e,true));g.on(document,'keyup',e=>arrow(e,false));
  g.frame(dt=>{
   const W=g.W,H=g.H,floor=H*.76;if(keys)to=x+keys*60;
   to=Math.max(W*.1,Math.min(W*.9,to));x+=(to-x)*Math.min(1,dt*13);shake=Math.max(0,shake-dt);
   g.put(g.cat,x,floor,`rotate(${shake?Math.sin(shake*50)*8:Math.max(-12,Math.min(12,(to-x)*.12))}deg)`);
   wait-=dt;
   if(wait<=0){
    wait=between(.55,.95)-g.count*.015;const r=Math.random(),type=r<.1?'gold':r<.28&&![...list].some(i=>i.type==='sock')?'sock':'fish';
    list.add({type,el:g.add('drop '+type,type==='sock'?sock:type==='gold'?fish('#ffd35c','#e39a2d'):fish('#7bbcd8','#4a8fb3')),x:between(.1,.9)*W,y:-20,v:between(.4,.55)*H*(1+g.count*.03),p:between(0,6)});
   }
   for(const i of list){
    i.y+=i.v*dt;g.put(i.el,i.x,i.y,`rotate(${Math.sin(i.y/30+i.p)*18}deg)`);const drop=()=>{list.delete(i);i.el.remove()};
    if(i.y>H+25){if(i.type!=='sock')streak=0;drop();continue}
    if(i.y>floor-H*.2&&i.y<floor+H*.1&&Math.abs(i.x-x)<W*.13){
     drop();
     if(i.type==='sock'){streak=0;shake=.5;oops();g.say('¡Puaj, un calcetín!');continue}
     streak++;best=Math.max(best,streak);pop(Math.min(12,streak));g.puff(x,floor-H*.22,i.type==='gold'?'+2':'¡Ñam!','yum');
     if(g.step(i.type==='gold'?2:1)){for(const z of list)z.el.remove();return g.end(best,'¡Barriguita llena, minino contento!')}
    }
   }
  });
 },
 drink(g){
  const cup=g.add('glass',glass),stream=g.add('stream'),water=cup.querySelector('.water'),mark=cup.querySelector('.mark'),button=g.el.querySelector('.pour');
  let level=0,goal=0,hold=null,rest=false,perfect=0,rate=.4;
  const next=()=>{level=0;rest=false;goal=between(.45,.86);rate=.34+g.count*.13;mark.style.bottom=goal*100+'%';show()};
  const show=()=>water.style.height=Math.min(100,level*100)+'%';
  const start=e=>{if(rest||g.over||hold)return;e.preventDefault();hold=pouring();stream.classList.add('on')};
  const end=()=>{
   if(!hold)return;hold.stop();hold=null;stream.classList.remove('on');const d=level-goal;
   if(d<-.06)return g.say('Un poquito más…');
   rest=true;
   if(d>.06){oops();g.puff(g.W*.66,g.H*.4,'','splash');g.say('¡Ups, se pasó! Tu minino se ríe. Otra vez.');return g.after(700,next)}
   const great=Math.abs(d)<=.025;if(great)perfect++;pop(great?8:3);g.say(great?'¡Perfecto, justo en la línea!':'¡Muy bien!');
   g.cat.classList.add('sip');g.after(350,()=>{water.style.height='8%'});g.after(1000,()=>g.cat.classList.remove('sip'));
   if(g.step())return g.after(700,()=>g.end(perfect,'¡Glu, glu! Qué fresquita.'));
   g.after(1150,next);
  };
  for(const t of [g.stage,button])g.on(t,'pointerdown',start);
  for(const x of ['pointerup','pointercancel','blur'])g.on(window,x,end);
  g.on(button,'keydown',e=>{if([' ','Enter'].includes(e.key)&&!e.repeat)start(e)});g.on(button,'keyup',e=>{if([' ','Enter'].includes(e.key))end()});
  g.on(g.stage,'contextmenu',e=>e.preventDefault());g.on(button,'contextmenu',e=>e.preventDefault());
  g.signal.addEventListener('abort',()=>hold?.stop());
  g.frame(dt=>{if(!hold)return;level+=rate*dt;hold.tone(level);show();if(level>=1)end()});
  next();
 }
};
