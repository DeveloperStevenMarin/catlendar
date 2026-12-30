import {cp,mkdir,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});await cp('index.html','dist/index.html');for(const f of ['manifest.webmanifest','sw.js'])await cp(f,'dist/'+f);await cp('src','dist/src',{recursive:true});console.log('Build listo: dist/');
