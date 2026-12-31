import test from 'node:test';
import assert from 'node:assert/strict';
import {protectedAdmin} from '../src/admin-protected-candidate.mjs';
const host='integration-admin-0363-20261231-minicrewrd-web.bkcguerrero.workers.dev';
const req=(path,method='GET',h=host)=>new Request('https://'+h+path,{method});
function setup(){let reads=0;return {env:{ACCESS_TEST_HOST:host,ASSETS:{fetch:async r=>{reads++;assert.equal(new URL(r.url).pathname,'/admin-demo.html');return new Response('<html>demo</html>',{headers:{'Content-Type':'text/html'}})}}},reads:()=>reads};}
test('authorized exact routes serve original asset without writes',async()=>{const s=setup();for(const p of ['/admin','/admin/','/admin-demo.html']){const r=await protectedAdmin(req(p),s.env,async()=>true);assert.equal(r.status,200);assert.equal(r.headers.get('Cache-Control'),'no-store');assert.match(r.headers.get('Content-Security-Policy'),/connect-src 'none'/);}assert.equal(s.reads(),3);});
test('denied identity cannot read asset including direct demo path',async()=>{const s=setup();for(const p of ['/admin','/admin/','/admin-demo.html'])assert.equal((await protectedAdmin(req(p),s.env,async()=>false)).status,403);assert.equal(s.reads(),0);});
test('alternate hosts, descendants and writes cannot reach asset',async()=>{const s=setup();for(const r of [req('/admin/','GET','minicrewrd.com'),req('/admin/events'),req('/admin/','POST'),req('/admin-demo.html','PUT')])assert.ok([404,405].includes((await protectedAdmin(r,s.env,async()=>true)).status));assert.equal(s.reads(),0);});
test('verification exception fails closed',async()=>{const s=setup();assert.equal((await protectedAdmin(req('/admin/'),s.env,async()=>{throw Error('failed')})).status,403);assert.equal(s.reads(),0);});
