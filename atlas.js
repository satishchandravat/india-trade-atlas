const canonical=s=>normalise(s).replace(/\bt ?shirts?\b/g,'t shirt').replace(/\bchai\b/g,'tea')
// Strip a classification label only for numeric queries. Keep leading zeroes.
function productQuery(raw){
 const q=canonical(raw)
 const code=q.match(/^hs(?: *code)? *([0-9][0-9 ]*)$/)
 return code?code[1].replaceAll(' ',''):q
}
function rankProducts(rows,side,q,prefix){
 const result=[],words=q.split(' ').filter(Boolean)
 for(const row of rows){
  const [way,c,d]=row
  if(way!==side)continue
  let score=0
  if(prefix){
   const broader=side==='toUK'&&prefix.length<=10&&prefix.startsWith(c)
   if(!(q==='green tea'?/^0902[12]/.test(c):c.startsWith(prefix))&&!broader)continue
   score=c===prefix?100:broader?c.length:20
  }else if(words.length){
   const desc=canonical(d),hay=new Set((desc+' '+canonical([research.hs[c.slice(0,6)],research.hs[c.slice(0,4)]].join(' '))).split(' '))
   if(!words.every(w=>hay.has(w)))continue
   score=desc===q?40:desc.startsWith(q+' ')?30:(' '+desc+' ').includes(' '+q+' ')?20:0
  }
  result.push({row,score})
 }
 return result.sort((a,b)=>b.score-a.score).map(r=>r.row)
}
function suggest(q,aliases){
 if(q.length<3||q.length>30)return
 const distance=w=>{
  let prev=Array.from({length:w.length+1},(_,i)=>i)
  for(const c of q){
   const next=[prev[0]+1]
   for(let i=0;i<w.length;i++)next.push(Math.min(next[i]+1,prev[i+1]+1,prev[i]+Number(w[i]!==c)))
   prev=next
  }
  return prev[w.length]
 }
 const best=aliases.sort((a,b)=>distance(a)-distance(b))[0]
 if(distance(best)>2||!distance(best))return
 const b=document.createElement('button')
 b.textContent='Did you mean '+best+'?'
 b.onclick=()=>{$('item').value=best;products();$('item').focus()}
 $('hits').append(b)
}
let refreshProfile,restoreMap,series
const params=()=>new URLSearchParams(location.search)
function stats(){
 const waiting=data.filter(isPending).length
 $('numbers').innerHTML=[['Signed agreements',data.length],['In force',data.length-waiting],['Awaiting implementation',waiting],['Searchable tariff records',research&&ukIndex?research.rates.length+ukIndex.rows.length:null]].map(([n,v])=>'<div><b>'+(v?.toLocaleString('en-IN')??'—')+'</b>'+n+'</div>').join('')
}
function restorePair(){
 for(const [id,key,index] of [['firstDeal','first',0],['secondDeal','second',3]]){
 const name=params().get(key)
 $(id).value=data.some(r=>r[0]===name)?name:data[index][0]
 }
 compareDeals()
}
function savePair(){
 const url=new URL(location.href)
 url.searchParams.set('first',$('firstDeal').value)
 url.searchParams.set('second',$('secondDeal').value)
 url.hash='compare'
 history.pushState(null,'',url)
 $('copyStatus').textContent=''
}
async function copyURL(url,id){
 try{await navigator.clipboard.writeText(url.href);$(id).textContent='Link copied'}
 catch{window.prompt('Copy this link',url.href)}
}
const group=n=>['ASEAN','South Asia'].includes(n)||/\((EU|EFTA)\)/.test(n)
const area=n=>group(n)?null:n==='South Korea'?'Rep. of Korea':n.split(' (')[0]
const region=n=>/\((UK|EU|EFTA)\)/.test(n)?'Europe':['Australia','New Zealand'].includes(n)?'Oceania':n==='Mauritius'?'Africa':'Asia'
function setupMapFilters(change){
 for(const [id,values] of [['mState',['In force','Awaiting implementation']],['mRegion',data.map(r=>region(r[0]))],['mKind',data.map(r=>r[1])],['mYear',data.map(r=>r[2].slice(-4)).sort().reverse()]]){
 $(id).add(new Option('All',''))
 for(const v of new Set(values))$(id).add(new Option(v,v))
 $(id).onchange=change
 }
}
function matchesMap(m){
 return [['mState',m.e==='Pending'?'Awaiting implementation':'In force'],['mRegion',region(m.n)],['mKind',m.t],['mYear',m.d.slice(-4)]].every(([id,v])=>!$(id).value||$(id).value===v)
}
function valueOfTrade(t,key){
 if(!t)return null
 if(key==='B')return t.X==null||t.M==null?null:t.X-t.M
 return t[key]
}
const usd=v=>v==null?'Unavailable':v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
function profile(m){
 const n=m.n,a=area(n),t=research?.trade[a]
 $('profileStatus').textContent=''
 $('mapGuide').href=guideURL(n)
 $('mapGuide').dataset.guide=''
 $('mapInfo').innerHTML='<small>'+(a?'Country':'Regional bloc')+' · '+region(n)+'</small><h3>'+n+'</h3>'+types[m.t]+' · Signed '+m.d+' · '+(m.e==='Pending'?'Awaiting implementation':'In force · '+m.e)+
 (a?'<p>2024 goods · Exports '+usd(t?.X)+' · Imports '+usd(t?.M)+' · Balance '+usd(valueOfTrade(t,'B'))+'</p>':'<p>No comparable bloc total. Choose an individual country in trade data.</p>')+
 '<a href="'+refs[data[m.i][4]][1]+'">Agreement source</a> · <a href="https://comtradeplus.un.org/">UN Comtrade</a>'
 $('viewStats').hidden=!t
 $('blocNote').hidden=!!a
 $('blocNote').textContent=n+' is a regional group. The figures below are for the individual selection only.'
 if(t){$('partner').value=a;trade()}
 $('viewPair').onclick=e=>{e.preventDefault();$('firstDeal').value=n;compareDeals();savePair();$('compare').scrollIntoView()}
 $('viewRates').hidden=!/\((EU|UK)\)/.test(n)
 $('viewRates').onclick=()=>{$('way').value=n.endsWith('(UK)')?'toUK':'eu';products()}
 $('profileLink').onclick=()=>{
 const url=new URL(location.href)
 url.searchParams.set('profile',n);url.hash='tracker'
 copyURL(url,'profileStatus')
 }
 pressSelect(n)
}
function initAtlas(){
 const toggle=$('menuToggle')
 const openMenu=open=>toggle.setAttribute('aria-expanded',String(open))
 toggle.onclick=()=>openMenu(toggle.getAttribute('aria-expanded')!=='true')
 $('mainNav').onclick=()=>openMenu(false)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){openMenu(false);toggle.focus()}})

 restorePair()
 window.addEventListener('popstate',()=>{restorePair();if(location.hash==='#tracker'&&params().get('profile')!==$('mapInfo').querySelector('h3')?.textContent)restoreMap?.()})
 $('copyPair').onclick=()=>{
 const url=new URL(location.href)
 url.searchParams.set('first',$('firstDeal').value);url.searchParams.set('second',$('secondDeal').value);url.hash='compare'
 copyURL(url,'copyStatus')
 }
 $('metric').onchange=drawCharts
 get('./history.json?v=ecf4e4a03424').then(r=>{series=r;drawCharts();refreshReading()}).catch(()=>{$('chart').textContent='Historical file unavailable.'})
}
const sections=['Live animals and animal products','Vegetable products','Fats and oils','Food, drinks and tobacco','Minerals','Chemicals','Plastics and rubber','Hides and leather','Wood and cork','Paper and pulp','Textiles','Footwear and headgear','Stone, ceramics and glass','Precious metals and stones','Base metals','Machinery and electrical goods','Transport equipment','Instruments and clocks','Arms','Miscellaneous manufactures','Art and antiques']
const total=t=>t?.X==null||t?.M==null?null:t.X+t.M
function drawCharts(){
 if(!series||!research)return
 const name=$('partner').value,key=$('metric').value
 const timeline={...series.years,2024:research.trade}
 const sum=y=>total(timeline[y]?.[name])
 let bars=[],caption='Annual goods trade in current US dollars'
 if(['S','C'].includes(key)){
  const groups={}
  for(const [code,t] of Object.entries(series.chapters[name]||{})){
   const i=[5,14,15,24,27,38,40,43,46,49,63,67,70,71,83,85,89,92,93,96,97].findIndex(end=>+code<=end)
   const label=key==='C'?series.labels[code]||'HS '+code:sections[i]||'Other chapters'
   groups[label]=(groups[label]||0)+(t.X??0)+(t.M??0)
  }
  caption='2024 · '+(key==='S'?'Share of two-way goods trade':'Top ten chapters by two-way goods trade in USD')
  bars=Object.entries(groups).sort((a,b)=>b[1]-a[1])
  if(key==='S')bars=bars.map(([n,v])=>[n,100*v/sum(2024)])
  else bars=bars.slice(0,10)
 }else{
  if(key==='G')caption='Change in two-way trade from the prior calendar year'
  bars=Object.keys(timeline).map(y=>[y,key==='G'?(sum(y-1)&&sum(y)!=null?100*(sum(y)/sum(y-1)-1):null):valueOfTrade(timeline[y][name],key)])
 }
 const max=Math.max(1,...bars.map(([,v])=>Math.abs(v)))
 $('chart').innerHTML='<h3>'+htmlSafe(name)+'</h3>'+caption+(bars.some(([,v])=>v!=null)?bars.map(([n,v])=>'<div class=bar><span>'+htmlSafe(n)+'</span><i style="width:'+100*Math.abs(v)/max+'%;'+(v<0?'background:#aa4728':'')+'"></i><strong>'+(v==null?'—':['G','S'].includes(key)?v.toFixed(2)+'%':usd(v))+'</strong></div>').join(''):'<p>No verified observations for this selection.</p>')
 const entry=data.find(r=>area(r[0])===name)
 const y=Number(entry?.[3].match(/^\d+ [A-Z][a-z]+ (\d{4})$/)?.[1])
 const before=sum(y-1),after=sum(y+1)
 $('periods').innerHTML='<h3>Before and after implementation</h3>'+(before&&after!=null?
 'Two-way goods trade · '+(y-1)+' '+usd(before)+' → '+(y+1)+' '+usd(after)+' ('+((after/before-1)*100).toFixed(2)+'%). Agreement effective '+entry[3]+'.':
 'A confirmed start date and both adjacent full calendar years are required.')+'<p>We omit the implementation year. Observed changes alone cannot establish that the agreement caused them.</p>'
}
