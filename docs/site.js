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
  activePhoto.setAttribute('aria-pressed', 'false')
  activePhoto = null
  backdrop.hidden = true
}
function offset(center, size, limit) {
  if (size >= limit) return 0
  const margin = size / 2 + 6
  return Math.max(margin - center, Math.min(0, limit - margin - center))
}
document.querySelectorAll('.photo').forEach(photo => {
  photo.onclick = () => {
    if (activePhoto === photo) return resetPhoto()
    resetPhoto()
    const r = photo.getBoundingClientRect()
    const scale = Math.max(1.12, Math.min(1.85, (innerWidth-12)/r.width, (innerHeight-12)/r.height))
    photo.style.setProperty('--zoom', scale)
    photo.style.setProperty('--dx', offset(r.x+r.width/2, r.width*scale, innerWidth)+'px')
    photo.style.setProperty('--dy', offset(r.y+r.height/2, r.height*scale, innerHeight)+'px')
    activePhoto = photo
    backdrop.hidden = false
    photo.setAttribute('aria-pressed', 'true')
  }
})
backdrop.onclick = resetPhoto
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key === 'Tab') resetPhoto()
})
window.addEventListener('resize', resetPhoto)
window.addEventListener('scroll', resetPhoto, {passive:true})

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
