const $ = selector => document.querySelector(selector)
function toggleMenu(open) {
  $('#menu').setAttribute('aria-expanded',open)
  $('nav').classList.toggle('open',open)
}
$('#menu').onclick = () => toggleMenu(!$('nav').classList.contains('open'))
$('header').addEventListener('click', e => { if(e.target.closest('a')) toggleMenu(false) })
const slides = [[0,'Kai Chang seated in black leather'],[3,'Kai in white against burgundy'],[8,'Kai performing under amber lights']]
let slide = 0
document.querySelectorAll('.controls button').forEach((button,i) => button.onclick = () => {
  slide = (slide + (i ? 1 : -1) + slides.length) % slides.length
  $('.hero').src = 'assets/'+slides[slide][0]+'.jpg'
  $('.hero').alt = slides[slide][1]
  $('.hero').classList.toggle('portrait',slide!==0)
  $('output').textContent = '0'+(slide+1)
})
const sets = [[5,3,2,4,6,1],[10,7,8,9,11],[12,13,14,15]]
const filters = document.querySelectorAll('#filters button')
const modal = $('dialog')
filters.forEach((filter,i) => filter.onclick = () => {
  filters.forEach(b => b.setAttribute('aria-pressed',b===filter))
  $('#gallery').replaceChildren(...sets[i].map((id,n) => {
    const b = document.createElement('button')
    const img = new Image()
    img.loading = 'lazy'
    img.src = 'assets/'+id+'.jpg'
    img.alt = 'Kai Chang — '+filter.textContent+' '+(n+1)
    b.append(img)
    b.onclick = () => {
      $('dialog img').src = img.src
      $('dialog img').alt = img.alt
      modal.showModal()
    }
    return b
  }))
})
filters[0].click()
modal.onclick = () => modal.close()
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
