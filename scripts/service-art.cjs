// Original product concept studies. Run from the repository root, @napi-rs/canvas.
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const fs=require('node:fs');
GlobalFonts.registerFromPath('dist/edition/geist.woff2','Geist');
const surface=createCanvas(2048,2048),c=surface.getContext('2d');
const out=createCanvas(1024,1024),sheet=createCanvas(1200,600);
const white='#f7f7f7',sub='#aaa',black='#090909',tau=Math.PI*2;
const metal=['#555','#f8f8f8','#979797','#333','#eee','#888','#fff','#333'];
let index=0;
function grad(x,y,w,h,colors){
  const g=c.createLinearGradient(x,y,x+w,y+h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function rect(x,y,w,h,r,fill,stroke,width=1){
  c.beginPath();c.roundRect(x,y,w,h,r);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function txt(s,x,y,size,col=white,weight=500,alignment='left',spacing=-.035){
  c.fillStyle=col;c.font=weight+' '+size+'px Geist';c.textAlign=alignment;
  c.letterSpacing=spacing*size+'px';c.fillText(s,x,y);
}
function line(points,color=white,w=2){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
}
function disk(x,y,r,col,edge,w=1){
  c.beginPath();c.arc(x,y,r,0,tau);
  if(col){c.fillStyle=col;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function haze(x,y,rx,ry,amount){
  c.save();c.translate(x,y);c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(255,255,255,'+amount+')');g.addColorStop(1,'#fff0');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function arrow(x,y,col=white,r=13){
  line([[x-r,y+r],[x+r,y-r],[x-r*.7,y-r]],col,3);
  line([[x+r,y-r],[x+r,y+r*.7]],col,3);
}
function check(x,y,r,col){
  line([[x-r,y],[x-r*.18,y+r*.75],[x+r,y-r*.64]],col,4);
}
function start(a=0){
  c.setTransform(2,0,0,2,0,0);c.lineJoin='round';c.lineCap='round';
  rect(0,0,1024,1024,0,'#000');haze(512,481,479,430,.19);haze(482,827,463,89,.09);
  c.save();c.translate(512,512);c.rotate(a);c.translate(-512,-512);
}
function save(name){
  c.restore();
  const o=out.getContext('2d');o.imageSmoothingQuality='high';o.drawImage(surface,0,0,1024,1024);
  fs.writeFileSync('dist/edition/media/service-'+name+'.webp',out.toBuffer('image/webp',94));
  sheet.getContext('2d').drawImage(out,index%4*300,Math.floor(index/4)*300,300,300);index++;
}
function panel(x,y,w,h,r=35,colors=['#373737','#161616','#090909','#1d1d1d']){
  c.save();c.shadowColor='#000c';c.shadowBlur=70;c.shadowOffsetY=34;
  rect(x,y,w,h,r,grad(x,y,w*.55,h,colors));c.restore();
  rect(x,y,w,h,r,null,grad(x,y,w,h,metal),2.6);
}
function spark(x,y,r){
  c.save();c.translate(x,y);
  for(let i=0;i<7;i++){line([[0,-r],[0,r]],white,r*.13);c.rotate(Math.PI/7)}
  c.restore();
}
function websites(){
  start(-.07);
  panel(91,215,842,580,27,['#fafafa','#eee']);
  txt('FORM®',135,275,28,black,690);
  txt('Work      Studio      Contact',879,273,19,black,500,'right');
  line([[135,297],[885,297]],'#bbb',1.2);
  c.save();rect(135,323,750,367,3,grad(135,323,468,367,['#444','#bbb','#fff']));c.clip();
  // A cantilevered facade, rendered as alternating metal fins.
  for(let i=0;i<61;i++){
    const x=379+i*10,b=426+42*Math.sin(i*.066)-i*1.8;
    rect(x,b,11,485,0,grad(x,b,11,0,['#070707','#222','#555','#0a0a0a']));
    line([[x,b],[x,b+480]],'#fff6',1);
  }
  for(let i=0;i<81;i++){
    const x=120+i*10,b=574+75*Math.sin(i*.055);
    rect(x,b,11,348,0,grad(x,b,11,0,['#eee','#aaa','#696969','#222']));
    line([[x,b],[x,b+260]],'#fff9',1);
  }
  txt('Spaces.',161,544,148,white,530,'left',-.079);
  c.restore();txt('Selected architecture',135,752,26,black);
  txt('01   /   04',878,750,20,black,550,'right');
  disk(756,628,69,black,'#ffffff91',1);arrow(756,628,white,22);
  save('websites');
}
function mobile(){
  start(.11);
  rect(299,91,426,835,72,grad(299,91,426,835,metal));
  rect(305,98,414,821,66,'#101010','#fff6',2);
  rect(313,106,398,805,59,grad(313,106,160,805,['#303030','#101010','#0a0a0a']));
  rect(454,122,116,31,23,'#000');txt('9:41',354,147,18,white,620);
  txt('Wallet',349,233,53,white,530);disk(650,215,21,'#333');txt('+',650,226,32,white,420,'center');
  for(const [i,v] of ['Coffee','Studio rent'].entries()){
    const y=739+72*i;disk(373,y-9,23,'#272727');arrow(373,y-9,white,7);
    txt(v,417,y,22);txt(['− 6.50','− 720.00'][i],670,y,22,white,540,'right');
  }
  rect(440,886,143,5,4,white);
  c.save();c.translate(470,455);c.rotate(-.29);
  panel(-300,-184,600,368,32,['#adadad','#fafafa','#c4c4c4','#767676','#c0c0c0']);
  c.save();rect(-300,-184,600,368,32);c.clip();
  for(let i=0;i<60;i++)disk(324,146,76+i*4.5,null,'#ffffff6e',1.4);
  c.restore();txt('Orbit',-257,-102,48,black,650);txt('DEBIT',254,-112,20,black,500,'right',.12);
  rect(-254,-47,79,60,12,grad(-254,-47,72,60,metal),'#333',1);
  rect(-231,-40,32,46,8,null,'#666',1.4);
  for(let i=0;i<3;i++)line([[-254,-33+i*16],[-232,-33+i*16]],'#444',1.5);
  txt('••••   3024',-255,132,34,black,500);
  disk(165,106,37,'#0009');disk(213,106,37,'#000b');c.restore();save('mobile-apps');
}
function store(){
  start();panel(236,91,552,818,47,['#242424','#0a0a0a','#161616']);
  txt('MERIDIAN',512,162,23,white,500,'center',.21);
  c.save();c.translate(512,431);c.rotate(.34);
  for(let i=-8;i<=8;i++){
    rect(-91,i*27-15,182,28,6,grad(-91,0,182,0,metal),'#000',2);
    rect(-48,i*27-15,96,28,6,grad(-48,0,96,0,['#111','#999','#eee','#999','#444']),'#333',1);
  }
  rect(155,-20,27,40,6,grad(155,-20,0,40,metal));
  disk(0,0,168,grad(-136,-136,272,272,metal),'#ddd',2);
  disk(0,0,151,grad(-144,-144,244,244,['#222','#777','#111','#080808']),'#000',4);
  for(let i=0;i<60;i++){
    line([[0,-139],[0,i%5?-134:-119]],white,i%5?1:5);c.rotate(tau/60);
  }
  txt('MERIDIAN',0,-62,13,white,520,'center',.09);
  line([[-70,-45],[0,0],[89,-55]],white,7);line([[0,0],[45,107]],'#eee',1.5);
  disk(0,0,8,'#fff','#999',2);c.restore();
  txt('Steel 01',283,744,46);txt('$320',734,742,34,white,500,'right');
  rect(282,783,460,84,42,white);txt('Add to bag',512,838,33,black,560,'center');
  save('online-stores');
}
function social(){
  start(-.12);panel(232,115,559,775,34);
  disk(290,175,26,white);disk(290,175,9,black);txt('NOVA FM',339,185,27);
  for(let i=0;i<3;i++)disk(704+i*14,174,3,white);
  c.save();rect(234,228,555,540,0,grad(234,228,400,540,['#fff','#aaa','#eee']));c.clip();
  txt('ECHO',505,397,181,black,720,'center',-.094);
  disk(584,659,294,'#111');for(let r=97;r<291;r+=3)disk(584,659,r,null,'#323232',1);
  for(let i=0;i<510;i++){
    const t=i*tau/510,k=Math.pow(Math.abs(Math.cos(t+.78)),15);
    line([[584+100*Math.cos(t),659+100*Math.sin(t)],[584+290*Math.cos(t),659+290*Math.sin(t)]],'rgba(255,255,255,'+.41*k+')',4);
  }
  disk(584,659,95,white);txt('A',584,616,21,black);disk(584,659,11,black);c.restore();
  line([[268,809],[314,802],[300,849],[291,825],[268,809],[314,802],[291,825]],white,3);
  txt('New release',343,836,28);line([[707,805],[739,805],[739,847],[723,834],[707,847],[707,805]],white,3);
  panel(639,602,222,94,47,['#111','#303030']);
  c.beginPath();c.moveTo(697,668);c.bezierCurveTo(646,634,693,615,697,637);c.bezierCurveTo(701,615,748,634,697,668);c.fillStyle=white;c.fill();
  txt('1.2K',738,663,40);save('social-media');
}
function whatsapp(){
  start(.055);panel(133,225,731,489,34,['#161616','#242424']);
  c.save();rect(134,226,729,487,34);c.clip();
  for(let i=-16;i<=16;i++){
    line([[i*55,146],[416+i*55,852]],'#ffffff16',7);
    line([[0,i*63],[980,i*63-515]],'#ffffff18',10);
  }
  line([[239,539],[361,474],[411,557],[627,444],[592,384],[705,325]],'#000',20);
  line([[239,539],[361,474],[411,557],[627,444],[592,384],[705,325]],'#fff',7);
  disk(239,539,17,black,white,6);haze(705,326,101,101,.22);
  disk(705,325,34,'#fff2','#fff5');disk(705,325,16,white);
  c.restore();panel(249,600,661,226,36,['#313131','#0b0b0b']);
  disk(321,664,31,white);check(321,662,12,black);
  txt('Order confirmed',379,679,40);
  txt('Delivery by 4 pm',293,771,40,sub,430);
  check(812,758,14,white);check(829,758,14,white);save('whatsapp-automation');
}
function ads(){
  start(-.055);
  for(let r=1;r<6;r++)disk(512,499,86*r,null,'#fff2',1.65);
  haze(510,500,432,350,.18);
  panel(93,300,750,125,64,['#fdfdfd','#ccc']);
  disk(158,354,20,null,black,5);line([[173,369],[192,388]],black,5);txt('Running shoes',227,378,48,black);
  panel(176,460,758,273,42);
  txt('Sponsored',221,521,26,sub,450);txt('Stride Athletics',219,608,57,white,540);
  txt('Explore the new collection',220,676,32,sub);
  disk(832,591,53,white);arrow(832,591,black,17);
  c.save();c.translate(787,614);c.rotate(.16);c.shadowColor='#000';c.shadowBlur=20;
  const p=[[0,0],[17,142],[48,106],[85,169],[114,151],[78,93],[130,84],[0,0]];
  line(p,black,7);c.fillStyle=white;c.fill();c.restore();save('google-ads');
}
function chatbot(){
  start();haze(510,334,372,242,.11);
  for(let i=0;i<105;i++){
    const t=i/104;
    const wave=Math.sin(t*Math.PI)**1.3;
    const h=5+(111+74*Math.cos(t*23)+56*Math.sin(t*44))*wave;
    rect(137+i*7.2,327-h/2,4,h,2,grad(0,327-h/2,0,h,['#444','#fff','#777']));
  }
  rect(373,467,514,107,54,white);txt('Can I change my order?',630,534,39,black,510,'center');
  panel(133,602,651,171,48);spark(201,672,28);
  txt('Yes. Which item would',268,674,39);txt('you like to change?',268,724,39);
  save('ai-chatbots');
}
websites();mobile();store();social();whatsapp();ads();chatbot();
if(process.argv.includes('--proof'))fs.writeFileSync(require('node:path').join(require('node:os').tmpdir(),'service-study.jpg'),sheet.toBuffer('image/jpeg',94));
