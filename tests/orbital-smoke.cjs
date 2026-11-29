// Browser smoke test uses a local, device-only copy. It never touches a real account.
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({headless:true});
  try {
    for (const [width,height] of [[1366,850],[1024,768]]) {
      const context = await browser.newContext({viewport:{width,height},colorScheme:'dark',serviceWorkers:'block'});
      await context.route('**/cloud.js',r=>r.fulfill({contentType:'application/javascript',body:''}));
      await context.route('**/auth.js',r=>r.fulfill({contentType:'application/javascript',body:''}));
      const page=await context.newPage();
      page.on('pageerror',e=>console.log('page error:',e.message));
      await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
      await page.locator('.hero .tip-ring').waitFor({timeout:30000});
      await page.waitForFunction(()=>document.querySelector('.hero .tip-ring svg')?.hasAttribute('viewBox'));
      await page.waitForTimeout(700);
      await page.screenshot({path:'smoke-'+width+'-dashboard.png'});
      const check=await page.evaluate(()=>({width:innerWidth,height:innerHeight,body:document.documentElement.scrollHeight,app:document.querySelector('.app').getBoundingClientRect().height,build:getComputedStyle(document.querySelector('.brand .logo'),'::after').content,ring:document.querySelector('.hero .tip-ring svg').getAttribute('viewBox')}));
      console.log(JSON.stringify(check));
      if(check.body>height+2||check.app>height+2||!check.build.includes('05')||!check.ring)throw Error('Orbital viewport or build check failed');
      const satellite=await page.evaluate(()=>[...document.querySelectorAll('.hero .grid4>.stat')].slice(1).map(el=>{const a=el.getBoundingClientRect(),b=el.lastElementChild.getBoundingClientRect();return {label:el.querySelector('.stat-lbl').textContent,overflow:Math.max(0,b.bottom-a.bottom)}}));console.log('satellite bounds',JSON.stringify(satellite));if(satellite.some(x=>x.overflow>2))throw Error('Satellite text overflow');
      for(const tab of ['Trading Questions','Coding Bank','Lessons','Trainers','Market Games','Firms','Glossary']){
        await page.locator('.top .tabs .tab').filter({hasText:tab}).click();
        await page.waitForTimeout(350);
        if(await page.evaluate(()=>document.documentElement.scrollHeight>innerHeight+2))throw Error(tab+' has outer scrolling');
      }
      await page.waitForTimeout(300);await page.screenshot({path:'smoke-'+width+'-glossary.png'});
      await context.close();
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
