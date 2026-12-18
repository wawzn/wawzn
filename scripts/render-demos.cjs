const {createCanvas}=require('@napi-rs/canvas')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {demos}=require('./copy.json')
const canvas=createCanvas(800,640),ctx=canvas.getContext('2d')
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>1-(1-clamp(x))**3
function box(x,y,w,h,r,color){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill()
}
function label(text,x,y,size,color,bold=false){
 ctx.font=(bold?'bold ':'')+size+'px Arial';ctx.fillStyle=color;ctx.fillText(text,x,y)
}
function lines(text,width){
 ctx.font='32px Arial'
 const out=['']
 for(const word of text.split(' ')){
   const row=(out.at(-1)+' '+word).trim()
   if(ctx.measureText(row).width>width)out.push(word)
   else out[out.length-1]=row
 }
 return out
}
async function render(demo,index){
 const parts=Array.from(demo.feed.matchAll(/<li[^>]*>(.*?)<\/li>/g),m=>m[1].replaceAll('&amp;','&'))
 const ff=spawn(require('@ffmpeg-installer/ffmpeg').path,['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','800x640','-r','15','-i','-','-c:v','libx264','-threads','3','-pix_fmt','yuv420p','-preset','veryfast','-crf','21','-movflags','+faststart','dist/edition/media/demo-'+index+'.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(ff,'close')
 for(let frame=0;frame<180;frame++){
  const t=frame/15
  box(0,0,800,640,0,'#101012')
  label(demo.name,38,56,30,'#eeeeef',true)
  for(let k=0;k<3;k++)box(590+58*k,42,48,5,2,k<=Math.floor(t/4)?'#dbc7ff':'#414146')
  const shift=401*ease((t-7.2)/.6)
  ctx.save();ctx.beginPath();ctx.rect(0,84,800,550);ctx.clip()
  for(let k=0;k<2;k++){
   const [,who,body]=parts[k].match(/<small>(.*?)<\/small><p>(.*?)<\/p>/)
   const q=ease((t-k*3.15)*2.3)
   const rows=lines(body,580)
   if(rows.length>4)throw Error('Check caption '+index)
   ctx.save();ctx.globalAlpha=q
   ctx.translate(k?116:34,(k?293:102)+30*(1-q)-shift)
   box(0,0,650,84+rows.length*38,30,k?'#eeeef0':'#28282e')
   label(who,32,43,24,k?'#574a6e':'#ccb7f4',true)
   rows.forEach((row,j)=>label(row,32,87+j*38,32,k?'#141414':'#fff'))
   ctx.restore()
  }
  if(t>2.25&&t<3.15)for(let i=0;i<3;i++)box(642+24*i,333+6*Math.sin(t*10-i),13,13,6,'#cfb5ff')
  ctx.save();ctx.translate(0,401-shift)
  for(let j=0;j<3;j++){
    const y=188+j*107,p=ease((t-7.35-j*1.05)*2)
    ctx.globalAlpha=p
    box(42,y-27,47,47,23,'#ded3ed')
    ctx.strokeStyle='#16151a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(54,y-4);ctx.lineTo(63,y+5);ctx.lineTo(78,y-12);ctx.stroke()
    label(parts[j+2],116+22*(1-p),y+7,30,'#eee')
  }
  ctx.restore();ctx.restore()
  if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain')
 }
 ff.stdin.end()
 if((await done)[0])throw Error('Encoding failed')
 console.log(index,demo.name)
}
;(async()=>{for(const [i,d] of demos.entries())await render(d,i)})()
