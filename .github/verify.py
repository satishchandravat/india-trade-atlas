"""Offline consistency checks for the published site and feed filters."""
import csv, hashlib, json, runpy, re
import xml.etree.ElementTree as ET
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def read(file):
    return json.loads((root/file).read_text())
register=read('register.json')
assert len(register)==18
assert list(csv.reader((root/'india-ftas.csv').open(encoding='utf-8-sig')))[1:]==register
assert set(read('headlines.json'))=={r[0] for r in register}
chapters=read('chapters.json')
assert sorted(r['number'] for r in chapters)==list(range(1,21))
for row in chapters:
    f=root/'documents'/row['file']
    assert hashlib.sha256(f.read_bytes()).hexdigest()==f.stem
data=read('research.json')
assert len(data['rates'])==22376 and len(data['trade'])==228
for side,c,d,b,s,page in data['rates']:
    assert side in ('eu','in') and re.fullmatch(r'\d{8}',c) and b and s and d and 0<page<=(1100 if side=='eu' else 1404)
print('Register, 20 PDF hashes, EU schedules and trade snapshot passed')
refresh=runpy.run_path(str(root/'.github/refresh.py'))
def matches(title,partner='European Union (EU)'):
    item=ET.Element('item')
    for k,v in {'title':title,'link':'https://news.google.com/rss/articles/test','source':'test','pubDate':refresh['now'].strftime('%a, %d %b %Y %H:%M:%S +0000')}.items():
        ET.SubElement(item,k).text=v
    return refresh['matching'](partner,[item])
assert matches('India-EU FTA')
assert not matches('India-EU FTA','Thailand')
assert not matches('01/05/26 | 2:14 pm | India-UAE CEPA Piyush Goyal','United Arab Emirates (UAE)')
assert not matches('India, New Zealand to Sign Free Trade Agreement Tomorrow','New Zealand')
print('News filters passed')
uk=read('uk.json')
imports=[r for r in uk['rows'] if r[0]=='fromUK']
exports=[r for r in uk['rows'] if r[0]=='toUK']
assert len(imports)==12092 and len(exports)==246
assert all(re.fullmatch('[0-9]{8}',r[1]) and all(r[2:]) for r in imports)
assert all(r[3] is None and r[4] in ('A','U','TRQ') for r in exports)
assert [r[3] for r in imports if r[1]=='85176290']==['11.0','22.0']
assert all(uk['volumes'][r[6]-1].startswith('https://assets.publishing.service.gov.uk/') for r in uk['rows'])
print('UK index passed')
