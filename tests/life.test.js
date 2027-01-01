import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readdirSync} from 'node:fs';
import {fresh,ensure,key,shift,counts,valid} from '../src/model.js';
import {VOICES,voice,draw} from '../src/sounds.js';
import {SONGS,score,buySong,hasSong,chord,midi} from '../src/music.js';
import {needs,NEEDS,look,due,energy,wait,when,say,slot,times} from '../src/needs.js';import {care} from '../src/treasures.js';
import {saveMood,momentHistory,moods,moodList,MOOD_TASK} from '../src/moods.js';
import {room} from '../src/room.js';import {kittenArt} from '../src/kittens.js';import {records} from '../src/turntable.js';
const at=(h,m=0)=>new Date(2026,11,30,h,m);
test('Todos los sonidos existen y no se repiten hasta agotar el grupo',()=>{
 for(const [name,list] of Object.entries(VOICES)){
  for(const f of list)assert(existsSync(new URL('../src/'+f,import.meta.url)),f);
  assert.equal(new Set(Array.from({length:list.length},()=>draw(name))).size,list.length);
 }
 assert.equal(Object.values(VOICES).flat().filter(f=>f.endsWith('mp3')).length,readdirSync(new URL('../src/sounds/',import.meta.url)).filter(f=>f.endsWith('.mp3')).length);
});
test('El maullido cambia con los cuidados completados',()=>{
 const d=n=>({care:{...Object.fromEntries(Object.keys(care).slice(0,n).map(k=>[k,true])),last:'pet',asleep:false}});
 assert.deepEqual([0,2,3,5,6,8].map(n=>voice(d(n))),['pide','pide','juega','juega','feliz','feliz']);
 assert.equal(voice({care:{sleep:true,asleep:true}}),'feliz');assert.equal(voice({}),'pide');
});
test('Las partituras son válidas y siete discos son gratis',()=>{
 assert.equal(SONGS.filter(x=>x.cost===0).length,7);assert.equal(new Set(SONGS.map(x=>x.id)).size,SONGS.length);
 assert.deepEqual(chord('Am7'),[57,60,64,67]);assert.equal(midi('Bb3'),58);
 for(const x of SONGS){const r=score(x);assert(r.seconds>20&&r.seconds<80,x.id);assert(r.notes.every(n=>n.at>=0&&n.beats>0&&n.note<110&&(n.voice==='drum'||n.note>27)),x.id);assert.deepEqual(score(x),r)}
});
test('Los discos se canjean una vez y respetan el saldo',()=>{
 const s=fresh(),x=SONGS.find(x=>x.cost===25);assert(hasSong(s,'lluvia'));assert(!buySong(s,'lluvia'));
 s.coins=24;assert(!buySong(s,x.id));s.coins=30;assert(buySong(s,x.id));assert.equal(s.coins,5);assert(!buySong(s,x.id));assert(hasSong(s,x.id));assert(valid(s));
 assert(!records(s,'').includes('undefined'));
});
test('Quien tenía el disco retirado recibe otro del mismo valor sin tocar sus huellitas',()=>{
 const s=fresh();s.records=['alegria'];s.coins=12;assert(!SONGS.some(x=>x.id==='alegria'));assert(hasSong(s,'ruinas'));assert(!buySong(s,'ruinas'));assert.equal(s.coins,12);assert(valid(s));
 const a=structuredClone(s),b=structuredClone(s);const m=merge(s,a,b);assert.deepEqual(m.records,['alegria']);assert.equal(m.coins,12);assert(!hasSong(fresh(),'ruinas'));
});
test('Los cuidados siguen horarios humanos y se le pasan al hacerlos',()=>{
 const s=fresh();s.pet={name:'Isis',color:'orange'};s.bedtime='22:30';const d=ensure(s,key()),did=(k,h,m)=>(s.cared??={})[k]=at(h,m).toISOString();
 // Al amanecer solo tocan los de cada tanto; de noche, solo dormir.
 assert.deepEqual(needs(s,d,at(6)),['thirsty','messy','bored']);assert.deepEqual(needs(s,d,at(22)),['tired']);assert.deepEqual(needs(s,d,at(2)),['tired']);
 did('drink',9);assert(!due(s,d,'drink',at(9,44)));assert(due(s,d,'drink',at(9,45)));assert.equal(energy(s,d,'drink',new Date(+at(9)+22.5*6e4)),.5);assert.equal(when(s,d,'drink',at(9,10)),'En 35 min');
 did('brush',9);assert(!due(s,d,'brush',at(10,29)));assert(due(s,d,'brush',at(10,30)));
 // Tres comidas: hacerlo un poco antes cuenta, y cada horario pide lo suyo.
 assert(!due(s,d,'eat',at(7,29)));assert(due(s,d,'eat',at(7,30)));did('eat',7,0);assert(!due(s,d,'eat',at(12)));assert(due(s,d,'eat',at(12,30)));assert(/almorzar/.test(say(s,'hungry',at(12,30))));did('eat',18,15);assert(!due(s,d,'eat',at(20)));assert.equal(when(s,d,'eat',at(20)),'Listo por hoy');
 did('bath',7,5);assert(!due(s,d,'bath',at(12)));assert(/12:30|1:00/.test(when(s,d,'bath',at(8))));assert(due(s,d,'bath',at(21)));assert(/noche/.test(say(s,'dirty',at(21))));
 assert(due(s,d,'walk',at(18)));did('walk',18);assert(!due(s,d,'walk',at(20)));
 // Todo es configurable y acariciar nunca apura.
 s.hours={drink:0,brush:30,eat:['09:00','malo'],bath:[],walk:['06:15']};assert(!due(s,d,'drink',at(23)));assert(due(s,d,'brush',at(9,30)));assert.deepEqual(times(s,'eat'),['09:00']);assert(!due(s,d,'bath',at(21)));assert.equal(when(s,d,'bath',at(9)),'Cuando quieras');assert(!due(s,d,'pet',at(12)));
 assert.equal(wait(44.2),'En 45 min');assert.equal(wait(95),'En 1 h 35');assert.equal(Object.keys(look(Object.keys(NEEDS))).length,2);
 for(const color of ['orange','gray','cream','midnight','spots','pink',START])for(const k of Object.keys(NEEDS)){const svg=kittenArt(color,{},false,look([k]));assert(!/undefined|NaN/.test(svg));if(Object.keys(look([k])).length)assert.notEqual(svg,kittenArt(color),color+k)}
 for(const h of [3,6,12,20]){const html=room(s,'',String,at(h));assert(!/undefined|NaN/.test(html));assert(html.includes('turntable'))}
});
import {START,PARTS,parse,format,turn,clean,surprise,isMine} from '../src/design.js';import {saveCare} from '../src/play.js';import {careTask} from '../src/treasures.js';
import {restarted} from '../src/restart.js';import {stageDone} from '../src/path.js';import {merge} from '../src/merge.js';import {nextLine,MEMORY} from '../src/lines.js';import {settings} from '../src/practice.js';import {readFileSync} from 'node:fs';
test('El minino propio admite todas las piezas y nunca texto extraño',()=>{
 let c=START;for(const k of Object.keys(PARTS))for(const _ of Object.keys(PARTS[k][1])){c=turn(c,k,1);for(const [a,l] of [[false,{}],[true,{}],[false,{face:'Triste',bust:true}],[false,{arms:true,messy:true}]])assert(!/undefined|NaN/.test(kittenArt(c,{},a,l)))}
 assert.equal(c,START);assert.equal(clean('mio:"><script>,x'),format(parse('')));assert.equal(clean('gray'),'gray');for(let i=0;i<50;i++){const x=surprise();assert(isMine(x)&&clean(x)===x)}
});
test('Cada comida y cada skincare tienen su propia tarea y premio',()=>{
 const s=fresh();s.pet={name:'Isis',color:START};const k=key(),d=ensure(s,k),h=new Date().getHours();
 s.hours={eat:[String(h).padStart(2,'0')+':00']};const t=saveCare(s,'eat');assert.equal(t.id,'care-eat');
 d.care.slots.eat=2;const n=careTask(d,'eat');assert.equal(n.id,'care-eat-2');assert.notEqual(n,t);assert.equal(careTask(d,'eat'),n);
});
test('El momento de pausa guarda cada registro con sus palabras',()=>{
 const s=fresh(),k=key();assert(saveMood(s,k,'Bien',undefined,'primero <b>'));saveMood(s,k,'',undefined,'solo gratitud');assert.equal(saveMood(s,k,''),null);
 const d=s.days[k];assert.deepEqual(d.moods.map(m=>m.note),['primero <b>','solo gratitud']);assert.equal(d.mood,'Bien');const html=moodList(d,x=>x.replaceAll('<','&lt;'));assert(html.includes('solo gratitud')&&!html.includes('primero <b>')&&html.includes('Un recuerdo'));
});
test('Las frases no vuelven hasta pasar muchas otras',()=>{
 const s=fresh(),seen=[];for(let i=0;i<90;i++){const k=shift(key(),i);assert(nextLine(s,k));assert(!nextLine(s,k));seen.push(s.line.id);for(let j=0;j<5;j++){nextLine(s,k,true);seen.push(s.line.id)}}
 assert.equal(new Set(seen).size,540);for(let i=0;i<900;i++)nextLine(s,key(),true);assert.equal(s.read.length,MEMORY);assert.equal(new Set(s.read).size,MEMORY);
});
test('Empezar de nuevo deja solo los sueños y ningún dispositivo revive lo borrado',()=>{
 const s=fresh('Gie');s.pet={name:'Isis',color:'gray'};s.coins=90;s.color='rosa';s.habits=[{id:'h',logs:{}}];const old=structuredClone(s);ensure(s,key());stageDone(s,'visa','visa-e1');
 const n=restarted(s);assert(valid(n));assert.equal(n.goals.length,13);assert(n.goals.every(g=>g.stages.every(e=>!e.done&&!e.rewarded&&e.steps.length)));assert.deepEqual([n.pet,n.coins,Object.keys(n.days).length,n.habits,n.color,n.owner],[null,0,0,undefined,'rosa','Gie']);
 for(const m of [merge(old,s,n),merge(old,n,s),merge(null,s,n)])assert.deepEqual(m,n);
 assert.equal(restarted(n,'2099-01-01').reset,'2099-01-01');assert(settings(n,'',{copy:true}).includes('Recuperar lo anterior'));
});
test('Los momentos de pausa no se pueden borrar y quedan en su historial',()=>{
 const base=fresh(),k=key();saveMood(base,k,'Bien',undefined,'uno');base.days[shift(k,-1)]={tasks:[],evidence:[],notes:'de antes'};const a=structuredClone(base),b=structuredClone(base);
 a.days[k].moods=[];saveMood(b,k,'Genial',undefined,'dos');for(const m of [merge(base,a,b),merge(base,b,a)])assert.deepEqual(m.days[k].moods.map(x=>x.note).sort(),['dos','uno']);
 const html=momentHistory(b,k,{esc:String});assert(/uno/.test(html)&&/dos/.test(html)&&!/de antes/.test(html)&&/de antes/.test(momentHistory(b,shift(k,-1),{esc:String}))&&!/mood-remove/.test(html+moodList(b.days[k],String)));
});
test('La app instalable incluye todos sus archivos',()=>{
 const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8'),html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),v=sw.match(/V='(\d+)'/)[1],js=sw.match(/const JS='([^']+)'/)[1].split(' ');
 assert.deepEqual([...js].sort(),readdirSync(new URL('../src/',import.meta.url)).filter(f=>f.endsWith('.js')&&f!=='state.js').map(f=>f.slice(0,-3)).sort());
 assert.equal([...html.matchAll(/\?v=(\d+)/g)].filter(m=>m[1]!==v).length,0);
 const m=JSON.parse(readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'));for(const i of m.icons)assert(existsSync(new URL('../'+i.src,import.meta.url)),i.src);assert(existsSync(new URL('../src/pwa/apple-180.png',import.meta.url)));
});
test('Cada estado de ánimo queda guardado y premia una vez al día',()=>{
 const s=fresh(),k=key(),total=counts(ensure(s,k)).total;
 assert.equal(saveMood(s,k,'Bien'),true);assert.equal(saveMood(s,k,'Triste'),false);assert.equal(saveMood(s,k,'<b>'),null);
 const d=s.days[k];assert.deepEqual(moods(d).map(m=>m.mood),['Bien','Triste']);assert.equal(d.mood,'Triste');assert.equal(s.coins,2);
 assert.equal(counts(d).total,total+1);assert(d.tasks.find(t=>t.id===MOOD_TASK).done);assert(d.moods[0].at);
 saveMood(s,k,'Genial');assert.equal(s.coins,2);
 const old=shift(k,-1);ensure(s,old).mood='Neutral';assert.equal(moods(s.days[old]).length,1);saveMood(s,old,'Bien');
 assert.deepEqual(moods(s.days[old]).map(m=>[m.mood,m.at]),[['Neutral',null],['Bien',null]]);
 assert(moodList(s.days[old],String).includes('Neutral'));
});
test('Icono: cada gatito de la casa tiene su manifiesto e iconos, y el creado a mano dibuja su carita',async()=>{
 const {COATS,badge}=await import('../src/face.js'),dir=new URL('../src/pwa/',import.meta.url),ids=new Set();
 for(const c of COATS){const m=JSON.parse(readFileSync(new URL(c+'.webmanifest',dir),'utf8'));ids.add(m.id);assert.equal(new URL(m.start_url,dir).href,new URL('../',import.meta.url).href);assert(m.icons.every(i=>!i.purpose));for(const i of m.icons)assert(existsSync(new URL(i.src,dir)),c+i.src);assert(existsSync(new URL(c+'-180.png',dir)))}
 assert.equal(ids.size,1);assert(badge('mio:noche,corazon,redondas,guino,verde,lengua,claras,larga,lentes').startsWith('<svg xmlns'));
 assert.notEqual(badge('gray'),badge('pink'));
});
test('Repetir un cuidado se ofrece igual que la primera vez y queda en la línea de tiempo',async()=>{
 const {saveCare,repeat,yourTurn}=await import('../src/play.js'),{memory}=await import('../src/memories.js'),s=fresh();s.pet={name:'Isis',color:'gray'};
 const t=saveCare(s,'drink'),d=ensure(s,key()),turn=()=>yourTurn(s,d,'drink',{},x=>x);assert(/care-done/.test(turn())&&/\+2/.test(turn()));
 (await import('../src/model.js')).complete(s,key(),t.id,true);const coins=s.coins;saveCare(s,'drink');assert(/care-done/.test(turn())&&!/\+2/.test(turn()));
 repeat(d,t,'x1');repeat(d,t,'x2');assert.equal(s.coins,coins);
 const html=memory(s,key(),{esc:x=>x,evidence:()=>''});assert.equal(html.split(t.title).length-1,3);assert(/Lo que logré · 3/.test(html));
});
test('Tocadiscos: el disco como archivo conserva duración, formato y volumen',async()=>{
 const {wav}=await import('../src/music.js'),b=await wav({length:4,sampleRate:32000,getChannelData:c=>Float32Array.of(0,c?-.5:.5,2,-2)},.5).arrayBuffer(),v=new DataView(b);
 assert.equal(b.byteLength,60);assert.equal(v.getUint32(24,true),32000);assert.equal(v.getUint32(40,true),16);
 assert.deepEqual([2,3,4,5,6].map(i=>v.getInt16(44+i*2,true)),[8192,-8192,32767,32767,-32767]);
});
