import { verifyAccess } from './access-preview.mjs';
// Candidate only: not imported by the active Worker.
const HOST='integration-admin-0363-20261231-minicrewrd-web.bkcguerrero.workers.dev';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
export async function protectedAdmin(request,env,verify=verifyAccess){
 const url=new URL(request.url);
 if(!['/admin','/admin/','/admin-demo.html'].includes(url.pathname))return new Response('Not found',{status:404,headers});
 if(url.protocol!=='https:'||url.hostname!==HOST||env.ACCESS_TEST_HOST!==HOST)return new Response('Not found',{status:404,headers});
 if(request.method!=='GET')return new Response('Method not allowed',{status:405,headers:{...headers,Allow:'GET'}});
 try{
 if(!await verify(request,env))return new Response('Forbidden',{status:403,headers});
 const asset=await env.PRIVATE_ADMIN?.fetch(new Request(new URL('/admin-demo.html',url.origin),{method:'GET'}));
 if(!asset?.ok||asset.redirected||!asset.headers.get('Content-Type')?.includes('text/html'))return new Response('Not found',{status:404,headers});
 return new Response(asset.body,{status:200,headers:{...headers,'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'"}});
 }catch{return new Response('Forbidden',{status:403,headers});}
}
