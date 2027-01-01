// Usage: RAVEN_CODE=... node scripts/seal-raven.mjs portrait.webp profile.json
// Keep the original portrait, tailoring and passphrase outside the repo.
import {readFile,writeFile} from 'node:fs/promises';
import {webcrypto as crypto} from 'node:crypto';
const [, ,image,profile]=process.argv;
const code=process.env.RAVEN_CODE;
if(!code||code.length<16||!image||!profile)throw Error('Missing passphrase or asset inputs');
const [art,shape]=await Promise.all([readFile(image),readFile(profile,'utf8')]);
if(art.toString('ascii',8,12)!=='WEBP'||!Array.isArray(JSON.parse(shape)))throw Error('Invalid assets');
const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
const input=await crypto.subtle.importKey('raw',Buffer.from(code),'PBKDF2',false,['deriveKey']);
const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},input,{name:'AES-GCM',length:256},false,['encrypt']);
const plain=Buffer.concat([Buffer.from(shape),Buffer.from([0]),art]);
const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plain);
await writeFile('public/watch-remaster/raven.bin',Buffer.concat([salt,iv,Buffer.from(sealed)]));
