import {icons} from './icons.js';
export const AREAS=[['bienestar',icons.leaf,'Bienestar'],['idiomas',icons.diary,'Idiomas'],['carrera',icons.brush,'Creatividad'],['uni',icons.cap,'Universidad'],['amor',icons.heart,'Vínculos'],['futuro',icons.moon,'Futuro']];
export const GOALS=[
['salud','bienestar','Salud y alimentación equilibrada','Cultivar hábitos de alimentación variada, descanso y cuidado.'],
['lenguas','idiomas','Inglés, francés, portugués e italiano','Practicar con constancia, un idioma principal y otros en rotación.'],
['visa','futuro','Preparar la visa estadounidense','Consultar requisitos oficiales y organizar documentos sin prometer aprobación.'],
['empleo','carrera','Trabajo creativo y diseño de espacios','Fortalecer portafolio, styling y oportunidades laborales.'],
['universidad','uni','Excelencia y liderazgo universitario','Estudiar con enfoque y colaborar en proyectos.'],
['pareja','amor','Relación sana y amorosa','Cultivar escucha, cariño y momentos compartidos.'],
['equilibrio','bienestar','Equilibrio emocional','Cuidar mi descanso, reconocer emociones y cultivar optimismo realista.'],
['marcas','uni','Proyecto de software para marcas','Validar necesidades, prototipar y medir avances.'],
['casa','futuro','Ahorro para nuestro hogar','Planificar y ahorrar según posibilidades.'],
['carro','futuro','Mi carro soñado','Definir un presupuesto realista y comparar costos.'],
['piel','bienestar','Cuidado personal y piel saludable','Cuidar mi piel sin exigencias de tono o apariencia.'],
['actividad','bienestar','Fuerza, gimnasio y running','Moverme según mi energía y descansar cuando lo necesite.'],
['viajes','futuro','Viajes y voluntariado','Investigar destinos, comunidades y experiencias responsables.']
].map(([id,area,title,description])=>({id,area,title,description}));
const t=(id,goal,title,minutes,period)=>({id,goal,title,minutes,period});
export const BASE=[
t('agua','salud','Tomar agua y preparar una comida variada',5,'Mañana'),
t('piel','piel','Cuidado suave de la piel y protector solar',3,'Mañana'),
t('ingles','lenguas','Practicar inglés (escuchar, hablar o leer)',10,'Mañana'),
t('pausa','equilibrio','Pausa de bienestar: respirar, caminar o escribir',5,'Noche'),
t('amor','pareja','Un gesto de cariño o conversación tranquila',5,'Noche')
];
export const ROT=[
[t('uni','universidad','Avanzar en una prioridad académica',25,'Tarde'),t('fr','lenguas','Practicar francés',10,'Tarde'),t('gym','actividad','Entrenar fuerza o adaptar según energía',25,'Tarde')],
[t('estilo','empleo','Crear una idea de styling o espacio para el portafolio',20,'Tarde'),t('pt','lenguas','Practicar portugués',10,'Tarde'),t('marca','marcas','Definir una microentrega del proyecto de marcas',20,'Tarde')],
[t('uni2','universidad','Repasar apuntes o colaborar con el equipo',25,'Tarde'),t('it','lenguas','Practicar italiano',10,'Tarde'),t('run','actividad','Caminar o correr a ritmo cómodo',25,'Tarde')],
[t('visa','visa','Consultar un requisito oficial o revisar un documento',15,'Tarde'),t('fr2','lenguas','Practicar francés',10,'Tarde'),t('marca2','marcas','Avanzar en un prototipo o métrica del proyecto',20,'Tarde')],
[t('trabajo','empleo','Actualizar portafolio o explorar una oportunidad',20,'Tarde'),t('pt2','lenguas','Practicar portugués',10,'Tarde'),t('gym2','actividad','Entrenar o elegir una sesión de movilidad',25,'Tarde')],
[t('ahorro','casa','Revisar presupuesto y registrar ahorro si es posible',15,'Tarde'),t('carro','carro','Revisar una opción o costo del carro soñado',10,'Tarde'),t('it2','lenguas','Practicar italiano',10,'Tarde')],
[t('viaje','viajes','Explorar un destino o voluntariado responsable',15,'Tarde'),t('plan','universidad','Planear la semana y una prioridad académica',10,'Tarde'),t('descanso','actividad','Descanso activo o paseo tranquilo',10,'Tarde')]
];
export const SHOP=[
{id:'bow',name:'Lacito rosa',icon:icons.bow,cost:12,level:1,slot:'accessory'},
{id:'ball',name:'Ovillo de lana',icon:icons.yarn,cost:18,level:1,slot:'toy'},
{id:'plant',name:'Plantita',icon:icons.plant,cost:25,level:2,slot:'decor'},
{id:'crown',name:'Corona de estrellas',icon:icons.crown,cost:35,level:3,slot:'accessory'},
{id:'bed',name:'Camita de nube',icon:icons.bed,cost:45,level:3,slot:'decor'},
{id:'fish',name:'Pez de peluche',icon:icons.fish,cost:28,level:2,slot:'toy'},
{id:'moon',name:'Luna mágica',icon:icons.moon,cost:55,level:4,slot:'decor'}];
export const key=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const fromKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
export const shift=(k,n)=>{const d=fromKey(k);d.setDate(d.getDate()+n);return key(d)};
export const weekStart=k=>shift(k,-((fromKey(k).getDay()+6)%7));
export const uid=()=>crypto.randomUUID();
export const fresh=()=>({version:2,pet:null,goals:GOALS.map(g=>({...g})),days:{},coins:0,xp:0,owned:[],equipped:{},theme:'light',custom:[],disabled:[],created:key()});
export function plan(state,k){
 const day=state.days[k];if(day)return day;
 const active=g=>state.goals.some(x=>x.id===g&&x.active!==false);
 const weekday=fromKey(k).getDay();
 const routines=(state.routines||[]).filter(r=>!r.paused&&r.start<=k&&r.weekdays.includes(weekday))
  .flatMap(r=>r.steps.map((title,i)=>({id:i?r.id+'-'+i:r.id,routine:r.id,group:r.multi?r.title:'',title,period:r.period,minutes:r.minutes,goal:r.goal})));
 const tasks=[...BASE,...ROT[(fromKey(k).getDay()+6)%7],...routines,...state.custom.filter(x=>!x.paused&&(x.daily||x.weekdays?.includes(weekday)))].filter(x=>active(x.goal)&&!state.disabled.includes(x.id)).map(x=>({...x,done:false,rewarded:false,skipped:false}));
 return {tasks,notes:'',mood:'',evidence:[]};
}
export function ensure(state,k){return state.days[k]??=plan(state,k)}
export const level=s=>1+Math.floor(s.xp/15);
export function complete(s,k,id,value){
 const day=ensure(s,k),task=day.tasks.find(x=>x.id===id);if(!task)return false;
 task.done=value;task.skipped=false;if(value&&!task.rewarded){task.rewarded=true;s.coins+=2;s.xp++;return true}return false;
}
export function buy(s,id){
 const item=SHOP.find(x=>x.id===id);if(!item||s.owned.includes(id)||s.coins<item.cost||level(s)<item.level)return false;
 s.coins-=item.cost;s.owned.push(id);s.equipped[item.slot]=id;return true;
}
export function counts(day){const tasks=day?.tasks||[];return {done:tasks.filter(t=>t.done).length,total:tasks.filter(t=>!t.skipped).length,skipped:tasks.filter(t=>t.skipped).length}}
export function weekly(s,k){const start=weekStart(k);return Array.from({length:7},(_,i)=>{const date=shift(start,i);return {date,...counts(s.days[date])}})}
export function goalStats(s,id){let done=0,total=0,evidence=0;for(const d of Object.values(s.days)){const ts=d.tasks.filter(t=>t.goal===id);done+=ts.filter(t=>t.done).length;total+=ts.filter(t=>!t.skipped).length;evidence+=d.evidence.filter(e=>ts.some(t=>t.id===e.task)).length}return {done,total,evidence}}
export function valid(s){return !!s&&s.version===2&&Array.isArray(s.goals)&&Array.isArray(s.custom)&&Array.isArray(s.disabled)&&s.days&&typeof s.days==='object'&&Number.isFinite(s.coins)&&Number.isFinite(s.xp)&&Array.isArray(s.owned)&&s.equipped&&Object.values(s.days).every(d=>Array.isArray(d.tasks)&&Array.isArray(d.evidence))}
export function migrate(old){const s=fresh();if(old?.version!==1)return s;s.theme=old.theme==='dark'?'dark':'light';for(const [k,d] of Object.entries(old.days||{})){s.days[k]={tasks:(d.tasks||[]).map(t=>({...t,goal:'equilibrio',minutes:5,period:'Personal',rewarded:!!t.done})),notes:d.note||'',mood:d.mood||'',evidence:[]};s.xp+=s.days[k].tasks.filter(t=>t.done).length}for(const h of old.habits||[])s.custom.push({id:h.id,title:h.title,goal:'equilibrio',minutes:5,period:'Personal',daily:true});s.coins=s.xp*2;return s}

