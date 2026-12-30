export const CATS = [
  {
    id: 'naranjita',
    name: 'Naranjita',
    color: '#F0B37E',
    accent: '#FFE1C6',
    description: 'Alegre, cálida y compañera de pequeños comienzos.'
  },
  {
    id: 'nubecita',
    name: 'Nubecita',
    color: '#AAB6D8',
    accent: '#DFE8FB',
    description: 'Tranquila y elegante, ideal para una rutina serena.'
  },
  {
    id: 'vainilla',
    name: 'Vainilla',
    color: '#E9DCC0',
    accent: '#FFF5DF',
    description: 'Dulce y luminosa, celebra cada avance con ternura.'
  },
  {
    id: 'medianoche',
    name: 'Medianoche',
    color: '#615165',
    accent: '#D8CFDB',
    description: 'Misteriosa y valiente, perfecta para metas grandes.'
  },
  {
    id: 'manchitas',
    name: 'Manchitas',
    color: '#D7B08B',
    accent: '#F9E6D4',
    description: 'Curiosa y creativa, le encantan las microtareas.'
  }
];
export const YEAR_REWARDS = [
  { day: 7, title: 'Primera semana cuidada', reward: 'Banda de bienvenida' },
  { day: 14, title: 'Dos semanas de constancia', reward: 'Estante mini' },
  { day: 21, title: 'Tres semanas en marcha', reward: 'Maceta redonda' },
  { day: 30, title: 'Primer mes', reward: 'Cuadro de habitación' },
  { day: 45, title: 'Ritmo encontrado', reward: 'Tapete suave' },
  { day: 60, title: 'Segundo mes', reward: 'Mesa bajita' },
  { day: 75, title: 'Temporada de enfoque', reward: 'Móvil de estrellas' },
  { day: 90, title: 'Primer trimestre', reward: 'Librero pastel' },
  { day: 105, title: 'Racha de cuidado', reward: 'Juego de tazas' },
  { day: 120, title: 'Cuarto mes', reward: 'Perchero pequeño' },
  { day: 135, title: 'Progreso visible', reward: 'Luz de noche' },
  { day: 150, title: 'Quinto mes', reward: 'Caja de recuerdos' },
  { day: 165, title: 'Mitad de semestre personal', reward: 'Cortinas suaves' },
  { day: 180, title: 'Seis meses', reward: 'Habitación ampliada' },
  { day: 195, title: 'Constancia bonita', reward: 'Alfombra floral' },
  { day: 210, title: 'Séptimo mes', reward: 'Juguete colgante' },
  { day: 225, title: 'Sueños con forma', reward: 'Pared de fotos' },
  { day: 240, title: 'Octavo mes', reward: 'Silla de lectura' },
  { day: 255, title: 'Rutina consolidada', reward: 'Repisa curva' },
  { day: 270, title: 'Tercer trimestre', reward: 'Ventanal panorámico' },
  { day: 285, title: 'Ternura persistente', reward: 'Lámpara colgante' },
  { day: 300, title: 'Décimo mes', reward: 'Cama con dosel' },
  { day: 315, title: 'Temporada dorada', reward: 'Baúl de premios' },
  { day: 330, title: 'Once meses', reward: 'Biblioteca mural' },
  { day: 345, title: 'Cuenta regresiva', reward: 'Jardín interior' },
  { day: 365, title: 'Un año de sueños', reward: 'Suite completa del minino' }
];

export function activeDays(state,today){
 const dates=new Set();
 for(const [k,d] of Object.entries(state.days))if(k<=today&&d.tasks.some(t=>t.done&&!t.skipped&&t.goal))dates.add(k);
 for(const h of state.habits||[])for(const [k,v] of Object.entries(h.logs))if(k<=today&&v.value==='win')dates.add(k);
 return dates.size;
}
