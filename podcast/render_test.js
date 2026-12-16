// Run the real UI handlers with a small DOM adapter. Does not test browser layout.
const fs=require('fs'),vm=require('node:vm'),assert=require('assert/strict');
const fields={},errors=[];
function field(k){return fields[k]??={value:'',add(){},querySelectorAll(){return []}}}
const ctx=vm.createContext({document:{getElementById:field,querySelector:field,querySelectorAll:()=>[]},
 Option:class{},Response,Blob,TextDecoder,DecompressionStream,fetch:async url=>new Response(fs.readFileSync(url)),console});
const run=s=>vm.runInContext(s,ctx);
run(fs.readFileSync('engine.js','utf8'));
run('for(const [k,v] of Object.entries(defaults))document.getElementById(k).value=String(v)');
run(fs.readFileSync('app.js','utf8'));
(async()=>{
 for(let i=0;i<200&&!field('tiles').innerHTML;i++)await new Promise(r=>setTimeout(r,25));
 const expected=require('./expected.json');
 for(const [i,opt] of [{days:30},{},{cat:'kids'},{cat:'kids',flag:'0'},{cat:'music',lang:'es'},{cat:'health'}].entries()){
   run('briefs[5]='+JSON.stringify(opt)+';preset(5)');
   const values=[...field('tiles').innerHTML.matchAll(/<div>([^<]+)<strong>([0-9,]+)<\/strong>/g)].map(m=>[m[1],+m[2].replaceAll(',','')]);
   assert.deepEqual(values,['Snapshot','Active in language','Category match','Episode minimum','Content filter','Score minimum','Eligible feeds'].map((s,j)=>[s,expected[i][0][j]]));
   console.log('PASS displayed labels and values',i+1);
 }
 run("preset(2);$('find').value='La Vitrola';render()");
 for(let id of [1168189,1198772]){
   assert(field('cards').innerHTML.includes('data-id="'+id+'"'));
   field('cards').onclick({target:{dataset:{id}}});
 }
 await new Promise(r=>setTimeout(r,800));
 assert.match(field('d1168189').textContent,/Ponete/);assert.match(field('d1198772').textContent,/homenaje/);
 run("preset(1)");assert.match(field('cards').innerHTML,/Skookum/);assert.match(field('summary').textContent,/3,174/);
 run("preset(0)");assert.match(field('summary').textContent,/423 additions/);
 assert.match(field('compare').innerHTML,/TrueCrime.FM/);
 run("preset(3);$('min').value='1000';apply()");assert.match(field('cards').innerHTML,/1,000\+/);
 for(const x of ['9'.repeat(5000),'1001']){field('min').value=x;run('apply()');assert.match(field('status').textContent,/Minimum episodes/)}
 console.log('PASS selected descriptions, story filter, comparison, cap label, input errors');
})().catch(e=>{console.error(e);process.exitCode=1});
