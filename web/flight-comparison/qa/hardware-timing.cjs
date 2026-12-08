const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const out=process.env.QA_OUTPUT||'/tmp/adr-hardware-timing-20261208';fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
 const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:1512,height:1100}});
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  const base=process.env.BENCHMARK_URL||'http://127.0.0.1:8773/research/flight-control-benchmark/';
  await page.goto(base+'#timing');await page.waitForSelector('#timing-metric');
  assert.equal(await page.locator('.simulation-label').count(),0);assert.match(await page.locator('.bottom-note').innerText(),/PHYSICAL HARDWARE/);
  assert.equal(await page.locator('#nav a').last().getAttribute('href'),'#next');
  for(const [key,value] of [['period','625.43'],['normalized','5.77'],['edge','206.33'],['jitter','36.11']]){await page.selectOption('#timing-metric',key);assert.ok((await page.locator('#timing-chart').innerText()).includes(value));}
  const texts=await page.locator('main').innerText();for(const t of ['535','84.973','117.100','21 overflow','538 control starts','Control processing','0.053','16 complete pulses'])assert.ok(texts.includes(t),t);
  const catalog=page.getByText('All 13 downloaded source files and hashes',{exact:true});await catalog.click();
  const links=await page.locator('main a[href^="hardware-timing/"]').evaluateAll(els=>[...new Set(els.map(e=>e.href))]);
  for(const url of links){const r=await page.request.get(url);assert.ok(r.ok(),url);}
  await catalog.click();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(out,'hardware-timing-desktop.png')});
  const figure=page.locator('.timing-figure').first();await figure.scrollIntoViewIfNeeded();await figure.locator('img').evaluate(img=>img.decode());await figure.screenshot({path:path.join(out,'hardware-original-figure.png')});
  await page.click('#nav a[href="#next"]');await page.waitForSelector('.next-milestone');assert.match(await page.locator('.bottom-note').innerText(),/PLANNED WORK/);assert.match(await page.locator('main').innerText(),/78 \/ 78/);await page.screenshot({path:path.join(out,'next-steps-desktop.png')});
  await page.click('#nav a[href="#firmware"]');await page.waitForFunction(()=>document.querySelector('#nav a.active')?.hash==='#firmware');assert.match(await page.locator('.bottom-note').innerText(),/SIMULATION ONLY/);assert.ok((await page.locator('main').innerText()).includes('Physical timing evidence now available'));
  await page.setViewportSize({width:390,height:844});
  for(const route of ['timing','next','references','methodology']){await page.click('#nav a[href="#'+route+'"]');await page.waitForFunction(route=>document.querySelector('#nav a.active')?.hash==='#'+route,route);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'overflow on '+route);if(['timing','next'].includes(route))await page.screenshot({path:path.join(out,route+'-mobile.png')});}
  assert.deepEqual(errors,[]);
  const result={url:base,metricSelectorPassed:true,sourceDownloadsChecked:links.length,hardwareAndSimulationLabelsSeparated:true,nextStepsLast:true,desktopAndMobilePassed:true,errors};fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
