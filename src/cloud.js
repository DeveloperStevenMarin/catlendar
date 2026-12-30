const CONFIG='catlendar:cloud-v2';
export function config(){try{return JSON.parse(localStorage.getItem(CONFIG))}catch{return null}}
export function setConfig(c){localStorage.setItem(CONFIG,JSON.stringify(c))}
export function clearConfig(){localStorage.removeItem(CONFIG)}
export function normalize(c){const url=new URL(c.url.trim());if(url.protocol!=='https:'||!url.hostname.endsWith('.supabase.co')||url.pathname!=='/'||url.search||url.hash)throw Error('Usa la URL HTTPS de tu proyecto Supabase');const key=c.key.trim(),token=c.token.trim();if(!key||!/^([a-f0-9]{64})$/i.test(token))throw Error('Revisa la clave pública y la llave privada de 64 caracteres');return {url:url.origin,key,token:token.toLowerCase()}}
async function rpc(c,name,body){const r=await fetch(c.url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json',...(c.key.startsWith('eyJ')?{Authorization:'Bearer '+c.key}:{})},body:JSON.stringify({...body,p_token:c.token}),cache:'no-store',...(name==='catlendar_plan'&&JSON.stringify(body).length<4e4?{keepalive:true}:{})});const data=await r.json();if(!r.ok)throw Error(data.message||'No se pudo conectar con la nube');return data}
export const call=(name,body)=>rpc(config(),name,body);
export const read=c=>rpc(c,'catlendar_read',{});
export const write=(c,state,revision)=>rpc(c,'catlendar_save',{p_state:state,p_revision:revision});
export const upload=(c,id,data)=>rpc(c,'catlendar_put_photo',{p_id:id,p_data:data});
export const download=(c,id)=>rpc(c,'catlendar_get_photo',{p_id:id});
function db(){return new Promise((resolve,reject)=>{const req=indexedDB.open('catlendar-photos',1);req.onupgradeneeded=()=>req.result.createObjectStore('photos');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
export async function storePhoto(id,data){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('photos','readwrite');tx.objectStore('photos').put(data,id);tx.oncomplete=()=>{d.close();resolve()};tx.onerror=()=>{d.close();reject(tx.error)}})}
export async function localPhoto(id){const d=await db();return new Promise((resolve,reject)=>{const req=d.transaction('photos').objectStore('photos').get(id);req.onsuccess=()=>{d.close();resolve(req.result||null)};req.onerror=()=>{d.close();reject(req.error)}})}
// size y quality menores para los registros de cada cuidado, que son muchos al día.
export async function resizePhoto(file,size=1280,quality=.72){if(!file.type.startsWith('image/')||file.size>15*1024*1024)throw Error('Elige una imagen de hasta 15 MB');const image=await createImageBitmap(file);try{const scale=Math.min(1,size/Math.max(image.width,image.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',quality);if(data.length>1800000)throw Error('La imagen es demasiado compleja; elige otra');return data}finally{image.close()}}
