const SB='https://geqnzaiznxmuctlyjeag.supabase.co',KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdlcW56YWl6bnhtdWN0bHlqZWFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTQ2MjIsImV4cCI6MjExMTgzMDYyMn0.ekNm7on8Nau69RePUWbra3MxiSW_qzG-dY0hrNE-Ex4';
const H=t=>({apikey:KEY,Authorization:'Bearer '+(t||KEY),'Content-Type':'application/json'});
async function j(p,o){const r=await fetch(SB+p,o),t=await r.text();let b=null;try{b=JSON.parse(t)}catch{}if(!r.ok)throw Object.assign(new Error('http'),{status:r.status,body:b});return b}
export const status={v:'Syncing'};
const F=['habits','logs','lts','hu','shields','notes','pause','badges','mile','name','weekStart','theme','reward','pu','nudged','hinted','onboarded'];
const pick=S=>Object.fromEntries(F.map(f=>[f,S[f]]).filter(([,v])=>v!==undefined));
export const sendCode=email=>j('/auth/v1/otp',{method:'POST',headers:H(),body:JSON.stringify({email,create_user:true})});
const setAuth=(S,b,email)=>{S.auth={at:b.access_token,rt:b.refresh_token,exp:Date.now()+b.expires_in*1000,email:email||S.auth.email,uid:(b.user&&b.user.id)||S.auth.uid}};
export async function verify(S,email,token){setAuth(S,await j('/auth/v1/verify',{method:'POST',headers:H(),body:JSON.stringify({type:'email',email,token})}),email)}
async function fresh(S){const a=S.auth;if(Date.now()<a.exp-60000)return a.at;setAuth(S,await j('/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:H(),body:JSON.stringify({refresh_token:a.rt})}));return S.auth.at}
export function merge(L,R){const o={},hu={...(R.hu||{})};for(const[k,v]of Object.entries(L.hu||{}))hu[k]=Math.max(hu[k]||0,v);o.hu=hu;
 const pk={};for(const src of[R,L])for(const h of src.habits||[]){const t=(src.hu||{})[h.id]||0;if(!pk[h.id]||t>=pk[h.id].t)pk[h.id]={h,t}}o.habits=Object.values(pk).map(x=>x.h);
 const logs={},lts={},gl=(s,f,id)=>(s[f]||{})[id]||{};
 for(const id of new Set([...Object.keys(L.logs||{}),...Object.keys(R.logs||{})])){logs[id]={};lts[id]={};for(const k of new Set([...Object.keys(gl(L,'logs',id)),...Object.keys(gl(R,'logs',id))])){const lt=gl(L,'lts',id)[k]||0,rt=gl(R,'lts',id)[k]||0,lv=gl(L,'logs',id)[k],rv=gl(R,'logs',id)[k];logs[id][k]=(rv===undefined||(lv!==undefined&&lt>=rt))?lv:rv;lts[id][k]=Math.max(lt,rt)}}
 o.logs=logs;o.lts=lts;
 for(const f of['shields','notes']){o[f]={};for(const id of new Set([...Object.keys(L[f]||{}),...Object.keys(R[f]||{})]))o[f][id]={...(R[f]||{})[id],...(L[f]||{})[id]}}
 for(const f of['badges','mile'])o[f]={...(R[f]||{}),...(L[f]||{})};
 const P=(R.pu||0)>(L.pu||0)?R:L,Q=P===R?L:R;for(const f of['name','weekStart','theme','reward','pause'])o[f]=P[f]??Q[f];o.pu=Math.max(L.pu||0,R.pu||0);
 for(const f of['nudged','hinted','onboarded'])o[f]=!!(L[f]||R[f]);return o}
export async function sync(S,save,render){if(!S.auth||sync.busy)return;sync.busy=1;status.v='Syncing';try{const t=await fresh(S),rows=await j('/rest/v1/user_data?select=data',{headers:H(t)});Object.assign(S,merge(pick(S),(rows[0]&&rows[0].data)||{}));
 await j('/rest/v1/user_data',{method:'POST',headers:{...H(t),Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:S.auth.uid,data:pick(S),updated_at:new Date().toISOString()})});save();status.v='Synced'}catch(e){status.v=(!navigator.onLine||e instanceof TypeError)?'Offline':'Needs attention'}sync.busy=0;render&&render()}
export async function remove(S){const t=await fresh(S);await j('/rest/v1/rpc/delete_account',{method:'POST',headers:H(t),body:'{}'})}
