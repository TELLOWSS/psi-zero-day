// QA contract for ReignitionTitle / GamePicker's current split launch cards.
// Inspect the actual interactive controls, not the legacy whole-card button.
export async function inspectGamePicker(page,width,height){
  await page.locator('.rg-mission-grid .pick-game').first().waitFor();
  await page.locator('.pick-game .pick-art').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
  const result=await page.evaluate(()=>{
    const rect=e=>{const {left,right,top,bottom,width,height}=e.getBoundingClientRect();return {left,right,top,bottom,width,height};};
    const shown=e=>{const s=getComputedStyle(e),b=rect(e);return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
    return {cards:[...document.querySelectorAll('.rg-mission-grid .pick-game')].map(card=>({
      mode:card.dataset.game,box:rect(card),visible:shown(card),
      artLoaded:!!card.querySelector('.pick-art')?.naturalWidth,
      heading:!!card.querySelector('h3')?.textContent?.trim(),
      controls:[...card.querySelectorAll('.pick-actions button[data-version]')].map(b=>({
        version:b.dataset.version,box:rect(b),disabled:b.disabled,visible:shown(b),label:b.getAttribute('aria-label')
      }))})),overflow:document.documentElement.scrollWidth>innerWidth+1};
  });
  return {...result,...checkPicker(result,width,height)};
}
export function checkPicker(result,width,height){
  const expected=['watch','guard','story'];
  const minHeight=width>height&&height<=540?40:44;
  const contains=(a,b)=>b.left>=a.left-1&&b.right<=a.right+1&&b.top>=a.top-1&&b.bottom<=a.bottom+1;
  const overlaps=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
  const cards=result.cards;
  const cardFit=cards.length===3&&cards.map(c=>c.mode).join(',')===expected.join(',')&&
    cards.every((c,i)=>c.visible&&c.artLoaded&&c.heading&&c.box.width>=150&&c.box.left>=-1&&c.box.right<=width+1&&
      cards.slice(i+1).every(other=>!overlaps(c.box,other.box)));
  const actionFit=cards.length===3&&cards.every(card=>{
    const controls=card.controls;
    const versions=card.mode==='story'?['story']:['remaster','current'];
    return controls.map(c=>c.version).join(',')===versions.join(',')&&controls.every((c,i)=>
      c.visible&&!c.disabled&&!!c.label?.trim()&&c.box.height>=minHeight-0.5&&c.box.width>=44&&contains(card.box,c.box)&&
      controls.slice(i+1).every(other=>!overlaps(c.box,other.box)));
  });
  return {cardFit,actionFit,pass:cardFit&&actionFit&&!result.overflow};
}
