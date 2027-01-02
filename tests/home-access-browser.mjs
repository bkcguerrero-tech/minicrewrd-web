import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import worker from '../src/club-proxy.mjs';
const html=await readFile('index.html','utf8'), sw=await readFile('sw.js','utf8');
assert.match(sw,/minicrewrd-shell-v6/);
assert.match(sw,/req.method !== 'GET'/);
assert.match(sw,/url.pathname === '\/'/);
const browser=await chromium.launch();
try{
for(const width of [390,1280]){
let role=null;
const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
const page=await context.newPage();
const env={ASSETS:{fetch:async()=>new Response(html,{headers:{'Content-Type':'text/html'}})},TSMC:{fetch:async r=>new URL(r.url).pathname.endsWith('/session')?new Response(JSON.stringify({ok:true,authenticated:!!role,role}),{headers:{'Content-Type':'application/json'}}):new Response('<html><head></head><body><main><form id="verify"><button>Verify</button></form><div id="signed-in" hidden>Signed in</div></main><script>document.querySelector("form").onsubmit=e=>{e.preventDefault();document.querySelector("#signed-in").hidden=false}</script></body></html>',{headers:{'Content-Type':'text/html'}})}};
await context.route('https://minicrewrd.com/**',async route=>{
const req=route.request(),url=new URL(req.url());if(url.pathname.endsWith('.webp'))return route.fulfill({body:await readFile('minicrew-hero.webp'),contentType:'image/webp'});
const headers=await req.allHeaders();if(url.pathname.startsWith('/api/'))headers.origin='https://minicrewrd.com';
const r=await worker.fetch(new Request(req.url(),{method:req.method(),headers,body:req.postData()||undefined}),env);
await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:await r.text()});
});
await page.goto('https://minicrewrd.com/');
const link=page.locator('#home-access');assert.equal(await link.isVisible(),true);assert.equal(await link.getAttribute('href'),'/acceso/?return=inicio');
assert.ok((await link.boundingBox()).height>=44);
await link.click();await page.waitForURL('**/acceso/?return=inicio');
role='member';await page.locator('#verify button').click();await page.waitForURL('**/#inicio');
await page.waitForFunction(()=>document.querySelector('#membership-status').textContent.includes('activa'));
assert.equal(await link.isVisible(),true);
role='applicant';await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await page.waitForFunction(()=>document.querySelector('#membership-status').textContent.includes('pendiente'));
assert.equal(await page.locator('nav [data-member-href][aria-disabled=true]').count(),4);
await context.close();console.log('PASS home access simulated return and roles '+width);
}
}finally{await browser.close()}
