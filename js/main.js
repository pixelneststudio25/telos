import {load,save,key,at,uid,esc,sched,count,done,streak} from './store.js';
import {T,toGo,plural} from './strings.js';
import {viewProgress,setRange,cellText} from './progress.js';
import {youHtml,youChange,applyTheme,exportBackup} from './you.js';
import {enable,sync,pushOn} from './push.js';
const $=s=>document.querySelector(s),DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],GR=['Morning','Afternoon','Evening','Anytime'];
let S=load(),tab='today',sel=key(new Date()),off=0,sh=null,arch=false,tt;
const td=()=>key(new Date()),ago=k=>Math.round((at(td())-at(k))/864e5);
const CHK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const IC={today:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',habits:'<path d="M5 7h14M5 12h14M5 17h14"/>',progress:'<path d="M5 19V11M12 19V5M19 19v-6"/>',you:'<circle cx="12" cy="9" r="4"/><path d="M5 20c1-4 4-5 7-5s6 1 7 5"/>',add:'<path d="M12 5v14M5 12h14"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
let qt;const qs=()=>{clearTimeout(qt);qt=setTimeout(()=>sync(S),2000)};
const commit=()=>{if(!save(S))toast(T.saveFail);render();qs()};
function toast(m,undo){clearTimeout(tt);const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${undo?'<button data-a="undo">Undo</button>':''}`;t.classList.add('on');toast.u=undo;tt=setTimeout(()=>t.classList.remove('on'),3000)}
const tod=h=>h.tod||'Anytime';
const sum=h=>{const d=[...h.days].sort((a,b)=>((a-S.weekStart+7)%7)-((b-S.weekStart+7)%7));return d.length===7?'Every day':d.join()==='1,2,3,4,5'?'Weekdays':d.map(i=>DN[i]).join(', ')};
function groups(hs,f){return GR.map(g=>{const l=hs.filter(h=>tod(h)===g);return l.length?`<h2>${g}</h2><ul>${l.map(f).join('')}</ul>`:''}).join('')}
function weekDays(){const t=new Date();t.setHours(12);t.setDate(t.getDate()-((t.getDay()-S.weekStart+7)%7)+off*7);return[...Array(7)].map((_,i)=>{const d=new Date(t);d.setDate(t.getDate()+i);return d})}
function viewToday(){
 const d=at(sel),isT=sel===td(),fut=sel>td(),hs=S.habits.filter(h=>!h.archived&&sched(h,d)),dn=hs.filter(h=>done(S,h,sel)).length,all=S.habits.some(h=>!h.archived);
 const wd=weekDays().map(x=>{const k=key(x),l=S.habits.filter(h=>!h.archived&&sched(h,x)),g=l.length&&l.every(h=>done(S,h,k));return`<button class="d${k===td()?' t':''}${k===sel?' s':''}${k>td()?' f':''}" data-a="day" data-k="${k}" aria-label="${DN[x.getDay()]} ${x.getDate()}"><span>${DN[x.getDay()]}</span><b>${x.getDate()}</b>${g?'<i></i>':''}</button>`}).join('');
 const f=hs.length?dn/hs.length:0,cap=!hs.length?T.none:dn===hs.length?(isT?T.allDone:'All done'):toGo(hs.length-dn);
 let first=!S.hinted;
 const row=h=>{const c=count(S,h,sel),g=h.goal||1,ok=c>=g,st=streak(S,h),sub=g>1?`${c} of ${g}`:h.remind||'',hint=first&&!ok&&isT&&(first=false,true);
  return`<li class="row"><button class="chk${ok?' on':''}" data-a="tap" data-id="${h.id}" aria-label="${ok?'Undo':'Complete'} ${esc(h.name)}">${ok?CHK:''}</button><div class="rt"><b>${esc(h.name)}</b>${sub?`<span>${esc(sub)}</span>`:''}${hint?`<span> ${T.hint}.</span>`:''}</div>${g>1?`<div class="step"><button data-a="dec" data-id="${h.id}" aria-label="Remove one from ${esc(h.name)}">−</button><span>${c}</span><button data-a="inc" data-id="${h.id}" aria-label="Add one to ${esc(h.name)}">+</button></div>`:''}${st>=3?`<span class="st">${plural(st,'day')}</span>`:''}</li>`};
 return`<h1>${isT?d.toLocaleDateString(undefined,{weekday:'long'}):d.toLocaleDateString(undefined,{weekday:'long'})}</h1><p class="cap">${d.toLocaleDateString(undefined,{day:'numeric',month:'long'})}</p>
 <div class="week"><button data-a="wk" data-n="-1" aria-label="Previous week">‹</button><div class="days">${wd}</div><button data-a="wk" data-n="1" aria-label="Next week">›</button></div>
 ${!isT&&!fut?`<p class="banner cap">Editing ${d.toLocaleDateString(undefined,{weekday:'long'})}</p>`:''}
 <div class="card"><svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" stroke="var(--line)"/><circle cx="32" cy="32" r="26" stroke="${f===1?'var(--gold)':'var(--tx)'}" stroke-linecap="round" stroke-dasharray="${(f*163.4).toFixed(1)} 163.4"/></svg><div><div class="big">${hs.length?`${dn} of ${hs.length}`:'–'}</div><div class="cap">${cap}</div></div></div>
 ${!all?`<div class="empty"><h1>${T.emptyTodayH}</h1><p>${T.emptyTodayB}</p><button class="btn" data-a="new">${T.create}</button></div>`:!hs.length?`<div class="empty"><p>Nothing is planned for ${d.toLocaleDateString(undefined,{weekday:'long'})}.</p><button class="btn ghost" data-a="new">Add a habit for this day</button></div>`:groups(hs,row)}`}
function viewHabits(){
 const a=S.habits.filter(h=>!h.archived),z=S.habits.filter(h=>h.archived);
 const row=h=>`<li class="row"><div class="rt"><b>${esc(h.name)}</b><span>${sum(h)}${h.goal>1?` · ${h.goal} times`:''}</span></div>${streak(S,h)?`<span class="st">${plural(streak(S,h),'day')}</span>`:''}<button class="chip" data-a="arch" data-id="${h.id}" aria-label="Archive ${esc(h.name)}">Archive</button></li>`;
 return`<h1>Habits</h1>${a.length?groups(a,row):`<div class="empty"><h1>${T.emptyHabH}</h1><p>${T.emptyTodayB}</p><button class="btn" data-a="new">${T.create}</button></div>`}
 ${z.length?`<details ${arch?'open':''} data-a="archtoggle"><summary>Archived (${z.length})</summary><ul>${z.map(h=>`<li class="row"><div class="rt"><b>${esc(h.name)}</b><span>Keeps its history</span></div><button class="chip" data-a="restore" data-id="${h.id}" aria-label="Restore ${esc(h.name)}">Restore</button></li>`).join('')}</ul></details>`:''}`}
const soon=n=>`<div class="empty"><h1>${n}</h1><p>This screen arrives in the next pass.</p></div>`;
function render(){
 applyTheme(S);
 const m=Math.max(0,...S.habits.filter(h=>!h.archived).map(h=>streak(S,h)));
 $('#hd').innerHTML=`<div class="mono" aria-label="Telos">T</div>${m?`<button class="chip" data-a="tab" data-v="progress">${plural(m,'day')}</button>`:''}`;
 $('#main').innerHTML=tab==='today'?viewToday():tab==='habits'?viewHabits():tab==='progress'?viewProgress(S):youHtml(S);
 $('#nav').innerHTML=['today','habits','add','progress','you'].map(v=>v==='add'?`<button class="add" data-a="new" aria-label="${T.add}">${svg('add')}</button>`:`<button data-a="tab" data-v="${v}"${tab===v?' aria-current="page"':''}>${svg(v)}<span>${T[v]}</span></button>`).join('');
 if(navigator.setAppBadge){const r=S.habits.filter(h=>!h.archived&&sched(h,new Date())&&!done(S,h,td())).length;(r?navigator.setAppBadge(r):navigator.clearAppBadge()).catch(()=>{})}
}
function setC(id,n){const h=S.habits.find(x=>x.id===id);if(sel>td())return toast(T.future(at(sel).toLocaleDateString(undefined,{weekday:'long'})));if(ago(sel)>7)return toast(T.old);
 (S.logs[id]??={})[sel]=Math.max(0,Math.min(99,n));if(done(S,h,sel))S.hinted=true;commit()}
const form=()=>{const s=sh,seg=(k,o)=>`<div class="seg">${o.map(([v,l])=>`<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${s[k]===v}">${l}</button>`).join('')}</div>`;
 return`<div class="sh" role="dialog" aria-modal="true" aria-label="${s.id?'Edit':'Add'} habit"><div class="grip"></div><div class="top"><h1>${s.id?'Edit habit':'New habit'}</h1><button class="chip" data-a="close" aria-label="Close">✕</button></div><div class="bd">
 <label for="nm">Name</label><input id="nm" type="text" maxlength="60" value="${esc(s.name)}" placeholder="Read 10 pages" autocomplete="off">${s.err?`<p class="err">${s.err}</p>`:''}
 ${!s.name?`<div class="dch" style="grid-template-columns:1fr 1fr">${T.sample.map(x=>`<button data-a="sug" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''}
 <div class="lb">How often</div>${seg('freq',[['every','Every day'],['wk','Weekdays'],['cus','Custom']])}
 ${s.freq==='cus'?`<div class="dch">${[1,2,3,4,5,6,0].map(i=>`<button data-a="dow" data-v="${i}" aria-pressed="${s.days.includes(i)}">${DN[i]}</button>`).join('')}</div>${s.dayErr?`<p class="err">${T.days1}</p>`:''}`:''}
 <div class="lb">Goal</div>${seg('goal',[['bin','Done or not'],['cnt','Count']])}
 ${s.goal==='cnt'?`<label for="gn">Times per day</label><input id="gn" type="text" inputmode="numeric" value="${s.n}">`:''}
 <details ${s.more?'open':''} data-a="more"><summary>More options</summary><label for="rm">Reminder</label><input id="rm" type="time" value="${s.remind}"><label for="td">Time of day</label><select id="td">${GR.map(g=>`<option${g===s.tod?' selected':''}>${g}</option>`).join('')}</select></details>
 </div><div class="ft"><button class="btn" data-a="save">${s.id?'Save changes':'Save habit'}</button></div></div>`};
function open(){sh={name:'',freq:'every',days:[1,2,3,4,5],goal:'bin',n:2,remind:'',tod:'Anytime',err:'',more:false};drawSheet()}
function drawSheet(focus=true){const e=$('#sheet');e.innerHTML=form();e.classList.add('on');if(focus)$('#nm').focus()}
const close=()=>{if(sh&&sh.name&&!confirm(T.discard))return;sh=null;$('#sheet').classList.remove('on')};
function saveHabit(){const s=sh,name=s.name.trim();
 if(!name){s.err=T.name;drawSheet();return}if(s.freq==='cus'&&!s.days.length){s.dayErr=1;drawSheet(false);return}
 const days=s.freq==='every'?[0,1,2,3,4,5,6]:s.freq==='wk'?[1,2,3,4,5]:[...s.days],n=Math.min(99,Math.max(1,parseInt(s.n)||2));
 let t=s.tod;if(t==='Anytime'&&s.remind){const hr=+s.remind.slice(0,2);t=hr<12?'Morning':hr<18?'Afternoon':'Evening'}
 S.habits.push({id:uid(),name,days,goal:s.goal==='cnt'?n:1,remind:s.remind,tod:t,createdAt:td(),archived:false});sh=null;$('#sheet').classList.remove('on');commit();
 toast(sched(S.habits.at(-1),at(sel))?'Habit added':`Added. First shows on ${DN[days.find(x=>x>=0)]}.`)}
const act={tab:d=>{tab=d.v;render()},new:open,close,day:d=>{sel=d.k;render()},wk:d=>{off+=+d.n;render()},
 tap:d=>{const h=S.habits.find(x=>x.id===d.id);setC(h.id,done(S,h,sel)?0:h.goal||1)},inc:d=>setC(d.id,count(S,{id:d.id},sel)+1),dec:d=>setC(d.id,count(S,{id:d.id},sel)-1),
 set:(d)=>{sh[d.k]=d.v;if(d.k==='freq'&&d.v==='cus'&&!sh.days.length)sh.days=[1];drawSheet(false)},sug:d=>{sh.name=d.v;if(d.v==='Drink water'){sh.goal='cnt';sh.n=8}drawSheet(false)},
 dow:d=>{const i=+d.v;sh.days=sh.days.includes(i)?sh.days.filter(x=>x!==i):[...sh.days,i];sh.dayErr=!sh.days.length;drawSheet(false)},save:saveHabit,
 arch:d=>{const h=S.habits.find(x=>x.id===d.id);h.archived=true;commit();toast('Habit archived',()=>{h.archived=false;commit()})},restore:d=>{S.habits.find(x=>x.id===d.id).archived=false;commit()},undo:()=>{toast.u?.();$('#toast').classList.remove('on')}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&act[b.dataset.a]&&b.tagName!=='DETAILS')act[b.dataset.a](b.dataset)});
document.addEventListener('input',e=>{if(!sh)return;const i=e.target.id;if(i==='nm'){sh.name=e.target.value;sh.err='';if(sh.name.length<=1)drawSheetKeep()}if(i==='gn')sh.n=e.target.value;if(i==='rm')sh.remind=e.target.value;if(i==='td')sh.tod=e.target.value});
document.addEventListener('toggle',e=>{if(sh&&e.target.dataset.a==='more')sh.more=e.target.open;if(e.target.dataset.a==='archtoggle')arch=e.target.open},true);
function drawSheetKeep(){const p=$('#nm').selectionStart;drawSheet(false);const n=$('#nm');n.focus();n.setSelectionRange(p,p)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sh)close()});
Object.assign(act,{pref:d=>{S[d.k]=d.k==='weekStart'?+d.v:d.v;commit()},push:()=>enable(S,()=>save(S)).then(m=>{toast(m);render()}),export:()=>exportBackup(S,toast),rng:d=>{setRange(+d.n);render()},cell:d=>toast(cellText(S,d.k))});
document.addEventListener('change',e=>{if(tab==='you')youChange(e,S,commit,toast)});
if(pushOn(S))sync(S);
render();if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js');
