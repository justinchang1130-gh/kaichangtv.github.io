// Add to the SAME form-bound Apps Script project as Registration.gs.
// Run enableReceipts once as the owner. No web app redeployment required.
function enableReceipts(){
  const f=source_()
  if(FormApp.getActiveForm().getId()!==f.getId())throw Error('Wrong form')
  const p=PropertiesService.getScriptProperties()
  const model=describe_(f)
  const contact=model.items.find(i=>i.id==='1759384841'&&i.type==='TEXT'&&['聯絡方式','Email'].includes(i.title.trim()))
  if(!contact)throw Error('Check contact question')
  const email=f.getItemById(Number(contact.id)).asTextItem()
  const ig=model.items.filter(i=>i.title.trim()==='Instagram')
  if(ig.length>1||ig.some(i=>i.type!=='TEXT'))throw Error('Check Instagram question')
  const instagram=ig.length?f.getItemById(Number(ig[0].id)).asTextItem():f.addTextItem().setTitle('Instagram')
  instagram.setRequired(false)
  if(instagram.getIndex()!==email.getIndex()+1)f.moveItem(instagram.getIndex(),email.getIndex()+1)
  email.setTitle('Email').setHelpText('').setRequired(true).setValidation(FormApp.createTextValidation().requireTextIsEmail().build())
  if(!p.getProperty('receiptState'))p.setProperty('receiptState',JSON.stringify({since:Date.now(),ids:[]}))
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='sendReceipts'))
    ScriptApp.newTrigger('sendReceipts').timeBased().everyMinutes(5).create()
}
function sendReceipts(){
  const lock=LockService.getScriptLock()
  if(!lock.tryLock(1000))return
  try{
    const p=PropertiesService.getScriptProperties()
    const state=JSON.parse(p.getProperty('receiptState')||'null')
    if(!state)return
    const f=source_()
    const responses=f.getResponses(new Date(state.since-1)).sort((a,b)=>a.getTimestamp()-b.getTimestamp())

    for(const r of responses){
      const time=r.getTimestamp().getTime()
      if(time<state.since||time===state.since&&state.ids.includes(r.getId()))continue
      const answers=r.getItemResponses()
      const email=answers.find(a=>String(a.getItem().getId())==='1759384841')
      const to=email?String(email.getResponse()).trim():''
      const course=answers.find(a=>String(a.getItem().getId())==='141211475')
      const choices=course?course.getResponse():[]

      if(to.length<=220&&/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(to)&&Array.isArray(choices)&&choices.length){
        if(MailApp.getRemainingDailyQuota()<1)throw Error('Mail quota exhausted')
        MailApp.sendEmail({to,name:'Kai Chang Choreography',subject:'KAI CHANG CHOREOGRAPHY｜已收到您的報名',
          body:['您好，','感謝您報名 Kai 的課程！','',...choices,'','我們已收到您的報名資料，款項尚待核對。這封信僅確認收到報名資料。','','See you in class!','KAI CHANG','https://kaichangtv.com/#classes'].join('\n')})

      }
      if(time!==state.since)state.ids=[]
      state.since=time
      state.ids.push(r.getId())
      p.setProperty('receiptState',JSON.stringify(state))
    }
  } finally {lock.releaseLock()}
}
