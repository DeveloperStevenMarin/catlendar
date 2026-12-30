import test from 'node:test';
import assert from 'node:assert/strict';
import {best,report,verdict} from '../src/soundtest.js';
const r=(actual,directa,holgada,reproductor,archivo=.3)=>Object.entries({actual,directa,holgada,reproductor,archivo}).map(([id,heard])=>({id,heard}));
test('Prueba de sonido: cambia de vía solo con ventaja clara',()=>{
 assert.equal(best(r(5.5,5.2,5.8,.4)),'reproductor');
 assert.equal(best(r(.6,.4,.5,.3)),'actual');
 assert.equal(best(r(null,null,2,null)),'holgada');
 assert.equal(best(r(null,null,null,null)),null);
});
test('Prueba de sonido: el resultado no afirma de más',()=>{
 assert.match(verdict(r(.4,.4,.4,.4)),/no está en la salida/);
 assert.match(verdict(r(5,5,5,5)),/tardaron/);
 assert.match(verdict(r(5,5,5,.4)),/reproductor/);
 assert.match(verdict(r(null,null,null,null,null)),/volumen/);
 assert.match(report(r(5,null,5,.4),'Mozilla (Linux; Android 10; K) Chrome/158.0.0.0'),/directa: no se oyó/);
});
