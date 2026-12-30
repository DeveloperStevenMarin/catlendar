// Datos públicos del proyecto. La llave de cada persona solo viaja en el fragmento de su enlace: #nombre/<llave>.
export const project={
 url:'https://yidtefpleyjgxqctwhdm.supabase.co',
 key:'sb_publishable_hKHAb1o27xWTkoSvt-jHDw_h6QzToVM'
};
const clean=x=>String(x||'').replace(/[^\p{L}\p{N} -]/gu,'').trim().slice(0,30);
export function readLink(hash){
 const m=/^#(?:([^/#]{1,90})\/|acceso=)([a-f0-9]{64})\/?$/i.exec(hash);if(!m)return null;
 let name='';try{name=clean(decodeURIComponent(m[1]||''))}catch{}
 return {token:m[2].toLowerCase(),name:name&&name[0].toUpperCase()+name.slice(1)};
}
export function invitation(){
 const link=readLink(location.hash);if(!link)return null;
 window.history.replaceState(null,'',location.pathname+location.search);
 return {...project,...link};
}
// Los espacios creados antes de tener nombre son de Angie.
export const owner=s=>clean(s.nick)||clean(s.owner)||'Angie';
