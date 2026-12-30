// Public project metadata only. A private invitation stays in the URL fragment until consumed.
export const project={
 url:'https://yidtefpleyjgxqctwhdm.supabase.co',
 key:'sb_publishable_hKHAb1o27xWTkoSvt-jHDw_h6QzToVM'
};
export function invitation(){
 const token=new URLSearchParams(location.hash.slice(1)).get('acceso');
 if(!token||!/^[a-f0-9]{64}$/.test(token))return null;
 window.history.replaceState(null,'',location.pathname+location.search);
 return {...project,token};
}
