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
