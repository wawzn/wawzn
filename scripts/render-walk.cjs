const {createCanvas}=require('@napi-rs/canvas')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const canvas=createCanvas(600,500), c=canvas.getContext('2d')
const encoder=spawn(process.env.FFMPEG || 'ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','600x500','-r','30','-i','-','-vcodec','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','dist/edition/media/studio-walk.mp4'],{stdio:['pipe','inherit','inherit']})
const silver=c.createLinearGradient(-48,-42,48,40)
for(const [x,color] of [[0,'#777'],[.22,'#fff'],[.75,'#bebec5'],[1,'#555']])silver.addColorStop(x,color)
const ease=x=>x*x*(3-2*x)
function box(x,y,w,h,r,color){
 c.fillStyle=color
 c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function robot(x,y,s,phase,jump){
 c.save();c.translate(x,y);c.scale(s,s)
 for(const side of [-1,1]){
   let swing=side*Math.sin(phase)
   c.save();c.translate(side*12,-20);c.rotate(.55*swing+side*jump*.4)
   box(-9,-3,19,23,9,silver);c.restore()
   c.save();c.translate(side*28,-51);c.rotate(-swing*.65+side*jump*2)
   box(-7,0,14,33,7,silver);c.restore()
 }
 box(-25,-63,50,47,17,silver)
 box(-10,-45,20,5,2,'#181818')
 c.translate(4,-85);c.rotate(.05*Math.sin(phase)-jump*.2)
 box(-50,-37,100,73,32,silver)
 box(-39,-29,85,57,25,'#0a0a0e')
 c.shadowColor='#cbc2ff';c.shadowBlur=10
 for(const dx of [-9,19])box(dx,-10,8,Math.cos(phase*.5)>.99?4:20,4,'white')
 c.restore()
}
function device(i){
 c.save();c.translate(182,231)
 const w=i===1?100:244,h=i===1?202:156
 c.translate(-w/2,-h/2)
 box(0,0,w,h,15,'#c2c2c7');box(3,3,w-6,h-6,13,'#131316')
 if(i===0){
   for(let k=0;k<3;k++)box(15+12*k,13,6,6,3,'#aaa')
   box(15,30,214,1,0,'#555')
   for(let k=0;k<3;k++)box(18,55+18*k,92-12*k,9,4,'#edecef')
   box(18,118,52,16,8,'#afa2d6')
   box(129,48,98,86,6,'#49494e')
 }else if(i===1){
   box(35,9,30,7,4,'#555')
   box(12,32,76,64,8,'#55545c')
   for(let k=0;k<3;k++)box(12,108+18*k,76-k*9,8,4,'#ddd')
   box(12,168,76,21,10,'#cdc0ed')
 }else{
   box(12,12,49,132,6,'#313135')
   for(let k=0;k<4;k++)box(20,28+18*k,31,4,2,'#aaa')
   for(let k=0;k<7;k++){
    const v=[28,54,45,66,61,82,99][k]
    box(78+21*k,130-v,13,v,4,k===6?'#ccbbff':'#ddd')
   }
 }
 c.restore()
}
async function render(){
 for(let frame=0;frame<270;frame++){
   const i=Math.floor(frame/90),t=frame%90/90
   box(0,0,600,500,0,'#000')
   c.globalAlpha=Math.min(1,t*12,(1-t)*12)
   device(i)
   box(38,332,528,2,1,'#49494e')
   c.fillStyle='#eee';c.font='500 46px Arial';c.textAlign='center'
   c.fillText(['Websites','Mobile apps','Custom SaaS'][i],300,419)
   const a=Math.min(1,t/.38),jump=Math.sin(Math.PI*a),walk=Math.max(0,(t-.38)/.62)
   const phase=walk*8*Math.PI
   robot(185+182*ease(a)+179*walk,284+48*a-111*jump-6*Math.abs(Math.sin(phase)),.34+.66*a,phase+.5,jump)
   c.globalAlpha=1
   if(!encoder.stdin.write(canvas.data()))await once(encoder.stdin,'drain')
 }
 encoder.stdin.end()
 if((await once(encoder,'exit'))[0])throw Error('Encoding failed')
}
render()
