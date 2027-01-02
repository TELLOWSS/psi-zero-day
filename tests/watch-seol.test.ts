import {readFileSync} from 'node:fs';
import {expect, test} from 'vitest';

const bytes=readFileSync(new URL('../src/ui/watch-remaster/Seol.glb',import.meta.url));
const glb=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
const names=glb.nodes.map((n:{name:string})=>n.name);

test('Raven loads one mobile GLB with no additional asset requests',()=>{
  expect(bytes.toString('ascii',0,4)).toBe('glTF');
  expect(bytes.readUInt32LE(4)).toBe(2);
  expect(bytes.readUInt32LE(8)).toBe(bytes.length);
  expect(bytes.length).toBeLessThan(1_500_000);
  expect(glb.extensionsRequired).toContain('EXT_meshopt_compression');
  expect([...glb.images,...glb.buffers].every(i=>!i.uri)).toBe(true);
  let triangles=0;
  for(const mesh of glb.meshes)for(const p of mesh.primitives){
    expect(p.attributes.JOINTS_0).toBeDefined();
    expect(p.attributes.WEIGHTS_0).toBeDefined();
    triangles+=glb.accessors[p.indices].count/3;
  }
  expect(triangles).toBeGreaterThan(0);
  expect(triangles).toBeLessThan(65000);
});

test('Raven keeps the right-hand grip, expression channels and follow-through chains',()=>{
  expect(glb.skins[0].joints.map((i:number)=>names[i])).toEqual(expect.arrayContaining([
    'pelvis','lumbar','ribs','spine','neck','head','Katana',
    'SilverRoot','SilverMid','SilverEnd','SilkRoot','SilkMid','SilkEnd',
    ...['L','R'].flatMap(s=>['thigh','shin','ankle','clavicle','arm','elbow','wrist'].map(k=>k+s))
  ]));
  expect(glb.nodes[names.indexOf('wristR')].children).toContain(names.indexOf('Katana'));
  for(const part of ['Right_Pauldron','Vesper_Corset','Tails','Moonfall','Zanwol','Visage','Crimson']){
    expect(glb.nodes[names.indexOf(part)].skin).toBe(0);
  }
  const face=glb.meshes[glb.nodes[names.indexOf('Visage')].mesh];
  expect(face.extras.targetNames).toEqual(['Blink','Resolve','Smile','Jaw']);
  expect(glb.animations.map((a:{name:string})=>a.name)).toEqual(['Watch','Zanwol_Chain','Eclipse']);
});
