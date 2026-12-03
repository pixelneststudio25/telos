export const T={today:'Today',habits:'Habits',add:'Add habit',progress:'Progress',you:'You',saveFail:"Couldn't save your habit. Export a backup.",name:'Give it a name',days1:'Pick at least one day',dup:'You already have this habit.',discard:'Discard this habit?',future:d=>`Come back on ${d}.`,old:'Backfill reaches back 7 days.',hint:'Tap to complete',
emptyTodayH:'Start with one habit',emptyTodayB:'Habits you add appear here, grouped by time of day.',emptyHabH:'Your habits live here',create:'Create habit',none:'Nothing scheduled',allDone:'All done for today',sample:['Read 10 pages','Drink water','Walk 20 minutes','Morning prayer']};
const W=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];
export const toGo=n=>`${n<10?W[n]:n} to go`;
export const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
