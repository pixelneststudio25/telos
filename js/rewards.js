import {key,at,sched,done,streak,esc} from './store.js';
export const MILE={7:['First Week','7 days. A full week, kept.'],30:['Thirty Days','30 days. A month of showing up.'],100:['Hundred Days','100 days. One hundred days of showing up.'],365:['One Year','One year. Every season, kept.']};
const th=n=>50*n*(n+1);
export function xp(S){let x=0;const ks=new Set();for(const h of S.habits)for(const[k,c]of Object.entries(S.logs[h.id]||{}))if(c>=(h.goal||1)){x+=10;ks.add(k)}
 for(const k of ks){const d=at(k),hs=S.habits.filter(h=>!h.archived&&sched(h,d));if(hs.length&&hs.every(h=>done(S,h,k)))x+=20}return x}
export function level(S){const x=xp(S);let n=0;while(x>=th(n+1))n++;const a=th(n),b=th(n+1);return{n:n+1,pct:Math.round((x-a)/(b-a)*100),next:b-x}}
export function check(S,h){const st=streak(S,h);if(!MILE[st])return 0;const id=h.id+':'+st;S.mile??={};if(S.mile[id])return 0;S.mile[id]=key(new Date());S.badges??={};S.badges[st]??=key(new Date());return st}
export const shieldsLeft=S=>{const m=key(new Date()).slice(0,7);let u=0;for(const l of Object.values(S.shields||{}))for(const k of Object.keys(l))if(k.startsWith(m))u++;return Math.max(0,2-u)};
const BADGES={...Object.fromEntries(Object.entries(MILE).map(([n,[t]])=>[n,[t,n+'-day streak']])),s:['Season Complete','Finish a seasonal habit']};
export function rewardsHtml(S){const m=S.reward||'balanced';if(m==='quiet')return'';const L=level(S);
 return`${m==='full'?`<h2>Level</h2><div class="card"><div style="flex:1"><div class="big">Level ${L.n}</div><div class="bar"><i style="width:${L.pct}%"></i></div><div class="cap">${L.next} XP to the next level.</div></div></div>`:''}
 <h2>Badges</h2><div class="bdg">${Object.entries(BADGES).map(([n,[t,req]])=>{const e=S.badges?.[n];return`<div class="badge${e?' on':''}"><i>${e?'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':''}</i><div><b>${esc(t)}</b><small>${e?'Earned':req}</small></div></div>`}).join('')}</div>`}
