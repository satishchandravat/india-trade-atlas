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
publishers={
    'The Indian Express':'https://indianexpress.com/section/business/feed/',
    'The Economic Times':'https://economictimes.indiatimes.com/news/economy/rssfeeds/1373380680.cms',
    'BusinessLine':'https://www.thehindubusinessline.com/economy/feeder/default.rss',
    'The Hindu':'https://www.thehindu.com/business/Economy/feeder/default.rss',
    'Mint':'https://www.livemint.com/rss/economy',
    'BBC News':'https://feeds.bbci.co.uk/news/business/rss.xml',
}

def download(feed):
    try:
        xml=subprocess.check_output(['curl','--proto','=https','-fsSL','--max-time','12','--max-filesize','3000000',feed])
        root=ET.fromstring(xml)
        if root.find('channel') is None:raise ValueError('Invalid feed')
        return root.findall('./channel/item')
    except (subprocess.CalledProcessError,ET.ParseError,ValueError) as error:
        print('::warning::Feed unavailable:',url.urlparse(feed).hostname,type(error).__name__)
        return None

def usable(title):
    # Reject recycled broadcasts and undated predictions about deals already signed.
    return not re.search(r'^\s*\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\s*\||\b(?:to sign|will sign)\b.{0,45}\btomorrow\b',title,re.I)

def matching(name,rows,publisher=None):
    partner=topics[name][1]
    items=[]
    for row in rows:
        source=publisher or (row.findtext('source') or '').strip()
        title=html.unescape(row.findtext('title') or '').removesuffix(' - '+source).strip()
        link=(row.findtext('link') or '').strip()
        if not usable(title) or not source or not title or len(title)>300:continue
        if publisher:
            if not link.startswith('https://'+url.urlparse(publishers[publisher]).hostname+'/'):continue
        elif not link.startswith('https://news.google.com/rss/articles/'):continue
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
    return items

def main():
    old=json.loads(FILE.read_text()) if FILE.exists() else {}
    output={}
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        direct={k:v for k,v in zip(publishers,pool.map(download,publishers.values())) if v}
    print('Publisher feeds available:',list(direct))
    failures=0
    for name,(term,_) in topics.items():
        previous=old.get(name,{})
        q=f'India ({term}) (FTA OR CEPA OR CECA OR "trade deal" OR "trade agreement" OR "trade pact" OR "free trade" OR ECTA OR TEPA OR CETA OR SAFTA OR AITIGA OR "treaty of trade" OR ETCA) when:30d'
        feed='https://news.google.com/rss/search?'+url.urlencode(dict(q=q,hl='en-IN',gl='IN',ceid='IN:en'))
        rows=None
        if failures<3:
            time.sleep(1.5)
            rows=download(feed)
            failures=failures+1 if rows is None else 0
        items=matching(name,rows or [])
        for outlet,articles in direct.items():
            items.extend(matching(name,articles,outlet))
        if rows is None:
            print('::warning::Limited coverage for '+name)
        checked=now.isoformat() if rows is not None or items else previous.get('checked')
        unique=[];seen=set();outlets=set()
        for story in sorted(items+previous.get('items',[]),key=lambda x:x['date'],reverse=True):
            if not usable(story['title']):continue
            if now-dt.datetime.fromisoformat(story['date'])>dt.timedelta(days=30):continue
            key=re.sub(r'\W','',story['title'].lower())[:65]
            if key in seen or story['source'] in outlets:continue
            unique.append(story);seen.add(key);outlets.add(story['source'])
            if len(unique)==4:break
        output[name]=dict(checked=checked,limited=rows is None,items=unique)
        print(name,len(items),'matches,',len(unique),'displayed')
    if not any(v['checked']==now.isoformat() for v in output.values()):
        raise RuntimeError('No feed updates. Keeping existing data.')
    FILE.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
