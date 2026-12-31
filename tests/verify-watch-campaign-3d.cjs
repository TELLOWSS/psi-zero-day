// Exercise the real Three renderer with deterministic hazard fixtures, independent of player saves.
const path=require('node:path'),fs=require('node:fs');
const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright'):'playwright');
(async()=>{
 const server=await (await import('vite')).createServer({server:{port:5226,host:'127.0.0.1',strictPort:true,hmr:false,watch:null}});
 await server.listen();
 const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu','--use-angle=d3d11']});
 try{
  const output='.verification/campaign';fs.mkdirSync(output,{recursive:true});
  const p=await browser.newPage({viewport:{width:960,height:540}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))});
  await p.route('**/campaign-check',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#000"><canvas width="960" height="540"></canvas></body>'}));
  await p.goto('http://127.0.0.1:5226/campaign-check');
  await p.evaluate(async()=>{
    const {createGate}=await import('/src/ui/west-gate/scene.ts');
    const {createInitialSurvivorsState,SurvivorsEngine}=await import('/src/engine/patrol-survivors-engine.ts');
    const {stageGroundUri}=await import('/src/ui/survivors-equipment-art.ts');
    const {NIGHT_GATE}=await import('/src/ui/signal-watch-art.ts');
    const canvas=document.querySelector('canvas');
    let last;
    window.check=async n=>{
      last?.dispose();
      const id='stage_'+String(n).padStart(2,'0'),s=createInitialSurvivorsState('yoon',undefined,id);
      const engine=new SurvivorsEngine(s);
      engine.start();
      const image=new Image();
      image.src=n===1?NIGHT_GATE:stageGroundUri(id);await image.decode();
      const view=createGate(canvas,s,image);
      if(!view||s.stageId!==id||!s.relay)throw Error('stage init '+id);
      last=view;
      const types=['UNHELMETED','RUNAWAY_CART','FALLING_DEBRIS','GAS_LEAK',s.stage.bossType];
      types.forEach((type,i)=>{
        engine.spawnHazard(type,undefined,i===4);
        const h=s.hazards.at(-1);h.x=[590,775,875,520,660][i];h.y=[405,555,470,520,320][i];
        if(h.motion&&type==='FALLING_DEBRIS'){h.motion.phase='warning';h.motion.timer=.05}
      });
      const frame={x:370,y:265,w:660,h:371.25,pixelsX:960,pixelsY:540,moving:true,intro:0,events:[],flash:true,dt:1/60,lighting:true,particles:1};
      for(const low of [true,false]){
        s.player.x+=2;
        if(!view.draw({...frame,low,reduced:low}))throw Error('draw '+id);
        const gl=canvas.getContext('webgl2');
        if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('WebGL '+id);
        await new Promise(requestAnimationFrame);
      }
      return {id,ground:image.src,boss:s.stage.bossType,types:s.hazards.map(h=>h.species||h.type)};
    };
  });
  const rows=[];
  for(let n=1;n<=50;n++){
    const row=await p.evaluate(n=>window.check(n),n);
    if(errors.length)throw Error(JSON.stringify(errors.slice(0,3)));
    rows.push(row);
    if([1,2,3,4,5,10,14,25,37,50].includes(n))await p.screenshot({path:output+'/'+row.id+'.jpg',quality:90});
    console.log(row.id,row.boss);
  }
  if(new Set(rows.map(r=>r.ground)).size!==50)throw Error('Duplicate workface map');
  fs.writeFileSync(output+'/report.json',JSON.stringify(rows,null,2));
 }finally{await browser.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
