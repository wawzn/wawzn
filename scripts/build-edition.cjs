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
const mediaDialog=`<dialog class="cinema" aria-label="WAWZN studio showreel"><div><p class="mono">WAWZN / Studio reel</p><button aria-label="Close film">${icon('M4 4l16 16M4 20 20 4')}</button></div><video controls playsinline preload="none" poster="/edition/media/reel.jpg" src="/edition/media/reel.mp4" aria-label="Studio film featuring a concept store, a booking agent and a customer dashboard. Instrumental music."></video></dialog>`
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
function page(route,title,description,html,extra=''){
  const file=route==='/'?'index.html':route==='/guides'?'guides/index.html':route.slice(1)+'.html'
  const schema={'@context':'https://schema.org','@type':route.startsWith('/guides/')?'Article':route.startsWith('/services/')?'Service':'WebPage',name:title,url:root+route,description}
  const org={'@context':'https://schema.org','@type':'Organization',name:'WAWZN',url:root,logo:root+'/favicon-512.png',telephone:'+971565919456',email:'info@wawzn.com'}
  save(file,`<!doctype html>
<html lang="en" id="top">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${root+route}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website"><meta property="og:url" content="${root+route}"><meta property="og:image" content="${root}/edition/media/reel.jpg">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#050505">
<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">
<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">
<link rel="preload" href="/edition/geist.woff2" as="font" type="font/woff2" crossorigin>
<link href="/edition/site.css" rel="stylesheet">
${extra?`<link href="/edition/${extra}.css" rel="stylesheet">`:''}
${route==='/'?'<link rel="stylesheet" href="/edition/handoff.css"><script src="/edition/handoff.js" defer></script>':''}
<script type="application/ld+json">${JSON.stringify([org,schema])}</script>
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
  ['Websites<br> &amp; apps','Give customers a place to browse, buy and book.'],
  ['AI &amp; <br>automation','Reply to leads and keep the follow-up moving.'],
  ['Digital <br>marketing','Reach people searching for what you offer.'],
  ['Data &amp; <br> support','Keep your systems running and see how they perform.']
]
const map=`<section id="services" class="map light">
  <div class="shell">
    <h2 class="sr">Our services</h2>${pic('hands','A chrome hand passes a silver sphere to a human hand')}
    ${practices.map(([title,desc],i)=>`<a href="/services#${groups[i].id}" class="point p${i}">
    <div class="trace"><span class="mono">0${i+1}</span><i></i></div>
    <h3>${title}${arrow}</h3><p>${desc}</p></a>`).join('')}
  </div></section>`
const tape=[['Web design','websites'],['AI agents','ai-agents'],['Mobile apps','mobile-apps'],['Automation','workflow-automation'],['Digital marketing','social-media'],['E-commerce','online-stores']]
const opening=`<section class="intro">
    <div class="shell">
      <div class="intro-copy">
        <p class="mono eyebrow"><i></i>AI agents, automation &amp; IT solutions</p>
        <h1>We connect<br><span>your business.</span></h1>
        <p class="lead">We build websites, apps and AI agents that work together to reach customers and automate everyday tasks.</p>
        <div class="hero-actions">${pill('Start a project','/contact')}${pill('Explore services','#services',down)}</div>
      </div>

    </div>
</section>
<div class="tape" aria-label="Featured services"><div>${tape.map(([title,slug])=>`<a href="/services/${slug}"><span aria-hidden="true">✳</span>${title}</a>`).join('')}</div></div>`
const work=`<section id="work" class="shell block gallery">
  <div class="section-line">${label('Selected services')}<a href="/services" class="textlink">All services ${arrow}</a></div>
  <h2 class="wide">Digital services</h2>${images}
  <div class="screening" id="what">
  <div class="feature-copy">${label('Studio reel / 00:20')}<h2>From enquiry to booking</h2><p>See how a website, an AI assistant and a sales dashboard work together to handle a customer request.</p>${filmButton}</div>
  <div class="monitor">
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
    <div class="office" role="group" aria-label="Choose a desk to try an agent">
      <div class="agent-view"><video width="1254" height="1254" muted playsinline loop preload="none" src="/edition/media/office.mp4" poster="/edition/media/office.webp" aria-label="Animated department assistant"></video></div>
      ${[['Sales',0],['Marketing',1],['Support',3],['Operations',6]].map(([name,index])=>`<button type="button" aria-controls="agent-info" data-desk="${index}"><span>${name}</span></button>`).join('')}
      <button class="pause" aria-label="Play animation"></button>
    </div>
    <div class="desk-info">
      <label class="selector">Choose a department<select id="agent">${demos.map((d,i)=>`<option value="${i}">${d.name.replace(/ agent$/,'')}</option>`).join('')}</select></label>
      <div id="agent-info" aria-live="polite"></div>
      <details class="workflow">
        <summary>See example workflow</summary>
        <div class="console"><div class="section-line"><span class="mono">Demo</span><button class="replay">Replay ${icon('M3 11a9 9 0 1 1 3 8M3 4v7h7')}</button></div>
        <div class="log" aria-live="polite"></div></div>
      </details>
    </div>
  </div>
  ${demos.map(d=>`<template class="demo"><div><p>${d.title}</p><ul>${d.ticks}</ul><a class="textlink" href="${d.url}">Explore service ${arrow}</a></div><ol>${d.feed}</ol></template>`).join('')}
</section>`
const calc=`<section class="light" id="hours"><div class="shell block split">
  <div class="feature-copy">${label('Automation calculator')}<h2>How much could you save?</h2><p>Estimate the monthly value of time you could free up by automating 70% of repetitive work. This example excludes implementation costs.</p></div>
  <div class="sliders">${[['Team members',1,50,1,5],['Hours per person each week',1,40,1,10],['Hourly cost in your currency',20,300,5,50]].map(([t,min,max,step,v],i)=>`<label for="range${i}">${t}<output for="range${i}">${v}</output></label><input type="range" id="range${i}" min="${min}" max="${max}" step="${step}" value="${v}">`).join('')}
  <div class="savings" aria-live="polite"><p><b>152</b>hours / month</p><p><b>7,600</b>value / month</p></div>
  <a id="estimate" href="${wa}" class="pill">Discuss my estimate ${arrow}</a></div>
</div></section>`
const questions=`<section id="faq" class="block split shell"><div>${label('FAQ')}<h2>Common questions.</h2><a class="textlink" href="${wa}">Ask on WhatsApp ${arrow}</a></div><div class="faq">${faq.map(f=>`<details>${f}</details>`).join('')}</div></section>`
const proof=`<section class="connections" id="tools">
  <div class="signal-field" aria-hidden="true">
    <canvas></canvas>
    <svg viewBox="0 0 51 46" fill="currentColor">${monogram}</svg>
  </div>
  <div class="shell"><p class="mono">Connects with the tools you already use</p><ul>${['WhatsApp','Zoho CRM','Google Workspace','Microsoft 365','Excel'].map(t=>`<li>${t}</li>`).join('')}</ul></div>
</section>`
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
  ['Search','Search visibility in the AI era','Understand how SEO, AEO, GEO and LLMO relate to the way people find your business.'],
  ['Sales','How a CRM works','Follow a lead from first contact to a closed deal, with notes, reminders and ownership in one place.'],
  ['Customer service','WhatsApp chatbots for business','See how an assistant answers enquiries, books appointments and brings in a person when needed.']
]
function story(i,cover=i){
  const [topic,title,description]=summaries[i]
  const visual=[2,5,6].includes(cover)?'':pic('journal-'+cover)
  return `<a href="/${guides[i].slug}" class="story"><div aria-hidden="true" class="story-art" data-cover="${cover}">${visual}</div><div class="story-body"><span class="mono">${topic}</span><h3>${title}</h3><p>${description}</p><span class="textlink">Read guide ${arrow}</span></div></a>`
}
const news=`<section id="blog"><div class="shell block news"><div class="section-line"><h2>Business guides</h2><a class="textlink" href="/guides">All guides ${arrow}</a></div><div class="journal-home">${story(6,7)}${story(1,8)}${story(4,9)}</div></div></section>`
const journal=`<section class="journal shell">
  <h1>Business guides</h1>
  <div class="features">${story(6)}${story(1)}${story(5)}</div>
  <div class="section-line"><h2>More guides</h2><div class="browse"><button aria-label="Previous guides">←</button><button aria-label="Next guides">→</button></div></div>
  <div class="story-rail">${[0,2,3,4].map(i=>story(i)).join('')}</div>
</section>`

page('/','WAWZN — AI agents, websites & automation','WAWZN connects web design, AI agents, business automation and digital marketing for businesses.',[opening,work,map,proof,interactive,approach,calc,audiences,why,news,questions].join('\n'),'editorial')
page('/contact','Start a project — WAWZN','Tell WAWZN about your project by email or WhatsApp. Get a plan for your website, AI agent or automation.',contact(groups),'contact')
page('/about','About WAWZN — Digital studio','Meet the studio connecting websites, AI agents and marketing for growing businesses.',about,'editorial')
page('/how-we-work','How we work — WAWZN','How we plan, build, launch and improve digital projects with your team.',processPage,'editorial')
page('/services','Services — WAWZN','Explore websites, apps, AI automation, digital marketing and IT support for your business.',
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
page('/guides','Business guides — WAWZN','Practical guides to AI, automation, sales, and digital marketing for business owners.',
journal)
for(const a of articles){
  const isGuide=a.section==='guides'
  const slug=a.slug.split('/')[1]
  const artwork=visual[slug] || (isGuide?'guide-':'service-')+slug
  const onWhite=['seo','business-automation-what-to-automate-first','google-ads-vs-meta-ads','what-is-a-crm'].includes(slug)
  const service=groups.flatMap(g=>g.items).find(item=>item.url==='/'+a.slug)
  const link=service?'/contact?service='+encodeURIComponent(service.name.replaceAll('&amp;','&')):'/contact'
  page('/'+a.slug,a.title,a.description,
    `<section class="${onWhite?'light paper':''}"><div class="article-top shell"><div>
      <a class="mono" href="/${a.section}">← ${isGuide?'All guides':'All services'}</a>
      <h1>${esc(isGuide?summaries[guides.indexOf(a)][1]:a.heading)}</h1><p>${esc(isGuide?summaries[guides.indexOf(a)][2]:a.lead)}</p>
      ${isGuide?pill('Read guide','#article',down):pill('Discuss this project',link)}
    </div>${pic(artwork,'',false)}</div></section>
    <div id="article" class="light"><div class="shell block article-layout">
      <article class="prose">${a.content}</article>
      <aside>${label(isGuide?'Our studio':'Your project')}<h2>Have a question?</h2><p>Describe what your team needs. We’ll help you work out the next step.</p>${pill('Talk to us',link)}<a class="textlink" href="${wa}?text=${encodeURIComponent('Hello WAWZN, I have a question about '+(service?.name||a.heading))}">WhatsApp ${arrow}</a></aside>
    </div></div>`)
}
