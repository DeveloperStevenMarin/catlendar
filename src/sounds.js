// Maullidos reales. El ánimo del minino depende de los cuidados que ya recibió hoy.
// Créditos y licencias en src/sounds/CREDITOS.md.
const list=(name,n)=>Array.from({length:n},(_,i)=>`sounds/${name}-${String(i+1).padStart(2,'0')}.mp3`);
export const VOICES={
 pide:list('pide',20),
 juega:[...list('juega',22),'meow.wav'],
 feliz:list('feliz',20),
 ronroneo:['suave','cercano','profundo'].map(x=>'sounds/ronroneo-'+x+'.mp3')
};
let context,hum=null,lastTouch=0,resting=false;
// Vías de salida. Cada celular tarda distinto en encender el parlante: la prueba de sonido de Ajustes elige la suya.
const VIA='catlendar:via',ROUTES=['actual','directa','holgada','reproductor'];
let route=(()=>{try{const v=localStorage.getItem(VIA);return ROUTES.includes(v)?v:'actual'}catch{return 'actual'}})();
export const routeNow=()=>route;
export function openRoute(id){
 const Context=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Context)return null;
 const ctx=new Context({latencyHint:id==='holgada'?'playback':'interactive'});let out=ctx.destination,el=null;
 if(id==='reproductor'&&ctx.createMediaStreamDestination){
  out=ctx.createMediaStreamDestination();el=new Audio();el.srcObject=out.stream;el.play().catch(()=>{});
 }
 ctx.salida=out;ctx.reproductor=el;
 return {ctx,out,close(){if(el){el.pause();el.srcObject=null}ctx.close().catch(()=>{})}};
}
let opened=null;
export function setRoute(id,save){
 if(!ROUTES.includes(id))return;
 if(save)try{localStorage.setItem(VIA,id)}catch{}
 if(id===route)return;
 route=id;hum?.stop();opened?.close();opened=null;context=null;calm=null;playing=null;
}
// Mientras se usa la app, un tono inaudible (-80 dB) mantiene despierta la salida de audio, salvo en la vía directa.
function awake(ctx){
 if(hum||route==='directa')return;
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=30;g.gain.value=1e-4;o.connect(g).connect(ctx.salida);o.start();
 hum={stop(){o.stop();o.disconnect();g.disconnect();hum=null}};
}
// Se llama con cada toque: enciende el sonido antes de que haga falta y lo deja descansar tras minuto y medio sin uso.
export function wake(){lastTouch=Date.now();if(resting)return;const ctx=audio();if(ctx)awake(ctx)}
// Durante la prueba, calla del todo la salida de la app.
export async function hush(){resting=true;hum?.stop();await context?.suspend().catch(()=>{})}
export const unhush=()=>{resting=false};
export function restAudio(hidden,music){
 if(!context||resting)return;
 if(hidden||Date.now()-lastTouch>9e4)hum?.stop();
 if(hidden&&!music)context.suspend().catch(()=>{});
 if(!hidden&&context.state!=='running')audio();
}
export function audio(){
 if(!context){opened=openRoute(route);if(!opened)return null;context=opened.ctx}
 if(context.state!=='running')context.resume().catch(()=>{});
 if(context.reproductor?.paused)context.reproductor.play().catch(()=>{});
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
const buffers=new Map(),ready=new Map(),ahead={};let decoder;
// Se descarga y se prepara sin esperar al primer toque.
function load(path){
 if(!buffers.has(path)){
  const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;decoder??=new Offline(1,1,44100);
  const job=fetch(new URL(path,import.meta.url)).then(r=>{if(!r.ok)throw Error('Sonido no disponible');return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>decoder.decodeAudioData(b,ok,no)))
   .then(b=>{const d=b.getChannelData(0);let top=0,i=0;for(const v of d)top=Math.max(top,Math.abs(v));while(i<d.length&&Math.abs(d[i])<top*.05)i++;const x={buffer:b,lead:Math.max(0,i/b.sampleRate-.03)};ready.set(path,x);return x});
  job.catch(()=>buffers.delete(path));buffers.set(path,job);
 }
 return buffers.get(path);
}
// Tiene listos los próximos sonidos de cada ánimo, empezando por los que tocan ahora.
export async function prepareSounds(d){
 const now=voice(d),order=[now,'ronroneo',...['pide','juega','feliz'].filter(x=>x!==now)];
 for(const name of order){
  if(name==='ronroneo'){await load(purrPath()).catch(()=>{});continue}
  const list=ahead[name]??=[];while(list.length<3)list.push(draw(name));
  await Promise.all(list.map(x=>load(x).catch(()=>{})));
 }
}
let playing=null;
async function play(ctx,name,gain=.6){
 const list=ahead[name]??=[];while(list.length<3)list.push(draw(name));
 // Si el siguiente aún no llega, usa otro que ya esté listo.
 let path=list.find(x=>ready.has(x))||VOICES[name].find(x=>ready.has(x))||list[0];
 if(list.includes(path))list.splice(list.indexOf(path),1);list.push(draw(name));
 const sound=ready.get(path)||load(path);list.forEach(x=>load(x).catch(()=>{}));
 const {buffer,lead}=sound.buffer?sound:await sound;
 const source=ctx.createBufferSource(),volume=ctx.createGain();
 source.buffer=buffer;volume.gain.value=gain;source.playbackRate.value=.96+Math.random()*.1;
 source.connect(volume).connect(ctx.salida);source.start(0,lead);
 return {source,volume,length:buffer.duration-lead};
}
export async function meow(d){
 const ctx=audio();if(!ctx)return;
 const name=voice(d);
 try{
  const old=playing;playing=null;
  if(old)for(const p of old){p.volume.gain.setTargetAtTime(0,ctx.currentTime,.04);p.source.stop(ctx.currentTime+.25)}
  if(name==='ronroneo')return soothe(8);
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
 o.connect(g).connect(ctx.salida);o.start(t);o.stop(t+decay*2.2);
}
export const pop=(i=0)=>{chime(380+i*30,{to:900+i*50,decay:.09,gain:.13});chime(scale(i),{gain:.06,decay:.4,when:.03})};
export const oops=()=>chime(330,{type:'triangle',to:190,decay:.35,gain:.09});
export const cheer=()=>[0,2,4,5].forEach((n,i)=>chime(scale(n),{when:i*.11,decay:.7,gain:.1}));
export function pouring(){
 const ctx=audio();if(!ctx)return {tone(){},stop(){}};
 const b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
 s.buffer=b;s.loop=true;f.type='bandpass';f.Q.value=2.5;f.frequency.value=500;g.gain.setValueAtTime(0,ctx.currentTime);g.gain.setTargetAtTime(.16,ctx.currentTime,.04);
 s.connect(f).connect(g).connect(ctx.salida);s.start();
 return {tone:level=>f.frequency.setTargetAtTime(500+level*1300,ctx.currentTime,.05),stop(){g.gain.setTargetAtTime(0,ctx.currentTime,.05);s.stop(ctx.currentTime+.4)}};
}
// Ronroneos reales. Cada rato usa una sola grabación, encadenada con un fundido largo para que suene pareja.
export const PURRS={suave:'Suave',cercano:'Cercano',profundo:'Profundo'};
let chosen='suave';
export const choosePurr=k=>{chosen=Object.hasOwn(PURRS,k||'')?k:'suave'};
const up=Float32Array.from({length:33},(_,i)=>Math.sin(i/32*Math.PI/2)),down=up.slice().reverse();
const purrPath=()=>'sounds/ronroneo-'+chosen+'.mp3';
export function purr(){
 const ctx=audio();if(!ctx)return {level(){},stop(){}};
 const out=ctx.createGain(),fade=1.1,path=purrPath(),live=new Set();out.gain.value=0;out.connect(ctx.salida);
 let on=true,at=0,timer,first=true;
 async function next(){
  try{
   const {buffer}=ready.get(path)||await load(path);if(!on)return;
   at=Math.max(at,ctx.currentTime+.03);
   const s=ctx.createBufferSource(),g=ctx.createGain(),end=at+buffer.duration;
   s.buffer=buffer;s.connect(g).connect(out);g.gain.value=0;g.gain.setValueCurveAtTime(up,at,first?.12:fade);first=false;g.gain.setValueCurveAtTime(down,end-fade,fade);
   s.start(at);live.add(s);s.onended=()=>live.delete(s);at=end-fade;timer=setTimeout(next,Math.max(0,(at-ctx.currentTime-1.5)*1000));
  }catch{/* sin conexión no hay ronroneo, el juego sigue */}
 }
 next();
 return {level:v=>out.gain.setTargetAtTime(v,ctx.currentTime,v?.15:.6),stop(){on=false;clearTimeout(timer);out.gain.setTargetAtTime(0,ctx.currentTime,.4);setTimeout(()=>{for(const s of live)try{s.stop()}catch{}out.disconnect()},2500)}};
}
// Ronronea un ratito y se calma; acariciar otra vez alarga el mismo ronroneo.
let calm=null,calmEnd=0;
export function soothe(seconds,delay=0){
 setTimeout(()=>calm?.level(.7),delay*1000);
 if(!calm)calm=purr();
 clearTimeout(calmEnd);calmEnd=setTimeout(()=>{calm?.stop();calm=null},seconds*1000);
}
// Para escuchar el elegido en Ajustes, sin mezclarlo con el anterior.
export function tryPurr(k){choosePurr(k);calm?.stop();calm=null;soothe(6)}
