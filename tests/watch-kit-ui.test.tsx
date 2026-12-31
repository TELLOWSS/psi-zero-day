// @vitest-environment jsdom
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {expect,it,vi} from 'vitest';
import {KitButton} from '../src/ui/WatchKit';
import {fieldKit} from '../src/ui/field-kit';

vi.mock('../src/ui/watch-gear-model',()=>({studio:()=>({draw:vi.fn(),dispose:vi.fn()})}));
it('moves focus with the catalogue and closes only the top layer',async()=>{
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);
  vi.stubGlobal('ResizeObserver',class{observe(){} disconnect(){}});
  // jsdom has no native modal implementation.
  const proto=HTMLDialogElement.prototype;
  const {showModal,close}=proto;
  proto.showModal=function(){this.open=true};
  proto.close=function(){this.open=false};
  const host=document.createElement('div');
  document.body.append(host);
  const root=createRoot(host);
  const outer=vi.fn();
  try{
    await act(async()=>root.render(<div onKeyDown={outer}><KitButton entries={fieldKit}/></div>));
    await act(async()=>host.querySelector('button')!.click());
    const dialog=document.querySelector<HTMLDialogElement>('dialog.kit-catalog')!;
    const key=(key:string)=>act(()=>{dialog.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))});
    await key('ArrowRight');
    expect(document.activeElement).toBe(dialog.querySelectorAll('.kit-list button')[1]);
    expect(dialog.querySelector('.kit-copy h3')?.textContent).toBe(fieldKit[1]!.name);
    const related=dialog.querySelector<HTMLButtonElement>('.kit-copy button')!;
    const target=related.textContent;
    await act(async()=>related.click());
    expect(dialog.querySelector('.kit-copy h3')?.textContent).toBe(target);
    outer.mockClear();
    await key('Escape');
    expect(outer).not.toHaveBeenCalled();
    expect(dialog.isConnected).toBe(false);
  }finally{
    await act(async()=>root.unmount());
    host.remove();
    Object.assign(proto,{showModal,close});
    vi.unstubAllGlobals();
  }
});
