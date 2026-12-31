import active from './worker.mjs';
import {protectedAdmin} from './admin-protected-candidate.mjs';
const HOST='integration-admin-0363-20261231-minicrewrd-web.bkcguerrero.workers.dev';
const denied=()=>new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
export default {async fetch(request,env){
 const url=new URL(request.url);
 let decoded;
 try{decoded=decodeURIComponent(url.pathname);}catch{return denied();}
 const admin=/^\/admin(?:[\/.-]|$)/i.test(decoded);
 if(!admin)return active.fetch(request,env);
 if(env.ADMIN_PREVIEW_ENABLED!=='true'||env.ACCESS_TEST_HOST!==HOST||url.hostname!==HOST||url.protocol!=='https:')return denied();
 if(!['/admin','/admin/'].includes(url.pathname))return denied();
 return protectedAdmin(request,env);
}};
