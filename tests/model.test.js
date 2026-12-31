import test from 'node:test';import assert from 'node:assert/strict';import {fresh,plan,ensure,complete,buy,weekly,goalStats,GOALS,shift,level,migrate} from '../src/model.js';
test('Con todos los sueños en foco, las trece metas aparecen en dos semanas',()=>{const s=fresh(),ids=new Set();s.focus=s.goals.map(g=>g.id);for(let i=0;i<14;i++)for(const t of plan(s,shift('2026-12-28',i)).tasks)ids.add(t.goal);ids.delete('personal');assert.equal(ids.size,GOALS.length)});
test('Una misión no da puntos dobles',()=>{const s=fresh(),k='2026-12-30',t=ensure(s,k).tasks[0];assert.equal(complete(s,k,t.id,true),true);complete(s,k,t.id,false);assert.equal(complete(s,k,t.id,true),false);assert.equal(s.coins,2);assert.equal(s.xp,1)});
test('Tienda protege el saldo incluso si el artículo ya se canjeó',()=>{const s=fresh();assert.equal(buy(s,'bow'),false);s.coins=34;assert.equal(buy(s,'crown'),false);s.coins=100;assert.equal(buy(s,'bow'),true);assert.equal(buy(s,'bow'),false);assert.equal(s.coins,88);assert.equal(level(s),1)});
test('Historial se calcula por fechas, no por tareas futuras',()=>{const s=fresh(),k='2026-12-30',d=ensure(s,k);complete(s,k,d.tasks[0].id,true);assert.equal(weekly(s,k).reduce((a,b)=>a+b.done,0),1);assert.equal(goalStats(s,d.tasks[0].goal).done,1);assert.equal(Object.keys(s.days).length,1)});
test('Desactivar objetivos evita nuevas misiones',()=>{const s=fresh();s.goals.find(g=>g.id==='salud').active=false;assert.ok(!plan(s,'2026-12-30').tasks.some(t=>t.goal==='salud'))});
test('Migra diario y tareas anteriores',()=>{const s=migrate({version:1,days:{'2026-12-30':{tasks:[{id:'a',title:'Hola',done:true}],note:'recuerdo'}}});assert.equal(s.days['2026-12-30'].notes,'recuerdo');assert.equal(s.xp,1)});

import {activeDays,YEAR_REWARDS} from '../src/collection.js';
test('La colección anual cuenta fechas distintas hasta hoy',()=>{
 const s=fresh(),today='2026-12-30';
 for(let i=-364;i<=1;i++){
  const k=shift(today,i),tasks=ensure(s,k).tasks;
  for(const t of tasks)complete(s,k,t.id,true);
 }
 assert.equal(activeDays(s,today),365);
 assert.equal(YEAR_REWARDS.at(-1).day,365);
 for(const t of s.days[today].tasks)complete(s,today,t.id,false);
 assert.equal(activeDays(s,today),364);
});
import {savePlan,checkHabit,managePlan,settings,habits} from '../src/practice.js';
import {collection,adoption} from '../src/adoption.js';
import {key} from '../src/model.js';
test('La rutina respeta días, pausa e historial',()=>{
 const s=fresh(),today=key(),d=ensure(s,today),fd=new FormData();
 for(const [k,v] of Object.entries({title:'Estudio',steps:'Leer\nRepasar',goal:'lenguas',period:'Tarde',minutes:5,weekday:new Date().getDay()}))fd.set(k,v);
 savePlan(s,fd);
 const id=s.routines[0].id;
 assert.equal(d.tasks.filter(t=>t.routine===id).length,2);
 assert(!plan(s,shift(today,1)).tasks.some(t=>t.routine));
 complete(s,today,id,true);managePlan(s,id,false);
 assert(d.tasks.some(t=>t.id===id&&t.done));
 assert(!plan(s,shift(today,7)).tasks.some(t=>t.routine));
 managePlan(s,id,false);
 assert.equal(plan(s,shift(today,7)).tasks.filter(t=>t.routine).length,2);
 assert.equal(complete(s,today,id,true),false);
});
test('Hábitos sin premios duplicados ni penalización',()=>{
 const s=fresh();s.habits=[{id:'h',logs:{},start:key(),title:'<b>',instead:'Leer'}];
 for(const v of ['win','retry','win','win'])checkHabit(s,'h',v);
 assert.equal(s.coins,3);assert.equal(activeDays(s,key()),1);
 assert(!habits(s,'').includes('<b></h2>'));
 assert(!/365|año|Vincular/i.test(collection(s,key(),'')+adoption()+settings(s,'')));
});
import {care,careTask,SHOP,slots,equipped,placedIn} from '../src/treasures.js';
import {market,room} from '../src/room.js';
test('Ningún nombre ni dibujo del catálogo se revela antes de reunir su precio',()=>{
 const s=fresh();s.pet={name:'Lulú',color:'spots'};
 s.expansion=2; assert(SHOP.length>=110);
 assert.equal(new Set(SHOP.map(i=>i.id)).size,SHOP.length);
 assert.equal(new Set(SHOP.map(i=>i.slot)).size,Object.keys(slots).length);
 for(const item of SHOP){
  s.coins=item.cost-1;
  assert(!market(s,item.slot,'').includes('<b>'+item.name+'</b>'));
  assert(!buy(s,item.id));
  s.coins++;
  assert(market(s,item.slot,'').includes('<b>'+item.name+'</b>'));
  assert(buy(s,item.id));
  assert.equal(s.coins,0);
  assert.equal(equipped(s,placedIn(s,item)),item);
  assert(market(s,'owned','').includes('<b>'+item.name+'</b>'));
  const html=room(s,'',String);
  assert(!html.includes('undefined'));
 }
});
test('Cada cuidado requiere confirmación y solo da huellitas una vez por día',()=>{
 const s=fresh(),d=ensure(s,key());
 d.care={};
 for(const kind of Object.keys(care)){
  assert.equal(careTask(d,kind),null);
  d.care[kind]=true;
  const t=careTask(d,kind);
  assert.equal(t.done,false);
  assert(complete(s,key(),t.id,true));
  assert.equal(careTask(d,kind),t);
  assert(!complete(s,key(),t.id,true));
 }
 assert.equal(s.coins,2*Object.keys(care).length);
 assert.equal(ensure(s,shift(key(),1)).care,undefined);
 assert(!adoption().includes('name="owner"'));
});
import {saveCare,bedtimeMessage} from '../src/play.js';
import {upgrade} from '../src/expansion.js';
import {dailyLine,messages} from '../src/lines.js';
test('Muchas fechas consecutivas, incluso el día bisiesto, reciben mensajes diferentes',()=>{
 const days=Array.from({length:messages.length},(_,i)=>shift('2027-01-01',i));
 assert(days.includes('2028-02-29'));
 assert.equal(new Set(days.map(dailyLine)).size,messages.length);
 assert(messages.length>950);assert.equal(new Set(messages).size,messages.length);
 assert(days.map(dailyLine).every(x=>!!x&&!/[<>]/.test(x)));
 assert.equal(dailyLine(days[0]),dailyLine(shift(days[0],messages.length)));
});
test('La rutina de sueño usa la hora preferida y la tarea espera confirmación',()=>{
 const s=fresh();s.pet={name:'Isis'};s.bedtime='21:15';
 const d=ensure(s,key()),len=d.tasks.length;
 assert(bedtimeMessage(s,d,new Date(2026,10,1,21,4)).includes('21:15'));
 const task=saveCare(s,'sleep');
 assert.equal(task.done,false);assert(task.title.includes('21:15'));assert(d.care.asleep);
 saveCare(s,'sleep');assert.equal(d.tasks.length,len+1);
 assert.equal(s.coins,0);assert(complete(s,key(),task.id,true));assert.equal(s.coins,2);
 assert(!bedtimeMessage(s,d,new Date(2026,10,1,21,4)));
 assert.equal(saveCare(s,'bath').goal,'piel');assert(!d.care.asleep);
 assert.equal(saveCare(s,'walk').goal,'actividad');
});
test('La ampliación y la segunda adopción respetan saldo, orden y primer minino',()=>{
 const s=fresh();s.pet={name:'Isis',color:'gray'};s.coins=599;
 assert(!upgrade(s,'garden'));s.coins=5300;
 assert(!upgrade(s,'loft'));assert(upgrade(s,'garden'));assert(!upgrade(s,'garden'));
 assert(upgrade(s,'loft'));assert.equal(s.coins,3500);
 assert(!upgrade(s,'friend',s.pet));assert(!upgrade(s,'friend',{name:'  ',color:'spots'}));
 assert(upgrade(s,'friend',{name:'Miel',color:'orange'}));
 assert.equal(s.coins,0);assert.equal(s.friend.name,'Miel');assert.equal(s.pet.name,'Isis');
 s.coins=4000;assert(!upgrade(s,'friend',{name:'Luna',color:'cream'}));
});
