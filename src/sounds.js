// Maullidos reales. El ánimo del minino depende de los cuidados que ya recibió hoy.
// Créditos y licencias en src/sounds/CREDITOS.md.
const list=(name,n)=>Array.from({length:n},(_,i)=>`sounds/${name}-${String(i+1).padStart(2,'0')}.mp3`);
export const VOICES={
 pide:list('pide',20),
 juega:[...list('juega',22),'meow.wav'],
 feliz:list('feliz',20),
 ronroneo:list('ronroneo',4)
};
let context;
export function audio(){
 const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
 if(!Context)return null;
 context??=new Context();
 if(context.state!=='running')context.resume().catch(()=>{});
 return context;
}
export const cares=d=>Object.entries(d?.care||{}).filter(([k,v])=>v===true&&k!=='asleep').length;
export const voice=d=>d?.care?.asleep?'ronroneo':cares(d)<3?'pide':cares(d)<6?'juega':'feliz';
// Baraja cada grupo: ningún sonido se repite hasta que hayan sonado todos.
const decks={},last={};
export function draw(name,random=Math.random){
 if(!decks[name]?.length){
  const deck=[...VOICES[name]];
  for(let i=deck.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  if(deck.at(-1)===last[name])deck.reverse();
  decks[name]=deck;
 }
 return last[name]=decks[name].pop();
}
const buffers=new Map(),ahead={};
function load(ctx,path){
 if(!buffers.has(path)){
  const job=fetch(new URL(path,import.meta.url)).then(r=>{if(!r.ok)throw Error('Sonido no disponible');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b));
  job.catch(()=>buffers.delete(path));buffers.set(path,job);
 }
 return buffers.get(path);
}
let playing=null;
async function play(ctx,name,when=0,gain=.6){
 const path=ahead[name]||draw(name);ahead[name]=draw(name);
 load(ctx,ahead[name]).catch(()=>{});
 const buffer=await load(ctx,path);
 const source=ctx.createBufferSource(),volume=ctx.createGain();
 source.buffer=buffer;volume.gain.value=gain;
 if(name!=='ronroneo')source.playbackRate.value=.96+Math.random()*.1;
 source.connect(volume).connect(ctx.destination);source.start(ctx.currentTime+when);
 return {source,volume,length:buffer.duration};
}
export async function meow(d){
 const ctx=audio();if(!ctx)return;
 const name=voice(d);
 try{
  const old=playing;playing=null;
  if(old)for(const p of old){p.volume.gain.setTargetAtTime(0,ctx.currentTime,.04);p.source.stop(ctx.currentTime+.25)}
  const first=await play(ctx,name);playing=[first];
  // Cuando está bien cuidado, a veces termina ronroneando.
  if(name==='feliz'&&Math.random()<.5)playing?.push(await play(ctx,'ronroneo',first.length,.5));
 }catch{/* sin conexión el minino solo se mueve */}
}
// Sonidos de los minijuegos.
export const scale=i=>523.25*2**([0,2,4,7,9][i%5]/12+Math.min(2,Math.floor(i/5)));
export function chime(freq=660,{type='sine',gain=.11,decay=.3,when=0,to}={}){
 const ctx=audio();if(!ctx)return;
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+when;
 o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+decay*.6);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.008);g.gain.setTargetAtTime(0,t+.02,decay/3);
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+decay*2.2);
}
export const pop=(i=0)=>{chime(380+i*30,{to:900+i*50,decay:.09,gain:.13});chime(scale(i),{gain:.06,decay:.4,when:.03})};
export const oops=()=>chime(330,{type:'triangle',to:190,decay:.35,gain:.09});
export const cheer=()=>[0,2,4,5].forEach((n,i)=>chime(scale(n),{when:i*.11,decay:.7,gain:.1}));
export function pouring(){
 const ctx=audio();if(!ctx)return {tone(){},stop(){}};
 const b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
 s.buffer=b;s.loop=true;f.type='bandpass';f.Q.value=2.5;f.frequency.value=500;g.gain.setValueAtTime(0,ctx.currentTime);g.gain.setTargetAtTime(.16,ctx.currentTime,.04);
 s.connect(f).connect(g).connect(ctx.destination);s.start();
 return {tone:level=>f.frequency.setTargetAtTime(500+level*1300,ctx.currentTime,.05),stop(){g.gain.setTargetAtTime(0,ctx.currentTime,.05);s.stop(ctx.currentTime+.4)}};
}
// Ronroneo continuo: encadena las grabaciones con un fundido para que no se note el corte.
export function purr(){
 const ctx=audio();if(!ctx)return {level(){},stop(){}};
 const out=ctx.createGain(),fade=.4;out.gain.value=0;out.connect(ctx.destination);
 let live=true,i=Math.floor(Math.random()*4),at=0,timer;
 async function next(){
  try{
   const buffer=await load(ctx,VOICES.ronroneo[i++%4]);if(!live)return;
   at=Math.max(at,ctx.currentTime+.05);
   const s=ctx.createBufferSource(),g=ctx.createGain(),end=at+buffer.duration;
   s.buffer=buffer;s.connect(g).connect(out);
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(1,at+fade);g.gain.setValueAtTime(1,end-fade);g.gain.linearRampToValueAtTime(0,end);
   s.start(at);at=end-fade;timer=setTimeout(next,Math.max(0,(at-ctx.currentTime-1)*1000));
  }catch{/* sin conexión no hay ronroneo, el juego sigue */}
 }
 next();
 return {level:v=>out.gain.setTargetAtTime(v,ctx.currentTime,.25),stop(){live=false;clearTimeout(timer);out.gain.setTargetAtTime(0,ctx.currentTime,.3);setTimeout(()=>out.disconnect(),2500)}};
}
