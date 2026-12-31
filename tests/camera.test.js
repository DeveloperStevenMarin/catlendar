import test from 'node:test';import assert from 'node:assert/strict';
import {opensAlone} from '../src/camera.js';
test('Cámara: se abre sola con permiso o si ya se usó, nunca si está bloqueada ni la primera vez',()=>{
 assert.equal(opensAlone('granted',false),true);
 assert.equal(opensAlone('prompt',true),true);
 assert.equal(opensAlone('',true),true);
 assert.equal(opensAlone('prompt',false),false);
 assert.equal(opensAlone('',false),false);
 assert.equal(opensAlone('denied',true),false);
});
