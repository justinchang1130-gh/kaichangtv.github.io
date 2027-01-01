const $ = selector => document.querySelector(selector)
const upcoming = events.filter(e => Date.parse(e.start)>Date.now())
if(upcoming.length) $('#schedule').replaceChildren()
for(const e of upcoming){
  const p = document.createElement('p')
  p.textContent = e.title+' · '+new Date(e.start).toLocaleString('en-US',{timeZone:'Asia/Taipei'})+' Taipei time · '+e.details+' '
  if(e.full) p.append('Sold out')
  else if(/^https:\/\/(forms\.gle\/|docs\.google\.com\/forms\/)/.test(e.form)){
    const a=document.createElement('a')
    a.href=e.form
    a.textContent='Register on Google Forms ↗'
    p.append(a)
  } else p.append('Registration closed')
  $('#schedule').append(p)
}
