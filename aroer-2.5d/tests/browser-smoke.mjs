import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const projectRoot=fileURLToPath(new URL('../',import.meta.url));
const port=4173;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{
  cwd:projectRoot,stdio:'ignore'
});
let browser;
const errors=[];
try {
  let ready=false;
  for(let i=0;i<50;i++) {
    try {
      const response=await fetch('http://127.0.0.1:'+port+'/');
      if(response.ok){ready=true;break;}
    } catch {}
    await sleep(200);
  }
  assert.ok(ready,'servidor local deve iniciar');
  browser=await chromium.launch({
    headless:true,
    args:['--no-sandbox','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']
  });
  const page=await browser.newPage({viewport:{width:1365,height:850}});
  page.on('pageerror',error=>errors.push('PAGE: '+error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push('CONSOLE: '+message.text());});
  await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'domcontentloaded',timeout:45000});
  await page.locator('#name-screen').waitFor({state:'visible',timeout:15000});
  await page.locator('#name-input').fill('Príncipe CI');
  await page.locator('#name-start').click();
  try {
    await page.locator('#game-shell').waitFor({state:'visible',timeout:15000});
  } catch(error) {
    throw new Error('O jogo não abriu após o clique em Iniciar jornada. '+errors.join(' | ')+' | '+error.message);
  }
  await page.locator('#world-root canvas').waitFor({state:'attached',timeout:15000});
  for(let i=0;i<12;i++) {
    const visible=await page.locator('#dialog-overlay').evaluate(el=>!el.classList.contains('hidden'));
    if(!visible)break;
    await page.locator('#dialog-next').click();
  }
  await page.waitForFunction(()=>document.querySelector('#dialog-overlay')?.classList.contains('hidden'),null,{timeout:10000});
  await page.keyboard.press('m');
  await page.waitForFunction(()=>!document.querySelector('#panel-overlay')?.classList.contains('hidden'),null,{timeout:10000});
  const mapText=await page.locator('#panel-content').innerText();
  assert.match(mapText,/Capital de Aroer/,'mapa deve mostrar os assentamentos da região atual');
  await page.locator('#panel-close').click();
  await page.locator('#btn-menu').click();
  await page.locator('button[data-action="save"]').click();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('aroer_25d_save_v2')||'null'));
  assert.ok(saved,'menu deve gravar um salvamento local');
  assert.equal(saved.player.name,'Príncipe CI');
  await page.locator('button[data-action="resume"]').click();
  assert.ok(errors.length===0,'não deve haver erros JavaScript no navegador: '+errors.join('; '));
  console.log('Browser smoke test: OK');
  console.log('Página carregada, WebGL criado, introdução avançada, mapa aberto e save gravado.');
} finally {
  if(browser)await browser.close();
  server.kill('SIGTERM');
}
