import {key,sched,done} from './store.js';
const SB='https://geqnzaiznxmuctlyjeag.supabase.co',KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdlcW56YWl6bnhtdWN0bHlqZWFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTQ2MjIsImV4cCI6MjExMTgzMDYyMn0.ekNm7on8Nau69RePUWbra3MxiSW_qzG-dY0hrNE-Ex4',VAPID='BL17gapRtz9gOYeOd49Rp_ntxDfVOicqBro2JHNIVCLsUQfX62yRJt10bUVFkUIC1huJWjIfVfQfvl1F09QwgOU';
const rpc=(f,b)=>fetch(SB+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify(b)});
const b64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');return Uint8Array.from(atob(s+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0))};
export const pushOn=S=>!!S.dev&&typeof Notification!=='undefined'&&Notification.permission==='granted';
export async function enable(S,save){try{
 if(!('serviceWorker' in navigator)||!('PushManager' in window))return 'On iPhone, add Telos to your Home Screen first. Tap Share, then Add to Home Screen, and open Telos from there.';
 const p=await Notification.requestPermission();if(p!=='granted')return 'Reminders are blocked. Allow notifications for this site in your browser settings, then come back.';
 const sub=await (await navigator.serviceWorker.ready).pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID)});
 S.dev=S.dev||crypto.randomUUID();save();
 await rpc('register_device',{p_secret:S.dev,p_sub:sub.toJSON(),p_tz:Intl.DateTimeFormat().resolvedOptions().timeZone});await sync(S);return 'Reminders are on'}catch{return "Couldn't turn on reminders. Try again."}}
export async function sync(S){if(!pushOn(S))return;try{
 const hs=S.habits.filter(h=>!h.archived),t=new Date(),p=S.prefs||{},k=key(t);
 await rpc('sync_reminders',{p_secret:S.dev,p_items:hs.filter(h=>h.remind).map(h=>({h:h.id,t:h.name,a:h.remind,d:h.days}))});
 await rpc('set_prefs',{p_secret:S.dev,p_evening:p.evening||null,p_recap_dow:p.rdow===undefined||p.rdow===''?null:+p.rdow,p_recap_at:p.rat||'09:00'});
 const open=hs.filter(h=>sched(h,t)&&!done(S,h,k)).map(h=>h.name);
 let n=0,best=null,bc=0;const d=new Date(t);d.setHours(12);d.setDate(d.getDate()-((d.getDay()-S.weekStart+7)%7));
 for(const h of hs){let c=0;const x=new Date(d);for(let i=0;i<7&&x<=t;i++,x.setDate(x.getDate()+1))if(done(S,h,key(x)))c++;n+=c;if(c>bc){bc=c;best=h.name}}
 await rpc('set_state',{p_secret:S.dev,p_date:k,p_open:open,p_recap:n?`Your week: ${n} habits completed.${best?' Strongest: '+best+'.':''}`:null})}catch{}}
