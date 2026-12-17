// Four independent landmarks were measured in the 1122 x 1402 source image.
// The hands translate as rigid pieces and the ball follows a gravity-driven arc.
;(() => {
  const section = document.querySelector('#services.map')
  const source = section?.querySelector('.shell > img[src$="/hands.webp"]')
  if (!source || section.querySelector('.handoff-art')) return
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const points = Array.from(section.querySelectorAll('.point'))
  const art = document.createElement('canvas')
  art.className = 'handoff-art'
  art.setAttribute('aria-hidden','true')
  const ctx = art.getContext('2d')
  if (!ctx) return

  const clamp = t => Math.min(1, Math.max(0, t))
  function ease(value, start, end) {
    const t = clamp((value - start) / (end - start))
    return t * t * (3 - 2 * t)
  }
  const sphere = new Path2D()
  sphere.ellipse(561,714,82.5,84,0,0,Math.PI*2)
  // Follow the narrow white gap at the fingertips without crossing the ball.
  const chrome = new Path2D('M0 0H1122V740H670L657 662L600 637L562 602L517 625L498 653L484 676L443 720H0Z')
  const palm = new Path2D('M0 820H696L721 740H1122V1402H0Z')
  function drawHand(path, x, y) {
    ctx.save()
    ctx.translate(x,y)
    ctx.clip(path)
    ctx.drawImage(source,0,0,1122,1402)
    ctx.restore()
  }
  function drawBall(x, y, turn, light) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(turn)
    ctx.translate(-561,-714)
    ctx.clip(sphere)
    ctx.drawImage(source,0,0,1122,1402)
    // Sweep a narrow reflection across the dark band as the sphere turns.
    const pos = 430 + 260*light
    const sheen = ctx.createLinearGradient(pos-28,693,pos+28,716)
    sheen.addColorStop(0,'#fff0')
    sheen.addColorStop(.5,'#ffffff7a')
    sheen.addColorStop(1,'#fff0')
    ctx.fillStyle = sheen
    ctx.fillRect(475,624,172,180)
    ctx.restore()
    const glint = Math.sin(light * Math.PI) ** 6
    if (glint < .01) return
    ctx.save()
    ctx.translate(x+42,y-17)
    ctx.rotate(.36)
    ctx.scale(glint,glint)
    ctx.shadowColor = '#fff'
    ctx.shadowBlur = 10
    ctx.fillStyle = '#fff'
    ctx.fill(new Path2D('M0 -35Q2 -2 26 0Q2 2 0 35Q-2 2 -26 0Q-2 -2 0 -35'))
    ctx.restore()
  }
  function compose(progress, width, height) {
    // Match the original CSS object-fit rules without altering proportions.
    const dpr = Math.min(2, devicePixelRatio)
    const w = Math.round(width*dpr), h = Math.round(height*dpr)
    if (art.width !== w || art.height !== h) { art.width=w; art.height=h }
    const fit = innerWidth <= 1050 ? Math.max : Math.min
    const scale = fit(w/1122,h/1402)
    ctx.setTransform(1,0,0,1,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.setTransform(scale,0,0,scale,(w-1122*scale)/2,(h-1402*scale)/2)

    const reach = ease(progress,0,.38)
    const withdraw = ease(progress,.44,1)
    const release = clamp((progress-.38)/.28)
    const drop = release*release
    const settle = ease(progress,.66,.72)-ease(progress,.72,.84)
    const upperX = 46*(1-reach)+33*withdraw
    const upperY = -166+112*reach-114*withdraw
    const lowerX = -35*(1-reach)-20*withdraw
    const lowerY = 98*(1-reach)+12*settle+65*ease(progress,.76,1)
    const x = release === 0 ? 567+upperX : 567+lowerX*drop
    const y = release === 0 ? 699+upperY : 645+(761+lowerY-645)*drop
    drawHand(chrome,upperX,upperY)
    drawHand(palm,lowerX,lowerY)
    // Soft contact shadow tightens on the curved thumb during the catch.
    ctx.save()
    ctx.translate(570+lowerX,850+lowerY)
    ctx.rotate(-.23)
    ctx.scale(1,.24)
    const shade = ctx.createRadialGradient(0,0,0,0,0,72)
    shade.addColorStop(0,'#0006')
    shade.addColorStop(1,'#0000')
    ctx.globalAlpha = drop
    ctx.fillStyle = shade
    ctx.fillRect(-72,-72,144,144)
    ctx.restore()
    drawBall(x,y,-.12+.33*release,ease(progress,.33,.71))
  }
  let queued = 0
  let active = false
  function update() {
    queued=0
    if (!active || motion.matches || !source.naturalWidth) return
    const frame=source.getBoundingClientRect()
    const vh=innerHeight
    const labelTops=points.map(point => point.getBoundingClientRect().top)
    const center=frame.top+frame.height/2
    const progress=clamp((.95*vh-center)/(.82*vh))
    if(frame.bottom>0 && frame.top<vh && frame.width && frame.height) {
      compose(progress,frame.width,frame.height)
      section.classList.add('handoff-ready')
    }
    points.forEach((point,i)=>{
      const t=(vh-labelTops[i])/vh - (i%2)*.065
      point.style.setProperty('--label-lift',16*(1-ease(t,.04,.34))+'px')
      point.style.setProperty('--copy-lift',21*(1-ease(t,.05,.38))+'px')
      point.style.setProperty('--drawn',100*ease(t,0,.34)+'%')
      point.style.setProperty('--leader',.25+.75*ease(t,.14,.42))
      point.style.setProperty('--turn',90*(1-ease(t,.13,.4))+'deg')
    })
  }
  function schedule() {
    if(active && !queued && !motion.matches) queued=requestAnimationFrame(update)
  }
  source.after(art)
  if (!source.complete) source.addEventListener('load',schedule,{once:true})
  const observer=new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting
    schedule()
  },{rootMargin:'100px'})
  observer.observe(section)
  new ResizeObserver(schedule).observe(source)
  motion.addEventListener('change',schedule)
  addEventListener('resize',schedule)
  addEventListener('scroll',schedule,{passive:true})
})()
