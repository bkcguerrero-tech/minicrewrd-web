import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import worker from '../src/club-proxy.mjs';
const origin='https://minicrewrd.com',env={TSMC:{fetch:async()=>{throw Error('No live backend allowed')}}};
const shell=await worker.fetch(new Request(origin+'/perfil/'),env);
const html=await shell.text(),headers=Object.fromEntries(shell.headers);
const browser=await chromium.launch({headless:true});
await fs.mkdir('profile-evidence',{recursive:true});
try{
for(const width of [375,768]){
 const page=await browser.newPage({viewport:{width,height:900}});
 let authenticated=true,role='member',profileCalls=0;
 await page.route('**/*',async route=>{
 const u=new URL(route.request().url());
 if(u.origin!==origin)return route.abort();
 if(u.pathname==='/perfil/')return route.fulfill({status:200,headers,body:html});
 if(u.pathname==='/minicrew-hero.webp')return route.fulfill({path:'minicrew-hero.webp',contentType:'image/webp'});
 if(u.pathname==='/api/club/auth/session')return route.fulfill({json:{ok:true,authenticated,role:authenticated?role:null}});
 if(u.pathname==='/api/club/auth/profile'){profileCalls++;return route.fulfill({json:{ok:true,role,name:role==='admin'?null:'Perfil de prueba'}})}
 if(u.pathname==='/api/club/auth/logout'){authenticated=false;return route.fulfill({json:{ok:true}})}
 return route.abort();
 });
 await page.goto(origin+'/perfil/');
 await page.locator('#private').waitFor({state:'visible'});
 assert.equal(await page.locator('#name').textContent(),'Perfil de prueba');
 assert.equal(await page.locator('#role').textContent(),'Postulante');
 assert.equal(await page.locator('#initials').isVisible(),true);assert.equal(await page.locator('#photo').count(),0);assert.equal(await page.locator('.profile-nav svg').count(),5);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(21, 21, 21)');
 assert.ok(await page.locator('#logout').evaluate(e=>e.getBoundingClientRect().height)>=44);
 await page.screenshot({path:'profile-evidence/member-'+width+'.png',fullPage:true});
 await page.locator('#logout').click();
 await page.locator('#guest').waitFor({state:'visible'});
 assert.equal(await page.locator('#name').textContent(),'');
 assert.equal(await page.locator('#private').isVisible(),false);
 const before=profileCalls;await page.reload();await page.locator('#guest').waitFor({state:'visible'});assert.equal(profileCalls,before);
 authenticated=true;role='admin';await page.reload();await page.locator('#private').waitFor({state:'visible'});
 assert.equal(await page.locator('#role').textContent(),'Administrador');assert.equal(await page.locator('#name').textContent(),'Mi perfil');
 await page.screenshot({path:'profile-evidence/admin-'+width+'.png',fullPage:true});
 console.log('PASS isolated member, logout, guest, admin and responsive layout '+width);
 await page.close();
}
}finally{await browser.close()}
