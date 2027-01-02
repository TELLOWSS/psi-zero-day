import fs from 'node:fs';
import path from 'node:path';
import {createRequire,stripTypeScriptTypes} from 'node:module';
const require=createRequire(import.meta.url);
const playwright=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright'));
const out=path.resolve(process.env.PSI_SURVIVORS_QA_DIR||'artifacts/survivors-browser');
fs.mkdirSync(out,{recursive:true});
const files=['survivors-vfx-timing','survivors-cinematic-vfx','survivors-evolution-signature','survivors-projectile-vfx','survivors-weapon-light'];
const code=files.map(name=>stripTypeScriptTypes(fs.readFileSync(`src/ui/${name}.ts`,'utf8').replace(/^import .*;\r?\n/gm,'').replace(/export /g,''),{mode:'strip'})).join('\n');
const browser=await playwright.chromium.launch({headless:true,executablePath:process.env.CHROME_BIN});
const page=await browser.newPage({viewport:{width:1440,height:1060}}),errors=[];
page.on('pageerror',e=>errors.push(String(e)));
await page.goto(process.env.PSI_PREVIEW_URL||'http://127.0.0.1:4173');
await page.setContent('<html><body style="margin:0;background:#202b36"><canvas width="1440" height="1060"></canvas></body></html>');
await page.addScriptTag({content:code+`
(async()=>{
 const floor=new Image();floor.src='/assets/survivors/industrial-ground-v3.webp';await floor.decode();
 const c=document.querySelector('canvas'),ctx=c.getContext('2d');ctx.drawImage(floor,0,0,1440,1060);
 ctx.fillStyle='rgba(12,22,32,.80)';ctx.fillRect(0,0,1440,1060);
 ctx.fillStyle='#e5e7eb';ctx.font='bold 23px sans-serif';ctx.fillText('발사체 실제 렌더러 · 형태 / 잔광 / 움직임 감소',28,40);
 ctx.font='16px sans-serif';ctx.fillText('표현 검수용 고정 장면 — 자연 진행 플레이 증거와 구분',28,68);
 const rows=[['radio','무전 지시',10],['extinguisher','분말 소화기',22],['drone_laser','드론 지시광',7],['satellite_wave','위성 브로드캐스트',28],['cryo_blast','극저온 분사',20],['tesla_bolt','테슬라 통제',25],['emf_beam','전자기 차단',36],['hunter_beam','진화 드론 지시광',9],['grout_slug','고압 몰탈 분사',22],['hydraulic_wave','진화 압력 분사',40]];
 const cols=[['기본 표현',1,false,false],['강화 표현',5,false,false],['움직임 감소 · 혼잡',5,true,true]],checks=[];
 cols.forEach(([label],i)=>ctx.fillText(label,400+i*340,110));
 for(let row=0;row<rows.length;row++){
  const [kind,label,radius]=rows[row],y=170+row*90;ctx.fillStyle='#dbe5ee';ctx.fillText(label,25,y+6);
  const hashes=[];
  for(let col=0;col<3;col++){
   const [,level,reduced,busy]=cols[col],x=470+col*340;
   ctx.strokeStyle='rgba(148,163,184,.22)';ctx.strokeRect(x-105,y-44,210,88);
   const p={id:kind,x,y,vx:kind==='tesla_bolt'||kind==='emf_beam'||kind==='shout_shockwave'?0:300,vy:0,radius,damage:10,duration:1,pierce:1,kind};
   drawProjectileVfx(ctx,Object.freeze(p),level,1,reduced,busy);
   const bytes=ctx.getImageData(x-85,y-40,170,80).data;let hash=2166136261;for(let i=0;i<bytes.length;i+=4)hash=Math.imul(hash^bytes[i],16777619);hashes.push(hash>>>0);
  }
  checks.push({kind,hashes});
 }
 const cold=textures.size;let renders=0;const t=performance.now();
 const stressCanvas=document.createElement('canvas');stressCanvas.width=640;stressCanvas.height=400;const stress=stressCanvas.getContext('2d');
 for(let frame=0;frame<30;frame++)for(let n=0;n<120;n++){
  const [kind,,radius]=rows[n%rows.length];drawProjectileVfx(stress,{id:'stress',x:0,y:0,vx:300,vy:0,radius,damage:1,duration:1,pierce:1,kind},5,frame/60,false,true);renders++;
 }
 window.__vfxReview={done:true,scope:'PRESENTATION_FIXTURE_NOT_GAMEPLAY_OR_DEVICE_BENCHMARK',kinds:checks.map(c=>c.kind),radioLevelsDiffer:checks[0].hashes[0]!==checks[0].hashes[1],textureCount:cold,textureCountAfterWarmDraws:textures.size,warmRenderCount:renders,warmCpuMs:performance.now()-t};
})();`});
await page.waitForFunction(()=>window.__vfxReview?.done);
await page.screenshot({path:path.join(out,'projectile-material-review.png')});
const result=await page.evaluate(()=>window.__vfxReview);result.errors=errors;result.pass=result.kinds.length===10&&result.radioLevelsDiffer&&result.textureCount===result.textureCountAfterWarmDraws&&!errors.length;
fs.writeFileSync(path.join(out,'projectile-review.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
// Actual new render functions in a fixed visual fixture, independent of gameplay.
await page.addScriptTag({content:`
(async()=>{
 const floor=new Image();floor.src='/assets/survivors/industrial-ground-v3.webp';await floor.decode();
 const screen=document.querySelector('canvas'),ctx=screen.getContext('2d');
 ctx.drawImage(floor,0,0,1440,1060);ctx.fillStyle='rgba(9,18,30,.83)';ctx.fillRect(0,0,1440,1060);
 ctx.fillStyle='#f0f4fa';ctx.font='bold 24px sans-serif';ctx.fillText('장비 진화 · 실제 효과 렌더링 QA',26,39);
 ctx.font='15px sans-serif';ctx.fillText('고정 장면에서 동일 크기·같은 방향 / 실제 자연 진행 플레이가 아닌 시각 검수',26,65);
 const kinds=[['satellite_wave','위성 브로드캐스트',22],['cryo_blast','극저온 분사',18],['tesla_bolt','테슬라 통제',30],['emf_beam','전자기 차단',30],['hunter_beam','진화 드론',9],['hydraulic_wave','고압 충격파',42],['plasma_arc','플라즈마',38],['shout_shockwave','쇼크웨이브',42]];
 const cols=['기본 광원','진화 시그니처','저부하 / 움직임 감소'],checks=[];
 cols.forEach((label,i)=>ctx.fillText(label,360+i*340,110));
 for(let row=0;row<kinds.length;row++){
  const [kind,label,radius]=kinds[row],y=150+row*109;
  ctx.fillStyle='#cbd5e1';ctx.fillText(label,25,y+46);const hashes=[];
  for(let col=0;col<3;col++){
   const c=document.createElement('canvas');c.width=300;c.height=96;const pen=c.getContext('2d');
   pen.fillStyle='#111e2c';pen.fillRect(0,0,300,96);
   const p=Object.freeze({id:kind,x:155,y:48,vx:kind==='tesla_bolt'||kind==='emf_beam'||kind==='plasma_arc'||kind==='shout_shockwave'?0:220,vy:0,radius,damage:10,duration:.2,pierce:1,kind});
   if(kind==='shout_shockwave'&&col===0){
    pen.save();pen.translate(p.x,p.y);for(let i=0;i<3;i++){pen.globalAlpha=i===0?.8:.28;pen.lineWidth=i===0?2.5:1;pen.strokeStyle='#fff1bc';pen.beginPath();pen.arc(0,0,radius-i*6,0,2*Math.PI);pen.stroke();}pen.restore();
   }else{
    drawProjectileVfx(pen,p,5,1,col===2,col===2);
    if(col===1&&kind!=='shout_shockwave')weaponFlight(pen,p,{x:65,y:64},1,.86,true,false);
   }
   const bytes=pen.getImageData(0,0,300,96).data;let hash=2166136261;for(let i=0;i<bytes.length;i+=4)hash=Math.imul(hash^bytes[i]^bytes[i+1]^bytes[i+2],16777619);
   hashes.push(hash>>>0);ctx.drawImage(c,320+col*340,y-18);
  }
  checks.push({kind,hashes,changed:hashes[0]!==hashes[1],reducedDifferent:hashes[1]!==hashes[2]});
 }
 window.__evolutionReview={scope:'RENDER_FIXTURE_NOT_GAMEPLAY_OR_DEVICE_BENCHMARK',checks,pass:checks.every(k=>k.changed&&k.reducedDifferent)};
})();`});
await page.waitForFunction(()=>window.__evolutionReview);
const evolution=await page.evaluate(()=>window.__evolutionReview);
await page.screenshot({path:path.join(out,'evolution-signature-review.png')});
evolution.errors=errors;evolution.pass=evolution.pass&&!errors.length;
fs.writeFileSync(path.join(out,'evolution-signature-review.json'),JSON.stringify(evolution,null,2));console.log(JSON.stringify(evolution));
// CSS layout regression: use the real styles and matching semantic HUD structure
// at short physical-phone viewport sizes. Gameplay remains covered by stage50.
const landscapeCss=[
 'patrol-survivors.css','survivors-event-visibility.css','survivors-boss-mobile.css',
 'combat-hud-clarity.css','survivors-night.css','survivors-ultimate-learning.css',
 'survivors-terrain-cleanup.css','watch-remaster/watch.css','watch-remaster/operations.css',
 'watch-remaster/shift.css','watch-remaster/strategy.css','watch-remaster/counter.css',
 'watch-remaster/tactics.css','watch-landscape-clearance.css'
].map(name=>fs.readFileSync('src/ui/'+name,'utf8')).join('\n');
const layoutChecks=[];
for(const [width,height] of [[844,390],[667,375],[640,320]]){
 const layoutPage=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
 const styles='<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#142834}'+landscapeCss+'</style>';
 for(const kind of ['2d','3d']){
  await layoutPage.setContent(styles+(kind==='2d'?`
   <div class="survivors-container sw-season-v2 is-combat is-boss-fight">
    <header class="survivors-hud-top"><div class="survivors-player-hud"><div class="survivors-hp-container"><span class="survivors-level-tag">LV 5</span><div class="survivors-hp-bar-bg"></div><span>85/100</span></div></div><div class="survivors-hud-center"><div class="survivors-timer"><strong>01:30</strong></div><div class="survivors-wave-badge"><span>WAVE 2/3</span></div></div><div class="survivors-top-actions"><button class="survivors-btn-icon survivors-pause-command">Ⅱ</button></div></header>
    <aside class="survivors-focus-status" data-core="exposed"><strong>크레인 위험</strong><progress value="60" max="100"></progress><span class="survivors-focus-action">대응 60%</span></aside>
    <aside class="survivors-signature-event"><strong>양중구역 위험</strong><small>위험구역에서 이동하세요</small><i>COUNTERPLAY</i></aside>
    <div class="survivors-tactical-actions"><button>⇧</button><button>▣</button><button>◎</button></div>
    <div class="survivors-ultimate-control"><button class="survivors-ultimate-btn"><span class="survivors-ultimate-icon">⚡</span><span class="survivors-ultimate-info"><small>100%</small></span></button></div>
    <button class="survivors-terrain-cleanup"><strong>정리</strong><span>3</span><small>현장 정비</small></button>
   </div>`:`
   <dialog class="wr" data-mode="run" open><header><div class="wr-hp"><b>100</b><progress value="100" max="100"></progress></div><time>01:30</time><div><button class="wf-camera">시점</button><button>Ⅱ</button></div></header>
    <div class="wr-order"><b>WAVE 2/3</b> 위험 통제</div><div class="wc-action" data-state="ready">회피 준비</div>
    <button class="wt-offer">무전 · 10s</button><div class="wr-badges"><span>▣</span><b>장비</b></div>
    <div class="wr-controls"><div class="wr-controls-meta"><b>현장 순찰</b><span class="wr-kills">12 통제</span></div><button>지원</button><button>스킬</button><button>회피</button><button>쇼크웨이브</button></div></dialog>`));
  const check=await layoutPage.evaluate(({kind})=>{
   const targets=kind==='2d'?'.survivors-pause-command,.survivors-tactical-actions button,.survivors-ultimate-btn,.survivors-terrain-cleanup':'.wr header button,.wr-controls button,.wt-offer';
   const panels=kind==='2d'?'.survivors-hud-top,.survivors-focus-status,.survivors-signature-event':'.wr header,.wr-order,.wc-action,.wr-badges,.wr-controls-meta';
   const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom}};
   const controls=[...document.querySelectorAll(targets)].map(rect);
   const visiblePanels=[...document.querySelectorAll(panels)].map(rect);
   const inside=r=>r.x>=0&&r.y>=0&&r.r<=innerWidth+1&&r.b<=innerHeight+1;
   const center={x:innerWidth*.34,r:innerWidth*.66,y:innerHeight*.42,b:innerHeight*.72};
   const overlap=(a,b)=>a.x<b.r&&a.r>b.x&&a.y<b.b&&a.b>b.y;
   return {controls,visiblePanels,inside:controls.every(r=>inside(r)&&r.w>=43&&r.h>=43),
     independent:controls.every((r,i)=>controls.slice(i+1).every(q=>!overlap(r,q))),
     centralClear:[...controls,...visiblePanels].every(r=>!overlap(r,center))};
  },{kind});
  await layoutPage.screenshot({path:path.join(out,'landscape-'+kind+'-'+width+'x'+height+'.png')});
  layoutChecks.push({kind,width,height,...check,pass:check.inside&&check.independent&&check.centralClear});
 }
 await layoutPage.close();
}
fs.writeFileSync(path.join(out,'landscape-clearance.json'),JSON.stringify({scope:'REAL_CSS_HUD_FIXTURE_NOT_PHYSICAL_DEVICE',layoutChecks},null,2));
console.log(JSON.stringify(layoutChecks));
await browser.close();if(!result.pass||!evolution.pass||layoutChecks.some(c=>!c.pass))process.exitCode=1;
