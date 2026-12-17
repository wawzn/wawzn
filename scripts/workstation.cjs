const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('node:fs')
const base='dist/edition/media/'
GlobalFonts.registerFromPath('dist/edition/geist.woff2','Geist')
const W=1672,H=940,F=24,seconds=15
const screen=createCanvas(1100,690),c=screen.getContext('2d')
const scene=createCanvas(W,H),ctx=scene.getContext('2d')
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>1-(1-clamp(x))**4
const {cos,sin,PI}=Math
const pi=PI*2, white='#fafafa', grey='#b0b0b0'
function rect(x,y,w,h,r,color){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function type(text,x,y,size,col=white,weight=500,align='left'){
  c.font=weight+' '+size+'px Geist, Arial';c.fillStyle=col
  c.textAlign=align;c.letterSpacing=-size*.04+'px';c.fillText(text,x,y)
}
function dot(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi);c.fill()
}
function line(x,y,u,v,col='#555',w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function orb(x,y,r,t){
  const light=c.createRadialGradient(x,y,0,x,y,r*1.54)
  light.addColorStop(0,'#aaa3');light.addColorStop(.66,'#ddd2');light.addColorStop(1,'#fff0')
  rect(x-2*r,y-2*r,4*r,4*r,0,light)
  // A sound-responsive surface, sampled as luminous points in 3D.
  for(let i=1;i<48;i++){
    const a=i*Math.PI/48
    c.beginPath()
    for(let j=0;j<108;j++){
      const b=pi*j/108+t*.84+.1*cos(a*4+t*2)
      const R=r*(1+.07*cos(4*a+3*t)+.09*sin(b*3+a*5-t*1.9)*sin(a))
      const xx=R*sin(a)*cos(b),yy=R*cos(a),zz=R*sin(a)*sin(b)
      const k=1/(1-zz/(r*5)),s=(1.25+zz/r)*k
      const px=x+(xx*.86-yy*.51)*k,py=y+(yy*.86+xx*.51)*k
      c.moveTo(px+s,py);c.arc(px,py,s,0,pi)
    }
    c.fillStyle=i%6===0?'#fff':'#ebebeb';c.fill()
  }
}
function panel(t,start,content){
  const k=ease((t-start)/.65)
  if(k===0)return
  c.save();c.translate(0,55*(1-k));c.globalAlpha=k;content();c.restore()
}
function title(page){
  type('WAWZN',52,69,34,white,700)
  ;['AI agent','Bookings','CRM'].forEach((s,i)=>type(s,405+i*168,67,25,page===i?white:'#999'))
  dot(995,57,18,'#444');dot(995,57,8,white)
  line(52,103,1048,103,'#454545')
}
function agent(t){
  title(0)
  orb(759,364,189,t)
  type('Sales assistant',58,206,28,grey)
  type('AI agent',56,289,78,white,550)
  const incoming=t>=1.3
  rect(59,326,incoming?336:262,53,26,'#282828')
  dot(85,353,7,white)
  type(incoming?'Website enquiry':'Online 24/7',107,363,29)
  for(let i=0;i<68;i++){
    const h=5+(16+14*sin(t*4+i*.2))*(.5+.5*cos(i*1.82+t*3))**2
    rect(60+i*6,470-h,3,h*2,1,'#ececec')
  }
  panel(t,1.25,()=>{
    rect(56,531,680,94,25,'#eee')
    type('Can I book a visit tomorrow?',84,591,39,'#111',530)
  })
}
function book(t){
  title(1)
  type('Book a visit',56,215,68)
  type('Tomorrow',57,284,33,grey)
  for(let i=0;i<3;i++){
    const active=i===1&&t>1.28
    rect(56+334*i,334,310,105,22,active?'#f7f7f7':'#2a2a2a')
    type(['9:00 AM','11:00 AM','4:00 PM'][i],211+334*i,402,39,active?'#121212':white,520,'center')
  }
  panel(t,1.6,()=>{
    rect(56,482,978,132,25,'#222')
    dot(125,548,35,'#eee')
    line(109,546,122,559,'#111',5);line(122,559,143,536,'#111',5)
    type('Booking confirmed',187,543,39)
    type('Reminder scheduled',187,582,26,grey)
  })
  const p=ease(t/1.4)
  c.save();c.translate(925-360*p,570-173*p);c.beginPath()
  c.moveTo(0,0);c.lineTo(7,51);c.lineTo(18,38);c.lineTo(30,60);c.lineTo(41,54);c.lineTo(29,32);c.lineTo(47,29);c.closePath()
  c.fillStyle='white';c.fill();c.strokeStyle='#111';c.lineWidth=3;c.stroke();c.restore()
}
function crm(t){
  title(2)
  type('Sales pipeline',55,202,63)
  rect(57,246,570,360,22,'#1b1b1b')
  type('Bookings',86,306,32,grey)
  type('28',86,388,74)
  for(let i=0;i<4;i++)line(86,419+i*48,590,419+i*48,'#444')
  c.save();c.beginPath();c.rect(75,310,540*(.26+.74*ease(t/2)),270);c.clip()
  c.beginPath();c.moveTo(86,547);c.bezierCurveTo(166,561,175,452,239,469)
  c.bezierCurveTo(321,497,345,394,422,411);c.bezierCurveTo(504,431,513,344,588,338)
  c.lineWidth=5;c.strokeStyle='white';c.stroke()
  c.lineTo(588,578);c.lineTo(86,578);c.closePath()
  const g=c.createLinearGradient(0,349,0,572);g.addColorStop(0,'#fff9');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fill()
  c.restore()
  type('Latest activity',675,286,35)
  ;['Lead saved','Visit booked','Team notified'].forEach((s,i)=>panel(t,.2+i*.66,()=>{
    dot(687,352+i*86,7,'#eee');type(s,714,362+i*86,32);line(669,395+i*86,1020,395+i*86)
  }))
}
// Project the interface onto the four points of the real display, with
// bilinear texture sampling. The original window reflections stay on top.
function map(){
  const p=[[849,110],[1523,225],[1544,546],[869,614]]
  const a=p[1][0]-p[2][0],b=p[3][0]-p[2][0],d=p[1][1]-p[2][1],e=p[3][1]-p[2][1]
  const u=p[0][0]-p[1][0]+p[2][0]-p[3][0],v=p[0][1]-p[1][1]+p[2][1]-p[3][1]
  const g=(u*e-v*b)/(a*e-d*b),h=(v*a-u*d)/(a*e-d*b)
  const A=p[1][0]*(g+1)-849,B=p[3][0]*(h+1)-849,D=p[1][1]*(g+1)-110,E=p[3][1]*(h+1)-110
  let dest=[],source=[],fx=[],fy=[]
  for(let y=110;y<=614;y++)for(let x=849;x<=1544;x++){
    const a=A-g*x,b=B-h*x,d=D-g*y,e=E-h*y
    const i=1098*((x-849)*e-(y-110)*b)/(a*e-b*d),j=688*(a*(y-110)-d*(x-849))/(a*e-b*d)
    if(i<0||j<0||i>=1098||j>=688||x>1528&&y>535)continue
    dest.push((x+y*W)*4);source.push((Math.floor(i)+1100*Math.floor(j))*4);fx.push(i%1);fy.push(j%1)
  }
  return (dst,src)=>{
    for(let k=0;k<dest.length;k++){
      const i=source[k],j=dest[k],x=fx[k],y=fy[k]
      const val=.91*((1-y)*(src[i]*(1-x)+src[i+4]*x)+y*(src[i+4400]*(1-x)+src[i+4404]*x))
      const tone=dst[j]+(255-dst[j])*val/255
      dst[j]=dst[j+1]=dst[j+2]=tone
    }
  }
}
async function render(){
  const img=await loadImage(base+'scene.webp')
  ctx.drawImage(img,0,0)
  const back=Buffer.from(scene.data()),project=map()
  const ff=spawn(require('@ffmpeg-installer/ffmpeg').path,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(F),'-i','-','-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-preset','veryfast','-threads','4','-movflags','+faststart',base+'workstation.mp4'],{stdio:['pipe','inherit','inherit']})
  for(let i=0;i<F*seconds;i++){
    const t=i/F,id=Math.floor(t/5),local=t%5
    c.fillStyle='#0c0c0c';c.fillRect(0,0,1100,690)
    ;[agent,book,crm][id](local)
    const p=clamp((local-3.85)/1.15)
    const k=p*p*(3-2*p)
    if(k>0){
      const edge=k*1570-230
      c.save();c.beginPath();c.rect(0,0,Math.max(0,edge),690);c.clip()
      rect(0,0,1100,690,0,'#0c0c0c');[book,crm,agent][id](0);c.restore()
      c.save()
      c.globalCompositeOperation='lighter'
      c.globalAlpha=sin(p*PI)
      const flare=c.createLinearGradient(edge-220,0,edge+220,0)
      for(const [where,color] of [[0,'#fff0'],[.36,'#fff2'],[.49,'#fff7'],[.5,'#fff'],[.51,'#fff7'],[.64,'#fff2'],[1,'#fff0']])flare.addColorStop(where,color)
      c.fillStyle=flare;c.fillRect(edge-220,0,440,690)
      for(let q=-10;q<=10;q++){
        const x=edge+q*12
        line(x,0,x,690,'rgba(255,255,255,'+(.58/(1+q*q*.21))+')',1.6)
      }
      c.restore()
    }
    const frame=Buffer.from(back)
    project(frame,screen.data())
    if(!i){
      const out=ctx.createImageData(W,H);out.data.set(frame);ctx.putImageData(out,0,0)
      fs.writeFileSync(base+'workstation.jpg',scene.toBuffer('image/jpeg',94))
    }
    if(!ff.stdin.write(frame))await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  const [code]=await once(ff,'close')
  if(code)process.exitCode=code
}
function workflowScreen(step,time){
  c.save()
  c.fillStyle='#090909'
  c.fillRect(0,0,1100,690)
  ;[agent,book,crm][step](time)
  c.restore()
  return screen
}
module.exports={workflowScreen}
if(require.main===module)render()
