import test from 'node:test';
import assert from 'node:assert/strict';
import {nudge,setHour,setHalf,setMinute} from '../src/pick.js';
test('el selector de hora conserva el resto de la hora y nunca sale del día',()=>{
 assert.equal(nudge('23:59',1),'00:00');assert.equal(nudge('00:00',-1),'23:59');
 assert.equal(setHour('13:20',12),'12:20');assert.equal(setHour('09:20',12),'00:20');assert.equal(setHour('19:05',3),'15:05');
 assert.equal(setHalf('12:30',0),'00:30');assert.equal(setHalf('00:30',1),'12:30');assert.equal(setHalf('19:00',1),'19:00');
 assert.equal(setMinute('07:33',5),'07:05');
});
