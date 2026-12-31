import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import worker from '../src/worker.mjs';
import {protectedAdmin} from '../src/admin-protected-candidate.mjs';
const host='integration-admin-0363-20261231-minicrewrd-web.bkcguerrero.workers.dev';
const html=await readFile('private/admin-demo.html');
test('original blob preserved and absent from public tree',async()=>{
 assert.equal(createHash('sha1').update('blob '+html.length+'\\0'.replace('\\0','\0')).update(html).digest('hex'),'64a960000bca4be9897570e3560e4e84130e7367');
 const files=await readdir('public',{recursive:true});for(const f of files){assert.doesNotMatch(f,/admin/i);}
});
test('candidate cannot fall back to public assets',async()=>{
 let reads=0;const env={ACCESS_TEST_HOST:host,ASSETS:{fetch:async()=>{reads++;return new Response('public');}}};
 const r=await protectedAdmin(new Request('https://'+host+'/admin/'),env,async()=>true);
 assert.equal(r.status,404);assert.equal(reads,0);
});
test('private resource requires authorization and returns original bytes',async()=>{
 let reads=0;const env={ACCESS_TEST_HOST:host,PRIVATE_ADMIN:{fetch:async()=>{reads++;return new Response(html,{headers:{'Content-Type':'text/html'}});}}};
 const req=new Request('https://'+host+'/admin/');
 assert.equal((await protectedAdmin(req,env,async()=>false)).status,403);assert.equal(reads,0);
 const r=await protectedAdmin(req,env,async()=>true);assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),html);
});
test('active worker retains admin denial and no public demo exists',async()=>{
 const files=await readdir('public');const env={ASSETS:{fetch:async r=>new Response('',{status:files.includes(new URL(r.url).pathname.slice(1))?200:404})}};
 for(const p of ['/admin/','/admin-demo.html','/admin-demo','/admin-demo.html/','/%61dmin-demo.html'])assert.equal((await worker.fetch(new Request('https://'+host+p),env)).status,404);
});
