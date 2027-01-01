export type Profile=[number,number,number,number];
export type RavenAsset={url:string;shape:Profile[]};
// Both the high resolution portrait and the fitted suit pattern are inside
// the authenticated payload. No reusable unlock flag or passphrase in storage.
export async function openRaven(code:string,bytes:ArrayBuffer):Promise<RavenAsset>{
  const salt=bytes.slice(0,16),iv=bytes.slice(16,28);
  const secret=await crypto.subtle.importKey('raw',new TextEncoder().encode(code.trim()),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},secret,{name:'AES-GCM',length:256},false,['decrypt']);
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,bytes.slice(28));
  return readCostume(data);
}
export function readCostume(data:ArrayBuffer):RavenAsset{
  const offset=new Uint8Array(data).indexOf(0);
  if(offset<=0||offset>4096||new TextDecoder().decode(data.slice(offset+9,offset+13))!=='WEBP')throw Error();
  const shape:Profile[]=JSON.parse(new TextDecoder().decode(data.slice(0,offset)));
  const url=URL.createObjectURL(new Blob([data.slice(offset+1)],{type:'image/webp'}));
  return {shape,url};
}
