const {screenRows,rate,integer,stages}=require('./engine'),assert=require('node:assert/strict'),fs=require('fs');
const rows=JSON.parse(require('zlib').gunzipSync(fs.readFileSync('data/index.gz')));
const cases=[{days:30},{},{cat:'kids'},{cat:'kids',flag:'0'},{cat:'music',lang:'es'},{cat:'health'}];
const expected=require('./expected.json');
for(const [i,p] of cases.entries()){
 const {counts,list,short,primary}=screenRows(rows,p);
 assert.deepEqual(counts,expected[i][0]);
 assert.equal(require('crypto').createHash('sha256').update(list.map(x=>x.id).sort((a,b)=>a-b).join(',')).digest('hex'),expected[i][1]);
 assert.equal(short.length,10);assert.equal(new Set(short.map(x=>x.author.toLowerCase()||x.id)).size,10);
 assert.equal(list.filter(x=>x.g>0).length,new Set(list.filter(x=>x.g>0).map(x=>x.g)).size);
 assert.ok(screenRows(rows,{...p,primary:true}).list.every(x=>x.main));
 console.log(i+1,counts.join(' / '),'primary',primary,'PASS');
}
const r=screenRows(rows).list[0];
for(const g of [0,-1,123])assert.equal(screenRows([{...r,g},{...r,id:-99,g}]).list.length,g===123?1:2);
for(const s of ['9'.repeat(5000),'1.5','-1','','1001','1e3'])assert.throws(()=>integer(s,'Min',1000));
assert.equal(rate({...r,n:1000}),null);assert.equal(rate({...r,first:0}),null);
assert.equal(screenRows(rows,{added:true}).pool.length,423);
assert.equal(screenRows(rows,{cat:'music',lang:'es'}).list.filter(x=>x.title==='La Vitrola').length,2);
assert.equal(screenRows(rows,{floor:9,min:1000,lang:'zz'}).list.length,0);
console.log('PASS: GUID, numeric, rate, delta, duplicate titles and zero-result checks');
