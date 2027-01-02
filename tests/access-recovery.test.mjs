import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/club-proxy.mjs';
const base='https://minicrewrd.com';
test('access page accepts clean and recognized UTM queries; forwards canonical path',async()=>{
 const calls=[];const env={TSMC:{fetch:async req=>{calls.push(req.url);return new Response('<html><head></head><body><main>Access</main></body></html>',{headers:{'Content-Type':'text/html'}})}}};
 for(const q of ['?return=perfil','?return=perfil&utm_source=chatgpt.com','?flow=application&utm_medium=link','?utm_source=chatgpt.com']){const r=await worker.fetch(new Request(base+'/acceso/'+q),env);assert.equal(r.status,200);assert.match(r.headers.get('Content-Type'),/text\/html/)}
 assert.deepEqual(calls,['https://talleressanchezmc.online/minicrew/acceso/','https://talleressanchezmc.online/minicrew/acceso/','https://talleressanchezmc.online/minicrew/acceso/?flow=application','https://talleressanchezmc.online/minicrew/acceso/']);
 for(const q of ['?return=evil','?return=perfil&return=inicio','?return=perfil&unknown=x'])assert.equal((await worker.fetch(new Request(base+'/acceso/'+q),env)).status,400);
 assert.equal((await worker.fetch(new Request(base+'/api/club/auth/session?utm_source=x',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:'{}'}),env)).status,400);
 assert.equal((await worker.fetch(new Request(base+'/acceso/'),{})).status,503);
 assert.equal((await worker.fetch(new Request(base+'/api/club/auth/session',{method:'POST',headers:{Origin:'https://example.com','Content-Type':'application/json'},body:'{}'}),env)).status,403);
});
