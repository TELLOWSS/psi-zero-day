import {describe,it,expect,vi} from 'vitest';
import {drawPressureFront,drawEvolutionSignature,EVOLUTION_SIGNATURES,isEvolutionSignature} from '../src/ui/survivors-evolution-signature';

const pen=()=>{
  const trace:unknown[][]=[];
  const ctx=new Proxy({},{
    get(_target,key){return (...args:unknown[])=>{trace.push([String(key),...args]);};},
    set(_target,key,value){trace.push(['set',String(key),value]);return true;}
  }) as unknown as CanvasRenderingContext2D;
  return {ctx,trace};
};

describe('weapon evolution render signatures',()=>{
  it('retains seven unique shape signatures independent from the palette',()=>{
    vi.stubGlobal('document',undefined);
    try{
      const kinds=Object.keys(EVOLUTION_SIGNATURES) as (keyof typeof EVOLUTION_SIGNATURES)[];
      expect(kinds).toHaveLength(7);
      expect(isEvolutionSignature('radio')).toBe(false);
      const traces=kinds.map(kind=>{
        const p=pen();drawEvolutionSignature(p.ctx,kind,24,.37,.84,true,[-45,15]);
        return JSON.stringify(p.trace.filter(x=>x[0]!=='set'));
      });
      expect(new Set(traces).size).toBe(7);
      expect(traces.every(x=>x.length>20)).toBe(true);
    }finally{vi.unstubAllGlobals();}
  });
  it('keeps the shockwave crest inside the engine radius and uses fewer marks in low-detail and reduced modes',()=>{
    vi.stubGlobal('document',undefined);
    try{
      for(const r of [1,40,160,600]){
        const high=pen(),busy=pen(),quiet=pen();
        drawPressureFront(high.ctx,r,.8,false,false);
        drawPressureFront(busy.ctx,r,.8,false,true);
        drawPressureFront(quiet.ctx,r,.8,true,false);
        expect(high.trace.length).toBeGreaterThan(busy.trace.length);
        expect(busy.trace.length).toBeGreaterThan(quiet.trace.length);
        for(const row of high.trace.filter(t=>t[0]==='arc'))expect(row[3]).toBeLessThanOrEqual(r);
        expect(quiet.trace.filter(t=>t[0]==='arc')).toHaveLength(1);
      }
    }finally{vi.unstubAllGlobals();}
  });
  it('does not render malformed times, zero strength, or mutate simulation input',()=>{
    const p=pen();drawPressureFront(p.ctx,NaN,1,false,false);
    drawEvolutionSignature(p.ctx,'hunter_beam',12,NaN,.8,true);
    drawEvolutionSignature(p.ctx,'hunter_beam',12,1,0,true);
    expect(p.trace).toHaveLength(0);
    vi.stubGlobal('document',undefined);
    try{
      const a=pen(),b=pen();drawEvolutionSignature(a.ctx,'cryo_blast',18,.4,.7,true);
      drawEvolutionSignature(b.ctx,'cryo_blast',18,.4,.7,true);expect(a.trace).toEqual(b.trace);
    }finally{vi.unstubAllGlobals();}
  });
});

