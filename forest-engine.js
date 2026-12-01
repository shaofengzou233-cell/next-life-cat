import {SPECIES, getEvent} from './forest-content.js';
export const KEY='next-life-mantadia:v1';
export const initial=()=>({version:2,revision:0,draft:null,active:null,records:[]});
export function rand(l){let a=l.seed+=0x6D2B79F5;a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return ((a^a>>>14)>>>0)/4294967296;}
export function makeDraft(seed=crypto.getRandomValues(new Uint32Array(1))[0]){const r={seed},species=Object.keys(SPECIES)[Math.floor(rand(r)*3)];return {id:`forest-${Date.now()}-${seed}`,seed:r.seed,species,sex:rand(r)<.5?'雌性':'雄性',season:rand(r)<.5?'雨水丰沛的时节':'雨歇与薄雾交替的时节',origin:rand(r)<.5?'溪声附近的林地':'林冠透光的缓坡'};}
export function startLife(s){if(s.active||!s.draft)throw Error('不能替换正在经历的生命');s.active={...s.draft,number:s.records.length+1,index:0,phase:'event',flags:{},history:[],senses:{},note:'',startedAt:new Date().toISOString()};s.active.event=getEvent(s.active);s.draft=null;return s.active;}
export function sense(s,value){const l=s.active;if(!l||l.phase!=='event'||!l.event.interaction)return false;const type=l.event.interaction;
 if(type==='light'){if(!Number.isFinite(value)||value<0||value>100)return false;l.senses.light=value;}
 else if(type==='listen'){if(!['near','far','self'].includes(value))return false;l.senses.listen=value;}
 else if(type==='tap'){if(!['left','middle','right'].includes(value))return false;l.senses.taps=[...new Set([...(l.senses.taps||[]),value])];l.senses.lastTap=value;}return true;}
export function act(s,choice,eventId){const l=s.active;if(!l||l.phase!=='event'||l.event.id!==eventId)return false;const e=l.event,o=e.options[choice];if(!o)return false;Object.assign(l.flags,o.flags||{});let detail='';
 if(l.senses.light!==undefined)detail=l.senses.light<34?'你最后停在叶影里。':l.senses.light>66?'你最后停在一片光里。':'你最后停在光与叶影交接的地方。';
 if(l.senses.listen)detail={near:'你留意过近处的声音。',far:'你听见过林子深处的回声。',self:'你的声音也留在了森林里。'}[l.senses.listen];
 if(l.senses.taps?.length)detail='指尖试过的木头，留下了不同的回响。';
 l.result=o.text+(detail?'\n\n'+detail:'');l.history.push({id:e.id,stage:e.stage,title:e.title,choice:o.label,result:l.result,source:e.source,setting:e.setting,senses:structuredClone(l.senses)});l.phase='result';if(e.terminal)l.ending={text:l.result,cause:'生命在叙事中自然落幕；不模拟具体死因'};return true;}
export function proceed(s){const l=s.active;if(!l||l.phase!=='result')return false;if(l.ending){l.phase='ended';l.endedAt=new Date().toISOString();l.title=SPECIES[l.species].memoryTitle;if(!s.records.some(r=>r.id===l.id))s.records.push(structuredClone(l));return true;}l.index++;l.event=getEvent(l);if(!l.event)throw Error('缺失生命片段');l.senses={};l.phase='event';return true;}
export function leave(s){if(s.active?.phase!=='ended')return false;s.active=null;s.draft=makeDraft();return true;}
export function setNote(s,note){const l=s.active;if(l?.phase!=='ended')return false;l.note=note.slice(0,240);const r=s.records.find(r=>r.id===l.id);if(r)r.note=l.note;return true;}
export function validate(s){if(!s||s.version!==2||!Number.isInteger(s.revision)||!Array.isArray(s.records))throw Error('无法识别的森林存档');if(s.draft&&!SPECIES[s.draft.species])throw Error('未知的出生方案');for(const l of [...s.records,...(s.active?[s.active]:[])]){if(!SPECIES[l.species]||!Array.isArray(l.history)||!['event','result','ended'].includes(l.phase)||!l.event||!Number.isInteger(l.index)||l.index<0||l.index>11)throw Error('不完整的生命记录');}return s;}
