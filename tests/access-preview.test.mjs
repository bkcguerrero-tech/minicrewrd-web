import {verifyAccess} from '../src/access-preview.mjs';
import {generateKeyPairSync,sign} from 'node:crypto';
import assert from 'node:assert/strict';
const key=generateKeyPairSync('rsa',{modulusLength:2048}),other=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...key.publicKey.export({format:'jwk'}),kid:'test',alg:'RS256',use:'sig'};
const env={ACCESS_ISSUER:'https://example.cloudflareaccess.com',ACCESS_AUD:'test-aud',ACCESS_EMAIL:'admin@example.com'},now=1800000000;
const claims={iss:env.ACCESS_ISSUER,aud:[env.ACCESS_AUD],email:env.ACCESS_EMAIL,sub:'test-user',iat:now-10,exp:now+100};
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
function token(c={},h={},k=key){const body=enc({alg:'RS256',kid:'test',...h})+'.'+enc({...claims,...c});return body+'.'+sign('RSA-SHA256',Buffer.from(body),k.privateKey).toString('base64url');}
const good=token();const fetcher=async()=>Response.json({keys:[jwk]});
const check=async(name,expected,t=good,e=env,url='https://minicrewrd.com/admin/',f=fetcher)=>{const r=await verifyAccess(new Request(url,{headers:t?{'Cf-Access-Jwt-Assertion':t}:{}}),e,f,now);assert.equal(r,expected,name);console.log('PASS',name)};
await check('forged signature',false,token({}, {},other));await check('expired',false,token({exp:now}));await check('unauthorized email',false,token({email:'other@example.com'}));await check('wrong issuer',false,token({iss:'https://other.cloudflareaccess.com'}));await check('wrong audience',false,token({aud:['other']}));await check('future nbf',false,token({nbf:now+1}));await check('future iat',false,token({iat:now+31}));await check('none algorithm',false,token({},{alg:'none'}));await check('unknown kid',false,token({},{kid:'other'}));await check('missing token',false,'');await check('malformed token',false,'a.b.c');await check('missing config',false,good,{});await check('alternate host',false,good,env,'https://example.workers.dev/admin/');await check('HTTP',false,good,env,'http://minicrewrd.com/admin/');await check('key endpoint failure',false,good,env,undefined,async()=>{throw Error('offline')});await check('duplicate key',false,good,env,undefined,async()=>Response.json({keys:[jwk,jwk]}));await check('tampered payload',false,good.split('.')[0]+'.'+enc({...claims,exp:now+999})+'.'+good.split('.')[2]);

await check('redirect rejected',false,good,env,undefined,async()=>new Response(null,{status:302,headers:{Location:'https://other.example.com/keys'}}));
await check('invalid JWKS',false,good,env,undefined,async()=>Response.json({}));
