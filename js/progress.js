import {key,at,esc,sched,done,streak,paused} from './store.js';
import {plural} from './strings.js';
import {rewardsHtml} from './rewards.js';
let R=28;export const setRange=n=>{R=n};
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function dayStat(S,k){const d=at(k);let s=0,c=0;for(const h of S.habits){if(h.archived||!sched(h,d))continue;s++;if(done(S,h,k))c++}return[c,s]}
function best(S,h){let b=0,n=0;const d=at(h.createdAt),e=at(key(new Date()));for(;d<=e;d.setDate(d.getDate()+1)){if(!h.days.includes(d.getDay())||paused(key(d)))continue;if(done(S,h,key(d))){n++;b=Math.max(b,n)}else if(!S.shields?.[h.id]?.[key(d)]&&key(d)!==key(e))n=0}return b}
export function cellText(S,k){const[c,s]=dayStat(S,k),d=at(k).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});return s?`${d}: ${c} of ${s} done`:`${d}: nothing scheduled`}
export function viewProgress(S){
 const hs=S.habits.filter(h=>!h.archived),t=at(key(new Date())),W=R/7,ws=S.weekStart,row=R<=28;
 const rng=`<div class="seg">${[[28,'4 weeks'],[84,'12 weeks'],[364,'Year']].map(([n,l])=>`<button data-a="rng" data-n="${n}" aria-pressed="${R===n}">${l}</button>`).join('')}</div>`;
 if(!hs.length)return`<h1>Progress</h1><div style="margin-top:16px">${rng}</div><div class="empty"><h1>Nothing to show yet</h1><p>Your progress appears here once you add a habit.</p><button class="btn" data-a="new">Create habit</button></div>`;
 const end=new Date(t);end.setDate(t.getDate()+(6-((t.getDay()-ws+7)%7)));const start=new Date(end);start.setDate(end.getDate()-W*7+1);
 const first=hs.map(h=>h.createdAt).sort()[0],span=Math.round((t-at(first))/864e5)+1;
 let sc=0,dn=0,cells='',months='',pm=-1;const d=new Date(start);
 for(let i=0;i<W*7;i++,d.setDate(d.getDate()+1)){const k=key(d),fut=d>t,[c,s]=fut?[0,0]:dayStat(S,k);if(!fut&&k>=first){sc+=s;dn+=c}
  if(!row&&i%7===0){const m=d.getMonth();months+=`<span>${m!==pm?d.toLocaleDateString(undefined,{month:'short'}):''}</span>`;pm=m}
  const l=!s?0:c===0?1:c===s?4:c/s>.5?3:2;cells+=`<button class="hm l${l}" data-a="cell" data-k="${k}" aria-label="${esc(cellText(S,k))}">${row?d.getDate():''}</button>`}
 const wk=new Date(t);wk.setDate(t.getDate()-((t.getDay()-ws+7)%7));let wn=0;for(const x=new Date(wk);x<=t;x.setDate(x.getDate()+1))wn+=dayStat(S,key(x))[0];
 const bs=Math.max(0,...hs.map(h=>best(S,h))),cs=Math.max(0,...hs.map(h=>streak(S,h))),rs=new Date(t);rs.setDate(t.getDate()-R+1);
 const per=hs.map(h=>{let s=0,c=0;const x=at(h.createdAt>key(rs)?h.createdAt:key(rs));for(;x<=t;x.setDate(x.getDate()+1))if(h.days.includes(x.getDay())){s++;if(done(S,h,key(x)))c++}const p=s?Math.round(c/s*100):0;return`<li class="row"><div class="rt"><b>${esc(h.name)}</b><div class="bar"><i style="width:${p}%"></i></div></div><span class="st">${p}%</span></li>`}).join('');
 const wl=[...Array(7)].map((_,i)=>DN[(ws+i)%7].slice(0,1));
 const hm=row?`<div class="wdr">${wl.map(x=>`<span>${x}</span>`).join('')}</div><div class="hmg r">${cells}</div>`:`<div class="hmw"><span></span><div class="mlab" style="grid-template-columns:repeat(${W},minmax(0,1fr))">${months}</div><div class="wlab">${wl.map((x,i)=>`<span>${i%2?'':DN[(ws+i)%7]}</span>`).join('')}</div><div class="hmg">${cells}</div></div>`;
 return`<h1>Progress</h1><div style="margin-top:16px">${rng}</div>
 <div class="card hero" style="margin-top:16px">${span<7?`<div><div class="hl">Building your first week</div><div class="cap">${plural(span,'day')} logged so far.</div></div>`:`<div><div class="big">${sc?Math.round(dn/sc*100):0}%</div><div class="cap">Completed over scheduled days, last ${W} weeks.</div></div>`}</div>
 <div class="tiles"><div class="card"><div class="big">${cs}</div><div class="cap">Streak</div></div><div class="card"><div class="big">${bs}</div><div class="cap">Best</div></div><div class="card"><div class="big">${wn}</div><div class="cap">This week</div></div></div>
 <h2>Activity</h2><section class="pnl">${hm}<div class="leg cap">Less <i class="hm l1"></i><i class="hm l2"></i><i class="hm l3"></i><i class="hm l4"></i> More</div></section>
 <h2>Consistency by habit</h2><ul class="grp">${per}</ul>${rewardsHtml(S)}`}
