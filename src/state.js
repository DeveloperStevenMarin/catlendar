export const MOODS = ['Genial','Bien','Neutral','Triste','Difícil'];
export const dateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export const fromKey = key => { const [y,m,d]=key.split('-').map(Number); return new Date(y,m-1,d,12); };
export const validDate = key => typeof key==='string' && /^\d{4}-\d{2}-\d{2}$/.test(key) && dateKey(fromKey(key))===key;
export const newState = () => ({version:1,theme:'light',habits:[],days:{}});
export const getDay = (state,key) => state.days[key] ?? {tasks:[],doneHabits:[],mood:null,note:''};
export const ensureDay = (state,key) => state.days[key] ??= getDay(state,key);
export function monthDays(year,month){const first=new Date(year,month,1,12);const offset=(first.getDay()+6)%7;return Array.from({length:42},(_,i)=>new Date(year,month,1-offset+i,12));}
export function stats(state,key){const day=getDay(state,key);return {tasks:day.tasks.filter(t=>t.done).length,totalTasks:day.tasks.length,habits:state.habits.filter(h=>day.doneHabits.includes(h.id)).length,totalHabits:state.habits.length,paws:Object.values(state.days).reduce((n,d)=>n+d.tasks.filter(t=>t.done).length+d.doneHabits.length,0)};}
export function validateState(s){
  const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);const label=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;const id=x=>label(x,100);const unique=xs=>new Set(xs).size===xs.length;
  if(!obj(s)||s.version!==1||!['light','dark'].includes(s.theme)||!Array.isArray(s.habits)||!obj(s.days))return false;
  if(!s.habits.every(h=>obj(h)&&id(h.id)&&label(h.title,80))||!unique(s.habits.map(h=>h.id)))return false;
  return Object.entries(s.days).every(([k,d])=>validDate(k)&&obj(d)&&Array.isArray(d.tasks)&&d.tasks.every(t=>obj(t)&&id(t.id)&&label(t.title,120)&&typeof t.done==='boolean')&&unique(d.tasks.map(t=>t.id))&&Array.isArray(d.doneHabits)&&d.doneHabits.every(id)&&unique(d.doneHabits)&&(d.mood===null||MOODS.includes(d.mood))&&typeof d.note==='string'&&d.note.length<=4000);
}
