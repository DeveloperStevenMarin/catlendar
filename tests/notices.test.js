import test from 'node:test';
import assert from 'node:assert/strict';
import {schedule,passes,quietAt,outcome} from '../src/notices.js';
import {fresh,ensure,key} from '../src/model.js';
const at=(h,m=0,d=5)=>new Date(2026,0,d,h,m),hm=x=>{const t=new Date(x.at);return t.getHours()*60+t.getMinutes()};
const base=()=>{const s=fresh();s.pet={name:'Isis',color:'orange'};s.bedtime='22:30';s.notices={};ensure(s,key(at(10)));return s};
test('Avisos: horarios propios, un solo aviso si coinciden y nada sin activarlos',()=>{
 const s=base(),list=schedule(s,at(10)),today=list.filter(x=>key(new Date(x.at))===key(at(10))).map(hm);
 assert.deepEqual(today,[750,780,1050,1140,1260,1350]);assert(list.every(x=>x.title==='Isis'&&x.body&&!/undefined/.test(x.body)));
 s.hours={bath:['12:35']};const two=schedule(s,at(10))[0];assert.equal(hm(two),750);assert(/almorzar/.test(two.body)&&/skincare/.test(two.body));
 delete s.notices;assert.deepEqual(schedule(s,at(10)),[]);
});
test('Avisos: lo ya hecho no avisa y de noche hay silencio',()=>{
 const s=base();s.notices={drink:true,brush:true,play:true};s.cared={eat:at(12).toISOString(),drink:at(9,30).toISOString()};
 const list=schedule(s,at(12,5));assert(!list.some(x=>key(new Date(x.at))===key(at(12))&&/almorzar/.test(x.body)));
 assert(list.some(x=>/agua/.test(x.body)));assert(list.length<=390);
 for(const x of list){const m=hm(x);assert(m>=420&&m<=1350,x.at+x.body);if(m===1350)assert(/dormir/.test(x.body))}
 const late=Math.max(...list.filter(x=>/agua/.test(x.body)).map(x=>+new Date(x.at)));assert(late<+at(12,5)+2*864e5+36e5);
 for(let i=1;i<list.length;i++)assert(list[i].at>list[i-1].at);
 s.bedtime='00:30';s.notices={drink:true};assert(!quietAt(s,at(23)));assert(quietAt(s,at(3)));assert(quietAt(s,at(6)));for(const x of schedule(s,at(20)))assert(hm(x)<=30||hm(x)>=420,x.at);
});
test('Avisos: los pases van firmados, vencen en menos de un día y cubren dos semanas',async()=>{
 const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']),now=Date.now(),list=await passes(k.privateKey,'https://fcm.googleapis.com/fcm/send/x',now),e=now/1000;
 const [h,b,sig]=list[0].t.split('.');assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k.publicKey,Buffer.from(sig,'base64url'),new TextEncoder().encode(h+'.'+b)));
 assert.equal(JSON.parse(Buffer.from(b,'base64url')).aud,'https://fcm.googleapis.com');
 for(let t=e;t<e+14.5*86400;t+=3600)assert(list.some(x=>x.e>t+60&&x.e<=t+82800));
});

test('Avisos: el registro distingue envío fallido, celular que lo retuvo y aviso recibido',()=>{
 const now=Date.now(),r=(x,min=40)=>outcome({due:new Date(now-min*6e4).toISOString(),status:201,...x},now);
 assert.match(r({seen:new Date(now-39.5*6e4).toISOString()}),/a tiempo/);assert.match(r({seen:new Date(now-30*6e4).toISOString()}),/10 min tarde/);
 assert.match(r({}),/no lo recibió/);assert.match(r({},3),/esperando/);assert.match(r({status:0}),/No salió/);assert.match(r({status:-1}),/renovar/);
 assert.match(r({status:400,reason:'BadWebPushTopic'}),/código 400, BadWebPushTopic/);assert.equal(r({status:400,reason:'<b>'}),'No salió (código 400)');
});
