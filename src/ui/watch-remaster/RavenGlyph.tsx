// Original blade silhouettes, drawn in a common 64-unit optical grid.
// Filled negative space keeps the skills legible at the smallest touch size.
const ink={
  cut:['M9 46 Q32 43 54 5 Q47 32 19 51 L15 50 Z M11 39 L25 55 L17 53 L8 43 Z M12 50 L15 53 L5 62 L3 59 Z','M18 43 Q37 33 51 11 Q40 35 18 46 Z M1 42 Q25 42 40 20 Q31 41 1 42 Z'],
  charge:['M34 3 L42 15 L35 39 L30 44 L26 16 Z M20 35 L32 44 L44 35 L41 43 L35 47 L34 60 L30 60 L29 47 L22 43 Z','M4 31 L16 39 L8 23 L22 31 L15 9 L24 21 L26 37 L18 44 Z M60 31 L48 39 L56 23 L42 31 L49 9 L40 21 L38 37 L46 44 Z M34 9 L30 16 L32 36 Z'],
  rush:['M2 42 L29 21 L23 33 L61 14 L32 42 L37 32 L9 48 L16 38 Z M14 28 L26 13 L46 8 L29 16 Z','M8 55 L30 46 L23 54 L53 32 L29 46 L36 40 Z M7 31 L14 17 L26 12 Z'],
  pulse:['M53 5 C39 25 29 29 10 32 L28 35 L9 56 C28 45 45 33 56 16 L34 28 Z','M7 19 L20 23 L16 8 L25 21 L38 10 L30 25 L13 29 Z M35 50 L57 29 L47 48 L41 46 L29 59 Z'],
  dash:['M23 9 L57 30 L23 55 L38 31 Z M6 15 L31 31 L6 49 L16 31 Z','M23 22 L35 31 L23 41 L29 31 Z M0 31 L14 27 L11 31 L14 35 Z M38 13 L63 30 L49 42 L59 30 Z'],
  skill:['M33 4 L38 22 L60 10 L47 32 L59 45 L40 39 L32 61 L25 39 L4 45 L17 32 L4 10 L27 22 Z M32 18 L23 30 L32 46 L41 30 Z','M31 2 A27 27 0 1 0 61 33 A24 24 0 1 1 31 2 M32 23 L37 31 L32 40 L27 31 Z'],
  follow:['M50 7 A26 26 0 1 0 57 40 A22 22 0 0 1 50 7 M8 51 L60 10 L43 31 Z','M21 41 L34 14 L33 28 L53 18 L28 39 Z M5 36 L24 31 L18 36 Z'],
  counter:['M6 22 L26 28 L40 5 L39 24 L59 16 L40 36 L47 53 L29 40 L8 60 L20 35 Z','M5 44 L55 4 L43 20 L57 17 L9 56 L24 35 Z']
};
export function Rune({name}:{name:keyof typeof ink}){
  const [a,b]=ink[name];
  return <svg viewBox="0 0 64 64" aria-hidden="true" className="rv-rune">
    <path d={a} fill="currentColor" fillRule="evenodd"/>
    <path d={b} fill="var(--flare)" fillRule="evenodd"/>
  </svg>;
}
export function Gauge({value}:{value:number}){
  return <svg viewBox="0 0 60 60" aria-hidden="true" className="rv-gauge">
    <circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" strokeWidth="2.2" pathLength="100" strokeDasharray={Math.max(0,Math.min(100,value))+' 100'}/>
  </svg>;
}
