// Original WAWZN opening shot. Render with node scripts/signal.cjs [--proof].
// The 3D points come from a resampling of the MediaPipe face (Apache 2.0).
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const {abs,sin,cos,sqrt,exp,min,max,PI,floor,pow}=Math
const tau=2*PI,W=1920,H=1080,F=24,frames=F*10,N=W*H
const sat=x=>max(0,min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x)),fract=x=>x-floor(x)
const film=createCanvas(W,H),ctx=film.getContext('2d'),rgba=ctx.createImageData(W,H)
const buffer=new Float32Array(N),base=new Float32Array(N)
const dir='dist/edition/media/'
let seed=12345
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function normal(){return (rand()+rand()+rand()-1.5)*2}

function mesh(){
  const vertices=[],faces=[],density=35
  for(const row of fs.readFileSync(path.join(__dirname,'canonical-face.obj'),'utf8').split('\n')){
    const [kind,...data]=row.trim().split(/\s+/)
    if(kind==='v')vertices.push(data.map(n=>Number(n)*density))
    if(kind==='f')faces.push(data.map(n=>vertices[parseInt(n,10)-1]))
  }
  const row=22*density,origin=row*11*density+11*density
  const surface=new Float32Array(row*row).fill(-Infinity)
  for(const [[a,b,c],[x,y,z],[i,j,k]] of faces){
    const determinant=(x-a)*(j-b)-(y-b)*(i-a)
    if(abs(determinant)<1e-7)continue
    for(let u=Math.ceil(min(a,x,i));u<=max(a,x,i);u++){
      for(let v=Math.ceil(min(b,y,j));v<=max(b,y,j);v++){
        const s=((u-a)*(j-b)-(v-b)*(i-a))/determinant
        const t=((x-a)*(v-b)-(y-b)*(u-a))/determinant
        if(s<0||t<0||s+t>1)continue
        const ix=origin+row*v+u
        surface[ix]=max(surface[ix],c+s*(z-c)+t*(k-c))
      }
    }
  }
  // Smooth facets before sampling light and the contours of the cheek.
  const copy=new Float32Array(surface.length)
  for(const delta of [row,1,row,1]){
    copy.set(surface)
    for(let i=0;i<copy.length;i++){
      if(!isFinite(copy[i]))continue
      let n=0,sum=0
      for(let j=-4;j<=4;j++){
        const value=copy[i+j*delta]
        if(isFinite(value)){sum+=value;n++}
      }
      surface[i]=sum/n
    }
  }
  const cloud=[]
  for(let v=-density*10;v<=density*10;v++)for(let u=-density*9;u<=density*9;u++){
    const i=origin+row*v+u,z=surface[i]
    if(!isFinite(z))continue
    const sample=k=>isFinite(surface[k])?surface[k]:z
    const nx=(sample(i-3)-sample(i+3))/6,ny=(sample(i-3*row)-sample(i+3*row))/6
    const n=1/Math.hypot(nx,ny,1)
    const x=u/density,y=v/density
    const centre=exp(-x*x*.8)
    const d=z/density+centre*(.32*exp(-((y+3.34)**2)*5)+.22*exp(-((y+4.55)**2)*5)-.31*exp(-((y-.48)**2)*.39))-.083*max(0,y-5)**2-.3*max(0,-y-7.8)**2
    const stripe=sin(d*18+y*2)
    const flicker=rand()
    const grit=(.11+rand()**4*2)*(rand()<.05?4:1)
    const drift=1-smooth((d-1)/4)*smooth((8.45-y)/2.7)
    const f=rand()
    cloud.push(x,y,d,nx*n,ny*n,n,grit,flicker*tau,drift,f,normal(),normal(),stripe)
  }
  return Float32Array.from(cloud)
}
const dots=mesh()
function splat(x,y,k){
  if(x<1||y<1||x>=W-1||y>=H-1)return
  const a=floor(x),b=floor(y),i=b*W+a,l=x-a,m=y-b
  buffer[i]+=k*(1-l)*(1-m);buffer[i+1]+=k*l*(1-m)
  buffer[i+W]+=k*m*(1-l);buffer[i+W+1]+=k*m*l
}
function star(x,y,k,size){
  for(let u=-size;u<=size;u++){
    const w=1/(1+u*u*.95)
    splat(x+u,y,k*w);splat(x,y+u,k*w)
  }
}
function face(t,frontY){
  const yaw=-1.37+.116*sin(t),a=sin(yaw),b=cos(yaw),tilt=.17+.046*cos(t)
  const pitch=sin(tilt),cp=cos(tilt),ripple=2.3*sin(t*2)
  const scale=49+2*cos(t),dx=1430+16*sin(t),dy=506-7*sin(t)
  for(let i=0;i<dots.length;i+=13){
    const x=dots[i],y=dots[i+1],d=dots[i+2],nx=dots[i+3],ny=dots[i+4],nz=dots[i+5],noise=dots[i+6],seed=dots[i+7]
    const drift=dots[i+8],f=dots[i+9],j=dots[i+10],l=dots[i+11],stripe=dots[i+12]
    const z=d*cp-y*pitch,v=y*cp+d*pitch
    const rx=b*x+a*z,rz=b*z-a*x
    const side=nx*b+(nz*cp-ny*pitch)*a,up=ny*cp+nz*pitch,front=(nz*cp-ny*pitch)*b-nx*a
    if(front<-.07)continue
    const k=scale/(1-rz*.006)
    const tail=drift**2
    const speed=fract(f+.086*sin(t+seed))
    const trail=tail*(speed**3*580+40)
    const wave=sin(v*.83+d*.9+t*2)
    const grain=.52+(noise>3?4:0)+tail*12
    const px=dx+rx*k+grain*j+trail
    const py=dy-v*k+grain*l+trail*(.28*wave-.031*y+.11*sin(t+seed*.02))
    const sparkle=.55+.45*sin(t*3+seed+y*.3)
    const rim=pow(sat(1-front),3)
    const light=sat(up*.75-side*.61+.17*front)
    const soft=sat(up*.7+side*.36+.45*front)
    const narrow=pow(sat(up*.44-side*.83+.34*front),12)
    const sweep=1/(1+(d*.67+y-ripple-4)**2*3)
    const intensity=(.029+rim*.47+.24*light**2+.153*soft**3+.41*narrow+.16*sweep)*(.85+.32*stripe)
    const falloff=(1-drift*.56)*smooth((9.53-abs(y))/.88)*smooth((9.5+y-.57*tail)/1.08)
    const edge=frontY-py-.21*(px-1300)
    const lift=smooth((edge+124+seed*11)/320)
    if(lift===1)continue
    const amount=216*intensity*(.12+noise)*(.4+sparkle*.95)*falloff*(1-lift*lift)
    // As the light passes, individual points lift off the surface into space.
    const depth=1/(1-j*.15*lift)
    const X=1320+(px-1320+lift*(120*l+126*sin(t+v)))*depth
    const Y=py+lift*(110*j-94*cos(x*t*.126+seed))
    splat(X,Y,amount)
    if(noise>3.7&&sparkle>.84)star(X,Y,amount*.58,4)
  }
}
function current(t){
  for(let i=0;i<160;i++){
    const seed=rand(),q=rand(),a=rand(),s=rand()
    const start=1090+327*seed
    for(let j=0;j<530;j++){
      const u=fract(j/530+t/tau),z=sin(t+u*2.5+s*.12)
      const x=start+u*986
      const angle=seed*10+u*3+t
      const y=570+(s-.52)*620+150*sin(angle*.61)+sin(3*angle)*27-255*u*z
      const f=smooth((x-1150)/350)*smooth(u*5)*(.48+.47*sin(q*11+t+seed))
      splat(x+normal()*1.3,y+normal()*(a*a*18+.2),f*pow(rand(),4)*351)
    }
  }
}
function fibres(t){
  // Bundles of fine silver fibres continue off the edge of the frame.
  for(let i=0;i<82;i++){
    const r=rand(),z=rand(),s=rand()**4,band=i%3
    const w=t+r*.13+band*1.53
    const a=[1360,1250,1150][band]
    const b=[202,445,710][band]
    for(let x=a;x<W;x++){
      const u=(x-a)/(W-a),y=b+68*sin(w+u*4)+134*sin(sin(w)*.27+u*4+band*1.4)+(r-.5)*(23+140*u)-125*u+6*z
      const h=fract(2*u-t/tau+z)
      const k=(.08+s*1.15)*smooth(u*3.8)*(.62+.38*sin(w+u*12+r*25))*(1+4*exp(-((h-.5)**2)*570))
      splat(x,y,k*41)
      if(rand()>.87)splat(x,y+normal()*3,k*282)
    }
  }
}
function dust(t){
  for(let i=0;i<4800;i++){
    const x=rand()*W,y=rand()*H,s=rand(),a=rand()*tau
    const sx=x+36*cos(t+a)+15*sin(t*2),sy=y+16*sin(t+a)+11*sin(t)
    const k=rand()**3*180*smooth((x-424)/951)*(.55+.45*cos(2*t+a))
    if(s<.08)star(sx,sy,k,4)
    else splat(sx,sy,k)
  }
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=(x-1430)/529,v=(y-469)/442
  base[y*W+x]=3+14*exp(-u*u-v*v)+4*exp(-((x-850)**2)/120000-v*v)+rand()*2
}
const bloom=[2,8,32].map(size=>({size,array:new Float32Array(Math.ceil(W/size)*Math.ceil(H/size)),w:Math.ceil(W/size),h:Math.ceil(H/size)}))
function light(){
  for(const {size,array,w,h} of bloom){
    array.fill(0)
    for(let y=0;y<H;y++)for(let x=0,j=floor(y/size)*w;x<W;x++)array[j+floor(x/size)]+=min(460,buffer[x+y*W])/(size*size)
    const tmp=new Float32Array(array.length)
    for(const k of [1,w,1,w]){
      tmp.set(array)
      for(let i=k*2;i<array.length-2*k;i++)array[i]=(tmp[i]*6+(tmp[i-k]+tmp[i+k])*4+tmp[i-2*k]+tmp[i+2*k])*.0625
    }
  }
}
let metal
function render(index){
  const t=tau*index/frames
  const time=index/F
  const mix=smooth((time-1.65)/3)*(1-smooth((time-6.12)/3.06))
  const frontY=-310+mix*1860
  seed=18793;buffer.fill(0)
  dust(t);current(t);fibres(t)
  if(mix<1)face(t,frontY)
  light()
  const pixels=rgba.data
  const flare=mix*(.54+.46*cos(t*4+.6))
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=x+y*W
    if(x<800)continue
    let l=base[i]+buffer[i]
    for(let j=0;j<3;j++){
      const {array,w,size}=bloom[j]
      const env=x/size-.5,d=y/size-.5,u=env-floor(env),v=d-floor(d),k=floor(d)*w+floor(env)
      if(k>=0&&k+w+1<array.length)l+=.48*((1-u)*((1-v)*array[k]+v*array[k+w])+u*((1-v)*array[k+1]+v*array[k+w+1]))
    }
    if(mix>0&&x>840){
      const r=metal[4*i]
      const edge=frontY-y-.21*(x-1300)
      const weight=smooth((edge+64)/160)
      const reflect=1/(1+((edge-76)/49)**2)
      const band=1/(1+((edge-52)/2.4)**2)
      const energy=4*mix*(1-mix)
      const ax=x-1280,ay=y-370
      const shine=flare*(155/(1+(ax/38)**2+(ay/17)**2)+65/(1+(ax/285)**2+(ay/2)**2))
      const beam=1/(1+((ax-280)/410)**2)
      const lift=weight*(.76+.24*smooth((1880-x)/430))
      l=l*(1-lift*.78)+r*lift*(.83+.18*reflect+.16/(1+((x+1.14*y-2070-690*cos(t*3))/68)**2))
        +shine*weight+energy*beam*(reflect*120+band*108)
    }
    pixels[4*i]=pixels[4*i+1]=pixels[4*i+2]=l;pixels[4*i+3]=255
  }
  ctx.putImageData(rgba,0,0)
}
async function main(){
  ctx.drawImage(await loadImage(dir+'android.webp'),1000,-45,1140,1140)
  metal=Buffer.from(film.data())
  for(let i=0;i<N;i++){
    rgba.data[i*4]=rgba.data[i*4+1]=rgba.data[i*4+2]=base[i]
    rgba.data[i*4+3]=255
  }
  if(process.argv.includes('--proof')){
    const sheet=createCanvas(1080,720),proof=sheet.getContext('2d')
    for(const [i,n] of [6,66,73,78,92,127].entries()){
      render(n);proof.drawImage(film,840,0,1080,1080,360*(i%3),360*floor(i/3),360,360)
    }
    fs.writeFileSync(path.join(os.tmpdir(),'newtransition.jpg'),sheet.toBuffer('image/jpeg',95))
    return
  }
  const ff=spawn(require('@ffmpeg-installer/ffmpeg').path,['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(F),'-i','-','-pix_fmt','yuv420p','-c:v','libx264','-crf','22','-maxrate','6900k','-bufsize','8400k','-preset','fast','-threads','4','-movflags','+faststart',dir+'signal.mp4'],{stdio:['pipe','inherit','inherit']})
  const done=once(ff,'close')
  for(let frame=0;frame<frames;frame++){
    render(frame)
    if(!frame)fs.writeFileSync(dir+'signal.jpg',film.toBuffer('image/jpeg',93))
    if(!ff.stdin.write(Buffer.from(film.data())))await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  const [code]=await done
  if(code)throw Error('Encoder failed')
  const mobile=spawn(require('@ffmpeg-installer/ffmpeg').path,[
    '-v','error','-y','-i',dir+'signal.mp4','-vf','scale=1280:720:flags=lanczos',
    '-c:v','libx264','-crf','24','-maxrate','3000k','-bufsize','3500k',
    '-preset','medium','-threads','4','-movflags','+faststart',dir+'signal-mobile.mp4'
  ],{stdio:'inherit'})
  const [mobileCode]=await once(mobile,'close')
  if(mobileCode)throw Error('Mobile encode failed')
}
main().catch(e=>{console.error(e);process.exitCode=1})
