export const slots={
 accessory:'Vestuario',wall:'Pared',window:'Ventana',rug:'Tapete',floor:'Piso',
 toy:'Juguetes',decor:'Rincón',left:'Repisa izquierda',right:'Repisa derecha',bowl:'Plato'
};
// Color swatches and object types are used for both the preview and the room.
const catalog={
 accessory:[
  ['bow','Lacito rosa',12,'bow','#fa93a9'],['crown','Corona de estrellas',35,'crown','#fbd067'],
  ['mint','Pañuelo de menta',8,'scarf','#67c4ae'],['berry','Boina de mora',47,'cap','#ae88b7'],
  ['pearl','Collar de perlas',62,'pearls','#fff9ed'],['sky','Lazo del cielo',85,'bow','#77b4e5'],
  ['forest','Boina del bosque',128,'cap','#699784'],['cherry','Pañuelo cereza',174,'scarf','#db5973'],
  ['royal','Corona de amatista',370,'crown','#c69cf6']
 ],
 wall:[
  ['oat','Rayas de vainilla',10,'stripe','#f8e5b7'],['sage','Salvia silvestre',22,'leaves','#d5e8d7'],
  ['blossom','Pétalos de sakura',48,'flowers','#f6d8e0'],['sea','Brisa azul',72,'stripe','#d2e6f6'],
  ['lavender','Flores de lavanda',120,'flowers','#e2d9f6'],['honey','Jardín de miel',185,'leaves','#ffe1ae'],
  ['night','Constelaciones',320,'stars','#68638d']
 ],
 window:[
  ['hills','Colinas verdes',14,'hills','#a4ddea'],['dusk','Atardecer de durazno',33,'sunset','#ffa788'],
  ['rain','Tarde de lluvia',58,'rain','#98b6cb'],['twilight','Luna sobre el mar',100,'night','#465283'],
  ['snow','Invierno en los Alpes',165,'snow','#aabce5'],['aurora','Aurora boreal',420,'aurora','#39597b']
 ],
 rug:[
  ['rose','Óvalo de fresa',6,'oval','#ea9a9f'],['flax','Lino con flecos',20,'woven','#e9bc84'],
  ['pond','Laguna turquesa',37,'oval','#80c1ca'],['daisy','Margarita gigante',78,'flower','#fff4da'],
  ['carpet','Telar andino',140,'woven','#c87876'],['orchid','Pétalos de orquídea',260,'flower','#b590de']
 ],
 floor:[
  ['ash','Tablas de abedul',16,'wood','#f0d7ba'],['tile','Baldosas de menta',46,'tile','#aed6cf'],
  ['walnut','Nogal cálido',80,'wood','#bc8465'],['lilac','Mosaico lila',155,'tile','#cbb6d9']
 ],
 toy:[
  ['ball','Ovillo de lana',18,'yarn','#f392ac'],['fish','Pez de peluche',28,'fish','#77bada'],
  ['car','Carrito de carreras',44,'car','#e97061'],['duck','Patito de goma',74,'duck','#ffd572'],
  ['fox','Zorrito de felpa',114,'bear','#e49559'],['whale','Pez de las profundidades',202,'fish','#7770bb']
 ],
 decor:[
  ['plant','Plantita',25,'plant','#80b38b'],['bed','Camita de nube',45,'bed','#b9b1e8'],
  ['moon','Luna mágica',55,'moon','#ffcd69'],['cactus','Cactus del desierto',68,'cactus','#7ab495'],
  ['house','Refugio de madera',160,'house','#d48864'],['teddy','Oso de miel',235,'bear','#daa969']
 ],
 left:[
  ['tales','Cuentos de bolsillo',4,'books','#7394bf'],['lily','Flores de mayo',24,'flowers','#ee94aa'],
  ['tea','Taza de té',51,'cup','#81b8ae'],['study','Birrete de graduación',92,'cap','#675989'],
  ['trip','Recuerdo de viaje',175,'globe','#88c3e8'],['clock','Reloj de París',284,'clock','#c29864']
 ],
 right:[
  ['love','Retrato de corazón',9,'frame','#ec8996'],['sprout','Suculenta mini',27,'plant','#a8c775'],
  ['light','Lámpara de lectura',64,'lamp','#fbba78'],['memory','Cámara instantánea',104,'camera','#a6a6d0'],
  ['bloom','Peonías',198,'flowers','#be7bc5'],['cabin','Casita soñada',350,'house','#db9294']
 ],
 bowl:[
  ['lemon','Plato de limón',7,'bowl','#ffce65'],['coral','Plato de coral',32,'bowl','#ff9581'],
  ['mintbowl','Porcelana del bosque',115,'bowl','#7db69f'],['gold','Platito dorado',500,'bowl','#e9ad39']
 ]
};
export const SHOP=Object.entries(catalog).flatMap(([slot,rows])=>rows.map(([id,name,cost,kind,color])=>({id,name,cost,kind,color,slot}))).sort((a,b)=>a.cost-b.cost);
export const available=(s,i)=>s.owned.includes(i.id)||s.coins>=i.cost;
export const equipped=(s,slot)=>SHOP.find(i=>i.slot===slot&&i.id===s.equipped[slot]&&s.owned.includes(i.id));

export function buy(s,id){
 const i=SHOP.find(x=>x.id===id);
 if(!i||s.owned.includes(id)||!available(s,i))return false;
 s.coins-=i.cost;s.owned.push(id);s.equipped[i.slot]=id;
 return true;
}

export const care={
 brush:{title:'Peinar',hint:'Peina tu cabello',task:'Peinarme el cabello con calma',goal:'piel',minutes:3,reply:'¡Ahora te toca peinarte a ti!'},
 bath:{title:'Bañar',hint:'Lava tu carita',task:'Mi skincare con calma',goal:'piel',minutes:5,reply:'¡Qué suave! ¿Y tu carita?'},
 walk:{title:'Pasear',hint:'Corre y respira',task:'Salir a caminar o correr y respirar al aire libre',goal:'actividad',minutes:10,reply:'¿Salimos a tomar un poco de aire?'},
 sleep:{title:'Dormir',hint:'Apaga la luz',task:'Prepararme para dormir',goal:'equilibrio',minutes:5,reply:'Dulces sueños, Angie…'},
 pet:{title:'Acariciar',hint:'Respira o medita',task:'Hacer tres respiraciones tranquilas',goal:'equilibrio',minutes:1,reply:'¡Prrrr! ¿Respiramos juntos?'},
 drink:{title:'Dar agua',hint:'Toma un vaso tú también',task:'Tomar un vaso de agua',goal:'salud',minutes:1,reply:'¡Qué fresquita! Ahora te toca a ti.'},
 eat:{title:'Dar comida',hint:'Haz una pausa para comer',task:'Comer algo con calma',goal:'salud',minutes:5,reply:'¡Gracias, Angie! ¿Ya comiste tú?'},
 play:{title:'Jugar',hint:'Estírate un minuto',task:'Estirarme durante un minuto',goal:'actividad',minutes:1,reply:'¡Otra vez, otra vez! Qué divertido.'}
};
// Comer y el skincare tienen una tarea por horario; la primera conserva el nombre de siempre.
export const careId=(d,kind)=>'care-'+kind+(d.care?.slots?.[kind]?'-'+d.care.slots[kind]:'');
export function careTask(d,kind){
 const c=care[kind],id=careId(d,kind);
 if(!c||!d.care?.[kind])return null;
 let task=d.tasks.find(t=>t.id===id);
 if(!task){
  task={id,title:c.task,minutes:c.minutes,goal:c.goal,period:kind==='sleep'?'Noche':'Personal',done:false,skipped:false,rewarded:false};
  d.tasks.push(task);
 }
 return task;
}
