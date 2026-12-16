"""Reproduce the public, read-only browser dataset using Python 3.10+."""
import hashlib, json, gzip, sqlite3, re, html, sys, datetime
from pathlib import Path
from urllib.request import urlretrieve
from collections import Counter
PIN='46bfdfea61395de9bed38daa8c96314b366a6ef0'
DATE= int(datetime.datetime.fromisoformat('2026-11-28T23:05:00+00:00').timestamp())
HASH='2b5c74049638594052409d5345c7e976bdf59ea05219a9c55485601c073ff99a'
def save(path, data):
    Path(path).write_bytes(gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=6,mtime=0))
def build(path):
    if not path.exists():
        urlretrieve(f'https://raw.githubusercontent.com/JoanneY416/DSO576-project/{PIN}/data/podcastindex_decision_scope.db',path)
    assert hashlib.sha256(path.read_bytes()).hexdigest()==HASH,'Incorrect snapshot'
    con=sqlite3.connect(f'file:{path}?mode=ro',uri=True)
    rows=[]; descriptions=[{} for _ in range(24)]
    def clean(v):
        return ' '.join(html.unescape(re.sub('<[^>]*>',' ',v or '')).split())
    def redact(v):
        return re.sub(r'\S+@\S+','[email omitted]',clean(v))
    con.row_factory=sqlite3.Row
    keys={}
    for r in con.execute('select * from podcasts order by rowid'):
        ident=r['id']
        guid=(r['podcastGuid'] or '').strip()
        # Intern repeated identifiers. Preserve the empty-address sentinel separately.
        g=0 if not guid else -1 if guid.lower()=='c9c7bad3-4712-514e-9ebd-d1e208fa1b76' else keys.setdefault(guid,len(keys)+1)
        cats=[(r[f'category{i}'] or '').strip().lower() for i in range(1,9)]
        while cats and not cats[-1]:cats.pop()
        rows.append(dict(id=ident,title=redact(r['title']) or 'Untitled',author=redact(r['itunesAuthor']),owner=redact(r['itunesOwnerName']),host=clean(r['host']),lang=r['language'].strip().lower().replace('_','-'),cats=cats,n=r['episodeCount'] or 0,last=r['newestItemPubdate'],first=r['oldestItemPubdate'] or 0,score=r['popularityScore'],flag=r['explicit'],g=g))
        descriptions[ident%24][ident]=redact(r['description'])
    assert len(rows)==len(set(x['id'] for x in rows))==68445
    Path('data').mkdir(exist_ok=True)
    save('data/index.gz',rows)
    for i,d in enumerate(descriptions):save(f'data/text{i}.gz',d)
    print('Verified SHA-256',HASH,'|',len(rows),'distinct feed IDs')
    print('Episode range',min(x['n'] for x in rows),max(x['n'] for x in rows),'| score range',min(x['score'] for x in rows),max(x['score'] for x in rows))
    print('GUID classes', Counter('blank' if not x['g'] else 'placeholder' if x['g']==-1 else 'ordinary' for x in rows))
if __name__=='__main__':build(Path(sys.argv[1] if len(sys.argv)>1 else 'scope.db'))
