'use strict';
const $=id=>document.getElementById(id),fmt=n=>n.toLocaleString('en-US'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const date=n=>new Date(n*1000).toISOString().slice(0,10),episodes=r=>r.n>=1000?'1,000+':r.n,pace=r=>r.pace===null?'Pace unknown':r.pace.toFixed(2)+'/mo';
let rows,out,chosen=[],all=false,page=0,revision=0;
async function data(name){
 const r=await fetch('data/'+name+'.gz');
 if(!r.ok)throw Error('Snapshot unavailable');
 const bytes=await r.arrayBuffer();
 if(new Uint8Array(bytes)[0]!==31)return JSON.parse(new TextDecoder().decode(bytes));
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
const parts=new Map();
async function describe(r){
 const key='text'+r.id%24;
 if(!parts.has(key))parts.set(key,data(key));
 try{return (await parts.get(key))[r.id]||'No description provided.'}
 catch{parts.delete(key);return 'Description unavailable. Select again to retry.'}
}
const briefs=[{added:true},{cat:'kids',flag:'0',primary:true,stories:true},{cat:'music',lang:'es'},{cat:'health'}];
function preset(n){
 if(!rows)return;
 const p={...defaults,...briefs[n]};
 for(const k of ['cat','lang','days','min','flag','floor','sort'])$(k).value=p[k];
 $('match').value=p.primary?'main':'all';$('stories').checked=!!p.stories;$('added').checked=p.added;apply();
}
function apply(){
 $('results').hidden=true;$('status').textContent='';
 const p=Object.fromEntries(['cat','lang','min','flag','floor','sort'].map(k=>[k,$(k).value]));
 $('storybox').hidden=p.cat!=='kids';p.stories=p.cat==='kids'&&$('stories').checked;p.days=+$('days').value;p.added=$('added').checked;p.primary=$('match').value==='main';
 if(p.lang.startsWith('=')){p.exact=true;p.lang=p.lang.slice(1)}
 try{
   if(p.added&&p.days===30)throw Error('Choose more than 30 days to compare with 30 days.');
   out=screenRows(rows,p);
 }catch(e){$('status').textContent=e.message;return}
 $('tiles').innerHTML=stages.map((s,i)=>'<div>'+s+'<strong>'+fmt(out.counts[i])+'</strong>'+(i?'−'+fmt(out.counts[i-1]-out.counts[i])+' removed':'All feeds')+'</div>').join('');
 const {pool,primary,short,counts}=out;
 let info=fmt(pool.length)+(p.added?' additions vs. 30 days':' eligible')+' · '+fmt(primary)+' primary · '+fmt(pool.length-primary)+' secondary only. ';
 if(p.primary){
   const broad=screenRows(rows,{...p,primary:false});
   info+='Any category would yield '+fmt(broad.pool.length)+' ('+fmt(broad.pool.length-broad.primary)+' secondary only). ';
 }
 if(pool.length)info+=pool.length<10?'Small pool. Review each feed individually.':'Review '+short.length+' distinct bylines first.';
 else info+=counts.includes(0)?'First empty stage: '+stages[counts.indexOf(0)]+'. Relax that filter.':'No new IDs. Widen the window.';
 $('summary').textContent=info+(p.stories?' Shortlist only: Stories tag required, Parenting excluded.':'');
 $('results').hidden=false;$('find').value='';all=false;page=0;chosen=short.slice(0,2);render();compare();
}
function stats(x){return '<span class="stats">'+(x.main?'Primary':'Secondary')+' · '+date(x.last)+' · '+episodes(x)+' episodes · '+pace(x)+'</span>'}
function title(x){return '<h3>'+esc(x.title)+'</h3><p class="meta">'+esc(x.author||'Unknown author')+' · #'+x.id+'</p>'}
function render(){
 const q=$('find').value.trim().toLowerCase();
 const items=q?out.pool.filter(x=>(x.title+' '+x.author+' '+x.id).toLowerCase().includes(q)):all?out.pool:out.short;
 $('heading').textContent=q?'Search · '+fmt(items.length):all?'All matches · '+fmt(items.length):'Listening list · '+items.length;
 $('toggle').textContent=all||q?'Show shortlist':'Browse all';
 $('csv').disabled=!out.short.length;
 $('cards').innerHTML=items.slice(page*10,page*10+10).map((x,i)=>{
 const selected=chosen.some(y=>y.id===x.id);
 return '<article class="'+(selected?'selected':'')+'"><button data-id="'+x.id+'" aria-pressed="'+selected+'">'+(selected?'Remove':'+ Compare')+'</button><small>'+String(page*10+i+1).padStart(2,'0')+' / FIT '+x.rank.toFixed(1)+'</small>'+title(x)+stats(x)+'</article>'
 }).join('')||'No matching feeds.';
 $('pager').innerHTML=items.length>10?'<button id="prev" '+(!page?'disabled':'')+'>Previous</button> '+(page+1)+' / '+Math.ceil(items.length/10)+' <button id="next" '+((page+1)*10>=items.length?'disabled':'')+'>Next</button>':'';
}
function compare(){
 const rev=++revision;
 $('compare').innerHTML=chosen.map(x=>'<article>'+title(x)+stats(x)+'<p>First observed: '+(x.first>0&&x.first<=x.last?date(x.first):'Unknown')+'<br>Discovery: '+x.score+' · Explicit: '+(x.flag===0?'No':x.flag===1?'Yes':'Unknown')+'</p><p>'+esc(x.cats.map((v,i)=>v||(i?'':'Unknown primary')).filter(Boolean).join(' / '))+'</p><p>Owner: '+esc(x.owner||'Unknown')+'<br>Host: '+esc(x.host||'Unknown')+'</p><p id="d'+x.id+'">Reading description…</p></article>').join('')||'Select a feed to read its description.';
 for(const x of chosen)describe(x).then(t=>{if(rev===revision)$('d'+x.id).textContent=t});
}
$('filters').onsubmit=e=>{e.preventDefault();if(rows)apply()};
$('filters').oninput=()=>{$('storybox').hidden=$('cat').value!=='kids';$('status').textContent='Apply filters to refresh results.';$('results').hidden=true};
$('reset').onclick=()=>preset(-1);
document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>preset(+b.dataset.case));
$('cards').onclick=e=>{
 const id=+e.target.dataset.id;if(!id)return;
 chosen=chosen.some(x=>x.id===id)?chosen.filter(x=>x.id!==id):[...chosen.slice(-1),out.pool.find(x=>x.id===id)];
 render();compare();
};
$('toggle').onclick=()=>{all=!all&&!$('find').value;$('find').value='';page=0;render()};
$('find').oninput=()=>{page=0;render()};
$('pager').onclick=e=>{if(!['next','prev'].includes(e.target.id))return;page+=e.target.id==='next'?1:-1;render();$('heading').scrollIntoView()};
$('csv').onclick=()=>{
 const keys=['id','title','author','owner','host','lang','cats','flag','n','latest_utc','pace','score','rank'];
 const quote=v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
 const csv=[keys.join(','),...out.short.map(x=>keys.map(k=>quote(k==='latest_utc'?date(x.last):k==='n'?episodes(x):x[k])).join(','))].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='listening-list.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
data('index').then(d=>{
 rows=d;
 for(const code of [...new Set(d.map(x=>x.lang))].sort())$('lang').add(new Option(code+' only','='+code));
 $('days').querySelectorAll('option').forEach(o=>{o.value=o.textContent;o.textContent+=' days'});
 document.querySelector('.go').disabled=false;apply();
}).catch(()=>{$('status').textContent='Could not load the snapshot. Refresh with a current browser.'});
