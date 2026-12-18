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

if(one('.intro,.process-film,.studio-walk')){
  const cinema=one('.cinema')
  const film=cinema?.querySelector('video')
  const previews=all('.teaser,.office video,.process-film video,.studio-walk video')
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
    const area=video.closest('.monitor,.office,.process-film,.studio-walk')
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
  const tour=one('.voice-tour')
  const teamVideo=one('.agent-view video')
  const clips=all('template[data-voice]')
  const toggle=one('.tour-toggle',tour)
  const caption=one('.tour-caption',tour)
  function captionTour(){
    const index=Math.min(clips.length-1,Math.floor(teamVideo.currentTime/6.5))
    const line=clips[index].content.textContent
    if(caption.textContent!==line)caption.textContent=line
  }
  captionTour()
  teamVideo.addEventListener('timeupdate',captionTour)
  toggle.onclick=()=>{
    teamVideo.muted=!teamVideo.muted
    if(!teamVideo.muted){
      teamVideo.currentTime=0
      teamVideo.dataset.paused=''
      teamVideo.dataset.requested='yes'
      teamVideo.play().catch(()=>{teamVideo.muted=true;toggle.textContent='Sound on'})
    }
    toggle.textContent=teamVideo.muted?'Sound on':'Mute'
  }
  const flow=one('.workflow'),player=one('.demo-player')
  function playWorkflow(){
    if(!flow.open){player.pause();return}
    if(!reduce.matches)player.play().catch(()=>{})
  }
  flow.addEventListener('toggle',playWorkflow)
  function demo(){
    const selected=Number(picker.value)
    const template=all('.demo')[selected]
    if(player.getAttribute('src')!==template.dataset.filmSrc){
      player.src=template.dataset.filmSrc
      player.setAttribute('aria-label',picker.selectedOptions[0].textContent+' workflow example')
      playWorkflow()
    }
    const content=template.content.cloneNode(true)
    one('#agent-info').replaceChildren(content.firstElementChild)
    one('.log').replaceChildren(content.lastElementChild)
  }
  picker.onchange=demo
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
    const words=search.value.toLowerCase().trim().split(/[^a-z0-9]+/).filter(Boolean)
    all('.directory-group').forEach(group=>{
      all('.offering',group).forEach(row=>row.hidden=!words.every(word=>row.textContent.toLowerCase().includes(word)))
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
    monitor.style.setProperty('--yaw',(-17+8*bound((h-m.top)/h))+'deg')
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

// Draw dot screens at the card's current width, preserving image detail on high DPI phones.
for(const art of all('.story-art')){
  if(one('.guide-demo,.guide-cover',art))continue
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
        case '11':
          // Two decisions from the same request
          brush.lineWidth=3
          brush.stroke(new Path2D('M-21 0H-10Q0 0 0 -12V-20Q0 -29 12 -29H25M-10 0Q0 0 0 12V20Q0 29 12 29H25'))
          brush.beginPath();brush.roundRect(-59,-19,39,38,10);brush.stroke()
          for(const x of [-49,-40,-31])circle(x,0,2.5,true)
          circle(39,-29,15);circle(39,29,15)
          brush.stroke(new Path2D('M39 -37V-29L45 -26M31 29L37 35L47 23'))
          break
        case '12':
          brush.stroke(new Path2D('M-46 27V-31H-6L8 -17V27ZM-6 -31V-17H8M-35 -7H-6M-35 4H-18M-35 15H-22M-36 -41H-1L16 -24'))
          brush.fill(new Path2D('M31 -36Q34 -12 54 -10Q34 -7 31 14Q28 -7 8 -10Q28 -12 31 -36'))
          brush.stroke(new Path2D('M-10 33Q-5 15 10 16H41Q54 17 54 29Q54 41 40 41H4L-11 49Z'))
          break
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


// Let the light follow a pointer without moving the text or intercepting taps.
for(const surface of all('.intro,.pixel,.mast')){
  let frame=0
  surface.addEventListener('pointermove',event=>{
    if(reduce.matches||event.pointerType==='touch'||frame)return
    frame=requestAnimationFrame(()=>{
      const bounds=surface.getBoundingClientRect()
      surface.style.setProperty('--light-x',100*(event.clientX-bounds.left)/bounds.width+'%')
      surface.style.setProperty('--light-y',100*(event.clientY-bounds.top)/bounds.height+'%')
      frame=0
    })
  },{passive:true})
}
const signature=one('.pixel')
if(signature)new IntersectionObserver(([entry])=>{
  signature.classList.toggle('lit',entry.isIntersecting)
},{threshold:.25}).observe(signature)

if(matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce.matches){
  const light=document.createElement('div')
  light.className='weave-light'
  light.setAttribute('aria-hidden','true')
  document.body.prepend(light)
  let frame=0
  document.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||frame)return
    frame=requestAnimationFrame(()=>{
      const rect=document.body.getBoundingClientRect()
      const x=Math.round(event.clientX)-72
      const y=Math.round(event.clientY)-72
      light.style.transform='translate('+x+'px,'+y+'px)'
      light.style.backgroundPosition=(rect.left+rect.width/2-x-9)%18+'px '+(rect.top+rect.height/2-y-9)%18+'px'
      light.classList.add('active')
      frame=0
    })
  },{passive:true})
  function fadeLight(){
    cancelAnimationFrame(frame)
    frame=0
    light.classList.remove('active')
  }
  document.addEventListener('pointerleave',fadeLight)
  window.addEventListener('scroll',fadeLight,{passive:true})
  window.addEventListener('blur',fadeLight)
}
