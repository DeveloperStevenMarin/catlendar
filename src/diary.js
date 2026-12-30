// Registro de lo que pasa cada día, para verlo en Recuerdos.
export function log(d,id,data){
 const list=d.events??=[];let e=list.find(x=>x.id===id);
 if(!e){e={id,at:new Date().toISOString(),...data};list.push(e)}
 return e;
}
