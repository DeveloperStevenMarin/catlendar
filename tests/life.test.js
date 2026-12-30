import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readdirSync} from 'node:fs';
import {fresh,ensure,key,shift,counts,valid} from '../src/model.js';
import {VOICES,voice,draw} from '../src/sounds.js';
import {SONGS,score,buySong,hasSong,chord,midi} from '../src/music.js';
import {needs,NEEDS,look,lasts,energy,wait} from '../src/needs.js';import {care} from '../src/treasures.js';
import {saveMood,removeMood,moods,moodList,MOOD_TASK} from '../src/moods.js';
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
 assert.equal(voice({care:{sleep:true,asleep:true}}),'ronroneo');assert.equal(voice({}),'pide');
});
test('Las partituras son válidas y cinco discos son gratis',()=>{
 assert.equal(SONGS.filter(x=>x.cost===0).length,5);assert.equal(new Set(SONGS.map(x=>x.id)).size,SONGS.length);
 assert.deepEqual(chord('Am7'),[57,60,64,67]);assert.equal(midi('Bb3'),58);
 for(const x of SONGS){const r=score(x);assert(r.seconds>20&&r.seconds<75,x.id);assert(r.notes.every(n=>n.at>=0&&n.beats>0&&n.note<110&&(n.voice==='drum'||n.note>27)),x.id);assert.deepEqual(score(x),r)}
});
test('Los discos se canjean una vez y respetan el saldo',()=>{
 const s=fresh(),x=SONGS.find(x=>x.cost===25);assert(hasSong(s,'lluvia'));assert(!buySong(s,'lluvia'));
 s.coins=24;assert(!buySong(s,x.id));s.coins=30;assert(buySong(s,x.id));assert.equal(s.coins,5);assert(!buySong(s,x.id));assert(hasSong(s,x.id));assert(valid(s));
 assert(!records(s,'').includes('undefined'));
});
test('El minino muestra lo que le falta y se le pasa con cada cuidado',()=>{
 const s=fresh();s.pet={name:'Isis',color:'orange'};s.bedtime='22:30';const d=ensure(s,key());
 // Sin cuidar, todo le hace falta; el sueño solo aparece de noche.
 assert.equal(needs(s,d,at(12)).length,7);assert(!needs(s,d,at(20,59)).includes('tired'));assert.equal(needs(s,d,at(21))[0],'tired');assert.equal(needs(s,d,at(2))[0],'tired');
 for(const [k,x] of Object.entries(NEEDS)){
  if(k==='tired'){d.care={sleep:true};assert(!needs(s,d,at(22)).includes(k));continue}
  s.cared={[x.care]:at(12).toISOString()};const m=lasts(s,x.care);
  assert(!needs(s,d,new Date(+at(12)+(m-1)*6e4)).includes(k));assert(needs(s,d,new Date(+at(12)+m*6e4)).includes(k),k);
  assert.equal(energy(s,d,x.care,new Date(+at(12)+m*3e4)),.5);assert.equal(energy(s,d,x.care,at(11)),1);
 }
 s.cared={pet:at(12).toISOString()};s.rhythm='calm';assert(!needs(s,d,at(12,59)).includes('lonely'));s.rhythm='lively';assert(needs(s,d,at(12,15)).includes('lonely'));
 assert.equal(wait(44.2),'En 45 min');assert.equal(wait(120),'En 2 h');assert.equal(wait(95),'En 1 h 35');
 assert(Object.keys(look(Object.keys(NEEDS))).length===2);
 for(const color of ['orange','gray','cream','midnight','spots','pink'])for(const k of Object.keys(NEEDS)){const svg=kittenArt(color,{},false,look([k]));assert(!/undefined|NaN/.test(svg));if(Object.keys(look([k])).length)assert.notEqual(svg,kittenArt(color),color+k)}
 const html=room(s,'',String,at(12));assert(!/undefined|sound/.test(html));assert(html.includes('turntable'));
});
test('Cada estado de ánimo queda guardado y premia una vez al día',()=>{
 const s=fresh(),k=key(),total=counts(ensure(s,k)).total;
 assert.equal(saveMood(s,k,'Bien'),true);assert.equal(saveMood(s,k,'Triste'),false);assert.equal(saveMood(s,k,'<b>'),null);
 const d=s.days[k];assert.deepEqual(moods(d).map(m=>m.mood),['Bien','Triste']);assert.equal(d.mood,'Triste');assert.equal(s.coins,2);
 assert.equal(counts(d).total,total+1);assert(d.tasks.find(t=>t.id===MOOD_TASK).done);assert(d.moods[0].at);
 for(const m of [...d.moods])removeMood(s,k,m.id);assert.equal(d.mood,'');assert(!d.tasks.find(t=>t.id===MOOD_TASK).done);
 saveMood(s,k,'Genial');assert.equal(s.coins,2);
 const old=shift(k,-1);ensure(s,old).mood='Neutral';assert.equal(moods(s.days[old]).length,1);saveMood(s,old,'Bien');
 assert.deepEqual(moods(s.days[old]).map(m=>[m.mood,m.at]),[['Neutral',null],['Bien',null]]);
 assert(moodList(s.days[old],String).includes('Neutral'));
});
