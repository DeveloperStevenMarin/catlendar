// Une los cambios de dos dispositivos a partir de la última versión que ambos conocían.
import {SHOP} from './treasures.js?v=124';
import {SONGS} from './songs.js?v=124';
import {rewards} from './expansion.js?v=124';
import {GAMES} from './arcade.js?v=124';
import {prize} from './achievements.js?v=124';
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
// La base de datos puede cambiar el orden de las claves.
export const stable=x=>Array.isArray(x)?'['+x.map(v=>v===undefined?'null':stable(v)).join()+']':plain(x)?'{'+Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join()+'}':JSON.stringify(x)??'undefined';
const same=(a,b)=>a===b||stable(a)===stable(b);
const keyed=list=>list.length>0&&list.every(x=>plain(x)&&x.id!==undefined);
const SUM=new Set(['times']),TOP=new Set(['best','expansion']);
function join(base,mine,theirs,name){
 if(SUM.has(name)&&(mine!==undefined||theirs!==undefined))return (mine||0)+(theirs||0)-(base||0);
 if(same(mine,theirs)||same(theirs,base))return mine;
 if(same(mine,base))return theirs;
 if(mine==null)return theirs;
 if(theirs==null)return mine;
 if(Array.isArray(mine)&&Array.isArray(theirs)){
  const old=Array.isArray(base)?base:[];
  if(keyed([...mine,...theirs])){
   const find=(list,id)=>list.find(x=>x.id===id),ids=[...new Set([...theirs,...mine].map(x=>x.id))];
   return ids.map(id=>join(find(old,id),find(mine,id),find(theirs,id))).filter(x=>x!==undefined);
  }
  const all=[...new Set([...theirs,...mine])];
  return all.filter(x=>plain(x)||!old.includes(x)||mine.includes(x)&&theirs.includes(x));
 }
 if(plain(mine)&&plain(theirs)){
  const out={},old=plain(base)?base:{};
  for(const k of new Set([...Object.keys(theirs),...Object.keys(mine)])){const v=join(old[k],mine[k],theirs[k],k);if(v!==undefined)out[k]=v}
  return out;
 }
 if(TOP.has(name))return Math.max(mine,theirs);
 if(name==='notes'){
  if(!mine||!theirs)return mine||theirs;
  return mine.includes(theirs)?mine:theirs.includes(mine)?theirs:theirs+'\n'+mine;
 }
 if(typeof mine==='boolean'&&typeof base!=='boolean')return mine||theirs;
 return mine;
}
export function merge(base,mine,theirs){
 // Si un lado empezó de nuevo, manda el reinicio más reciente: lo borrado no vuelve.
 if((mine.reset||'')!==(theirs.reset||''))return structuredClone((mine.reset||'')>(theirs.reset||'')?mine:theirs);
 const s=structuredClone(join(base??undefined,mine,theirs)),old=base||{};
 // Los momentos de pausa nunca se borran: se conservan los de ambos lados.
 for(const [k,d] of Object.entries(s.days)){
  const all=[...(theirs.days[k]?.moods||[]),...(mine.days[k]?.moods||[])],ids=new Set();
  if(all.length)d.moods=all.filter(m=>!ids.has(m.id)&&ids.add(m.id)).sort((a,b)=>(a.at||'').localeCompare(b.at||''));
 }
 for(const k of ['coins','xp'])s[k]=mine[k]+theirs[k]-(old[k]||0);
 for(const k of Object.keys(s.cared||{}))s.cared[k]=[mine.cared?.[k],theirs.cared?.[k]].filter(Boolean).sort().at(-1);
 // Lo que ambos ganaron o canjearon por separado se cuenta una sola vez.
 for(const [k,d] of Object.entries(mine.days))for(const t of d.tasks){
  if(t.rewarded&&theirs.days[k]?.tasks.find(x=>x.id===t.id)?.rewarded&&!old.days?.[k]?.tasks.find(x=>x.id===t.id)?.rewarded){s.coins-=t.prize||2;s.xp--}
 }
 for(const h of mine.habits||[])for(const [k,l] of Object.entries(h.logs)){
  const find=x=>x?.habits?.find(y=>y.id===h.id)?.logs[k]?.rewarded;
  if(l.rewarded&&find(theirs)&&!find(old))s.coins-=3;
 }
 for(const g of mine.goals)for(const e of g.stages||[]){
  const find=x=>x?.goals?.find(y=>y.id===g.id)?.stages?.find(y=>y.id===e.id)?.rewarded;
  if(e.rewarded&&find(theirs)&&!find(old))s.coins-=10;
 }
 const twice=(list,items)=>{for(const id of mine[list]||[])if(theirs[list]?.includes(id)&&!old[list]?.includes(id))s.coins+=items.find(x=>x.id===id)?.cost||0};
 twice('owned',SHOP);twice('records',SONGS);twice('arcade',GAMES);
 for(let i=old.expansion||0;i<Math.min(mine.expansion||0,theirs.expansion||0);i++)s.coins+=rewards[i].cost;
 for(const id of mine.prizes||[])if(theirs.prizes?.includes(id)&&!old.prizes?.includes(id))s.coins-=prize(id);
 s.coins=Math.max(0,s.coins);s.xp=Math.max(0,s.xp);
 return s;
}
// La copia base solo guarda los días que cambiaron, para no ocupar el doble.
export function pack(base,s){
 if(!base)return null;
 const days={};for(const [k,d] of Object.entries(base.days))if(!same(d,s.days[k]))days[k]=d;
 return {...base,days,added:Object.keys(s.days).filter(k=>!base.days[k])};
}
export function unpack(packed,s){
 if(!packed)return null;
 const {added=[],...base}=packed,days={...base.days};
 for(const [k,d] of Object.entries(s.days))if(!days[k]&&!added.includes(k))days[k]=d;
 return structuredClone({...base,days});
}
