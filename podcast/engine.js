'use strict';
const SNAP=Date.parse('2026-11-28T23:05:00Z')/1000, DAY=86400;
const defaults={cat:'true crime',lang:'en',days:90,min:20,flag:'any',floor:0,primary:false,added:false,sort:'review'};
const stages=['Snapshot','Active in language','Category match','Episode minimum','Content filter','Score minimum','Eligible feeds'];
function integer(raw,label,max){
  const s=String(raw).trim();
  if(!/^\d{1,9}$/.test(s)||Number(s)>max)throw new Error(label+': enter a whole number from 0 to '+max+'.');
  return Number(s);
}
function rate(r){
  const span=(r.last-r.first)/DAY;
  return r.n>=2 && r.n<1000 && r.first>0 && span>=30 ? (r.n-1)*30.4375/span : null;
}
function screenRows(rows,options={}){
 const p={...defaults,...options};
 p.min=integer(p.min,'Minimum episodes',1000);
 p.floor=integer(p.floor,'Minimum discovery score',9);
 if(![30,60,90,180].includes(p.days))throw Error('Choose a listed activity window.');
 const counts=[rows.length,0,0,0,0,0,0],seen=new Set(),list=[];
 for(const r of rows){
   const age=(SNAP-r.last)/DAY;
   if(age<0||age>p.days||!r.last||!(r.lang===p.lang||(!p.exact&&r.lang.startsWith(p.lang+'-'))))continue;
   counts[1]++;
   if(p.primary?r.cats[0]!==p.cat:!r.cats.includes(p.cat))continue;
   counts[2]++;
   if(r.n<p.min)continue;
   counts[3]++;
   if(p.flag!=='any'&&r.flag!==Number(p.flag))continue;
   counts[4]++;
   if(r.score<p.floor)continue;
   counts[5]++;
   if(r.g>0&&seen.has(r.g))continue;
   if(r.g>0)seen.add(r.g);
   const main=r.cats[0]===p.cat,pace=rate(r);
   // Prefer recent catalogs with a measurable release rate near a weekly brief.
   const fit=pace===null?0:Math.min(pace/4.35,4.35/pace);
   const rank=60*(1-age/p.days)+30*fit+10*Math.min(r.n/100,1);
   list.push({...r,age,main,pace,rank});
 }
 counts[6]=list.length;
 const base=(a,b)=>+b.main-+a.main||b.rank-a.rank||b.last-a.last||b.n-a.n||a.id-b.id;
 list.sort((a,b)=>(p.sort==='pace'?(b.pace??-1)-(a.pace??-1):p.sort==='latest'?b.last-a.last:p.sort==='discovery'?b.score-a.score:0)||base(a,b));
 const old=p.added?new Set(screenRows(rows,{...p,added:false,days:30}).list.map(x=>x.id)):null;
 const pool=old?list.filter(x=>!old.has(x.id)):list;
 const publishers=new Set(),short=[];
 for(const x of pool){
   const key=x.author.toLowerCase()||'#'+x.id;
   if(x.title==='Untitled'||x.title==='[email omitted]'||(p.stories&&(!x.cats.includes('stories')||x.cats.includes('parenting')))||publishers.has(key))continue;
   publishers.add(key);short.push(x);
   if(short.length===10)break;
 }
 return {counts,list,pool,short,primary:pool.filter(r=>r.main).length};
}
if(typeof module!=='undefined')module.exports={screenRows,rate,integer,stages,SNAP,defaults};
