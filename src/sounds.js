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
