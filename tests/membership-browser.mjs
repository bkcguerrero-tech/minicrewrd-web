import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import worker from '../src/club-proxy.mjs';
const html=await readFile('index.html','utf8');
const browser=await chromium.launch({headless:true});
await mkdir('screenshots',{recursive:true});
try{
for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
 let role=null;
 const context=await browser.newContext({viewport,serviceWorkers:'block'});
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const json=data=>new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
 const env={ASSETS:{fetch:async()=>new Response(html,{headers:{'Content-Type':'text/html'}})},TSMC:{fetch:async r=>new URL(r.url).pathname.endsWith('/logout')?(role=null,new Response(JSON.stringify({ok:true}),{headers:{'Content-Type':'application/json','Set-Cookie':'__Host-minicrew_session=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0'}})):new URL(r.url).pathname.endsWith('/session')?json({ok:true,authenticated:!!role,role}):new Response('<html><head></head><body><main>Access</main></body></html>',{headers:{'Content-Type':'text/html'}})}};
 await context.addCookies([{name:'__Host-minicrew_session',value:'a'.repeat(64),url:'https://minicrewrd.com',secure:true,httpOnly:true}]);
 await context.route('https://minicrewrd.com/**',async route=>{
 const req=route.request(),url=new URL(req.url());
 if(url.pathname.endsWith('.webp'))return route.fulfill({body:await readFile('minicrew-hero.webp'),contentType:'image/webp'});
 const headers=await req.allHeaders();if(url.pathname.startsWith('/api/'))headers.origin='https://minicrewrd.com';
 const r=await worker.fetch(new Request(req.url(),{method:req.method(),headers,body:req.postData()||undefined}),env);
 await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:await r.text()});
 });
 const refresh=()=>page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 const locked=async()=>{await page.waitForFunction(()=>[...document.querySelectorAll('[data-member-href]')].every(a=>a.getAttribute('aria-disabled')==='true'&&!a.hasAttribute('href')));assert.equal(await page.locator('#inicio').isVisible(),true)};
 await page.goto('https://minicrewrd.com/#crew');await locked();
 assert.equal(await page.locator('#crew').isVisible(),false);
 assert.equal(await page.locator('#inicio .membership-padlock').first().isVisible(),true);
 await page.screenshot({path:'screenshots/locked-'+viewport.width+'.png'});
 role='applicant';await refresh();await page.waitForFunction(()=>document.querySelector('#membership-status').textContent.includes('pendiente'));await locked();
 role='member';await refresh();await page.waitForFunction(()=>!document.querySelector('nav [data-member-href]').hasAttribute('aria-disabled'));await page.locator('#crew').waitFor({state:'visible'});
 await page.locator('nav a[href="#inicio"]').click();await page.locator('#inicio').waitFor({state:'visible'});
 assert.equal(await page.locator('#inicio .membership-padlock').first().isVisible(),false);
 await page.screenshot({path:'screenshots/member-'+viewport.width+'.png'});
 await page.locator('nav a[href="#galeria"]').click();await page.locator('#galeria').waitFor({state:'visible'});
 role='rejected';await refresh();await locked();assert.equal(await page.locator('#galeria').isVisible(),false);
 role='member';await refresh();await page.locator('#galeria').waitFor({state:'visible'});
 const logout=await page.evaluate(async()=>{const r=await fetch('/api/club/auth/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});return r.json()});assert.equal(logout.ok,true);await refresh();await locked();
 const denied=await worker.fetch(new Request('https://minicrewrd.com/encuentros/'),env);assert.equal(denied.status,302);assert.match(denied.headers.get('Location'),/^\/acceso\//);await page.goto('https://minicrewrd.com'+denied.headers.get('Location'));assert.match(page.url(),/\/acceso\//);
 assert.equal(await page.locator('.sport-nav [data-member-href]').count(),4,await page.content());await page.locator('.sport-nav [data-member-href]').first().waitFor({state:'visible'});assert.equal(await page.locator('.sport-nav [data-member-href][aria-disabled=true]').count(),4);
 assert.deepEqual(errors,[]);console.log('PASS browser roles and locks '+viewport.width);
 await context.close();
}
}finally{await browser.close()}
