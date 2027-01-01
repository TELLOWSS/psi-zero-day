import {renderToStaticMarkup} from 'react-dom/server';
import {expect,it} from 'vitest';
import {gate,WestGate} from '../src/engine/watch-remaster';
import {Shift,journal,saveShift} from '../src/engine/watch-shift';
import {readRecords,saveClear,sites} from '../src/engine/watch-campaign';
import {ShiftBrief,ShiftHud,ShiftReport} from '../src/ui/watch-remaster/LastShift';
import {Brief} from '../src/ui/watch-remaster/Operations';
import lens from '../content/localization/watch-field-ko.json';
import s from '../content/localization/watch-shift-ko.json';
const noop=()=>{};
const idle={x:0,z:0,dash:false,pulse:false};

it('keeps the three primary brief controls separate from folded launch options',()=>{
  const html=renderToStaticMarkup(<ShiftBrief crew={<button>대원</button>} log={journal({wins:['split']})} start={noop} select={noop} classic={noop} menu={noop}/>);
  const splitAt=html.indexOf('id="ls-launch-options"');
  expect(splitAt).toBeGreaterThan(0);
  const visible=html.slice(0,splitAt);
  const folded=html.slice(splitAt);
  expect(visible).toContain(s.launch);
  expect(visible).toContain('현장 선택');
  expect(visible).toContain(s.options);
  expect(visible).not.toContain(s.classic);
  expect(html).toContain('id="ls-launch-options" hidden=""');
  expect(folded).toContain(s.classic);
  expect(folded).toContain(s.gear.split[0]);
});
it.each(sites)('tells players the existing site mechanic before dispatch: %s',site=>{
  const html=renderToStaticMarkup(<Brief site={site} relayTime={8} best={0} crew={null} showMenu={noop} start={noop}/>);
  expect(html).toContain(lens.site[site][0]);
});
it('shows successful evacuation without claiming a failure when no legend was acquired',()=>{
  const shift=new Shift(1),g=new WestGate('harbor',1,{},undefined,undefined,false,shift);
  shift.won=true;g.switched=true;g.rescue='safe';
  Object.assign(g.player,gate);g.step(.016,idle);
  expect(g.status).toBe('clear');expect(shift.legend).toBeUndefined();
  const html=renderToStaticMarkup(<ShiftReport g={g} log={journal()} paused={false} back={noop} go={noop}/>);
  expect(html).toContain(s.safeReturn);
  expect(html).not.toContain(s.out);
  expect(html).toContain('id="ls-result-details" hidden=""');
});
it('preserves prior records and unlocks when loading and settling the same run twice',()=>{
  const raw={tunnel:{stars:2,best:1234},harbor:{stars:3,best:5000}};
  const original=readRecords(JSON.parse(JSON.stringify(raw)));
  expect(original).toEqual(raw);
  const records=saveClear(original,'harbor',1,3000);
  expect(records).toEqual(raw);
  expect(saveClear(records,'harbor',1,3000)).toEqual(records);
  const previous=journal(JSON.parse('{"best":99000,"chain":32,"wins":["split"],"builds":["split-boost"]}'));
  const shift=new Shift(1),g=new WestGate('harbor',1,{},undefined,undefined,false,shift);
  g.status='clear';shift.legend='shield';
  const next=saveShift(previous,g);
  expect(next).toEqual({...previous,wins:['split','shield']});
  expect(saveShift(next,g)).toEqual(next);
  expect(previous.wins).toEqual(['split']);
});
it('awards the existing classic rescue score once after a gate return',()=>{
  const go=(escort:boolean)=>{
    const g=new WestGate();
    g.wave=3;g.switched=true;
    g.rescue=escort?'escort':'waiting';
    Object.assign(g.player,gate);
    g.step(.016,idle);
    expect(g.status).toBe('clear');
    const score=g.score;
    for(let i=0;i<8;i++)g.step(.1,idle);
    expect(g.score).toBe(score);
    return score;
  };
  expect(go(true)-go(false)).toBe(600);
});

it('offers the next sector only after a completed shift',()=>{
  const shift=new Shift(7),g=new WestGate('harbor',7,{},undefined,undefined,false,shift);
  const html=()=>renderToStaticMarkup(<ShiftReport g={g} log={journal()} paused={false} back={noop} go={noop} next={noop}/>);
  g.status='timeout';expect(html()).not.toContain('다음 현장');
  g.status='clear';expect(html()).toContain('다음 현장');
  expect(html()).toContain('터널 전력망이 응답하지 않습니다.');
});

it('shows the launch explanation and later acknowledges the one-time support',()=>{
  const html=renderToStaticMarkup(<ShiftBrief site="plant" crew={null} log={journal()} start={noop} select={noop} classic={noop} menu={noop}/>);
  expect(html).toContain('체력이 60% 이하일 때 24 회복');
  const g=new WestGate('plant',1,{},undefined,undefined,false,new Shift(1));
  const route=g.expedition!;
  expect(renderToStaticMarkup(<ShiftHud g={g}/>)).not.toContain('지원 대기');
  route.index=route.steps.length;
  expect(renderToStaticMarkup(<ShiftHud g={g}/>)).toContain('지원 대기');
  route.supportUsedAt=g.time;
  expect(renderToStaticMarkup(<ShiftHud g={g}/>)).toContain('현장 지원 발동');
});

it('keeps three primary controls before options and shares the same upgrade card structure',async()=>{
  const {Draft}=await import('../src/ui/watch-remaster/Draft');
  const {ShiftDraft}=await import('../src/ui/watch-remaster/LastShift');
  const intro=renderToStaticMarkup(<ShiftBrief site="rail" crew={null} log={journal()} start={noop} select={noop} classic={noop} menu={noop}/>);
  const [visible,folded]=intro.split('id="ls-launch-options"');
  expect(visible).toContain(s.launch);
  expect(visible).toContain('현장 선택');
  expect(visible).toContain(s.options);
  expect(visible).not.toContain(s.classic);
  expect(folded).toContain(s.classic);
  expect(visible).toContain('고속철도 정비창');
  const relay=new WestGate(),defense=new WestGate('harbor',1,{},undefined,undefined,false,new Shift(1));
  relay.wave=1;
  relay.choices=defense.choices=['split','shield','boots'];
  const a=renderToStaticMarkup(<Draft g={relay} pick={noop}/>);
  const b=renderToStaticMarkup(<ShiftDraft g={defense} pick={noop} log={journal()}/>);
  for(const markup of [a,b]){
    expect(markup.match(/data-gear=/g)).toHaveLength(3);
    expect(markup).not.toContain('undefined');
  }
  expect(a).toContain('다중 조준');expect(b).toContain('연쇄 전류');
});
