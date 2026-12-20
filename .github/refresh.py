"""Refresh public headlines. Only store titles, attribution, time and article links."""
import concurrent.futures, datetime as dt, email.utils, html, json, re, time
from pathlib import Path
import urllib.parse as url
import subprocess
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
FILE=ROOT/'headlines.json'
now=dt.datetime.now(dt.timezone.utc)
# Search terms and headline checks. Partner keys match register.json.
topics={
'European Union (EU)':('EU OR "European Union"',r'eu|european union|europe|brussels'),
'New Zealand':('"New Zealand" OR NZ','new zealand|nz'),
'Oman':('Oman','oman|omani'),
'United Kingdom (UK)':('UK OR Britain','uk|britain|british|united kingdom'),
'European Free Trade Association (EFTA)':('EFTA OR TEPA','efta|tepa'),
'Australia':('Australia','australia|australian|ecta'),
'United Arab Emirates (UAE)':('UAE OR Emirates','uae|emirates|emirati'),
'Mauritius':('Mauritius','mauritius|mauritian|cecpa'),
'Malaysia':('Malaysia','malaysia|malaysian|miceca'),
'Japan':('Japan','japan|japanese'),
'Nepal':('Nepal','nepal|nepali|nepalese'),
'ASEAN':('ASEAN OR AITIGA','asean|aitiga'),
'South Korea':('Korea','korea|korean'),
'Singapore':('Singapore','singapore|singaporean'),
'South Asia':('SAFTA','safta|south asian free trade'),
'Thailand':('Thailand','thailand|thai'),
'Sri Lanka':('"Sri Lanka"','sri lanka|sri lankan|etca|isfta'),
'Bhutan':('Bhutan','bhutan|bhutanese')}
assert set(topics)=={r[0] for r in json.loads((ROOT/'register.json').read_text())}
trade=r'\b(ftas?|cepa|ceca|ecta|tepa|ceta|cecpa|safta|isfta|miceca|etca|aitiga|free trade|trade (?:deal|pact|agreement|accord|treaty|talks|and transit)|treaty of trade|early harvest|economic partnership|economic cooperation agreement)\b'
def fetch(name):
    term,partner=topics[name]
    q=f'India ({term}) (FTA OR CEPA OR CECA OR "trade deal" OR "trade agreement" OR "trade pact" OR "free trade" OR ECTA OR TEPA OR CETA OR SAFTA OR AITIGA OR "treaty of trade" OR ETCA) when:30d'
    feed='https://news.google.com/rss/search?'+url.urlencode(dict(q=q,hl='en-IN',gl='IN',ceid='IN:en'))
    for attempt in range(2):
        try:
            root=ET.fromstring(subprocess.check_output(['curl','--proto','=https','-fsSL','--max-time','20','--max-filesize','3000000',feed]))
            if root.find('channel') is None:raise ValueError('Invalid feed')
            break
        except Exception as e:
            if attempt:
                print(name,type(e).__name__)
                return name,None
            time.sleep(2)
    items=[]
    for row in root.findall('./channel/item'):
        source=(row.findtext('source') or '').strip()
        title=html.unescape(row.findtext('title') or '').removesuffix(' - '+source).strip()
        link=row.findtext('link') or ''
        if not source or not title or len(title)>300 or not link.startswith('https://news.google.com/rss/articles/'):continue
        if not re.search(r'\b('+partner+r')\b',title,re.I) or not re.search(trade,title,re.I):continue
        if name!='South Asia' and not re.search(r'\b(india|indian|india’s|indo|delhi|aitiga|miceca|isfta)\b',title,re.I):continue
        pair=r'\b(?:india|indo|delhi)\b[\s,–—:&-]*(?:and |with )?(?:south )?(?:'+partner+r')\b|\b(?:'+partner+r')\b[\s,–—:&-]*(?:and |with )?india\b'
        if not re.search(pair,title,re.I) and not re.search(r'\b(?:safta|aitiga|miceca|isfta|etca|ecta|tepa)\b',title,re.I):
            if not re.search(r'\b(?:'+partner+r')\b\W+(?:fta|cepa|ceca|trade pact|trade deal)\b',title,re.I):continue
            if re.search(r'\b(?:eu|uk|canada|sri lanka|thailand|us)\b',re.sub(r'\b(?:'+partner+r')\b','',title,flags=re.I),re.I):continue
        if re.search(r'\b(?:US tariffs|weekly news wrap|trade deals with India,)\b',title,re.I):continue
        if name=='Nepal' and not re.search('treaty|agreement|fta',title,re.I):continue
        try:
            date=email.utils.parsedate_to_datetime(row.findtext('pubDate')).astimezone(dt.timezone.utc)
        except (ValueError,TypeError,AttributeError):continue
        if dt.timedelta(0)<=now-date<=dt.timedelta(days=30):
            items.append(dict(title=title,source=source,url=link,date=date.isoformat()))
    return name,items

def main():
    old=json.loads(FILE.read_text()) if FILE.exists() else {}
    output={}
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        for name,items in pool.map(fetch,topics):
            previous=old.get(name,{})
            if items is None:
                if previous:output[name]=previous
                continue
            unique=[];seen=set();outlets=set()
            for story in sorted(items,key=lambda x:x['date'],reverse=True):
                key=re.sub(r'\W','',story['title'].lower())[:65]
                if key in seen or story['source'] in outlets:continue
                unique.append(story);seen.add(key);outlets.add(story['source'])
                if len(unique)==4:break
            output[name]=dict(checked=now.isoformat(),items=unique)
            print(name,len(unique))
    if not any(v['items'] and v['checked']==now.isoformat() for v in output.values()):
        raise RuntimeError('No fresh articles retrieved. Existing file preserved.')
    FILE.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
