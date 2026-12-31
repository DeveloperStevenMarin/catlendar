import test from 'node:test';import assert from 'node:assert/strict';
import {fresh,ensure,complete,buy,key,shift,valid} from '../src/model.js';
import {merge,pack,unpack,stable} from '../src/merge.js';
import {saveMood,moods} from '../src/moods.js';import {saveCare} from '../src/play.js';
import {award,MEDALS,medalPanel,medalBook,streak} from '../src/achievements.js';
import {memory,totals} from '../src/memories.js';import {momentHistory} from '../src/moods.js';import {games,playground} from '../src/games.js';import {care,SHOP} from '../src/treasures.js';
import {checkHabit} from '../src/practice.js';import {buySong,SONGS} from '../src/music.js';import {upgrade} from '../src/expansion.js';import {log} from '../src/diary.js';
const today='2026-12-30',copy=structuredClone;
const start=()=>{const s=fresh();s.pet={name:'Lulú',color:'gray'};s.coins=100;s.habits=[{id:'h',title:'Redes',instead:'Leer',start:today,logs:{}}];ensure(s,today);return s};
test('Dos dispositivos conservan todo lo que hizo cada uno',()=>{
 const base=start(),a=copy(base),b=copy(base),[x,y]=base.days[today].tasks;
 complete(a,today,x.id,true);saveMood(a,today,'Bien');a.days[today].notes='Desde el celular';a.days[today].evidence.push({id:'e1',task:x.id,title:'Foto',note:'',photo:true,uploaded:true});
 complete(b,today,y.id,true);saveMood(b,today,'Triste');b.days[today].notes='Desde el computador';buy(b,'bow');ensure(b,shift(today,-1)).notes='Ayer';saveCare(b,'eat',today,5);
 for(const [m,t] of [[a,b],[b,a]]){
  const s=merge(base,m,t),d=s.days[today];assert(valid(s));
  assert(d.tasks.find(t=>t.id===x.id).done&&d.tasks.find(t=>t.id===y.id).done);
  assert.deepEqual(moods(d).map(m=>m.mood).sort(),['Bien','Triste']);assert(d.notes.includes('celular')&&d.notes.includes('computador'));
  assert.equal(d.evidence.length,1);assert.equal(s.days[shift(today,-1)].notes,'Ayer');assert(s.owned.includes('bow'));assert(d.care.eat);assert.equal(s.games.eat.best,5);
  // 100 + dos tareas + una pausa contada una sola vez - 12 del lacito
  assert.equal(s.coins,100+4+2-12);assert.equal(s.xp,3);
 }
});
test('La misma tarea, hábito o compra en ambos lados se cuenta una vez',()=>{
 const base=start();base.coins=2000;const a=copy(base),b=copy(base),id=base.days[today].tasks[0].id,disc=SONGS.find(x=>x.cost);
 for(const s of [a,b]){complete(s,today,id,true);checkHabit(s,'h','win',today);buy(s,'bow');buySong(s,disc.id);upgrade(s,'garden')}
 const s=merge(base,a,b);assert.equal(s.coins,a.coins);assert.equal(s.xp,a.xp);assert.equal(s.expansion,1);assert.equal(s.owned.length,1);
 // Sin una versión común tampoco se duplica un historial idéntico.
 const z=fresh();for(const k of [today,shift(today,-1)])for(const t of ensure(z,k).tasks)complete(z,k,t.id,true);buy(z,'bow');
 const twice=merge(null,z,copy(z));assert.equal(twice.coins,z.coins);assert.equal(twice.xp,z.xp);
});
test('Quitar algo en un dispositivo no lo revive el otro',()=>{
 const base=start();saveMood(base,today,'Bien');base.owned=['bow'];base.equipped={accessory:'bow'};base.disabled=['agua'];
 const a=copy(base),b=copy(base);a.days[today].moods=[];delete a.equipped.accessory;a.disabled=[];a.cared={pet:'2026-12-30T10:00:00Z'};b.cared={pet:'2026-12-30T11:00:00Z'};b.days[today].notes='hola';
 const s=merge(base,a,b);assert.equal(s.days[today].moods.length,base.days[today].moods.length);assert.deepEqual(s.equipped,{});assert.deepEqual(s.disabled,[]);assert.equal(s.cared.pet,'2026-12-30T11:00:00Z');assert.equal(s.days[today].notes,'hola');
});
test('La copia base compacta se recupera igual y el orden de las claves no importa',()=>{
 const base=start();for(let i=1;i<9;i++)ensure(base,shift(today,-i));const s=copy(base);complete(s,today,s.days[today].tasks[0].id,true);ensure(s,shift(today,1));
 const packed=JSON.parse(JSON.stringify(pack(base,s)));assert.deepEqual(Object.keys(packed.days),[today]);assert.equal(stable(unpack(packed,s)),stable(base));
 assert.equal(stable({a:1,b:[{c:2,d:3}]}),stable({b:[{d:3,c:2}],a:1}));
});
test('Las medallas se ganan una vez y no se pierden',()=>{
 const s=start(),t=key();assert.equal(award(s,t).length,0);
 for(const k of Object.keys(care))saveCare(s,k);const before=s.coins,won=award(s,t);for(const id of ['completo','ronroneo','trio'])assert(won.some(m=>m.id===id),id);assert.equal(s.coins-before,won.reduce((n,m)=>n+m.prize,0));assert.equal(award(s,t).length,0);
 for(let i=1;i<7;i++)saveCare(s,'eat',shift(t,-i));assert.equal(streak(s,t),7);assert(award(s,t).some(m=>m.id==='semana'));
 s.days={};assert(medalPanel(s,t).includes(Object.keys(s.medals).length+' de '+MEDALS.length));for(const m of MEDALS)assert(medalBook(s,t).includes(m.name));assert.equal(new Set(MEDALS.map(m=>m.id)).size,MEDALS.length);assert(!/undefined|NaN/.test(medalPanel(s,t)));
});
test('Recuerdos muestra todo lo registrado, incluso días solo con hábitos',()=>{
 const s=start(),k=key(),d=ensure(s,k);s.habits[0].start='2020-01-01';complete(s,k,d.tasks[0].id,true);saveMood(s,k,'Genial');d.notes='<b>gracias</b>';
 saveCare(s,'bath',k,9);saveCare(s,'bath',k,4);log(d,'x',{type:'buy',what:'Lacito rosa'});checkHabit(s,'h','win');checkHabit(s,'h','retry',shift(k,-3));
 const esc=x=>String(x??'').replaceAll('<','&lt;'),show=k=>momentHistory(s,k,{esc})+memory(s,k,{esc,evidence:()=>''}),html=show(k);
 for(const x of [d.tasks[1].title,'Genial','&lt;b>gracias','Bañar','2 veces · 9 burbujas','Lacito rosa','Redes'])assert(html.includes(x),x);
 assert(show(shift(k,-3)).includes('día difícil'));assert(!/undefined|NaN/.test(html));assert.equal(totals(s,k)[1][1],1);assert.equal(totals(s,shift(k,-9))[0][1],0);assert(/no hay momentos/.test(show(shift(k,-3)))&&!show(shift(k,-3)).includes('Lacito'));
 for(const kind of Object.keys(care)){assert(games[kind]);assert(!playground(s,kind).includes('undefined'))}
});
import {readLink,owner} from '../src/connect.js';import {saveGoal,savePlan} from '../src/practice.js';import {plan} from '../src/model.js';import {lineToday,messages} from '../src/lines.js';
test('Cada enlace dice de quién es y no acepta nombres peligrosos',()=>{
 const k='a1'.repeat(32);assert.deepEqual(readLink('#angie/'+k),{token:k,name:'Angie'});assert.deepEqual(readLink('#acceso='+k),{token:k,name:''});
 assert.equal(readLink('#angie/'+k.slice(1)),null);assert.equal(readLink('#'),null);assert(!/[<>"&]/.test(readLink('#%3Cimg%20src%22%3E/'+k).name));
 assert.equal(owner({}),'Angie');assert.equal(owner({owner:'<b>Nia</b>'}).includes('<'),false);
});
test('Un espacio nuevo empieza sin metas y crea las suyas con pasos diarios',()=>{
 const s=fresh('Nia'),k=key();assert.equal(s.goals.length,0);assert.equal(plan(s,k).tasks.length,0);assert.equal(fresh().goals.length,13);
 const form=o=>{const f=new FormData();for(const [k,v] of Object.entries(o))for(const x of [v].flat())f.append(k,x);return f};
 assert.throws(()=>saveGoal(s,form({title:'',area:'bienestar'})));ensure(s,k);const id=saveGoal(s,form({title:'Correr 5 km',area:'bienestar'}));
 for(const title of ['Caminar','Estirar'])savePlan(s,form({title,goal:id,minutes:10,period:'Mañana',weekday:[0,1,2,3,4,5,6]}));
 assert.equal(s.goals.length,1);assert.equal(s.days[k].tasks.length,2);assert.equal(plan(s,shift(k,1)).tasks.length,2);assert(valid(s));
 for(let i=0;i<messages.length;i++)assert(!/Angie|Steven/.test(lineToday({line:{day:k,id:i}},k,'Nia')));
 const joined=merge(null,fresh('Nia'),start());assert.equal(joined.pet.name,'Lulú');
});
test('Los logros anteriores reciben sus huellitas y dos dispositivos no las cobran dos veces',()=>{
 const s=start(),t=key();s.medals={semana:t};const n=s.coins;award(s,t);assert(s.coins-n>=15&&s.prizes.includes('semana'));
 const base=start();delete base.prizes;const a=copy(base),b=copy(base);for(const x of [a,b]){saveCare(x,'pet',t);award(x,t)}
 const u=merge(base,a,b);assert.equal(u.coins,a.coins);assert.deepEqual([...u.prizes].sort(),[...a.prizes].sort());
});
import {showcase} from '../src/showcase.js';import {KINDS as DRAWINGS} from '../src/objects.js';
test('Cada objeto tiene dibujo propio y su vitrina',()=>{
 const s=start();s.pet??={name:'Lulú',color:'gray'};s.coins=9999;
 for(const i of SHOP){if(!['wall','floor','rug','window','mat','vista'].includes(i.slot))assert(DRAWINGS.includes(i.kind),i.kind);const h=showcase(s,i);assert(h.includes(i.name)&&!/undefined|NaN/.test(h),i.id)}
});
