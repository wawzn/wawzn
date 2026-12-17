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

// Solid polished sphere with a slowly rotating studio reflection.
const size=748, obj=createCanvas(size,size), o=obj.getContext('2d');
const pixels=o.createImageData(size,size);
function shape(t,x,y,width){
  const a=sin(.8*t),b=cos(.8*t);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const nx=(2*i+1)/size-1,ny=(2*j+1)/size-1,r2=nx*nx+ny*ny;
    if(r2>=1)continue;
    const nz=sqrt(1-r2),rx=2*nx*nz,ry=2*ny*nz,rz=2*nz*nz-1;
    const q=ry+.28*rx+.15*rz,p=rx*a+rz*b;
    const value=10+58*max(0,-q)+246*pow(1-nz,4)
      +195*smooth(1-abs(q+.63)*2.7)+86*sat(1-abs(q+.19)*40)
      +172*smooth(1-abs(p-.42)*3.5)+95*sat(1-abs(q-.73)*8)
      +185*sat(1-abs(q-.39)*45);
    const k=(j*size+i)*4;
    pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=value;pixels.data[k+3]=255;
  }
  o.putImageData(pixels,0,0);
  c.drawImage(obj,x-width/2,y-width/2,width,width);
}
function grid(dark,step=80){
  const color=dark?'#ffffff12':'#00000018';
  for(let x=W/2%step;x<W;x+=step)line(x,0,x,H,color);
  for(let y=H/2%step;y<H;y+=step)line(0,y,W,y,color);
}
function titles(t,end){
  fill(black);
  const g=c.createRadialGradient(630,355,30,630,355,510);
  g.addColorStop(0,'#383838');g.addColorStop(1,black);fill(g);grid(true);
  const grow=ease(t*1.8),h=end?0:smooth((t-1.56)/.44);
  shape(t+(end?4:0),640,352,412+122*grow+920*h);
  const word='WAWZN';
  c.save();c.translate(W/2,357);const s=1+.4*h;c.scale(s,s);
  for(let i=0;i<5;i++){
    const q=ease(t*2.7-i*.16);
    c.save();clip(-620,-136,1240,250);
    const left=[-437,-196,45,260,452][i];
    c.shadowColor='#0009';c.shadowBlur=20;
    type(word[i],left,94+245*(1-q),277,'white','center',700,0);c.restore();
  }
  c.restore();
  frame(end?'WORLDWIDE':'STUDIO REEL',end?10:1);
}
function store(t){
  fill(white);
  const slide=ease(t*2.2),off=(1-slide)*540;
  c.save();c.translate(0,off);
  photo('portrait',624,0,656,H,.5,.46,1.12-.05*t);
  fill(gradient(0,0,0,132,['#000','#000b','#0000']),624,0,656,132);
  type('AURAL',56,72,34,ink,'left',700,-.05);
  micro('SHOP    COLLECTION    ABOUT',850,66,white,'center',17);
  micro('BAG  ('+(t>1.47?'1':'0')+')',1230,66,white,'right',17);
  line(53,102,624,102,'#0005');line(624,102,1227,102,'#fff5');
  micro('01  /  WIRELESS HEADPHONES',57,196,black);
  c.save();clip(0,209,615,270);
  type('Wear the',48,323+(1-slide)*230,128,ink,'left',700,-.08);
  type('wave.',48,437+(1-ease(t*2-.25))*220,128,ink,'left',700,-.08);c.restore();
  round(t>1.47?'#494949':black,55,504,292,76,45);
  type(t>1.47?'Added to bag':'Add to bag',91,552,27,white,'left',500,-.025);
  arrow(296,542,white,.74);
  micro('WEB DESIGN   /   E-COMMERCE',56,672,ink);
  cursor(709-431*smooth((t-.37)/1.01),524+22*smooth((t-.37)/1.01),1-.28*sin(PI*sat((t-1.37)*5)));
  c.restore();
  if(t<.44){
    c.save();clip(0,0,W,(1-smooth(t/.44))*H);fill(black);
    tall('SOUND',640,570,517,white);c.restore();
  }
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
  photo('profile',-147,-296,294,356,.47,.49,1.07);
  round(black,-48,-283,96,25,18);
  type('AURAL',-128,103,27,black);
  type('Wireless headphones',-126,134,20,black,'left',400,-.02);
  line(-126,152,126,152,'#aaa');
  type('Polished silver',-126,190,18,black,'left',400,-.01);
  circle(111,182,13,chrome(95,169,31,27));
  round(black,-126,211,252,57,32);
  type('Checkout',0,248,21,white,'center',600,-.035);
  fill(black,-46,282,92,4);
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
  bubble(.04,58,231,465,'Can I book for 4 pm?',false);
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
      circle(x+64+269*s,y,5,'#eee');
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
  event(396,391,299,'Project review',.14,'#454545');
  event(582,300,268,'Client call',.28,'#3a3a3a');
  event(871,482,298,'4 pm   /   New visit',.61,white);
  const x=109+762*smooth(t/.95);line(x,277,x,574,white,2);circle(x,277,5,white);
  c.restore();
}
function people(t){
  const i=min(3,Math.floor(t*2));
  const [f,x,y]=[['visor',.48,.33],['portrait',.44,.375],['hands',.5,.49],['portal',.50,.52]][i];
  photo(f,0,0,W,H,x,y,1.04+.07*(t%1));fill('#0009');
  frame('STRATEGY & DEVELOPMENT',8);
  const label=['Plan.','Design.','Build.','Launch.'][i],a=ease((t%.5)*7);
  type(label,640,447+(1-a)*100,236,white,'center',700,-.063);
}
function together(t){
  fill(white);frame('DIGITAL STUDIO',9,false);
  const u=smooth((t-.72)*2.2);
  c.save();clip(0,219,W,251);
  type('One team.',640,429-280*u,228,ink,'center',700,-.069);
  type('One system.',640,429+280*(1-u),219,ink,'center',700,-.069);
  c.restore();
  const d=198*(1-u)+430*u;
  for(let i=0;i<5;i++)circle(640+(i-2)*d/5,555,7,ink);
}

// Thin lateral cuts at section boundaries; no full-screen flash frames.
const copy=createCanvas(W,H),ctx2=copy.getContext('2d');
function glitch(f){
  ctx2.drawImage(film,0,0);
  for(let i=0;i<10;i++){
    const y=Math.floor((i*61+f*73)%H),h=5+(i*17+f)%53,dx=sin(f*7+i*1.13)*72;
    c.drawImage(copy,0,y,W,h,dx,y,W,h);
  }
}
const scenes=[t=>titles(t,false),store,mobile,voice,chat,automate,crm,people,together,t=>titles(t,true)];
function render(f){
  const local=f%48;
  c.save();scenes[Math.floor(f/48)](local/FPS);c.restore();
  if(local>45&&f<432)glitch(f);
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
  for(const key of ['portrait','profile','visor','hand','hands','portal']){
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
      '-f','s16le','-ar','44100','-ac','1','-i',raw,'-c:v','libx264','-preset','veryfast','-crf','19',
      '-threads','4','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','aac','-b:a','112k',dir+'/reel.mp4'
    ],{stdio:['pipe','inherit','inherit']});
    const done=once(ff,'close');
    for(let f=0;f<FPS*SECONDS;f++){
      render(f);if(f===29)fs.writeFileSync(dir+'/reel.jpg',film.toBuffer('image/jpeg',94));
      if(!ff.stdin.write(Buffer.from(film.data())))await once(ff.stdin,'drain');
    }
    ff.stdin.end();
    const [code]=await done;if(code!==0)throw new Error('FFmpeg exited with '+code);
  }finally{fs.unlinkSync(raw);}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
