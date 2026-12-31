export const slots={
 accessory:'Vestuario',wall:'Pared',window:'Ventana',rug:'Tapete',floor:'Piso',
 toy:'Juguetes',decor:'Rincón',left:'Repisa izquierda',right:'Repisa derecha',bowl:'Plato',deck:'Tocadiscos',
 tree:'Jardín · Árbol',bed:'Jardín · Flores',water:'Jardín · Agua',yard:'Jardín · Juegos',fence:'Jardín · Luces',
 vista:'Ático · Vista',shelves:'Ático · Mueble',nook:'Ático · Rincón',mat:'Ático · Tapete',string:'Ático · Luces'
};
// Los espacios de la casita que hay que ampliar antes de poder decorarlos.
export const PLACES={garden:{name:'el jardín',need:1,slots:['tree','bed','water','yard','fence']},loft:{name:'el ático',need:2,slots:['vista','shelves','nook','mat','string']}};
export const placeOf=slot=>Object.keys(PLACES).find(k=>PLACES[k].slots.includes(slot))||'home';
export const open=(s,slot)=>(s.expansion||0)>=(PLACES[placeOf(slot)]?.need||0);
// Color swatches and object types are used for both the preview and the room.
const catalog={
 accessory:[
  ['bow','Lacito rosa',12,'bow','#fa93a9'],['crown','Corona de estrellas',35,'crown','#fbd067'],
  ['mint','Pañuelo de menta',8,'scarf','#67c4ae'],['berry','Boina de mora',47,'cap','#ae88b7'],
  ['pearl','Collar de perlas',62,'pearls','#fff9ed'],['sky','Lazo del cielo',85,'bow','#77b4e5'],
  ['forest','Boina del bosque',128,'cap','#699784'],['cherry','Pañuelo cereza',174,'scarf','#db5973'],
  ['royal','Corona de amatista',370,'crown','#c69cf6'],
  ['sunhat','Gorrito de fresa',18,'berry','#f28a94'],['party','Gorrito de fiesta',28,'party','#8cc7e8'],
  ['specs','Gafitas de lectura',40,'glasses','#c0667a'],['jingle','Cascabel dorado',56,'bell','#fbd067'],
  ['winter','Bufanda de invierno',76,'knit','#7ea6d8'],['garland','Corona de margaritas',110,'wreath','#ffb3c4'],
  ['chefhat','Gorro de chef',150,'chef','#fff7ec'],['wizard','Sombrero de hechicera',240,'witch','#8a75c9'],
  ['halo','Aureola de angelito',620,'halo','#ffd873']
 ],
 wall:[
  ['oat','Rayas de vainilla',10,'stripe','#f8e5b7'],['sage','Salvia silvestre',22,'leaves','#d5e8d7'],
  ['blossom','Pétalos de sakura',48,'flowers','#f6d8e0'],['sea','Brisa azul',72,'stripe','#d2e6f6'],
  ['lavender','Flores de lavanda',120,'flowers','#e2d9f6'],['honey','Jardín de miel',185,'leaves','#ffe1ae'],
  ['night','Constelaciones',320,'stars','#68638d'],
  ['picnic','Cuadros de picnic',15,'gingham','#f4b9b4'],['cloudy','Cielo de nubes',38,'clouds','#bfdcf2'],
  ['paws','Camino de huellitas',60,'paws','#f3cfae'],['crush','Lluvia de corazones',95,'hearts','#f7bccb'],
  ['pines','Bosque de pinos',150,'forest','#a9c9b2'],['rainbow','Arcoíris de algodón',240,'rainbow','#d9c5f0']
 ],
 window:[
  ['hills','Colinas verdes',14,'hills','#a4ddea'],['dusk','Atardecer de durazno',33,'sunset','#ffa788'],
  ['rain','Tarde de lluvia',58,'rain','#98b6cb'],['twilight','Luna sobre el mar',100,'night','#465283'],
  ['snow','Invierno en los Alpes',165,'snow','#aabce5'],['aurora','Aurora boreal',420,'aurora','#39597b'],
  ['beach','Playa turquesa',46,'beach','#bfe8f2'],['sakura','Primavera en Kioto',135,'sakura','#cfe6f5'],
  ['paris','Noche en París',290,'city','#4a4478'],['space','Paseo entre planetas',680,'space','#33305f']
 ],
 rug:[
  ['rose','Óvalo de fresa',6,'oval','#ea9a9f'],['flax','Lino con flecos',20,'woven','#e9bc84'],
  ['pond','Laguna turquesa',37,'oval','#80c1ca'],['daisy','Margarita gigante',78,'flower','#fff4da'],
  ['carpet','Telar andino',140,'woven','#c87876'],['orchid','Pétalos de orquídea',260,'flower','#b590de'],
  ['sweet','Corazón de felpa',52,'heart','#f59db0'],['nube','Nubecita esponjosa',98,'cloud','#fdf6f0'],
  ['arc','Arcoíris redondo',190,'rainbow','#f9c79b'],['galaxy','Alfombra de galaxia',450,'galaxy','#5f5796']
 ],
 floor:[
  ['ash','Tablas de abedul',16,'wood','#f0d7ba'],['tile','Baldosas de menta',46,'tile','#aed6cf'],
  ['walnut','Nogal cálido',80,'wood','#bc8465'],['lilac','Mosaico lila',155,'tile','#cbb6d9'],
  ['cafe','Ajedrez de caramelo',58,'check','#e9bd97'],['herring','Espiga de roble',105,'herring','#ddb48c'],
  ['meadow','Pradera en casa',210,'grass','#a9d39b'],['rosy','Ajedrez de rosas',340,'check','#f2adbd']
 ],
 toy:[
  ['ball','Ovillo de lana',18,'yarn','#f392ac'],['fish','Pez de peluche',28,'fish','#77bada'],
  ['car','Carrito de carreras',44,'car','#e97061'],['duck','Patito de goma',74,'duck','#ffd572'],
  ['fox','Zorrito de felpa',114,'bear','#e49559'],['whale','Pez de las profundidades',202,'fish','#7770bb'],
  ['mouse','Ratoncito de tela',12,'mouse','#b9b3c4'],['wand','Varita de plumas',36,'feather','#f59db0'],
  ['bunny','Conejito dormilón',90,'bunny','#fbe4d3'],['flutter','Mariposa mágica',145,'butterfly','#a78be0'],
  ['train','Tren de madera',250,'train','#7fb4d6'],['rocket','Cohete a la luna',400,'rocket','#f0776c']
 ],
 decor:[
  ['plant','Plantita',25,'plant','#80b38b'],['bed','Camita de nube',45,'bed','#b9b1e8'],
  ['moon','Luna mágica',55,'moon','#ffcd69'],['cactus','Cactus del desierto',68,'cactus','#7ab495'],
  ['house','Refugio de madera',160,'house','#d48864'],['teddy','Oso de miel',235,'bear','#daa969'],
  ['tower','Torre rascadora',82,'tower','#a8c9a0'],['tipi','Tipi de cuentos',125,'tent','#f3b69a'],
  ['guitar','Guitarra de serenata',180,'guitar','#e39a5f'],['tank','Acuario de coral',275,'aquarium','#8fd0e4'],
  ['pine','Arbolito de luces',330,'tree','#79b58a'],['scope','Telescopio de estrellas',550,'telescope','#8c86c8']
 ],
 left:[
  ['tales','Cuentos de bolsillo',4,'books','#7394bf'],['lily','Flores de mayo',24,'flowers','#ee94aa'],
  ['tea','Taza de té',51,'cup','#81b8ae'],['study','Birrete de graduación',92,'cap','#675989'],
  ['trip','Recuerdo de viaje',175,'globe','#88c3e8'],['clock','Reloj de París',284,'clock','#c29864'],
  ['candle','Vela de vainilla',16,'candle','#fbe3b6'],['teapot','Tetera de lunares',70,'teapot','#f2a3b3'],
  ['winterglobe','Bola de nieve',138,'snowglobe','#9fb8e0'],['trophy','Copa de las metas',480,'cupgold','#fbcf5f']
 ],
 right:[
  ['love','Retrato de corazón',9,'frame','#ec8996'],['sprout','Suculenta mini',27,'plant','#a8c775'],
  ['light','Lámpara de lectura',64,'lamp','#fbba78'],['memory','Cámara instantánea',104,'camera','#a6a6d0'],
  ['bloom','Peonías',198,'flowers','#be7bc5'],['cabin','Casita soñada',350,'house','#db9294'],
  ['radio','Radio de la abuela',42,'radio','#8ecbc0'],['gem','Cristales de luna',132,'crystal','#b9a3ec'],
  ['bottle','Barco en botella',255,'ship','#78bfd8']
 ],
 bowl:[
  ['lemon','Plato de limón',7,'bowl','#ffce65'],['coral','Plato de coral',32,'bowl','#ff9581'],
  ['mintbowl','Porcelana del bosque',115,'bowl','#7db69f'],['gold','Platito dorado',500,'bowl','#e9ad39'],
  ['fishy','Platito de pez',22,'fishbowl','#7dbfe0'],['ramen','Ramen calientito',66,'ramen','#e8766d'],
  ['sushi','Barquito de sushi',170,'sushi','#b57e62'],['cake','Pastel de celebración',310,'cake','#f7a8bb']
 ],
 deck:[
  ['clasico','Tocadiscos clásico',5,'dkwood','#c98f68'],['maleta','Maletita viajera',25,'dkcase','#8fc7c0'],
  ['fresita','Tocadiscos de fresa',40,'dkberry','#f28a94'],['nubecita','Nube cantarina',60,'dkcloud','#f3f4ff'],
  ['margarita','Flor de vinilo',85,'dkflower','#f9b3c8'],['michideck','Michi DJ',110,'dkcat','#f3b27a'],
  ['casetera','Grabadora de barrio',140,'dkradio','#a9c4ee'],['pastelito','Pastel musical',175,'dkcake','#f7a8bb'],
  ['gramofono','Gramófono de la abuela',220,'dkhorn','#e9b95c'],['lunar','Luna de serenata',290,'dkmoon','#ffd873'],
  ['rocola','Rocola de neón',380,'dkjuke','#e0708a'],['ovni','Ovni bailable',560,'dkufo','#b7a6e6']
 ],
 tree:[
  ['peach','Duraznero dulce',60,'fruittree','#b5d88f'],['cerezo','Cerezo en flor',120,'blossomtree','#f9b3c8'],
  ['sauce','Sauce de los secretos',210,'willow','#9ccf9a'],['refugio','Casa del árbol',480,'treehouse','#86b98d']
 ],
 bed:[
  ['tulipanes','Tulipanes de abril',35,'tulips','#f28d9c'],['lavanda','Maceta de lavanda',80,'lavender','#b79be8'],
  ['girasoles','Girasoles gigantes',140,'sunflowers','#ffcf5c'],['setas','Setas de cuento',260,'mushrooms','#ee7f78']
 ],
 water:[
  ['pajaritos','Bañera de pajaritos',55,'birdbath','#a9d8ec'],['estanque','Estanque de peces',130,'pond','#8fcfe0'],
  ['pozo','Pozo de los deseos',230,'well','#d98a7c'],['fuente','Fuente de la plaza',420,'fountain','#9ddaea']
 ],
 yard:[
  ['picnicmat','Tarde de picnic',45,'picnic','#ee8f8f'],['resbaladero','Resbaladero del castillo',110,'slide','#ffb562'],
  ['columpio','Columpio con enredadera',190,'swing','#8fc3e8'],['hamaca','Hamaca de siesta',340,'hammock','#c9a6e8']
 ],
 fence:[
  ['banderines','Banderines de fiesta',40,'flagsline','#f28d9c'],['bombillos','Bombillos de verano',95,'bulbsline','#ffd76b'],
  ['faroles','Faroles de papel',180,'lanternsline','#f59a7e'],['lluviadeestrellas','Guirnalda de estrellas',360,'starsline','#ffe08a']
 ],
 vista:[
  ['tejados','Tejados del barrio',90,'roofs','#f3c0a8'],['bosquecito','El búho del bosque',150,'canopy','#a9d8c0'],
  ['feria','Noria de la feria',280,'fair','#f6b8c8'],['ballena','La ballena de las nubes',620,'whale','#a9c4ee']
 ],
 shelves:[
  ['biblioteca','Biblioteca de menta',85,'bookcase','#8fc7b0'],['pintura','Taller de pintura',160,'easel','#8fd0ea'],
  ['munecas','Casita de muñecas',320,'dollhouse','#e58a94'],['pianito','Piano de pared',560,'piano','#a77fb8']
 ],
 nook:[
  ['sillon','Sillón de abuelita',75,'armchair','#e2908a'],['escritorio','Escritorio de ideas',145,'desk','#9ab6e0'],
  ['leer','Nido de lectura',300,'reading','#b79be8'],['chimenea','Chimenea encendida',520,'fireplace','#cf9a86']
 ],
 mat:[
  ['retazos','Tapete de retazos',50,'patch','#fbe3cf'],['solecito','Tapete de sol',105,'sunny','#ffd06b'],
  ['michi','Tapete de gatito',200,'kitty','#f3b98c'],['luna2','Tapete de luna',330,'moony','#6f74b5']
 ],
 string:[
  ['hiedra','Hiedra con frutos',55,'ivyline','#9ccf9a'],['bombillitos','Bombillos cálidos',115,'bulbsline','#ffc76b'],
  ['lunitas','Lunas de papel',220,'moonsline','#ffe08a'],['estrellitas','Estrellas de lectura',390,'starsline','#c9b0f2']
 ]
};
export const SHOP=Object.entries(catalog).flatMap(([slot,rows])=>rows.map(([id,name,cost,kind,color])=>({id,name,cost,kind,color,slot}))).sort((a,b)=>a.cost-b.cost);
export const available=(s,i)=>s.owned.includes(i.id)||open(s,i.slot)&&s.coins>=i.cost;
// Cada repisa tiene varios lugares: comprar otro adorno no quita el anterior.
const SPACES={left:['left','left2','left3','left4'],right:['right','right2','right3','right4']};
export const spacesOf=slot=>SPACES[slot]||[slot];
export const placedIn=(s,i)=>s.owned.includes(i.id)?spacesOf(i.slot).find(k=>s.equipped[k]===i.id):undefined;
export const equipped=(s,space)=>{const slot=space.replace(/\d$/,''),i=SHOP.find(i=>i.slot===slot&&i.id===s.equipped[space]);return i&&placedIn(s,i)===space?i:undefined};
export function putAway(s,i){for(const k of spacesOf(i.slot))if(s.equipped[k]===i.id)delete s.equipped[k]}
export function putOut(s,i){putAway(s,i);const all=spacesOf(i.slot);s.equipped[all.find(k=>!equipped(s,k))||all[0]]=i.id}
// El tocadiscos se estrena con unas pocas huellitas. Quien ya había canjeado discos conserva el clásico.
const CLASSIC=SHOP.find(i=>i.id==='clasico');
export const DECK_COST=CLASSIC.cost;
const anyDeck=s=>SHOP.some(i=>i.slot==='deck'&&s.owned.includes(i.id));
export const hasDeck=s=>anyDeck(s)||!!s.records?.length;
export const deckOf=s=>equipped(s,'deck')||(!anyDeck(s)&&s.records?.length?CLASSIC:undefined);

export function buy(s,id){
 const i=SHOP.find(x=>x.id===id);
 if(!i||s.owned.includes(id)||!available(s,i))return false;
 s.coins-=i.cost;s.owned.push(id);putOut(s,i);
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
