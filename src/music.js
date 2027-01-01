// Tocadiscos: compone cada disco en el navegador, así no hay archivos de música que descargar.
import {audio} from './sounds.js?v=135';
import {SONGS} from './songs.js?v=135';
import {apple} from './install.js?v=135';
export {SONGS};
// Quien había canjeado un disco retirado conserva a cambio otro del mismo valor.
const SWAP={ruinas:'alegria'};
export const hasSong=(s,id)=>{const x=SONGS.find(x=>x.id===id);return !!x&&(x.cost===0||!!s.records?.some(r=>r===id||r===SWAP[id]))};
export function buySong(s,id){
 const x=SONGS.find(x=>x.id===id);
 if(!x||hasSong(s,id)||s.coins<x.cost)return false;
 s.coins-=x.cost;(s.records??=[]).push(id);return true;
}

const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
export function midi(name){
 const m=/^([A-G])([#b]?)(-?\d)$/.exec(name);if(!m)throw Error('Nota inválida: '+name);
 return 12*(Number(m[3])+1)+STEP[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);
}
export function parse(text){
 let at=0;const notes=[];
 for(const item of text.trim().split(/\s+/)){
  const [name,length]=item.split(':'),beats=Number(length);
  if(!(beats>0))throw Error('Duración inválida: '+item);
  if(name!=='r')for(const n of name.split('+'))notes.push({at,beats,note:midi(n)});
  at+=beats;
 }
 return {notes,beats:at};
}
const QUALITY={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11]};
export function chord(name){
 const m=/^([A-G][#b]?)(maj7|m7|m|7)?$/.exec(name);if(!m)throw Error('Acorde inválido: '+name);
 const root=midi(m[1]+'3');return QUALITY[m[2]||''].map(x=>root+x);
}
function dice(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
// Convierte una partitura en una lista de notas con su instrumento.
export function score(song){
 const out=[],add=(at,beats,note,voice,loud)=>out.push({at,beats,note,voice,loud});
 const {beats,voice}=song,pickup=song.pickup||0;let total=0;
 const bars=(song.chords||song.bass||'').split(' ').filter(Boolean).map(b=>b.split('/'));
 if(song.melody){const m=parse(song.melody);total=m.beats;for(const n of m.notes)add(n.at,n.beats,n.note,song.lead||voice,song.quiet?.62:.8)}
 if(song.second)for(const n of parse(song.second).notes)add(n.at,n.beats,n.note,voice,.4);
 bars.forEach((parts,i)=>parts.forEach((name,j)=>{
  const length=beats/parts.length,at=pickup+i*beats+j*length;
  if(song.bass){add(at,length,midi(name),voice==='guitar'?'guitar':'piano',.45);return}
  const notes=chord(name),low=notes[0]-12,style=song.style||(beats%3?'soft':'waltz');
  if(voice==='strings'||style==='pad'){add(at,length,low,'pad',.5);for(const n of notes)add(at,length,n,'pad',.3);return}
  if(song.under){add(at,length,low,'air',.34);for(const n of notes)add(at,length,n,'air',.2)}
  const hand=voice==='flute'?'guitar':voice==='bell'?'piano':voice;
  add(at,length,low,hand==='box'?'piano':hand,.42);
  // Pocas notas y mucho silencio: el bajo y dos ecos del acorde.
  if(style==='sparse'){add(at+length*.375,length*.6,notes[1]+12,hand,.2);add(at+length*.625,length*.4,notes.at(-1),hand,.16);return}
  if(style==='satie'){for(const n of notes.slice(1))add(at+1,2,n<57?n+12:n,hand,.26);return}
  if(style==='waltz'){const unit=beats===6?2:1;for(let k=unit;k<length;k+=unit)for(const n of notes.slice(1,3))add(at+k,unit,n,hand==='box'?'piano':hand,.2);return}
  const steps=[...notes,...notes.slice(1,-1).reverse()];
  if(style==='arp'){for(let k=1;k<length*2;k++)add(at+k/2,1.4,steps[k%steps.length],hand,.25);return}
  for(const n of notes.slice(1))add(at+length/2,length/2,n,hand==='box'||hand==='kalimba'?'piano':hand,.2);
 }));
 if(song.scale){
  // Frase A, variación y respuesta: se repite lo suficiente para poder tararearla.
  const random=dice(song.seed),tones=song.scale.split(' '),ladder=[4,5].flatMap(o=>tones.map(t=>midi(t+o))).sort((a,b)=>a-b);
  const rhythms=beats===3?[[2,1],[1,1,1],[3],[1.5,.5,1]]:[[2,1,1],[1,1,2],[1.5,.5,2],[3,1],[1,.5,.5,2]];
  const phrase=()=>Array.from({length:4},(_,i)=>i===3?[beats]:rhythms[Math.floor(random()*rhythms.length)]).map(r=>r.map(b=>[b,Math.floor(random()*5)-2]));
  const a=phrase(),b=phrase();let step=Math.floor(ladder.length/2);
  const nearest=(notes,i)=>{let best=i;for(const k of [0,1,-1,2,-2]){const n=ladder[i+k];if(n!==undefined&&notes.some(x=>(x-n)%12===0)){best=i+k;break}}return best};
  bars.forEach((parts,i)=>{
   const group=Math.floor(i/4)%4,bar=(group===2?b:a)[i%4],notes=chord(parts[0]);let at=pickup+i*beats;
   if(i%8===0)step=Math.floor(ladder.length/2);
   bar.forEach(([length,move],k)=>{
    step=Math.max(1,Math.min(ladder.length-2,step+move));if(k===0)step=nearest(notes,step);
    if(random()>.14||k===0)add(at,length*1.15,ladder[step]+(voice==='box'||voice==='bell'?12:0),voice==='strings'?'flute':voice,.62);at+=length;
   });
  });
 }
 if(song.beat)for(let t=0;t<bars.length*beats;t+=1){add(t,.2,t%2?0:1,'drum',t%2?.16:.4)}
 total=Math.max(total,bars.length*beats);
 return {notes:out,beats:total,seconds:total*60/song.bpm};
}

const hz=n=>440*2**((n-69)/12);
const cache=new WeakMap();
function noise(ctx){
 if(cache.has(ctx))return cache.get(ctx);
 const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0),r=dice(7);
 for(let i=0;i<d.length;i++)d[i]=r()*2-1;
 cache.set(ctx,b);return b;
}
function tone(ctx,out,t,f,{type='sine',gain,attack=.005,decay,hold=0,detune=0}){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;o.detune.value=detune;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+attack);
 if(hold)g.gain.setValueAtTime(gain,t+Math.max(attack,hold));
 g.gain.setTargetAtTime(0,t+Math.max(attack,hold),decay/4);
 o.connect(g).connect(out);o.start(t);o.stop(t+Math.max(attack,hold)+decay*1.6);return o;
}
const VOICE={
 piano(c,o,t,f,d,v){const k=Math.min(3.2,1.1+d*.8)*Math.min(1.4,(300/f)**.35);[[1,1],[2,.32],[3,.13],[4,.05]].forEach(([n,g])=>tone(c,o,t,f*n*(1+.0004*n*n),{gain:v*g*.3,attack:.006,decay:k/n**.6}))},
 box(c,o,t,f,d,v){[[1,1,1.9],[3.01,.16,.7],[5.42,.07,.28]].forEach(([n,g,k])=>tone(c,o,t,f*n,{gain:v*g*.24,attack:.002,decay:k}))},
 kalimba(c,o,t,f,d,v){[[1,1,1.3],[2,.12,.5],[6.27,.06,.14]].forEach(([n,g,k])=>tone(c,o,t,f*n,{gain:v*g*.34,attack:.003,decay:k}))},
 guitar(c,o,t,f,d,v){const l=c.createBiquadFilter();l.type='lowpass';l.Q.value=.6;l.frequency.setValueAtTime(Math.min(5200,f*7),t);l.frequency.setTargetAtTime(f*1.6,t,.16);l.connect(o);tone(c,l,t,f,{type:'triangle',gain:v*.36,attack:.004,decay:1.7});tone(c,l,t,f,{type:'sawtooth',gain:v*.05,attack:.004,decay:.8,detune:4})},
 felt(c,o,t,f,d,v){const l=c.createBiquadFilter(),k=Math.min(3.8,1.6+d*.8);l.type='lowpass';l.frequency.value=Math.min(2600,900+f*1.6);l.connect(o);[[1,1],[2,.2],[3,.05]].forEach(([n,g])=>tone(c,l,t,f*n,{gain:v*g*.34,attack:.014,decay:k/n**.6}))},
 harp(c,o,t,f,d,v){[[1,1,2.4],[2,.26,1.2],[3,.09,.6]].forEach(([n,g,k])=>tone(c,o,t,f*n,{gain:v*g*.32,attack:.005,decay:k}))},
 choir(c,o,t,f,d,v,s){const len=d*s,l=c.createBiquadFilter(),b=c.createBiquadFilter(),g=c.createGain();l.type='lowpass';l.frequency.value=1300;b.type='peaking';b.frequency.value=750;b.gain.value=7;l.connect(b).connect(o);
  const w=c.createOscillator();w.frequency.value=4.4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(f*.006,t+Math.min(1,len));w.connect(g);
  for(const x of [-9,0,8])g.connect(tone(c,l,t,f,{type:x?'sawtooth':'triangle',gain:v*(x?.035:.12),attack:Math.min(.45,len*.4),hold:len*.85,decay:.9,detune:x}).frequency);w.start(t);w.stop(t+len+1.5)},
 bell(c,o,t,f,d,v){[[1,1,3],[2.76,.17,1.3],[5.4,.05,.5]].forEach(([n,g,k])=>tone(c,o,t,f*n,{gain:v*g*.2,attack:.008,decay:k}))},
 flute(c,o,t,f,d,v,s){const len=d*s,osc=tone(c,o,t,f,{gain:v*.22,attack:Math.min(.09,len*.3),hold:len*.86,decay:.22});tone(c,o,t,f*2,{gain:v*.035,attack:.09,hold:len*.8,decay:.2});const l=c.createOscillator(),g=c.createGain();l.frequency.value=4.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(f*.005,t+Math.min(.5,len));l.connect(g).connect(osc.frequency);l.start(t);l.stop(t+len+.4)},
 strings(c,o,t,f,d,v,s){const len=d*s;for(const x of [-6,6])tone(c,o,t,f,{type:'triangle',gain:v*.13,attack:Math.min(.22,len*.35),hold:len*.9,decay:.5,detune:x})},
 pad(c,o,t,f,d,v,s){const len=d*s,l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=900;l.connect(o);for(const x of [-7,7])tone(c,l,t,f,{type:'triangle',gain:v*.13,attack:len*.35,hold:len*.75,decay:len*.6,detune:x})},
 air(c,o,t,f,d,v,s){const len=d*s;tone(c,o,t,f,{type:f<180?'triangle':'sine',gain:v*.24,attack:len*.35,hold:len*.75,decay:len*.5})},
 drum(c,o,t,f,d,v,s,kick){if(kick){const x=tone(c,o,t,95,{gain:v*.5,attack:.003,decay:.22});x.frequency.setTargetAtTime(46,t,.03)}else{const b=c.createBufferSource(),h=c.createBiquadFilter(),g=c.createGain();b.buffer=noise(c);h.type='bandpass';h.frequency.value=3200;g.gain.setValueAtTime(v*.3,t);g.gain.setTargetAtTime(0,t,.03);b.connect(h).connect(g).connect(o);b.start(t,1,.25)}}
};
function wash(ctx,out,end,{type,freq,q=.5,gain,swell}){
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),m=ctx.createGain();
 s.buffer=noise(ctx);s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;
 // Entra y sale con suavidad: al repetir, el final se mezcla con el comienzo.
 g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(gain,3);g.gain.setValueAtTime(gain,end);g.gain.linearRampToValueAtTime(0,end+3);
 if(swell){const rounds=Math.max(1,Math.round(end/swell)),step=end/rounds;m.gain.setValueAtTime(.25,0);for(let i=0;i<=rounds;i++){m.gain.linearRampToValueAtTime(1,(i+.45)*step);m.gain.linearRampToValueAtTime(.25,(i+1)*step)}}
 s.connect(f).connect(g).connect(m).connect(out);s.start(0);s.stop(end+3);
}
const AMBIENCE={
 rain(c,o,end,r){wash(c,o,end,{type:'highpass',freq:1700,gain:.022});wash(c,o,end,{type:'bandpass',freq:500,gain:.03});for(let t=0;t<end;t+=.05+r()*.3){const f=1100+r()*2300,gain=.002+r()*.007,at=t;c.later(at,()=>tone(c,o,at,f,{gain,attack:.001,decay:.05}))}},
 sea(c,o,end){wash(c,o,end,{type:'lowpass',freq:620,gain:.13,swell:9.5});wash(c,o,end,{type:'bandpass',freq:2400,gain:.018,swell:9.5})},
 wind(c,o,end){wash(c,o,end,{type:'bandpass',freq:430,q:1.4,gain:.05,swell:12})},
 fire(c,o,end,r){wash(c,o,end,{type:'lowpass',freq:320,gain:.05});for(let t=0;t<end;t+=.04+r()*.5){const f=500+r()*2600,gain=.002+r()*r()*.013,decay=.012+r()*.02,at=t;c.later(at,()=>tone(c,o,at,f,{type:'square',gain,attack:.001,decay}))}},
 vinyl(c,o,end,r){wash(c,o,end,{type:'bandpass',freq:1900,gain:.006});for(let t=0;t<end;t+=.08+r()*.7){const f=1500+r()*2500,gain=.001+r()*.004,at=t;c.later(at,()=>tone(c,o,at,f,{type:'square',gain,attack:.001,decay:.008}))}},
 cave(c,o,end,r){wash(c,o,end,{type:'lowpass',freq:260,gain:.05,swell:14});for(let t=1.5;t<end;t+=2.2+r()*4){const f=700+r()*900;for(let k=0;k<3;k++){const at=t+k*.34;c.later(at,()=>tone(c,o,at,f,{gain:.02*.45**k,attack:.002,decay:.12}).frequency.setTargetAtTime(f*1.5,at,.03))}}},
 crickets(c,o,end,r){for(let t=.5;t<end;t+=1.1+r()*1.5){const f=4100+r()*500;for(let k=0;k<3;k++){const at=t+k*.07;c.later(at,()=>tone(c,o,at,f,{gain:.006,attack:.012,decay:.05}))}}},
 birds(c,o,end,r){for(let t=1;t<end;t+=2.6+r()*4){const f=2300+r()*1300,n=2+Math.floor(r()*3);for(let k=0;k<n;k++){const at=t+k*.15,up=f*(1.1+r()*.25);c.later(at,()=>tone(c,o,at,f,{gain:.009,attack:.02,decay:.1}).frequency.linearRampToValueAtTime(up,at+.08))}}}
};
const RATE=32000,TAIL=5,STAGE=3;
export async function render(song,Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext){
 const {notes,seconds}=score(song),beat=60/song.bpm,length=Math.round(seconds*RATE);
 const ctx=new Offline(2,length+TAIL*RATE,RATE),dry=ctx.createGain(),room=ctx.createConvolver(),wet=ctx.createGain();
 const echo=ctx.createBuffer(2,RATE*2.4,RATE),r=dice(song.id.length*97+5);
 for(let c=0;c<2;c++){const d=echo.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(r()*2-1)*(1-i/d.length)**3.2}
 room.buffer=echo;wet.gain.value=.24;dry.connect(ctx.destination);dry.connect(room).connect(wet).connect(ctx.destination);
 // Los instrumentos entran por tandas: con todos desde el principio, un celular tardaría mucho en preparar el disco.
 const waves=[],later=(t,play)=>(waves[ctx.suspend?Math.floor(t/STAGE):0]??=[]).push(play);ctx.later=later;
 // Nueve asientos de izquierda a derecha, compartidos por todas las notas.
 const seats={},seat=x=>{const k=Math.round(x*10);if(!ctx.createStereoPanner)return dry;if(!seats[k]){const p=seats[k]=ctx.createStereoPanner();p.pan.value=k/10;p.connect(dry)}return seats[k]};
 for(const n of notes)later(n.at*beat,()=>{
  VOICE[n.voice](ctx,seat(n.voice==='drum'?0:Math.max(-.4,Math.min(.4,(n.note-62)/45))),n.at*beat+.01,n.voice==='drum'?0:hz(n.note),n.beats,n.loud,beat,n.note===1);
 });
 const air=ctx.createGain();air.connect(ctx.destination);AMBIENCE[song.ambience]?.(ctx,air,seconds,r);
 waves.forEach((list,i)=>{if(!i)return list.forEach(f=>f());ctx.suspend(i*STAGE-.2).then(()=>{list.forEach(f=>f());return ctx.resume()},()=>list.forEach(f=>f()))});
 const full=await ctx.startRendering(),loop=ctx.createBuffer(2,length,RATE);
 let sum=0,peak=0;
 for(let c=0;c<2;c++){
  const from=full.getChannelData(c),to=loop.getChannelData(c);to.set(from.subarray(0,length));
  for(let i=length;i<from.length;i++)to[(i-length)%length]+=from[i];
  for(const v of to){sum+=v*v;peak=Math.max(peak,Math.abs(v))}
 }
 // Todos los discos suenan con volumen parecido.
 const gain=Math.min(.1/Math.sqrt(sum/(2*length)),.9/peak);
 for(let c=0;c<2;c++){const d=loop.getChannelData(c);for(let i=0;i<length;i++)d[i]*=gain}
 return loop;
}

const LAST='catlendar:disco',VOLUME='catlendar:volumen';
const recall=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let volume=Math.min(1,Math.max(0,Number(recall(VOLUME,.6))||0)),current=null,turn=0;
export const player={id:null,loading:false};
export const lastSong=s=>{const id=recall(LAST,'lluvia');return hasSong(s,id)?id:'lluvia'};
export const getVolume=()=>volume;
export function setVolume(v){volume=Math.min(1,Math.max(0,Number(v)||0));keep(VOLUME,volume);const c=current;if(c?.el)return remix(c);if(c)c.gain.gain.setTargetAtTime(volume,c.ctx.currentTime,.05)}
// El iPhone calla el sonido fabricado al salir de la app, pero deja seguir a un reproductor de audio: allí el disco suena como archivo.
export function wav(buffer,loud=1){
 const n=buffer.length,L=buffer.getChannelData(0),R=buffer.getChannelData(1),v=new DataView(new ArrayBuffer(44+n*4)),word=(at,s)=>[...s].forEach((c,i)=>v.setUint8(at+i,c.charCodeAt(0)));
 word(0,'RIFF');v.setUint32(4,36+n*4,true);word(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,buffer.sampleRate,true);v.setUint32(28,buffer.sampleRate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);word(36,'data');v.setUint32(40,n*4,true);
 const put=(at,x)=>v.setInt16(at,Math.round(Math.max(-1,Math.min(1,x*loud))*32767),true);
 for(let i=0;i<n;i++){put(44+i*4,L[i]);put(46+i*4,R[i])}
 return new Blob([v],{type:'audio/wav'});
}
let speaker=null;
// Se enciende dentro del toque, en silencio: después de preparar el disco el iPhone ya no daría permiso.
function open(){
 speaker??=new Audio();speaker.loop=true;
 speaker.src=URL.createObjectURL(wav({length:3200,sampleRate:RATE,getChannelData:()=>new Float32Array(3200)}));speaker.play().catch(()=>{});return speaker;
}
function shut(c){c.el.pause();clearTimeout(c.timer);URL.revokeObjectURL(c.url);c.el.removeAttribute('src');if(navigator.mediaSession)navigator.mediaSession.metadata=null}
// El iPhone no deja cambiar el volumen de un reproductor: se prepara de nuevo el archivo y sigue donde iba.
function remix(c){
 clearTimeout(c.timer);c.timer=setTimeout(()=>{
  if(c!==current)return;
  const at=c.el.currentTime,old=c.url;c.url=URL.createObjectURL(wav(c.buffer,volume));
  c.el.addEventListener('loadedmetadata',()=>{c.el.currentTime=at},{once:true});c.el.src=c.url;c.el.play().catch(()=>{});URL.revokeObjectURL(old);
 },250);
}
export function stopSong(){
 turn++;player.id=null;player.loading=false;
 if(!current){speaker?.pause();return}
 if(current.el){shut(current);current=null;return}
 const {ctx,gain,source}=current;current=null;
 gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setTargetAtTime(0,ctx.currentTime,.25);source.stop(ctx.currentTime+1.5);
}
export async function playSong(id,notify=()=>{}){
 const song=SONGS.find(x=>x.id===id),ctx=audio();if(!song||!ctx)return false;
 stopSong();const mine=turn,el=apple?open():null;player.id=id;player.loading=true;notify();
 try{
  const buffer=await render(song);if(mine!==turn)return false;
  if(el){
   const blank=el.src,url=URL.createObjectURL(wav(buffer,volume));el.src=url;URL.revokeObjectURL(blank);current={el,url,buffer};await el.play();if(mine!==turn)return false;
   const m=navigator.mediaSession;
   if(m&&globalThis.MediaMetadata){m.metadata=new MediaMetadata({title:song.name,artist:'Catlendar'});m.setActionHandler('play',()=>el.play());m.setActionHandler('pause',()=>el.pause())}
   player.loading=false;keep(LAST,id);notify();return true;
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffer;source.loop=true;gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(volume,ctx.currentTime+1);
  source.connect(gain).connect(ctx.salida);source.start();current={ctx,source,gain};
  player.loading=false;keep(LAST,id);notify();return true;
 }catch{if(mine!==turn)return false;stopSong();notify();throw Error('No se pudo poner este disco.')}
}
