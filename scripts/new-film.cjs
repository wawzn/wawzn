// Standalone renderer. Run from repository root with @napi-rs/canvas and
// @ffmpeg-installer/ffmpeg installed. --proof outputs a sheet of sample frames.
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const W=1280,H=720,FPS=24,SECONDS=20, TAU=2*Math.PI;
const film = createCanvas(W,H), c = film.getContext('2d');
const white='#f7f7f7', black='#090909', ink='#181818';
const photos={};
const {sin,cos,sqrt,pow,min,max,abs,PI}=Math;
const sat=x=>min(1,max(x,0));
const ease=x=>1-pow(1-sat(x),4);
const smooth=x=>sat(x)*sat(x)*(3-2*sat(x));

function fill(col,x=0,y=0,w=W,h=H) {
  c.fillStyle=col;c.fillRect(x,y,w,h);
}
function round(col,x,y,w,h,r=12,border) {
  c.beginPath();c.roundRect(x,y,w,h,r);
  if(col){c.fillStyle=col;c.fill();}
  if(border){c.lineWidth=1.5;c.strokeStyle=border;c.stroke();}
}
function line(x,y,a,b,col,w=1) {
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
}
function circle(x,y,r,col) {
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function gradient(x,y,u,v,colors) {
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
function type(s,x,y,sz,color=white,align='left',weight=600,ls=-.052,font='Arial') {
  c.font=weight+' '+sz+'px "'+font+'"';
  c.textAlign=align;c.textBaseline='alphabetic';
  c.letterSpacing=sz*ls+'px';c.fillStyle=color;c.fillText(s,x,y);
}
const micro=(s,x,y,col=white,align='left',size=16)=>type(s,x,y,size,col,align,400,.06,'Consolas');
const tall=(s,x,y,sz,col)=>type(s,x,y,sz,col,'center',400,-.02,'Impact');
function clip(x,y,w,h,r=0) {
  c.beginPath();c.roundRect(x,y,w,h,r);c.clip();
}
function photo(file,x,y,w,h,cx=.5,cy=.5,zoom=1){
  const img=photos[file],scale=max(w/img.width,h/img.height)*zoom;
  const sw=w/scale,sh=h/scale;
  const sx=min(img.width-sw,max(0,img.width*cx-sw/2));
  const sy=min(img.height-sh,max(0,img.height*cy-sh/2));
  c.drawImage(img,sx,sy,sw,sh,x,y,w,h);
}
function cursor(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k);
  c.beginPath();c.moveTo(0,0);c.lineTo(5,45);c.lineTo(16,33);c.lineTo(26,53);
  c.lineTo(36,47);c.lineTo(25,29);c.lineTo(42,27);c.closePath();
  c.fillStyle=black;c.fill();c.strokeStyle='white';c.lineWidth=3;c.stroke();c.restore();
}
function arrow(x,y,col,s=1){
  c.save();c.translate(x,y);c.scale(s,s);
  line(-12,12,12,-12,col,3);line(-10,-12,13,-12,col,3);line(12,-12,12,10,col,3);
  c.restore();
}
function chrome(x,y,w,h) {
  return gradient(x,y,x+w*.08,y+h,['#ccc','#fff','#999','#f2f2f2','#777','#fafafa']);
}
function frame(chapter,number,dark=true){
  const col=dark?white:black;
  type('WAWZN',45,54,25,col,'left',700,-.06);
  micro(chapter,1230,54,col,'right',17);
}

function grid(dark,step=80){
  const color=dark?'#ffffff12':'#00000018';
  for(let x=W/2%step;x<W;x+=step)line(x,0,x,H,color);
  for(let y=H/2%step;y<H;y+=step)line(0,y,W,y,color);
}
function store(t){
  fill(white);
  const slide=ease(t*2.2),off=(1-slide)*540;
  c.save();c.translate(0,off);
  fill('#111',624,0,656,H);tower(952,385,1.0,t+2);
  fill(gradient(0,0,0,132,['#000','#000b','#0000']),624,0,656,132);
  type('FORMA',56,72,34,ink,'left',700,-.05);
  micro('HOMES     LOCATION     ABOUT',850,66,white,'center',17);
  micro('CONTACT',1230,66,white,'right',17);
  line(53,102,624,102,'#0005');line(624,102,1227,102,'#fff5');
  micro('01  /  CITY RESIDENCES',57,196,black);
  c.save();clip(0,209,615,270);
  type('City',48,323+(1-slide)*230,128,ink,'left',700,-.08);
  type('homes.',48,437+(1-ease(t*2-.25))*220,128,ink,'left',700,-.08);c.restore();
  round(t>1.47?'#494949':black,55,504,292,76,45);
  type(t>1.47?'Tour selected':'Book a tour',91,552,27,white,'left',500,-.025);
  arrow(296,542,white,.74);
  micro('WEB DESIGN   /   REAL ESTATE',56,672,ink);
  cursor(709-431*smooth((t-.37)/1.01),524+22*smooth((t-.37)/1.01),1-.28*sin(PI*sat((t-1.37)*5)));
  c.restore();

}
function mobile(t){
  fill(white);grid(false);
  const a=ease(t*2),m=(1-a)*400;
  tall('MOBILE',640-m,546,452,black);
  c.save();c.translate(640,m+360);c.rotate(-.19+t*.12);
  c.shadowBlur=37;c.shadowOffsetX=10;c.shadowOffsetY=15;c.shadowColor='#0006';
  round(gradient(-150,-275,150,275,['#999','#fff','#222','#ddd','#666']),-162,-311,324,622,54);
  c.shadowColor='transparent';round('#080808',-157,-306,314,612,51);
  clip(-147,-296,294,592,42);fill('#fff',-147,-296,294,592);
  const reveal=smooth((t-.28)/.65)
  fill('#e0e0e0',-147,-296,294,356)
  line(-147,-296,147,60,'#777');line(-147,60,147,-296,'#777')
  if(reveal>0){
    c.save();clip(-147,-296,294,356*reveal)
    fill('#151515',-147,-296,294,356);tower(0,-110,.51,t+4)
    c.restore()
  }
  c.save();c.translate(0,80*(1-ease((t-.38)*2)))
  c.globalAlpha=ease((t-.38)*2)
  round(black,-48,-283,96,25,18);
  type('FORMA',-128,103,27,black);
  type('Private viewing',-126,134,20,black,'left',400,-.02);
  line(-126,152,126,152,'#aaa');
  type('Today, 4 PM',-126,190,18,black,'left',400,-.01);
  circle(111,182,13,chrome(95,169,31,27));
  round(t>1.52?'#484848':black,-126,211,252,57,32);
  type(t>1.52?'Contacting agent':'Request a tour',0,248,21,white,'center',600,-.035);
  c.restore();fill(black,-46,282,92,4);
  c.restore();
  frame('MOBILE APPS',3,false);
}
function voice(t){
  fill(black);
  const wide=720*ease(t*3);
  if(wide>0)photo('profile',592-wide/2,0,wide,H,.48,.405,1.11+t*.055);
  fill('#0003');
  // Two soft, local beams follow the cheek and the polished earcup.
  if(wide>670){
    c.save();
    clip(600-wide/2,0,wide-16,H);
    c.globalCompositeOperation='screen';
    for(const [beat,x,y] of [[.50,520,292],[1.50,682,334]]){
      const dt=t-beat,amount=Math.exp(-dt*dt*45);
      const cx=x+360*dt;
      const halo=c.createRadialGradient(cx,y,1,cx,y,168);
      halo.addColorStop(0,'rgba(255,255,255,'+amount*.58+')');
      halo.addColorStop(.4,'rgba(255,255,255,'+amount*.33+')');
      halo.addColorStop(1,'transparent');
      fill(halo);
      c.save();c.translate(cx,y);c.rotate(-.36);
      const glint=gradient(-117,0,117,0,['#fff0','#fffb','#fff0']);
      c.globalAlpha=amount*.65;
      fill(glint,-117,-1.6,234,3.2);
      c.restore();
    }
    c.restore();
  }
  for(let i=0;i<122;i++){
    const x=20+i*10.2;
    const wave=.5+.27*sin(i*.13+t*8)+.16*sin(i*.67-t*12)+.07*sin(i*3.32);
    const h=5+wave*wave*176*(.7+.3*sin(t*4*PI));
    round('#ffffff86',x,533-h/2,4,h,2);
  }
  type('AI',49,400,250,white,'left',700,-.06);
  type('Voice',1219,400,196,white,'right',700,-.064);
  frame('VOICE AGENTS',4);
}
function chat(t){
  fill(black);
  photo('hand',524,0,W-524,H,.51,.401,1.0+.04*t);
  fill(gradient(524,0,778,0,['#090909','#09090900']),524,0,254,H);
  fill(gradient(0,0,0,123,['#000b','#0000']),0,0,W,123);
  frame('WHATSAPP AI',5);
  const bubble=(delay,x,y,w,msg,light)=>{
    const a=ease((t-delay)*3.8);
    if(!a)return;
    c.save();c.translate(x,y+40*(1-a));c.globalAlpha=a;
    round(light?white:ink,0,0,w,98,40);
    type(msg,33,63,39,light?ink:white,'left',500,-.036);
    c.restore();
  }
  bubble(.04,58,231,465,'Tour today at 4 pm?',false);
  bubble(.78,138,356,490,'You’re booked for 4 pm.',true);
  if(t>.39&&t<.77)for(let j=0;j<3;j++)circle(170+j*24,401+4*sin(j*2+t*16),6,white);
}
function automate(t){
  fill(black);grid(true,64);
  type('Automation',640,229,130,chrome(0,120,0,127),'center',600,-.08);
  for(let i=0;i<3;i++){
    const x=243+397*i,q=ease((t-.15-i*.38)*2.7),y=391;
    if(i<2){
      line(x+64,y,x+333,y,'#666',1);
      const s=smooth((t-.28-i*.38)/.39);
      line(x+64,y,x+64+269*s,y,white,3);
      circle(x+64+269*s,y,8,'#b7b7b7');
    }
    c.save();c.translate(x,y);c.scale(.77+.23*q,.77+.23*q);
    circle(0,0,65,'#777');circle(0,0,64,q>.6?white:'#161616');
    const col=q>.6?ink:'#777';
    if(i===0){
      c.beginPath();c.roundRect(-25,-20,50,33,9);c.moveTo(-15,13);c.lineTo(-15,24);c.lineTo(-3,13);c.lineWidth=3;c.strokeStyle=col;c.stroke();
      for(let j=-1;j<2;j++)circle(j*10,-3,2,col);
    } else if(i===1){
      circle(0,-10,13,col);c.fillStyle=col;c.beginPath();c.arc(0,23,21,PI,TAU);c.fill();
    } else {line(-23,-2,-7,15,col,5);line(-9,15,22,-17,col,5);}
    c.restore();
    type(['New enquiry','CRM profile','Visit booked'][i],x,539,37,q>.5?white:'#777','center',500,-.03);
  }
  frame('WORKFLOW DESIGN',6);
}
function crm(t){
  fill(white);
  frame('CRM & DASHBOARDS',7,false);
  c.save();c.translate(0,220*(1-ease(3*t)));
  round(black,62,96,1156,522,24);
  type('Appointments',107,174,52,white);
  micro('TODAY',1168,163,'#eee','right',20);
  line(106,206,1174,206,'#555');
  const times=['09:00','11:00','13:00','15:00','17:00'];
  times.forEach((hr,i)=>{
    const x=109+218*i;
    micro(hr,x,256,'#ccc','left',18);line(x,281,x,571,'#555');
  });
  const event=(x,y,w,label,delay,col)=>{
    const q=ease((t-delay)*3);
    if(q===0)return;
    c.save();clip(x,y,w*q,72,10);fill(col,x,y,w,72);
    type(label,x+24,y+45,24,col===white?black:white,'left',500,-.025);c.restore();
  };
  event(109,300,296,'Team check-in',0,'#333');
  event(396,391,299,'Property review',.14,'#454545');
  event(582,300,268,'Client call',.28,'#3a3a3a');
  event(871,482,298,'4 pm   /   New visit',.61,white);
  const x=109+762*smooth(t/.95);line(x,277,x,574,white,2);circle(x,277,5,white);
  c.restore();
}
// Two faces of a rotating residential model. Floor plates and glass share the same projected corners.
function tower(x,y,scale,t,build=1){
  c.save();c.translate(x,y);c.scale(scale,scale)
  const a=.76+.37*sin(t*1.5)
  function point(u,v,h){
    const dx=u*cos(a)-v*sin(a),z=u*sin(a)+v*cos(a),k=1100/(1100-z)
    return [dx*k,(205-h+z*.21)*k]
  }
  function panel(points,color,edge){
    c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()
    c.fillStyle=color;c.fill();c.lineWidth=1;c.strokeStyle=edge;c.stroke()
  }
  for(let j=0;j<13;j++){
    const q=smooth(build*1.6-j*.06)
    if(!q)continue
    const z=j*35,top=z+35*q,r=j>9?101:139
    if(j===12||j===9||q<1)panel([[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>point(u,v,top)),'#39393c','#eee')
    for(let side=0;side<2;side++){
      const pos=(f,h)=>side?point(r,r-2*r*f,h):point(2*r*f-r,r,h)
      for(let k=0;k<9;k++){
        const l=k/9,b=(k+1)/9
        const n=Math.round(32+side*58+32*sin(2*k+t+j*.18)+115*Math.pow(.5+.5*cos(1.3*k+j*.3-5*t),8))
        panel([pos(l,z),pos(b,z),pos(b,top),pos(l,top)],'rgb('+n+','+n+','+n+')','#222')
      }
      panel([pos(0,top-5),pos(1,top-5),pos(1,top),pos(0,top)],side?'#eee':'#aaa','#dadada')
    }
  }
  c.restore()
}
function draft(t){
  fill(black);grid(true);frame('3D WEB DESIGN',1)
  const q=smooth((t+.22)/1.6)
  for(let j=0;j<6;j++){
    c.save();c.translate(640,384);c.rotate(-.22)
    c.beginPath();c.ellipse(0,0,332+j*52,98+j*18,0,0,TAU)
    c.strokeStyle='rgba(255,255,255,'+(.08+.55*Math.pow(.5+.5*sin(j+t*6.28),6))+')'
    c.lineWidth=2;c.stroke();c.restore()
  }
  tower(640,344,.94,t,q)
  micro('RESIDENCES    /    INTERACTIVE MODEL',640,668,'#ddd','center',18)
}
function platform(t,billing){
  fill('#090909');grid(true)
  const silver='#c9c9c9'
  frame(billing?'ACCOUNTING AUTOMATION':'CUSTOM SaaS',billing?9:8)
  const progress=smooth((t-.16)/1.15)
  c.save();c.translate(0,160*(1-ease(2.6*t)))
  round('#191919',70,106,1140,528,25,'#525252')
  type(billing?'Billing':'Agency subscriptions',117,194,54)
  micro('WORKSPACE   /   DEMO',1162,183,'#b8b8b8','right',18)
  line(117,229,1163,229,'#4f4f4f')
  if(!billing){
    type('Active agents',119,319,35,'#c6c6c6')
    type(String(Math.round(840+416*progress)),111,452,118)
    type('Monthly plan',121,552,30,silver)
    for(let i=0;i<12;i++){
      const h=12+ease((t-i*.075)*1.45)*[54,70,123,101,88,154,190,181,218,206,262,292][i]
      round(i===11?silver:'#eeeeee',538+i*52,566-h,36,h,7)
    }
  }else{
    for(let i=0;i<3;i++){
      const y=280+i*108,done=t>.28+i*.41
      round(done?'#303030':'#222222',112,y,1056,80,13)
      type('INV–0'+(318+i),139,y+51,28,white)
      type(['Monthly plan','Agency licence','Support plan'][i],385,y+51,29,white,'left',400)
      type(done?['Invoice sent','Payment matched','Reminder sent'][i]:'Queued',1126,y+51,29,done?silver:'#979797','right')
    }
  }
  c.restore()
}
function signature(t){
  fill(black)
  c.save();c.translate(640,360);c.rotate(-.055+.03*t)
  round('#121212',-524,-174,1048,348,10,'#ddd')
  type('WAWZN',-451,53,176,white)
  arrow(377,0,'#d0d0d0',4+ease(t)*.7)
  c.restore()
  micro('WAWZN.COM',640,641,'#d0d0d0','center',25)
}
const grain=createCanvas(256,256),gc=grain.getContext('2d')
for(let i=0;i<65536;i++){
  gc.fillStyle='rgba(255,255,255,'+(.018*Math.random())+')'
  gc.fillRect(i%256,Math.floor(i/256),1,1)
}
const noise=c.createPattern(grain,'repeat')
const scenes=[draft,store,mobile,voice,chat,automate,crm,t=>platform(t,false),t=>platform(t,true),signature];
function render(f){
  const local=f%48;
  c.save();scenes[Math.floor(f/48)](local/FPS);c.restore();
  // A soft, moving reflection every two beats.
  const phase=(f%24)/24
  c.save();c.globalCompositeOperation='screen'
  c.translate(-300+phase*1880,360);c.rotate(.28)
  fill(gradient(-220,0,220,0,['#fff0','#ffffff08','#ffffff22','#ffffff08','#fff0']),-220,-680,440,1360)
  c.restore()
  fill(noise);
}

// 120 BPM. Kick, a muted bass ostinato, hats, chord stabs and delayed chimes.
function soundtrack(){
  const sr=44100,pcm=Buffer.alloc(sr*2*SECONDS),keys=[55,55,65.406,48.999,55,55,73.416,65.406,48.999,55];
  let seed=314159,prevNoise=0;
  for(let i=0;i<sr*SECONDS;i++){
    const t=i/sr,beat=t%.5,bar=t%2,j=Math.floor(t/2),freq=keys[j];
    seed=(1664525*seed+1013904223)>>>0;
    const random=seed/2147483648-1, high=random-prevNoise;prevNoise=random;
    const kick=sin(TAU*(52*beat+1.55*(1-Math.exp(-beat*63))))*Math.exp(-beat*12);
    const u=(t+.25)%.5,bass=sin(TAU*freq*u)+.16*sin(TAU*freq*2*u);
    let sample=.5*kick+.22*bass*sat(u*170)*Math.exp(-u*8);
    sample+=.041*high*Math.exp(-u*29);
    if(j>0&&j<9){
      sample+=.032*high*Math.exp(-(t%.125)*112);
      if(t%1>.5)sample+=.12*random*Math.exp(-beat*22);
      for(const delay of [0,.375,.75]){
        const phase=(t+2-delay)%2;
        if(phase>.96)continue;
        const synth=[4,6,9.51,12].reduce((sum,n)=>sum+sin(TAU*freq*n*phase),0);
        sample+=.038*synth*sat(phase*180)*Math.exp(-phase*5-delay*2.8);
      }
    }
    if(bar>1.71&&j<9)sample+=.026*high*pow((bar-1.71)/.29,3);
    for(const delay of [8.02,8.8,12.72]){
      const phase=t-delay;if(phase<0||phase>1)continue;
      const note=delay===8.02?660:880;
      sample+=.052*(sin(TAU*note*phase)+.3*sin(TAU*note*1.5*phase))*sat(phase*190)*Math.exp(-phase*6);
    }
    pcm.writeInt16LE(Math.round(21900*Math.tanh(sample)*sat((SECONDS-t)*4)),2*i);
  }
  return pcm;
}
async function main(){
  for(const key of ['profile','hand']){
    const img=await loadImage('dist/edition/media/'+key+'.webp'),layer=createCanvas(img.width,img.height),g=layer.getContext('2d');
    g.drawImage(img,0,0);
    const data=g.getImageData(0,0,img.width,img.height),p=data.data;
    for(let i=0;i<p.length;i+=4){
      const gray=.299*p[i]+.587*p[i+1]+.114*p[i+2];
      p[i]=p[i+1]=p[i+2]=gray;
    }
    g.putImageData(data,0,0);photos[key]=layer;
  }
  if(process.argv.includes('--proof')){
    const sheet=createCanvas(880,2480),s=sheet.getContext('2d');
    for(let scene=0;scene<10;scene++)for(let i=0;i<2;i++){
      render(scene*48+[11,35][i]);
      s.drawImage(film,440*i,248*scene,440,248);
    }
    fs.writeFileSync(path.join(os.tmpdir(),'wawzn-motion-proof.jpg'),sheet.toBuffer('image/jpeg',91));return;
  }
  const dir='dist/edition/media';fs.mkdirSync(dir,{recursive:true});
  const raw=path.join(os.tmpdir(),'wawzn-track-'+process.pid+'.pcm');
  fs.writeFileSync(raw,soundtrack());
  try{
    const ff=spawn(require('@ffmpeg-installer/ffmpeg').path,[
      '-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','24','-i','-',
      '-f','s16le','-ar','44100','-ac','1','-i',raw,'-c:v','libx264','-preset','veryfast','-crf','22',
      '-threads','4','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','aac','-b:a','112k',dir+'/reel.mp4'
    ],{stdio:['pipe','inherit','inherit']});
    const done=once(ff,'close');
    for(let f=0;f<FPS*SECONDS;f++){
      render(f);if(f===42)fs.writeFileSync(dir+'/reel.jpg',film.toBuffer('image/jpeg',94));
      if(!ff.stdin.write(Buffer.from(film.data())))await once(ff.stdin,'drain');
    }
    ff.stdin.end();
    const [code]=await done;if(code!==0)throw new Error('FFmpeg exited with '+code);
  }finally{fs.unlinkSync(raw);}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
