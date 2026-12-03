import {esc} from './store.js';
import {pushOn} from './push.js';
const GR=['Morning','Afternoon','Evening','Anytime'],DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const RW={quiet:'No levels or badges. Only milestones and your weekly recap.',balanced:'Milestones, badges and your weekly recap.',full:'Everything in Balanced, plus XP and levels.'};
export const applyTheme=S=>{document.documentElement.dataset.t=S.theme==='light'||S.theme==='dark'?S.theme:''};
export function youHtml(S){
 const on=pushOn(S),p=S.prefs||{},seg=(k,o,cur)=>`<div class="seg">${o.map(([v,l])=>`<button data-a="pref" data-k="${k}" data-v="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`;
 return`<h1>You</h1>
 <h2>Profile</h2><label for="yn">Name</label><input id="yn" type="text" maxlength="40" value="${esc(S.name||'')}" placeholder="Your name"><div class="lb">Week starts on</div>${seg('weekStart',[[1,'Monday'],[0,'Sunday']],S.weekStart)}
 <h2>Appearance</h2>${seg('theme',[['auto','Match device'],['light','Light'],['dark','Dark']],S.theme||'auto')}
 <h2>Reward style</h2>${seg('reward',[['quiet','Quiet'],['balanced','Balanced'],['full','Full']],S.reward||'balanced')}<p class="cap" style="margin-top:8px">${RW[S.reward||'balanced']}</p>
 <h2>Reminders</h2><p><b>${on?'On':'Off'}</b></p>
 ${on?`<label for="ev">Evening summary (empty is off)</label><input id="ev" type="time" value="${esc(p.evening||'')}"><label for="rd">Weekly recap day</label><select id="rd"><option value="">Off</option>${DN.map((n,i)=>`<option value="${i}"${String(p.rdow)===String(i)?' selected':''}>${n}</option>`).join('')}</select><label for="rt">Weekly recap time</label><input id="rt" type="time" value="${esc(p.rat||'09:00')}">`:`<p class="cap">Telos needs your permission to send reminders. You can change this anytime in your browser settings. On iPhone, add Telos to your Home Screen first.</p><button class="btn" data-a="push" style="margin-top:8px">Turn on reminders</button>`}
 <h2>Your data</h2><div style="display:flex;gap:8px"><button class="btn ghost" data-a="export">Export backup</button><label class="btn ghost" style="margin:0;display:grid;place-items:center">Import backup<input id="imp" type="file" accept="application/json" hidden></label></div>
 <p class="cap" style="margin-top:8px">Your habits stay on this device. If you turn on reminders, habit names and reminder times are sent to the reminder service so notifications can arrive.</p>
 <h2>About</h2><p class="cap">Telos 0.2</p>`}
const clean=o=>{const hs=(o.habits||[]).filter(h=>h&&typeof h.id==='string'&&typeof h.name==='string'&&Array.isArray(h.days)&&/^\d{4}-\d\d-\d\d$/.test(h.createdAt||'')).map(h=>({id:h.id,name:h.name.slice(0,60),days:h.days.filter(n=>Number.isInteger(n)&&n>=0&&n<7),goal:Math.min(99,Math.max(1,+h.goal||1)),remind:/^\d\d:\d\d$/.test(h.remind||'')?h.remind:'',tod:GR.includes(h.tod)?h.tod:'Anytime',createdAt:h.createdAt,archived:!!h.archived})),logs={};
 for(const h of hs){const l=(o.logs||{})[h.id];if(l&&typeof l==='object')logs[h.id]=Object.fromEntries(Object.entries(l).filter(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&Number.isFinite(v)))}
 return{habits:hs,logs,name:String(o.name||'').slice(0,40),weekStart:o.weekStart===0?0:1}};
export function exportBackup(S,toast){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='telos-backup.json';a.click();toast('Backup saved')}
export async function youChange(e,S,commit,toast){const i=e.target.id,v=e.target.value,p=S.prefs??={};
 if(i==='imp'){try{const f=e.target.files[0],o=clean(JSON.parse(await f.text()));if(!o.habits.length&&!(JSON.parse(await f.text()).habits))throw 0;if(confirm(`Restore ${o.habits.length} habits?`)){Object.assign(S,o);commit()}}catch{toast("That file isn't a Telos backup")}return}
 if(i==='yn')S.name=v.trim();else if(i==='ev')p.evening=v;else if(i==='rd')p.rdow=v;else if(i==='rt')p.rat=v;else return;commit()}
