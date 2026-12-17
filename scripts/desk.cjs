// Render the six monochrome UI studies using local Geist fonts and Chrome.
// Requires playwright-core. Run from the project root with node scripts/desk.cjs.
const { chromium } = require('playwright-core')
const path = require('node:path')
const fs = require('node:fs')
const edition = path.join(__dirname, '..', 'dist', 'edition')
const media = path.join(edition, 'media')
const file = name => fs.readFileSync(path.join(edition, name)).toString('base64')
const css = `
@font-face{font-family:Geist;src:url(data:font/woff2;base64,${file('geist.woff2')})}
@font-face{font-family:Mono;src:url(data:font/woff2;base64,${file('geist-mono.woff2')})}
*{margin:0;box-sizing:border-box}
body{font:400 32px/1.15 Geist;letter-spacing:-.04em}
main{width:1080px;height:1080px;position:relative;isolation:isolate;overflow:hidden}
.dark{background:radial-gradient(ellipse at 35% 35%,#303030 0,#0b0b0b 42%,#000 75%);color:white}
.light{background:radial-gradient(ellipse at 40% 65%,#cbcbcb,#fafafa 75%);color:#090909}
.row{display:flex;align-items:center;gap:18px}
.end{margin-left:auto}
.mono{font:450 23px/1.25 Mono;letter-spacing:.02em}
.icon{display:inline-block;vertical-align:middle;flex-shrink:0}
.white{color:#111;background:linear-gradient(170deg,#fff,#f5f5f5);box-shadow:inset 0 0 0 2px #fff,0 3px 0 #aaa,0 5px 1px #eee,0 20px 44px -12px #0003,0 60px 80px -34px #0004}
.black{color:#fff;background:linear-gradient(140deg,#313131,#0f0f0f 34%,#161616 90%,#222);box-shadow:inset 0 0 0 1.8px #ffffff47,0 2px 1px 0 #777,0 5px 2px #111,0 50px 96px -18px #0008}
.axes{position:absolute;inset:0;background:radial-gradient(circle,#fff5 1.7px,transparent 2px) center/36px 36px;mask-image:radial-gradient(#000a,#0003 62%,transparent 81%)}
b,strong{font-weight:540}
.dot{border-radius:50%;width:14px;height:14px;background:white;display:inline-block;box-shadow:0 0 15px #fff8}
`
const paths = {
  search:'M19 19l-5-5 M16 10a6 6 0 1 0-12 0a6 6 0 1 0 12 0',
  person:'M15 8a3 3 0 1 1-6 0a3 3 0 1 1 6 0 M5 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1',
  bell:'M4 17h16c-5-4 0-13-8-13s-3 9-8 13z M10 20h4',
  chat:'M20 11a8 8 0 1 0-15 4l-1 5 5-1a8 8 0 0 0 11-8z M8 10h8 M8 13h5',
  check:'M4 13l5 5L20 6',
  plus:'M5 12h14M12 5v14',
  crm:'M4 7c0-5 16-5 16 0s-16 5-16 0v10c0 5 16 5 16 0V7 M4 12c0 5 16 5 16 0',
  line:'M4 18l7-7 3 3 6-8 M13 6h7v7',
  link:'M5 19L19 5M6 5h13v13',
  send:'M3 5l18 7-18 7 3-7-3-7z M6 12h8',
  back:'M15 5l-7 7 7 7',
  close:'M6 6l12 12M18 6 6 18',
  bag:'M5 8h14l1 12H4L5 8z M8 10V7a4 4 0 1 1 8 0v3',
  clock:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0 M12 6v6l4 2',
}
function icon(name, size=44) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="${paths[name]}"/></svg>`
}
function scene(cls, style, html) {
  return `<style>${style}</style><main class="${cls}">${html}</main>`
}
function crm() {
  function lead(name, value, source) {
    return `<div class="lead"><b>${name}</b><div class="src">${source}</div><div class="mono">${value}</div></div>`
  }
  return scene('dark', `
  section{position:absolute;top:190px;left:110px;width:860px;padding:44px 42px 0;height:675px;border-radius:42px;transform:perspective(1750px) rotateY(-15deg) rotateX(14deg) rotateZ(-5deg)}
  h1{font-size:57px;font-weight:530;letter-spacing:-.055em}
  .new{border-radius:50%;background:white;color:#111;width:64px;height:64px;display:grid;place-items:center}
  .lanes{display:grid;grid-template-columns:1fr 1fr;gap:34px;margin-top:40px}
  .lane{border-top:1px solid #fff4;padding-top:22px;display:grid;align-content:start;gap:20px}
  .lane .row{color:#ccc;font-size:30px;padding-right:15px}
  .lead{background:#ffffff0d;border:1px solid #fff3;padding:28px;border-radius:22px}
  .lead b{font-size:39px}
  .src{font-size:28px;color:#aaa;margin:10px 0 24px}
  .float{position:absolute;left:373px;top:355px;transform:translateZ(50px) rotate(8deg);padding:4px;border-radius:26px;width:435px}
  .float .lead{padding:33px}
  .float .src{color:#555}
  .active{border:2px dashed #fff4;background:#ffffff05;height:198px;border-radius:22px}
  .cursor{position:absolute;left:710px;top:513px;filter:drop-shadow(0 12px 12px #0005)}
  `,`<div class="axes"></div>
  <section class="black">
    <div class="row"><h1>Sales pipeline</h1><div class="new end">${icon('plus')}</div></div>
    <div class="lanes">
      <div class="lane"><div class="row">New leads <span class="end mono">02</span></div>
        ${lead('Atelier One','$8,500','Web enquiry')}${lead('Nova Studio','$3,200','Referral')}</div>
      <div class="lane"><div class="row"><span class="dot"></span> Qualified <span class="end mono">01</span></div>
        <div class="active"></div></div>
    </div>
    <div class="float white">${lead('Form & Field','$12,000','WhatsApp')}</div>
    <svg class="cursor" width="103" height="115" viewBox="0 0 103 115"><path d="M8 7L96 54 55 65 33 105Z" fill="black" stroke="white" stroke-width="6" stroke-linejoin="round"/></svg>
  </section>`)
}
function dashboard() {
  const d='M0 330 C65 300 85 232 132 240 S189 263 226 227 S287 124 335 172 S393 252 440 218 S507 148 550 152 S618 60 663 62 S732 119 792 32'
  return scene('dark', `
    .wrap{width:890px;padding:44px;position:absolute;left:95px;top:200px;height:680px;border-radius:45px;transform:perspective(2000px) rotateX(12deg) rotateY(9deg) rotateZ(4deg)}
    h2{font-size:39px;letter-spacing:-.045em;font-weight:450}
    header{color:#ddd}
    h1{font-weight:500;font-size:106px;letter-spacing:-.079em;margin:6px 0 18px}
    .period{padding:12px 24px;border:1px solid #fff5;border-radius:50px;font-size:27px}
    .label{position:absolute;right:80px;top:140px;transform:rotate(-4deg);border-radius:24px;padding:14px 22px;font-size:45px;font-weight:550;letter-spacing:-.06em}
    svg.chart{overflow:visible;filter:drop-shadow(0 0 24px #fffa)}
    .dates{display:flex;justify-content:space-between;color:#ccc;margin-top:16px}
    .backlight{position:absolute;inset:0;background:radial-gradient(ellipse at center,#fafafa,#111 57%,#000 77%)}
  `,`<div class="backlight"></div><div class="axes"></div><div class="wrap black">
    <header class="row"><span class="dot"></span><h2>Monthly orders</h2><div class="end period">30 days</div></header>
    <h1>2,840</h1><div class="row label white">${icon('line')}18.4%</div>
    <svg class="chart" width="792" height="370" viewBox="0 0 792 370">
      <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <path d="M0 32H792M0 140H792M0 248H792M0 356H792" stroke="#fff3" stroke-width="1" stroke-dasharray="10 10"/>
      <path d="${d}V356H0Z" fill="url(#fill)"/>
      <path d="${d}" stroke="white" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="792" cy="32" r="31" fill="#fff3"/><circle cx="792" cy="32" r="12" fill="white"/>
    </svg>
    <div class="dates mono"><span>01 NOV</span><span>10 NOV</span><span>20 NOV</span><span>30 NOV</span></div>
  </div>`)
}
function seo() {
  return scene('light',`
    main{background:linear-gradient(159deg,#fcfcfc 0%,#d7d7d7 52%,#fff 80%)!important}
    .plane{position:absolute;top:215px;left:128px;width:835px;transform:perspective(1800px) rotateY(-11deg) rotateX(12deg) rotateZ(-6deg)}
    .search{border-radius:100px;padding:33px 36px;font-size:48px;letter-spacing:-.05em;gap:23px;position:relative;z-index:3}
    .search i{width:3px;height:56px;background:#fff;margin-left:-17px}
    .hit{padding:40px;border-radius:40px;position:relative}
    .first{margin:40px 0 0 26px;z-index:2}
    .second{margin:-16px 85px 0 -30px;transform:scale(.96);opacity:.75}
    b{font-size:52px;letter-spacing:-.056em;display:block;margin:24px 0 16px}
    p{font-size:30px;line-height:1.3;max-width:615px;color:#555}
    .disc{height:55px;width:55px;display:grid;place-items:center;border-radius:50%;background:#111;color:white}
    .site{font-size:30px;color:#555}
    .rank{padding:18px 33px;border-radius:90px;transform:rotate(9deg);position:absolute;right:-27px;bottom:173px;z-index:4;font-size:34px}
    .underlay{position:absolute;inset:0;opacity:.27;background:repeating-radial-gradient(circle at 43% 53%,transparent 0 31px,#aaa 32px,transparent 33px);mask-image:radial-gradient(black,transparent 70%)}
  `,`<div class="underlay"></div><div class="plane">
    <div class="row search black">${icon('search',66)}Dentist near me<i></i><span class="end">${icon('close',42)}</span></div>
    <div class="white hit first"><div class="row site"><div class="disc">${icon('plus',38)}</div>Dental studio<span class="end">${icon('link',42)}</span></div>
      <b>Local dental care</b><p>Book a check-up online. Find a clinic and see available appointments.</p></div>
    <div class="rank black row">${icon('line',43)} Organic</div>
    <div class="white hit second"><div class="row site"><div class="disc">${icon('clock',38)}</div>Appointments</div><b>Find a local dentist</b></div>
  </div>`)
}
function ads() {
  return scene('light',`
    .poster{position:absolute;top:135px;left:283px;width:518px;height:790px;transform:perspective(1500px) rotateX(6deg) rotateY(10deg) rotateZ(7deg);border-radius:40px;padding:18px;overflow:hidden}
    .art{width:100%;height:100%;position:relative;overflow:hidden;border-radius:25px;background:#000}
    .art img{width:100%;height:100%;object-fit:cover;filter:grayscale(1);mask-image:linear-gradient(black 52%,transparent 90%)}
    .copy{position:absolute;left:24px;bottom:34px;color:white}
    h1{font-size:75px;line-height:.96;font-weight:520;margin-block:18px;letter-spacing:-.07em}
    .tile{position:absolute;padding:28px 34px;border-radius:28px}
    .metric{font-size:77px;letter-spacing:-.072em;font-weight:510;margin-top:8px}
    .clicks{top:315px;left:90px;transform:perspective(1700px) rotateY(12deg) rotateZ(-5deg)}
    .orders{top:562px;right:90px;transform:perspective(1700px) rotateY(-14deg) rotateZ(4deg)}
    .pill{font-size:26px;letter-spacing:-.02em;padding:15px 20px;background:white;color:#080808;border-radius:80px;margin-top:24px;width:260px}
    .desc{font-size:30px}
    .bars{display:flex;align-items:end;gap:5px;margin-left:6px}
    .bars i{background:#111;width:11px;border-radius:5px}
  `,`<div class="poster black"><div class="art">
    <img src="data:image/webp;base64,${file('media/portrait.webp')}">
    <div class="copy"><p class="mono">STUDIO 01</p><h1>In stereo.</h1>
    <div class="row pill">Shop now<span class="end">${icon('link',28)}</span></div></div></div></div>
    <div class="tile clicks white"><p class="row desc">${icon('line',38)} Ad clicks</p><div class="metric">1,560</div></div>
    <div class="tile orders white"><p class="row desc">${icon('bag',36)} Orders</p><div class="metric row">84<div class="bars">${[17,37,29,42,50].map(h=>'<i style="height:'+h+'px"></i>').join('')}</div></div></div>`)
}
function automation() {
  function node(x,y,shape,label,style){
    return `<div class="node" style="left:${x}px;top:${y}px"><span class="tile ${style}">${icon(shape,92)}</span>${label}</div>`
  }
  return scene('dark',`
    main{background:radial-gradient(ellipse at 44% 38%,#202020,#030303 68%)!important}
    .flow{position:absolute;inset:0;transform:perspective(1900px) rotateX(12deg) rotateY(-7deg) rotateZ(-6deg)}
    .node{position:absolute;width:260px;margin:-86px 0 0 -130px;display:grid;justify-items:center;gap:22px;font-size:33px;font-weight:490}
    .tile{height:160px;width:160px;display:grid;place-items:center;border-radius:46px}
    .tile.white{box-shadow:0 0 0 9px #fff1,0 12px 0 #888,0 28px 80px #fffa}
    .tile.black{background:linear-gradient(150deg,#666 0,#292929 40%,#111 88%);border:2px solid #aaa;box-shadow:0 10px 0 #444,inset 0 2px 4px #fff3,0 48px 55px #000e}
    .wire{position:absolute;inset:0;overflow:visible;filter:drop-shadow(0 0 6px #fffd)}
  `,`<div class="flow"><div class="axes"></div>
    <svg class="wire" width="1080" height="1080">
      <g stroke="#fff" stroke-width="4" fill="none">
        <path d="M-180 536H180M250 536H500M540 536C720 536 650 290 825 290H1280M540 536C720 536 650 782 825 782H1280"/>
      </g>
      <g fill="white"><circle cx="359" cy="536" r="10"/><circle cx="688" cy="405" r="10"/><circle cx="686" cy="655" r="10"/></g>
    </svg>
    ${node(189,536,'person','New lead','black')}
    ${node(499,536,'crm','Save to CRM','white')}
    ${node(849,290,'send','Reply','black')}
    ${node(849,782,'clock','Follow up','black')}
  </div>`)
}
function chat() {
  return scene('light',`
    .phone{position:absolute;left:296px;top:78px;width:480px;height:947px;border-radius:85px;padding:17px;transform:perspective(1800px) rotateY(-16deg) rotateX(13deg) rotateZ(-9deg);background:#0a0a0a;box-shadow:0 0 0 3px #eee,0 0 0 7px #111,0 0 0 11px #777,-9px 5px 0 11px #333,-29px 90px 115px #0006}
    .screen{width:100%;height:100%;background:radial-gradient(ellipse at 50% 65%,#3d3d3d,#101010 62%);color:white;border-radius:66px;position:relative;overflow:hidden}
    .island{margin:20px auto 28px;width:150px;height:41px;border-radius:40px;background:#000}
    header{border-bottom:1px solid #ffffff30;padding:0 18px 24px;font-weight:530}
    .badge{display:grid;place-items:center;width:66px;height:66px;background:white;color:#111;border-radius:50%}
    header small{display:block;font-size:21px;letter-spacing:-.02em;color:#bbb;font-weight:400;margin-top:5px}
    .msg{position:absolute;font-size:37px;line-height:1.2;max-width:510px;border-radius:36px;letter-spacing:-.034em;padding:26px 35px;z-index:5}
    .black{background:linear-gradient(150deg,#444,#222)}
    .first{right:-104px;top:258px;border-bottom-right-radius:6px}
    .second{left:-110px;top:412px;border-bottom-left-radius:6px}
    .third{right:-100px;top:628px;border-bottom-right-radius:6px}
    .send{position:absolute;bottom:65px;margin:0 24px;border-radius:60px;border:1px solid #fff4;width:calc(100% - 48px);padding:15px 18px;color:#ddd;font-size:28px}
    .homebar{position:absolute;bottom:18px;height:5px;border-radius:4px;width:150px;left:50%;transform:translateX(-50%);background:white}
    .timestamp{color:#999;letter-spacing:.02em;font-size:21px;text-align:center;padding-top:14px}
  `,`<div class="phone">
    <div class="screen">
      <div class="island"></div><header class="row">${icon('back',34)}<div class="badge">${icon('chat',43)}</div><div>Booking desk<small>Online</small></div></header>
      <p class="timestamp">Today</p><div class="row send">${icon('plus',32)}Message<span class="end">${icon('send',32)}</span></div><div class="homebar"></div>
    </div>
    <div class="msg white first">Any slots tomorrow?</div>
    <div class="msg black second">Yes. Would you prefer<br>10 am or 2 pm?</div>
    <div class="msg white third">10 am, please.</div>
  </div>`)
}
async function render() {
  const browser = await chromium.launch({channel:'chrome'})
  try {
    const page = await browser.newPage({ viewport:{width:1080,height:1080} })
    for (const draw of [crm,dashboard,seo,ads,automation,chat]) {
      const html = '<!doctype html><meta charset="utf-8"><style>'+css+'</style>'+draw()
      await page.setContent(html)
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path:path.join(media,'desk-'+draw.name+'.jpg'), type:'jpeg', quality:93 })
    }
  } finally { await browser.close() }
}
render().catch(err => {console.error(err); process.exitCode=1})
