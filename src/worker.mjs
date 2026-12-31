import {handleEvents} from './events.mjs';
import {diagnoseAccess} from './access-preview.mjs';
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/access-check/'){
 const headers={'Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'};
 if(request.method!=='GET'||!env.ACCESS_TEST_HOST||env.ACCESS_TEST_HOST!=='integration-admin-0363-20261231-minicrewrd-web.bkcguerrero.workers.dev'||new URL(request.url).hostname!==env.ACCESS_TEST_HOST)return new Response('Not found',{status:404,headers});
 const result=await diagnoseAccess(request,env);return new Response(JSON.stringify(result),{status:result.authenticated?200:403,headers});
 }
 if (/^\/admin(?:\/|$)/i.test(path)) return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
 const result=await handleEvents(request,env);
 return result ?? env.ASSETS.fetch(request);
}};