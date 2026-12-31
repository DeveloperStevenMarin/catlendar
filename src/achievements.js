import {icons} from './icons.js?v=132';
import {careIcons} from './careicons.js?v=132';
import {care,SHOP} from './treasures.js?v=132';
import {level,shift,counts} from './model.js?v=132';
import {activeDays} from './collection.js?v=132';
import {SONGS} from './songs.js?v=132';
import {GAMES,broomIcon} from './arcade.js?v=132';
import {log} from './diary.js?v=132';
const CARES=Object.keys(care);
const kinds=d=>CARES.filter(k=>d?.care?.[k]).length;
export function streak(s,today){
 let k=kinds(s.days[today])?today:shift(today,-1),n=0;
 while(kinds(s.days[k])){n++;k=shift(k,-1)}
 return n;
}
// Todo se cuenta de una pasada, aunque el historial sea largo.
export function tally(s,today){
 const x={care:Object.fromEntries(CARES.map(k=>[k,0])),kinds:0,royal:0,tasks:0,mutual:0,moods:0,proofs:0,perfect:0};
 for(const d of Object.values(s.days)){
  const n=kinds(d),c=counts(d);x.kinds=Math.max(x.kinds,n);if(n===CARES.length)x.royal++;
  for(const k of CARES)if(d.care?.[k])x.care[k]++;
  x.tasks+=c.done;x.mutual+=d.tasks.filter(t=>t.done&&t.id.startsWith('care-')).length;if(c.done>4&&c.done===c.total)x.perfect++;
  x.moods+=d.moods?.length??(d.mood?1:0);x.proofs+=d.evidence.length;
 }
 x.streak=streak(s,today);x.active=activeDays(s,today);x.level=level(s);x.owned=s.owned.length;x.discs=s.records?.length||0;x.rooms=s.expansion||0;x.arcade=s.arcade?.length||0;x.clean=Object.values(s.days).filter(d=>d.tasks.some(t=>t.id==='limpieza'&&t.done)).length;x.dressed=s.equipped.accessory?1:0;
 x.wins=(s.habits||[]).reduce((n,h)=>n+Object.values(h.logs).filter(l=>l.value==='win').length,0);
 x.stages=s.goals.reduce((n,g)=>n+(g.stages||[]).filter(e=>e.done).length,0);
 x.best=k=>s.games?.[k]?.best||0;x.plays=Object.values(s.games||{}).reduce((n,g)=>n+(g.times||0),0);
 return x;
}
// Cada nivel de dificultad da sus huellitas.
export const TIERS=[['Primeros pasos',5],['En camino',15],['Grandes retos',60],['Leyendas',250]];
const m=(id,name,goal,text,icon,now)=>({id,name,goal,text,icon,now});
const by=(id,k,name,goal,text)=>m(id,name,goal,text,careIcons[k],x=>x.care[k]);
const i=icons,discs=SONGS.filter(x=>x.cost).length;
const LIST=[[
 by('ronroneo','pet','Primer ronroneo',1,'Acaricia a tu minino'),
 m('pasito','Primer pasito',1,'Completa una tarea',i.paw,x=>x.tasks),
 m('suspiro','Un suspiro',1,'Guarda un momento de pausa',i.heart,x=>x.moods),
 m('foto','Primera foto',1,'Guarda una evidencia',i.photo,x=>x.proofs),
 m('juego','A jugar',1,'Termina un minijuego',careIcons.play,x=>x.plays),
 m('trio','Trío de mimos',3,'Tres cuidados distintos en un día',i.spark,x=>x.kinds),
 m('gala','Traje de gala',1,'Viste a tu minino',i.bow,x=>x.dressed),
 m('tesoro','Primer tesoro',1,'Canjea un objeto de la tienda',i.gift,x=>x.owned),
 m('brote','Un brote nuevo',1,'Supera un hábito una vez',i.leaf,x=>x.wins),
 m('tresdias','Tres días juntos',3,'Tres días seguidos de cuidados',i.heart,x=>x.streak),
 m('escoba','Cuarto reluciente',1,'Haz tu primera limpieza semanal',broomIcon,x=>x.clean),
 m('sala','Juego nuevo',1,'Consigue un minijuego',i.gift,x=>x.arcade),
 m('diez','Manos a la obra',10,'Tareas completadas',i.check,x=>x.tasks),
 m('nivel3','Creciendo un poquito',3,'Nivel alcanzado',i.plant,x=>x.level)
],[
 m('completo','Día de rey',8,'Los ocho cuidados en un día',i.crown,x=>x.kinds),
 m('semana','Siempre juntos',7,'Siete días seguidos de cuidados',i.heart,x=>x.streak),
 m('mutuo','Cuidado mutuo',25,'Tareas personales que hiciste con tu minino',i.check,x=>x.mutual),
 by('mimos','pet','Corazón ronroneante',15,'Días de mimos'),
 by('panza','eat','Barriguita contenta',15,'Días de pescaditos'),
 by('agua','drink','Bigotes frescos',15,'Días de agua fresquita'),
 by('ovillo','play','Garras de lana',10,'Días de juego'),
 by('peine','brush','Pelaje de estrella',10,'Días de cepillo'),
 by('espuma','bath','Burbujas felices',10,'Días de baño'),
 by('parque','walk','Explorador del parque',10,'Días de paseo'),
 by('noche','sleep','Guardián de sueños',10,'Noches de cuna'),
 m('casita','Casita con estilo',10,'Objetos de la tienda',i.home,x=>x.owned),
 m('musica','Melómano',3,'Discos desbloqueados',i.spark,x=>x.discs),
 m('nivel','Creciendo juntos',10,'Nivel alcanzado',i.leaf,x=>x.level),
 m('pausas','Diario del corazón',15,'Momentos de pausa guardados',i.note,x=>x.moods),
 m('album','Álbum de recuerdos',15,'Evidencias guardadas',i.photo,x=>x.proofs),
 m('etapa','Primera etapa',1,'Logra una etapa de un sueño',i.goals,x=>x.stages),
 m('valiente','Valiente',10,'Veces que superaste un hábito',i.leaf,x=>x.wins),
 m('redondo','Día redondo',1,'Completa todas las tareas de un día',i.check,x=>x.perfect),
 m('pulso','Pulso de cristal',3,'Tres vasos perfectos en una partida',careIcons.drink,x=>x.best('drink')),
 m('red','Red de pescador',12,'Pescaditos seguidos sin fallar',careIcons.eat,x=>x.best('eat')),
 m('ordenada','Cuatro semanas en orden',4,'Limpiezas de cuarto hechas',broomIcon,x=>x.clean),
 m('jugadora','Noche de juegos',5,'Minijuegos conseguidos',i.gift,x=>x.arcade),
 m('memoria','Memoria de elefante',15,'Parejas en una sola partida',i.star||i.spark,x=>x.best('pairs')),
 m('cien','Cien pasitos',100,'Tareas completadas',i.paw,x=>x.tasks)
],[
 m('mes','Un mes a tu lado',30,'Treinta días seguidos de cuidados',i.heart,x=>x.streak),
 m('corte','La corte real',10,'Días con los ocho cuidados',i.crown,x=>x.royal),
 m('redondos','Diez días redondos',10,'Días con todas las tareas completas',i.check,x=>x.perfect),
 m('quinientas','Imparable',500,'Tareas completadas',i.paw,x=>x.tasks),
 m('equipo','El mejor equipo',200,'Tareas personales que hiciste con tu minino',careIcons.walk,x=>x.mutual),
 m('alma','Alma tranquila',75,'Momentos de pausa guardados',i.note,x=>x.moods),
 m('galeria','Galería de logros',75,'Evidencias guardadas',i.photo,x=>x.proofs),
 m('caminos','Abriendo caminos',8,'Etapas logradas de tus sueños',i.goals,x=>x.stages),
 m('raices','Raíces fuertes',50,'Veces que superaste un hábito',i.leaf,x=>x.wins),
 m('dias60','Sesenta días brillantes',60,'Días con algo logrado',i.history,x=>x.active),
 m('coleccion','Coleccionista',35,'Objetos de la tienda',i.shop,x=>x.owned),
 m('orquesta','Sala de conciertos',10,'Discos desbloqueados',i.spark,x=>x.discs),
 m('refugio','Refugio impecable',12,'Limpiezas de cuarto hechas',broomIcon,x=>x.clean),
 m('cielo','Tocar el cielo',60,'Nubes en una sola partida',careIcons.walk,x=>x.best('clouds')),
 m('lago','Leyenda del lago',40,'Puntos en una sola pesca',i.spark,x=>x.best('fishing')),
 m('jardin','Más espacio para soñar',1,'Amplía la casita',i.home,x=>x.rooms),
 m('nivel30','Gran corazón',30,'Nivel alcanzado',i.heart,x=>x.level),
 m('partidas','Tarde de juegos',150,'Minijuegos terminados',careIcons.play,x=>x.plays),
 by('hidratada','drink','Río de montaña',60,'Días de agua fresquita'),
 by('serena','pet','Respiración serena',60,'Días de mimos'),
 by('dormilon','sleep','Cien lunas',100,'Noches de cuna')
],[
 m('racha100','Cien días de amor',100,'Cien días seguidos de cuidados',i.heart,x=>x.streak),
 m('anio','Todo un año brillando',365,'Días con algo logrado',i.history,x=>x.active),
 m('reino','Reino feliz',100,'Días con los ocho cuidados',i.crown,x=>x.royal),
 m('perfectos','Cincuenta días redondos',50,'Días con todas las tareas completas',i.check,x=>x.perfect),
 m('dosmil','Dos mil huellas',2000,'Tareas completadas',i.paw,x=>x.tasks),
 m('biografia','La historia de tu vida',365,'Momentos de pausa guardados',i.note,x=>x.moods),
 m('museo','Museo de recuerdos',300,'Evidencias guardadas',i.photo,x=>x.proofs),
 m('suenos','Sueños cumplidos',30,'Etapas logradas de tus sueños',i.goals,x=>x.stages),
 m('bosque','Bosque propio',250,'Veces que superaste un hábito',i.plant,x=>x.wins),
 m('tienda','Toda la tienda',SHOP.length,'Objetos de la tienda',i.shop,x=>x.owned),
 m('feria','La feria completa',GAMES.length,'Minijuegos conseguidos',i.gift,x=>x.arcade),
 m('discoteca','Discoteca completa',discs,'Discos desbloqueados',i.spark,x=>x.discs),
 m('hogar','Hogar para dos mininos',3,'Completa las ampliaciones de la casita',i.home,x=>x.rooms),
 m('nivel100','Leyenda de la casita',100,'Nivel alcanzado',i.crown,x=>x.level)
]];
export const MEDALS=LIST.flatMap((list,t)=>list.map(x=>({...x,tier:t,prize:TIERS[t][1]})));
export const prize=id=>MEDALS.find(x=>x.id===id)?.prize||0;
// Los logros se quedan para siempre, aunque la racha se corte. s.prizes anota cuáles ya dieron sus huellitas:
// los ganados antes de que existieran los premios también los reciben, una sola vez.
export function award(s,today){
 if(!s.pet)return [];
 const x=tally(s,today),won=MEDALS.filter(e=>!s.medals?.[e.id]&&e.now(x)>=e.goal);
 for(const e of won){(s.medals??={})[e.id]=today;if(s.days[today])log(s.days[today],'medal-'+e.id,{type:'medal',what:e.name})}
 const due=MEDALS.filter(e=>s.medals?.[e.id]&&!s.prizes?.includes(e.id));
 for(const e of due){(s.prizes??=[]).push(e.id);s.coins+=e.prize}
 return due;
}
const row=(s,x)=>e=>{
 const has=s.medals?.[e.id],n=Math.min(e.goal,e.now(x));
 return `<li class="${has?'won':''} tier-${e.tier}"><span class="medal">${e.icon}</span><div><b>${e.name}</b><small>${e.text}</small>${has?`<small class="when">${icons.check} Ganado · +${e.prize} huellitas</small>`:`<progress aria-label="${e.name}" max="${e.goal}" value="${n}"></progress><small>${n} de ${e.goal}</small>`}</div>${has?'':`<span class="prize">+${e.prize}${icons.paw}</span>`}</li>`;
};
const wonCount=s=>MEDALS.filter(e=>s.medals?.[e.id]).length;
// En la casita solo los cuatro más cercanos; el resto se abre aparte.
export function medalPanel(s,today){
 const x=tally(s,today),near=MEDALS.filter(e=>!s.medals?.[e.id]).sort((a,b)=>b.now(x)/b.goal-a.now(x)/a.goal||a.tier-b.tier).slice(0,4);
 return `<section class="panel medals"><div class="panel-title"><div><p class="eyebrow">LOGROS</p><h2>${near.length?'Próximos logros':'¡Todos los logros!'}</h2></div><span class="pill">${wonCount(s)} de ${MEDALS.length}</span></div>
 <ul>${near.map(row(s,x)).join('')}</ul><button class="secondary" data-action="medals">${icons.crown} Ver todos los logros</button></section>`;
}
export function medalBook(s,today){
 const x=tally(s,today);
 return `<div class="medals book"><p class="eyebrow">LOGROS</p><div class="panel-title"><h2>Medallas de la casita</h2><span class="pill">${wonCount(s)} de ${MEDALS.length}</span></div><p>Cada logro te regala huellitas para la tienda.</p>
 ${TIERS.map(([name,n],t)=>{const list=MEDALS.filter(e=>e.tier===t),got=list.filter(e=>s.medals?.[e.id]).length;return `<details ${got<list.length&&(t<2)?'open':''}><summary>${name} · ${got} de ${list.length}<small>+${n} huellitas cada uno</small></summary><ul>${[...list].sort((a,b)=>!!s.medals?.[a.id]-!!s.medals?.[b.id]).map(row(s,x)).join('')}</ul></details>`}).join('')}</div>`;
}
