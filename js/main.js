import {load,save,key,at,uid,esc,sched,count,done,streak} from './store.js';
import {T,toGo,plural} from './strings.js';
import {viewProgress,setRange,cellText} from './progress.js';
import {youHtml,youChange,applyTheme,exportBackup} from './you.js';
import {enable,sync,pushOn} from './push.js';
import * as cloud from './cloud.js';
import {MILE,check,shieldsLeft} from './rewards.js';
import {P,paused} from './store.js';
import {ico,logo,fSel,fTime,fDate,popActs,closePop} from './ui.js';
import {obDone,obHtml,starters} from './onboarding.js';
const $=s=>document.querySelector(s),DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],GR=['Morning','Afternoon','Evening','Anytime'];
let S=load(),tab='today',sel=key(new Date()),off=0,sh=null,arch=false,tt;
const td=()=>key(new Date()),ago=k=>Math.round((at(td())-at(k))/864e5);
const CHK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const IC={today:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',habits:'<path d="M5 7h14M5 12h14M5 17h14"/>',progress:'<path d="M5 19V11M12 19V5M19 19v-6"/>',you:'<circle cx="12" cy="9" r="4"/><path d="M5 20c1-4 4-5 7-5s6 1 7 5"/>',add:'<path d="M12 5v14M5 12h14"/>'};
const svg=ico;let jd=null;
let qt;const qs=()=>{clearTimeout(qt);qt=setTimeout(()=>{sync(S);cloudSync()},2000)};const hu=id=>((S.hu??={})[id]=Date.now());
const commit=()=>{if(!save(S))toast(T.saveFail);render();qs()};
function toast(m,undo){clearTimeout(tt);const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${undo?'<button data-a="undo">Undo</button>':''}`;t.classList.add('on');toast.u=undo;tt=setTimeout(()=>t.classList.remove('on'),3000)}
const tod=h=>h.tod||'Anytime';
const sum=h=>{const d=[...h.days].sort((a,b)=>((a-S.weekStart+7)%7)-((b-S.weekStart+7)%7));return d.length===7?'Every day':d.join()==='1,2,3,4,5'?'Weekdays':d.map(i=>DN[i]).join(', ')};
function groups(hs,f){return GR.map(g=>{const l=hs.filter(h=>tod(h)===g);return l.length?`<h2>${g}</h2><ul class="grp">${l.map(f).join('')}</ul>`:''}).join('')}
function weekDays(){const t=new Date();t.setHours(12);t.setDate(t.getDate()-((t.getDay()-S.weekStart+7)%7)+off*7);return[...Array(7)].map((_,i)=>{const d=new Date(t);d.setDate(t.getDate()+i);return d})}
function viewToday(){
 const d=at(sel),isT=sel===td(),fut=sel>td(),hs=S.habits.filter(h=>!h.archived&&sched(h,d)),dn=hs.filter(h=>done(S,h,sel)).length,all=S.habits.some(h=>!h.archived);
 const wd=weekDays().map(x=>{const k=key(x),l=S.habits.filter(h=>!h.archived&&sched(h,x)),g=l.length&&l.every(h=>done(S,h,k));return`<button class="d${k===td()?' t':''}${k===sel?' s':''}${k>td()?' f':''}" data-a="day" data-k="${k}" aria-label="${DN[x.getDay()]} ${x.getDate()}"><span>${DN[x.getDay()]}</span><b>${x.getDate()}</b>${g?'<i></i>':''}</button>`}).join('');
 const f=hs.length?dn/hs.length:0,cap=!hs.length?T.none:dn===hs.length?(isT?T.allDone:'All done'):toGo(hs.length-dn);
 let first=!S.hinted;
 const row=h=>{const c=count(S,h,sel),g=h.goal||1,ok=c>=g,st=streak(S,h),sub=[g>1?`${c} of ${g}`:h.remind||'',(S.notes?.[h.id]||{})[sel]].filter(Boolean).join(' · '),hint=first&&!ok&&isT&&(first=false,true);
  return`<li class="row"><button class="chk${ok?' on':''}${h.id===jd?' pop':''}" data-a="tap" data-id="${h.id}" aria-label="${ok?'Undo':'Complete'} ${esc(h.name)}">${ok?CHK:''}</button><div class="rt"><b>${esc(h.name)}</b>${sub?`<span>${esc(sub)}</span>`:''}${hint?`<span> ${T.hint}.</span>`:''}</div>${g>1?`<div class="step"><button data-a="dec" data-id="${h.id}" aria-label="Remove one from ${esc(h.name)}">−</button><span>${c}</span><button data-a="inc" data-id="${h.id}" aria-label="Add one to ${esc(h.name)}">+</button></div>`:''}${st>=3?`<span class="st">${plural(st,'day')}</span>`:''}<button class="ib" data-a="menu" data-id="${h.id}" aria-label="Actions for ${esc(h.name)}">${ico('dots','solid')}</button></li>`};
 return`<h1>${isT?d.toLocaleDateString(undefined,{weekday:'long'}):d.toLocaleDateString(undefined,{weekday:'long'})}</h1><p class="cap">${d.toLocaleDateString(undefined,{day:'numeric',month:'long'})}</p>
 <div class="week"><button data-a="wk" data-n="-1" aria-label="Previous week">${ico('left')}</button><div class="days">${wd}</div><button data-a="wk" data-n="1" aria-label="Next week">${ico('right')}</button></div>
 ${!isT&&!fut?`<p class="banner cap">Editing ${d.toLocaleDateString(undefined,{weekday:'long'})}</p>`:''}
 ${paused(sel)?'<p class="banner cap">Habits are paused. Streaks are safe.</p>':''}
 <div class="card"><svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" stroke="var(--line)"/><circle cx="32" cy="32" r="26" stroke="${f===1?'var(--gold)':'var(--tx)'}" ${f>0&&f<1?'stroke-linecap="round" ':''}stroke-dasharray="${(f*163.4).toFixed(1)} 163.4"/></svg><div><div class="big">${hs.length?`${dn} of ${hs.length}`:'–'}</div><div class="cap">${cap}</div></div></div>
 ${!all?`<div class="empty"><h1>${T.emptyTodayH}</h1><p>${T.emptyTodayB}</p><button class="btn" data-a="new">${T.create}</button></div>`:!hs.length?`<div class="empty"><p>Nothing is planned for ${d.toLocaleDateString(undefined,{weekday:'long'})}.</p><button class="btn ghost" data-a="new">Add a habit for this day</button></div>`:groups(hs,row)}`}
function viewHabits(){
 const a=S.habits.filter(h=>!h.archived),z=S.habits.filter(h=>h.archived);
 const row=h=>`<li class="row"><div class="rt"><b>${esc(h.name)}</b><span>${sum(h)}${h.goal>1?` · ${h.goal} times`:''}${h.end?' · ends '+esc(h.end):''}</span></div>${streak(S,h)?`<span class="st">${plural(streak(S,h),'day')}</span>`:''}<button class="ib" data-a="menu" data-id="${h.id}" aria-label="Actions for ${esc(h.name)}">${ico('dots','solid')}</button></li>`;
 return`<h1>Habits</h1>${a.length?groups(a,row):`<div class="empty"><h1>${T.emptyHabH}</h1><p>${T.emptyTodayB}</p><button class="btn" data-a="new">${T.create}</button></div>`}
 ${z.length?`<details ${arch?'open':''} data-a="archtoggle"><summary>Archived (${z.length})</summary><ul class="grp">${z.map(h=>`<li class="row"><div class="rt"><b>${esc(h.name)}</b><span>Keeps its history</span></div><button class="chip" data-a="restore" data-id="${h.id}" aria-label="Restore ${esc(h.name)}">Restore</button></li>`).join('')}</ul></details>`:''}`}
const soon=n=>`<div class="empty"><h1>${n}</h1><p>This screen arrives in the next pass.</p></div>`;
function render(){
 applyTheme(S);Object.assign(P,S.pause||{from:'',to:''});
 document.body.classList.toggle('ob',!obDone(S));if(!obDone(S)){$('#main').innerHTML=obHtml(S);return}
 const m=Math.max(0,...S.habits.filter(h=>!h.archived).map(h=>streak(S,h)));
 $('#hd').innerHTML=`<div class="brand" aria-label="Telos">${logo(30)}<span>Telos</span></div>${m?`<button class="chip" data-a="tab" data-v="progress"><i class="gd"></i>${plural(m,'day')}</button>`:''}`;
 $('#main').innerHTML=tab==='today'?viewToday():tab==='habits'?viewHabits():tab==='progress'?viewProgress(S):youHtml(S);
 $('#nav').innerHTML=['today','habits','add','progress','you'].map(v=>v==='add'?`<button class="add" data-a="new" aria-label="${T.add}">${svg('add')}</button>`:`<button data-a="tab" data-v="${v}"${tab===v?' aria-current="page"':''}>${svg(v)}<span>${T[v]}</span></button>`).join('');
 if(navigator.setAppBadge){const r=S.habits.filter(h=>!h.archived&&sched(h,new Date())&&!done(S,h,td())).length;(r?navigator.setAppBadge(r):navigator.clearAppBadge()).catch(()=>{})}
}
function setC(id,n){const h=S.habits.find(x=>x.id===id);if(sel>td())return toast(T.future(at(sel).toLocaleDateString(undefined,{weekday:'long'})));if(ago(sel)>7)return toast(T.old);
 (S.logs[id]??={})[sel]=Math.max(0,Math.min(99,n));(S.lts??={})[id]??={};S.lts[id][sel]=Date.now();let ms=0,first=false;if(done(S,h,sel)){S.hinted=true;first=!S.nudged;ms=check(S,h);jd=id;setTimeout(()=>{jd=null},500)}commit();if(ms)celebrate(ms);else if(first&&sel===td()){S.nudged=true;save(S);nudge(id)}}
const form=()=>{const s=sh,seg=(k,o)=>`<div class="seg">${o.map(([v,l])=>`<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${s[k]===v}">${l}</button>`).join('')}</div>`;
 return`<div class="sh" role="dialog" aria-modal="true" aria-label="${s.id?'Edit':'Add'} habit"><div class="grip"></div><div class="top"><h1>${s.id?'Edit habit':'New habit'}</h1><button class="ib" data-a="close" aria-label="Close">${ico('x')}</button></div><div class="bd">
 <label for="nm">Name</label><input id="nm" type="text" maxlength="60" value="${esc(s.name)}" placeholder="Read 10 pages" autocomplete="off">${s.err?`<p class="err">${s.err}</p>`:''}
 ${!s.name?`<div class="chips" style="margin-top:12px">${T.sample.map(x=>`<button data-a="sug" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''}
 <div class="lb">How often</div>${seg('freq',[['every','Every day'],['wk','Weekdays'],['cus','Custom']])}
 ${s.freq==='cus'?`<div class="dch">${[1,2,3,4,5,6,0].map(i=>`<button data-a="dow" data-v="${i}" aria-pressed="${s.days.includes(i)}">${DN[i]}</button>`).join('')}</div>${s.dayErr?`<p class="err">${T.days1}</p>`:''}`:''}
 <div class="lb">Goal</div>${seg('goal',[['bin','Done or not'],['cnt','Count']])}
 ${s.goal==='cnt'?`<label for="gn">Times per day</label><input id="gn" type="text" inputmode="numeric" value="${s.n}">`:''}
 <details ${s.more?'open':''} data-a="more"><summary>More options${ico('chev')}</summary><div class="lb">Reminder</div>${fTime('rm',s.remind)}<div class="lb">Time of day</div>${fSel('td',s.tod,GR.map(g=>[g,g]))}<div class="lb">End date (optional)</div>${fDate('en',s.end,td())}</details>
 </div><div class="ft"><button class="btn" data-a="save">${s.id?'Save changes':'Save habit'}</button></div></div>`};
function open(){sh={name:'',freq:'every',days:[1,2,3,4,5],goal:'bin',n:2,remind:'',tod:'Anytime',end:'',err:'',more:false};drawSheet()}
function drawSheet(focus=true){const e=$('#sheet');e.innerHTML=form();e.classList.add('on');if(focus)$('#nm').focus()}
const close=()=>{if(sh&&sh.name&&!confirm(T.discard))return;sh=null;$('#sheet').classList.remove('on')};
function saveHabit(){const s=sh,name=s.name.trim();
 if(!name){s.err=T.name;drawSheet();return}if(s.freq==='cus'&&!s.days.length){s.dayErr=1;drawSheet(false);return}
 const days=s.freq==='every'?[0,1,2,3,4,5,6]:s.freq==='wk'?[1,2,3,4,5]:[...s.days],n=Math.min(99,Math.max(1,parseInt(s.n)||2));
 let t=s.tod;if(t==='Anytime'&&s.remind){const hr=+s.remind.slice(0,2);t=hr<12?'Morning':hr<18?'Afternoon':'Evening'}
 S.habits.push({id:uid(),name,days,goal:s.goal==='cnt'?n:1,remind:s.remind,tod:t,createdAt:td(),end:s.end||'',archived:false});hu(S.habits.at(-1).id);sh=null;$('#sheet').classList.remove('on');commit();
 toast(sched(S.habits.at(-1),at(sel))?'Habit added':`Added. First shows on ${DN[days.find(x=>x>=0)]}.`)}
const act={tab:d=>{tab=d.v;render()},new:open,close,day:d=>{sel=d.k;render()},wk:d=>{off+=+d.n;render()},
 tap:d=>{const h=S.habits.find(x=>x.id===d.id);setC(h.id,done(S,h,sel)?0:h.goal||1)},inc:d=>setC(d.id,count(S,{id:d.id},sel)+1),dec:d=>setC(d.id,count(S,{id:d.id},sel)-1),
 set:(d)=>{sh[d.k]=d.v;if(d.k==='freq'&&d.v==='cus'&&!sh.days.length)sh.days=[1];drawSheet(false)},sug:d=>{sh.name=d.v;if(d.v==='Drink water'){sh.goal='cnt';sh.n=8}drawSheet(false)},
 dow:d=>{const i=+d.v;sh.days=sh.days.includes(i)?sh.days.filter(x=>x!==i):[...sh.days,i];sh.dayErr=!sh.days.length;drawSheet(false)},save:saveHabit,
 arch:d=>{const h=S.habits.find(x=>x.id===d.id);h.archived=true;hu(h.id);shut();commit();toast('Habit archived',()=>{h.archived=false;hu(h.id);commit()})},restore:d=>{S.habits.find(x=>x.id===d.id).archived=false;hu(d.id);commit()},undo:()=>{toast.u?.();$('#toast').classList.remove('on')}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&act[b.dataset.a]&&b.tagName!=='DETAILS')act[b.dataset.a](b.dataset)});
document.addEventListener('input',e=>{if(!sh)return;const i=e.target.id;if(i==='nm'){sh.name=e.target.value;sh.err='';if(sh.name.length<=1)drawSheetKeep()}if(i==='gn')sh.n=e.target.value;if(i==='rm')sh.remind=e.target.value;if(i==='td')sh.tod=e.target.value;if(i==='en')sh.end=e.target.value});
document.addEventListener('toggle',e=>{if(sh&&e.target.dataset.a==='more')sh.more=e.target.open;if(e.target.dataset.a==='archtoggle')arch=e.target.open},true);
function drawSheetKeep(){const p=$('#nm').selectionStart;drawSheet(false);const n=$('#nm');n.focus();n.setSelectionRange(p,p)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(closePop())return;if(s2)shut();else if(sh)close()}});
let s2=null;const shut=()=>{s2=null;$('#sheet').classList.remove('on')};
const fmt=t=>{const d=new Date();d.setHours(+t.slice(0,2),+t.slice(3,5));return d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
const wrap=(t,body,foot)=>{$('#sheet').innerHTML=`<div class="sh" role="dialog" aria-modal="true" aria-label="${esc(t)}"><div class="grip"></div><div class="top"><h1>${esc(t)}</h1><button class="ib" data-a="shut" aria-label="Close">${ico('x')}</button></div><div class="bd">${body}</div><div class="ft">${foot}</div></div>`;$('#sheet').classList.add('on');$('#sheet .ft button')?.focus()};
function celebrate(n){if((S.reward||'balanced')==='quiet')return toast(MILE[n][1]);s2={};wrap(MILE[n][0],`<div style="text-align:center;padding:16px 0"><div class="big" style="color:var(--gt)">${n}</div><p>${MILE[n][1]}</p></div>`,`<button class="btn ghost" data-a="share" data-n="${n}" style="margin-bottom:8px">Share</button><button class="btn" data-a="shut">Continue</button>`)}
const CH={Morning:['06:00','07:00'],Afternoon:['12:00','15:00'],Evening:['18:00','21:00'],Anytime:['09:00','18:00']};
function nudge(id){const h=S.habits.find(x=>x.id===id);s2={id,t:CH[tod(h)][0]};nudgeDraw()}
function nudgeDraw(){const h=S.habits.find(x=>x.id===s2.id);wrap('Want a nudge tomorrow?',`<p>A reminder for ${esc(h.name)}.</p><div class="chips" style="margin-top:16px">${CH[tod(h)].map(t=>`<button data-a="ntime" data-t="${t}" aria-pressed="${s2.t===t}">${fmt(t)}</button>`).join('')}</div>`,'<button class="btn" data-a="nset">Set reminder</button><button class="chip" data-a="shut" style="margin-top:8px;width:100%">Not now</button>')}
function menu(id){const h=S.habits.find(x=>x.id===id),left=shieldsLeft(S),used=S.shields?.[id]?.[sel],ok=!done(S,h,sel)&&sel<=td()&&left>0&&!used;s2={};wrap(h.name,`<label for="nt">Note</label><input id="nt" type="text" maxlength="120" placeholder="One line, optional" value="${esc((S.notes?.[id]||{})[sel]||'')}"><p style="margin-top:16px"><b>Streak shield</b></p><p class="cap">Keeps your streak safe for ${sel===td()?'today':'this day'}. ${left} of 2 left this month.</p><button class="btn ghost" data-a="shield" data-id="${id}" ${ok?'':'disabled'} style="margin:8px 0 16px;${ok?'':'opacity:.5'}">${used?'Streak shield used':'Use streak shield'}</button>`,`<button class="btn" data-a="note" data-id="${id}">Save note</button><button class="btn ghost" data-a="arch" data-id="${id}" style="margin-top:8px">Archive</button>`)}
function cloudSync(){cloud.sync(S,()=>save(S),render)}
function invite(){s2={};wrap('Keep your habits safe','<p>Sign in with your email to back up your habits and open them on any device.</p>','<button class="btn" data-a="signin">Sign in with email</button><button class="chip" data-a="inviteno" style="margin-top:8px;width:100%">Not now</button>')}
function signin(step=1,email='',msg=''){s2={auth:1,email};const er=msg?`<p class="err">${esc(msg)}</p>`:'';wrap('Sign in',step===1?`<p>Back up your habits and open them on any device. The code arrives in an email from Supabase.</p><label for="ae">Email</label><input id="ae" type="email" autocomplete="email" placeholder="you@example.com" value="${esc(email)}">${er}`:`<p>We sent a 6-digit code to ${esc(email)}. Search your inbox, and your spam folder, for “Supabase”.</p><label for="ac">Code</label><input id="ac" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="123456">${er}`,step===1?'<button class="btn" data-a="asend">Send code</button>':'<button class="btn" data-a="averify">Verify</button><button class="chip" data-a="asend" style="margin-top:8px;width:100%">Send a new code</button>');$('#sheet input').focus()}
function autoEnd(){let n=0;for(const h of S.habits)if(h.end&&h.end<td()&&!h.archived){h.archived=true;hu(h.id);(S.badges??={}).s??=td();n++}if(n){save(S);setTimeout(()=>toast(n>1?`${n} seasonal habits completed.`:'Seasonal habit completed. Badge earned.'),600)}}
function setVal(id,v){if(sh&&['td','rm','en'].includes(id)){sh[{td:'tod',rm:'remind',en:'end'}[id]]=v;return drawSheet(false)}
 const p=S.prefs??={};if(id==='ev')p.evening=v;else if(id==='rd')p.rdow=v;else if(id==='rt')p.rat=v||'09:00';else if(id==='pz'){if(!v)return;S.pause={from:td(),to:v};S.pu=Date.now()}else return;commit()}
Object.assign(act,popActs(setVal));
Object.assign(act,{resume:()=>{S.pause={from:'',to:''};S.pu=Date.now();commit()},
 note:d=>{const v=($('#nt').value||'').trim(),n=(S.notes??={})[d.id]??={};if(v)n[sel]=v;else delete n[sel];shut();commit();toast('Note saved')},
 share:async d=>{const n=+d.n,c=document.createElement('canvas');c.width=c.height=1080;await document.fonts.load('500 64px Newsreader');const x=c.getContext('2d');x.fillStyle='#0F1B33';x.fillRect(0,0,1080,1080);x.textAlign='center';x.fillStyle='#D9A92E';x.font='500 420px Newsreader,Georgia,serif';x.fillText(n,540,600);x.fillStyle='#EDEAE0';x.font='500 64px Newsreader,Georgia,serif';x.fillText(MILE[n][0],540,720);x.font='400 40px Inter,sans-serif';x.fillText(MILE[n][1],540,800);x.font='500 48px Newsreader,Georgia,serif';x.fillText('Telos',540,980);const b=await new Promise(r=>c.toBlob(r)),f=new File([b],'telos-milestone.png',{type:'image/png'});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch{}return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click()},
 signin:()=>signin(),inviteno:()=>{S.invited=true;save(S);shut()},
 asend:async()=>{const em=($('#ae')?.value||s2.email||'').trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(em))return signin(1,em,'Enter a valid email address.');const b=$('#sheet .ft .btn');b.disabled=true;b.textContent='Sending…';try{await cloud.sendCode(em);signin(2,em)}catch{signin(1,em,"Couldn't send the code. Try again.")}},
 averify:async()=>{const em=s2.email,c=($('#ac').value||'').replace(/\D/g,''),b=$('#sheet .ft .btn');b.disabled=true;b.textContent='Verifying…';try{await cloud.verify(S,em,c);S.invited=true;shut();commit();cloudSync();toast('Signed in')}catch{signin(2,em,"That code didn't work. Check it and try again.")}},
 signout:()=>{delete S.auth;commit();toast('Signed out')},
 delacct:async()=>{if(!confirm('Delete your account and cloud data? Habits on this device stay.'))return;try{await cloud.remove(S);delete S.auth;commit();toast('Account deleted')}catch{toast("Couldn't delete your account. Try again.")}},
 shut,menu,ntime:d=>{s2.t=d.t;nudgeDraw()},nset:()=>{const h=S.habits.find(x=>x.id===s2.id),t=s2.t;h.remind=t;hu(h.id);shut();commit();enable(S,()=>save(S)).then(m=>toast(m==='Reminders are on'?`Reminder set for ${fmt(t)}`:m))},
 shield:d=>{(S.shields??={})[d.id]??={};S.shields[d.id][sel]=1;shut();commit();toast(`Streak shield used. ${shieldsLeft(S)} left this month.`)},
 obn:()=>{const o=S.ob;if(o.step===1){if(!o.areas.length){o.step=3;return commit()}const l=starters(o.areas),seen={};o.picks=[];l.forEach((s,i)=>{seen[s.a]=(seen[s.a]||0)+1;if(seen[s.a]<=2&&o.picks.length<5)o.picks.push(i)})}o.step++;commit()},
 obb:()=>{const o=S.ob;o.step=o.step===3&&!o.areas.length?1:o.step-1;commit()},oba:d=>{const a=S.ob.areas;S.ob.areas=a.includes(d.v)?a.filter(x=>x!==d.v):[...a,d.v];commit()},
 obp:d=>{const o=S.ob,i=+d.i;if(o.picks.includes(i))o.picks=o.picks.filter(x=>x!==i);else if(o.picks.length>=5)return toast('Five is plenty to start. Remove one to add another.');else o.picks.push(i);commit()},
 obf:d=>{const o=S.ob,l=starters(o.areas);if(!d.s)S.name=($('#obname').value||'').trim();for(const i of o.picks){const s=l[i];S.habits.push({id:uid(),name:s.name,days:s.days,goal:s.goal,remind:'',tod:s.tod,createdAt:td(),archived:false});hu(S.habits.at(-1).id)}S.onboarded=true;delete S.ob;tab='today';commit()},
pref:d=>{S[d.k]=d.k==='weekStart'?+d.v:d.v;S.pu=Date.now();commit()},push:()=>enable(S,()=>save(S)).then(m=>{toast(m);render()}),export:()=>exportBackup(S,toast),rng:d=>{setRange(+d.n);render()},cell:d=>toast(cellText(S,d.k))});
document.addEventListener('change',e=>{if(tab==='you'||!obDone(S))youChange(e,S,commit,toast).then(()=>{if(S.habits.length&&S.onboarded!==true){S.onboarded=true;commit()}})});
if(pushOn(S))sync(S);
addEventListener('online',cloudSync);document.addEventListener('visibilitychange',()=>{if(!document.hidden){autoEnd();render();cloudSync()}});
Object.assign(P,S.pause||{from:'',to:''});autoEnd();
if(S.auth)cloudSync();else if(S.nudged&&!S.invited&&obDone(S))setTimeout(invite,1500);
render();if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js');
