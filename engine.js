import {getEvent} from './content.js';
export const KEY='next-life-cat:v1';
export const initial=()=>({version:1,draft:null,active:null,records:[]});
export function rand(l){let a=l.seed+=0x6D2B79F5;a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return ((a^a>>>14)>>>0)/4294967296;}
export function makeDraft(seed=crypto.getRandomValues(new Uint32Array(1))[0]){
 const r={seed};let home=rand(r)<.5;
 const coats=['橘白','狸花','黑白','灰白'];const seasons=['春末','初夏','初秋'];
 return {seed:r.seed,id:`cat-${Date.now()}-${seed}`,origin:home?'home':'street',coat:coats[Math.floor(rand(r)*coats.length)],sex:rand(r)<.5?'雌性':'雄性',season:seasons[Math.floor(rand(r)*seasons.length)],siblings:2+Math.floor(rand(r)*4)};
}
export function startLife(state){
 if(state.active||!state.draft)throw Error('不能替换正在经历的生命');
 const d=state.draft;let l={...d,number:state.records.length+1,place:d.origin,index:0,phase:'event',age:0,flags:{},stats:{energy:70,comfort:d.origin==='home'?72:52,health:80,trust:d.origin==='home'?45:28},history:[],ending:null,startedAt:new Date().toISOString()};
 l.naturalEnd=(15+Math.floor(rand(l)*6))*365+Math.floor(rand(l)*10)*30;l.event=getEvent(l);state.active=l;state.draft=null;return l;
}
export function act(state,choice,eventId){
 const l=state.active;if(!l||l.phase!=='event'||l.event.id!==eventId)return false;
 const e=l.event;const o=e.options?e.options[choice]:null;if(e.options&&!o)return false;
 l.age=e.age;
 let result=o?o.text:e.result;
 if(o){Object.entries(o.delta).forEach(([k,v])=>l.stats[k]=Math.max(0,Math.min(100,l.stats[k]+v)));Object.assign(l.flags,o.flags);if(o.place)l.place=o.place;
 if(o.risk&&rand(l)<o.risk){result=o.deathText;l.ending={cause:o.death,text:result};}}
 if(e.terminal)l.ending={cause:'生命后期结束，具体死因未模拟',text:result};
 l.history.push({id:e.id,age:e.age,title:e.title,text:e.text,choice:o?.label??null,result,source:e.source,place:l.place});l.result=result;l.phase='result';return true;
}
export function proceed(state){const l=state.active;if(!l||l.phase!=='result')return false;
 if(l.ending){l.phase='ended';l.endedAt=new Date().toISOString();l.title=l.flags.sun?'你在阳光里睡过很久':l.flags.bond?'那些安静的陪伴':l.flags.rain?'你听过一整个下午的雨':'那些普通而完整的日子';if(!state.records.some(x=>x.id===l.id))state.records.push(structuredClone(l));return true;}
 l.index++;l.event=getEvent(l);if(!l.event)throw Error('缺失事件');l.phase='event';return true;}
export function leave(state){if(state.active?.phase!=='ended')return false;state.active=null;state.draft=makeDraft();return true;}
export function ageLabel(days){if(days===0)return '出生这一天';if(days<30)return `第 ${days} 天`;if(days<365)return `${Math.floor(days/30)} 个月`;const y=Math.floor(days/365),m=Math.floor((days%365)/30);return `${y} 岁${m?' '+m+' 个月':''}`;}
