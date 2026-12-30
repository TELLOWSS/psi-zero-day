// First-stage live run. No clock, damage, inventory, seed or other state overrides.
const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES ? require('node:path').join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright') : 'playwright');
const fs=require('node:fs'),path=require('node:path');
const tag=process.argv[2]||('.verification/gate-'+Date.now()),dir=path.resolve(tag);fs.mkdirSync(dir,{recursive:true});
const record=entry=>{console.log(JSON.stringify(entry));fs.appendFileSync(dir+'/run.jsonl',JSON.stringify(entry)+'\n')};
(async()=>{
const {createServer}=await import('vite');
const server=await createServer({server:{host:'127.0.0.1',port:5223,strictPort:true,hmr:false,watch:null},logLevel:'error'});
await server.listen();
const b=await chromium.launch({channel:'chromium',args:['--enable-gpu','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required']});
const size={width:1280,height:720};
const ctx=await b.newContext({viewport:size,recordVideo:{dir,size}});
const page=await ctx.newPage(),video=page.video(),errors=[];
let engineUrl;
page.on('request',r=>{if(r.url().includes('patrol-survivors-engine.ts'))engineUrl=r.url()});
page.on('pageerror',e=>{errors.push(e.message);record({error:e.message})});
page.on('console',msg=>{if(msg.type()==='error'||/INVALID_OPERATION|West Gate frame/.test(msg.text())){errors.push(msg.text());record({error:msg.text().slice(0,240)})}});
const shot=n=>page.screenshot({path:dir+'/'+n+'.jpg',quality:95});
const held=new Set();
async function keys(next){
 for(const k of [...held])if(!next.includes(k)){await page.keyboard.up(k);held.delete(k)}
 for(const k of next)if(!held.has(k)){await page.keyboard.down(k);held.add(k)}
}
try{
await page.goto('http://127.0.0.1:5223/?watch=stage01');
const go=page.locator('.night-room .survivors-btn-primary').first();
await go.waitFor({timeout:45000});
await page.waitForFunction(()=>!document.querySelector('.night-room .survivors-btn-primary')?.disabled&&document.querySelector('.night-site')?.innerText.includes('3D'));
await shot('00-ready');
// Attach an observer only. The live browser receives real key and click inputs.
await page.evaluate(async url=>{
 const {SurvivorsEngine}=await import(url),start=SurvivorsEngine.prototype.start;
 SurvivorsEngine.prototype.start=function(...args){
   const result=start.apply(this,args);
   const s=this.state;
   const metrics={frames:0,maxStep:0,last:0,elapsed:0,backwards:0},epoch=performance.now();
   function observe(){
     const d=s.gameTime-metrics.last;
     if(d<0)metrics.backwards++;
     metrics.maxStep=Math.max(d,metrics.maxStep);
     metrics.last=s.gameTime;
     if(s.phase==='playing'){metrics.frames++;metrics.elapsed+=d}
     if(!['victory','defeat'].includes(s.phase))requestAnimationFrame(observe)
   }
   requestAnimationFrame(observe);
   window.readPatrol=()=>({
    wall:(performance.now()-epoch)/1000,metrics,t:s.gameTime,phase:s.phase,player:s.player,level:s.level,
    terrain:s.terrain,relay:s.relay,perks:s.activePerks,options:s.perkOptions?.map(k=>k.id),charge:s.ultimateCharge,max:s.maxUltimateCharge,
    hazards:s.hazards.map(({x,y,hp,type,radius,motion,isStageBoss,bossGameplay})=>({x,y,hp,type,radius,motion,boss:isStageBoss,combat:bossGameplay?.combatPhase})),
    drops:s.drops,score:s.score,handoff:s.extractionPhase,neutralized:s.stageBossNeutralized,controls:s.hazardsNeutralized,
    stars:s.starsEarned,credits:s.psiCredits,ult:s.directorCutinPhase,stage:s.stageId,difficulty:s.difficulty,
    mode:document.querySelector('.survivors-canvas')?.dataset.renderer,
    buttons:[...document.querySelectorAll('.survivors-container button:not(:disabled)')].filter(b=>b.offsetWidth>0).map(b=>b.innerText).slice(-9)
   });
   return result;
 };
},engineUrl);
await go.click();
await page.waitForFunction(()=>!!window.readPatrol&&document.querySelector('.survivors-canvas')?.dataset.renderer==='webgl2');
record({gpu:await page.evaluate(()=>{const gl=document.querySelector('.west-gate-world').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})});
let last=-10,prior='',bossPhase='',lastDash=-5,stuck=0,old,turn=1,lastSupport=-50,lastLine=-50;
const snaps=new Set();
const once=async n=>{if(!snaps.has(n)){snaps.add(n);await shot(n)}};
for(;;){
 const s=await page.evaluate(()=>window.readPatrol());
 const {t,player:p,hazards}=s,boss=hazards.find(o=>o.boss);
 const dist=o=>Math.hypot(o.x-p.x,o.y-p.y);
 if(s.wall>640)throw Error('wall limit');
 if(s.mode!=='webgl2')throw Error('lost 3D renderer');
 if(t-last>=5||s.phase!==prior||bossPhase!==(boss?.combat||'')){
   record({wall:+s.wall.toFixed(2),t:+t.toFixed(2),phase:s.phase,pos:[~~p.x,~~p.y],hp:~~p.hp,level:s.level,score:s.score,
   controls:s.controls,links:s.relay?.history?.length,boss:boss&&[boss.combat,~~boss.hp],exit:s.handoff?.countdown,perks:s.phase==='levelup'?s.options:undefined});
   last=t;prior=s.phase;bossPhase=boss?.combat||'';
 }
 if(['victory','defeat'].includes(s.phase)){
   await keys([]); await page.locator('.survivors-result-dialog').first().waitFor({timeout:18000});
   await page.waitForTimeout(850);await shot('99-'+s.phase);
   const result=await page.locator('.survivors-result-dialog').first().innerText();
   record({end:s.phase,result,metrics:s.metrics,stage:s.stage,difficulty:s.difficulty,score:s.score,stars:s.stars,credits:s.credits,links:s.relay?.history,active:s.perks,errors});
   if(!result.replaceAll(',','').includes(String(s.score))||s.phase!=='victory'||errors.length||s.metrics.maxStep>.12||s.metrics.backwards)process.exitCode=2;
   break;
 }
 if(s.phase==='levelup'){
   await keys([]);await once('02-upgrade');
   const priority=['hunter_swarm','satellite_broadcast','tesla_dome','cryo_blizzard','hydraulic_ram','plasma_grid','safety_drone','data_chip','radio_boost','quick_reflexes','magnet_beacon','floodlight','extinguisher','emp_generator','grouting_gun','steel_boots','safety_harness','cone_trap'];
   const item=priority.find(k=>s.options.includes(k))??s.options[0];
   await page.waitForTimeout(350);await page.keyboard.press(String(s.options.indexOf(item)+1));await page.waitForTimeout(160);continue;
 }
 if(s.phase==='paused'){
   await keys([]);
   const opts=['.shop-continue-btn','.survivors-ultimate-coach .is-primary','.accountability-facts button[aria-expanded=false]','.accountability-handoff input:not(:checked)','.survivors-accountability-event .survivors-btn-primary:not(:disabled)'];
   let clicked=false;
   for(const selector of opts){
     const button=page.locator(selector).first();
     if(await button.isVisible()){
       if(selector.includes('shop'))await once('supply-'+(t>90?2:1));
       record({click:selector});await page.waitForTimeout(360);await button.click({timeout:5500});clicked=true;break;
     }
   }
   if(!clicked){await once('manual');record({paused:s.buttons});if(s.buttons.join(' ').includes('재개'))await page.keyboard.press('p')}
   await page.waitForTimeout(170);continue;
 }
 if(t<1)await once('01-opening');
 if(t>13)await once('03-site');
 if(t>57)await once('04-wave2');
 if(t>115)await once('05-wave3');
 if(boss&&boss.combat==='arrival')await once('06-goliath');
 if(boss&&boss.combat==='burst')await once('07-burst');
 if(s.handoff?.playerInside)await once('08-extract');
 const relay=s.relay?.step==='choose'?s.relay.stations[t<20?'power':'aid']:null;
 const collect=s.drops.filter(o=>o.x>210&&o.x<1180&&o.y>100&&o.y<800).sort((a,b)=>dist(a)-dist(b))[0];
 let goal={x:700+295*Math.cos(t*.39),y:450+212*Math.sin(t*.39)};
 if(collect&&dist(collect)<430)goal=collect;
 if(relay)goal=relay;
 if(boss){
   const d=Math.max(1,dist(boss)),range=boss.combat==='burst'||boss.combat==='weak_point'?113:205;
   goal={x:boss.x+(p.x-boss.x)*range/d,y:boss.y+(p.y-boss.y)*range/d};
   if(boss.motion?.phase==='warning'||boss.motion?.phase==='charge'){
     const m=boss.motion,side=Math.sign((p.x-boss.x)*m.directionY-(p.y-boss.y)*m.directionX)||1;
     const dx=m.directionY*side,dy=-m.directionX*side;
     const aim={x:boss.x+dx*133+m.directionX*136,y:boss.y+dy*133+m.directionY*136};
     if(aim.x>50&&aim.x<1350&&aim.y>50&&aim.y<850)goal=aim;
     else goal={x:boss.x-dx*138+m.directionX*98,y:boss.y-dy*138+m.directionY*98};
   }
 }
 if(s.handoff||s.neutralized)goal={x:700,y:450};
 let dx=goal.x-p.x,dy=goal.y-p.y,urgent=false;
 const stop=s.handoff?85:relay&&!boss?30:16;
 if(Math.hypot(dx,dy)<stop){dx=0;dy=0}
 const len=Math.max(1,Math.hypot(dx,dy));dx/=len;dy/=len;
 for(const h of hazards){
   const d=Math.max(1,dist(h));let safe=h.type==='UNHELMETED'?68:h.type==='GAS_LEAK'?h.radius+47:92;
   if(h.boss&&h.motion?.phase!=='charge')continue;
   if(d<safe&&!(s.handoff&&d>44)){
     const amount=(safe-d)/safe*4;
     dx+=(p.x-h.x)/d*amount;dy+=(p.y-h.y)/d*amount;
     if(d<h.radius+27)urgent=true;
   }
 }
 for(const o of s.terrain.filter(a=>a.hp>0)){
   if(p.x>o.x-32&&p.x<o.x+o.width+32&&p.y>o.y-32&&p.y<o.y+o.height+32){
     if(Math.abs(p.x-o.x-o.width/2)/(o.width+38)>Math.abs(p.y-o.y-o.height/2)/(o.height+38)){
       dy=Math.sign(p.y-o.y-o.height/2)||1;
     }else dx=Math.sign(p.x-o.x-o.width/2)||1;
   }
 }
 if(old&&dist(old)<2&&Math.hypot(dx,dy)>.45&&!relay)stuck++;else stuck=0;
 old=p;
 if(stuck>6){turn=-turn;dx=turn;dy=-turn}
 if(p.x<65)dx=1;if(p.x>1335)dx=-1;if(p.y<65)dy=1;if(p.y>835)dy=-1;
 const next=[];if(Math.abs(dx)>.39)next.push(dx>0?'d':'a');if(Math.abs(dy)>.39)next.push(dy>0?'s':'w');
 await keys(next);
 if(s.charge>=s.max&&s.ult==='none'&&(!boss||boss.combat==='burst'))await page.keyboard.press('f');
 if((urgent||(!boss&&t>8&&t<9))&&next.length&&t-lastDash>3.5&&!s.handoff){await page.keyboard.press('Space');lastDash=t}
 if((p.hp<75||t>60)&&t-lastSupport>35&&!s.handoff){await page.keyboard.press('q');lastSupport=t}
 if(t>38&&t-lastLine>37&&!s.handoff){await page.keyboard.press('e');lastLine=t}
 await page.waitForTimeout(72);
}
}finally{
 await ctx.close();await video.saveAs(dir+'/full.webm');await video.delete();await b.close();await server.close();
}
})().catch(e=>{console.error(e);process.exitCode=1})