import {describe,expect,it} from 'vitest';
import {Box3,Mesh,Vector3} from 'three';
import {PERK_CATALOG} from '../src/engine/patrol-survivors-engine';
import {fieldKit} from '../src/ui/field-kit';
import {remasterKit} from '../src/ui/watch-remaster/kit';
import {kitIds,kitStyle} from '../src/ui/watch-gear-index';
import {instrument} from '../src/ui/watch-gear-model';

describe('Signal Watch equipment catalogues',()=>{
  it('covers every perk and assigns one atlas cell per item',()=>{
    expect(fieldKit.map(x=>x.id).sort()).toEqual(Object.keys(PERK_CATALOG).sort());
    expect([...fieldKit,...remasterKit].map(x=>x.id).sort()).toEqual([...kitIds].sort());
    expect(new Set(kitIds.map(id=>kitStyle(id)?.backgroundPosition)).size).toBe(46);
  });
  it('links to available equipment within each edition',()=>{
    for(const entries of [fieldKit,remasterKit]){
      for(const entry of entries){
        for(const text of [entry.name,entry.detail,entry.note,entry.group]){
          expect(text.trim(),entry.id).not.toBe('');
          expect(text,entry.id).not.toMatch(/undefined|\{n\}/);
        }
        for(const id of entry.related??[])expect(entries.some(e=>e.id===id),entry.id).toBe(true);
      }
    }
  });
  it('builds finite three-dimensional models for every entry',()=>{
    for(const id of kitIds){
      const model=instrument(id);
      const size=new Box3().setFromObject(model).getSize(new Vector3());
      expect(size.toArray().every(d=>Number.isFinite(d)&&d>0),id).toBe(true);
      model.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();o.material.dispose()}});
    }
  });
});
