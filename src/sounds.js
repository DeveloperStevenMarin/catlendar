// Maullidos reales. El ánimo del minino depende de los cuidados que ya recibió hoy.
// Créditos y licencias en src/sounds/CREDITOS.md.
const list=(name,n)=>Array.from({length:n},(_,i)=>`sounds/${name}-${String(i+1).padStart(2,'0')}.mp3`);
export const VOICES={
 pide:list('pide',20),
 juega:[...list('juega',22),'meow.wav'],
 feliz:list('feliz',20)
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
 source.playbackRate.value=.96+Math.random()*.1;
 source.connect(volume).connect(ctx.destination);source.start(ctx.currentTime+when);
 return {source,volume,length:buffer.duration};
}
export async function meow(d){
 const ctx=audio();if(!ctx)return;
 const name=voice(d);
 try{
  const old=playing;playing=null;
  if(old)for(const p of old){p.volume.gain.setTargetAtTime(0,ctx.currentTime,.04);p.source.stop(ctx.currentTime+.25)}
  if(name==='ronroneo')return soothe(9);
  const first=await play(ctx,name);playing=[first];
  // Cuando está bien cuidado, a veces termina ronroneando.
  if(name==='feliz'&&Math.random()<.5)soothe(first.length+7,first.length*.7);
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
// Ronroneo continuo, hecho en el navegador: unas 25 vibraciones graves por segundo sobre una respiración lenta.
// El ciclo dura un número exacto de vibraciones, así se repite sin cortes ni cambios bruscos.
export function purrWave(rate,seconds=8){
 const n=Math.round(rate*seconds),out=new Float32Array(n),noise=new Float32Array(n);
 for(let i=0;i<n;i++)noise[i]=Math.random()*2-1;
 // Dos pasadas en círculo dejan el soplo suave y sin costura.
 for(const hz of [420,900]){const k=1-Math.exp(-2*Math.PI*hz/rate);let y=0;for(let i=0;i<2*n;i++){y+=k*(noise[i%n]-y);if(i>=n)noise[i-n]=y}}
 const parts=Array.from({length:20},(_,i)=>{const h=i+1;return [h,Math.exp(-(((h-5)/5.5)**2)),.07*h*h]});
 let top=0;
 for(let i=0;i<n;i++){
  const t=i/rate,breath=Math.sin(2*Math.PI*t/4),phase=25*t-.7*Math.cos(2*Math.PI*t/4)/(2*Math.PI)*4,beat=phase-Math.floor(phase);
  let v=0;for(const [h,a,p] of parts)v+=a*Math.sin(2*Math.PI*h*phase+p);
  out[i]=(v*.16+noise[i]*1.6*Math.exp(-3*beat))*(.93+.07*breath);top=Math.max(top,Math.abs(out[i]));
 }
 for(let i=0;i<n;i++)out[i]*=.85/top;
 return out;
}
let wave=null;
export function purr(){
 const ctx=audio();if(!ctx)return {level(){},stop(){}};
 if(!wave){const w=purrWave(ctx.sampleRate);wave=ctx.createBuffer(1,w.length,ctx.sampleRate);wave.getChannelData(0).set(w)}
 const s=ctx.createBufferSource(),warm=ctx.createBiquadFilter(),out=ctx.createGain();
 s.buffer=wave;s.loop=true;warm.type='lowpass';warm.frequency.value=520;out.gain.value=0;s.connect(warm).connect(out).connect(ctx.destination);s.start();
 return {level:v=>out.gain.setTargetAtTime(v,ctx.currentTime,.7),stop(){out.gain.setTargetAtTime(0,ctx.currentTime,.5);s.stop(ctx.currentTime+3)}};
}
// Ronronea un rato; acariciar otra vez alarga el mismo ronroneo en vez de empezar otro.
let calm=null,calmEnd=0;
export function soothe(seconds,delay=0){
 setTimeout(()=>calm?.level(.5),delay*1000);
 if(!calm)calm=purr();
 clearTimeout(calmEnd);calmEnd=setTimeout(()=>{calm?.stop();calm=null},seconds*1000);
}
