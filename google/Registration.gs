// Install in the existing Google Form's Apps Script editor. Run setup once as owner.
// No respondent data, editor links, or spreadsheet IDs are returned to the website.
const PUBLIC_FORM = '1FAIpQLScKdyqu-d5ihx4f0EkrKUoF_3q4E_qMX0h6HHVKtVDE7oxZbw'
function setup() {
  const f = FormApp.getActiveForm()
  if (!f || !f.getPublishedUrl().includes(PUBLIC_FORM)) throw Error('Open Apps Script from Kai’s original form.')
  if (f.getDestinationType() !== FormApp.DestinationType.SPREADSHEET) throw Error('Link the existing response Sheet first.')
  const model = describe_(f)
  PropertiesService.getScriptProperties().setProperties({formId:f.getId(), destination:f.getDestinationId()})
  console.log('Linked. Upcoming classes: '+model.classes.length)
}
function source_() {
  const config = PropertiesService.getScriptProperties()
  const f = FormApp.openById(config.getProperty('formId'))
  if (!f.getDestinationId() || f.getDestinationId() !== config.getProperty('destination')) throw Error('Destination changed')
  return f
}
function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON)
}
function doGet() {
  try { return json_(describe_(source_())) }
  catch (_) { return json_({error:'unavailable'}) }
}
// Accept 1/9 (六) 1800-2000 HEELS or an explicit 2027/1/9 date.
// Interpret yearless dates in the nearest year and require the weekday to match.
function parseDate_(text, now) {
  const m = text.replace(/\s+/g,' ').trim().match(/^(?:✅\s*)?(?:(\d{4})\/)?(\d{1,2})\/(\d{1,2})\s*[(（]([日一二三四五六天])[)）]\s*(\d{1,2}):?(\d{2})\s*[-–—~～]\s*(\d{1,2}):?(\d{2})\s+(.+)$/)
  if (!m) return null
  const [,year,month,day,weekday,h,min,endH,endMin,title] = m
  if (+h>23 || +min>59 || +endH>23 || +endMin>59) return null
  const y = new Date(now+28800000).getUTCFullYear()
  const start = (year ? [+year] : [y-1,y,y+1]).map(n=>Date.UTC(n,month-1,+day,h-8,+min)).sort((a,b)=>Math.abs(a-now)-Math.abs(b-now))[0]
  const local = new Date(start+28800000)
  if (local.getUTCMonth()!==month-1 || local.getUTCDate()!==+day || '日一二三四五六'[local.getUTCDay()]!==weekday.replace('天','日')) throw Error('Check date')
  const sold = /已額滿|額滿|sold out/i.test(title)
  const name = title.replace(/[\[【(（]?\s*(?:已?額滿|sold out)\s*[\]】)）]?/ig,'').trim()
  return {start,name,sold,time:h.padStart(2,'0')+':'+min+'–'+endH.padStart(2,'0')+':'+endMin,key:start+'|'+endH+endMin+'|'+name.toLowerCase().replace(/\s/g,'')}
}
function schedule_(notes,choices,now) {
  const options = choices.map(value=>({value,date:parseDate_(value,now)}))
  const classes = []
  for (const section of notes.split(/(?=✅)/)) {
    const lines=section.split(/\r?\n/).map(line=>line.trim()).filter(Boolean)
    const date=parseDate_(lines[0]||'',now)
    if (!date || date.start<=now) continue
    const venue=lines.find(line=>/^地點\s*[:：]/.test(line))
    const fee=lines.find(line=>/^費用\s*[:：]/.test(line))
    if (!venue || !fee || !lines[lines.indexOf(venue)+1]) throw Error('Missing details')
    const handle=(venue.match(/@([\w.]+)/)||[])[1]||''
    const choice=options.find(o=>o.date && o.date.key===date.key && !o.date.sold)
    classes.push({start:date.start,name:date.name,time:date.time,sold:date.sold||!choice,listed:date.sold,
      value:!date.sold&&choice?choice.value:'',handle,
      venue:venue.replace(/^地點\s*[:：]/,'').split(/[(（]Instagram/i)[0].trim(),
      address:lines[lines.indexOf(venue)+1],fee:fee.replace(/^費用\s*[:：]/,'').trim()})
  }
  if (!notes.includes('✅')) throw Error('Check class format')
  return classes.sort((a,b)=>a.start-b.start)
}
function describe_(form) {
  if (!form.isAcceptingResponses() || (form.supportsAdvancedResponderPermissions && form.supportsAdvancedResponderPermissions() && !form.isPublished())) return {closed:true}
  if (form.collectsEmail() || form.hasLimitOneResponsePerUser() || form.isQuiz()) throw Error('Use native form')
  const items=form.getItems().map(item=>{
    const type=String(item.getType())
    const method={TEXT:'asTextItem',PARAGRAPH_TEXT:'asParagraphTextItem',CHECKBOX:'asCheckboxItem',MULTIPLE_CHOICE:'asMultipleChoiceItem',LIST:'asListItem',SECTION_HEADER:'asSectionHeaderItem'}[type]
    if (!method) throw Error('Use native form')
    const field=item[method]()
    if (field.hasOtherOption && field.hasOtherOption()) throw Error('Use native form')
    return {id:String(item.getId()),type,title:item.getTitle()||'',help:item.getHelpText()||'',
      required:field.isRequired?field.isRequired():false,options:field.getChoices?field.getChoices().map(c=>c.getValue()):[]}
  })
  const question=items.find(i=>i.type==='CHECKBOX'&&i.options.some(v=>/\d+\/\d+/.test(v)))
  if(!question) throw Error('Missing classes')
  const notes=items.filter(i=>i.type==='SECTION_HEADER'&&/地點/.test(i.title+i.help))
  const classes=schedule_(notes.map(i=>i.title+'\n'+i.help).join('\n'),question.options,Date.now())
  question.options=classes.filter(c=>!c.sold).map(c=>c.value)
  question.required=true
  const data={title:form.getTitle(),description:form.getDescription(),items:items.filter(i=>!notes.includes(i)),classes,classId:question.id}
  data.version=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(data)))
  return data
}
function doPost(e) {
  const lock=LockService.getScriptLock()
  if(!lock.tryLock(7000)) return json_({error:'busy'})
  try {
    if(e.postData.length>40000) return json_({error:'invalid'})
    const {version,answers,id,website}=JSON.parse(e.postData.contents)
    if(website || !/^[a-f0-9-]{36}$/.test(id) || !answers) return json_({error:'invalid'})
    const cache=CacheService.getScriptCache()
    if(cache.get(id)==='sent') return json_({ok:true})
    const f=source_(), data=describe_(f)
    if(data.closed||!version||version!==data.version) return json_({error:'changed'})
    const response=f.createResponse()
    for(const q of data.items) {
      if(q.type==='SECTION_HEADER') continue
      const values=answers[q.id]||[]
      if(!Array.isArray(values)||values.some(v=>typeof v!=='string'||!v.trim()||v.length>4000)) return json_({error:'invalid'})
      if(!values.length&&!q.required) continue
      if(!values.length || (q.type!=='CHECKBOX'&&values.length!==1) || new Set(values).size!==values.length) return json_({error:'invalid'})
      if(q.options.length || q.id===data.classId) {
        if(values.some(v=>!q.options.includes(v))) return json_({error:'changed'})
      }
      const item=f.getItemById(Number(q.id))
      const method={TEXT:'asTextItem',PARAGRAPH_TEXT:'asParagraphTextItem',CHECKBOX:'asCheckboxItem',MULTIPLE_CHOICE:'asMultipleChoiceItem',LIST:'asListItem'}[q.type]
      response.withItemResponse(item[method]().createResponse(q.type==='CHECKBOX'?values:values[0]))
    }
    if(!response.submit().getId()) throw Error('Submission not confirmed')
    cache.put(id,'sent',21600)
    return json_({ok:true})
  } catch (_) { return json_({error:'unconfirmed'}) }
  finally { lock.releaseLock() }
}
