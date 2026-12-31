import {handleEvents} from './events.mjs';
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if (/^\/admin(?:\/|$)/i.test(path)) return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
 const result=await handleEvents(request,env);
 return result ?? env.ASSETS.fetch(request);
}};