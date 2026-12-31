import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Box,ChevronLeft,ChevronRight,Minus,Plus,RotateCcw,X,Rotate3D} from 'lucide-react';
import type {KitId} from './watch-gear-index';
import {kitStyle} from './watch-gear-index';
import words from '../../content/localization/watch-gear-ko.json';
import './watch-kit.css';

export type KitEntry={id:KitId;name:string;detail:string;group:string;note:string;related?:KitId[]};
export function KitButton({entries,remaster=false}:{entries:KitEntry[];remaster?:boolean}){
 const [open,setOpen]=useState(false);
 return <>
  <button type="button" className="kit-open" aria-haspopup="dialog" onClick={()=>setOpen(true)}><Box size={16}/>{words.open}</button>
  {open&&createPortal(<Catalog entries={entries} remaster={remaster} close={()=>setOpen(false)}/>,document.body)}
 </>;
}
function Catalog({entries,remaster,close}:{entries:KitEntry[];remaster:boolean;close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),canvas=useRef<HTMLCanvasElement>(null);
 const [id,select]=useState(entries[0]!.id);
 const [flat,setFlat]=useState(false);
 const [group,setGroup]=useState(entries[0]!.group);
 const active=entries.find(e=>e.id===id)!;
 const list=entries.filter(e=>e.group===group);
 const index=list.indexOf(active);
 const viewer=useRef<ReturnType<typeof import('./watch-gear-model').studio>|undefined>(undefined);
 const drag=useRef<{x:number;y:number;pointer:number}|undefined>(undefined);
 const camera=useRef({yaw:-.57,pitch:.36,zoom:1});
 const [zoom,showZoom]=useState(1);
 const current=useRef(id);current.current=id;
 function render(){
   const c=camera.current;
   viewer.current?.draw(current.current,c.yaw,c.pitch,c.zoom);
 }
 function reset(){camera.current={yaw:-.57,pitch:.36,zoom:1};showZoom(1);render()}
 function go(next:KitEntry){setGroup(next.group);select(next.id)}
 function step(delta:number,focus=false){
   const i=(index+delta+list.length)%list.length;
   go(list[i]!);
   if(focus)dialog.current?.querySelectorAll<HTMLButtonElement>('.kit-list button')[i]?.focus();
 }
 function scale(d:number){const c=camera.current;c.zoom=Math.max(.65,Math.min(1.85,c.zoom+d));showZoom(c.zoom);render()}
 function turn(d:number){camera.current.yaw+=d;render()}
 // Close before React removes the native dialog so the browser restores trigger focus.
 useLayoutEffect(()=>{
   const box=dialog.current!,el=canvas.current!;
   let disposed=false;
   box.showModal();
   const observer=new ResizeObserver(render);observer.observe(el);
   function lost(){setFlat(true)}
   el.addEventListener('webglcontextlost',lost);
   import('./watch-gear-model').then(({studio})=>{
     if(disposed)return;
     viewer.current=studio(el);render();
   }).catch(()=>{if(!disposed)lost()});
   return ()=>{disposed=true;el.removeEventListener('webglcontextlost',lost);observer.disconnect();viewer.current?.dispose();viewer.current=undefined;box.close()};
 },[]);
 useEffect(()=>{
   reset();
   const copy=dialog.current?.querySelector('.kit-copy');if(copy)copy.scrollTop=0;
   dialog.current?.querySelector('.kit-list [aria-pressed="true"]')?.scrollIntoView?.({block:'nearest',inline:'nearest'});
 },[id]);
 return <dialog ref={dialog} className="kit-catalog" aria-label={words.title}
   onCancel={e=>{e.preventDefault();e.stopPropagation();close()}}
   onKeyDown={e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1,true)}
    if(e.key==='+'||e.key==='-'){e.preventDefault();scale(e.key==='+' ? .2 : -.2)}
   }}>
   <div className="kit-top"><h2><Box size={22}/>{words.title}</h2><small>{remaster?words.remaster:words.watch}　/　{entries.length}</small><button aria-label={words.close} onClick={close}><X/></button></div>
   <div className="kit-body">
    <div className="kit-rail">
     <div className="kit-groups">{Array.from(new Set(entries.map(e=>e.group))).map(g=>
      <button key={g} aria-pressed={group===g} onClick={()=>go(entries.find(e=>e.group===g)!)}>{g}</button>)}</div>
     <div className="kit-list">{list.map(e=><button key={e.id} aria-pressed={id===e.id} onClick={()=>go(e)}>
       <i style={kitStyle(e.id)}/><span>{e.name}</span><ChevronRight size={15}/></button>)}</div>
    </div>
    <div className="kit-stage">
     <div className="kit-screen">
      <canvas ref={canvas} aria-label={active.name} hidden={flat} onPointerDown={e=>{
       e.currentTarget.setPointerCapture(e.pointerId);drag.current={pointer:e.pointerId,x:e.clientX,y:e.clientY};
      }} onLostPointerCapture={()=>{drag.current=undefined}} onPointerMove={e=>{
       const d=drag.current;if(!d||d.pointer!==e.pointerId)return;
       const c=camera.current;c.yaw+=(e.clientX-d.x)*.015;c.pitch=Math.max(-1.5,Math.min(1.5,c.pitch+(e.clientY-d.y)*.015));d.x=e.clientX;d.y=e.clientY;render();
      }}/>
      {flat&&<i style={kitStyle(id)}/>}
      <small>{flat?words.fallback:<><Rotate3D size={16}/>{words.rotate}</>}</small>
      <div className="kit-nav"><button aria-label={words.prev} onClick={()=>step(-1)}><ChevronLeft/></button><button aria-label={words.next} onClick={()=>step(1)}><ChevronRight/></button></div>
      {!flat&&<div className="kit-zoom">
        <button aria-label={words.turnLeft} onClick={()=>turn(-.5)}>↶</button>
        <button aria-label={words.zoomOut} disabled={zoom<=.65} onClick={()=>scale(-.2)}><Minus size={17}/></button>
        <button aria-label={words.reset} onClick={reset}><RotateCcw size={14}/>{Math.round(zoom*100)}%</button>
        <button aria-label={words.zoomIn} disabled={zoom>=1.85} onClick={()=>scale(.2)}><Plus size={17}/></button>
        <button aria-label={words.turnRight} onClick={()=>turn(.5)}>↷</button>
      </div>}
     </div>
     <div className="kit-copy" aria-live="polite">
      <small>{group}　/　{String(index+1).padStart(2,'0')} — {list.length}</small>
      <h3>{active.name}</h3><p>{active.detail}</p>
      <strong>{active.note}</strong>
      {active.related?.map(k=>{const related=entries.find(e=>e.id===k);return related&&<button key={k} onClick={()=>go(related)}>{related.name}<ChevronRight size={14}/></button>})}
     </div>
    </div>
   </div>
 </dialog>;
}
