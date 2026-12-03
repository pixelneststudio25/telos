const K='telos.v1';
export const key=d=>{const z=new Date(d);return z.getFullYear()+'-'+String(z.getMonth()+1).padStart(2,'0')+'-'+String(z.getDate()).padStart(2,'0')};
export const at=k=>new Date(k+'T12:00:00');
const seed=()=>({v:1,habits:[],logs:{},name:'',weekStart:1,hinted:false});
export function load(){try{return {...seed(),...JSON.parse(localStorage.getItem(K))}}catch{return seed()}}
export function save(s){try{localStorage.setItem(K,JSON.stringify(s));return true}catch{return false}}
export const uid=()=>crypto.randomUUID();
export const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const P={from:'',to:''};
export const paused=k=>!!P.from&&k>=P.from&&k<=(P.to||'9999-12-31');
export const sched=(h,d)=>{const k=key(d);return k>=h.createdAt&&(!h.end||k<=h.end)&&h.days.includes(d.getDay())&&!paused(k)};
export const count=(s,h,k)=>(s.logs[h.id]||{})[k]||0;
export const done=(s,h,k)=>count(s,h,k)>=(h.goal||1);
export function streak(s,h){let n=0;const d=new Date();for(let i=0;i<400;i++){if(key(d)<h.createdAt)break;if(h.days.includes(d.getDay())&&!paused(key(d))){if(done(s,h,key(d)))n++;else if(!s.shields?.[h.id]?.[key(d)]&&i>0)break}d.setDate(d.getDate()-1)}return n}
