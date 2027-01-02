document.querySelectorAll('dialog').forEach(d => {
  d.querySelector('button').onclick = () => d.close()
  d.onclick = e => { if(e.target===d) d.close() }
})
// GitHub Pages has no form backend. Never indicate successful delivery.
const draft = document.querySelector('#draft')
document.querySelector('form').onsubmit = e => {
  e.preventDefault()
  const field = draft.querySelector('textarea')
  field.value = [...e.target.querySelectorAll('input,textarea')].map(f=>f.value).join('\n')
  draft.showModal()
  field.select()
}

const backdrop = document.querySelector('#blur')
let activePhoto
function resetPhoto() {
  if (!activePhoto) return
  if (activePhoto === clipButton) {
    clip.pause()
    clip.load()
  }
  activePhoto.setAttribute('aria-pressed', 'false')
  activePhoto.style.height = ""
  activePhoto.classList.remove('touch-zoom')
  activePhoto = null
  backdrop.replaceChildren()
  backdrop.hidden = true
}
function offset(center, size, limit) {
  if (size >= limit) return 0
  const margin = size / 2 + 6
  return Math.max(margin - center, Math.min(0, limit - margin - center))
}
document.querySelectorAll('.photo, .clip').forEach(photo => {
  photo.onclick = () => {
    if (activePhoto === photo) return resetPhoto()
    resetPhoto()
    const r = photo.getBoundingClientRect()
    if (photo === clipButton) {
      const frame = clip.getBoundingClientRect()
      const width = Math.min(innerWidth-12, (innerHeight-12)*16/9, Math.max(frame.width*2.25, innerWidth*.75))
      photo.style.height=r.height+'px'
      for(const [key,value] of Object.entries({x:(innerWidth-width)/2,y:(innerHeight-width*9/16)/2,w:width,h:width*9/16,dx:0,dy:0}))
        photo.style.setProperty('--'+key,value+'px')
      photo.style.setProperty('--zoom',1)
      photo.style.setProperty('--start-x',frame.x+frame.width/2-innerWidth/2+'px')
      photo.style.setProperty('--start-y',frame.y+frame.height/2-innerHeight/2+'px')
      photo.style.setProperty('--start-scale',frame.width/width)
    } else if (navigator.maxTouchPoints || matchMedia('(max-width:768px), (any-pointer:coarse)').matches) {
      // Keep the thumbnail in its grid. Safari can clip fixed children of scrolling rows.
      const img = photo.querySelector('img')
      const frame = img.getBoundingClientRect()
      const enlarged = img.cloneNode()
      enlarged.loading = 'eager'
      enlarged.alt = ''
      function fit() {
        if (!enlarged.naturalWidth) return
        const ratio = enlarged.naturalWidth / enlarged.naturalHeight
        const width = Math.min(innerWidth - 24, (innerHeight - 32) * ratio)
        enlarged.style.width = width+'px'
        enlarged.style.setProperty('--start-x',frame.x+frame.width/2-innerWidth/2+'px')
        enlarged.style.setProperty('--start-y',frame.y+frame.height/2-innerHeight/2+'px')
        enlarged.style.setProperty('--start-scale',Math.min(frame.width/width,frame.height*ratio/width))
      }
      enlarged.onload = fit
      fit()
      photo.classList.add('touch-zoom')
      backdrop.replaceChildren(enlarged)
    } else {
      const scale = Math.min(1.85, (innerWidth-12)/r.width, (innerHeight-12)/r.height)
      photo.style.setProperty('--zoom', scale)
      photo.style.setProperty('--dx', offset(r.x+r.width/2, r.width*scale, innerWidth)+'px')
      photo.style.setProperty('--dy', offset(r.y+r.height/2, r.height*scale, innerHeight)+'px')
      if(photo.closest('.strip')){
        const img=photo.querySelector('img, video').getBoundingClientRect()
        photo.style.height=r.height+'px'
        for (const [key,value] of Object.entries({x:img.x,y:img.y,w:img.width,h:img.height})) photo.style.setProperty('--'+key,value+'px')
      }
    }
    activePhoto = photo
    backdrop.hidden = false
    photo.setAttribute('aria-pressed', 'true')
    if (photo === clipButton) clip.play().catch(() => { if (clip.paused) resetPhoto() })
  }
})
backdrop.onclick = resetPhoto
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key === 'Tab') resetPhoto()
})
window.addEventListener('resize', resetPhoto)
window.addEventListener('scroll', resetPhoto, {passive:true})

const clipButton = document.querySelector('.clip')
const clip = clipButton?.querySelector('video')
if (clip) clip.onended = resetPhoto
document.querySelectorAll('.rail').forEach(rail=>{
  const strip=rail.querySelector('.strip'), button=rail.querySelector('.expand')
  const reverse=!!rail.closest('.gallery')
  function update(){
    if(!strip.clientWidth) return
    const end=Math.abs(strip.scrollLeft)>=(strip.scrollWidth-strip.clientWidth)/2
    const left=reverse!==end
    button.classList.toggle('prev',left)
    button.classList.toggle('next',!left)
    button.dataset.back=String(end)
    const lang=document.documentElement.lang
    button.setAttribute('aria-label',end?({'zh-Hant':'返回','ko':'이전'}[lang]||'Back'):button.dataset.more)
  }
  function localize(){button.dataset.more=button.getAttribute('aria-label');update()}
  localize()
  document.addEventListener('languagechange-kai',localize)
  button.onclick=()=>{
    resetPhoto()
    strip.scrollTo({left:button.dataset.back==='true'?0:(reverse?-1:1)*strip.scrollWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  strip.addEventListener('scroll',()=>{
    resetPhoto()
    update()
  },{passive:true})
  new ResizeObserver(update).observe(strip)
})

// Leave the iframe mounted between visits to preserve unfinished responses.
const portfolioView = document.querySelector('#portfolio-view')
const classView = document.querySelector('#classes')
const signupView = document.querySelector('#signup')
const formFrame = signupView.querySelector('iframe')
const contactView = document.querySelector('#contact')
function switchView() {
  const signup = location.hash === '#signup'
  const overview = location.hash === '#classes'
  const contact = location.hash === '#contact'
  contactView.hidden = !contact
  portfolioView.hidden = signup || overview || contact
  classView.hidden = !overview
  signupView.hidden = !signup
  document.querySelectorAll('.tabs > a').forEach(link => {
    if (link.hash === (contact ? '#contact' : portfolioView.hidden ? '#classes' : '#home')) link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  })
  if (portfolioView.hidden) resetPhoto()
  for (const view of [portfolioView,classView]) {
    const video = view.querySelector('video')
    if (view.hidden) video.pause()
    else video.play().catch(() => {})
  }
  if (signup && !window.kaiCustomForm && !formFrame.src) formFrame.src = formFrame.dataset.src
  if (contact || signup || overview || location.hash === '#home') window.scrollTo(0,0)
}
window.addEventListener('hashchange',switchView)
switchView()

function shadeNav(){document.querySelector('.tabs').classList.toggle('scrolled',scrollY>30)}
addEventListener('scroll',shadeNav,{passive:true})
shadeNav()
