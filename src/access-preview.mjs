// Preview-only verifier. Explicit host configuration required by diagnostic caller.
const decode=s=>{if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error('encoding');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));};
const parse=s=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(s)));
export async function diagnoseAccess(request,env,fetcher=(...args)=>globalThis.fetch(...args),now=Math.floor(Date.now()/1000)){
 let stage='configuration';
 try{
 const issuer=env.ACCESS_ISSUER,aud=env.ACCESS_AUD,allowed=env.ACCESS_EMAIL;
 if(typeof issuer!=='string'||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||typeof aud!=='string'||!aud||typeof allowed!=='string'||!allowed)return {authenticated:false,reason:'configuration'};
 stage='request';
 const url=new URL(request.url);
 if(url.protocol!=='https:'||url.hostname!==(env.ACCESS_TEST_HOST||'minicrewrd.com'))return {authenticated:false,reason:'host'};
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token||token.length>16384)return {authenticated:false,reason:'token_missing_or_oversized'};
 const parts=token.split('.');if(parts.length!==3)return {authenticated:false,reason:'token_format'};
 stage='token_decode';
 const [h,p,s]=parts,header=parse(h),claims=parse(p);
 if(header.alg!=='RS256'||typeof header.kid!=='string'||!header.kid)return {authenticated:false,reason:'algorithm_or_key_id'};
 if(claims.iss!==issuer)return {authenticated:false,reason:'issuer_mismatch'};
 if(!Array.isArray(claims.aud)||!claims.aud.includes(aud))return {authenticated:false,reason:'audience_mismatch',audience_matches:{manual_preview:Array.isArray(claims.aud)&&claims.aud.includes('58e9111cef75a9c4ab51773e44b788edbdc51b6285a3af7c267d4a83dea23153'),native_worker:Array.isArray(claims.aud)&&claims.aud.includes('64f27c1948d9efdb959a2a946588f8131f5a3847638f7d0083e02cf0b9a9dc52')}};
 if(claims.email!==allowed)return {authenticated:false,reason:'identity_rejected'};
 if(!Number.isSafeInteger(claims.exp)||claims.exp<=now||!Number.isSafeInteger(claims.iat)||claims.iat>now+30||(claims.nbf!==undefined&&(!Number.isSafeInteger(claims.nbf)||claims.nbf>now))||typeof claims.sub!=='string'||!claims.sub||claims.email!==allowed)return {authenticated:false,reason:'claims_rejected'};
 stage='jwks_fetch';
 const endpoint=issuer+'/cdn-cgi/access/certs';
 const response=await fetcher(endpoint,{redirect:'manual',headers:{Accept:'application/json'}});
 if(response.status>=300&&response.status<400){
 const location=response.headers.get('Location');
 let target;try{target=location?new URL(location,endpoint):null;}catch{}
 return {authenticated:false,reason:'jwks_redirect',status:response.status,destination:!target?'missing_or_invalid':target.origin===issuer?(target.pathname==='/cdn-cgi/access/certs/'?'same_origin_certs_slash':target.pathname.startsWith('/cdn-cgi/access/login')?'access_login':'same_origin_other'):'different_origin'};
 }
 if(!response.ok)return {authenticated:false,reason:'key_endpoint'};
 stage='jwks_json';
 const data=await response.json();
 stage='jwks_selection';
 const keys=data.keys.filter(k=>k.kid===header.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256')&&(!k.use||k.use==='sig'));
 if(keys.length!==1)return {authenticated:false,reason:'key_selection'};
 stage='key_import';
 const key=await crypto.subtle.importKey('jwk',keys[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 stage='signature_verify';
 const valid=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(s),new TextEncoder().encode(h+'.'+p));
 return {authenticated:valid,reason:valid?'verified':'signature_invalid'};
 }catch(error){
 const message=String(error?.message||'').toLowerCase();
 const category=/illegal invocation|incompatible receiver/.test(message)?'invocation':/redirect/.test(message)?'redirect':/dns|resolve/.test(message)?'dns':/tls|certificate|ssl/.test(message)?'tls':/timeout|timed out/.test(message)?'timeout':/network|fetch failed|connection/.test(message)?'network':error?.name==='TypeError'?'type_error':'other';
 return {authenticated:false,reason:'verification_error',stage,category};
 }
}

export async function verifyAccess(...args){return (await diagnoseAccess(...args)).authenticated;}
