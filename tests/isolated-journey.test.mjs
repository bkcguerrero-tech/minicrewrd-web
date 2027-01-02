import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/club-proxy.mjs';
const base='https://minicrewrd.com', cookie='__Host-minicrew_session='+'a'.repeat(64);
test('isolated simulated application, verification, R approval, events and logout',async()=>{
 let application=null, role=null, active=false;
 const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json',...headers}});
 const env={ASSETS:{fetch:async()=>new Response('shell')},TSMC:{fetch:async req=>{
 const path=new URL(req.url).pathname;
 const body=await req.json();
 const signed=active&&req.headers.get('Cookie')===cookie;
 if(path.endsWith('/apply')){application=body;return json({ok:true,verificationRequired:true},202)}
 if(path.endsWith('/request'))return json({ok:!!application},202);
 if(path.endsWith('/verify')){assert.equal(body.code,'123456');active=true;role='applicant';return json({authenticated:true,role},200,{'Set-Cookie':cookie+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=43200'})}
 if(path.endsWith('/session'))return json({authenticated:signed,role:signed?role:null});
 if(path.endsWith('/list'))return json({ok:signed&&role==='member'},!signed?401:role==='member'?200:403);
 if(path.endsWith('/logout')){active=false;return json({ok:true},200,{'Set-Cookie':'__Host-minicrew_session=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0'})}
 throw Error('unexpected route');
 }}};
 const call=(path,body={},signed=false)=>worker.fetch(new Request(base+'/api/club/'+path,{method:'POST',headers:{Origin:base,'Content-Type':'application/json',...(signed?{Cookie:cookie}:{})},body:JSON.stringify(body)}),env);
 const email='test@example.invalid';
 assert.equal((await call('apply',{name:'Synthetic applicant',email,phone:'0000000000',consent:true,photo:'dGVzdA=='})).status,202);
 assert.equal(application.email,email);assert.equal(application.photo,'dGVzdA==');
 assert.equal((await call('auth/request',{email})).status,202);
 assert.match((await call('auth/verify',{email,code:'123456'})).headers.get('Set-Cookie'),/HttpOnly/);
 assert.equal((await (await call('auth/session',{},true)).json()).role,'applicant');
 assert.equal((await call('events/list',{},true)).status,403);
 role='member'; // simulated R approval, not actual R code
 assert.equal((await call('events/list',{},true)).status,200);
 role='rejected';
 assert.equal((await call('events/list',{},true)).status,403);
 assert.match((await call('auth/logout',{},true)).headers.get('Set-Cookie'),/Max-Age=0/);
 assert.equal((await call('events/list',{},true)).status,401);
});
