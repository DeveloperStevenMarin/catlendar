import test from 'node:test';import assert from 'node:assert/strict';
import {fresh,plan,ensure,complete,GOALS,key,shift,weekStart} from '../src/model.js';
import {prepare,steps,focus,stuck,stageDone,saveStages,saveFocus,saveClosing,refreshToday,isAngie,calendar,road,pathPanel,CLOSE} from '../src/path.js';
import {merge} from '../src/merge.js';
import {looks,tone} from '../src/look.js';
import {saveGoal,settings} from '../src/practice.js';
const form=o=>{const f=new FormData();for(const [k,v] of Object.entries(o))for(const x of [v].flat())f.append(k,x);return f};
const MON='2026-12-28';
test('Angie, con su apodo o sin nombre en el enlace, recibe sus trece sueños con etapas',()=>{
 for(const n of ['Angie','Gie','angie','',undefined]){const s=fresh(n);assert.equal(s.goals.length,13,n);assert(s.goals.every(g=>g.stages.length>=3&&g.stages.every(e=>e.steps.length)))}
 for(const n of ['Steven','Nia'])assert.equal(fresh(n).goals.length,0);
 assert(!isAngie('Regina'));
});
test('Recuperar los sueños no toca nada de lo que ya existe',()=>{
 const today=key(),s={...fresh('Nia'),owner:'Gie',coins:40,xp:9,pet:{name:'Isis',color:'gray'}};
 s.goals=[{id:'visa',area:'futuro',title:'Mi visa',description:'mía',active:false},{id:'x',area:'amor',title:'Propia',description:''}];
 s.days={[today]:{tasks:[{id:'agua',goal:'salud',title:'Agua',done:true,rewarded:true},{id:'gym',goal:'actividad',title:'Entrenar',done:false},{id:'uni',goal:'universidad',title:'Vieja',done:true,rewarded:true}],notes:'hola',mood:'',evidence:[{id:'e',task:'agua'}]},[shift(today,-1)]:{tasks:[{id:'gym',goal:'actividad',done:false}],notes:'',evidence:[]}};
 const before=structuredClone(s);assert(prepare(s));assert(!prepare(s));
 assert.equal(s.goals.length,14);assert.equal(s.goals[0].title,'Mi visa');assert.equal(s.goals[0].active,false);assert.equal(s.goals[0].stages.length,5);
 const d=s.days[today];assert.equal(d.notes,'hola');assert.equal(d.evidence.length,1);assert(d.tasks.some(t=>t.id==='agua'&&t.done)&&d.tasks.some(t=>t.id==='uni')&&!d.tasks.some(t=>t.id==='gym')&&d.tasks.some(t=>t.path));
 assert.deepEqual(s.days[shift(today,-1)],before.days[shift(today,-1)]);assert.equal(s.coins,40);
});
test('La semana reparte un paso principal al día y descansa el domingo',()=>{
 const s=fresh(),w=Array.from({length:7},(_,i)=>steps(s,shift(MON,i)));
 assert.deepEqual(w.slice(0,6).map(d=>d[0].goal),['lenguas','empleo','lenguas','visa','lenguas','empleo']);
 assert(w[6].some(t=>t.id===CLOSE));assert([0,2,4].every(i=>w[i][1].goal==='actividad'));
 for(let i=0;i<7;i++){const min=plan(s,shift(MON,i)).tasks.reduce((n,t)=>n+t.minutes,0);assert(min>=36&&min<=55,String(min))}
 s.effort='suave';assert.equal(steps(s,MON).length,1);
});
test('Los pasos avanzan, la etapa lograda da paso a la siguiente y premia una vez',()=>{
 const s=fresh(),t=ensure(s,MON).tasks.find(t=>t.id==='step-lenguas');complete(s,MON,t.id,true);
 assert.notEqual(steps(s,shift(MON,2))[0].title,t.title);
 const c=s.coins;assert(stageDone(s,'lenguas','lenguas-e1'));assert.equal(steps(s,shift(MON,7))[0].stage,'lenguas-e2');
 stageDone(s,'lenguas','lenguas-e1',false);assert(!stageDone(s,'lenguas','lenguas-e1'));assert.equal(s.coins,c+10);
 for(const e of s.goals[1].stages)stageDone(s,'lenguas',e.id);assert(!focus(s).some(g=>g.id==='lenguas'));assert(/completo/.test(road(s,s.goals[1],'')));
});
test('Tres intentos sin hacer proponen un paso más pequeño',()=>{
 const s=fresh(),g=s.goals.find(g=>g.id==='lenguas');for(const i of [0,2,4])ensure(s,shift(MON,i));
 assert(stuck(s,g,shift(MON,7)));assert(!stuck(s,g,shift(MON,4)));complete(s,shift(MON,4),'step-lenguas',true);assert(!stuck(s,g,shift(MON,7)));
});
test('Etapas y foco se editan, también en metas propias',()=>{
 const s=fresh('Nia');saveGoal(s,form({title:'Guitarra <b>',stages:'Acordes\nPrimera canción',steps:'',area:'carrera',period:'Tarde',minutes:10,weekday:['1']}));
 const g=s.goals[0];assert.equal(g.stages.length,2);assert.equal(steps(s,MON)[0].title,'Avanzar en: Acordes');
 saveStages(s,g,form({stage:[g.stages[0].id,g.stages[1].id,''],'stage-title':['Acordes','','Tocar'],'stage-steps':['Practicar Do','','']}));
 assert.deepEqual(g.stages.map(e=>e.title),['Acordes','Tocar']);assert.equal(steps(s,MON)[0].title,'Practicar Do');
 assert.throws(()=>saveStages(s,g,form({stage:'','stage-title':'','stage-steps':'algo'})));
 for(const html of [road(s,g,''),pathPanel(s,''),calendar(s,key().slice(0,7)),settings(s,''),looks(s,'Nia','')])assert(!/undefined|<b><\/b>|Guitarra <b>/.test(html));
 const a=fresh();saveFocus(a,form({focus:['casa','casa',''],effort:'intenso'}));assert.deepEqual(focus(a).map(g=>g.id),['casa']);assert.equal(steps(a,MON)[0].minutes,25);
 saveClosing(a,form({note:' bien ',effort:'suave',focus:['visa']}));assert.equal(a.closings[weekStart(key())].note,'bien');assert.deepEqual(a.focus,['visa']);
});
test('Cambiar de foco hoy conserva lo hecho',()=>{
 const s=fresh(),d=ensure(s,key()),t=d.tasks.find(t=>t.path);complete(s,key(),t.id,true);s.focus=['casa'];refreshToday(s);
 assert(d.tasks.some(x=>x.id===t.id&&x.done));assert.equal(new Set(d.tasks.map(t=>t.id)).size,d.tasks.length);
});
test('Una etapa lograda en dos dispositivos se premia una sola vez',()=>{
 const base=fresh(),a=structuredClone(base),b=structuredClone(base);for(const x of [a,b])stageDone(x,'visa','visa-e1');
 assert.equal(merge(base,a,b).coins,10);assert(merge(base,a,b).goals.find(g=>g.id==='visa').stages[0].done);
});
test('Cada espacio tiene su color y se puede cambiar',()=>{
 assert.equal(tone({owner:'Steven'}),'azul');assert.equal(tone({owner:'Nia'}),'lila');assert.equal(tone({owner:'Gie'}),'coral');assert.equal(tone({owner:'Nia',color:'verde'}),'verde');assert.equal(tone({color:'raro'}),'coral');
});
