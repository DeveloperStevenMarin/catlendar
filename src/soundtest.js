// Prueba de sonido: mide en el propio celular cuánto tarda en oírse cada forma de sonar y se queda con la más rápida.
import {audio,wake,hush,unhush,routeNow,setRoute,openRoute} from './sounds.js?v=127';
export const VERSION='1.1.17';
export const WAYS={
 actual:'Con el audio siempre despierto',
 directa:'Directa, sin mantener el audio despierto',
 holgada:'Con más margen',
 reproductor:'A través del reproductor',
 archivo:'Archivo de audio suelto'
};
const QUIET=6000,LIMIT=15000,GAP=.5;
// Solo cambia de vía si otra gana con claridad: menos de medio segundo puede ser la reacción del dedo.
export function best(results){
 const usable=results.filter(r=>r.id!=='archivo'&&r.heard!=null).sort((a,b)=>a.heard-b.heard),now=results.find(r=>r.id==='actual');
 if(!usable.length)return null;
 return now?.heard!=null&&now.heard-usable[0].heard<.5?'actual':usable[0].id;
}
export function verdict(results){
 const heard=results.filter(r=>r.heard!=null),slow=heard.filter(r=>r.heard>=1.5);
 if(!heard.length)return 'No oíste ninguna. Revisa que el volumen multimedia esté arriba y repite la prueba.';
 if(!slow.length&&heard.length===results.length)return 'Todas sonaron casi al instante. Entonces la demora no está en la salida de audio, sino en los sonidos de la app.';
 const pick=best(results),r=results.find(x=>x.id===pick);
 if(r&&r.heard<1.5)return 'La más rápida fue "'+WAYS[pick]+'" y la app ya la usa en este celular.';
 return 'Todas las que puede usar la app tardaron. Copia el resultado para buscar otra salida.';
}
export function report(results,agent=''){
 const phone=(agent.match(/Android [^;)]*/)||[''])[0],chrome=(agent.match(/(?:SamsungBrowser|Chrome|Firefox|Version)\/[\d.]+/g)||[]).join(' ');
 const n=x=>x==null||!Number.isFinite(x)?'?':x.toFixed(2);
 return ['Catlendar '+VERSION+' · prueba de sonido',[phone,chrome].filter(Boolean).join(' · '),
  ...results.map(r=>r.id+': '+(r.heard==null?'no se oyó':'oído a los '+n(r.heard)+' s')+(r.state?' · '+r.state+', encendió en '+n(r.running)+' s, reloj '+n(r.clock)+' s, base '+n(r.base)+', salida '+n(r.out)+', '+r.rate+' Hz':r.running!=null?' · empezó en '+n(r.running)+' s':'')),
  'vía elegida: '+(best(results)||'ninguna')].filter(Boolean).join('\n');
}
export const soundPanel=()=>'<section class="panel"><p class="eyebrow">SONIDO</p><h2>¿El sonido llega tarde?</h2><p>Esta prueba mide cuánto tarda en oírse en este celular y elige la forma más rápida. Dura cerca de un minuto o algo más si el sonido tarda.</p><button data-action="sound-test">Probar el sonido</button></section>';
export const soundIntro=()=>'<h2>Prueba de sonido</h2><div id="sound-test" aria-live="polite"><p>Sube el volumen multimedia. Son cinco rondas: primero hay seis segundos de silencio y después suena un tic repetido.</p><p>Toca el botón <strong>apenas oigas el primer tic</strong>.</p><button class="primary" data-action="sound-go">Empezar</button></div>';
// Tic corto y agudo, fácil de oír en el parlante de un celular.
function ticks(ctx,out,from,count){
 for(let i=0;i<count;i++){
  const o=ctx.createOscillator(),g=ctx.createGain(),t=from+i*GAP;o.frequency.value=1200;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.005);g.gain.setTargetAtTime(0,t+.05,.03);
  o.connect(g).connect(out);o.start(t);o.stop(t+.3);
 }
}
function wav(){
 const rate=22050,n=Math.round(rate*GAP),count=LIMIT/1000/GAP,b=new DataView(new ArrayBuffer(44+n*count*2)),s=(o,x)=>[...x].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
 s(0,'RIFF');b.setUint32(4,36+n*count*2,true);s(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,rate,true);b.setUint32(28,rate*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);s(36,'data');b.setUint32(40,n*count*2,true);
 for(let k=0;k<count;k++)for(let i=0;i<n;i++){const t=i/rate;b.setInt16(44+(k*n+i)*2,t<.12?Math.sin(t*1200*2*Math.PI)*16000*Math.min(1,t/.005)*Math.exp(-Math.max(0,t-.05)/.03):0,true)}
 return URL.createObjectURL(new Blob([b],{type:'audio/wav'}));
}
function start(id){
 const began=performance.now(),since=()=>(performance.now()-began)/1000;
 if(id==='archivo'){
  const url=wav(),el=new Audio(url);let running=null;el.onplaying=()=>running??=since();el.play().catch(()=>{});
  return {read:()=>({running}),stop(){el.pause();el.removeAttribute('src');URL.revokeObjectURL(url)}};
 }
 const own=id!=='actual',way=own?openRoute(id):null,ctx=own?way.ctx:audio(),out=own?way.out:ctx.salida;
 let running=ctx.state==='running'?0:null;const from=ctx.currentTime,mark=()=>{if(ctx.state==='running')running??=since()};
 ctx.addEventListener('statechange',mark);ctx.resume().then(mark).catch(()=>{});
 const mute=ctx.createGain();mute.connect(out);ticks(ctx,mute,from+.02,LIMIT/1000/GAP);
 return {read:()=>({running,state:ctx.state,clock:ctx.currentTime-from,base:ctx.baseLatency,out:ctx.outputLatency,rate:ctx.sampleRate}),
  stop(){ctx.removeEventListener('statechange',mark);mute.disconnect();if(own)way.close()}};
}
let alive=0;
export const stopSoundTest=()=>{alive++};
export async function runSoundTest(box){
 const mine=++alive,results=[],ok=()=>mine===alive&&box.isConnected;let step=0;
 const before=routeNow();setRoute('actual',false);
 try{
  for(const id of Object.keys(WAYS)){
   step++;
   // La primera ronda deja la app como está siempre; en las demás el celular apaga la salida antes de medir.
   if(id==='actual')wake();else await hush();
   box.innerHTML='<p class="eyebrow">RONDA '+step+' DE 5</p><p>Primero hay silencio. Toca apenas oigas el primer tic.</p><button class="primary" type="button" id="heard">Ya lo oigo</button>';
   await new Promise(r=>setTimeout(r,QUIET+Math.random()*2000));if(!ok())return null;
   const at=performance.now(),sound=start(id),button=box.querySelector('#heard');
   // Nada cambia en pantalla al empezar: solo cuenta el oído.
   let end;const heard=await new Promise(r=>{end=setInterval(()=>{if(!ok()||performance.now()-at>=LIMIT)r(null)},200);button.addEventListener('pointerdown',()=>r((performance.now()-at)/1000),{once:true});button.addEventListener('click',()=>r((performance.now()-at)/1000),{once:true})});
   clearInterval(end);results.push({id,heard,...sound.read()});sound.stop();if(!ok())return null;
  }
  const pick=best(results),text=report(results,navigator.userAgent);
  setRoute(pick||before,true);
  box.innerHTML='<p id="sound-verdict"></p><ul>'+results.map(r=>'<li>'+WAYS[r.id]+': <strong>'+(r.heard==null?'no se oyó':r.heard.toFixed(1).replace('.',',')+' s')+'</strong></li>').join('')+'</ul><label>Resultado<textarea id="sound-report" rows="9" readonly></textarea></label><button class="primary" data-action="sound-copy">Copiar resultado</button> <button data-action="sound-go">Repetir</button>';
  box.querySelector('#sound-verdict').textContent=verdict(results);box.querySelector('#sound-report').value=text;
  return results;
 }finally{unhush();if(results.length<5)setRoute(before,false);wake()}
}
