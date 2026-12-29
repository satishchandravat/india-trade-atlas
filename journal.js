// Journal entries use plain text. Only lines beginning with ## become headings.
const journalSlug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const guideURL=n=>'?read=guide-'+journalSlug(n)+'#journal'
let writing=[],guides=[],readingLimit=6,journalReady=false
const escapeText=v=>htmlSafe(v).replaceAll('"','&quot;')
function articleBody(body){
 return body.split(/\n\s*\n/).map(p=>p.startsWith('## ')?'<h4>'+htmlSafe(p.slice(3))+'</h4>':'<p>'+htmlSafe(p).replaceAll('\n','<br>')+'</p>').join('')
}
function articleText(post){
 const links=post.sources.filter(s=>/^https:\/\//.test(s)).map(s=>'<li><a href="'+escapeText(s)+'">'+htmlSafe(s)+'</a></li>')
 return '<small>'+post.kind+'</small><h3>'+htmlSafe(post.title)+'</h3><div class="byline">'+htmlSafe(post.author)+' · '+htmlSafe(post.date)+'</div>'+articleBody(post.body)+
 (links.length?'<h4>Sources</h4><ul>'+links.join('')+'</ul>':'')
}
function guideText(item){
 const {partner:n,row}=item
 const [,type,date,start,ref,note]=row
 const a=area(n),pair=research?.trade[a],sum=total(pair),past=total(series?.years[2019]?.[a])
 const heading=group(n)?'Regional guide':'Country guide'
 let html='<small>'+heading+' · '+region(n)+'</small><h3>'+htmlSafe(item.title)+'</h3><div class="byline">Compiled from the Atlas register and UN Comtrade</div>'
 html+='<h4>The agreement</h4><p>India and '+n+' signed the '+htmlSafe(types[type]||type)+' on '+date+'. '+
 (start==='Pending'?'The register lists the agreement as awaiting implementation.':start.includes('unverified')?'The agreement is in force. The start date remains unverified.':start.includes('renewal')?'The register records a renewal on '+start.split(' (')[0]+'.':'The recorded start date is '+start.replace(/^From /,'')+'.')+' '+htmlSafe(note||'')+'</p>'
 if(!a){
  html+='<h4>Reading a regional agreement</h4><p>This entry covers a group of economies. A member may also have a separate bilateral agreement with India. Check the product schedule and origin requirements under the agreement you intend to use. The Atlas does not add national figures together to estimate a bloc total.</p>'
  if(n.endsWith('(EU)'))html+='<p><a href="#brief">Read the EU sector guide</a> · <a href="#documents">Browse the agreement chapters</a></p>'
 }else if(sum!=null){
  const balance=pair.X-pair.M
  html+='<h4>What moved between the two economies?</h4><p>In 2024, India exported '+usd(pair.X)+' worth of goods to '+n+' and imported '+usd(pair.M)+'. Together, the two flows amounted to <strong>'+usd(sum)+'</strong>. '+(balance===0?'The flows were equal.':(balance>0?'Exports exceeded imports':'Imports exceeded exports')+' by '+usd(Math.abs(balance))+'.')+'</p>'
  const chapters=series?.chapters[a]
  if(chapters){
   for(const f of ['X','M']){
    const top=Object.entries(chapters).filter(([,v])=>v[f]>0).sort((a,b)=>b[1][f]-a[1][f]).slice(0,3)
    if(top.length)html+='<h4>Leading Indian '+(f==='X'?'exports':'imports')+'</h4><ol>'+top.map(([code,v])=>'<li>'+htmlSafe(series.labels[code]||'HS '+code)+' · <b>'+usd(v[f])+'</b></li>').join('')+'</ol>'
   }
  }
  if(past>0)html+='<h4>How trade changed</h4><p>In 2019, two-way goods trade was '+usd(past)+'. The change to 2024 was '+((sum/past-1)*100).toFixed(1)+'% in current US dollars. This comparison excludes services and does not isolate the effect of the agreement. Prices, exchange rates and demand can all change the value of trade.</p>'
 }else html+='<p>Comparable goods figures are unavailable.</p>'
 return html+'<h4>Check the evidence</h4><p><a href="'+escapeText(refs[ref][1])+'">Official agreement record</a> · <a href="https://comtradeplus.un.org/">UN Comtrade</a> · <a href="#method">Methods</a></p><p><a href="?profile='+encodeURIComponent(n)+'#tracker">Explore '+n+' on the map</a></p>'
}
function readingLink(p){
 return '<a class="readingLink" data-guide href="?read='+encodeURIComponent(p.id)+'#journal"><span>'+p.kind+(p.date?' · '+htmlSafe(p.date):' · '+region(p.partner))+'</span><strong>'+htmlSafe(p.title)+'</strong><b aria-hidden="true">↗</b></a>'
}
function listWriting(){
 const term=$('writingSearch').value.trim().toLowerCase()
 const result=[...writing,...guides].filter(p=>(!$('genre').value||p.kind===$('genre').value)&&(!$('writingPartner').value||p.partner===$('writingPartner').value)&&[p.title,p.body,p.partner,p.author,p.row?.[1]].join(' ').toLowerCase().includes(term))
 $('readingCount').textContent=result.length?result.length+' '+(result.length===1?'entry':'entries'):'No matches. Try another partner or clear your search.'
 $('readingList').innerHTML=result.slice(0,readingLimit).map(readingLink).join('')
 $('moreWriting').hidden=result.length<=readingLimit
}
function refreshReading(){
 if(!journalReady)return
 const id=params().get('read')
 const post=[...writing,...guides].find(p=>p.id===id)
 $('shelf').hidden=!!post
 $('reader').hidden=!post
 if(!post){listWriting();return}
 const related=post.partner?[...writing,...guides].filter(x=>x!==post&&x.partner===post.partner):[]
 $('reader').innerHTML='<div class="actions"><a data-guide href="?read=#journal">← All writing</a><button id="copyArticle">Copy link</button><span id="articleStatus" role="status"></span></div><article>'+(post.row?guideText(post):articleText(post))+'</article>'+(related.length?'<h3>Further reading</h3>'+related.map(readingLink).join(''):'')
 $('copyArticle').onclick=()=>copyURL(new URL('?read='+encodeURIComponent(id)+'#journal',location.href),'articleStatus')
}
async function startJournal(){
 guides=data.map(row=>({row,id:'guide-'+journalSlug(row[0]),partner:row[0],title:'India and '+row[0],kind:'Guide'}))
 for(const partner of data.map(r=>r[0]).sort())$('writingPartner').add(new Option(partner,partner))
 for(const id of ['genre','writingPartner','writingSearch'])$(id).oninput=()=>{readingLimit=6;listWriting()}
 $('moreWriting').onclick=()=>{readingLimit+=6;listWriting()}
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[data-guide]')
  if(!link||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button)return
  e.preventDefault()
  const url=new URL(location.href),id=new URL(link.href).searchParams.get('read')
  if(id)url.searchParams.set('read',id)
  else url.searchParams.delete('read')
  url.hash='journal'
  history.pushState(null,'',url)
  refreshReading()
  $('journalTitle').tabIndex=-1
  $('journalTitle').focus({preventScroll:true})
  $('journal').scrollIntoView()
 })
 addEventListener('popstate',refreshReading)
 try{writing=await get('./writing.json?v=7512619408ff')}catch{
  $('journalTitle').insertAdjacentHTML('afterend','<p>Articles are unavailable. Country guides are still available.</p>')
 }
 journalReady=true
 refreshReading()
 if(location.hash==='#journal')$('journal').scrollIntoView()
 if(['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&writing.length){
  setupStudio()
  if(location.hash==='#studio'){$('studio').querySelector('details').open=true;$('studio').scrollIntoView()}
 }
}
function setupStudio(){
 const key='atlas-journal-draft'
 $('studio').innerHTML=`<details><summary>Write a piece · local preview only</summary>
 <p>One draft is saved in this browser. Download a copy before changing devices. Downloads do not publish anything.</p>
 <form id="compose">
 <div class="readingTools"><label>Format<select name="kind"><option>Article</option><option>Thought</option></select></label><label>Country or bloc<select name="partner"><option value="">General</option></select></label><label>Date<input required type="date" name="date"></label></div>
 <label>Headline<input name="title" required maxlength="180"></label>
 <label>Byline<input name="author" required></label>
 <label>Text · separate paragraphs with blank lines and start headings with ##<textarea name="body" rows="12" required></textarea></label>
 <label>Source links · one HTTPS URL per line<textarea name="sources" rows="3"></textarea></label>
 <div class="actions"><button type="submit">Preview</button><button type="button" id="downloadDraft">Download writing.json</button></div>
 <p id="saveNote" role="status"></p></form><article id="proof"></article></details>`
 const form=$('compose')
 for(const n of data.map(r=>r[0]).sort())form.elements.partner.add(new Option(n,n))
 form.elements.date.value=new Date().toLocaleDateString('sv-SE')
 try{
  const draft=JSON.parse(localStorage.getItem(key)||'{}')
  for(const el of form.elements)if(el.name&&typeof draft[el.name]==='string')el.value=draft[el.name]
 }catch{$('saveNote').textContent='Browser draft storage unavailable.'}
 form.oninput=()=>{
  $('proof').replaceChildren()
  try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(new FormData(form))));$('saveNote').textContent='Draft saved in this browser.'}
  catch{$('saveNote').textContent='Draft not saved. Download a copy.'}
 }
 function preview(){
  if(!form.reportValidity())return
  const draft=Object.fromEntries(new FormData(form))
  if(!draft.title.trim()||!draft.author.trim()||!draft.body.trim()){$('saveNote').textContent='Enter a headline, byline and text.';return}
  draft.sources=draft.sources.split('\n').map(s=>s.trim()).filter(Boolean)
  if(draft.sources.some(s=>!URL.canParse(s)||!s.startsWith('https://'))){$('saveNote').textContent='Check your HTTPS links.';return}
  draft.id='post-'+(journalSlug(draft.title)||draft.date)
  if(writing.some(p=>p.id===draft.id))draft.id+='-'+Date.now()
  $('proof').innerHTML=articleText(draft)
  return draft
 }
 form.onsubmit=e=>{e.preventDefault();if(preview())$('proof').scrollIntoView()}
 $('downloadDraft').onclick=()=>{
  const draft=preview()
  if(!draft)return
  const a=document.createElement('a')
  a.download='writing.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify([draft,...writing],null,2)],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  $('saveNote').textContent='Download includes this piece and the current collection. Review it before replacing the site file.'
 }
}
