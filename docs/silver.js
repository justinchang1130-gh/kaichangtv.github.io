// Keep the heading as static, accessible text. Only the reflected light changes.
;document.querySelectorAll('#home h1, .class-banner h1').forEach(title => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const canvas = document.createElement('canvas')
  const light = document.createElement('canvas')
  light.width = 144
  light.height = 16
  const ctx = canvas.getContext('2d')
  const paint = light.getContext('2d')
  if (!ctx || !paint || !window.IntersectionObserver || !window.ResizeObserver || !('letterSpacing' in ctx)) return
  canvas.setAttribute('aria-hidden','true')
  title.append(canvas)
  const pixels = paint.createImageData(light.width,light.height)
  const {sin,cos,PI} = Math
  let visible = false, frame = 0, span, vertical

  function resize() {
    const {width,height} = title.getBoundingClientRect()
    if (!width || !height) return
    const style = getComputedStyle(title)
    const scale = Math.min(devicePixelRatio,3)
    canvas.width = Math.round(width*scale)
    canvas.height = Math.round(height*scale)
    ctx.scale(scale,scale)
    ctx.font = style.fontWeight+' '+style.fontSize+' '+style.fontFamily
    ctx.letterSpacing = style.letterSpacing
    ctx.textAlign = 'center'
    const text = title.textContent.trim().toUpperCase()
    const metrics = ctx.measureText(text)
    ctx.fillText(text,width/2,(height+metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2)
    ctx.globalCompositeOperation = 'source-in'
    span = Math.max(1.07,Math.min(1.34,width/840))
    vertical = height/parseFloat(style.fontSize)*.6
    update()
  }

  function draw(now) {
    const t = now*PI/4000
    for (let x=0;x<light.width;x++) {
      const u=((x+.5)/light.width-.5)*span+.5
      const p=7*u-2*t+.35*sin(t+2*u)
      for (let y=0;y<light.height;y++) {
        const v=((y+.5)/light.height-.5)*vertical
        const q=p+v*.92+.55*sin(8*u-t+v*1.4)+.22*sin(13*u-3*t-v)
        const shade=(.5+.5*cos(q))**2*.85+.15*(.5+.5*sin(2*q+t))
        const i=4*(y*light.width+x)
        pixels.data[i]=255-82*shade
        pixels.data[i+1]=255-65*shade
        pixels.data[i+2]=255-48*shade
        pixels.data[i+3]=255
      }
    }
    paint.putImageData(pixels,0,0)
    ctx.setTransform(1,0,0,1,0,0)
    ctx.drawImage(light,0,0,canvas.width,canvas.height)
    title.classList.add('flowing')
    frame=requestAnimationFrame(draw)
  }

  function update() {
    cancelAnimationFrame(frame)
    title.classList.remove('flowing')
    if (visible && span && !motion.matches && !document.hidden) draw(performance.now())
  }
  new ResizeObserver(resize).observe(title)
  new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; update() }).observe(title)
  motion.addEventListener('change',update)
  document.addEventListener('visibilitychange',update)
})
