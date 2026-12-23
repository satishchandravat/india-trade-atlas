import json, re, collections
from pathlib import Path
import pymupdf
src=Path('sources')
b=pymupdf.open(src/'uk3of4.pdf')
uk=[]
for i in range(413,439):
    p=b[i]
    for table in p.find_tables().tables:
        for row in table.extract():
            cells=[' '.join(x.split()) for x in row if x and x.strip()]
            if len(cells)==3 and cells[-1] in ['A','TRQ','U']:
                code,desc,s=cells
                code=code.replace('.','').strip()
                if re.fullmatch(r'(?:\d{2}){1,5}',code):
                    uk.append(['toUK',code,desc,None,s,i+1,3])
                else:print('Skipped',code)
print(len(uk),collections.Counter(x[4] for x in uk))
print([r[:3] for r in uk if r[1] in ('61','09','52')])
rows=sum([json.loads((src/f'uk-index-{n}.json').read_text()) for n in (1,2,3)],[])
# Pages without repeating headers, including two split tariff lines.
def body(volume,page):
    with pymupdf.open(src/f'uk{volume}of4.pdf') as doc:
        return ' '.join(doc[page-1].get_text().split()).split(' Appendix')[0]
for v,p in [(1,73),(2,479),(3,133),(3,134),(3,136),(3,137)]:
    text=body(v,p)
    if p in (134,137): text=str(10712 if p==134 else 10719)+' '+text
    for match in re.finditer(r'(\d+) (\d{8}) (.*?) (?:kg\.|u) \d+ 0 0 \d+ ([\d.]+) (EIF|Exclusion)',text):
        n,c,d,b,s=match.groups()
        if p==479:d+=' '+body(v,480)
        rows.append([int(n),c,d,b,s,p,v])
rows.sort(key=lambda r:r[0])
seq=[r[0] for r in rows]
assert sorted(set(seq))==list(range(1,12091)) and len(rows)==12092 and len(uk)==246
print(len(rows),collections.Counter(r[4] for r in rows).most_common(12))
print('Gaps',len(set(range(1,12091))-set(seq)))
combined=uk+[['fromUK',*r[1:]] for r in rows]
Path('github-pages/india-trade-atlas/uk.json').write_text(json.dumps(dict(rows=combined,volumes=(src/'uk.txt').read_text().splitlines()),separators=(',',':'),ensure_ascii=False))
