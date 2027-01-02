// Public Apps Script web app for the original Google Form.
const registrationEndpoint = 'https://script.google.com/macros/s/AKfycbwq4oOEZR7gKUP40oXGgZ1PQQlvWJTvKz4SV7NulCiVcd_5DpzL6PWiRYSBzjz_0LquDg/exec'
connectClasses(registrationEndpoint)

function connectClasses(endpoint) {
  window.kaiCustomForm=Boolean(endpoint)
  const cards = document.querySelector('.class-info')
  const register = document.querySelector('.register')
  register.hidden=true
  const month=document.createElement('div')
  month.className='schedule-month'
  cards.before(month)
  const signup = document.querySelector('#signup')
  const iframe = signup.querySelector('iframe')
  const panel = document.createElement('section')
  panel.className='registration'
  panel.hidden=true
  iframe.before(panel)
  const lang=()=>document.documentElement.lang
  const local=(en,zh,ko)=>lang()==='zh-Hant'?zh:lang()==='ko'?ko:en
  const element=(tag,text,cls)=>{
    const node=document.createElement(tag)
    if(text!=null) node.textContent=text
    if(cls) node.className=cls
    return node
  }
  const closedText=()=>local('Registration is closed.','目前暫停報名。','지금은 신청을 받지 않습니다.')
  const emptyText=()=>local('New classes coming soon.','新課程即將公布。','새로운 수업이 곧 공개됩니다.')
  const changeText=()=>local('The form has changed. Reload before submitting.','報名資訊已更新，請重新整理後再填寫。','신청 정보가 변경되었습니다. 새로고침 후 다시 작성해 주세요.')
  iframe.hidden=Boolean(endpoint)
  panel.hidden=!endpoint
  panel.textContent=local('Loading…','載入中…','불러오는 중…')
  let model, dirty=false, sent=false, busy=false, loading=false
  function date(c){
    const d=new Date(c.start+28800000)
    const weekday=d.getUTCDay(),m=d.getUTCMonth()+1,n=d.getUTCDate()
    return local(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Taipei',month:'short',day:'numeric',weekday:'short'}).format(new Date(c.start)),m+'/'+n+'（'+'日一二三四五六'[weekday]+'）',m+'월 '+n+'일('+'일월화수목금토'[weekday]+')')
  }
  const fee=c=>{
    const m=c.fee.replace(/[,，](?=\d{3})/g,'').match(/^(?:NT)?\$(\d+)\s*[／/]堂(?:[，,]\s*雙人團報\s*\$(\d+)\s*[／/]兩人)?$/)
    if(!m||lang()==='zh-Hant')return c.fee
    const price=n=>'NT$'+Number(n).toLocaleString('en-US')
    return local(price(m[1])+' per class'+(m[2]?' · '+price(m[2])+' for two':''),'', '1회 '+price(m[1])+(m[2]?' · 2인 '+price(m[2]):''))
  }
  function announcement(data){
    const text=(data.announcement||'').trim()
    const versions={}
    const parts=text.split(/^(EN|ZH|KO)[:：]/gmi)
    for(let i=1;i<parts.length;i+=2)versions[parts[i].toUpperCase()]=parts[i+1].trim()
    return local(versions.EN,versions.ZH,versions.KO)||versions.EN||versions.ZH||versions.KO||text||emptyText()
  }
  function drawCards(data=model){
    cards.replaceChildren()
    month.textContent=''
    register.hidden=data.closed || !data.classes.length
    if(register.hidden){
      if(!dirty&&!sent){
        panel.hidden=false
        iframe.hidden=true
        panel.replaceChildren(element('p',announcement(data),'notice'))
      }
      cards.append(element('p',announcement(data),'notice'))
      return
    }
    const visible=data.classes.slice(0,2)
    const format=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'Asia/Taipei'})
    month.textContent=[...new Set(visible.map(c=>format.format(c.start)))].join(' – ')
    for(const c of visible){
      const card=element('article'), when=element('div',null,'when')
      const day=new Date(c.start+28800000)
      const weekday=day.getUTCDay()
      const label=[day.getUTCMonth()+1,day.getUTCDate()].map(n=>String(n).padStart(2,'0')).join(' / ')
      const time=element('time',label+'　'+local(['SUN','MON','TUE','WED','THU','FRI','SAT'][weekday],'日一二三四五六'[weekday],'일월화수목금토'[weekday]))
      time.dateTime=new Date(c.start).toISOString()
      when.append(time,element('span',c.time))
      const link=element(c.handle?'a':'span',c.handle?'@'+c.handle:'')
      if(c.handle){
        link.href='https://www.instagram.com/'+encodeURIComponent(c.handle)+'/'
        link.target='_blank'
        link.rel='noopener'
      }
      const studio=element('div',c.venue)
      if(c.handle)studio.append(link)
      const details=element('div',null,'studio')
      details.append(studio)
      if(c.sold)details.append(element('span',local('Sold out','已額滿','마감'),'sold'))
      card.append(when,element('h2',c.name),details,element('address',c.address),element('div',fee(c),'price'))
      cards.append(card)
    }
  }
  // Paint the public schedule independently of Google's slower form request.
  let snapshot, reading=false, readAt=0, nativeFallback=false, syncedAt=0
  function redraw(){
    if(!model && snapshot)drawCards({...snapshot,classes:snapshot.classes.filter(c=>c.start>Date.now())})
  }
  async function refresh(){
    if(reading||document.hidden)return
    redraw()
    if(Date.now()-readAt<900000)return
    reading=true
    try{
      const result=await fetch('class-feed.json',{cache:'no-cache'})
      if(!result.ok)throw Error()
      const data=await result.json()
      if(!Array.isArray(data.classes))throw Error()
      if(data.announcement!=null && !dirty && !busy && !sent && !model?.classes?.some(c=>c.start>Date.now())){
        model=undefined
        nativeFallback=false
      }
      snapshot=data
      readAt=Date.now()
      redraw()
      if(!register.hidden && nativeFallback){
        panel.hidden=true
        iframe.hidden=false
        if(!iframe.src)iframe.src=iframe.dataset.src
      }
    }catch{
      if(!model&&!snapshot)register.hidden=false
      if(!model&&!snapshot)cards.replaceChildren(element('p',local('Check the form for upcoming classes.','請至報名表查看近期課程。','신청서에서 일정을 확인해 주세요.'),'notice'))
    }finally{reading=false}
  }
  document.addEventListener('languagechange-kai',redraw)
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('hashchange',refresh)
  setInterval(refresh,60000)
  refresh()
  if(!endpoint)return
  const labels={
    '你的名字':['Name','이름'], '聯絡方式':['Contact','연락처'], '報名課程':['Choose your classes','수업 선택'],
    '匯款資訊':['Payment reference','송금 정보'], '有其他想說的話嗎? 🤔':['Anything else?','추가로 전할 말씀'],
    '你的名字或是綽號':['Name or nickname','이름 또는 닉네임'],
    'Email 地址或是 Instagram 帳號':['Email or Instagram handle','이메일 또는 인스타그램 계정']
  }
  function translated(text){
    const entry=labels[text.trim()]
    return entry?local(entry[0],text,entry[1]):text
  }
  function render(){
    drawCards()
    if(dirty||busy||sent||register.hidden)return
    panel.replaceChildren()
    iframe.hidden=true
    panel.hidden=false
    if(!model.classes.some(c=>!c.sold)){
      panel.append(element('p',closedText()))
      return
    }
    const form=element('form')
    form.method='post'
    const intro=element('p',model.description)
    const start=model.description.search(/^(?:📌[ \t]*)?提醒事項/m)
    if(start>=0)intro.replaceChildren(model.description.slice(0,start),element('span',model.description.slice(start),'reminder'))
    form.append(element('h2',model.title),intro)
    const trap=element('input')
    trap.name='website'
    trap.hidden=true
    trap.autocomplete='off'
    form.append(trap)
    for(const field of model.items){
      if(field.type==='SECTION_HEADER'){
        form.append(element('p',[field.title,field.help].filter(Boolean).join('\n'),'payment'))
        continue
      }
      const group=element('fieldset')
      group.append(element('legend',translated(field.title)+(field.required?' *':'')))
      if(field.help) group.append(element('p',translated(field.help)))
      if(field.type==='CHECKBOX'||field.type==='MULTIPLE_CHOICE'){
        for(const value of field.options){
          const label=element('label'), input=element('input')
          input.type=field.type==='CHECKBOX'?'checkbox':'radio'
          input.name=field.id
          input.value=value
          const c=field.id===model.classId && model.classes.find(c=>c.value===value)
          const details=element('span',value)
          if(c)details.replaceChildren(element('strong',c.name,'course-name'),'\n'+[date(c)+' · '+c.time,c.venue,fee(c)].join('\n'))
          label.append(input,details)
          group.append(label)
        }
        if(field.required){
          const first=group.querySelector('input')
          first.required=true
          group.onchange=()=>{first.required=!group.querySelector(':checked')}
        }
      }else{
        const input=element(field.type==='LIST'?'select':field.type==='PARAGRAPH_TEXT'?'textarea':'input')
        input.name=field.id
        input.required=field.required
        if(field.type==='TEXT' && /^email$/i.test(field.title.trim())){
          input.type='email'
          input.autocomplete='email'
        }
        input.maxLength=4000
        input.setAttribute('aria-label',translated(field.title))
        if(field.type==='LIST'){
          input.append(new Option('—',''))
          for(const value of field.options)input.append(new Option(value,value))
        }
        group.append(input)
      }
      form.append(group)
    }
    const submit=element('button',local('Submit','送出報名','신청하기'))
    const status=element('p')
    status.setAttribute('role','status')
    form.append(submit,status)
    panel.append(form)
    const id=crypto.randomUUID()
    form.oninput=()=>{dirty=true}
    form.onsubmit=async e=>{
      e.preventDefault()
      if(busy||sent||trap.value)return
      const answers={}, data=new FormData(form)
      for(const q of model.items){
        answers[q.id]=data.getAll(q.id).filter(value=>value.trim())
        if(q.required&&!answers[q.id].some(v=>v.trim())){
          status.textContent=translated(q.title)+' *'
          form.elements.namedItem(q.id)?.focus?.()
          return
        }
      }
      busy=true
      submit.disabled=true
      status.textContent=local('Submitting…','傳送中…','전송 중…')
      const payload=JSON.stringify({answers,id,version:model.version,website:trap.value})
      try{
        const result=await request({method:'POST',body:payload})
        if(result.ok===true){
          sent=true
          panel.replaceChildren(element('p',local('Response received. Please complete payment as instructed.','已收到報名資料，請依照說明完成付款。','신청서가 접수되었습니다. 안내에 따라 결제를 완료해 주세요.')))
          window.scrollTo(0,0)
        }else if(result.error==='changed')status.textContent=changeText()
        else if(['busy','invalid'].includes(result.error)){
          status.textContent=local('Not sent. Check your answers and retry.','尚未送出，請確認資料後再試。','전송되지 않았습니다. 내용을 확인하고 다시 시도해 주세요.')
          submit.disabled=false
        }else throw Error()
      }catch{
        status.textContent=local('Receipt unconfirmed. Contact Kai before submitting again.','無法確認是否送達，請先聯絡 Kai，避免重複報名。','접수 여부를 확인할 수 없습니다. 다시 신청하기 전에 Kai에게 문의해 주세요.')
      }finally{busy=false}
    }
  }
  async function request(options={}){
    const response=await fetch(endpoint,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(30000),...options})
    if(!response.ok)throw Error()
    return response.json()
  }
  async function sync(){
    if(!['#classes','#signup'].includes(location.hash)||document.hidden||busy||loading||nativeFallback||Date.now()-syncedAt<60000)return
    loading=true
    try{
      const fresh=await request()
      if(!fresh.closed && (!fresh.version||!Array.isArray(fresh.classes)))throw Error()
      syncedAt=Date.now()
      if(busy)return
      if(dirty||sent){
        if(!sent&&fresh.version!==model.version){
          panel.querySelector('button').disabled=true
          panel.querySelector('[role=status]').textContent=changeText()
        }
        model=fresh
        drawCards()
        return
      }
      if(!model||fresh.version!==model.version||panel.hidden){
        model=fresh
        render()
      }
    }catch{
      if(!dirty&&!sent){
        if(snapshot && register.hidden)return
        if(!snapshot)register.hidden=false
        nativeFallback=true
        panel.hidden=true
        iframe.hidden=false
        if(!iframe.src)iframe.src=iframe.dataset.src
        if(!snapshot&&!model)cards.replaceChildren(element('p',local('Check the registration form for current availability.','請至報名表查看最新課程。','신청서에서 최신 일정을 확인해 주세요.'),'notice'))
      }
    }finally{loading=false}
  }
  window.addEventListener('hashchange',sync)
  window.addEventListener('pageshow',sync)
  document.addEventListener('visibilitychange',sync)
  window.addEventListener('focus',sync)
  document.addEventListener('languagechange-kai',()=>{
    if(model&&!panel.hidden)render()
  })
  setInterval(sync,60000)
  sync()
}
