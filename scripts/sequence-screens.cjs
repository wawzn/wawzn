// Run from the project root with @napi-rs/canvas available to Node.
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const fs=require('node:fs');
GlobalFonts.registerFromPath('dist/edition/geist.woff2','Geist');
const W=1120,H=740;
const surface=createCanvas(W,H),c=surface.getContext('2d');
const white='#f9f9f9',sub='#bebebe',muted='#ababab';
const rnd=(x,y,w,h,r,fill,stroke,width=1)=>{
  c.beginPath();c.roundRect(x,y,w,h,r);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
};
const grad=(x,y,u,v,colors)=>{
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g;
};
function txt(s,x,y,size=36,col=white,weight=500,alignment='left',track=-.025){
  c.fillStyle=col;c.font=weight+' '+size+'px Geist'; c.textAlign=alignment;
  c.letterSpacing=size*track+'px';c.fillText(s,x,y);
}
function line(points,color=white,w=3){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
}
function disk(x,y,r,col,edge,w=1){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);
  if(col){c.fillStyle=col;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function light(x,y,rx,ry,amount){
  c.save();c.translate(x,y);c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(255,255,255,'+amount+')');g.addColorStop(1,'#fff0');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function tick(x,y,r,col,w){
  line([[x-r,y-1],[x-r*.24,y+r*.72],[x+r,y-r*.63]],col,w);
}
function shell(title,icon){
  c.clearRect(0,0,W,H);c.save();c.lineCap='round';c.lineJoin='round';
  rnd(1,1,W-2,H-2,42,grad(0,0,160,720,['#222222fd','#101010f9','#0c0c0cf9','#171717fb']));c.clip();
  light(735,-180,620,400,.165);light(-66,405,450,640,.045);
  const border=grad(50,0,750,H,['#fff','#777','#393939','#808080','#333','#666']);
  rnd(1,1,W-2,H-2,42,null,border,3);
  light(470,0,438,5,.9);
  line([[53,136],[1067,136]],'#ffffff2d',1.5);
  line([[53,608],[1067,608]],'#ffffff2d',1.5);
  if(icon==='calendar'){
    rnd(61,51,44,42,8,null,white,3.5);
    line([[61,65],[105,65]],white,3.5);
    for(const x of [73,93])line([[x,46],[x,56]],white,3.5);
    for(const x of [74,84,94])disk(x,78,2,white);
  }else{
    for(const [i,h] of [17,29,42].entries())rnd(60+i*17,91-h,10,h,4,['#888','#bbb','#fff'][i]);
  }
  txt(title,135,85,45,white,550);
}
function save(name){
  c.restore();fs.writeFileSync('dist/edition/media/'+name+'.png',surface.toBuffer('image/png'));
}
function booking(){
  shell('Booking','calendar');
  rnd(790,36,272,67,34,'#ffffff0d','#ffffff49',1.5);
  disk(831,69,16,white);tick(831,69,8,'#111',3.5);
  txt('Confirmed',864,82,34,white,500);
  txt('Tomorrow',61,230,45,sub,440);
  txt('10:30',51,368,147,white,530,'left',-.068);
  txt('AM',438,367,74,sub,460);
  // An engraved check medallion, with reflected light on the top bevel.
  const x=897,y=283;
  light(x,y,214,205,.16);
  disk(x,y,109,'#070707',grad(x-100,y-100,x+111,y+105,['#fff','#888','#222','#111','#aaa']),4);
  disk(x,y,104,grad(x,y-104,x+39,y+103,['#eee','#505050','#121212','#666','#bbb']));
  disk(x,y,98,grad(x-55,y-99,x+58,y+109,['#fff','#ccc','#fafafa','#888']), '#ffffff94',1.5);
  light(x-37,y-48,54,36,.5);
  tick(x,y+4,43,'#fff9',15);tick(x,y,43,'#181818',15);
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  for(let i=0;i<7;i++){
    const X=124+i*145,active=i===3;
    if(active){
      light(X,505,128,115,.09);
      rnd(X-59,424,118,149,29,grad(X-55,424,X+54,573,['#fff','#dfdfdf','#c5c5c5']),'#fff',2);
    }else rnd(X-59,424,118,149,29,'#ffffff04','#ffffff22',1.4);
    txt(days[i],X,476,32,active?'#303030':muted,440,'center');
    txt(String(14+i),X,545,52,active?'#070707':white,520,'center');
  }
  c.beginPath();c.moveTo(64,681);c.lineTo(69,673);c.lineTo(69,663);
  c.bezierCurveTo(69,643,98,643,98,663);c.lineTo(98,673);c.lineTo(103,681);
  c.closePath();c.lineWidth=3.2;c.strokeStyle=white;c.stroke();
  line([[81,688],[86,688]],white,3.3);
  txt('Reminder set',131,683,36,white);txt('30 min before',1059,683,35,sub,440,'right');
  save('calendar');
}
function pipeline(){
  shell('Sales pipeline','chart');
  light(959,69,43,43,.18);disk(959,69,8,'#fff');txt('Live',989,82,35);
  txt('Lead saved',58,267,92,white,525,'left',-.055);
  txt('Added to your CRM',62,326,37,sub,440);
  rnd(848,194,212,78,39,'#ffffff0c','#ffffff47',1.5);
  line([[879,248],[909,218],[885,218]],white,3.5);
  line([[909,218],[909,242]],white,3.5);
  txt('+1 lead',929,246,33,white,500);
  const Y=565;
  for(let i=0;i<=6;i++)line([[63+165*i,372],[63+165*i,Y]],'#ffffff19',1.5);
  for(let j=0;j<=2;j++)line([[63,375+95*j],[1053,375+95*j]],'#ffffff1c',1.5);
  function graph(){
    c.beginPath();c.moveTo(63,543);
    c.bezierCurveTo(147,542,158,479,235,486);c.bezierCurveTo(324,498,326,529,409,494);
    c.bezierCurveTo(490,459,536,396,596,415);c.bezierCurveTo(651,433,689,485,770,459);
    c.bezierCurveTo(880,425,879,345,1030,349);
  }
  graph();c.lineTo(1030,Y);c.lineTo(63,Y);c.closePath();
  c.fillStyle=grad(0,330,0,Y,['#ffffff85','#ffffff33','#ffffff00']);c.fill();
  graph();c.save();c.shadowBlur=22;c.shadowColor='#fff9';c.lineWidth=6;
  c.strokeStyle=grad(63,510,1030,349,['#888','#ddd','#fff']);c.stroke();c.restore();
  c.setLineDash([6,8]);line([[1030,350],[1030,Y]],'#ffffff77',2);c.setLineDash([]);
  light(1030,349,66,64,.32);disk(1030,349,22,'#ffffff19','#ffffff7f',2);
  disk(1030,349,11,white);
  disk(84,671,20,white);tick(84,671,10,'#111',4);
  txt('Team notified',131,683,36,white);txt('Just now',1059,683,35,sub,440,'right');
  save('pipeline');
}
booking();pipeline();
