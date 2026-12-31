import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import worker from '../src/worker.mjs';
import {protectedAdmin} from '../src/admin-protected-candidate.mjs';
import embedded from '../src/admin-html.mjs';
const host='integration-admin-0363-20261231-minicrewrd-web.bkcguerrero.workers.dev';
const html=await readFile('private/admin-demo.html');
test('embedded bytes equal original and public tree excludes admin',async()=>{
 assert.deepEqual(Buffer.from(embedded),html);
 assert.equal(createHash('sha1').update('blob '+html.length+String.fromCharCode(0)).update(html).digest('hex'),'64a960000bca4be9897570e3560e4e84130e7367');
 for(const f of await readdir('public',{recursive:true}))assert.doesNotMatch(f,/admin/i);
});
test('authorized routes return exact HTML without any asset binding',async()=>{
 const env={ACCESS_TEST_HOST:host,ASSETS:{fetch:async()=>{throw Error('unexpected asset access');}}};
 for(const p of ['/admin','/admin/','/admin-demo.html']){
 const r=await protectedAdmin(new Request('https://'+host+p),env,async()=>true);
 assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),html);
 assert.equal(r.headers.get('Cache-Control'),'no-store');assert.match(r.headers.get('Content-Security-Policy'),/connect-src 'none'/);
 }
});
test('denied authorization never returns embedded HTML',async()=>{
 for(const p of ['/admin','/admin/','/admin-demo.html']){
 const r=await protectedAdmin(new Request('https://'+host+p),{ACCESS_TEST_HOST:host},async()=>false);
 assert.equal(r.status,403);assert.equal(await r.text(),'Forbidden');
 }
});
test('active worker remains disconnected from embedded module',async()=>{
 const files=await readdir('public');const env={ASSETS:{fetch:async r=>new Response('',{status:files.includes(new URL(r.url).pathname.slice(1))?200:404})}};
 for(const p of ['/admin/','/admin-demo.html','/admin-demo','/admin-demo.html/','/%61dmin-demo.html'])assert.equal((await worker.fetch(new Request('https://'+host+p),env)).status,404);
});
