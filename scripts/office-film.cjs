// Eight seconds of autonomous desk activity. Run from project root with
// @napi-rs/canvas and @ffmpeg-installer/ffmpeg available to Node.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const S=1254,FPS=24,T=8,frames=FPS*T,TAU=Math.PI*2;
const {sin,cos,abs,pow,min,max,exp}=Math;
const board=createCanvas(S,S),c=board.getContext('2d');
const sat=x=>max(0,min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
const frac=t=>t-Math.floor(t),cycle=(t,d)=>frac(t/d)*d;
const W='#fff',B='#161616';
let photo;
function shade(x,y,x1,y1,colors){
  const g=c.createLinearGradient(x,y,x1,y1);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function line(x,y,u,v,col,w){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function rect(x,y,w,h,col,r=0){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
}
function circle(x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
}
function glow(x,y,rx,ry,alpha){
  c.save();c.translate(x,y);c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(255,255,255,'+alpha+')');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function check(x,y,r,col,w,q=1){
  const a=sat(q*2.7),b=sat((q-.37)/.63);
  if(a)line(x-r,y,x-r+.74*r*a,y+.64*r*a,col,w);
  if(b)line(x-.26*r,y+.64*r,x-.26*r+1.26*r*b,y+.64*r-1.35*r*b,col,w);
}
// Cover only the emissive strips. Feather the edges into the existing dark
// glass to keep the head's outer silhouette and glossy casing intact.
const robots=[
  {eyes:[[289.6,380.3,-.20],[343.1,362,-.19]],blinks:[.8,3.48,3.8,6.45],
    looks:[[0,2,6],[.83,7,-5],[2.6,3,6],[4.05,-6,2],[5.67,6,-6],[7.21,2,6]],
    happy:[2.0,6.9]},
  {eyes:[[915.4,401.7,.167],[970.1,423.7,.217]],blinks:[1.72,4.32,7.08],
    looks:[[0,-5,5],[1,-7,-5],[2.63,-3,7],[4.36,-8,-3],[5.95,6,4],[6.99,-5,5]],
    happy:[1.18,5.04]},
  {eyes:[[319.6,870,.035],[374.7,857,.022]],blinks:[.41,2.45,5.59,7.73],
    looks:[[0,6,-6],[.88,2,7],[2.38,7,-4],[4.24,-5,3],[5.4,3,7],[6.42,6,-6]],
    happy:[1.52,4.62]},
  {eyes:[[889.8,855.6,.26],[953.5,874.2,.29]],blinks:[1.34,2.91,4.74,6.34],
    looks:[[0,-2,6],[1.2,6,4],[2.16,8,-7],[3.2,-3,6],[5.15,6,3],[6.1,8,-7],[7.12,-2,6]],
    happy:[2.38,6.5]},
];
function visor(robot,t){
  let dx=robot.looks[0][1],dy=robot.looks[0][2];
  for(const [start,x,y] of robot.looks){
    const a=smooth((t-start)/.23);
    dx+=(x-dx)*a;dy+=(y-dy)*a;
  }
  const smile=max(...robot.happy.map(start=>smooth((t-start)/.2)*smooth((start+.8-t)/.26)));
  const blink=max(...robot.blinks.map(start=>smooth((t-start+.105)/.095)*smooth((start+.16-t)/.16)));
  for(const [x,y,angle] of robot.eyes){
    c.save();c.translate(x,y);c.rotate(angle);
    const dim=c.createRadialGradient(0,0,16,0,0,27);
    dim.addColorStop(0,'#0b0b0b');dim.addColorStop(.68,'#0c0c0c');dim.addColorStop(1,'#0c0c0c00');
    c.save();c.scale(1,1.51);c.fillStyle=dim;c.fillRect(-28,-28,56,56);c.restore();
    c.translate(dx,dy);
    const h=(1-blink)*(1-smile)*15.3,w=smile*7+blink*3;
    const thickness=11.4-blink*6.9-smile*2.7;
    glow(0,0,22,23+h,.20-.13*blink);
    c.save();c.shadowBlur=6;c.shadowColor='#ffffffaa';
    c.beginPath();c.moveTo(-w,h*.6+smile*5);
    c.quadraticCurveTo(0,-smile*17,w,h*.6+smile*5);
    if(h>.02){
      c.beginPath();c.moveTo(-w,h+smile*4);
      c.bezierCurveTo(-w,h*.35-smile*14,0,-h-smile*14,w,-h+smile*4);
    }
    c.strokeStyle=W;c.lineWidth=thickness;c.stroke();c.restore();c.restore();
  }
}
function chart(t){
  const u=cycle(t+.8,4);
  const prog=smooth(u/1.9)*(1-smooth((u-3.42)/.58));
  const bg=shade(408,262,565,341,['#e3e2e3','#d9d8d9','#d6d5d6','#cfcecf']);
  rect(405,239,162,141,bg);
  const ys=[17,27,43,65,88];
  ys.forEach((height,i)=>{
    const x=418+29.5*i,h=6+(height-6)*smooth((u-i*.225)/.72)*(1-smooth((u-3.4)/.6));
    c.save();c.shadowColor='#0004';c.shadowBlur=3;c.shadowOffsetY=1;
    rect(x,370-h,21,h,shade(x,370-h,x+8,370,['#6c6c6c','#363636']),1.7);c.restore();
  });
  // Quadratic arrow, with its head tangent to the plotted path.
  const p=prog,x=416+160*p-20*p*p,y=337-12*p-78*p*p;
  if(p<.02)return;
  c.beginPath();c.moveTo(416,337);c.quadraticCurveTo(416+80*p,337-6*p,x,y);
  c.strokeStyle=B;c.lineWidth=4;c.stroke();
  c.save();c.translate(x,y);c.rotate(Math.atan2(-12-156*p,160-40*p));
  c.scale(sat(p*5),sat(p*5));c.beginPath();c.moveTo(5,0);c.lineTo(-16,-10);c.lineTo(-16,10);c.closePath();c.fillStyle=B;c.fill();c.restore();
}
function steam(t,x,y){
  c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<3;j++){
    const a=TAU*t/4+j*2.1;
    const stroke=shade(x,y,x,y-76,['#fff1','#fff5','#fff2','#fff0']);
    for(let pass=0;pass<2;pass++){
      c.beginPath();
      for(let i=0;i<=50;i++){
        const u=i/50,xx=x-9+j*9+(3+u*6)*sin(u*7-a)+4*sin(u*11+a*2);
        if(!i)c.moveTo(xx,y);else c.lineTo(xx,y-u*(68+8*cos(a)));
      }
      c.globalAlpha=(pass?.99:.21)*(.72+.28*sin(a));c.strokeStyle=stroke;c.lineWidth=pass?1.75:7;c.stroke();
    }
  }
  c.restore();
}
function voice(t,x,y,count,step,amp){
  const p=TAU*t/4;
  const volume=.12+.88*smooth((sin(p*2)+.74)*.82);
  for(let i=0;i<count;i++){
    const u=i/(count-1),w=.49+.32*cos(u*12+p*10)+.17*sin(u*42+p*7);
    const h=3+volume*amp*pow(sin(Math.PI*u),.7)*w;
    rect(x+step*i-1.55,y-h*.5,3.1,h,'#ffffffe8',1.55);
  }
}
function designer(t){
  const q=t/4*TAU,x=804,y=399+4*cos(q),size=21+1.1*sin(q*3);
  // Volumetric projection and a rotating dimensional wire model.
  const pts=[];
  for(let i=0;i<8;i++){
    const a=(i&1?1:-1),b=(i&2?1:-1),d=(i&4?1:-1);
    const X=a*cos(q)-d*sin(q),Z=a*sin(q)+d*cos(q),pitch=.38+.24*sin(q);
    const Y=b*cos(pitch)-Z*sin(pitch),depth=b*sin(pitch)+Z*cos(pitch);
    pts.push([x+X*size*(1+depth*.07),y+Y*size*(1+depth*.07),depth]);
  }
  const beam=shade(0,404,0,463,['#ffffff00','#ffffff08','#ffffff32']);
  c.fillStyle=beam;c.beginPath();c.moveTo(x-39,y);c.lineTo(x+39,y);c.lineTo(834,462);c.lineTo(798,459);c.closePath();c.fill();
  glow(819,460,54,7,.47);glow(x,y,62,59,.17);
  for(let i=0;i<8;i++){
    const p=pts[i];
    for(const b of [1,2,4])if(!(i&b)){
      const d=pts[i+b],front=p[2]+d[2]>.01;
      line(p[0],p[1],d[0],d[1],front?'#fff':'#ffffff69',front?2.3:1.4);
    }
    circle(p[0],p[1],p[2]>0?2.6:1.6,W);
  }
  // Pivot a fresh chrome stylus shaft around the original fingertip.
  line(843,409,856,435,'#0d0d0d',11);
  c.save();c.translate(857.5,435);
  c.rotate(-.47+.19*sin(q*4)+.081*sin(q*7));
  line(0,-31,0,0,'#282828',8);
  line(-1.1,-31,-1.1,-1,'#b9b9b9',3.2);
  line(-1.9,-31,-1.9,-2,'#fff',.92);
  line(2.7,-31,2.7,-2,'#777',1.1);
  rect(-4,-29,8,2,1,'#0007');c.restore();
}
function dots(t,x,y,r,delay){
  const u=cycle(t-delay,4);
  c.save();c.translate(x,y);
  const w=r*5.3,h=r*1.96;
  rect(-w,-h,2*w,2*h,shade(-w,0,w,0,['#e2e1e2','#dbdadb','#d2d1d2']),h);
  for(let i=0;i<3;i++){
    const beat=pow(sat(sin((u-.14*i)*TAU/.85)),2)*smooth(u*7)*smooth((2-u)*4);
    const xx=(i-1)*r*3.45,yy=-r*1.13*beat;
    const col=shade(xx-r,yy-r,xx+r,yy+r,['#fff','#bcbcbc','#676767','#383838']);
    c.save();c.shadowColor='#0007';c.shadowBlur=3;c.shadowOffsetY=3;
    circle(xx,yy,r*(1+.13*beat),col);
    circle(xx,yy,r*.82,'rgba(0,0,0,'+beat*.73+')');c.restore();
  }
  c.restore();
}
function support(t){
  dots(t,494,757,7.7,0);dots(t,537,846,6.1,2);
  const a=TAU*t/4;
  glow(322,931,24,22,.33+.21*sin(10*a));
  circle(324,931,4.1,'rgba(255,255,255,'+(.51+.36*sin(10*a))+')');
  voice(t+.53,352,932,7,5,18);
}
function shipping(t){
  const u=cycle(t+.25,4),beam=smooth((u-.16)/1.4);
  const scan=smooth(u/.34)*smooth((1.93-u)/.4),y=1001+54*beam;
  // Dynamic barcode on the package and moving reflected light.
  c.save();c.translate(889,1018);c.rotate(-.011);
  rect(0,0,64,34,'#eee',2);
  const bars=[2,1,2,3,1,4,2,1,3,2,4,1,1,2];
  let dx=5;
  for(const w of bars){rect(dx,5,w,24,'#262626');dx+=w+1.8;}
  c.restore();
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=scan;
  glow(921,y,85,19,.57);line(862,y,979,y,'#fff',3.25);
  c.restore();
  const q=smooth((u-1.68)/.31)*smooth((3.85-u)/.41);
  if(q>.01){
    c.save();c.translate(946,998);c.scale(q,q);
    glow(0,0,47,47,.4);circle(0,0,24,B);circle(0,0,21,W);check(0,0,11,B,4,sat((u-1.81)*4));c.restore();
  }
  const k=cycle(t+.18,8);
  for(let i=0;i<13;i++){
    const x=1049+(i%5)*25.7,y=765+Math.floor(i/5)*21.7;
    const a=smooth((k-.52*i)/.32)*smooth((7.93-k)/.57);
    if(a>0)check(x,y,6.4,'#282828',3,a);
  }
  const tape=TAU*t*1.25;
  for(let i=0;i<4;i++){
    const p=tape+i*Math.PI/2;
    line(855+4*cos(p),945+6*sin(p),855+6*cos(p),945+9*sin(p),'#fff9',1.4);
  }
}
function render(f){
  const t=f/FPS;
  c.drawImage(photo,0,0,S,S);c.lineCap='round';c.lineJoin='round';
  for(const robot of robots)visor(robot,t);
  chart(t);voice(t,447,425,16,5.6,32);steam(t,185,524);
  designer(t);support(t);steam(t+1.13,225,1000);shipping(t);
}
async function main(){
  photo=await loadImage('dist/edition/media/office.webp');
  if(process.argv.includes('--proof')){
    const sheet=createCanvas(S,2*S),s=sheet.getContext('2d');
    [1.51,2.55].forEach((t,i)=>{render(t*FPS);s.drawImage(board,0,i*S)});
    fs.writeFileSync(path.join(os.tmpdir(),'wawzn-office-proof.jpg'),sheet.toBuffer('image/jpeg',95));return;
  }
  const ff=spawn(require('@ffmpeg-installer/ffmpeg').path,[
    '-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',S+'x'+S,'-r','24','-i','-',
    '-an','-c:v','libx264','-preset','fast','-crf','17','-threads','4','-pix_fmt','yuv420p',
    '-movflags','+faststart','dist/edition/media/office.mp4'
  ],{stdio:['pipe','inherit','inherit']});
  const done=once(ff,'close');
  for(let f=0;f<frames;f++){
    render(f);
    if(!ff.stdin.write(Buffer.from(board.data())))await once(ff.stdin,'drain');
  }
  ff.stdin.end();const [code]=await done;if(code!==0)throw new Error('FFmpeg exited with '+code);
}
main().catch(error=>{console.error(error);process.exitCode=1});
