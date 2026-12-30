import {icons} from './icons.js?v=113';
import {careIcons} from './careicons.js?v=113';
import {care} from './treasures.js?v=113';
import {level,shift} from './model.js?v=113';
import {log} from './diary.js?v=113';
const KINDS=Object.keys(care);
const caredDays=(s,kind)=>Object.values(s.days).filter(d=>d.care?.[kind]).length;
const kinds=d=>KINDS.filter(k=>d?.care?.[k]).length;
export function streak(s,today){
 let k=kinds(s.days[today])?today:shift(today,-1),n=0;
 while(kinds(s.days[k])){n++;k=shift(k,-1)}
 return n;
}
const by=(id,kind,name,goal,text)=>({id,name,goal,text,icon:careIcons[kind],now:s=>caredDays(s,kind)});
export const MEDALS=[
 by('ronroneo','pet','Primer ronroneo',1,'Acaricia a tu minino'),
 {id:'completo',name:'Día de rey',goal:8,text:'Los ocho cuidados en un día',icon:icons.crown,now:s=>Math.max(0,...Object.values(s.days).map(kinds))},
 {id:'semana',name:'Siempre juntos',goal:7,text:'Siete días seguidos de cuidados',icon:icons.heart,now:streak},
 {id:'mutuo',name:'Cuidado mutuo',goal:25,text:'Tareas personales que hiciste con tu minino',icon:icons.check,now:s=>Object.values(s.days).reduce((n,d)=>n+d.tasks.filter(t=>t.done&&t.id.startsWith('care-')).length,0)},
 by('mimos','pet','Corazón ronroneante',15,'Días de mimos'),
 by('panza','eat','Barriguita contenta',15,'Días de pescaditos'),
 by('agua','drink','Bigotes frescos',15,'Días de agua fresquita'),
 by('ovillo','play','Garras de lana',10,'Días de juego'),
 by('peine','brush','Pelaje de estrella',10,'Días de cepillo'),
 by('espuma','bath','Burbujas felices',10,'Días de baño'),
 by('parque','walk','Explorador del parque',10,'Días de paseo'),
 by('noche','sleep','Guardián de sueños',10,'Noches de cuna'),
 {id:'casita',name:'Casita con estilo',goal:10,text:'Objetos de la tienda',icon:icons.home,now:s=>s.owned.length},
 {id:'musica',name:'Melómano',goal:3,text:'Discos desbloqueados',icon:icons.bell||icons.spark,now:s=>s.records?.length||0},
 {id:'nivel',name:'Creciendo juntos',goal:10,text:'Nivel alcanzado',icon:icons.leaf,now:s=>level(s)}
];
// Las medallas ganadas se quedan para siempre, aunque la racha se corte.
export function award(s,today){
 if(!s.pet)return [];
 const won=MEDALS.filter(m=>!s.medals?.[m.id]&&m.now(s,today)>=m.goal);
 for(const m of won){(s.medals??={})[m.id]=today;if(s.days[today])log(s.days[today],'medal-'+m.id,{type:'medal',what:m.name})}
 return won;
}
export function medalPanel(s,today){
 const won=MEDALS.filter(m=>s.medals?.[m.id]).length;
 const order=m=>s.medals?.[m.id]?2:-Math.min(1,m.now(s,today)/m.goal);
 const list=[...MEDALS].sort((a,b)=>order(a)-order(b)).map(m=>{
  const has=s.medals?.[m.id],n=Math.min(m.goal,m.now(s,today));
  return `<li class="${has?'won':''}"><span class="medal">${m.icon}</span><div><b>${m.name}</b><small>${m.text}</small>${has?`<small class="when">${icons.check} Ganada</small>`:`<progress aria-label="${m.name}" max="${m.goal}" value="${n}"></progress><small>${n} de ${m.goal}</small>`}</div></li>`;
 });
 return `<section class="panel medals"><div class="panel-title"><div><p class="eyebrow">LOGROS</p><h2>Medallas de la casita</h2></div><span class="pill">${won} de ${MEDALS.length}</span></div>
 <ul>${list.slice(0,6).join('')}</ul><details><summary>Ver todas las medallas</summary><ul>${list.slice(6).join('')}</ul></details></section>`;
}
