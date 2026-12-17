// Render three working interfaces on a rotating silver display.
const {createCanvas}=require('@napi-rs/canvas')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('node:fs')
const {workflowScreen}=require('./workstation.cjs')
const {sin,cos,abs,PI,exp}=Math
const W=1600,H=900,X=1160,Y=407,N=360
const canvas=createCanvas(W,H),c=canvas.getContext('2d')
const mirror=createCanvas(W,694),m=mirror.getContext('2d')
const dest='dist/edition/media/turn'
const white=a=>'rgba(255,255,255,'+a+')'
function glow(x,y,w,h,a,rgb='255,255,255'){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  for(const [stop,k] of [[0,1],[.45,.31],[1,0]])g.addColorStop(stop,'rgba('+rgb+','+a*k+')')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function path(pts,color,width=1,fill=false){
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  if(fill){c.fillStyle=color;c.fill()}
  else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
}
function render(i){
  const t=i/24,step=Math.floor(t/5),u=t%5
  const q=Math.max(0,(u-3)/2),phase=q*q*(3-2*q)
  const a=PI*(step+phase)-.24*cos(2*PI*u/5)
  const spin=sin(phase*PI)**2
  const sky=.4+.6*sin(t*PI/5)**2
  c.fillStyle='#030303';c.fillRect(0,0,W,H)
  glow(X,Y,800,600,.18+.15*spin)
  const spectrum=['97,214,255','120,100,255','222,95,217','255,187,93','87,229,202']
  const tint=[.22,1,.62][step]*spin
  c.globalCompositeOperation='lighter'
  for(let j=0;j<5;j++){
    const theta=PI*(1+(j+phase)/5)
    glow(X+365*cos(theta),Y+105+297*sin(theta),334,277,.48*tint,spectrum[j])
  }
  // Curved light strips travel through the room during each turn.
  for(let j=0;j<17;j++){
    const r=320+j*23+38*cos(t*PI*.8+j*.12)
    const pulse=(.5+.5*sin(j*.65+t*PI*.8))**5
    c.beginPath();c.ellipse(X,620,r,r*.8,0,PI,2*PI)
    const rgb=spectrum[(j+step)%5]
    c.strokeStyle='rgba('+rgb+','+pulse*tint*.63+')'
    c.lineWidth=4+12*pulse;c.shadowColor='rgb('+rgb+')';c.shadowBlur=spin*25
    if(tint>.001)c.stroke()
    c.strokeStyle=white((.05+pulse*.63)*(.16+.84*spin)*(1-.76*tint))
    c.lineWidth=1+spin*pulse*6
    c.shadowColor='#fff';c.shadowBlur=spin*18;c.stroke()
  }
  c.shadowBlur=0;c.globalCompositeOperation='source-over'
  for(let j=0;j<130;j++){
    const x=X+605*sin(j*82)+30*sin(j+t*PI*.4),y=52+(j*137)%610
    glow(x,y,2,2,.24+.22*cos(j+t*PI*.8))
  }
  const y=Y+12*sin(t*PI*.4)
  const s=sin(a),b=cos(a)
  function point(h,v,z){
    const k=1510/(1510+h*s-z*b)
    return [X+(h*b+z*s)*k,y+v*k]
  }
  function pane(w,h,z){
    return [[-w,-h],[w,-h],[w,h],[-w,h],[-w,-h]].map(([x,y])=>point(x,y,z))
  }
  // Explode the body into wire sections as the display turns edge-on.
  const thick=10+spin*84
  const side=Math.sign(b)||1
  for(let j=-10;j<=10;j++){
    const z=side*j*thick/10
    const frame=pane(321,205,z)
    if(spin<.14)path(frame,'#181818',1,true)
    path(frame,white(.23+.6*(.5+.5*sin(j*.76+t*PI*2))**4),1.35)
    if(j%2===0&&spin>.02){
      for(let h=-310;h<=310;h+=31)path([point(h,-204,z),point(h,204,z)],white(.19*spin))
    }
  }
  const front=side*thick
  const surface=pane(321,205,front)
  path(surface,'#070707',1,true)
  c.save();c.clip()
  glow(X,Y,330,385,tint*.75,'108,74,255')
  glow(X,Y-144,288,82,tint*.72,'77,219,255')
  c.restore()
  const texture=workflowScreen((step+(phase>.5?1:0))%3,phase>.5?0:u)
  c.save()
  c.globalAlpha=1-spin
  for(let x=0;x<1100;x+=2){
    const h=(x-550)*side*310/550
    const [left,top]=point(h,-194,front)
    const [right,bottom]=point(h+side*620/550,194,front)
    if(right>left)c.drawImage(texture,x,0,2,690,left,top,right-left+.65,bottom-top)
  }
  c.restore()
  path(surface,'#ddd',2)
  path(pane(317,201,front),'#666')
  const [edge,mid]=point(321,0,front)
  glow(edge,mid,364,3,.68*spin)
  glow(edge,mid,80,375,.5*spin)
  glow(edge,mid,24,29,.95*spin)
  m.drawImage(canvas,0,0)
  c.fillStyle='#040404';c.fillRect(0,694,W,H-694)
  c.save();c.translate(0,1388);c.scale(1,-1)
  c.filter='blur(5px)';c.globalAlpha=.27;c.drawImage(mirror,0,0);c.restore()
  glow(X,694,504,27,.1+.17*sky)
  const shade=c.createLinearGradient(0,698,0,900)
  shade.addColorStop(0,'#03030300');shade.addColorStop(1,'#030303')
  c.fillStyle=shade;c.fillRect(0,698,W,202)
}
async function run(){
  const encoder=spawn(require('@ffmpeg-installer/ffmpeg').path,[
    '-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','1600x900','-r','24','-i','-',
    '-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-preset','veryfast','-crf','18','-movflags','+faststart',dest+'.mp4'
  ],{stdio:['pipe','inherit','inherit']})
  const done=once(encoder,'close')
  for(let i=0;i<N;i++){
    render(i)
    if(i===48)fs.writeFileSync(dest+'.jpg',canvas.toBuffer('image/jpeg',94))
    if(!encoder.stdin.write(Buffer.from(canvas.data())))await once(encoder.stdin,'drain')
  }
  encoder.stdin.end()
  if((await done)[0])throw Error('Film encoding failed')
}
run()
