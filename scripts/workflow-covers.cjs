// Original illustrations for the business automation guide.
const { createCanvas, GlobalFonts, Path2D } = require('@napi-rs/canvas')
const fs = require('node:fs')
GlobalFonts.registerFromPath('dist/edition/geist.woff2', 'Geist')
const art = createCanvas(1080,1080)
const c = art.getContext('2d')
c.scale(2,2)
function save(name){
  fs.writeFileSync('dist/edition/media/'+name+'.webp',art.toBuffer('image/webp',96))
}
function box(x,y,w,h,r,colors,shadow=0){
  const g=c.createLinearGradient(x,y,x+w*.3,y+h)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  c.save()
  c.shadowColor='#0004'
  c.shadowBlur=shadow*2
  c.shadowOffsetY=shadow*1.35
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  c.fillStyle=g
  c.fill()
  c.restore()
}
function label(text,x,y,size,color='#111',weight=550){
  c.fillStyle=color
  c.font=weight+' '+size+'px Geist'
  c.letterSpacing=-size*.035+'px'
  c.fillText(text,x,y)
}
function stroke(path,color='#111',width=3){
  c.lineCap=c.lineJoin='round'
  c.strokeStyle=color
  c.lineWidth=width
  c.stroke(new Path2D(path))
}
const silver=['#eee','#fff','#ddd']
const ink=['#444','#141414','#030303']
function card(x,y,w,h,dark=false){
  box(x,y+4,w,h,22,['#999','#eee','#999'],17)
  box(x,y,w,h,22,dark?ink:['#fff','#fafafa','#ebebeb'])
}
function reset(){
  c.fillStyle='#fff'
  c.fillRect(0,0,540,540)
}
reset()
c.save()
c.translate(270,270)
c.rotate(-.094)
stroke('M-140 -130 V-94 Q-140 -70 -116 -70 H-64 Q-40 -70 -40 -46 V10 M-40 10 V54 Q-40 78 -16 78 H40 Q64 78 64 102 V145','#898989',4)
for(const [i,title,detail,icon] of [
  [0,'New enquiry','Website form','M-16 -11 H16 V11 H-16 Z M-16 -11 L0 2 L16 -11'],
  [1,'Lead saved','Sales CRM','M-7 -7 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M-13 14 C-13 0 13 0 13 14 M12 -4 H21 M16 -9 V1'],
  [2,'Follow-up','Scheduled for 9 AM','M-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0 M0 -8 V1 L7 5']
]){
  c.save()
  c.translate(-210+i*61,-201+i*148)
  card(0,0,298,100,i===1)
  box(18,20,60,60,17,i===1?silver:ink)
  label(title,95,46,26,i===1?'white':'#111')
  label(detail,95,72,17,i===1?'#bbb':'#555',420)
  c.translate(48,50)
  stroke(icon,i===1?'#111':'white',2.6)
  c.restore()
}
c.restore()
save('lead-flow')
reset()
c.save()
c.translate(222,257)
c.rotate(-.12)
card(-146,-198,292,396)
label('Invoice',-116,-132,39)
label('#1048',46,-134,21,'#666')
stroke('M-115 -102 H115 M-115 60 H115','#bbb',1.5)
for(let i=0;i<3;i++){
  box(-115,-71+i*39,133-i*16,10,5,['#bbb','#ccc'])
  box(64,-71+i*39,48,10,5,['#777','#555'])
}
label('Payment due',-115,108,24)
c.restore()
c.save()
c.translate(329,352)
c.rotate(.06)
card(-157,-54,314,108,true)
box(-138,-30,60,60,30,silver)
stroke('M-121 0 l9 9 18 -19','#111',4)
label('Reminder sent',-62,0,25,'white')
label('Today, 9:00 AM',-62,26,17,'#ccc',430)
c.restore()
save('invoice-reminder')
