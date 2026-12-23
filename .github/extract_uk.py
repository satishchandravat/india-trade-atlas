"""Index only populated eight-digit Indian schedule rows from UK Treaty Series 30/2026."""
import json, re, sys
from pathlib import Path
import pymupdf
volume = int(sys.argv[1])
assert volume in (1,2,3)
out = []
with pymupdf.open(f'sources/uk{volume}of4.pdf') as doc:
    if doc.is_repaired: raise ValueError('Invalid source PDF')
    for page in doc:
        text=' '.join(page.get_text().split())
        if 'Base Rate' not in text or 'HS Code' not in text or 'Staging' not in text: continue
        for table in page.find_tables().tables:
            for row in table.extract():
                if len(row)!=10: continue
                seq,code,desc,unit,bcd,aidc,health,sws,base,stage=[' '.join((x or '').split()) for x in row]
                if seq.isdigit() and re.fullmatch('[0-9]{8}',code) and desc and base and stage:
                    out.append([int(seq),code,desc,base,stage,page.number+1,volume])
assert len(out)>1000
Path(f'sources/uk-index-{volume}.json').write_text(json.dumps(out,ensure_ascii=False))
print(volume,len(out),out[0][0],out[-1][0])
