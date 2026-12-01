import {CHAPTERS,CHOICE_LABELS} from './aye-content.js';
export const KEY='next-life-aye:v1';
export const initial=()=>({version:1,revision:0,draft:null,active:null,records:[]});
export function rand(r){let a=r.seed+=0x6D2B79F5;a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return ((a^a>>>14)>>>0)/4294967296;}
export function draft(seed=crypto.getRandomValues(new Uint32Array(1))[0]){const r={seed};const weather=['雨歇后的夜晚','月亮升起的夜晚','有轻风的夜晚'][Math.floor(rand(r)*3)],hollow=Math.floor(rand(r)*3);return {id:`aye-${Date.now()}-${seed}`,seed:r.seed,weather,hollow,sex:'雌性'};}
export const chapter=l=>CHAPTERS[l.index];
export function start(s){if(s.active||!s.draft)return false;s.active={...s.draft,number:s.records.length+1,index:0,phase:'living',done:false,choices:{},taps:[],opened:false,extracted:false,history:[],startedAt:new Date().toISOString()};s.draft=null;return true;}
export function act(s,value){const l=s.active;if(!l||l.phase!=='living'||l.done)return false;const c=chapter(l);if(c.id==='tapping'){if(!Number.isInteger(value)||value<0||value>2)return false;l.taps=[...new Set([...l.taps,value])];if(l.taps.length>=2)l.done=true;return true;}
 if(c.id==='meal'){if(value==='open'&&!l.opened){l.opened=true;return true;}if(value==='extract'&&l.opened){l.extracted=true;l.done=true;return true;}return false;}
 if(!c.actions.some(([key])=>key===value))return false;l.choices[c.id]=value;l.done=true;if(c.id==='ending'){l.history.push(makeMemory(l));l.phase='ended';l.endedAt=new Date().toISOString();if(!s.records.some(r=>r.id===l.id))s.records.push(structuredClone(l));}return true;}
export function tapAgain(s,index){const l=s.active;if(!l||chapter(l).id!=='tapping'||l.phase!=='living'||!Number.isInteger(index)||index<0||index>2)return false;if(!l.done)return act(s,index);l.taps=[...new Set([...l.taps,index])];return true;}
function makeMemory(l){const c=chapter(l);return {id:c.id,title:c.name,age:c.age,experience:CHOICE_LABELS[l.choices[c.id]]||c.reveal,science:c.science,source:c.source,taps:c.id==='tapping'?[...l.taps]:undefined};}
export function next(s){const l=s.active;if(!l||l.phase!=='living'||!l.done||l.index>=CHAPTERS.length-1)return false;l.history.push(makeMemory(l));l.index++;l.done=false;return true;}
export function leave(s){if(s.active?.phase!=='ended')return false;s.active=null;s.draft=draft();return true;}
export function validate(s){if(!s||s.version!==1||!Number.isInteger(s.revision)||!Array.isArray(s.records)||s.active&&!validLife(s.active)||s.records.some(l=>!validLife(l)||l.phase!=='ended')||s.draft&&(!s.draft.id||!Number.isInteger(s.draft.hollow)||s.draft.hollow<0||s.draft.hollow>2))throw Error('无法读取指猴记录');return s;}
function validLife(l){return l&&typeof l.id==='string'&&Number.isInteger(l.index)&&l.index>=0&&l.index<CHAPTERS.length&&typeof l.done==='boolean'&&['living','ended'].includes(l.phase)&&Array.isArray(l.history)&&Array.isArray(l.taps)&&l.taps.every(n=>Number.isInteger(n)&&n>=0&&n<=2)&&l.choices&&Number.isInteger(l.hollow)&&l.hollow>=0&&l.hollow<=2;}
