'use strict'
const one = (s,root=document)=>root.querySelector(s)
const all = (s,root=document)=>Array.from(root.querySelectorAll(s))
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const menu = one('.toggle')
const mast = one('.mast')
function toggleMenu(open){
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open?'Close menu':'Menu')
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true')
one('#sections').onclick=()=>toggleMenu(false)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){
    toggleMenu(false)
    menu.focus()
  }
})
matchMedia('(min-width:911px)').onchange=()=>toggleMenu(false)
const localTime=Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit'})
function updateClock(){one('.legal time').textContent=localTime.format(new Date())}
updateClock()
setInterval(updateClock,30000)

const lightAreas=all('main .light,.enquiry,.ed-white')
const story=one('.read')
if(story && !reduce.matches){
  const words=story.textContent.split(' ')
  story.replaceChildren()
  words.forEach(word=>{
    const span=document.createElement('span')
    span.textContent=word+' '
    story.append(span)
  })
}
let queued=false
function scrollEffects(){
  queued=false
  const y=mast.offsetHeight/2
  mast.classList.toggle('white',lightAreas.some(el=>{
    const box=el.getBoundingClientRect()
    return box.top<y && box.bottom>y
  }))
  if(story && !reduce.matches){
    const bounds=story.getBoundingClientRect()
    const progress=(innerHeight*.94-bounds.top)/(bounds.height+innerHeight*.32)
    Array.from(story.children).forEach((el,index)=>{
      el.style.color=index<progress*story.children.length?'#fff':'#777'
    })
  }
}
function scheduleUpdate(){
  if(!queued){queued=true;requestAnimationFrame(scrollEffects)}
}
addEventListener('scroll',scheduleUpdate,{passive:true})
addEventListener('resize',scheduleUpdate)
addEventListener('load',scheduleUpdate)
scrollEffects()

if(one('.intro,.process-film')){
  const cinema=one('.cinema')
  const film=cinema?.querySelector('video')
  const previews=all('.teaser,.office video,.process-film video')
  function sync(video){
    const permitted=video.dataset.requested || (!reduce.matches && !navigator.connection?.saveData)
    if(video.dataset.visible && !cinema?.open && !document.hidden && !video.dataset.paused && permitted){
      video.play().catch(()=>{})
    }else video.pause()
  }
  const observe=new IntersectionObserver(entries=>entries.forEach(e=>{
    e.target.dataset.visible=e.intersectionRatio>.12?'yes':''
    sync(e.target)
  }),{threshold:[0,.12]})
  for(const video of previews){
    const area=video.closest('.monitor,.office,.process-film')
    const button=one('.pause',area)
    function playback(){
      button.classList.toggle('playing',!video.paused)
      button.setAttribute('aria-label',video.paused?'Play animation':'Pause animation')
    }
    video.onplay=video.onpause=playback
    let hide
    function reveal(){
      button.classList.add('visible')
      clearTimeout(hide)
      hide=setTimeout(()=>button.classList.remove('visible'),1800)
    }
    area.addEventListener('pointermove',reveal,{passive:true})
    area.addEventListener('pointerdown',reveal,{passive:true})
    area.addEventListener('pointerleave',()=>button.classList.remove('visible'))
    button.onclick=()=>{
      video.dataset.paused=video.paused?'':'yes'
      video.dataset.requested=video.paused?'yes':''
      sync(video)
    }
    observe.observe(video)
  }
  document.addEventListener('visibilitychange',()=>previews.forEach(sync))
  reduce.onchange=()=>previews.forEach(sync)
  if(cinema){
  for(const button of all('[data-film]'))button.onclick=()=>{
    cinema.showModal()
    previews.forEach(sync)
    if(film.readyState)film.currentTime=0
    film.play().catch(()=>{})
  }
  one('button',cinema).onclick=()=>cinema.close()
  cinema.onclick=e=>{if(e.target===cinema)cinema.close()}
  cinema.onclose=()=>{film.pause();previews.forEach(sync)}
  }
}
if(one('#agent')){
  const picker=one('#agent')
  const desks=all('[data-desk]')
  desks.forEach(button=>button.onclick=()=>{
    picker.value=button.dataset.desk
    demo()
  })
  function demo(){
    const selected=Number(picker.value)
    const desk=[0,1,1,3,3,6,6,3,3,6,6,6,0][selected]
    one('.office').dataset.role=desk
    one('.office video').setAttribute('aria-label',picker.selectedOptions[0].textContent+' assistant at work')
    desks.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.desk===picker.value)))
    const content=all('.demo')[picker.selectedIndex].content.cloneNode(true)
    one('#agent-info').replaceChildren(content.firstElementChild)
    one('.log').replaceChildren(content.lastElementChild)
  }
  picker.onchange=demo
  one('.replay').onclick=demo
  demo()
  const ranges=all('.sliders input')
  function calculate(){
    const [people,hours,rate]=ranges.map((el,i)=>{
      all('.sliders output')[i].value=el.value
      return Number(el.value)
    })
    const saved=Math.round(people*hours*52/12*.7)
    all('.savings b').forEach((b,i)=>b.textContent=(i?saved*rate:saved).toLocaleString('en-US'))
    one('#estimate').href='https://wa.me/971565919456?text='+encodeURIComponent('Hi WAWZN, can we discuss automating tasks for '+people+' people? Our estimate is '+saved+' hours per month.')
  }
  ranges.forEach(input=>input.oninput=calculate)
  calculate()
}
const search=one('.filters input')
if(search){
  function filter(){
    const value=search.value.toLowerCase().trim()
    all('.directory-group').forEach(group=>{
      all('.offering',group).forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(value))
      group.hidden=!one('.offering:not([hidden])',group)
    })
    one('.no-results').hidden=!!one('.directory-group:not([hidden])')
  }
  search.oninput=filter
  all('.filters a').forEach(a=>a.onclick=()=>{search.value='';filter()})
  filter()
}

// Travel along a shallow arc, then settle onto the service links.
// Each element stays keyboard accessible throughout the movement.
const shots=all('.mosaic .shot')
const ribbon=one('.mosaic')
const monitor=one('.monitor')
const route=one('.ed-route')
const method=one('.milestones')
const steps=all('.milestones>div')
let pending=false
function compose(){
  pending=false
  if(reduce.matches){
    shots.forEach(shot=>shot.style.removeProperty('transform'))
    monitor?.style.removeProperty('--yaw')
    method?.style.removeProperty('--progress')
    steps.forEach(step=>step.classList.remove('waiting'))
    if(story)all('span',story).forEach(span=>span.style.removeProperty('color'))
    return
  }
  const bound=v=>Math.min(1,Math.max(0,v))
  const h=innerHeight
  if(ribbon){
    const top=ribbon.getBoundingClientRect().top
    const compact=innerWidth<=740
    if(!compact){
      const sequence=method.getBoundingClientRect()
      const progress=bound((h*.87-sequence.top)/(.46*h))
      method.style.setProperty('--progress',progress)
      steps.forEach((step,i)=>step.classList.toggle('waiting',progress<i/steps.length))
    }
    const start=bound((top/h-.48)/.55)
    shots.forEach((shot,i)=>{
      const d=2.5-i
      const p=start*start
      const x=compact?0:d*4*p
      const y=(compact?80:140)*p*(1.5-Math.cos(d))
      const z=compact?0:-120*p*d*d
      shot.style.transform=p?'translate3d('+x+'vw,'+y+'px,'+z+'px) rotateY('+(compact?d*8*p:d*20*p)+'deg)':''
    })
    const m=monitor.getBoundingClientRect()
    monitor.style.setProperty('--yaw',(-18+21*bound((h-m.top)/h))+'deg')
  }
  if(route){
    const box=route.getBoundingClientRect()
    route.style.setProperty('--read',bound((h*.54-box.top)/box.height))
    all('li',route).forEach(li=>li.classList.toggle('visited',li.getBoundingClientRect().top<h*.5))
  }
}
function scrollScene(){
  if(!pending){pending=true;requestAnimationFrame(compose)}
}
if(ribbon||route){
  reduce.addEventListener('change',scrollScene)
  addEventListener('scroll',scrollScene,{passive:true})
  addEventListener('resize',scrollScene)
  addEventListener('load',scrollScene)
  compose()
}

// The five tool signals converge on a stack of projected WAWZN outlines.
const field=one('.signal-field')
if(field && window.Path2D){
  const canvas=one('canvas',field),ctx=canvas.getContext('2d')
  const mark=new Path2D(one('svg path',field).getAttribute('d'))
  const hues=['#cbcbcb','#b2b2b2','#d4d4d4','#cccccc','#cccccc']
  let active=false,frame=0
  function drawField(){
    frame=0
    const {width:w,height:h,top}=field.getBoundingClientRect()
    const d=Math.min(devicePixelRatio,2,2400/w)
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d)
      canvas.height=Math.round(h*d)
    }
    const p=reduce.matches ? .5 : Math.min(1,Math.max(0,(innerHeight-top)/(innerHeight+h)))
    const a=(p-.5)*4.7, intensity=Math.sin(Math.PI*p)**4
    const size=Math.min(h*.55,w*.32),s=size/51
    ctx.setTransform(d,0,0,d,w*d/2,h*d/2)
    ctx.clearRect(-w/2,-h/2,w,h)
    ctx.globalCompositeOperation='lighter'
    for(const side of [-1,1]){
      ctx.save()
      ctx.scale(side,1)
      for(let i=0;i<5;i++){
        const y=(i-2)*h*.128, color=hues[i]
        const gradient=ctx.createLinearGradient(0,0,w/2,0)
        gradient.addColorStop(0,'#fff0')
        gradient.addColorStop(.26,'#fff')
        gradient.addColorStop(.55,color)
        gradient.addColorStop(1,color+'00')
        ctx.strokeStyle=gradient
        for(let j=-4;j<=4;j++){
          ctx.beginPath()
          ctx.moveTo(0,0)
          ctx.bezierCurveTo(w*.19,0,w*.27,y*1.8+h*.08*Math.sin(i+6*p)+j*h*.01,w*.51,y*.6)
          ctx.globalAlpha=j===0?.32+.4*intensity:.08
          ctx.lineWidth=j===0?1.5:.7
          ctx.stroke()
          if(!j){
            ctx.globalAlpha=.09*intensity
            ctx.lineWidth=h*.045
            ctx.stroke()
            ctx.globalAlpha=.9
            ctx.lineWidth=2
            ctx.setLineDash([w*.014,w*.54])
            ctx.lineDashOffset=w*(p*.75+i*.135)
            ctx.stroke()
            ctx.setLineDash([])
          }
        }
      }
      ctx.restore()
    }
    ctx.globalCompositeOperation='source-over'
    ctx.globalAlpha=1
    const halo=ctx.createRadialGradient(0,0,0,0,0,size*.96)
    halo.addColorStop(0,'#090909')
    halo.addColorStop(.43,'#090909eb')
    halo.addColorStop(1,'#09090900')
    ctx.fillStyle=halo
    ctx.fillRect(-size,-size,2*size,2*size)
    for(let i=18;i>=0;i--){
      ctx.save()
      const depth=(9-i)*s*(1.2+Math.abs(a)*.85)
      ctx.translate(depth*Math.sin(a),-depth*.16)
      ctx.transform(s*Math.cos(a),s*.18*Math.sin(a),0,s,0,0)
      ctx.translate(-25.5,-23)
      ctx.strokeStyle=i===0?'#fff':'#e4e4e4'
      ctx.lineWidth=.32
      ctx.globalAlpha=i===0?1:.16+i*.018
      if(!i){
        const silver=ctx.createLinearGradient(0,0,15,46)
        silver.addColorStop(0,'#777')
        silver.addColorStop(.25,'#fff')
        silver.addColorStop(.49,'#a2a2a2')
        silver.addColorStop(.8,'#fff')
        silver.addColorStop(1,'#676767')
        ctx.fillStyle=silver
        ctx.fill(mark)
      }
      if(i)ctx.stroke(mark)
      ctx.restore()
    }
    canvas.classList.add('ready')
  }
  function redraw(){if(active&&!frame)frame=requestAnimationFrame(drawField)}
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;redraw()}).observe(field)
  window.addEventListener('scroll',()=>{if(!reduce.matches)redraw()},{passive:true})
  window.addEventListener('resize',redraw)
  reduce.addEventListener('change',redraw)
}
// Draw dot screens at the card's current width, preserving image detail on high DPI phones.
for(const art of all('.story-art')){
  const img=one('img',art)
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  const sample=document.createElement('canvas')
  const brush=sample.getContext('2d',{willReadFrequently:true})
  if(!ctx||!brush)continue
  function printDots(){
    if(img&&!img.naturalWidth)return
    const w=art.clientWidth,h=art.clientHeight
    if(!w||!h)return
    const d=Math.min(devicePixelRatio,2),step=Math.max(3.2,w/134)
    canvas.width=w*d;canvas.height=h*d
    const cols=sample.width=Math.ceil(w/step),rows=sample.height=Math.ceil(h/step)
    brush.fillStyle='white';brush.fillRect(0,0,cols,rows)
    if(img){
      const scale=Math.min(cols*.91/img.naturalWidth,rows*.89/img.naturalHeight)
      const x=img.naturalWidth*scale,y=img.naturalHeight*scale
      brush.imageSmoothingQuality='high'
      brush.drawImage(img,(cols-x)/2,(rows-y)/2,x,y)
    }else{
      const size=Math.min(cols,rows)/123
      brush.translate(cols/2,rows/2);brush.scale(size,size)
      brush.strokeStyle=brush.fillStyle='black';brush.lineWidth=4;brush.lineCap='round'
      function circle(x,y,r,solid=false){
        brush.beginPath();brush.arc(x,y,r,0,Math.PI*2);solid?brush.fill():brush.stroke()
      }
      switch(art.dataset.cover){
        case '6':
          brush.translate(-9,5)
          brush.stroke(new Path2D('M-37 38L-31 18A37 37 0 1 1 -15 32Z'))
          brush.fill(new Path2D('M-20 -16Q-18 -23 -12 -21L-6 -10Q-5 -8 -11 -4Q-5 7 6 10L11 4L21 9Q23 18 14 20Q-14 19 -20 -16'))
          brush.fillStyle='white';brush.beginPath();brush.roundRect(10,-46,51,30,13);brush.fill();brush.stroke()
          brush.fillStyle='black'
          for(const x of [24,35,46])circle(x,-31,3,true)
          break
        case '5':
          for(let i=2;i>=0;i--){
            brush.save();brush.rotate((i-1)*.17);brush.translate(3-i*4,7-i*6)
            brush.fillStyle='white';brush.beginPath();brush.roundRect(-42,-27,84,54,6);brush.fill();brush.stroke();brush.restore()
          }
          brush.rotate(-.17);brush.translate(3,7);circle(-21,-6,8,true)
          brush.fill(new Path2D('M-34 14Q-33 -4 -21 2Q-9 -4 -8 14Z'))
          brush.stroke(new Path2D('M0 -9H32M0 0H24M0 9H16'))
          break
        case '2':
          for(let r of [36,25,14])circle(-7,3,r)
          brush.fill(new Path2D('M-7 3L8 43L15 26L31 21Z'))
          brush.lineWidth=6;brush.stroke(new Path2D('M-7 3L31 -35'))
          brush.fill(new Path2D('M16 -19V-32L31 -46V-35H45L31 -21Z'))
      }
    }
    const pixels=brush.getImageData(0,0,cols,rows).data
    ctx.scale(d,d);ctx.fillStyle='#e4e4e4';ctx.beginPath()
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const ink=1-pixels[(y*cols+x)*4]/255
      if(ink<.025)continue
      const r=step*.46*Math.pow(ink,.55),px=(x+.5)*w/cols,py=(y+.5)*h/rows
      ctx.moveTo(px+r,py);ctx.arc(px,py,r,0,Math.PI*2)
    }
    ctx.fill()
    if(img)img.style.visibility='hidden'
    if(!canvas.isConnected)art.append(canvas)
  }
  if(img)img.addEventListener('load',printDots)
  new ResizeObserver(printDots).observe(art)
}
const rail=one('.story-rail')
if(rail){
  const [prev,next]=all('.browse button')
  function edges(){
    prev.disabled=rail.scrollLeft<2
    next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2
  }
  for(const button of [prev,next])button.onclick=()=>{
    const stride=rail.children[1].offsetLeft-rail.children[0].offsetLeft
    rail.scrollBy({left:button===next?stride:-stride,behavior:reduce.matches?'instant':'smooth'})
  }
  rail.addEventListener('scroll',edges,{passive:true})
  new ResizeObserver(edges).observe(rail)
}

if(!reduce.matches && one(".laptop-screen")){
addEventListener("scroll",()=>{const e=document.querySelector(".laptop-screen");if(!e)return;const r=e.getBoundingClientRect();let p=Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight*.85)));let x=1-Math.pow(1-p,3);e.style.transform=`rotateX(${18-x*18}deg) scale(${.98+x*.02})`},{passive:true})
}
