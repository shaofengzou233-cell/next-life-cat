export const KEY='next-life-tern:v1';
export const ADULT_SURVIVAL=.90;
export const STAGES=[
 {id:'birth',scene:'shore',duration:22,place:'格陵兰 · 一处海岸',time:'初夏 · 刚刚孵化',title:'世界，先从一点温暖开始。',line:'海还在石头后面。',reserve:[.75,.88]},
 {id:'growing',scene:'shore',duration:18,place:'出生的海岸',time:'三周，在风里经过',title:'羽毛慢慢接住了风。',line:'远处的声音，越来越近。',reserve:[.88,.82]},
 {id:'flight',scene:'takeoff',duration:32,place:'海岸上空',time:'第一次起飞',title:'原来，石头后面是这样的世界。',line:'',action:'flight',reserve:[.82,.70]},
 {id:'ocean',scene:'ocean',duration:25,place:'北大西洋',time:'第一个迁徙季',title:'陆地，已经在身后。',line:'风声占满了世界。',reserve:[.70,.48]},
 {id:'feeding',scene:'feeding',duration:26,place:'北大西洋 · 觅食停留区',time:'在旅途中停一停',title:'海面下，有一片银色。',line:'身体的储备，一点点回来。',action:'shoal',reserve:[.48,.86]},
 {id:'south',scene:'warm',duration:24,place:'向南 · 大西洋',time:'海色与日照都在改变',title:'有时飞行，有时觅食。',line:'',reserve:[.86,.58]},
 {id:'refuel',scene:'feeding',duration:22,place:'南行途中 · 丰饶的海面',time:'又一次停留',title:'旅程里，也有不赶路的日子。',line:'',reserve:[.58,.89]},
 {id:'antarctic',scene:'ice',duration:34,place:'南大洋 · 浮冰边缘',time:'南方的夏天',title:'你来到地球另一端的夏天。',line:'同一颗太阳，另一片海。',reserve:[.89,.77]},
 {id:'young',scene:'ice',duration:18,place:'南方海域',time:'幼年岁月，轻轻掠过',title:'身体长成，季节往复。',line:'这一段时光被折叠起来。',reserve:[.77,.85]},
 {id:'return',scene:'return',duration:34,place:'格陵兰 · 繁殖地',time:'成年后的一个初夏',title:'那几块石头，又出现在海边。',line:'这一次，你从天空看见它们。',reserve:[.85,.61]},
 {id:'nest',scene:'nest',duration:28,place:'海岸 · 繁殖地',time:'配对与筑巢',title:'在这里，留下一点日常。',line:'',action:'nest',reserve:[.61,.75]},
 {id:'hatch',scene:'hatch',duration:30,place:'你的巢边',time:'孵卵与育雏',title:'曾经落到你嘴边的鱼……',line:'现在，有另一个小小的身体在等。',action:'stay',reserve:[.75,.63]},
 {id:'risk',scene:'risk',duration:18,place:'繁殖地上空',time:'一阵警戒声',title:'天空里，出现了另一道影子。',line:'鸟群升起，守住巢边。',reserve:[.63,.57]},
 {id:'fledging',scene:'fledging',duration:26,place:'同一片海岸',time:'幼鸟开始飞行',title:'又一个世界，正在展开。',line:'',reserve:[.57,.79]},
 {id:'cycles',scene:'cycles',duration:36,place:'两端的夏天之间',time:'往后的岁月',title:'离开。停留。再次回来。',line:'',reserve:[.79,.55]},
 {id:'ending',scene:'ending',duration:20,place:'海，仍在继续',time:'这一世的最后一程',title:'这一次，旅程在海上结束。',line:'没有重来，留下曾经在这里的痕迹。',reserve:[.55,.55]}
];
export const initial=()=>({version:1,revision:0,draft:null,active:null,records:[]});
export function random(r){let a=r.seed+=0x6D2B79F5;a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return ((a^a>>>14)>>>0)/4294967296;}
export function makeDraft(seed=crypto.getRandomValues(new Uint32Array(1))[0]){const r={seed},sex=random(r)<.5?'雌性':'雄性',light=random(r)<.5?'微光中的初夏':'晴朗的初夏',variation=random(r);return {id:`tern-${Date.now()}-${seed}`,seed:r.seed,sex,light,variation};}
export function sampleAdultYears(r){return Math.floor(Math.log(1-random(r))/Math.log(ADULT_SURVIVAL));}
export function start(s){if(s.active||!s.draft)return false;const d=structuredClone(s.draft),adultYears=sampleAdultYears(d);s.active={...d,number:s.records.length+1,adultYears,index:0,elapsed:0,phase:'living',choices:{},history:[],startedAt:new Date().toISOString()};s.draft=null;return true;}
export function stage(l){return STAGES[l?.index??0];}
export function duration(l){const e=stage(l);return e.duration+(e.id==='feeding'&&l.choices.shoal==='stay'?8:0)+(e.id==='hatch'&&l.choices.stay?8:0);}
export function progress(l){return Math.min(1,l.elapsed/duration(l));}
export function reserve(l){const e=stage(l),p=progress(l);let n=e.reserve[0]+(e.reserve[1]-e.reserve[0])*p;if(e.id==='south')n+=Math.sin(p*Math.PI*4)*.04;if(e.id==='cycles')n=.66+Math.cos(p*Math.PI*6)*.16;return Math.max(.2,Math.min(1,n));}
export function choice(s,key,value){const l=s.active;if(!l||l.phase!=='living'||stage(l).action!==key||l.choices[key]!==undefined)return false;const allowed={flight:['fly'],shoal:['near','stay'],nest:['stone','grass'],stay:['linger']};if(!allowed[key]?.includes(value))return false;l.choices[key]=value;return true;}
export function ageLabel(l){if(stage(l).id==='cycles')return `成年以后 · 第 ${Math.min(l.adultYears+1,1+Math.floor(progress(l)*(l.adultYears+1)))} 个年周期`;return stage(l).time;}
export function memory(l){const e=stage(l);let detail=e.title;if(e.id==='flight')detail=l.choices.flight?'你迎着风，第一次离开地面。':'风来到的时候，你展开了翅膀。';if(e.id==='feeding')detail=l.choices.shoal==='stay'?'你在鱼群旁，多停留了一会儿。':l.choices.shoal==='near'?'你靠近银色的鱼群，重新积攒旅途的储备。':'海洋给了你一段补给的时间。';if(e.id==='nest')detail=l.choices.nest==='grass'?'这一年，你在草边筑巢。':'这一年，你在石头旁筑巢。';if(e.id==='hatch')detail=l.choices.stay?'你在巢边多待了一会儿，看幼鸟睡去。':'这一次，是你把鱼带回巢边。';if(e.id==='cycles')detail=`首次繁殖后，经历了 ${l.adultYears} 个完整年周期；下一次年周期里，生命结束。`;return {id:e.id,scene:e.scene,title:detail,place:e.place};}
export function advance(s,seconds){const l=s.active;if(!l||l.phase!=='living'||!Number.isFinite(seconds)||seconds<=0)return false;let left=seconds;while(left>0&&l.phase==='living'){const step=Math.min(left,duration(l)-l.elapsed);l.elapsed+=step;left-=step;if(l.elapsed+1e-8>=duration(l)){l.history.push(memory(l));if(l.index===STAGES.length-1){l.phase='ended';l.endedAt=new Date().toISOString();l.ending='生命在途中结束；个体死因未设定。';if(!s.records.some(r=>r.id===l.id))s.records.push(structuredClone(l));break;}l.index++;l.elapsed=0;}}return true;}
export function nextLife(s){if(s.active?.phase!=='ended')return false;s.active=null;s.draft=makeDraft();return true;}
export function validate(s){if(!s||s.version!==1||!Number.isInteger(s.revision)||!Array.isArray(s.records)||s.records.some(l=>!validLife(l)||l.phase!=='ended')||(s.active&&!validLife(s.active))||(s.draft&&(!Number.isFinite(s.draft.seed)||!s.draft.id)))throw Error('无法识别的存档');return s;}
function validLife(l){return l&&typeof l.id==='string'&&Number.isInteger(l.index)&&l.index>=0&&l.index<STAGES.length&&Number.isFinite(l.elapsed)&&l.elapsed>=0&&l.elapsed<=duration(l)+.001&&Number.isInteger(l.adultYears)&&l.adultYears>=0&&Array.isArray(l.history)&&l.choices&&['living','ended'].includes(l.phase);}
