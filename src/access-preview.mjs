// Preview-only verifier. Explicit host configuration required by diagnostic caller.
const decode=s=>{if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error('encoding');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));};
const parse=s=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(s)));
export async function verifyAccess(request,env,fetcher=fetch,now=Math.floor(Date.now()/1000)){
 try{
 const issuer=env.ACCESS_ISSUER,aud=env.ACCESS_AUD,allowed=env.ACCESS_EMAIL;
 if(typeof issuer!=='string'||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||typeof aud!=='string'||!aud||typeof allowed!=='string'||!allowed)return false;
 const url=new URL(request.url);
 if(url.protocol!=='https:'||url.hostname!==(env.ACCESS_TEST_HOST||'minicrewrd.com'))return false;
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token||token.length>16384)return false;
 const parts=token.split('.');if(parts.length!==3)return false;
 const [h,p,s]=parts,header=parse(h),claims=parse(p);
 if(header.alg!=='RS256'||typeof header.kid!=='string'||!header.kid)return false;
 if(claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(aud)||!Number.isSafeInteger(claims.exp)||claims.exp<=now||!Number.isSafeInteger(claims.iat)||claims.iat>now+30||(claims.nbf!==undefined&&(!Number.isSafeInteger(claims.nbf)||claims.nbf>now))||typeof claims.sub!=='string'||!claims.sub||claims.email!==allowed)return false;
 const response=await fetcher(issuer+'/cdn-cgi/access/certs',{redirect:'error'});
 if(!response.ok)return false;
 const data=await response.json();
 const keys=data.keys.filter(k=>k.kid===header.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256')&&(!k.use||k.use==='sig'));
 if(keys.length!==1)return false;
 const key=await crypto.subtle.importKey('jwk',keys[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(s),new TextEncoder().encode(h+'.'+p));
 }catch{return false;}
}
