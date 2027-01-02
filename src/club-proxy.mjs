const UP='https://talleressanchezmc.online';
const DOMAIN='https://minicrewrd.com';
const COOKIE='__Host-minicrew_session';
const pages=new Map([['/postulacion','/minicrew/'],['/postulacion/','/minicrew/'],['/acceso','/minicrew/acceso/'],['/acceso/','/minicrew/acceso/'],['/encuentros','/minicrew/acceso/'],['/encuentros/','/minicrew/acceso/'],['/admin','/minicrew/admin/'],['/admin/','/minicrew/admin/'],['/minicrew/acceso/','/minicrew/acceso/'],['/minicrew/admin/','/minicrew/admin/']]);
const apis=new Set(['apply','auth/request','auth/verify','auth/session','auth/logout','auth/admin','events/list','events/admin-list','events/create','events/update','events/publish','events/unpublish'].map(x=>'/api/club/'+x));
const logo='/assets/logo-minicrew.webp';
const privateHeaders={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer','Vary':'Cookie','X-Frame-Options':'DENY'};
const fail=(status,message='Ruta no disponible.')=>new Response(JSON.stringify({ok:false,error:message}),{status,headers:{...privateHeaders,'Content-Type':'application/json; charset=utf-8'}});
const session=/^__Host-minicrew_session=([a-f0-9]{64})$/;
function token(req){const cookies=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(COOKIE+'='));return cookies.length===1&&session.test(cookies[0])?cookies[0]:''}
function rewrite(html){return html.replaceAll('/minicrew/acceso/','/encuentros/').replaceAll('/minicrew/admin/','/admin/').replaceAll('href="/minicrew/"','href="/#formulario"').replaceAll('https://minicrewrd.com/#eventos','/#eventos').replaceAll('https://minicrewrd.com/#postulacion-verificada','/#postulacion-verificada')}
function memberNavigation(html){return html.replace('</head>',"<style>.sport-nav{position:fixed;bottom:max(8px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:calc(100% - 20px);max-width:740px;background:#262626;border:1px solid #393939;border-radius:20px;display:flex;justify-content:space-between;gap:2px;padding:8px 4px;z-index:20;box-shadow:0 4px 20px #0005}.sport-nav a,body.session-active .sport-nav a{flex:1;min-width:0;color:#aaa;text-decoration:none;font-size:clamp(9px,2.6vw,12px);text-align:center;display:flex;flex-direction:column;align-items:center;gap:3px}.sport-nav a span{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;line-height:1}.sport-nav svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.sport-nav a[aria-current=page]{color:white}.sport-nav a[aria-current=page] span{background:#d82b32;color:white}body main{padding-bottom:calc(110px + env(safe-area-inset-bottom))}.sport-back{display:inline-flex;align-items:center;min-height:44px;color:inherit;text-decoration:none;font-weight:650;margin-right:12px}</style>"+'</head>').replace('<main>','<main><a class="sport-back" href="/">← Regresar a Inicio</a>').replace('</body>',"<nav class=\"sport-nav\" aria-label=\"Navegación principal\"><a href=\"/\"><span aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\"><path d=\"m3 10 9-7 9 7v11h-6v-7H9v7H3z\"/></svg></span>Inicio</a><a href=\"/#crew\"><span aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\"><circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M2 21v-3a7 7 0 0 1 14 0v3M17 5a3 3 0 0 1 0 6m2 3q3 2 3 7\"/></svg></span>Mi Crew</a><a href=\"/encuentros/\" aria-current=\"page\"><span aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M7 3v4m10-4v4M3 10h18\"/></svg></span>Encuentros</a><a href=\"/#galeria\"><span aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8\" cy=\"8\" r=\"2\"/><path d=\"m3 17 6-6 4 4 3-3 5 5\"/></svg></span>Galería</a><a href=\"/#perfil\"><span aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-2a8 8 0 0 1 16 0v2\"/></svg></span>Perfil</a></nav>"+'</body>');}
const returnSections=new Set(['inicio','postulacion','perfil','crew','galeria','eventos']);
function accessReturn(html,section){if(!section)return html;return html.replace('</body>', '<script>document.getElementById("verify")?.addEventListener("submit",()=>{const observer=new MutationObserver(()=>{if(!document.getElementById("signed-in")?.hidden){observer.disconnect();location.replace('+JSON.stringify(section==='eventos'?'/encuentros/':'/#'+section)+')}});observer.observe(document.getElementById("signed-in"),{attributes:true,attributeFilter:["hidden"]});});</script></body>')}
function reserved(p){return /^\/(?:api|admin|acceso|encuentros|postulacion|minicrew)(?:\/|$)/i.test(p)||p===logo}
export default {async fetch(req,env){
 const u=new URL(req.url),p=u.pathname;
 const page=pages.get(p),api=apis.has(p),image=p===logo;
 if(!page&&!api&&!image){if(reserved(p)||/%|\\/.test(p))return fail(404);return env.ASSETS.fetch(req)}
 if(u.origin!==DOMAIN||!env.TSMC)return fail(503,'Acceso no disponible en este dominio.');
 const returnSection=u.searchParams.get('return');if(u.search&&!(p==='/acceso/'&&(u.search==='?flow=application'||(returnSections.has(returnSection)&&u.search==='?return='+returnSection))))return fail(400);
 const method=api?'POST':'GET';
 if(req.method!==method)return new Response(null,{status:405,headers:{...privateHeaders,Allow:method}});
 if(api&&(req.headers.get('Origin')!==u.origin||req.headers.get('Sec-Fetch-Site')==='cross-site'||!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||'')))return fail(403,'Solicitud no permitida.');
 if(page&&p!=='/postulacion/'&&p!=='/acceso/'&&p!==('/'+(page.includes('/admin/')?'admin':'encuentros')+'/'))return new Response(null,{status:302,headers:{...privateHeaders,Location:page.includes('/admin/')?'/admin/':p==='/acceso'?'/acceso/':p==='/postulacion'?'/postulacion/':'/encuentros/'}});
 try{
  const h=new Headers();
  const c=token(req);if(c&&!image)h.set('Cookie',c);
  const ip=req.headers.get('CF-Connecting-IP');if(ip)h.set('CF-Connecting-IP',ip);
  // Protected page shells require a fresh authoritative membership check.
  if(page&&(p==='/encuentros/'||p==='/admin/')){
   const deny=()=>new Response(null,{status:302,headers:{...privateHeaders,Location:'/acceso/?return='+(p==='/encuentros/'?'eventos':'inicio')}});
   if(!c)return deny();
   const auth=await env.TSMC.fetch(new Request(UP+'/api/club/auth/session',{method:'POST',headers:{'Cookie':c,'Origin':UP,'Content-Type':'application/json',...(ip?{'CF-Connecting-IP':ip}:{})},body:'{}',redirect:'manual'}));
   if(!auth.ok||!/^application\/json\b/i.test(auth.headers.get('Content-Type')||''))return fail(503,'No se pudo comprobar la membresía.');
   const identity=await auth.json();
   if(identity.ok!==true||identity.authenticated!==true||!(p==='/admin/'?identity.role==='admin':['member','admin'].includes(identity.role)))return deny();
  }
  let body;const maxBody=p==='/api/club/apply'?460000:8192;
  if(api){h.set('Origin',UP);h.set('Content-Type','application/json');if(!req.body||Number(req.headers.get('Content-Length')||0)>maxBody)return fail(400,'Datos inválidos.');let size=0;const chunks=[],reader=req.body.getReader();for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBody){await reader.cancel();return fail(400,'Datos inválidos.')}chunks.push(value)}body=new Uint8Array(size);let at=0;for(const chunk of chunks){body.set(chunk,at);at+=chunk.length}}
  const upstream=await env.TSMC.fetch(new Request(UP+(page||p)+(returnSection?'':u.search),{method,headers:h,body,redirect:'manual'}));
  const out=new Headers(privateHeaders);
  if(upstream.status>=300&&upstream.status<400){const location=upstream.headers.get('Location');if(page&&location){const target=new URL(location,UP);if(target.origin===UP&&target.pathname==='/minicrew/acceso/'&&!target.search&&!target.hash)return new Response(null,{status:302,headers:{...privateHeaders,Location:'/encuentros/'}})}return fail(502,'Redirección no permitida.')}
  const type=upstream.headers.get('Content-Type')||'';
  if(api&&!/^application\/json\b/i.test(type))return fail(502,'Respuesta no válida.');
  if(page&&upstream.ok&&!/^text\/html\b/i.test(type))return fail(502,'Respuesta no válida.');
  if(image&&!/^image\/webp\b/i.test(type))return fail(502,'Respuesta no válida.');
  out.set('Content-Type',type||'text/plain; charset=utf-8');
  if(api){const value=upstream.headers.get('Set-Cookie');if(value){const match=value.match(/^__Host-minicrew_session=([a-f0-9]{64}|); Path=\/; Secure; HttpOnly; SameSite=Strict; Max-Age=(43200|0)$/);if(!match||(!match[1]&&match[2]!=='0')||(match[1]&&match[2]!=='43200'))return fail(502,'Sesión no válida.');out.set('Set-Cookie',value)}}
  if(page==='/minicrew/'&&upstream.ok){out.set('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");const html=(await upstream.text()).replaceAll('/minicrew/acceso/','/acceso/').replace(/<script src="\/assets\/tsmc-traffic-v1\.js[^>]*><\/script>/g,'').replace(' target="_blank"','').replace('MINICREWRD es un club independiente de Talleres Sánchez MC.','MINI CREW RD · Comunidad independiente.');return new Response(memberNavigation(html),{status:upstream.status,headers:out})}
  if(page){out.set('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");if(upstream.ok)return new Response((page==='/minicrew/acceso/'?html=>accessReturn(memberNavigation(html),returnSection):html=>html.replace("document.querySelector('#home').addEventListener('click',()=>run(async()=>{await reload();dashboard()}));","document.querySelector('#home').addEventListener('click',()=>location.assign('/'));"))(rewrite(await upstream.text())),{status:upstream.status,headers:out})}
  return new Response(upstream.body,{status:upstream.status,headers:out});
 }catch{return fail(503,'Servicio temporalmente no disponible.')}
}};
