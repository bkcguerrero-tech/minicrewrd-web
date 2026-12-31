import adminHtml from './admin-html.mjs';
import {verifyAccess} from './access-preview.mjs';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
export function createWorker(verify=verifyAccess){return {async fetch(request,env){
 const url=new URL(request.url);
 const reply=(body,status,extra={})=>new Response(body,{status,headers:{...headers,...extra}});
 if(env.ADMIN_ENABLED!=='true'||!env.ACCESS_TEST_HOST||url.protocol!=='https:'||url.hostname!==env.ACCESS_TEST_HOST)return reply('Not found',404);
 if(!['/admin','/admin/'].includes(url.pathname))return reply('Not found',404);
 if(request.method!=='GET')return reply('Method not allowed',405,{Allow:'GET'});
 try{if(!await verify(request,env))return reply('Forbidden',403);
 return reply(adminHtml,200,{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'"});
 }catch{return reply('Forbidden',403);}
}};}
export default createWorker();
