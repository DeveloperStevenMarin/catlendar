// Un minino a la medida. El diseño viaja como texto en el color del minino: "mio:miel,rayas,…".
export const PARTS={
 fur:['Pelaje',{miel:'Miel',nube:'Nube',crema:'Crema',nieve:'Nieve',noche:'Noche',cacao:'Cacao',rosa:'Rosa',menta:'Menta',lavanda:'Lavanda'}],
 coat:['Marcas',{rayas:'Rayitas',liso:'Liso',manchas:'Manchitas',antifaz:'Antifaz',estrella:'Estrella',corazon:'Corazón'}],
 ears:['Orejas',{punta:'De punta',redondas:'Redondas',caidas:'Caídas',plumitas:'Con plumitas'}],
 eyes:['Ojitos',{redondos:'Redondos',brillantes:'Brillantes',rasgados:'Rasgados',sonados:'Soñadores',guino:'Guiño'}],
 iris:['Color de ojos',{cafe:'Café',verde:'Verde',azul:'Azul',ambar:'Ámbar',violeta:'Violeta'}],
 mouth:['Boca',{sonrisa:'Sonrisa',lengua:'Lengüita',colmillos:'Colmillitos',risa:'Risa'}],
 paws:['Garritas',{claras:'Claras',medias:'Con medias',iguales:'Del pelaje',unas:'Uñitas rosas'}],
 tail:['Colita',{larga:'Larga',esponjosa:'Esponjosa',anillos:'Con anillos',corta:'Pompón'}],
 extra:['Accesorio',{nada:'Ninguno',flor:'Flor',mono:'Moño',panuelo:'Pañuelo',campanita:'Campanita',lentes:'Lentes'}]
};
const keys=Object.keys(PARTS);
export const FURS={miel:['#f7bd7c','#d97f45','#7f4838','#fff3d9'],nube:['#bccae6','#8194c0','#474967','#f1f6ff'],crema:['#fbe6c0','#d9a56b','#82584a','#fffaf0'],nieve:['#fffdfa','#d8cdd3','#6d5a62','#ffffff'],noche:['#5a5070','#38324a','#29223a','#e4d9fa'],cacao:['#b98465','#805039','#4a2d28','#f7e3d1'],rosa:['#ffc4d5','#e08ba5','#86465a','#fff4f7'],menta:['#bfe3cf','#79b79b','#3c6154','#f5fff9'],lavanda:['#d5c5ee','#a088cb','#574579','#faf6ff']};
export const IRIS={cafe:'#5a3a33',verde:'#4b9a63',azul:'#4186c9',ambar:'#d68f1f',violeta:'#8b5fc4'};
export const isMine=c=>String(c||'').startsWith('mio:');
export function parse(code){const v=isMine(code)?code.slice(4).split(','):[];return Object.fromEntries(keys.map((k,i)=>[k,Object.hasOwn(PARTS[k][1],v[i]||'')?v[i]:Object.keys(PARTS[k][1])[0]]))}
export const format=d=>'mio:'+keys.map(k=>d[k]).join();
export const START=format(parse('mio:lavanda,estrella,plumitas,brillantes,violeta,sonrisa,medias,esponjosa,flor'));
export const clean=c=>isMine(c)?format(parse(c)):c;
export function turn(code,part,step){const d=parse(code),all=Object.keys(PARTS[part][1]);d[part]=all[(all.indexOf(d[part])+step+all.length)%all.length];return format(d)}
export const surprise=()=>format(Object.fromEntries(keys.map(k=>{const all=Object.keys(PARTS[k][1]);return [k,all[Math.floor(Math.random()*all.length)]]})));
const pick=(k,o)=>o[k];
// Piezas del dibujo. c: pelaje, m: marcas, k: contorno, b: claro.
export function draw(code,{asleep}={}){
 const d=parse(code),[c,m,k,b]=FURS[d.fur],iris=IRIS[d.iris],dark=d.fur==='noche',line=dark?b:k,two=x=>x+`<g transform="matrix(-1 0 0 1 220 0)">${x}</g>`,S=`stroke="${k}" stroke-width="3.5"`;
 const pointy=d.ears==='punta'||d.ears==='plumitas';
 const head=pointy?'M34 75Q29 10 42 14L82 40Q110 31 138 40L178 14Q191 10 186 75C212 137 149 146 110 146S8 137 34 75Z':'M34 78Q42 38 110 35Q178 38 186 78C212 137 149 146 110 146S8 137 34 78Z';
 const back=pick(d.ears,{redondas:two(`<circle cx="52" cy="42" r="25" ${S} fill="${c}"/><circle cx="52" cy="42" r="13" fill="#f5a7a5"/>`)})||'';
 const front=pick(d.ears,{punta:two('<path d="M43 31l22 18-22 12Z" fill="#f5a7a5"/>'),plumitas:two(`<path d="M43 31l22 18-22 12Z" fill="#f5a7a5"/><path d="M41 15Q32 9 33-2Q41 2 43 9Q48 0 55 2Q54 11 47 17Z" fill="${m}" stroke="${k}" stroke-width="2"/>`),caidas:two(`<path d="M40 60Q38 33 61 31Q84 32 84 44Q77 47 71 63Q63 81 50 80Q40 77 40 60Z" ${S} fill="${m}"/>`)})||'';
 const mask=pick(d.coat,{
  rayas:`<path stroke="${m}" stroke-width="7" d="M94 42l3 14m13-16v20m16-18-3 14M36 92l14 3m-14 9 12 1m136-13-14 3m14 9-12 1"/>`,
  manchas:`<path d="M31 88Q34 42 74 40Q101 54 86 86Q62 106 31 88Z" fill="${m}"/><path d="M150 39Q182 44 187 78Q174 82 162 66Q148 55 150 39Z" fill="${m}" opacity=".75"/>`,
  antifaz:`<path d="M52 83Q56 58 82 63Q110 76 138 63Q164 58 168 83Q172 121 143 128Q110 140 77 128Q48 121 52 83Z" fill="${m}" opacity=".6"/>`,
  estrella:`<path d="M110 40l5 10 11 1.5-8 8 2 11-10-5-10 5 2-11-8-8 11-1.500Z" fill="${dark?'#ffe08a':m}"/>`,
  corazon:`<path d="M110 71Q88 57 97 47Q105 41 110 50Q115 41 123 47Q132 57 110 71Z" fill="${dark?'#f4a3bd':m}"/>`})||'';
 const round=(x,w,h)=>`<ellipse cx="${x}" cy="86" rx="${w}" ry="${h}" fill="${iris}" stroke="${dark?b:k}" stroke-width="2.4"/><ellipse cx="${x}" cy="87" rx="${w*.5}" ry="${h*.62}" fill="#2c2230"/><circle cx="${x-w*.3}" cy="${86-h*.4}" r="${w*.32}" fill="#fff"/>`;
 const shut=(x,up)=>`<path d="M${x-10} 87q10 ${up?-13:11} 20 0" stroke="${line}" fill="none" stroke-width="4.5"/>`;
 const eye=x=>asleep||d.eyes==='sonados'?shut(x)+(asleep?'':`<path d="M${x-9} 92l-4 4m11-1v5m9-8 4 4" stroke="${line}" stroke-width="2.4"/>`):d.eyes==='guino'&&x===143?shut(x,true):d.eyes==='brillantes'?round(x,12,13)+`<circle cx="${x+4}" cy="92" r="2.4" fill="#fff"/>`:d.eyes==='rasgados'?`<path d="M${x-13} ${x<110?81:87}Q${x} 72 ${x+13} ${x<110?87:81}Q${x} 102 ${x-13} ${x<110?81:87}Z" fill="${iris}" stroke="${line}" stroke-width="2.6"/><ellipse cx="${x}" cy="86" rx="3" ry="7" fill="#2c2230"/><circle cx="${x-3}" cy="82" r="2" fill="#fff"/>`:round(x,9.5,11);
 const smile='<path d="M110 109v5q-8 10-15 2m15-2q8 10 15 2" stroke="#714748" stroke-width="3" fill="none"/>';
 const mouth=pick(d.mouth,{sonrisa:smile,lengua:'<path d="M105 116q0 12 6 12t6-12Z" fill="#f58f9c" stroke="#b85f6c" stroke-width="1.5"/>'+smile,colmillos:'<path d="M99 118l3 8 4-7Zm22 0-3 8-4-7Z" fill="#fff" stroke="#714748" stroke-width="1.5"/>'+smile,risa:'<path d="M97 112h26q-1 17-13 17t-13-17Z" fill="#8d4650" stroke="#714748" stroke-width="3"/><path d="M103 123q7-6 14 0-7 8-14 0Z" fill="#f49b9b"/>'});
 const curve='M163 159Q209 166 201 113Q198 101 191 112',tail=pick(d.tail,{
  larga:`<path d="${curve}" stroke="${k}" stroke-width="21" fill="none"/><path d="${curve}" stroke="${m}" stroke-width="15" fill="none"/>`,
  esponjosa:`<path d="${curve}" stroke="${k}" stroke-width="34" fill="none"/><path d="${curve}" stroke="${m}" stroke-width="28" fill="none"/><path d="M201 113Q198 101 191 112" stroke="${b}" stroke-width="20" fill="none"/>`,
  anillos:`<path d="${curve}" stroke="${k}" stroke-width="22" fill="none"/><path d="${curve}" stroke="${c}" stroke-width="16" fill="none"/><path d="${curve}" stroke="${m}" stroke-width="16" stroke-dasharray="9 13" stroke-linecap="butt" fill="none"/>`,
  corta:`<circle cx="171" cy="149" r="17" ${S} fill="${b}"/>`});
 const pads=x=>`<path d="M${x-7} 173v-6m7 6v-7m7 7v-6" stroke="${k}" stroke-width="2.2"/>`;
 const paw=(side,x)=>`<path class="foot ${side}" d="M${x-14} 164q11-18 28 0v11H${x-14}Z" stroke="${k}" stroke-width="3" fill="${pick(d.paws,{claras:b,medias:m,iguales:c,unas:b})}"/>${d.paws==='unas'?`<path d="M${x-8} 174v-3m8 3v-4m8 4v-3" stroke="#ef6f97" stroke-width="5"/>`:pads(x)}`;
 const flower=[0,72,144,216,288].map(a=>`<circle cx="0" cy="-10" r="7.5" transform="rotate(${a})" fill="#ff9fb8" stroke="#c25f7d" stroke-width="1.5"/>`).join('');
 const bowtie='<path d="M0 0L-19-12Q-25 0-19 12ZM0 0L19-12Q25 0 19 12Z" fill="#ef7f9c" stroke="#a84863" stroke-width="2.5"/><circle r="6" fill="#ffb3c6" stroke="#a84863" stroke-width="2.5"/>';
 const extra=pick(d.extra,{flor:`<g transform="translate(159 47)">${flower}<circle r="6" fill="#ffd97a"/></g>`,mono:`<g transform="translate(157 42) rotate(18)">${bowtie}</g>`,lentes:`<g fill="#ffffff44" stroke="${dark?'#ffe08a':'#4b3936'}" stroke-width="4"><circle cx="77" cy="86" r="19"/><circle cx="143" cy="86" r="19"/><path d="M96 84q14-9 28 0M58 82l-16-5m120 5 16-5" fill="none"/></g>`})||'';
 const collar=pick(d.extra,{panuelo:'<path d="M62 137q48 20 96 0l-6 9-31 11-13 18-13-18-27-11Z" fill="#6fb7ae" stroke="#3f7770" stroke-width="2.5"/><circle cx="95" cy="151" r="2.5" fill="#fff"/><circle cx="122" cy="151" r="2.5" fill="#fff"/><circle cx="109" cy="162" r="2.5" fill="#fff"/>',campanita:'<path d="M64 139q46 18 92 0" stroke="#c94f5f" stroke-width="8" fill="none"/><circle cx="110" cy="155" r="10" fill="#ffd460" stroke="#a9761f" stroke-width="2.5"/><path d="M103 154h14m-7 4v4" stroke="#a9761f" stroke-width="2.5"/>'})||'';
 return {palette:[c,m,k,b],head,back,front,mask,eyes:eye(77)+eye(143),mouth,tail,feet:paw('left',80)+paw('right',140),extra,collar,line,dark,resting:asleep||d.eyes==='sonados',wink:d.eyes==='guino'};
}
// Constructor sencillo: una fila por parte, con flechas.
export function builder(code,art,icons){
 const d=parse(code);
 return `<div class="builder" data-code="${format(d)}"><div class="builder-cat">${art(format(d))}</div><div class="parts">${keys.map(k=>`<div role="group" aria-label="${PARTS[k][0]}"><button type="button" data-mix="${k}" data-step="-1" aria-label="${PARTS[k][0]}: anterior">${icons.prev}</button><span><small>${PARTS[k][0]}</small><b aria-live="polite">${PARTS[k][1][d[k]]}</b></span><button type="button" data-mix="${k}" data-step="1" aria-label="${PARTS[k][0]}: siguiente">${icons.next}</button></div>`).join('')}</div><button type="button" class="secondary" data-mix="todo">${icons.spark} Sorpréndeme</button></div>`;
}
