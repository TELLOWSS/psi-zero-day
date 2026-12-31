// Live commercial title / single full-bleed launcher / portrait-story regression.
// No staging shortcuts, hidden state mutation or forced screen rotation.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright'));
const root=process.env.PSI_PREVIEW_URL||'http://127.0.0.1:4173';
const out=path.resolve(process.env.PSI_TITLE_ARTIFACT_DIR||'artifacts/title-defense-first');
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN});
const rows=[];
try{
 for(const [width,height] of [[1440,900],[390,844],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.setDefaultTimeout(30000);
  try{
   await page.addInitScript(()=>{
    localStorage.setItem('psi.zero-day.home.reignition.design.v3','elite');
    localStorage.setItem('psi.zero-day.home.reignition.design.v4','terminal');
   });
   await page.goto(root,{waitUntil:'domcontentloaded'});
   const home=page.locator('main.rg-home');
   await home.waitFor();
   if(await home.getAttribute('data-home-design')!=='fullbleed-v2')
    throw Error('Unified full-bleed home design missing');
   if(await home.getAttribute('data-reignition-concept')!==null||
      await page.locator('.rg-appearance, .rg-theme-picker').count()!==0)
    throw Error('Removed 4-theme prototype picker is still present');
   await page.waitForFunction(({asset,naturalWidth,naturalHeight})=>{
    const art=document.querySelector('[data-home-season="winter-shift"] .rg-story-keyart');
    return art?.complete&&art.naturalWidth===naturalWidth&&art.naturalHeight===naturalHeight&&
      new URL(art.currentSrc).pathname==='/assets/branding/zero-day-winter-shift-ridgeline/'+asset+'.webp';
   },width<=670&&height>width
     ? {asset:'portrait',naturalWidth:730,naturalHeight:874}
     : {asset:'wide',naturalWidth:1536,naturalHeight:1024});
   const jump=home.locator('[data-hero-layout="mission-deck"] .rg-hero-operations-link');
   if(await jump.getAttribute('href')!=='#reignition-missions')
    throw Error('Hero must link to the mode picker');
   if(await home.locator('.rg-card.is-omega, a[href*="omegaLab"], .rg-breaker-link, a[href*="signal-breaker-dev"]').count()!==0)
    throw Error('Retired game entry still present');
   const storyCard=home.locator('button.rg-card.is-story');
   if(await storyCard.count()!==1)throw Error('Story must be a primary mission card');
   await page.screenshot({path:path.join(out,width+'x'+height+'-new-mission-deck.png'),
    animations:'disabled',fullPage:false});
   if(width===1440&&height===900){
     const control=page.getByRole('button',{name:'게임 설정 열기'});
     await control.click();
     const dialog=page.getByRole('dialog',{name:'게임·화면 설정'});
     await dialog.waitFor({state:'visible'});
     if(!(await page.evaluate(()=>document.activeElement?.textContent?.includes('닫기'))))throw new Error('Settings initial focus is missing');
     await page.keyboard.press('Escape');
     await dialog.waitFor({state:'detached'});
     if(!(await control.evaluate(el=>document.activeElement===el)))throw new Error('Settings did not restore opener focus');
   }
   const launchers=page.locator('button.rg-card');
   if(await launchers.count()!==3)throw new Error('Guard, Watch and Story entry cards missing');
   if(await page.locator('.rg-story-button').count()!==1||await page.locator('.rg-breaker-link').count()!==0)
    throw Error('Story entry missing or retired Breaker still present');
   const visuals=await page.evaluate(()=>{
     const stage=document.querySelector('.rg-stage')?.getBoundingClientRect();
     const header=document.querySelector('.rg-header')?.getBoundingClientRect();
     const image=document.querySelector('.rg-hero-art');
     const homeRect=document.querySelector('main.rg-home')?.getBoundingClientRect();
     const pickerRect=document.querySelector('#reignition-missions')?.getBoundingClientRect();
     return {
       stageHeight:stage?.height??0,
       headerHeight:header?.height??0,
       homeWidth:homeRect?.width??0,
       pickerBottom:pickerRect?.bottom??0,
       imageLoaded:image instanceof HTMLImageElement&&image.complete&&image.naturalWidth>0,
       overflow:document.documentElement.scrollWidth>innerWidth+2
     };
   });
   if(visuals.stageHeight<height*.95||visuals.overflow||visuals.homeWidth<width*.97||!visuals.imageLoaded)
    throw new Error('Unified full-bleed layout invalid: '+JSON.stringify(visuals));
   if(width===390&&visuals.headerHeight>90)
    throw new Error('Phone header wrapped into multiple rows: '+JSON.stringify(visuals));
   if(await home.locator('.rg-mobile-dock').count()!==0)
    throw new Error('Duplicate fixed mobile dock still present');
   await page.screenshot({path:path.join(out,width+'x'+height+'-fullbleed-home.png'),animations:'disabled',fullPage:true});
   const topCard=await page.locator('.rg-card').first().boundingBox();
   if(!topCard||topCard.y>=height*.96)
    throw new Error('Primary launcher is hidden below the first viewport: '+JSON.stringify(topCard));
   const cardInfo=await launchers.evaluateAll(buttons=>buttons.map(b=>({
     height:b.getBoundingClientRect().height,
     disabled:b.disabled,
     label:b.textContent?.trim(),
     cardWidth:b.getBoundingClientRect().width
   })));
   if(cardInfo.some(card=>card.disabled||card.height<38||card.cardWidth<100))
    throw new Error('Visible Guard, Watch and Story buttons must be playable: '+JSON.stringify(cardInfo));
   const artReadiness=await page.locator('.pick-game>img.pick-art').evaluateAll(async(images)=>{
     return Promise.all(images.map(async image=>{
       try{await image.decode();}catch{return false;}
       return image.naturalWidth>0&&image.naturalHeight>0;
     }));
   });
   if(artReadiness.length!==3||artReadiness.some(ok=>!ok))
    throw new Error('Playable Guard/Watch/Story cards missing finished key artwork: '+JSON.stringify(artReadiness));
   await page.screenshot({path:path.join(out,width+'x'+height+'-game-choices.png'),animations:'disabled'});
   await storyCard.scrollIntoViewIfNeeded();
   await storyCard.screenshot({path:path.join(out,width+'x'+height+'-story-card.png'),animations:'disabled'});
   const entryCount=await page.locator('button.rg-story-button').count(),splitCount=await page.locator('button.is-episode02-entry').count();
   if(entryCount!==1||splitCount!==0)throw new Error('Story episode entry contract '+entryCount+'/'+splitCount);
   await page.locator('button.rg-story-button').click();
   await page.locator('.episode-cold-open-cta').click();
   const story=page.locator('[data-story-player="cinematic"]');await story.waitFor();
   await page.waitForFunction(()=>{
     const bg=document.querySelector('.episode-immersive-background');
     return bg instanceof HTMLImageElement&&bg.complete&&bg.naturalWidth>0&&
       Number(getComputedStyle(bg).opacity)>.95;
   },null,{timeout:20000});
   const look=await page.evaluate(()=>{
     const box=s=>document.querySelector(s)?.getBoundingClientRect();
     const panel=box('.play-panel'),text=document.querySelector('.dialogue-text');
     const actor=document.querySelectorAll('.episode-immersive-character').length;
     const actorBox=box('.episode-immersive-character');const sceneBox=box('.episode-immersive-scene');
     return {panelHeight:panel?.height,textHeight:text?.clientHeight,textScroll:text?.scrollHeight,
       sceneHeight:box('.episode-immersive-scene')?.height,
       toggle:!!document.querySelector('.story-view-toggle'),
       actors:actor,actorY:actorBox?.top,sceneY:sceneBox?.top,
       popup:!!document.querySelector('.story-orientation-hint'),
       overflow:document.documentElement.scrollWidth>innerWidth+2};
   });
   if(!look.toggle||look.panelHeight> Math.max(height<=440?120:150,150) || look.overflow||look.popup)throw new Error('Cinema UI contract '+JSON.stringify(look));
   if(height<=440 && (look.actorY??0)<(look.sceneY??0)+35)throw new Error('Landscape cast is floating near the header '+JSON.stringify(look));
   if((look.textScroll??0)>(look.textHeight??0)+2)throw new Error('Subtitle page was clipped '+JSON.stringify(look));
   await page.screenshot({path:path.join(out,width+'x'+height+'-story-cinema.png'),animations:'disabled'});
   rows.push({width,height,entryCount,splitCount,visuals,look,errors});
   if(errors.length)throw new Error('Browser errors: '+errors.join('; '));
   console.log('PASS unified story '+width+'x'+height);
  }catch(error){await page.screenshot({path:path.join(out,width+'x'+height+'-failure.png'),fullPage:true}).catch(()=>{});throw error;}finally{await page.close()}
 }
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({sha:process.env.GITHUB_SHA??null,rows},null,2)+'\n');
}finally{await browser.close()}
