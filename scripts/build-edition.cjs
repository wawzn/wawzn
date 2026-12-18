const fs = require('node:fs')
const path = require('node:path')
const {groups, articles, faq, demos} = require('./copy.json')
const {about, processPage} = require('./editorial.cjs')
const contact = require('./contact.cjs')
const dist=path.resolve(__dirname,'../dist')
const save=(name,value)=>fs.writeFileSync(path.join(dist,name),value+'\n')
const root='https://www.wawzn.com'
const wa='https://wa.me/971565919456'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const num=i=>String(i+1).padStart(2,'0')
const icon=d=>`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const arrow=icon('M5 19 19 5M5 5h14v14')
const down=icon('M5 5 19 19M5 19h14V5')
const play='<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 2.2Q3 1 4 1.5l10 6q.8.5 0 1l-10 6Q3 15 3 14Z"/></svg>'
const monogram='<path d="M0 4h10l8 24-5 14zM15 4h10l8 24-5 14zM30 4h10l-4.8 15zM28 42 41 4h10L38 42zM13 42 22 16l5 14-4 12z"/>'
const logo=`<a class="brand" href="/" aria-label="WAWZN home"><svg viewBox="0 0 51 46" fill="currentColor" aria-hidden="true">${monogram}</svg>WAWZN</a>`
const pic=(file,alt='',lazy=true)=>`<img ${lazy?'loading="lazy"':''} decoding="async" src="${file[0]==='/'?file:'/edition/media/'+file+'.webp'}" alt="${alt}">`
const pill=(text,url,end=arrow)=>`<a class="pill" href="${url}">${text}${end}</a>`
const label=(text)=>`<p class="mono tag">${text}</p>`
const filmButton=`<button class="watch" data-film><span>${play}</span>Play showreel</button>`
const mediaDialog=`<dialog class="cinema" aria-label="WAWZN studio showreel"><div><p class="mono">WAWZN / Studio reel</p><button aria-label="Close film">${icon('M4 4l16 16M4 20 20 4')}</button></div><video controls playsinline preload="none" poster="/edition/media/reel.jpg" src="/edition/media/reel.mp4" aria-label="Concept demos of website and app development, AI booking, custom SaaS analytics and automated invoicing. Instrumental music."></video></dialog>`
const nav=[['Home','/'],['About','/about'],['Services','/services'],['How we work','/how-we-work'],['Guides','/guides']]
function header(route){
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="mast">
    <div class="shell topbar">${logo}
    <nav id="sections" aria-label="Primary">${nav.map(([text,url])=>`<a href="${url}"${url===route||route.startsWith(url+'/')?' aria-current="page"':''}>${text}</a>`).join('')}<a class="mobile-contact" href="/contact">Start a project ${arrow}</a></nav>
    <div class="top-actions">${route==='/contact'?pill('WhatsApp',wa):pill('Start a project','/contact')}<button class="toggle" aria-label="Menu" aria-expanded="false" aria-controls="sections"><span></span><span></span></button></div>
    </div>
  </header>`
}
function footer(route){
  return `<footer class="outro">
    ${route==='/contact'?'':`<section class="invitation shell" id="start">
      <div>${label('Contact the studio')}<h2>Let’s talk.</h2><p class="invitation-note">Tell us what slows your team down. We’ll reply with a clear plan.</p>${pill('Start a project','/contact')}<a href="${wa}" class="textlink">WhatsApp ${arrow}</a></div>
      ${route==='/'?pic('hand'):''}
    </section>`}
    <div class="shell signature">
      <div class="foot-nav">${logo}<div>${nav.slice(1).map(([t,u])=>`<a href="${u}">${t}</a>`).join('')}<a href="/contact">Contact</a></div><div><a href="mailto:info@wawzn.com">info@wawzn.com</a><a href="tel:+971565919456">+971 56 591 9456</a></div><a href="#top" class="to-top" aria-label="Back to top">${icon('M12 21V3M4 11l8-8 8 8')}</a></div>
      <div class="pixel" aria-hidden="true"><span>WAWZN</span></div>
      <div class="legal"><span>© 2026 WAWZN</span><span>IT services authorised under licence by <a href="https://www.thegraceexpress.com/">Grace Express Logistics</a>.</span><span>Local time <time></time></span></div>
    </div>
  </footer>`
}
const catalog=[]
function page(route,title,description,html,extra=''){
  const file=route==='/'?'index.html':route==='/guides'?'guides/index.html':route.slice(1)+'.html'
  const url=root+route
  const guide=route.startsWith('/guides/')
  const service=route.startsWith('/services/')
  const name=title.split(/ [|—] WAWZN/)[0]
  const images=[...new Set([...html.matchAll(/<(?:img|video)\b[^>]*? (?:src|poster)="(\/edition\/media\/[^"]+\.(?:webp|jpg|png))"/g)].map(m=>root+m[1]))]
  const image=images[0]||root+'/edition/media/wawzn-preview.jpg'
  catalog.push({url,route,title,description,images})
  const org={'@type':'Organization','@id':root+'/#organization',name:'WAWZN',url:root+'/',logo:root+'/favicon-512.png',telephone:'+971565919456',email:'info@wawzn.com'}
  const publisher={'@id':org['@id']}
  const site={'@type':'WebSite','@id':root+'/#website',name:'WAWZN',url:root+'/',publisher}
  const type={'/about':'AboutPage','/contact':'ContactPage','/guides':'CollectionPage','/services':'CollectionPage'}
  const web={'@type':type[route]||'WebPage','@id':url+'#page',url,name:title,description,inLanguage:'en',isPartOf:{'@id':site['@id']},publisher}
  const graph=[org,site,web]
  if(route==='/'){
    const plain=value=>value.replace(/<[^>]+>/g,'').replaceAll('&amp;', '&').trim()
    web.hasPart=faq.map(item=>{
      const [question,answer]=item.split('</summary>')
      return {'@type':'Question',name:plain(question),acceptedAnswer:{'@type':'Answer',text:plain(answer)}}
    })
  }
  if(route==='/guides'||route==='/services'){
    const entries=articles.filter(a=>'/'+a.section===route)
    web.mainEntity={'@type':'ItemList',numberOfItems:entries.length,itemListElement:entries.map((a,i)=>({
      '@type':'ListItem',position:i+1,name:a.heading,url:root+'/'+a.slug
    }))}
  }
  if(route!=='/'){
    const trail=[['Home','/']]
    if(guide||service)trail.push(guide?['Guides','/guides']:['Services','/services'])
    trail.push([name,route])
    web.breadcrumb={'@id':url+'#path'}
    graph.push({'@type':'BreadcrumbList',...web.breadcrumb,itemListElement:trail.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:root+path}))})
  }
  if(guide||service){
    web.mainEntity={'@id':url+'#main'}
    const entity={...web.mainEntity,url,name,description,mainEntityOfPage:{'@id':web['@id']}}
    if(images.length)entity.image=image
    graph.push(guide?{...entity,'@type':'Article',headline:name,author:publisher,publisher,inLanguage:'en'}:{...entity,'@type':'Service',serviceType:name,provider:publisher})
  }
  save(file,`<!doctype html>
<html lang="en" id="top">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<link rel="canonical" href="${root+route}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:site_name" content="WAWZN"><meta property="og:type" content="${guide?'article':'website'}"><meta property="og:url" content="${root+route}"><meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#050505">
<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">
<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">
<link rel="preload" href="/edition/geist.woff2" as="font" type="font/woff2" crossorigin>
<link href="/edition/site.css" rel="stylesheet">
${extra?`<link href="/edition/${extra}.css" rel="stylesheet">`:''}
${route==='/'?'<link rel="stylesheet" href="/edition/handoff.css"><script src="/edition/handoff.js" defer></script>':''}
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>
<script src="/edition/site.js" defer></script>${route==='/contact'?'<script src="/edition/contact.js" defer></script>':''}
</head>
<body${route==='/'?' class="home"':''}>
${header(route)}
<main id="main">
${html}
</main>
${footer(route)}
${html.includes('data-film')?mediaDialog:''}
</body></html>`.replace(/[ \t]+$/gm,''))
}
save('favicon.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-7 -9.5 65 65" fill="#09090b"><defs><linearGradient id="silver" x2="1" y2="1"><stop stop-color="#a6e4ff"/><stop offset=".38" stop-color="#fff"/><stop offset=".76" stop-color="#d4cefa"/><stop offset="1" stop-color="#ffe2be"/></linearGradient></defs><rect x="-7" y="-9.5" width="65" height="65" fill="url(#silver)" rx="14"/>${monogram}</svg>`)
const gallery=[
 ['Web design','laptop','websites'],
 ['Analytics','/edition/media/desk-dashboard.jpg','dashboards'],
 ['AI sales agent','/edition/media/workstation.jpg','ai-agents'],
 ['AI chatbots','/edition/media/desk-chat.jpg','ai-chatbots'],
 ['Automation','/edition/media/desk-automation.jpg','workflow-automation'],
 ['Mobile stores','phone','online-stores']
]
const images = `<div class="mosaic">${gallery.map(([text,file,slug],i)=>`
  <a class="shot s${i}" href="/services/${slug}"><span>${pic(file)}</span><p>${text}${arrow}</p></a>`).join('')}</div>`
const practices=[
  ['3D websites<br> &amp; SaaS','Manage your website, customer accounts and bookings from one dashboard.'],
  ['AI &amp; <br>automation','AI agents and chatbots answer enquiries, follow up with leads and automate invoicing.'],
  ['Digital <br>marketing','Reach people searching for what you offer.'],
  ['Data<br> analytics','Track campaign results, sales and revenue in one place.']
]
const map=`<section id="services" class="map light">
  <div class="shell">
    <h2 class="sr">Our services</h2>${pic('hands','A chrome hand passes a silver sphere to a human hand')}
    ${practices.map(([title,desc],i)=>`<a href="/services#${groups[i].id}" class="point p${i}">
    <div class="trace"><span class="mono">0${i+1}</span><i></i></div>
    <h3>${title}${arrow}</h3><p>${desc}</p></a>`).join('')}
  </div></section>`
const tape=[['3D websites','/services/websites'],['Admin dashboards','/services#g-software'],['Digital marketing','/services#g-marketing'],['AI agents','/services/ai-agents'],['Data analytics','/services#g-data'],['Chatbots','/services/ai-chatbots'],['Custom SaaS','/contact?service=Custom%20SaaS'],['Accounting automation','/contact?service=Accounting%20automation']]
const opening=`<section class="intro">
    <div class="arc-light" aria-hidden="true"></div>
    <div class="shell">
      <div class="intro-copy">
        <p class="mono eyebrow"><i></i>3D websites, AI &amp; custom software</p>
        <h1>We connect<br><span>your business.</span></h1>
        <p class="lead">We build 3D websites with admin dashboards and AI chatbots, then connect your marketing, sales and accounting tools.</p>
        <div class="hero-actions">${pill('Start a project','/contact')}${pill('Explore services','#services',down)}</div>
      </div>

    </div>
</section>
<div class="tape" aria-label="Featured services"><div>${tape.map(([title,slug])=>`<a href="${slug}"><span aria-hidden="true">✳</span>${title}</a>`).join('')}</div></div>`
const work=`<section id="work" class="shell block gallery">
  <div class="section-line">${label('Selected services')}<a href="/services" class="textlink">All services ${arrow}</a></div>
  <h2 class="wide">Digital services</h2>${images}
  <div class="screening" id="what">
  <div class="feature-copy"><h2>What we build</h2><p>Explore a 3D property website, request a viewing on mobile and see how an AI agent updates the calendar. A custom SaaS dashboard tracks subscriptions and billing.</p>${filmButton}</div>
  <div class="monitor"><div class="notebook-deck" aria-hidden="true"><i></i></div>
    <video class="teaser" muted playsinline loop preload="none" poster="/edition/media/reel.jpg" src="/edition/media/reel.mp4" aria-label="Silent preview of the WAWZN studio reel"></video>
    <button data-film aria-label="Open full studio reel"></button>
    <button class="pause" aria-label="Play preview"></button>
  </div>
  </div>
</section>`
const interactive=`<section id="departments" class="lab shell block">
  <div class="section-line">${label('Interactive demos')}<span class="mono">13 departments</span></div>
  <div class="lab-grid">
    <h2>Meet your <br>AI agents.</h2>
    <div class="office" role="group" aria-label="AI team at work">
      <div class="agent-view"><video width="544" height="448" muted playsinline loop preload="none" src="/edition/media/team-tour.mp4" poster="/edition/media/team-tour.jpg" aria-label="AI agents introduce sales, marketing, support, operations, accounts and reporting"></video></div>
      <div class="voice-tour">
        <button type="button" class="tour-toggle">Sound on</button>
        <span class="tour-caption"></span>
        <template data-voice>Hey, I'm your sales agent. I follow up with leads and book meetings.</template>
        <template data-voice>I handle marketing. I track which ads bring in customers.</template>
        <template data-voice>I'm on support. I answer questions and flag urgent requests.</template>
        <template data-voice>I manage operations. I check stock and track deliveries.</template>
        <template data-voice>I look after accounts. I match payments and flag overdue invoices.</template>
        <template data-voice>I prepare reports. I turn this week's numbers into a daily briefing.</template>
      </div>
      <button class="pause" aria-label="Play animation"></button>
    </div>
    <div class="desk-info">
      <label class="selector">Choose a department<select id="agent">${demos.map((d,i)=>`<option value="${i}">${d.name.replace(/ agent$/,'')}</option>`).join('')}</select></label>
      <div id="agent-info" aria-live="polite"></div>
      <details class="workflow">
        <summary>Watch a 12-second demo</summary>
        <video class="demo-player" muted controls playsinline preload="none" width="800" height="640"></video>
        <details class="transcript"><summary>Read the workflow</summary>
        <div class="console">
        <div class="log"></div></div></details>
      </details>
    </div>
  </div>
  ${demos.map((d,i)=>`<template class="demo" data-film-src="/edition/media/demo-${i}.mp4"><div><p>${d.title}</p><ul>${d.ticks}</ul><a class="textlink" href="${d.url}">Explore service ${arrow}</a></div><ol>${d.feed}</ol></template>`).join('')}
</section>`
const calc=`<section class="light" id="hours"><div class="shell block split">
  <div class="feature-copy">${label('Automation calculator')}<h2>How much could you save?</h2><p>Estimate the monthly value of time you could free up by automating 70% of repetitive work. This example excludes implementation costs.</p></div>
  <div class="sliders">${[['Team members',1,50,1,5],['Hours per person each week',1,40,1,10],['Hourly cost in your currency',20,300,5,50]].map(([t,min,max,step,v],i)=>`<label for="range${i}">${t}<output for="range${i}">${v}</output></label><input type="range" id="range${i}" min="${min}" max="${max}" step="${step}" value="${v}">`).join('')}
  <div class="savings" aria-live="polite"><p><b>152</b>hours / month</p><p><b>7,600</b>value / month</p></div>
  <a id="estimate" href="${wa}" class="pill">Discuss my estimate ${arrow}</a></div>
</div></section>`
const questions=`<section id="faq" class="block split shell"><div>${label('FAQ')}<h2>Common questions.</h2><a class="textlink" href="${wa}">Ask on WhatsApp ${arrow}</a></div><div class="faq">${faq.map(f=>`<details>${f}</details>`).join('')}</div></section>`
const audiences=`<div class="ed" id="who">${about.match(/<section class="ed-sectors shell">[\s\S]*?<\/section>/)[0].replace('Who we help.','Built for real businesses.')}</div>`
const method=`<div class="milestones">
${[['Understand','We learn how your business works today and find the hours lost to manual work.'],['Build','We design and build what fits your team, from a website to an AI agent.'],['Launch','We connect your tools, test with your team and launch with your approval.'],['Grow','We measure results, support your team and improve the system each month.']].map(([name,detail],i)=>`<div><span class="mono">0${i+1}</span><h3>${name}</h3><p>${detail}</p></div>`).join('')}</div>`
const why=`<section id="why" class="light">
  <div class="shell block benefit">
    <div>${label('Why WAWZN')}<h2>Less admin.<br>More time for customers.</h2>
      <div class="planning-scene">
        ${pic('partners','Two team members mapping a customer workflow together')}
        <svg viewBox="0 0 1536 1024" aria-hidden="true" fill="none" stroke-linecap="round">
          <path pathLength="100" d="M744 331L772 339Q782 343 785 329Q787 318 797 321L818 327Q827 330 829 319Q831 310 842 314L870 321"/>
          <path pathLength="100" d="M744 331L772 339Q782 343 785 329Q787 318 797 321L818 327Q828 329 828 333Q828 339 838 341L864 348"/>
          <path pathLength="100" d="M744 331L772 339Q784 342 780 355Q776 366 787 369L808 375Q816 378 819 370Q822 363 832 366L858 374"/>
          <path pathLength="100" d="M744 331L772 339Q784 342 780 355Q776 366 787 369L808 375Q815 377 816 383Q817 391 826 393L851 400"/>
        </svg>
      </div>
    </div>
    <div>${[['One connected system','Your website, WhatsApp, CRM and accounts work together. A new lead reaches the right person without anyone typing it in twice.'],['More time for customers','AI agents handle routine enquiries around the clock. Your team takes over when a decision needs a person.'],['Fewer manual costs','We look for repeated work and costly errors, then automate the steps that make a difference.'],['One team after launch','The people who build your system support it, so you can adapt it as your business grows.']].map(([t,d],i)=>`<div><span class="mono">0${i+1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>`
const approach=`<section id="process" class="approach block"><div class="shell">
  <div>${label('Our approach')}<p class="read">We start with the work your team does every day. Then we connect the tools you use, automate the repetitive steps and keep people in control of the decisions.</p>
  <a class="textlink" href="/how-we-work">How we work ${arrow}</a></div>
  ${method}
</div></section>`
const visual={
  'ai-agents':'assistant','crm-systems':'/edition/media/desk-crm.jpg',
  'seo':'/edition/media/desk-seo.jpg','dashboards':'/edition/media/pipeline.png',
  'workflow-automation':'/edition/media/calendar.png'
}
const guides=articles.filter(a=>a.section==='guides')
const summaries=[
  ['Finance','Automating invoices','Connect sales to billing so each confirmed order creates an invoice, sends a payment link and schedules reminders.'],
  ['Operations','What to automate first','Find tasks that take hours every week, follow predictable rules and still leave room for human approval.'],
  ['Advertising','Google Ads or Meta Ads?','Compare search intent with social discovery to decide where your next campaign belongs.'],
  ['Integrations','n8n and Zapier compared','Weigh setup time, hosting and workflow complexity before choosing an automation platform.'],
  ['AI search','SEO, AEO, GEO & LLMO','Understand how SEO, AEO, GEO and LLMO relate to the way people find your business.'],
  ['Sales','How a CRM works','Follow a lead from first contact to a closed deal, with notes, reminders and ownership in one place.'],
  ['Customer service','WhatsApp chatbots for business','See how an assistant answers enquiries, books appointments and brings in a person when needed.'],
  ...guides.slice(7).map(a=>[a.kicker,a.heading,a.lead])]
function diagram(i){
 const flows={
  3:[['n8n','Check lead score','Route to a sales rep'],['Zapier','New form entry','Create a CRM record']],
  4:[['SEO · AEO','“Best booking app?”','Search results and answers'],['GEO · LLMO','AI recommendation','Check cited sources']],
  2:[['Google Ads','⌕  City apartments','Sponsored · Book a tour'],['Meta Ads','♡  New listing','Sponsored · View homes']],

  7:[['Fixed workflow','Request → Calendar','Confirm booking'],['AI agent','“After five, please”','Find alternatives']],
  8:[['01   /   Retrieve','Returns policy','§ 4   Custom orders'],['02   /   Answer','Check eligibility','Source   ↗  § 4']],
  10:[['AI search','Which tool fits?','Compare features'],['Sources','01   Product docs','02   Pricing']],
  11:[['Calendar','4 PM · Taken','5 PM · Open'],['AI agent','Offer 5 PM?','Awaiting reply']],
  12:[['Knowledge base','Policy v3','Policy v4   ✓'],['Assistant','Answer ready','View source ↗']]
 }
 if(!flows[i])return ''
 return '<div class="guide-demo" aria-hidden="true">'+flows[i].map(([a,b,c])=>'<div><small>'+a+'</small><strong>'+b+'</strong><span>'+c+'</span></div>').join('')+'</div>'
}
function story(i,cover=i){
  const [topic,title,description]=summaries[i]
  const visual=require('./guide-covers.cjs')(cover)||([11,12].includes(cover)?'':diagram(cover))||([5,6,11,12].includes(cover)?'':pic('journal-'+cover))
  return `<a href="/${guides[i].slug}" class="story"><div aria-hidden="true" class="story-art" data-cover="${cover}">${visual}</div><div class="story-body"><span class="mono">${topic}</span><h3>${title}</h3><p>${description}</p><span class="textlink">Read guide ${arrow}</span></div></a>`
}
const news=`<section id="blog"><div class="shell block news"><div class="section-line"><h2>Business guides</h2><a class="textlink" href="/guides">All guides ${arrow}</a></div><div class="journal-home">${story(4,9)}${story(7,11)}${story(8,12)}</div></div></section>`
const journal=`<section class="journal shell">
  <h1>Business guides</h1>
  <div class="features">${story(4)}${story(7)}${story(8)}</div>
  <div class="section-line"><h2>More guides</h2><div class="browse"><button aria-label="Previous guides">←</button><button aria-label="Next guides">→</button></div></div>
  <div class="story-rail">${[2,3,6,1,5,0].map(i=>story(i)).join('')}</div>
</section>`

page('/','WAWZN — 3D Websites, AI Agents & Custom SaaS','WAWZN builds 3D websites, admin dashboards, AI chatbots and custom SaaS, with digital marketing, data analytics and accounting automation.',[opening,work,map,interactive,approach,calc,audiences,why,news,questions].join('\n'),'editorial')
page('/contact','Start a project — WAWZN','Tell WAWZN about your project by email or WhatsApp. Get a plan for your website, AI agent or automation.',contact(groups),'contact')
page('/about','About WAWZN — Digital studio','Meet the studio connecting websites, AI agents and marketing for growing businesses.',about,'editorial')
page('/how-we-work','How we work — WAWZN','How we plan, build, launch and improve digital projects with your team.',processPage,'editorial')
page('/services','Websites, Apps, AI & Digital Marketing Services — WAWZN','Explore websites, apps, AI automation, digital marketing and IT support for your business.',
`<section class="shell directory block">
  ${label('Capabilities')}
  <h1>Our services.</h1>
  <div class="filters"><label>${icon('M18 10A8 8 0 1 1 2 10a8 8 0 1 1 16 0m-2 6 6 6')}<input type="search" aria-label="Search services" placeholder="Search services"></label>
  ${groups.map(g=>`<a href="#${g.id}">${g.title} ${down}</a>`).join('')}</div>
  <p hidden class="no-results" role="status">No matching services. <a href="/contact">Tell us what you need ↗</a></p>
  ${groups.map((g,i)=>`<section id="${g.id}" class="directory-group"><div>
    <span class="mono">0${i+1} / 04</span><h2>${g.title}</h2>${pic('category-'+i)}
    </div><div>${g.items.map(s=>`<a class="offering" href="${s.url}"><span>${s.name}<small>${s.desc}</small></span>${arrow}</a>`).join('')}</div></section>`).join('')}
</section>`)
page('/guides','AI Search, Marketing & Automation Guides — WAWZN','Practical guides to AI, automation, sales, and digital marketing for business owners.',
journal)
const guideServices={
  'automate-invoicing-uae':['workflow-automation','online-stores'],
  'business-automation-what-to-automate-first':['workflow-automation','dashboards'],
  'google-ads-vs-meta-ads':['google-ads','social-media'],
  'n8n-vs-zapier':['workflow-automation'],
  'seo-aeo-geo-llmo':['seo','websites'],
  'what-is-a-crm':['crm-systems'],
  'whatsapp-chatbot-for-business':['whatsapp-automation','ai-chatbots'],
  'ai-agents-vs-workflows':['ai-agents','workflow-automation'],
  'rag-for-business':['ai-chatbots','ai-agents']
}
for(const a of articles){
  const isGuide=a.section==='guides'
  const slug=a.slug.split('/')[1]
  const related=articles.filter(b=>isGuide
    ? b.section==='services' && guideServices[slug]?.includes(b.slug.split('/')[1])
    : b.section==='guides' && guideServices[b.slug.split('/')[1]]?.includes(slug))
  const resources=related.length?`<nav class="related-reading" aria-label="Related resources"><h2>${isGuide?'Related services':'Related guides'}</h2>
    ${related.map(b=>'<a href="/'+b.slug+'">'+esc(b.title.split(' | ')[0])+' '+arrow+'</a>').join('')}</nav>`:''
  const artwork=visual[slug] || (isGuide?'guide-':'service-')+slug
  const onWhite=['seo','business-automation-what-to-automate-first','what-is-a-crm'].includes(slug)
  const service=groups.flatMap(g=>g.items).find(item=>item.url==='/'+a.slug)
  const link=service?'/contact?service='+encodeURIComponent(service.name.replaceAll('&amp;','&')):'/contact'
  page('/'+a.slug,a.title,a.description,
    `<section class="${onWhite?'light paper':''}"><div class="article-top shell"><div>
      <a class="mono" href="/${a.section}">← ${isGuide?'All guides':'All services'}</a>
      <h1>${esc(isGuide?summaries[guides.indexOf(a)][1]:a.heading)}</h1><p>${esc(isGuide?summaries[guides.indexOf(a)][2]:a.lead)}</p>
      ${isGuide?pill('Read guide','#article',down):pill('Discuss this project',link)}
    </div>${(isGuide&&diagram(guides.indexOf(a)))||pic(artwork,'',false)}</div></section>
    <div id="article" class="light"><div class="shell block article-layout">
      <article class="prose">${a.content}${resources}</article>
      <aside>${label(isGuide?'Our studio':'Your project')}<h2>Have a question?</h2><p>Describe what your team needs. We’ll help you work out the next step.</p>${pill('Talk to us',link)}<a class="textlink" href="${wa}?text=${encodeURIComponent('Hello WAWZN, I have a question about '+(service?.name||a.heading))}">WhatsApp ${arrow}</a></aside>
    </div></div>`)
}

// Keep discovery files in sync with the pages produced by this build.
save('sitemap.xml',[
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ...catalog.map(({url,images})=>'  <url><loc>'+esc(url)+'</loc>'+images.map(src=>'<image:image><image:loc>'+esc(src)+'</image:loc></image:image>').join('')+'</url>'),
  '</urlset>'
].join('\n'))
const summary=['# WAWZN','','> WAWZN builds websites, mobile apps, AI agents, dashboards and custom SaaS. The team also handles digital marketing, analytics and workflow automation.','','Contact WAWZN at info@wawzn.com or +971 56 591 9456.']
for(const [label,match] of [['Company',/^\/[^/]*$/],['Services',/^\/services\//],['Guides',/^\/guides\//]]){
  summary.push('','## '+label,'')
  for(const p of catalog.filter(p=>match.test(p.route)))summary.push('- ['+p.title+']('+p.url+'): '+p.description)
}
save('llms.txt',summary.join('\n'))
