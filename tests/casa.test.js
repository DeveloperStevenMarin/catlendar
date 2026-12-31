import test from 'node:test';
import assert from 'node:assert/strict';
import {phase,shade} from '../src/sky.js';
import {landscape} from '../src/views.js';
import {scene} from '../src/places.js';
import {SHOP,PLACES,buy,placeOf,equipped,placedIn,putAway,hasDeck,deckOf} from '../src/treasures.js';
import {fresh,key,shift,plan,ensure,complete,fromKey} from '../src/model.js';
import {CLEAN,PRIZE,cleanDue,cleanTask,grime,mess,replan,tidyCard} from '../src/tidy.js';
import {GAMES,arcadeMenu,buyGame,byRecord,chosen,plays,extras,recordPrize} from '../src/arcade.js';
import {games,playground,BASE_GAMES} from '../src/games.js';
import {schedule} from '../src/notices.js';
import {showcase} from '../src/showcase.js';
import {interior,object} from '../src/furniture.js';
import {merge} from '../src/merge.js';
const pet={name:'Lulú',color:'gray'},start=()=>Object.assign(fresh('Nia'),{pet,created:key()});
test('La luz sigue la hora de Colombia en cualquier lugar del mundo',()=>{
 const at=t=>phase(new Date('2026-12-30T'+t+':00-05:00'));
 assert.deepEqual(['04:59','05:00','07:00','12:00','16:30','18:44','18:45','23:59','00:00'].map(at),['night','dawn','morning','afternoon','dusk','dusk','night','night','night']);
 assert.equal(shade('<path fill="url(#a)"/><b c="#fff"/>','morning'),'<path fill="url(#a)"/><b c="#fff"/>');assert(shade('<b c="#fff"/>','night')!=='<b c="#fff"/>');
});
test('Cada ventana, el jardín y el altillo cambian con las cinco luces',()=>{
 for(const i of SHOP.filter(i=>['window','vista'].includes(i.slot))){const all=['dawn','morning','afternoon','dusk','night'].map(p=>landscape(i,p));assert.equal(new Set(all).size,5,i.id);assert(all.every(x=>!/undefined|NaN/.test(x)))}
 const s=start();s.expansion=2;s.owned=SHOP.map(i=>i.id);
 for(const [k,p] of Object.entries(PLACES)){const empty=scene(s,k);for(const slot of p.slots)for(const i of SHOP.filter(i=>i.slot===slot)){s.equipped={[slot]:i.id};const h=scene(s,k);assert.notEqual(h,empty,i.id);assert(!/undefined|NaN/.test(h),i.id)}s.equipped={}}
});
test('Lo del jardín y el altillo se consigue al ampliar la casita',()=>{
 const s=start();s.coins=9999;const i=SHOP.find(i=>placeOf(i.slot)==='loft'),j=SHOP.find(i=>placeOf(i.slot)==='garden');
 assert(!buy(s,i.id)&&!buy(s,j.id));s.expansion=1;assert(!buy(s,i.id)&&buy(s,j.id));s.expansion=2;assert(buy(s,i.id));
});
test('La limpieza es semanal, programable y ensucia la casita mientras tanto',()=>{
 const s=start(),today=key(),wd=fromKey(today).getDay();
 assert.equal(grime(s),0);
 s.cleanday=(wd+1)%7;assert(!plan(s,today).tasks.some(t=>t.id===CLEAN));assert(plan(s,shift(today,1)).tasks.some(t=>t.id===CLEAN));assert(!plan(s,shift(today,3)).tasks.some(t=>t.id===CLEAN));
 const seen=[];for(let d=0;d<12;d++){s.created=shift(today,-d);seen.push(grime(s))}assert.deepEqual([...seen].sort(),seen);assert.equal(seen.at(-1),4);assert(seen.includes(1)&&seen.includes(2));
 s.created=shift(today,-12);assert(cleanDue(s));assert(plan(s,today).tasks.some(t=>t.id===CLEAN),'la atrasada sigue apareciendo');
 s.cared={swept:new Date().toISOString()};assert.equal(grime(s),1);
 const d=ensure(s,today),c=s.coins;assert(complete(s,today,CLEAN,true));assert.equal(s.coins-c,PRIZE);assert.equal(grime(s),0);assert(!cleanDue(s));
 complete(s,today,CLEAN,false);assert.equal(grime(s),1);complete(s,today,CLEAN,true);assert.equal(s.coins-c,PRIZE);
 const d2=ensure(s,shift(today,1));assert.equal(cleanTask(s,d2).prize,2);
 s.cleanday=-1;assert.equal(tidyCard(s,''),'');assert.equal(grime(s),0);
 const n=start();ensure(n,today);n.cleanday=wd;replan(n);assert(n.days[today].tasks.some(t=>t.id===CLEAN));n.cleanday=(wd+2)%7;replan(n);assert(!n.days[today].tasks.some(t=>t.id===CLEAN));
 for(const p of ['home','garden','loft'])assert(mess(4,p).length>mess(1,p).length&&!/undefined/.test(mess(4,p)));
 n.notices={};n.created=today;const list=schedule(n,new Date()).filter(x=>/limpiar el cuarto/.test(x.body));assert(list.length>=1&&list.length<=2);
});
test('Los juegos se canjean, se eligen por cuidado y se devuelven si se compraron dos veces',()=>{
 const s=start();s.coins=59;assert.equal(buyGame(s,'pipes'),null);s.coins=60;assert(buyGame(s,'pipes'));assert.equal(s.coins,0);assert.equal(chosen(s,'drink'),'pipes');assert.equal(chosen(s,'eat'),'eat');
 s.picked.drink='drink';assert.equal(chosen(s,'drink'),'drink');s.picked.drink='mice';assert.equal(chosen(s,'drink'),'drink');
 for(const x of Object.keys(extras))assert(plays[x],x);for(const x of Object.keys(games)){const h=playground(s,x);assert(!/undefined|NaN/.test(h),x)}
 const menu=arcadeMenu(s,BASE_GAMES,'');for(const x of GAMES)assert(menu.includes(x.title));assert(!/undefined|NaN/.test(menu));
 const base=start();base.coins=100;const a=structuredClone(base),b=structuredClone(base);buyGame(a,'pipes');buyGame(b,'pipes');const m=merge(base,a,b);assert.deepEqual(m.arcade,['pipes']);assert.equal(m.coins,40);
});
test('Los juegos libres premian solo al superar la propia marca',()=>{
 assert.deepEqual(GAMES.filter(x=>byRecord(x.id)).map(x=>x.id),['pairs','fishing','clouds']);
 assert.deepEqual([[0,0],[0,9],[9,8],[9,9],[9,10],[9,300],[9,300,true]].map(x=>recordPrize(...x)),[0,3,0,0,3,3,0]);
});
test('La sorpresa de un objeto solo se ve cuando ya está en la casita',()=>{
 const s=start();s.coins=9999;s.expansion=2;
 for(const i of SHOP){assert(!showcase(s,i).includes('<button type="button" class="show'),i.id);buy(s,i.id);assert(!showcase(s,i,{fresh:true}).includes('<button type="button" class="show'),i.id);assert(showcase(s,i).includes('<button type="button" class="show'),i.id);s.coins=9999}
});
test('La sala empieza vacía y cada repisa guarda cuatro adornos sin repetir',()=>{
 const s=start();s.coins=1e5;const empty=interior(s);for(const i of SHOP.filter(i=>!['wall','floor','rug','window'].includes(i.slot)))assert(!empty.includes(object(i.kind,i.color)),i.id);
 const left=SHOP.filter(i=>i.slot==='left');left.slice(0,4).forEach(i=>assert(buy(s,i.id)));assert(left.slice(0,4).every(i=>placedIn(s,i)));assert.equal(new Set(['left','left2','left3','left4'].map(k=>equipped(s,k).id)).size,4);
 assert(buy(s,left[4].id)&&placedIn(s,left[4])==='left'&&!placedIn(s,left[0]));putAway(s,left[4]);assert(!equipped(s,'left'));
 s.equipped.left='tea';s.equipped.left2='tea';s.owned.push('tea');assert(equipped(s,'left')&&!equipped(s,'left2'));
});
test('El tocadiscos se estrena con pocas huellitas y cambia de estilo',()=>{
 const s=start();assert(!hasDeck(s)&&!deckOf(s));s.coins=5;assert(buy(s,'clasico')&&hasDeck(s)&&deckOf(s).id==='clasico');s.coins=600;assert(buy(s,'ovni')&&deckOf(s).id==='ovni');
 const old=start();old.records=['x'];assert(hasDeck(old)&&deckOf(old).id==='clasico');
});
