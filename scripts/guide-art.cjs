// Render original editorial still lifes with @napi-rs/canvas, from the repo root.
const fs=require('node:fs')
const path=require('node:path')
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {articles}=require('./copy.json')
const W=1100,H=860
const stage=createCanvas(W,H),c=stage.getContext('2d')
const tau=Math.PI*2
function at(x,y,a,fn){
  c.save();c.translate(x,y);c.rotate(a);fn();c.restore()
}
function stops(brush,colors) {
  colors.forEach((color,i)=>brush.addColorStop(i/(colors.length-1),color))
  return brush
}
const grad=(x,y,w,h,...colors)=>stops(c.createLinearGradient(x,y,x+w,y+h),colors)
const radial=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors)
const metal=(x,y,w,h)=>grad(x,y,w,h,'#555','#ddd','#fff','#888','#262626','#ddd','#fff','#777')
function paint(shape,fill,stroke,width=1){
  if(fill){c.fillStyle=fill;c.fill(shape)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(shape)}
}
function rect(x,y,w,h,r,...colors){
  const shape=new Path2D();shape.roundRect(x,y,w,h,r);paint(shape,...colors)
}
function disk(x,y,r,...colors){
  const shape=new Path2D();shape.arc(x,y,r,0,tau);paint(shape,...colors)
}
function line(d,...colors){paint(new Path2D(d),null,...colors)}
function shadow(blur,offset,fn,factor=.45) {
  c.save();c.shadowColor='rgba(0,0,0,'+factor+')';c.shadowOffsetY=offset;c.shadowBlur=blur;fn();c.restore()
}
function ball(x,y,r) {
  at(x,y,0,()=>{
    shadow(r*.44,r*.44,()=>disk(0,0,r,'black'),.8)
    disk(0,0,r,grad(-r*.2,-r,0.36*r,r*2,'#494949','#fff','#bbb','#fff','#222','#050505','#111','#777','#eee'),metal(-r,-r,2*r,2*r),1.5)
    disk(0,0,r,radial(-r*.32,-r*.34,r*1.37,'#ffffffcc','#fff0','#0001','#0007','#fff3'))
  })
}
function base(dark,angle) {
  c.resetTransform()
  const x=W/2+400*Math.cos(angle),y=H/2+400*Math.sin(angle)
  rect(0,0,W,H,0,dark?radial(x,y,940,'#474747','#181818','#060606','#000'):radial(x,y,1180,'#fff','#f9f9f9','#d2d2d2','#f3f3f3'))
  c.lineWidth=1;c.lineCap='round';c.lineJoin='round'
  c.translate(W/2,H/2)
}
function invoice(){
  base(true,-2)
  at(-28,-3,-.18,()=>{
    const sheet=new Path2D('M-204 -295H205V272'+Array.from({length:20},()=> 'l-10 13 -10 -13').join(' ')+'H-204Z')
    shadow(58,56,()=>paint(sheet,grad(-190,-275,395,550,'#bbb','#fff','#d9d9d9','#f5f5f5','#b9b9b9'), '#fff',2))
    rect(-162,-250,170,20,3,'#111');rect(-162,-211,106,10,3,'#888')
    c.setLineDash([7,6])
    for(const y of [-163,89])line('M-162 '+y+'h320','#444',2)
    c.setLineDash([])
    for(let i=0;i<5;i++){
      rect(-162,i*42-128,[140,95,170,74,120][i],11,5,'#555')
      rect(103,i*42-128,55,11,5,'#222')
    }
    rect(-162,125,94,13,4,'#111');rect(80,123,78,19,3,'#111')
    let x=-160
    for(let i=0;i<51;i++){
      const w=1+(i*i*5%6)
      rect(x,192,w,44,0,'#111');x+=w+2+(i%3)
    }
  })
  at(161,148,0,()=>{
    shadow(43,30,()=>disk(0,0,122,metal(-120,-120,240,240)))
    disk(0,-7,118,grad(-60,-120,120,240,'#fff','#777','#010101','#444','#aaa'),metal(-120,-120,240,240),4)
    disk(0,-7,105,grad(-60,-120,120,240,'#222','#000','#101010'),'#888',2)
    line('M-50 -4L-15 32 54 -45','#fff',18)
  })
}
function clock(){
  base(false,-2)
  at(0,-8,-.24,()=>{
    shadow(62,48,()=>disk(0,15,286,metal(-285,50,570,0)))
    for(let i=0;i<180;i++)at(0,13,i*tau/180,()=>line('M0 271V284','#0005',3))
    disk(0,0,285,metal(-215,-200,430,400),'#fff',3)
    disk(0,0,269,grad(-100,-200,200,440,'#080808','#262626','#0a0a0a'),metal(-200,-220,400,440),8)
    for(let i=0;i<60;i++)at(0,0,i*tau/60,()=>line('M0 -245V'+(i%5===0?-210:-232),i%5===0?'white':'#888',i%5===0?7:3))
    disk(0,0,162,null,'#fff2',2)
    for(let j=0;j<3;j++){
      at(0,0,[1.27,-.78,3.96][j],()=>{
        const r=[202,128,233][j],w=[12,22,4][j]
        shadow(10,6,()=>rect(-w/2,-r,w,r+26,w/2,j===2?'#bbb':'#fff'))
      })
    }
    ball(0,0,22)
  })
  for(let i=0;i<12;i++){
    const a=5.88+i*.108
    ball(344*Math.cos(a),344*Math.sin(a),5+i*1.76)
  }
}
function ads(){
  base(false,4.7)
  at(-44,22,0,()=>{
    shadow(65,44,()=>disk(0,0,302,'black'))
    for(let i=0;i<6;i++){
      const r=299-i*48
      disk(0,0,r,i%2?grad(0,-r,r/2,2*r,'#eee','#fff','#b3b3b3'):grad(0,-r,r/2,2*r,'#444','#151515','#030303'),metal(-r,-r,2*r,2*r),3)
    }
    ball(0,0,31)
    at(7,-8,.04,()=>{
      let arrow=new Path2D('M0 0L318 -156 282 -49 392 -47 392 45 279 44 312 153Z')
      at(0,0,-.66,()=>{
        shadow(35,22,()=>paint(arrow,'#000',metal(180,-152,0,302),9),.75)
        at(-8,-9,0,()=>paint(arrow,grad(180,-150,0,300,'#fff','#aaa','#eee','#ddd','#999'),metal(110,-164,144,295),4))
      })
    })
  })
}
function circuitry(){
  base(true,5.2)
  for(let x=-494;x<520;x+=38)for(let y=-418;y<=420;y+=38)disk(x,y,1.7,'#fff4')
  at(0,0,-.15,()=>{
    const tubes=['M-700 0H-288C-104 0 -205 -206 -41 -206H235C407 -206 318 0 474 0H630',
      'M-290 0C-104 0 -205 206 -41 206H235C407 206 318 0 474 0',
      'M-290 0H490']
    for(const [i,d] of tubes.entries()){
      shadow(19,14,()=>line(d,'#000',22))
      line(d,grad(-405,-235,785,460,'#555','#eee','#aaa','#fff','#444','#ddd','#888'),17)
      at(0,-6,0,()=>line(d,'#fffc',3))
    }
    for(const [x,y,r] of [[-283,0,78],[14,-206,53],[14,206,53],[14,0,49],[239,206,51],[239,-206,51]])ball(x,y,r)
    at(239,0,0,()=>{
      shadow(24,19,()=>disk(0,0,74,'black',metal(-68,-68,136,136),8))
      line('M-10 -36L-35 6H0L-12 36 35 -10H-2L12 -36Z','#eee',6)
    })
  })
}
function search(){
  base(true,-2.04)
  at(-40,-48,-.17,()=>{
    const r=214
    disk(0,0,r,radial(-110,-170,408,'#666','#303030','#000','#141414'))
    for(let i=1;i<=5;i++){
      const shape=new Path2D()
      shape.ellipse(0,0,r*i/5,r,0,0,tau)
      paint(shape,null,'#fff9',2.8)
    }
    for(let y=-180;y<=181;y+=60){
      const x=Math.sqrt(r*r-y*y)
      line('M'+(-x)+' '+y+' Q0 '+(y*.7+38)+' '+x+' '+y,'#fff9',2.8)
    }
    line('M0 -214V214','#fff9',2.8)
    disk(0,0,r,radial(0,0,222,'#0000','#0001','#0003','#000a'))
    at(0,0,-.61,()=>{
      shadow(22,18,()=>rect(-35,205,70,285,36,metal(-35,313,70,0)))
      rect(-29,227,58,71,2,grad(-29,0,58,0,'#333','#fff','#444','#111'))
      rect(-38,293,76,206,34,grad(-38,0,76,0,'#454545','#777','#121212','#030303','#202020'),metal(-38,0,76,0),3)
    })
    disk(0,0,234,null,metal(-184,-160,376,317),47)
    disk(0,0,234,null,metal(-178,196,380,-364),33)
    disk(0,0,220,null,'#fff9',2)
    for(const [x,y] of [[-133,-43],[90,-120],[30,130]])disk(x,y,11,'white','#fff6',13)
    disk(0,0,207,radial(-107,-179,230,'#fffa','#fff2','#fff0'))
  })
}
function crm(){
  base(false,4)
  at(0,70,-.09,()=>{
    for(let i=0;i<5;i++){
      at(0,0,(i-2)*.12,()=>{
        let y=-210-(4-i)*43
        const card=new Path2D('M-264 155V'+(y+46)+'q0 -38 38 -38h'+(60*i)+'q20 0 28 -20l4 -8q8 -18 26 -18h88q22 0 31 25q10 21 33 21H226q38 0 38 38V155q0 38 -38 38H-226q-38 0 -38 -38Z')
        shadow(32,18,()=>paint(card,grad(0,y,0,350,i===4?'#fdfdfd':'#eee',i===4?'#ddd':'#888'), '#fff',2))
      })
    }
    at(0,0,.24,()=>{
      disk(-126,-23,92,grad(-175,-90,101,132,'#555','#000'))
      disk(-126,-54,30,'#fff')
      paint(new Path2D('M-179 17C-175 -28 -77 -28 -73 17Q-126 83 -179 17Z'),'#fff')
      rect(1,-76,189,17,8,'#111');rect(1,-37,135,11,5,'#777')
      for(let i=0;i<3;i++)disk(8+28*i,23,7,'#666')
      rect(-195,112,390,2,1,'#bbb')
      for(let i=0;i<5;i++)rect(-189+i*80,139,53,8,3,'#777')
    })
  })
}
function chat(){
  base(true,5.8)
  function bubble(x,y,a,light){
    at(x,y,a,()=>{
      const outline=new Path2D('M-153 -132H153Q242 -132 242 -47V47Q242 131 153 131H-62L-164 202L-142 131H-153Q-242 131 -242 47V-47Q-242 -132 -153 -132Z')
      if(!light)c.scale(-1,1)
      shadow(65,46,()=>paint(outline,metal(-250,0,500,0)))
      at(0,-17,0,()=>{
        paint(outline,light?grad(-93,-132,185,315,'#fff','#e4e4e4','#bfbfbf'):grad(-140,-133,211,303,'#888','#333','#171717','#070707'),metal(-220,-160,450,310),5)
        if(light){
          for(let x=-95;x<=95;x+=95) {
            disk(x,0,29,grad(0,-29,0,58,'#030303','#222','#484848'),'#fff8',3)
          }
        }else{
          for(let i=-9;i<=9;i++){
            let h=7+Math.sin(i*.92)**2*58*(1-(i/10)**2)
            rect(i*18-5,-h,10,2*h,5,'#fff')
          }
        }
      })
    })
  }
  bubble(-95,-135,-.09,true)
  bubble(92,131,.08,false)
}
const themes={
  'automate-invoicing-uae':invoice,
  'business-automation-what-to-automate-first':clock,
  'google-ads-vs-meta-ads':ads,
  'n8n-vs-zapier':circuitry,
  'seo-aeo-geo-llmo':search,
  'what-is-a-crm':crm,
  'whatsapp-chatbot-for-business':chat
}
for(const {slug} of articles.filter(a=>a.section==='guides')){
  const key=slug.split('/').pop()
  themes[key]()
  const img=c.getImageData(0,0,W,H)
  // Low-amplitude film grain keeps the radial gradients smooth in WebP.
  let seed=17
  for(let i=0;i<img.data.length;i+=4){
    seed=(seed*16807)%2147483647
    const grain=(seed/2147483647-.5)*6
    for(let ch=0;ch<3;ch++)img.data[i+ch]+=grain
  }
  c.putImageData(img,0,0)
  const output=path.join(__dirname,'..','dist','edition','media','guide-'+key+'.webp')
  fs.writeFileSync(output,stage.toBuffer('image/webp',93))
}
