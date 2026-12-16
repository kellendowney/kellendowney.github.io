"""Independent SQL audit on the scope, or the November 28 publisher file."""
import sqlite3, sys, json, hashlib
from pathlib import Path
from build import DATE,HASH
file=Path(sys.argv[1] if len(sys.argv)>1 else 'scope.db')
db=sqlite3.connect(f'file:{file}?mode=ro',uri=True)
cats=['true crime','kids','music','health']
def matches(cs):
    return '('+' or '.join(f'lower(trim(category{i})) in {tuple(cs)}' for i in range(1,9)).replace(',)',')')+')'
def language(l):
    return f"lower(trim(replace(language,'_','-'))) glob '{l}-*' or lower(trim(language))='{l}'"
if '--publisher' in sys.argv:
    n,last=db.execute('select count(*),max(newestItemPubdate) from podcasts').fetchone()
    print('Original rows / UTC epoch:',n,last)
    assert (n,last)==(4773746,DATE)
    where=f"({language('en')} or {language('es')}) and {matches(cats)} and popularityScore>=0 and newestItemPubdate between {DATE-180*86400} and {DATE}"
    db.execute('create temp table scope as select * from podcasts where '+where+' order by rowid')
else:
    assert hashlib.sha256(file.read_bytes()).hexdigest()==HASH
    print('Verified team extract',HASH)
    db.execute('create temp view scope as select rowid as source_row,* from podcasts')
assert db.execute('select count(*) from scope').fetchone()[0]==68445
order='rowid' if '--publisher' in sys.argv else 'source_row'
cases=[('true crime','en',30,False),('true crime','en',90,False),('kids','en',90,False),('kids','en',90,True),('music','es',90,False),('health','en',90,False)]
results=[]
for c,l,d,k in cases:
    conditions=['1',f'({language(l)}) and newestItemPubdate between {DATE-d*86400} and {DATE}',matches([c]),'episodeCount>=20','explicit=0' if k else '1','popularityScore>=0']
    q=' and '.join(conditions)
    counts=db.execute('select '+','.join('sum(case when '+' and '.join(conditions[:i])+' then 1 else 0 end)' for i in range(1,7))+' from scope').fetchone()
    ids=[r[0] for r in db.execute(f"""with ranked as (select id,lower(trim(podcastGuid)) guid,
    row_number() over(partition by trim(podcastGuid) order by {order}) seq from scope where {q})
    select id from ranked where seq=1 or coalesce(guid,'') in ('','c9c7bad3-4712-514e-9ebd-d1e208fa1b76') order by id""")]
    answer=[*counts,len(ids)]
    digest=hashlib.sha256(','.join(map(str,ids)).encode()).hexdigest()
    print(c,l,d,'non-explicit' if k else 'any',*answer,digest)
    results.append([answer,digest])
assert [x[0][-1] for x in results]==[2257,2680,6318,5858,1567,20821]
if '--publisher' in sys.argv:assert results==json.loads(Path('expected.json').read_text())
else:Path('expected.json').write_text(json.dumps(results))
