const viewer = document.querySelector('#viewer')
const links = [...document.querySelectorAll('main a[href$=".jpg"]')]
let index = 0
function show(n) {
  index = (n + links.length) % links.length
  const img = viewer.querySelector('img')
  img.src = links[index].href
  img.alt = links[index].firstElementChild.alt
}
links.forEach((link,n) => link.onclick = e => {
  e.preventDefault()
  show(n)
  viewer.showModal()
})
viewer.querySelector('[aria-label=Next]').onclick = () => show(index+1)
viewer.querySelector('[aria-label=Previous]').onclick = () => show(index-1)
viewer.onkeydown = e => {
  if(e.key==='ArrowRight') show(index+1)
  if(e.key==='ArrowLeft') show(index-1)
}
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
