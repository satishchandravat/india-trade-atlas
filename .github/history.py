"""Pass a directory with UN Comtrade snapshots, partners.json and hs.json."""
import json,sys
from pathlib import Path
src=Path(sys.argv[1])
def read(name):
    return json.loads((src/name).read_text())
names={p['id']:p['text'] for p in read('partners.json')['results']}
labels={p['id']:p['text'] for p in read('hs.json')['results'] if len(p['id'])==2}
current=json.loads(Path('research.json').read_text())['trade']
years={}
chapters={}
def records(file,year):
    source=read(file)
    assert source['count']==len(source['data'])<500
    for r in source['data']:
        assert r['reporterCode']==699 and r['refYear']==year and r['flowCode'] in ('M','X')
        assert r['partner2Code']==0 and r['motCode']==0 and r['customsCode']=='C00'
        assert r['primaryValue']>=0
        yield names[r['partnerCode']],r['flowCode'],r['cmdCode'],r['primaryValue']
for year in range(2019,2024):
    totals=years[year]={}
    for n,f,c,v in records('atlas'+str(year),year):
        assert c=='TOTAL' and f not in totals.setdefault(n,{})
        totals[n][f]=v
for code in [702,826,36,784,554,512,480,458,392,524,410,764,144,64]:
    file='hs'+str(code)
    if not (src/file).exists() or not read(file).get('data'):continue
    lines={}
    for n,f,c,v in records(file,2024):
        assert n==names[code] and len(c)==2 and f not in lines.setdefault(c,{})
        lines[c][f]=v
    if all(abs(sum(row.get(f,0) for row in lines.values())-current[n][f])<1 for f in 'XM'):
        chapters[n]=lines
    else:print('Excluded',n)
print(list(chapters))
Path('history.json').write_text(json.dumps(dict(years=years,chapters=chapters,labels=labels),separators=(',',':')))
